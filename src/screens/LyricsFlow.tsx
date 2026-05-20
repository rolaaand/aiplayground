import React, { useState } from 'react';
import { useApp } from '../App';
import { lyricsAISongs } from '../mockData';
import type { Song } from '../types';

const STYLES = ['힙합 스타일', '발라드풍', '재즈 감성', 'EDM 리믹스', '트로트 느낌'];

const AI_OPTIONS = [
  { label: '안 1', text: '이제 홀가분하게 날아가\n기억들을 훨훨 털어버려' },
  { label: '안 2', text: '그 기억도 이젠 빛이 돼\n새로운 길을 찾아 걸어가' },
  { label: '안 3', text: '잘 가라는 말 한마디\n이제 나는 자유야' },
];

type Step = 1 | 2 | 3 | 4 | 5;

function StepBar({ step }: { step: Step }) {
  return (
    <div className="step-progress">
      {[1, 2, 3, 4, 5].map(s => (
        <div key={s} className={`step-dot${s === step ? ' active' : s < step ? ' done' : ''}`} />
      ))}
    </div>
  );
}

export default function LyricsFlow() {
  const { goBack, navigate, addCreation, showToast } = useApp();
  const [step, setStep] = useState<Step>(1);
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);
  const [selectedLineIds, setSelectedLineIds] = useState<string[]>([]);
  const [selectedStyle, setSelectedStyle] = useState('');
  const [customStyle, setCustomStyle] = useState('');
  const [chosenOption, setChosenOption] = useState(-1);
  const [isLoading, setIsLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(32);
  const [showShare, setShowShare] = useState(false);

  const handleBack = () => {
    if (step === 1) goBack();
    else setStep(s => (s - 1) as Step);
  };

  const toggleLine = (id: string) => {
    setSelectedLineIds(prev =>
      prev.includes(id)
        ? prev.filter(x => x !== id)
        : prev.length < 4 ? [...prev, id] : prev
    );
  };

  const generateLyrics = () => {
    setIsLoading(true);
    setTimeout(() => { setIsLoading(false); setStep(4); }, 2200);
  };

  const generateMusic = () => {
    setIsLoading(true);
    setTimeout(() => { setIsLoading(false); setStep(5); }, 3000);
  };

  const handleComplete = () => {
    if (!selectedSong) return;
    addCreation({
      type: 'lyrics',
      title: `${selectedSong.title} (가사 변형 ver.)`,
      subtitle: `${selectedSong.artist} | ${selectedStyle || customStyle} 스타일`,
      emoji: selectedSong.emoji,
    });
    showToast('🎉 내 영역에 저장되었습니다!');
    navigate('my-area');
  };

  const stepTitles = ['곡 선택', '가사 선택', 'AI 작사 요청', 'AI 가사 선택', '음악 생성 완료'];

  return (
    <>
      <div className="screen-header">
        <button className="back-btn" onClick={handleBack}>←</button>
        <div>
          <div className="header-title">✍️ 가사 변형</div>
          <div className="header-sub">Step {step}/5 — {stepTitles[step - 1]}</div>
        </div>
      </div>
      <StepBar step={step} />

      <div className="screen-content" style={{ position: 'relative' }}>
        {isLoading && (
          <div className="loading-overlay">
            <div className="spinner" />
            <div className="loading-text">
              {step === 3 ? '🤖 AI가 가사를 생성하고 있어요...' : '🎵 음악을 합성하고 있어요...'}
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>잠시만 기다려주세요</div>
          </div>
        )}

        {/* Step 1: Song selection */}
        {step === 1 && (
          <div>
            <div className="section">
              <div className="section-title">🎵 커버할 곡을 선택하세요</div>
              <div className="section-sub">AI 가사 변형이 가능한 곡만 표시됩니다</div>
            </div>
            <div style={{ background: 'white', borderRadius: 'var(--radius)', margin: '0 16px', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
              {lyricsAISongs.map(song => (
                <div key={song.id} className="song-item"
                  style={{ background: selectedSong?.id === song.id ? 'var(--primary-light)' : 'white' }}
                  onClick={() => setSelectedSong(song)}
                >
                  <div className="song-emoji" style={{ background: 'var(--primary-light)' }}>{song.emoji}</div>
                  <div className="song-info">
                    <div className="song-title">{song.title}</div>
                    <div className="song-meta">{song.artist} · {song.duration}</div>
                  </div>
                  {selectedSong?.id === song.id && <span style={{ fontSize: 20 }}>✓</span>}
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

        {/* Step 2: Lyrics view */}
        {step === 2 && selectedSong && (
          <div>
            <div className="section">
              <div className="section-title">🎵 {selectedSong.title}</div>
              <div className="section-sub">변형할 가사를 탭하여 선택하세요 (최대 4줄)</div>
              {selectedLineIds.length > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 12, color: 'var(--primary)', fontWeight: 700 }}>
                    {selectedLineIds.length}줄 선택됨
                  </span>
                  <button onClick={() => setSelectedLineIds([])} style={{ fontSize: 12, color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer' }}>
                    초기화
                  </button>
                </div>
              )}
            </div>
            <div style={{ padding: '0 16px' }}>
              {selectedSong.lyrics.map(line => (
                <div
                  key={line.id}
                  className={`lyric-line${selectedLineIds.includes(line.id) ? ' selected' : ''}`}
                  onClick={() => toggleLine(line.id)}
                >
                  {line.text}
                </div>
              ))}
            </div>
            <div style={{ padding: 16 }}>
              <button className="btn btn-primary" disabled={selectedLineIds.length === 0} onClick={() => setStep(3)}>
                선택 완료 → AI 변형
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Style selection */}
        {step === 3 && (
          <div>
            <div className="section">
              <div className="section-title">✍️ 어떤 분위기로 바꿔드릴까요?</div>
              <div className="section-sub">스타일을 선택하거나 직접 입력하세요</div>
            </div>
            <div style={{ padding: '0 16px' }}>
              <div className="chip-row" style={{ marginBottom: 16 }}>
                {STYLES.map(s => (
                  <button
                    key={s}
                    className={`chip${selectedStyle === s ? ' active' : ''}`}
                    onClick={() => { setSelectedStyle(s); setCustomStyle(''); }}
                  >
                    {s}
                  </button>
                ))}
              </div>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-sec)', marginBottom: 8 }}>또는 직접 입력</div>
              <textarea
                className="text-input"
                rows={3}
                placeholder="이별 후 홀가분한 느낌으로..."
                value={customStyle}
                onChange={e => { setCustomStyle(e.target.value); setSelectedStyle(''); }}
                style={{ resize: 'none' }}
              />
              <div style={{ height: 16 }} />
              <button
                className="btn btn-primary"
                disabled={!selectedStyle && !customStyle.trim()}
                onClick={generateLyrics}
              >
                🤖 AI 가사 생성
              </button>
            </div>
          </div>
        )}

        {/* Step 4: AI lyrics result */}
        {step === 4 && selectedSong && (
          <div>
            <div className="section">
              <div className="section-title">🤖 AI 가사 선택</div>
              <div className="section-sub">원하는 가사를 선택하세요</div>
            </div>
            <div style={{ padding: '0 16px' }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-sec)', marginBottom: 6 }}>원본 가사</div>
              <div style={{ padding: '12px 14px', background: '#F3F4F6', borderRadius: 12, marginBottom: 16, fontSize: 14, color: 'var(--text-sec)', lineHeight: 1.6 }}>
                {selectedSong.lyrics.filter(l => selectedLineIds.includes(l.id)).map(l => l.text).join('\n') || selectedSong.lyrics[0].text}
              </div>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-sec)', marginBottom: 8 }}>
                AI 생성 가사 (3가지 추천)
              </div>
              {AI_OPTIONS.map((opt, idx) => (
                <div
                  key={opt.label}
                  className={`lyric-option${chosenOption === idx ? ' selected' : ''}`}
                  onClick={() => setChosenOption(idx)}
                >
                  <div className="lyric-option-label">{opt.label}</div>
                  <div className="lyric-option-text" style={{ whiteSpace: 'pre-line' }}>{opt.text}</div>
                </div>
              ))}
              <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => { setChosenOption(-1); setStep(3); }}>
                  다시 생성
                </button>
                <button className="btn btn-primary" style={{ flex: 2 }} disabled={chosenOption < 0} onClick={generateMusic}>
                  {chosenOption >= 0 ? `${AI_OPTIONS[chosenOption].label} 선택 → 적용` : '가사를 선택하세요'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Step 5: Music result */}
        {step === 5 && selectedSong && (
          <div>
            <div style={{ padding: '20px 16px 8px', textAlign: 'center' }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>🎉</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--text)' }}>음악 생성 완료!</div>
              <div style={{ fontSize: 13, color: 'var(--text-sec)', marginTop: 4 }}>변형된 가사로 새로운 곡이 만들어졌어요</div>
            </div>
            <div style={{ padding: '8px 16px' }}>
              <div className="player">
                <div className="player-track">
                  <div style={{ fontSize: 48 }}>{selectedSong.emoji}</div>
                  <div className="player-info">
                    <div className="player-title">{selectedSong.title} (가사 변형 ver.)</div>
                    <div className="player-sub">{selectedSong.artist} | 내가 만든 곡</div>
                  </div>
                </div>
                <div className="player-controls">
                  <button className="play-btn" onClick={() => setIsPlaying(p => !p)}>
                    {isPlaying ? '⏸' : '▶'}
                  </button>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${progress}%` }} />
                  </div>
                  <span className="time">1:12 / 3:29</span>
                </div>
              </div>
            </div>
            <div style={{ padding: '0 16px', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button className="btn btn-primary" onClick={() => setShowShare(true)}>📤 공유하기</button>
              <button className="btn btn-secondary" onClick={() => showToast('💾 기기에 저장되었습니다')}>💾 저장 (MP3)</button>
              <button className="btn btn-outline" onClick={handleComplete}>❤️ 내 영역에 게재</button>
            </div>
            {showShare && (
              <div className="share-sheet">
                <div style={{ fontSize: 15, fontWeight: 700, textAlign: 'center' }}>공유하기</div>
                <div className="share-options">
                  {[
                    { icon: '💬', label: '카카오톡' },
                    { icon: '📸', label: '인스타그램' },
                    { icon: '🔗', label: '링크 복사' },
                    { icon: '📩', label: '더 보기' },
                  ].map(o => (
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
