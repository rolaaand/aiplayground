export type EffectId = 'watercolor' | 'popart' | 'custom';

// ─── Low-level helpers ────────────────────────────────────────────────────

const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));

function quantizeChannel(v: number, levels: number): number {
  const step = 255 / (levels - 1);
  return Math.round(Math.round(v / step) * step);
}

/** Sobel edge magnitude map */
function sobelEdges(data: Uint8ClampedArray, w: number, h: number): Float32Array {
  const gray = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    gray[i] = 0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2];
  }
  const edges = new Float32Array(w * h);
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const g = gray;
      const gx =
        -g[(y-1)*w+(x-1)] + g[(y-1)*w+(x+1)]
        -2*g[y*w+(x-1)]   + 2*g[y*w+(x+1)]
        -g[(y+1)*w+(x-1)] + g[(y+1)*w+(x+1)];
      const gy =
        -g[(y-1)*w+(x-1)] - 2*g[(y-1)*w+x] - g[(y-1)*w+(x+1)]
        +g[(y+1)*w+(x-1)] + 2*g[(y+1)*w+x] + g[(y+1)*w+(x+1)];
      edges[y * w + x] = Math.sqrt(gx * gx + gy * gy);
    }
  }
  return edges;
}


function makeOffscreen(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return { c, cx: c.getContext('2d', { willReadFrequently: true })! };
}

// ─── Effect implementations ───────────────────────────────────────────────

/** 수채화: multi-blend softness + light posterize */
function effectWatercolor(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  w: number,
  h: number,
) {
  ctx.drawImage(img, 0, 0, w, h);
  const sharp = ctx.getImageData(0, 0, w, h);

  ctx.filter = 'blur(7px) saturate(0.62) brightness(1.1)';
  ctx.drawImage(img, 0, 0, w, h);
  ctx.filter = 'none';
  const soft = ctx.getImageData(0, 0, w, h);

  const d = soft.data; const s = sharp.data;
  for (let i = 0; i < d.length; i += 4) {
    d[i]   = clamp(s[i]   * 0.28 + d[i]   * 0.72);
    d[i+1] = clamp(s[i+1] * 0.28 + d[i+1] * 0.72);
    d[i+2] = clamp(s[i+2] * 0.28 + d[i+2] * 0.72);
  }
  for (let i = 0; i < d.length; i += 4) {
    d[i]   = quantizeChannel(d[i],   18);
    d[i+1] = quantizeChannel(d[i+1], 18);
    d[i+2] = quantizeChannel(d[i+2], 18);
  }
  ctx.putImageData(soft, 0, 0);
  // Warm paper tint
  ctx.fillStyle = 'rgba(255,248,220,0.09)';
  ctx.fillRect(0, 0, w, h);
}

/** 팝아트: 2×2 Andy Warhol grid with distinct palette per quadrant */
function effectPopArt(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  w: number,
  h: number,
) {
  const hw = Math.floor(w / 2);
  const hh = Math.floor(h / 2);

  // Each palette: [highlight, midtone, shadow, darkest] × RGB
  type Palette = [number,number,number, number,number,number, number,number,number, number,number,number];
  const palettes: Palette[] = [
    [255,235,0,  220,80,150,  120,20,80,   0,0,0],
    [0,200,255,  255,120,0,   150,50,0,    0,0,0],
    [60,210,100, 200,80,200,  80,0,150,    0,0,0],
    [255,80,80,  240,210,0,   150,0,20,    0,0,0],
  ];

  const { c: tmpC, cx: tmpCtx } = makeOffscreen(hw, hh);

  ([[0,0],[hw,0],[0,hh],[hw,hh]] as [number,number][]).forEach(([ox, oy], pi) => {
    tmpCtx.filter = 'contrast(1.25)';
    tmpCtx.drawImage(img, 0, 0, hw, hh);
    tmpCtx.filter = 'none';
    const qd = tmpCtx.getImageData(0, 0, hw, hh);
    const d = qd.data;
    const pal = palettes[pi];
    for (let i = 0; i < d.length; i += 4) {
      const gray = 0.299*d[i] + 0.587*d[i+1] + 0.114*d[i+2];
      const lv = gray > 200 ? 0 : gray > 130 ? 1 : gray > 60 ? 2 : 3;
      d[i]   = pal[lv*3];
      d[i+1] = pal[lv*3+1];
      d[i+2] = pal[lv*3+2];
    }
    tmpCtx.putImageData(qd, 0, 0);
    ctx.drawImage(tmpC, ox, oy);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
    ctx.strokeRect(ox + 1, oy + 1, hw - 2, hh - 2);
  });
}

// ─── Canvas compositor (for final decorated share image) ─────────────────

export interface DecorationData {
  text: string;
  stickers: { emoji: string; top: number; left: number }[];
  filterCss: string;
}

/**
 * Composites the transformed image + user decorations into a final PNG dataURL.
 * Useful for the actual "save / share" step.
 */
export async function compositeDecorated(
  transformedDataUrl: string,
  decoration: DecorationData,
): Promise<string> {
  const img = await loadImage(transformedDataUrl);
  const { c, cx } = makeOffscreen(img.naturalWidth, img.naturalHeight);
  const w = c.width; const h = c.height;

  cx.drawImage(img, 0, 0);

  if (decoration.text) {
    const barH = Math.round(h * 0.11);
    cx.fillStyle = 'rgba(0,0,0,0.55)';
    cx.fillRect(0, h - barH, w, barH);
    cx.fillStyle = '#fff';
    cx.font = `bold ${Math.round(barH * 0.55)}px "Apple SD Gothic Neo",sans-serif`;
    cx.textAlign = 'center';
    cx.textBaseline = 'middle';
    cx.fillText(decoration.text, w / 2, h - barH / 2);
  }

  for (const { emoji, top, left } of decoration.stickers) {
    const size = Math.round(w * 0.1);
    cx.font = `${size}px sans-serif`;
    cx.textBaseline = 'top';
    const x = (left / 100) * w;
    const y = (top / 100) * h;
    cx.fillText(emoji, x, y);
  }

  return c.toDataURL('image/png');
}

// ─── Public entry point ───────────────────────────────────────────────────

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Image load failed: ${src}`));
    img.src = src;
  });
}

export async function applyImageEffect(
  imageSrc: string,
  effectId: EffectId,
): Promise<string> {
  const img = await loadImage(imageSrc);

  const MAX = 600;
  const scale = Math.min(MAX / img.naturalWidth, MAX / img.naturalHeight, 1);
  const w = Math.round(img.naturalWidth  * scale);
  const h = Math.round(img.naturalHeight * scale);

  const { c: canvas, cx: ctx } = makeOffscreen(w, h);

  switch (effectId) {
    case 'watercolor': effectWatercolor(ctx, img, w, h); break;
    case 'popart':     effectPopArt(ctx, img, w, h);     break;
    default:           effectWatercolor(ctx, img, w, h); break; // custom → watercolor
  }

  return canvas.toDataURL('image/jpeg', 0.92);
}
