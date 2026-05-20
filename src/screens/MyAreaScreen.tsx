import React, { useState } from 'react';
import { useApp } from '../App';

const TYPE_LABELS = { lyrics: '가사 변형', cover: '커버곡', image: '이미지 변형' };
const TYPE_COLORS = { lyrics: '#A78BFA', cover: '#60A5FA', image: '#F472B6' };

export default function MyAreaScreen() {
  const { creations, toggleLike, navigate, showToast } = useApp();
  const [tab, setTab] = useState<'all' | 'lyrics' | 'cover' | 'image'>('all');

  const filtered = tab === 'all' ? creations : creations.filter(c => c.type === tab);

  const handleShare = (title: string) => {
    showToast(`"${title}" 링크가 복사되었습니다 📋`);
  };

  return (
    <>
      <div style={{ background: 'white', borderBottom: '1px solid var(--border)' }}>
        <div style={{ padding: '16px 20px 8px', fontSize: 20, fontWeight: 800, color: 'var(--text)' }}>
          👤 내 영역
        </div>
        <div style={{ display: 'flex', gap: 0, padding: '0 12px' }}>
          {(['all', 'lyrics', 'cover', 'image'] as const).map(t => (
            <button key={t} onClick={() => setTab(t)} style={{
              padding: '8px 12px', border: 'none', background: 'none', cursor: 'pointer',
              fontSize: 12, fontWeight: 700,
              color: tab === t ? 'var(--primary)' : 'var(--text-muted)',
              borderBottom: tab === t ? '2px solid var(--primary)' : '2px solid transparent',
            }}>
              {t === 'all' ? '전체' : TYPE_LABELS[t]}
            </button>
          ))}
        </div>
      </div>

      <div className="screen-content">
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-muted)' }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🎨</div>
            <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 8 }}>아직 창작물이 없어요</div>
            <div style={{ fontSize: 13, marginBottom: 20 }}>AI 놀이터에서 창작을 시작해보세요!</div>
            <button className="btn btn-primary btn-sm" style={{ display: 'inline-flex' }} onClick={() => navigate('ai-play')}>
              AI 놀기 시작 ✨
            </button>
          </div>
        ) : (
          <div style={{ padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
            {filtered.map(item => (
              <div key={item.id} className="card" style={{ border: `2px solid ${TYPE_COLORS[item.type]}22` }}>
                <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  <div style={{
                    width: 52, height: 52, borderRadius: 14, flexShrink: 0,
                    background: TYPE_COLORS[item.type] + '22',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26,
                  }}>
                    {item.emoji}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                      <span style={{
                        fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 20,
                        background: TYPE_COLORS[item.type] + '22', color: TYPE_COLORS[item.type],
                      }}>
                        {TYPE_LABELS[item.type]}
                      </span>
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)', marginBottom: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {item.title}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-sec)' }}>{item.subtitle}</div>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 4 }}>{item.timestamp}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--border)' }}>
                  <button
                    className="btn btn-outline btn-sm"
                    onClick={() => toggleLike(item.id)}
                    style={{ color: item.isLiked ? '#EF4444' : 'var(--text-sec)', borderColor: item.isLiked ? '#EF4444' : 'var(--border)' }}
                  >
                    {item.isLiked ? '❤️' : '🤍'} {item.likes}
                  </button>
                  <button className="btn btn-outline btn-sm" onClick={() => handleShare(item.title)}>
                    📤 공유
                  </button>
                  <button className="btn btn-secondary btn-sm" onClick={() => showToast('💾 저장됨')}>
                    💾 저장
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
