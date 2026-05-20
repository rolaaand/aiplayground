import type { Artist, Song, MyCreation } from './types';

const iuSongs: Song[] = [
  {
    id: 'eight', title: '에잇 (feat. 슈가)', artist: '아이유', album: 'eight',
    duration: '3:29', emoji: '🌸', aiTypes: ['lyrics', 'cover'],
    lyrics: [
      { id: 'l1', text: '널 아직 모르겠단 것만' },
      { id: 'l2', text: '빠져나와 추억 속에서' },
      { id: 'l3', text: '그때 우리가 함께했던' },
      { id: 'l4', text: '그 하루를 잊지 못해서' },
      { id: 'l5', text: '스물다섯 스물하나' },
      { id: 'l6', text: '꿈을 꾸던 눈빛이' },
      { id: 'l7', text: '이제는 조금 달라졌지만' },
      { id: 'l8', text: '여전히 빛나고 있잖아' },
      { id: 'l9', text: '얼마나 더 커야 해' },
      { id: 'l10', text: '얼마나 더 잘 해야 해' },
      { id: 'l11', text: '자꾸만 부족한 것 같아' },
      { id: 'l12', text: '그래도 괜찮다고 해줘' },
    ],
  },
  {
    id: 'celebrity', title: 'Celebrity', artist: '아이유', album: 'LILAC',
    duration: '3:02', emoji: '⭐', aiTypes: ['lyrics', 'cover'],
    lyrics: [
      { id: 'l1', text: '눈부신 조명 아래에서' },
      { id: 'l2', text: '반짝이는 내 모습을 봐' },
      { id: 'l3', text: '세상이 날 원하는 것 같아' },
      { id: 'l4', text: '하지만 진짜 나는 어디에' },
      { id: 'l5', text: '매일 새벽 혼자서' },
      { id: 'l6', text: '거울을 보며 생각해' },
      { id: 'l7', text: '이게 내가 원하던 삶인가' },
      { id: 'l8', text: '답을 찾을 수가 없어' },
    ],
  },
  {
    id: 'goodday', title: '좋은 날', artist: '아이유', album: 'Real',
    duration: '3:44', emoji: '☀️', aiTypes: ['cover'],
    lyrics: [
      { id: 'l1', text: '오늘따라 왜 이렇게' },
      { id: 'l2', text: '네 생각이 나는 건지' },
      { id: 'l3', text: '보고 싶다 솔직하게' },
      { id: 'l4', text: '말할 수가 없어서' },
    ],
  },
  {
    id: 'lilac', title: 'LILAC', artist: '아이유', album: 'LILAC',
    duration: '3:14', emoji: '💜', aiTypes: ['image'],
    lyrics: [],
  },
];

const btsSongs: Song[] = [
  {
    id: 'dynamite', title: 'Dynamite', artist: 'BTS', album: 'BE',
    duration: '3:19', emoji: '💥', aiTypes: ['lyrics', 'cover'],
    lyrics: [
      { id: 'l1', text: "Cause I, I, I'm in the stars tonight" },
      { id: 'l2', text: "So watch me bring the fire and set the night alight" },
      { id: 'l3', text: "Shining through the city with a little funk and soul" },
      { id: 'l4', text: "So I'ma light it up like dynamite" },
      { id: 'l5', text: '빛나는 무대 위에서' },
      { id: 'l6', text: '우리의 이야기를 써 내려가' },
      { id: 'l7', text: '포기하지 않는 우리' },
      { id: 'l8', text: '함께라면 무엇이든 가능해' },
    ],
  },
  {
    id: 'butter', title: 'Butter', artist: 'BTS', album: 'Butter',
    duration: '2:45', emoji: '🧈', aiTypes: ['lyrics'],
    lyrics: [
      { id: 'l1', text: 'Smooth like butter' },
      { id: 'l2', text: 'Like a criminal undercover' },
      { id: 'l3', text: '부드럽게 녹아드는 순간' },
      { id: 'l4', text: '너와 나 사이의 거리가 사라져' },
    ],
  },
];

const newjeansSongs: Song[] = [
  {
    id: 'hype-boy', title: 'Hype Boy', artist: '뉴진스', album: 'New Jeans',
    duration: '3:02', emoji: '💙', aiTypes: ['lyrics', 'cover'],
    lyrics: [
      { id: 'l1', text: '매일 밤 네 생각에' },
      { id: 'l2', text: '잠을 이룰 수가 없어' },
      { id: 'l3', text: '너만 바라보고 있어' },
      { id: 'l4', text: '내 맘을 모르는 건지' },
      { id: 'l5', text: 'My hype boy 너만이' },
      { id: 'l6', text: '내 심장을 뛰게 해' },
      { id: 'l7', text: '말해줘 솔직하게' },
      { id: 'l8', text: '나도 좋은지' },
    ],
  },
];

const aespaSongs: Song[] = [
  {
    id: 'next-level', title: 'Next Level', artist: '에스파', album: 'Savage',
    duration: '3:48', emoji: '🤖', aiTypes: ['lyrics', 'image'],
    lyrics: [
      { id: 'l1', text: 'We go, we go, we go next level' },
      { id: 'l2', text: '한계를 뛰어넘어 새로운 세계로' },
      { id: 'l3', text: '두려움 없이 나아가는 우리' },
      { id: 'l4', text: '함께라면 어디든 갈 수 있어' },
    ],
  },
];

export const artists: Artist[] = [
  {
    id: 'iu', name: '아이유 (IU)', shortName: '아이유', genre: '팝/발라드',
    emoji: '👩‍🎤', color: '#A78BFA', aiConsent: true, songs: iuSongs,
  },
  {
    id: 'bts', name: 'BTS', shortName: 'BTS', genre: '케이팝',
    emoji: '🎤', color: '#60A5FA', aiConsent: true, songs: btsSongs,
  },
  {
    id: 'newjeans', name: '뉴진스 (NewJeans)', shortName: '뉴진스', genre: '팝',
    emoji: '🩵', color: '#34D399', aiConsent: true, songs: newjeansSongs,
  },
  {
    id: 'aespa', name: '에스파 (aespa)', shortName: '에스파', genre: '케이팝',
    emoji: '⚡', color: '#F472B6', aiConsent: true, songs: aespaSongs,
  },
];

export const allSongs: Song[] = artists.flatMap(a => a.songs);

export const lyricsAISongs: Song[] = allSongs.filter(s => s.aiTypes.includes('lyrics'));
export const coverAISongs: Song[] = allSongs.filter(s => s.aiTypes.includes('cover'));

export const voiceArtists = [
  { id: 'iu', name: '아이유', emoji: '👩‍🎤', color: '#A78BFA', sample: '달콤하고 감성적인 보이스' },
  { id: 'jungkook', name: 'BTS 정국', emoji: '🎤', color: '#60A5FA', sample: '강렬하고 맑은 보이스' },
  { id: 'haerin', name: '뉴진스 해린', emoji: '🩵', color: '#34D399', sample: '맑고 청순한 보이스' },
  { id: 'karina', name: '에스파 카리나', emoji: '⚡', color: '#F472B6', sample: '세련되고 파워풀한 보이스' },
];

export const imageConcepts = [
  { id: 'watercolor', label: '수채화 스타일', desc: '손으로 그린 느낌', emoji: '🎨', filter: 'opacity(0.85) saturate(0.8) brightness(1.15)' },
  { id: 'popart', label: '팝아트 스타일', desc: 'Andy Warhol 스타일', emoji: '🖼️', filter: 'saturate(3) contrast(1.5) hue-rotate(30deg)' },
];

export const stickerPacks = ['✨', '⭐', '💫', '🎵', '🎤', '🎶', '💜', '🌸', '🔥', '💎', '👑', '🎊'];

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');
export const artistImages: Record<string, string[]> = {
  iu:       Array.from({ length: 6 }, (_, i) => `${BASE}/images/iu/iu-${i + 1}.png`),
  bts:      Array.from({ length: 6 }, (_, i) => `${BASE}/images/bts/bts-${i + 1}.png`),
  newjeans: Array.from({ length: 6 }, (_, i) => `${BASE}/images/newjeans/newjeans-${i + 1}.png`),
  aespa:    Array.from({ length: 6 }, (_, i) => `${BASE}/images/aespa/aespa-${i + 1}.png`),
};

export const initialCreations: MyCreation[] = [
  {
    id: 'c1', type: 'lyrics', title: '에잇 (가사 변형 ver.)', subtitle: '아이유 | 이별 후 홀가분 스타일',
    emoji: '🌸', timestamp: '2026.05.18 14:32', likes: 12, isLiked: false,
  },
  {
    id: 'c2', type: 'cover', title: 'Celebrity — 정국 목소리 ver.', subtitle: '아이유 원곡 | BTS 정국 커버',
    emoji: '⭐', timestamp: '2026.05.17 09:21', likes: 28, isLiked: true,
  },
  {
    id: 'c3', type: 'image', title: '아이유 — 픽사 3D 변환', subtitle: '픽사 3D 스타일 | 꾸미기 완성',
    emoji: '🎬', timestamp: '2026.05.15 20:05', likes: 7, isLiked: false,
  },
];
