import React, { useState } from 'react';
import { useApp } from '../App';
import { coverAISongs, voiceArtists } from '../mockData';
import type { Song } from '../types';

type Step = 1 | 2 | 3;

function StepBar({ step }: { step: Step }) {
  return (
    <div className="step-progress">
      {[1, 2, 3].map(s => (
        <div key={s} className={`step-dot${s === step ? ' active' : s < step ? ' done' : ''}`} />
      ))}
    </div>
  );
}

export default function CoverFlow() {
  const { goBack, navigate, addCreation, showToast } = useApp();
  const [step, setStep] = useState<Step>(1);
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);
  const [selectedVoiceId, setSelectedVoiceId] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const [playingPreview, setPlayingPreview] = useState('');

  const selectedVoice = voiceArtists.find(v => v.id === selectedVoiceId);

  const handleBack = () => {
    if (step === 1) goBack();
    else setStep(s => (s - 1) as Step);
  };

  const generateCover = () => {
    setIsLoading(true);
    setTimeout(() => { setIsLoading(false); setStep(3); }, 3500);
  };

  const handleComplete = () => {
    if (!selectedSong || !selectedVoice) return;
    addCreation({
      type: 'cover',
      title: `${selectedSong.title} — ${selectedVoice.name} 목소리 ver.`,
      subtitle: `${selectedSong.artist} 원곡 | ${selectedVoice.name} 커버`,
      emoji: selectedSong.emoji,
    });
    showToast('🎉 내 영역에 저장되었습니다!');
    navigate('my-area');
  };

  const stepTitles = ['곡 선택', '음성 선택', '커버곡 완성'];

  return (
    <>
      <div className="screen-header">
        <button className="back-btn" onClick={handleBack}>←</button>
        <div>
          <div className="header-title">🎤 커버곡 만들기</div>
          <div className="header-sub">Step {step}/3 — {stepTitles[step - 1]}</div>
        </div>
      </div>
      <StepBar step={step} />

      <div className="screen-content" style={{ position: 'relative' }}>
        {isLoading && (
          <div className="loading-overlay">
            <div className="spinner" />
            <div className="loading-text">🎤 AI가 커버곡을 생성 중...</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>음성 합성에 약 10-20초 소요됩니다</div>
          </div>
        )}

        {/* Step 1: Song selection */}
        {step === 1 && (
          <div>
            <div className="section">
              <div className="section-title">🎵 커버할 곡을 선택하세요</div>
              <div className="section-sub">AI 커버가 가능한 곡만 표시됩니다</div>
            </div>
            <div style={{ background: 'white', borderRadius: 'var(--radius)', margin: '0 16px', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
              {coverAISongs.map(song => (
                <div key={song.id} className="song-item"
                  style={{ background: selectedSong?.id === song.id ? 'var(--primary-light)' : 'white' }}
                  onClick={() => setSelectedSong(song)}
                >
                  <div className="song-emoji" style={{ background: 'var(--primary-light)' }}>{song.emoji}</div>
                  <div className="song-info">
                    <div className="song-title">{song.title}</div>
                    <div className="song-meta">{song.artist} · {song.duration}</div>
                  </div>
                  {selectedSong?.id === song.id && <span style={{ fontSize: 20, color: 'var(--primary)' }}>✓</span>}
                </div>
              ))}
            </div>
            <div style={{ padding: 16 }}>
              <button className="btn btn-primary" disabled={!selectedSong} onClick={() => setStep(2)}>
                곡 선택 완료 →
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Voice selection */}
        {step === 2 && (
          <div>
            <div className="section">
              <div className="section-title">🎤 어떤 아티스트 목소리로?</div>
              <div className="section-sub">음성 동의 아티스트만 선택 가능합니다</div>
            </div>
            <div style={{ padding: '0 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
              {voiceArtists.map(v => (
                <div key={v.id}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 14,
                    padding: '14px 16px', borderRadius: 16,
                    border: `2px solid ${selectedVoiceId === v.id ? 'var(--primary)' : 'var(--border)'}`,
                    background: selectedVoiceId === v.id ? 'var(--primary-light)' : 'white',
                    cursor: 'pointer', transition: 'all 0.15s',
                  }}
                  onClick={() => setSelectedVoiceId(v.id)}
                >
                  <div style={{
                    width: 52, height: 52, borderRadius: '50%', background: v.color + '33',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, flexShrink: 0,
                  }}>
                    {v.emoji}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)' }}>{v.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-sec)', marginTop: 2 }}>{v.sample}</div>
                  </div>
                  <button
                    className="btn btn-outline btn-sm"
                    onClick={e => {
                      e.stopPropagation();
                      setPlayingPreview(playingPreview === v.id ? '' : v.id);
                      showToast(`🎧 ${v.name} 샘플 재생 중...`);
                    }}
                    style={{ fontSize: 12 }}
                  >
                    {playingPreview === v.id ? '⏸ 정지' : '▶ 샘플'}
                  </button>
                </div>
              ))}
            </div>
            <div style={{ padding: 16 }}>
              <button className="btn btn-primary" disabled={!selectedVoiceId} onClick={generateCover}>
                🎤 커버곡 생성하기
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Result */}
        {step === 3 && selectedSong && selectedVoice && (
          <div>
            <div style={{ padding: '20px 16px 8px', textAlign: 'center' }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>🎵</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--text)' }}>커버곡 완성!</div>
              <div style={{ fontSize: 13, color: 'var(--text-sec)', marginTop: 4 }}>
                ✅ {selectedSong.title} — {selectedVoice.name} 목소리 ver.
              </div>
            </div>
            <div style={{ padding: '8px 16px' }}>
              <div className="player">
                <div className="player-track">
                  <div style={{ fontSize: 48 }}>{selectedSong.emoji}</div>
                  <div className="player-info">
                    <div className="player-title">{selectedSong.title}</div>
                    <div className="player-sub">{selectedVoice.name} 목소리 · AI Cover</div>
                  </div>
                </div>
                <div className="player-controls">
                  <button className="play-btn" onClick={() => setIsPlaying(p => !p)}>
                    {isPlaying ? '⏸' : '▶'}
                  </button>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: isPlaying ? '45%' : '20%', transition: 'width 0.5s' }} />
                  </div>
                  <span className="time">0:58 / {selectedSong.duration}</span>
                </div>
              </div>
            </div>
            <div style={{ padding: '0 16px', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button className="btn btn-primary" onClick={() => setShowShare(true)}>📤 공유하기</button>
              <button className="btn btn-secondary" onClick={() => showToast('💾 기기에 저장되었습니다')}>💾 저장</button>
              <button className="btn btn-outline" onClick={handleComplete}>❤️ 내 영역에 게재</button>
            </div>

            {showShare && (
              <div className="share-sheet">
                <div style={{ fontSize: 15, fontWeight: 700, textAlign: 'center' }}>공유하기</div>
                <div className="share-options">
                  {[{ icon: '💬', label: '카카오톡' }, { icon: '📸', label: '인스타그램' }, { icon: '🔗', label: '링크 복사' }, { icon: '📩', label: '더 보기' }].map(o => (
                    <button key={o.label} className="share-opt" onClick={() => { showToast(`${o.label}로 공유됨!`); setShowShare(false); }}>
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
        )}
      </div>
    </>
  );
}
