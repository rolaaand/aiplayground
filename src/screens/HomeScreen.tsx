import React from 'react';
import { useApp } from '../App';
import { artists, allSongs } from '../mockData';

export default function HomeScreen() {
  const { navigate, isSubscribed, showToast } = useApp();

  const handleAIPlay = (songTitle: string) => {
    if (!isSubscribed) {
      navigate('subscription');
    } else {
      showToast(`"${songTitle}" AI 놀기 시작!`);
      navigate('ai-play');
    }
  };

  const featuredSongs = allSongs.filter(s => s.aiTypes.length > 0).slice(0, 5);

  return (
    <>
      <div className="screen-content">
        {/* App header */}
        <div style={{ background: 'white', padding: '16px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--primary)', marginBottom: 10 }}>
            🎵 AI 놀이터
          </div>
          <div className="search-bar" onClick={() => navigate('search')} style={{ cursor: 'pointer', margin: 0 }}>
            <span style={{ fontSize: 16 }}>🔍</span>
            <span style={{ color: 'var(--text-muted)', fontSize: 14 }}>아티스트, 곡, 앨범 검색</span>
          </div>
        </div>

        {/* Featured banner */}
        <div style={{ margin: '16px', background: 'linear-gradient(135deg,#7C3AED,#5B21B6)', borderRadius: 20, padding: '20px', color: 'white' }}>
          <div style={{ fontSize: 12, opacity: 0.8, marginBottom: 6 }}>✨ 이번 주 AI 추천 아티스트</div>
          <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 4 }}>아이유 (IU)</div>
          <div style={{ fontSize: 13, opacity: 0.8, marginBottom: 16 }}>가사 변형 · 커버곡 · 이미지 변형 모두 가능</div>
          <button className="btn btn-sm" style={{ background: 'rgba(255,255,255,0.25)', color: 'white', border: '1px solid rgba(255,255,255,0.4)', width: 'auto' }}
            onClick={() => navigate('ai-play')}>
            AI 놀기 시작 ✨
          </button>
        </div>

        {/* Popular artists */}
        <div className="section">
          <div className="section-title">인기 아티스트</div>
        </div>
        <div className="h-scroll" style={{ paddingBottom: 4 }}>
          {artists.map(artist => (
            <div key={artist.id} className="artist-card" style={{ background: artist.color + '22', borderColor: 'transparent' }}>
              <div className="artist-avatar" style={{ background: artist.color + '33' }}>
                <span style={{ fontSize: 28 }}>{artist.emoji}</span>
              </div>
              <div className="artist-name" style={{ fontSize: 11 }}>{artist.shortName}</div>
              <div style={{ fontSize: 9, color: 'var(--text-sec)' }}>🤖 AI동의</div>
            </div>
          ))}
        </div>

        {/* Recommended songs */}
        <div className="section">
          <div className="section-title">추천 곡</div>
        </div>
        <div style={{ background: 'white', borderRadius: 'var(--radius)', margin: '0 16px', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
          {featuredSongs.map(song => (
            <div key={song.id} className="song-item">
              <div className="song-emoji" style={{ background: 'var(--primary-light)' }}>
                {song.emoji}
              </div>
              <div className="song-info">
                <div className="song-title">{song.title}</div>
                <div className="song-meta">{song.artist}</div>
              </div>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                {song.aiTypes.map(t => (
                  <span key={t} className="ai-badge" style={{ fontSize: 9 }}>
                    🤖{t === 'lyrics' ? '가사' : t === 'cover' ? '커버' : '이미지'}
                  </span>
                ))}
                <button
                  className="btn btn-primary btn-sm"
                  style={{ fontSize: 12, padding: '6px 12px' }}
                  onClick={() => handleAIPlay(song.title)}
                >
                  AI ▶
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div style={{ padding: '16px' }}>
          <button className="btn btn-primary" onClick={() => isSubscribed ? navigate('ai-play') : navigate('subscription')}>
            ✨ AI 놀기 시작
          </button>
          {!isSubscribed && (
            <div style={{ textAlign: 'center', marginTop: 8, fontSize: 12, color: 'var(--text-sec)' }}>
              월 ₩3,000으로 무제한 창작
            </div>
          )}
        </div>
      </div>
    </>
  );
}
