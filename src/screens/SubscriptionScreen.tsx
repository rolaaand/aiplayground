import React from 'react';
import { useApp } from '../App';

export default function SubscriptionScreen() {
  const { goBack, navigate, setSubscribed, isSubscribed, showToast } = useApp();

  const handlePurchase = () => {
    setSubscribed(true);
    showToast('🎉 이용권 구매 완료!');
    navigate('ai-play');
  };

  return (
    <>
      <div className="screen-header">
        <button className="back-btn" onClick={goBack}>←</button>
        <div>
          <div className="header-title">💳 이용권 구매</div>
        </div>
      </div>

      <div className="screen-content">
        <div className="plan-card" style={{ marginTop: 16 }}>
          <div style={{ fontSize: 13, opacity: 0.8, marginBottom: 8 }}>AI 놀이터 이용권</div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
            <span className="plan-price">₩3,000</span>
            <span className="plan-period">/ 월</span>
          </div>
          <div className="plan-features">
            {['가사 변형', '커버곡 생성', '이미지 변형', '무제한 창작', '공유 기능', 'AI 창작물 저장'].map(f => (
              <div key={f} className="plan-feature">
                <span style={{ background: 'rgba(255,255,255,0.3)', borderRadius: '50%', width: 20, height: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11 }}>✓</span>
                {f}
              </div>
            ))}
          </div>
        </div>

        <div style={{ padding: '16px' }}>
          <div className="card" style={{ marginBottom: 12 }}>
            <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>💡 이런 걸 할 수 있어요</div>
            {[
              { emoji: '🎵', title: '가사 변형으로 나만의 곡 만들기', desc: 'LLM이 선택 가사를 원하는 분위기로 변형해드려요' },
              { emoji: '🎤', title: '아티스트 목소리로 커버', desc: 'AI 음성 합성으로 좋아하는 아티스트 목소리 커버곡' },
              { emoji: '🎨', title: '이미지 스타일 변환', desc: '픽사 3D, 수채화, 팝아트 등 다양한 스타일로 변환' },
            ].map(item => (
              <div key={item.title} style={{ display: 'flex', gap: 12, paddingTop: 12, borderTop: '1px solid var(--border)', marginTop: 8, alignItems: 'flex-start' }}>
                <div style={{ fontSize: 24, flexShrink: 0 }}>{item.emoji}</div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 2 }}>{item.title}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-sec)' }}>{item.desc}</div>
                </div>
              </div>
            ))}
          </div>

          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12, lineHeight: 1.6, textAlign: 'center' }}>
            AI 동의 아티스트 콘텐츠만 제공됩니다.<br />결제는 카카오페이 / 신용카드로 가능합니다.
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-outline" style={{ flex: 1 }} onClick={goBack}>취소</button>
            <button
              className="btn btn-primary"
              style={{ flex: 2 }}
              onClick={handlePurchase}
              disabled={isSubscribed}
            >
              {isSubscribed ? '✓ 구독 중' : '월 ₩3,000 구독하기'}
            </button>
          </div>

          {isSubscribed && (
            <div style={{ textAlign: 'center', marginTop: 12, padding: '12px', background: '#D1FAE5', borderRadius: 12 }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: '#065F46' }}>🎉 현재 이용권 보유 중</div>
              <div style={{ fontSize: 12, color: '#065F46', marginTop: 4 }}>다음 결제일: 2026.06.20</div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
