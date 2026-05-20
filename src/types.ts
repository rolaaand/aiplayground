export type ScreenName =
  | 'home'
  | 'search'
  | 'ai-play'
  | 'subscription'
  | 'my-area'
  | 'lyrics-flow'
  | 'cover-flow'
  | 'image-flow';

export interface LyricLine {
  id: string;
  text: string;
}

export interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: string;
  emoji: string;
  aiTypes: ('lyrics' | 'cover' | 'image')[];
  lyrics: LyricLine[];
}

export interface Artist {
  id: string;
  name: string;
  shortName: string;
  genre: string;
  emoji: string;
  color: string;
  aiConsent: boolean;
  songs: Song[];
}

export interface MyCreation {
  id: string;
  type: 'lyrics' | 'cover' | 'image';
  title: string;
  subtitle: string;
  emoji: string;
  timestamp: string;
  likes: number;
  isLiked: boolean;
}
