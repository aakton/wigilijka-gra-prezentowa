export type SlideKind =
  | 'intro'
  | 'rules'
  | 'qr_join'
  | 'komunikat'
  | 'bingo_rush'
  | 'jaka_to_melodia'
  | 'quiz_qr'
  | 'rzucanie_kostka'
  | 'finale';

export type KomunikatArt =
  | 'tweens'
  | 'legendary'
  | 'siblings'
  | 'red_outfit'
  | 'rps'
  | 'latecomer'
  | 'unlucky_letters'
  | 'table_shift'
  | 'share_extra'
  | 'screen_time'
  | 'staring_contest';

export interface SlideItem {
  id: string;
  orderNumber?: number; // 1..13 from plan table
  kind: SlideKind;
  badge: string;
  title: string;
  highlight?: string;
  body: string;
  durationSeconds?: number;
  art?: KomunikatArt;
  mood: 'bordo' | 'green' | 'horizon';
  tip?: string;
}

export interface SlideOverride {
  title?: string;
  body?: string;
  durationSeconds?: number;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  timeSeconds: number;
  category: 'Młodzież' | 'Wigilijka' | 'Trudne (dla starszych)';
}

export interface MelodyTrack {
  id: string;
  title: string;
  artist: string;
  hint: string;
  startMode: 'Od początku' | 'Od środka';
  startSeconds: number;
  audioUrl?: string; // Public Supabase Storage URL or local ObjectURL
  storagePath?: string; // Path inside wigilijka-media bucket
  fileName?: string;
}

export interface CloudConfig {
  questions?: QuizQuestion[] | null;
  tracks?: MelodyTrack[] | null;
  slideOverrides?: Record<string, SlideOverride> | null;
  earlyWinnerLimit?: number;
  updatedAt?: string;
}

export interface Player {
  id: string;
  name: string;
  avatar: string;
  joinedAt: number;
  joinOrder: number;
  isEarlyWinner: boolean;
  score: number;
  streak: number;
  lastCorrect?: boolean;
  lastPoints?: number;
  answers: Record<number, { option: number; points: number; correct: boolean; answeredAt: number }>;
}

export type QuizPhase =
  | 'lobby'
  | 'question'
  | 'reveal'
  | 'podium';

export interface HostSyncPayload {
  roomCode: string;
  phase: QuizPhase;
  questionIndex: number;
  totalQuestions: number;
  question?: {
    question: string;
    options: [string, string, string, string];
    timeSeconds: number;
    category: string;
  };
  correctIndex?: number;
  questionStartedAt?: number;
  earlyWinnerLimit: number;
  totalPlayers: number;
  leaderboard: Array<{
    id: string;
    name: string;
    avatar: string;
    score: number;
    rank: number;
    isEarlyWinner: boolean;
  }>;
  playerResults?: Record<
    string,
    {
      joinOrder: number;
      isEarlyWinner: boolean;
      score: number;
      rank: number;
      lastCorrect?: boolean;
      lastPoints?: number;
    }
  >;
}
