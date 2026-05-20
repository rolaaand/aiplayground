import React, { useState, useCallback, useRef } from 'react';
import { useApp } from '../App';
import { artists, imageConcepts, stickerPacks, artistImages } from '../mockData';
import { applyImageEffect, compositeDecorated, type EffectId } from '../utils/imageEffects';

type Step = 1 | 2 | 3 | 4 | 5;

interface StickerItem {
  id: number;
  emoji: string;
  top: number;   // % from top of canvas
  left: number;  // % from left of canvas
}

function StepBar({ step }: { step: Step }) {
  return (
    <div className="step-progress">
      {[1, 2, 3, 4, 5].map(s => (
        <div key={s} className={`step-dot${s === step ? ' active' : s < step ? ' done' : ''}`} />
      ))}
    </div>
  );
}

function ArtistImg({ src, alt, style }: { src: string; alt: string; style?: React.CSSProperties }) {
  return (
    <img src={src} alt={alt}
      style={{ objectFit: 'cover', display: 'block', ...style }}
      onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
    />
  );
}

export default function ImageFlow() {
  const { goBack, navigate, addCreation, showToast } = useApp();

  const [step, setStep]                     = useState<Step>(1);
  const [selectedArtistId, setArtistId]     = useState('iu');
  const [selectedImageIdx, setImageIdx]     = useState(-1);
  const [selectedConceptId, setConceptId]   = useState('');
  const [customConcept, setCustomConcept]   = useState('');
  const [isTransforming, setTransforming]   = useState(false);
  const [transformError, setTransformError] = useState('');
  const [transformedUrl, setTransformedUrl] = useState<string | null>(null);

  // Decoration
  const [decorText, setDecorText]       = useState('');
  const [stickers, setStickers]         = useState<StickerItem[]>([]);
  const [editTool, setEditTool]         = useState<'text' | 'sticker' | 'filter' | null>(null);
  const [activeFilter, setActiveFilter] = useState('');
  const [selectedStickerIdState, setSelectedStickerId] = useState<number | null>(null);

  // Share
  const [showShare, setShowShare] = useState(false);

  // Drag tracking
  const stickerNextId = useRef(0);
  const dragRef = useRef<{
    id: number;
    startX: number;
    startY: number;
    origLeft: number;
    origTop: number;
  } | null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  const selectedArtist  = artists.find(a => a.id === selectedArtistId)!;
  const selectedConcept = imageConcepts.find(c => c.id === selectedConceptId);
  const images          = artistImages[selectedArtistId] ?? [];
  const selectedImgSrc  = selectedImageIdx >= 0 ? images[selectedImageIdx] : null;

  const handleBack = () => step === 1 ? goBack() : setStep(s => (s - 1) as Step);

  /* ── Transform ── */
  const runTransform = useCallback(async () => {
    if (!selectedImgSrc) return;
    setTransforming(true);
    setTransformError('');
    try {
      const result = await applyImageEffect(selectedImgSrc, (selectedConceptId || 'custom') as EffectId);
      setTransformedUrl(result);
      setStep(4);
    } catch {
      setTransformError('변환에 실패했습니다. 다시 시도해주세요.');
    } finally {
      setTransforming(false);
    }
  }, [selectedImgSrc, selectedConceptId]);

  /* ── Sticker actions ── */
  const addSticker = (emoji: string) => {
    const id = stickerNextId.current++;
    setStickers(prev => [
      ...prev,
      { id, emoji, top: 8 + Math.random() * 50, left: 5 + Math.random() * 50 },
    ]);
    showToast(`${emoji} 추가됨 — 드래그로 이동, ✕ 로 삭제`);
  };

  const deleteSticker = (id: number) => {
    setStickers(prev => prev.filter(s => s.id !== id));
    setSelectedStickerId(null);
  };

  /* ── Drag handlers (pointer events for mouse + touch) ── */
  const onStickerPointerDown = (e: React.PointerEvent, id: number) => {
    e.stopPropagation();
    setSelectedStickerId(id);
    const sticker = stickers.find(s => s.id === id)!;
    dragRef.current = {
      id,
      startX: e.clientX,
      startY: e.clientY,
      origLeft: sticker.left,
      origTop: sticker.top,
    };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onStickerPointerMove = (e: React.PointerEvent) => {
    if (!dragRef.current || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const dx = ((e.clientX - dragRef.current.startX) / rect.width)  * 100;
    const dy = ((e.clientY - dragRef.current.startY) / rect.height) * 100;
    const newLeft = Math.max(0, Math.min(84, dragRef.current.origLeft + dx));
    const newTop  = Math.max(0, Math.min(84, dragRef.current.origTop  + dy));
    setStickers(prev =>
      prev.map(s => s.id === dragRef.current!.id ? { ...s, left: newLeft, top: newTop } : s)
    );
  };

  const onStickerPointerUp = () => { dragRef.current = null; };

  /* ── Finish step ── */
  const handleFinish = async () => {
    if (!transformedUrl) return;
    setTransforming(true);
    try {
      await compositeDecorated(transformedUrl, { text: decorText, stickers, filterCss: activeFilter });
    } catch { /* non-critical */ }
    setTransforming(false);
    setStep(5);
  };

  const handleComplete = () => {
    addCreation({
      type: 'image',
      title: `${selectedArtist.shortName} — ${selectedConcept?.label ?? customConcept} 변환`,
      subtitle: `${selectedConcept?.label ?? customConcept} | 꾸미기 완성`,
      emoji: '🎨',
    });
    showToast('🎉 내 영역에 저장되었습니다!');
    navigate('my-area');
  };

  const EXTRA_FILTERS = [
    { label: '없음',    value: '' },
    { label: '따뜻하게', value: 'sepia(0.35) brightness(1.05)' },
    { label: '차갑게',  value: 'hue-rotate(185deg) saturate(0.75)' },
    { label: '흑백',    value: 'grayscale(1)' },
    { label: '레트로',  value: 'sepia(0.55) contrast(1.12) brightness(0.9)' },
    { label: '선명하게', value: 'saturate(1.8) contrast(1.1)' },
  ];

  /* ── Sticker layer (shared between step 4 and 5) ── */
  const StickerLayer = ({ interactive }: { interactive: boolean }) => (
    <>
      {stickers.map(s => {
        const isSelected = interactive && selectedStickerIdState === s.id;
        return (
          <div
            key={s.id}
            style={{
              position: 'absolute',
              top: `${s.top}%`,
              left: `${s.left}%`,
              userSelect: 'none',
              touchAction: 'none',
              cursor: interactive ? (isSelected ? 'grab' : 'pointer') : 'default',
              zIndex: isSelected ? 20 : 10,
            }}
            onPointerDown={interactive ? e => onStickerPointerDown(e, s.id) : undefined}
            onPointerMove={interactive ? onStickerPointerMove : undefined}
            onPointerUp={interactive ? onStickerPointerUp : undefined}
            onClick={e => e.stopPropagation()}
          >
            {/* Inner wrapper — selection ring + scale */}
            <div style={{
              position: 'relative',
              width: 44, height: 44,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transform: isSelected ? 'scale(1.25)' : 'scale(1)',
              transition: 'transform 0.1s',
              outline: isSelected ? '2px dashed rgba(255,255,255,0.9)' : 'none',
              borderRadius: 6,
            }}>
              <span style={{
                fontSize: 28, lineHeight: 1,
                filter: 'drop-shadow(0 2px 5px rgba(0,0,0,0.5))',
              }}>
                {s.emoji}
              </span>

              {/* Delete button — only when selected */}
              {isSelected && (
                <button
                  style={{
                    position: 'absolute', top: -10, right: -10,
                    width: 22, height: 22, borderRadius: '50%',
                    background: '#EF4444', border: '2.5px solid white',
                    color: 'white', fontSize: 14, fontWeight: 900,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer', padding: 0, lineHeight: 1,
                    boxShadow: '0 2px 6px rgba(0,0,0,0.35)',
                  }}
                  onPointerDown={e => e.stopPropagation()}
                  onClick={e => { e.stopPropagation(); deleteSticker(s.id); }}
                >
                  ✕
                </button>
              )}
            </div>
          </div>
        );
      })}
    </>
  );

  /* ── Decoration canvas (reused in step 4 + 5) ── */
  const DecorationCanvas = ({ interactive }: { interactive: boolean }) => (
    <div
      ref={interactive ? canvasRef : undefined}
      style={{
        width: '100%', aspectRatio: '1', borderRadius: 16,
        position: 'relative', overflow: 'hidden', background: '#111',
        cursor: interactive ? 'default' : undefined,
      }}
      onClick={interactive ? () => setSelectedStickerId(null) : undefined}
    >
      {transformedUrl && (
        <img src={transformedUrl} alt="변환 이미지"
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', filter: activeFilter }}
        />
      )}
      {decorText && (
        <div style={{
          position: 'absolute', bottom: 0, left: 0, right: 0,
          background: 'rgba(0,0,0,0.55)', textAlign: 'center',
          padding: '10px 12px', fontSize: 16, fontWeight: 800,
          color: '#fff', textShadow: '0 2px 6px rgba(0,0,0,0.7)',
          fontFamily: '"Apple SD Gothic Neo","Noto Sans KR",sans-serif',
        }}>
          {decorText}
        </div>
      )}
      <StickerLayer interactive={interactive} />
    </div>
  );

  const stepTitles = ['이미지 선택', '컨셉 선택', 'AI 변환 중', '이미지 꾸미기', '완성 & 공유'];

  return (
    <>
      <div className="screen-header">
        <button className="back-btn" onClick={handleBack}>←</button>
        <div>
          <div className="header-title">🎨 이미지 변형</div>
          <div className="header-sub">Step {step}/5 — {stepTitles[step - 1]}</div>
        </div>
      </div>
      <StepBar step={step} />

      <div className="screen-content" style={{ position: 'relative' }}>

        {isTransforming && (
          <div className="loading-overlay">
            <div className="spinner" />
            <div className="loading-text">🎨 이미지를 변환하고 있어요...</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Canvas 픽셀 처리 중</div>
          </div>
        )}

        {/* ─── Step 1: 아티스트 & 이미지 선택 ─── */}
        {step === 1 && (
          <div>
            <div className="section">
              <div className="section-title">🖼️ AI 이미지 변형</div>
              <div className="section-sub">아티스트를 선택하고 변형할 이미지를 고르세요</div>
            </div>
            <div className="h-scroll" style={{ padding: '0 16px 12px' }}>
              {artists.map(a => (
                <div key={a.id}
                  className={`artist-card${selectedArtistId === a.id ? ' selected' : ''}`}
                  style={{ background: selectedArtistId === a.id ? a.color + '22' : 'white' }}
                  onClick={() => { setArtistId(a.id); setImageIdx(-1); }}
                >
                  <div className="artist-avatar" style={{ background: a.color + '33', fontSize: 28 }}>{a.emoji}</div>
                  <div className="artist-name">{a.shortName}</div>
                </div>
              ))}
            </div>
            <div style={{ padding: '0 16px 4px', fontSize: 13, fontWeight: 700, color: 'var(--text-sec)' }}>
              {selectedArtist.shortName} — 공식 이미지 ({images.length}장)
            </div>
            <div className="img-grid">
              {images.map((src, idx) => (
                <div key={idx} onClick={() => setImageIdx(idx)}
                  style={{
                    aspectRatio: '1', borderRadius: 14, overflow: 'hidden',
                    cursor: 'pointer', position: 'relative', background: '#e8dff5',
                    border: `3px solid ${selectedImageIdx === idx ? 'var(--accent)' : 'transparent'}`,
                    boxShadow: selectedImageIdx === idx ? '0 0 0 2px var(--accent)' : 'none',
                    transition: 'border 0.15s',
                  }}
                >
                  <ArtistImg src={src} alt={`${selectedArtist.shortName} ${idx + 1}`}
                    style={{ width: '100%', height: '100%' }} />
                  {selectedImageIdx === idx && <div className="img-selected-badge">✓</div>}
                </div>
              ))}
            </div>
            <div style={{ padding: 16 }}>
              <button className="btn btn-primary" disabled={selectedImageIdx < 0}
                onClick={() => setStep(2)}>
                이미지 선택 완료 →
              </button>
            </div>
          </div>
        )}

        {/* ─── Step 2: 컨셉 선택 ─── */}
        {step === 2 && selectedImgSrc && (
          <div>
            <div className="section">
              <div className="section-title">🎨 컨셉 선택</div>
              <div className="section-sub">선택한 이미지에 적용할 스타일</div>
            </div>
            <div style={{ padding: '0 16px 12px', display: 'flex', gap: 12, alignItems: 'center' }}>
              <ArtistImg src={selectedImgSrc} alt="selected" style={{
                width: 68, height: 68, borderRadius: 12, border: '2px solid var(--primary-light)',
              }} />
              <div style={{ fontSize: 13, color: 'var(--text-sec)', lineHeight: 1.5 }}>
                <span style={{ fontWeight: 700, color: 'var(--text)' }}>{selectedArtist.shortName}</span>의 이미지를<br />
                아래 스타일로 실제 변환합니다
              </div>
            </div>
            <div style={{ padding: '0 16px' }}>
              {imageConcepts.map(c => (
                <div key={c.id}
                  className={`concept-card${selectedConceptId === c.id ? ' selected' : ''}`}
                  onClick={() => { setConceptId(c.id); setCustomConcept(''); }}
                >
                  <span className="concept-emoji">{c.emoji}</span>
                  <div className="concept-info">
                    <div className="concept-name">{c.label}</div>
                    <div className="concept-desc">{c.desc}</div>
                  </div>
                  <ArtistImg src={selectedImgSrc} alt="preview" style={{
                    width: 48, height: 48, borderRadius: 10, flexShrink: 0,
                    filter: c.filter,
                    border: selectedConceptId === c.id ? '2.5px solid var(--primary)' : '2px solid var(--border)',
                  }} />
                </div>
              ))}
              <div style={{ padding: '6px 0 4px', fontSize: 13, fontWeight: 600, color: 'var(--text-sec)' }}>
                또는 직접 입력 (커스텀 스타일)
              </div>
              <input className="text-input"
                placeholder="사이버펑크 스타일, 유화 느낌..."
                value={customConcept}
                onChange={e => { setCustomConcept(e.target.value); setConceptId(''); }}
                style={{ marginBottom: 12 }}
              />
              {transformError && (
                <div style={{ padding: '10px 12px', background: '#FEE2E2', borderRadius: 10, marginBottom: 10, fontSize: 13, color: 'var(--danger)' }}>
                  {transformError}
                </div>
              )}
              <button className="btn btn-primary"
                disabled={(!selectedConceptId && !customConcept.trim()) || isTransforming}
                onClick={runTransform}>
                ✨ 이 컨셉으로 변형하기
              </button>
            </div>
          </div>
        )}

        {/* ─── Step 4: 꾸미기 ─── */}
        {step === 4 && transformedUrl && selectedImgSrc && (
          <div>
            <div className="section">
              <div className="section-title">✅ 변환 완료! 이제 꾸며볼까요?</div>
              <div className="section-sub">{selectedConcept?.label ?? customConcept} 스타일 적용됨</div>
            </div>

            {/* Before / After */}
            <div style={{ padding: '0 16px 14px' }}>
              <div className="before-after">
                <div>
                  <div className="ba-label">원본</div>
                  <ArtistImg src={selectedImgSrc} alt="원본"
                    style={{ width: '100%', aspectRatio: '1', borderRadius: 12 }} />
                </div>
                <div>
                  <div className="ba-label">변환 후</div>
                  <img src={transformedUrl} alt="변환 후"
                    style={{ width: '100%', aspectRatio: '1', borderRadius: 12, objectFit: 'cover', display: 'block' }} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                <button className="btn btn-outline btn-sm"
                  onClick={() => { setTransformedUrl(null); setStep(2); }}>다시 변형</button>
                <button className="btn btn-primary btn-sm" style={{ flex: 1 }}
                  onClick={() => setStep(5)}>꾸미기 건너뛰고 완성 →</button>
              </div>
            </div>

            {/* Interactive decoration canvas */}
            <div style={{ padding: '0 16px' }}>
              <DecorationCanvas interactive={true} />

              {/* Hint */}
              {stickers.length > 0 && selectedStickerIdState === null && (
                <div style={{
                  marginTop: 8, padding: '8px 12px', background: 'var(--primary-light)',
                  borderRadius: 10, fontSize: 12, color: 'var(--primary)', textAlign: 'center',
                }}>
                  스티커를 탭하면 선택 — 드래그로 이동, ✕로 삭제
                </div>
              )}

              {/* Toolbar */}
              <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                {(['text', 'sticker', 'filter'] as const).map(tool => (
                  <button key={tool}
                    onClick={() => setEditTool(editTool === tool ? null : tool)}
                    style={{
                      flex: 1, padding: '10px 4px', border: 'none', borderRadius: 12, cursor: 'pointer',
                      background: editTool === tool ? 'var(--primary)' : 'var(--primary-light)',
                      color: editTool === tool ? 'white' : 'var(--primary)',
                      fontSize: 12, fontWeight: 700,
                    }}
                  >
                    {tool === 'text' ? '✏️ 텍스트' : tool === 'sticker' ? '⭐ 스티커' : '🎨 필터'}
                  </button>
                ))}
              </div>

              {editTool === 'text' && (
                <div style={{ marginTop: 10 }}>
                  <input className="text-input" value={decorText}
                    onChange={e => setDecorText(e.target.value)}
                    placeholder="이미지 하단에 넣을 텍스트..." />
                </div>
              )}

              {editTool === 'sticker' && (
                <div style={{ marginTop: 10 }}>
                  <div style={{ fontSize: 12, color: 'var(--text-sec)', marginBottom: 8 }}>
                    스티커 선택 — 추가 후 드래그로 이동, ✕로 개별 삭제
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {stickerPacks.map(s => (
                      <button key={s} onClick={() => addSticker(s)}
                        style={{
                          fontSize: 24, background: 'var(--bg)',
                          border: '1px solid var(--border)', borderRadius: 10,
                          padding: '6px 10px', cursor: 'pointer',
                        }}>
                        {s}
                      </button>
                    ))}
                  </div>
                  {stickers.length > 0 && (
                    <button className="btn btn-outline btn-sm" style={{ marginTop: 8 }}
                      onClick={() => { setStickers([]); setSelectedStickerId(null); }}>
                      스티커 모두 지우기
                    </button>
                  )}
                </div>
              )}

              {editTool === 'filter' && (
                <div style={{ marginTop: 10 }}>
                  <div style={{ fontSize: 12, color: 'var(--text-sec)', marginBottom: 8 }}>추가 필터:</div>
                  <div className="chip-row">
                    {EXTRA_FILTERS.map(f => (
                      <button key={f.label}
                        className={`chip${activeFilter === f.value ? ' active' : ''}`}
                        onClick={() => setActiveFilter(f.value)}>
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div style={{ marginTop: 14, marginBottom: 8 }}>
                <button className="btn btn-primary" onClick={handleFinish} disabled={isTransforming}>
                  완성 → 공유
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ─── Step 5: 완성 & 공유 ─── */}
        {step === 5 && transformedUrl && (
          <div>
            <div style={{ padding: '20px 16px 8px', textAlign: 'center' }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>🎨</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--text)' }}>이미지 완성!</div>
              <div style={{ fontSize: 13, color: 'var(--text-sec)', marginTop: 4 }}>
                {selectedConcept?.label ?? customConcept} · Canvas 변환 완료
              </div>
            </div>
            <div style={{ padding: '0 16px' }}>
              <DecorationCanvas interactive={false} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 14 }}>
                <button className="btn btn-primary" onClick={() => setShowShare(true)}>📤 공유하기</button>
                <button className="btn btn-secondary"
                  onClick={() => {
                    const a = document.createElement('a');
                    a.href = transformedUrl;
                    a.download = `ai-playground-${selectedArtist.shortName}.jpg`;
                    a.click();
                    showToast('💾 이미지가 저장되었습니다');
                  }}>
                  💾 저장 (JPG 다운로드)
                </button>
                <button className="btn btn-outline" onClick={handleComplete}>❤️ 내 영역에 게재</button>
              </div>

              {showShare && (
                <div className="share-sheet">
                  <div style={{ fontSize: 15, fontWeight: 700, textAlign: 'center' }}>공유하기</div>
                  <div className="share-options">
                    {[{ icon: '📸', label: '인스타그램' }, { icon: '💬', label: '카카오톡' }, { icon: '🔗', label: '링크 복사' }, { icon: '📩', label: '더 보기' }].map(o => (
                      <button key={o.label} className="share-opt"
                        onClick={() => { showToast(`${o.label}로 공유됨!`); setShowShare(false); }}>
                        <span className="share-opt-icon">{o.icon}</span>
                        <span className="share-opt-label">{o.label}</span>
                      </button>
                    ))}
                  </div>
                  <div style={{ marginTop: 12 }}>
                    <button className="btn btn-outline" onClick={() => setShowShare(false)}>닫기</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
