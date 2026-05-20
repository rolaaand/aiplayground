import React, { useState } from 'react';
import { useApp } from '../App';
import { artists, allSongs } from '../mockData';
import type { Artist, Song } from '../types';

type Tab = 'all' | 'artist' | 'song' | 'album';

const AI_LABEL: Record<string, string> = { lyrics: 'AI가사', cover: 'AI커버', image: 'AI이미지' };

export default function SearchScreen() {
  const { navigate, isSubscribed } = useApp();
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<Tab>('all');

  const q = query.trim().toLowerCase();

  const matchedArtists: Artist[] = q
    ? artists.filter(a => a.name.toLowerCase().includes(q) || a.shortName.includes(q))
    : artists;

  const matchedSongs: Song[] = q
    ? allSongs.filter(s => s.title.toLowerCase().includes(q) || s.artist.includes(q))
    : allSongs.slice(0, 8);

  const handleItemClick = () => {
    if (!isSubscribed) navigate('subscription');
    else navigate('ai-play');
  };

  return (
    <>
      <div style={{ background: 'white', borderBottom: '1px solid var(--border)', paddingTop: 4 }}>
        <div className="search-bar" style={{ margin: '8px 16px' }}>
          <span style={{ fontSize: 16 }}>🔍</span>
          <input
            className="search-input"
            placeholder="아티스트, 곡, 앨범 검색"
            value={query}
            onChange={e => setQuery(e.target.value)}
            autoFocus
          />
          {query && (
            <button style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 16, color: 'var(--text-muted)' }}
              onClick={() => setQuery('')}>✕</button>
          )}
        </div>
        <div style={{ display: 'flex', gap: 0, padding: '0 12px' }}>
          {(['all', 'artist', 'song', 'album'] as Tab[]).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              style={{
                padding: '8px 14px', border: 'none', background: 'none', cursor: 'pointer',
                fontSize: 13, fontWeight: 700,
                color: tab === t ? 'var(--primary)' : 'var(--text-muted)',
                borderBottom: tab === t ? '2px solid var(--primary)' : '2px solid transparent',
              }}
            >
              {t === 'all' ? '전체' : t === 'artist' ? '아티스트' : t === 'song' ? '곡' : '앨범'}
            </button>
          ))}
        </div>
      </div>

      <div className="screen-content">
        {q && (
          <div style={{ padding: '12px 16px', fontSize: 12, color: 'var(--text-sec)' }}>
            검색 결과 {(tab === 'all' ? matchedArtists.length + matchedSongs.length : tab === 'artist' ? matchedArtists.length : matchedSongs.length)}건
          </div>
        )}

        {/* Artists */}
        {(tab === 'all' || tab === 'artist') && matchedArtists.length > 0 && (
          <div>
            {tab === 'all' && <div className="section-title" style={{ padding: '8px 16px 4px', fontSize: 13, color: 'var(--text-sec)' }}>아티스트</div>}
            <div style={{ background: 'white', borderRadius: 'var(--radius)', margin: '0 16px 12px', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
              {matchedArtists.map(a => (
                <div key={a.id} className="song-item" onClick={handleItemClick}>
                  <div className="song-emoji" style={{ background: a.color + '33', fontSize: 24 }}>{a.emoji}</div>
                  <div className="song-info">
                    <div className="song-title">{a.name}</div>
                    <div className="song-meta">아티스트 · {a.genre}</div>
                  </div>
                  <span className="ai-badge" style={{ background: '#D1FAE5', color: '#065F46' }}>🤖 AI동의</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Songs */}
        {(tab === 'all' || tab === 'song') && matchedSongs.length > 0 && (
          <div>
            {tab === 'all' && <div className="section-title" style={{ padding: '4px 16px', fontSize: 13, color: 'var(--text-sec)' }}>곡</div>}
            <div style={{ background: 'white', borderRadius: 'var(--radius)', margin: '0 16px 12px', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
              {matchedSongs.map(song => (
                <div key={song.id} className="song-item" onClick={handleItemClick}>
                  <div className="song-emoji" style={{ background: 'var(--primary-light)' }}>{song.emoji}</div>
                  <div className="song-info">
                    <div className="song-title">{song.title}</div>
                    <div className="song-meta">곡 · {song.artist}</div>
                  </div>
                  <div style={{ display: 'flex', gap: 4, flexDirection: 'column', alignItems: 'flex-end' }}>
                    {song.aiTypes.map(t => (
                      <span key={t} className="ai-badge" style={{ fontSize: 9 }}>🤖{AI_LABEL[t]}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Albums (simulated) */}
        {(tab === 'all' || tab === 'album') && (
          <div>
            {tab === 'all' && <div className="section-title" style={{ padding: '4px 16px', fontSize: 13, color: 'var(--text-sec)' }}>앨범</div>}
            <div style={{ background: 'white', borderRadius: 'var(--radius)', margin: '0 16px 12px', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
              {[{ emoji: '💜', name: 'LILAC', artist: '아이유', ai: '🤖AI이미지' }, { emoji: '🧈', name: 'Butter', artist: 'BTS', ai: '🤖AI가사' }]
                .filter(a => !q || a.name.toLowerCase().includes(q) || a.artist.includes(q))
                .map(album => (
                  <div key={album.name} className="song-item" onClick={handleItemClick}>
                    <div className="song-emoji" style={{ background: 'var(--primary-light)' }}>{album.emoji}</div>
                    <div className="song-info">
                      <div className="song-title">{album.name}</div>
                      <div className="song-meta">앨범 · {album.artist}</div>
                    </div>
                    <span className="ai-badge" style={{ fontSize: 9 }}>{album.ai}</span>
                  </div>
                ))}
            </div>
          </div>
        )}

        {!q && (
          <div style={{ padding: '20px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
            AI 동의 콘텐츠만 검색됩니다 🤖
          </div>
        )}
      </div>
    </>
  );
}
