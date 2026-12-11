export type SlideKind =
  | "intro"
  | "rules"
  | "qr_join"
  | "komunikat"
  | "bingo_rush"
  | "jaka_to_melodia"
  | "quiz_qr"
  | "rzucanie_kostka"
  | "finale";

export type KomunikatArt =
  | "tweens"
  | "legendary"
  | "siblings"
  | "red_outfit"
  | "rps"
  | "latecomer"
  | "unlucky_letters"
  | "table_shift"
  | "share_extra"
  | "screen_time"
  | "staring_contest";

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
  mood: "bordo" | "green" | "horizon";
  tip?: string;
}

export interface SlideOverride {
  title?: string;
  body?: string;
  durationSeconds?: number;
}

export type QuestionKind =
  | "geo"
  | "order"
  | "number"
  | "color"
  | "spot"
  | "zoom";
export type QuizAnswer =
  | number
  | string
  | number[]
  | { lat: number; lng: number }
  | { x: number; y: number };
export interface QuizQuestion {
  kind?: QuestionKind;
  imageUrl?: string;
  logoBackdrop?: string;
  imageLabel?: string;
  imageCredit?: string;
  imageSource?: string;
  answerLabel?: string;
  target?: QuizAnswer;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  items?: string[];
  acceptedAnswers?: string[];
  tolerance?: number;
  sourceUrl?: string;
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  timeSeconds: number;
  category: "Młodzież" | "Wigilijka" | "Trudne (dla starszych)";
}

export interface MelodyTrack {
  id: string;
  title: string;
  artist: string;
  hint: string;
  startMode: "Od początku" | "Od środka";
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
  answers: Record<
    number,
    {
      option: number;
      value?: QuizAnswer;
      points: number;
      correct: boolean;
      answeredAt: number;
      revision?: number;
    }
  >;
}

export type QuizPhase = "lobby" | "question" | "reveal" | "podium";

export interface HostSyncPayload {
  roomCode: string;
  phase: QuizPhase;
  questionIndex: number;
  totalQuestions: number;
  roundId?: number;
  serverTime?: number;
  question?: Omit<
    QuizQuestion,
    "target" | "correctIndex" | "acceptedAnswers" | "answerLabel" | "sourceUrl"
  > & { imageInConfig?: string };
  answerLabel?: string;
  correctIndex?: number;
  questionStartedAt?: number;
  questionSkippedAt?: number;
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
      answeredQuestionIndex?: number;
      answerRevision?: number;
      lastCorrect?: boolean;
      lastPoints?: number;
    }
  >;
}
