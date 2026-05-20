import React, { createContext, useContext, useState, useCallback } from 'react';
import type { ScreenName, MyCreation } from './types';
import { initialCreations } from './mockData';
import HomeScreen from './screens/HomeScreen';
import SearchScreen from './screens/SearchScreen';
import AIPlayScreen from './screens/AIPlayScreen';
import SubscriptionScreen from './screens/SubscriptionScreen';
import MyAreaScreen from './screens/MyAreaScreen';
import LyricsFlow from './screens/LyricsFlow';
import CoverFlow from './screens/CoverFlow';
import ImageFlow from './screens/ImageFlow';

interface AppCtx {
  screen: ScreenName;
  navigate: (s: ScreenName) => void;
  goBack: () => void;
  isSubscribed: boolean;
  setSubscribed: (v: boolean) => void;
  creations: MyCreation[];
  addCreation: (c: Omit<MyCreation, 'id' | 'timestamp' | 'likes' | 'isLiked'>) => void;
  toggleLike: (id: string) => void;
  toast: string;
  showToast: (msg: string) => void;
}

export const AppContext = createContext<AppCtx>(null!);
export const useApp = () => useContext(AppContext);

const NAV_SCREENS: ScreenName[] = ['home', 'search', 'ai-play', 'my-area'];

function StatusBar() {
  return (
    <div className="status-bar">
      <span className="status-time">9:41</span>
      <div className="status-icons">
        <span>●●●</span>
        <span>▶</span>
        <span>🔋</span>
      </div>
    </div>
  );
}

function BottomNav() {
  const { screen, navigate } = useApp();
  const tabs = [
    { id: 'home' as ScreenName, icon: '🏠', label: '홈' },
    { id: 'search' as ScreenName, icon: '🔍', label: '검색' },
    { id: 'ai-play' as ScreenName, icon: '✨', label: 'AI 놀기' },
    { id: 'my-area' as ScreenName, icon: '👤', label: '내 영역' },
  ];
  if (!NAV_SCREENS.includes(screen)) return null;
  return (
    <div className="bottom-nav">
      {tabs.map(t => (
        <button
          key={t.id}
          className={`nav-item${screen === t.id ? ' active' : ''}`}
          onClick={() => navigate(t.id)}
        >
          <span className="nav-icon">{t.icon}</span>
          <span className="nav-label">{t.label}</span>
        </button>
      ))}
    </div>
  );
}

function PhoneFrame({ children }: { children: React.ReactNode }) {
  const { toast } = useApp();
  return (
    <div className="phone-shell">
      <div className="phone-notch"><div className="notch-bar" /></div>
      <div className="phone-screen">
        {toast && <div className="toast">{toast}</div>}
        {children}
      </div>
    </div>
  );
}

function ScreenRouter() {
  const { screen } = useApp();
  switch (screen) {
    case 'home': return <HomeScreen />;
    case 'search': return <SearchScreen />;
    case 'ai-play': return <AIPlayScreen />;
    case 'subscription': return <SubscriptionScreen />;
    case 'my-area': return <MyAreaScreen />;
    case 'lyrics-flow': return <LyricsFlow />;
    case 'cover-flow': return <CoverFlow />;
    case 'image-flow': return <ImageFlow />;
    default: return <HomeScreen />;
  }
}

export default function App() {
  const [screen, setScreen] = useState<ScreenName>('home');
  const [history, setHistory] = useState<ScreenName[]>([]);
  const [isSubscribed, setSubscribed] = useState(false);
  const [creations, setCreations] = useState<MyCreation[]>(initialCreations);
  const [toast, setToast] = useState('');

  const navigate = useCallback((s: ScreenName) => {
    setHistory(h => [...h, screen]);
    setScreen(s);
  }, [screen]);

  const goBack = useCallback(() => {
    setHistory(h => {
      const next = [...h];
      const prev = next.pop() ?? 'home';
      setScreen(prev);
      return next;
    });
  }, []);

  const addCreation = useCallback((c: Omit<MyCreation, 'id' | 'timestamp' | 'likes' | 'isLiked'>) => {
    setCreations(prev => [{
      ...c,
      id: Date.now().toString(),
      timestamp: new Date().toLocaleString('ko-KR', { dateStyle: 'short', timeStyle: 'short' }),
      likes: 0,
      isLiked: false,
    }, ...prev]);
  }, []);

  const toggleLike = useCallback((id: string) => {
    setCreations(prev => prev.map(c =>
      c.id === id ? { ...c, isLiked: !c.isLiked, likes: c.isLiked ? c.likes - 1 : c.likes + 1 } : c
    ));
  }, []);

  let toastTimer: ReturnType<typeof setTimeout>;
  const showToast = useCallback((msg: string) => {
    setToast(msg);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => setToast(''), 2200);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <AppContext.Provider value={{
      screen, navigate, goBack,
      isSubscribed, setSubscribed,
      creations, addCreation, toggleLike,
      toast, showToast,
    }}>
      <PhoneFrame>
        <StatusBar />
        <ScreenRouter />
        <BottomNav />
      </PhoneFrame>
    </AppContext.Provider>
  );
}
