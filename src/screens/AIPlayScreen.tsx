import React from 'react';
import { useApp } from '../App';

const modes = [
  {
    id: 'lyrics-flow' as const,
    emoji: '✍️',
    title: '가사 변형',
    desc: '곡의 가사를 AI로 새롭게 변형해보세요',
    color: '#A78BFA',
    bg: '#EDE9FE',
    steps: '곡 선택 → 가사 편집 → AI 작사 → 음악 생성 → 공유',
  },
  {
    id: 'cover-flow' as const,
    emoji: '🎤',
    title: '커버곡 만들기',
    desc: '아티스트 목소리로 새로운 커버곡을 만들어요',
    color: '#60A5FA',
    bg: '#DBEAFE',
    steps: '곡 선택 → 음성 선택 → 커버곡 생성 → 공유',
  },
  {
    id: 'image-flow' as const,
    emoji: '🎨',
    title: '이미지 변형',
    desc: '아티스트 이미지를 독특한 스타일로 변환해요',
    color: '#F472B6',
    bg: '#FCE7F3',
    steps: '이미지 선택 → 컨셉 선택 → AI 변환 → 꾸미기 → 공유',
  },
];

export default function AIPlayScreen() {
  const { navigate, isSubscribed } = useApp();

  const handleMode = (id: typeof modes[number]['id']) => {
    if (!isSubscribed) {
      navigate('subscription');
    } else {
      navigate(id);
    }
  };

  return (
    <>
      <div style={{ background: 'white', padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--text)' }}>✨ AI 놀기</div>
        <div style={{ fontSize: 13, color: 'var(--text-sec)', marginTop: 4 }}>3가지 AI 창작 모드 중 하나를 선택하세요</div>
      </div>

      <div className="screen-content" style={{ paddingBottom: 90 }}>
        {!isSubscribed && (
          <div style={{
            margin: '12px 16px', padding: '12px 16px',
            background: 'var(--accent-light)', borderRadius: 14,
            display: 'flex', alignItems: 'center', gap: 10,
            border: '1.5px solid var(--accent)',
          }}>
            <span style={{ fontSize: 20 }}>🔒</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#92400E' }}>이용권이 필요해요</div>
              <div style={{ fontSize: 11, color: '#92400E', marginTop: 2 }}>월 ₩3,000으로 모든 기능 이용 가능</div>
            </div>
            <button className="btn btn-sm" style={{ background: 'var(--accent)', color: 'white', border: 'none', fontSize: 12 }}
              onClick={() => navigate('subscription')}>
              구매
            </button>
          </div>
        )}

        <div style={{ padding: '8px 16px', display: 'flex', flexDirection: 'column', gap: 12 }}>
          {modes.map(mode => (
            <div
              key={mode.id}
              onClick={() => handleMode(mode.id)}
              style={{
                background: 'white', borderRadius: 20, overflow: 'hidden',
                boxShadow: '0 2px 8px rgba(0,0,0,0.08)', cursor: 'pointer',
                border: `2px solid ${mode.bg}`, transition: 'transform 0.15s',
              }}
              onMouseDown={e => (e.currentTarget.style.transform = 'scale(0.98)')}
              onMouseUp={e => (e.currentTarget.style.transform = '')}
            >
              <div style={{ background: mode.bg, padding: '20px', display: 'flex', gap: 16, alignItems: 'flex-start' }}>
                <div style={{
                  width: 56, height: 56, borderRadius: 16, background: mode.color,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, flexShrink: 0,
                }}>
                  {mode.emoji}
                </div>
                <div>
                  <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--text)', marginBottom: 4 }}>
                    {mode.title}
                    {!isSubscribed && <span style={{ marginLeft: 8, fontSize: 14 }}>🔒</span>}
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--text-sec)', lineHeight: 1.4 }}>{mode.desc}</div>
                </div>
              </div>
              <div style={{ padding: '12px 20px', borderTop: `1px solid ${mode.bg}` }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>진행 순서</div>
                <div style={{ fontSize: 12, color: 'var(--text-sec)', marginTop: 4 }}>{mode.steps}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
