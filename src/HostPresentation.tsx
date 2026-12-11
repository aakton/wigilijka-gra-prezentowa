import { BackgroundMusic } from "./components/BackgroundMusic";
import {
  createInputChannel,
  SnapshotPublisher,
  QUESTION_PREPARATION_MS,
  ANSWER_WINDOW_MS,
  SKIP_ANSWER_WINDOW_MS,
} from "./lib/roomTransport";
import {
  PresentationContext,
  PresentationSettings,
  parsePresentationSettings,
  SETTINGS_SLIDE_ID,
  slideMotion,
} from "./lib/presentation";
import {
  publicQuestion,
  scoreAnswer,
  wireAnswer,
  roundPoints,
  rewindQuizPlayer,
} from "./lib/quiz";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Cloud,
  LayoutGrid,
  Maximize2,
  Minimize2,
  Printer,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { RealtimeChannel } from "@supabase/supabase-js";
import {
  DEFAULT_MELODY_TRACKS,
  DEFAULT_QUIZ_QUESTIONS,
  eventQuestions,
  SLIDES,
} from "./data/gameData";

import {
  fetchCloudConfig,
  saveCloudConfig,
  subscribeCloudUpdates,
} from "./lib/cloud";
import {
  QuizAnswer,
  HostSyncPayload,
  MelodyTrack,
  Player,
  QuizPhase,
  QuizQuestion,
  SlideItem,
  SlideOverride,
} from "./types";
import { LedBackground } from "./components/LedBackground";
import {
  IntroSlide,
  QrJoinSlide,
  RulesSlide,
} from "./components/slides/IntroSlides";
import { KomunikatSlide } from "./components/slides/KomunikatSlide";
import { BingoRushSlide } from "./components/slides/BingoRushSlide";
import { MelodyNavigation, MelodySlide } from "./components/slides/MelodySlide";
import { QuizSlide } from "./components/slides/QuizSlide";
import { DiceSlide } from "./components/slides/DiceSlide";
import { FinaleSlide } from "./components/slides/FinaleSlide";
import { BingoPrintModal } from "./components/BingoPrintModal";
import {
  QuizEditorModal,
  SlideGridModal,
  TrackManagerModal,
} from "./components/PresenterTools";

function generateRoomCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let res = "";
  for (let i = 0; i < 4; i++) {
    res += chars[Math.floor(Math.random() * chars.length)];
  }
  return res;
}

const HostPresentation: React.FC = () => {
  const [slideIndex, setSlideIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [rehearsal, setRehearsal] = useState(
    () => new URLSearchParams(location.search).get("rehearsal") === "1",
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const controlsVisible = rehearsal || menuOpen;
  const [settings, setSettings] = useState<PresentationSettings>(() =>
    parsePresentationSettings(
      localStorage.getItem("wigilijka-presentation-settings") ?? undefined,
    ),
  );
  const settingsDirty = useRef(false);
  const [settingsNotice, setSettingsNotice] = useState("");
  const [savingSettings, setSavingSettings] = useState(false);
  const melodyNavigationRef = useRef<MelodyNavigation | null>(null);
  const registerMelodyNavigation = useCallback(
    (nav: MelodyNavigation | null) => {
      melodyNavigationRef.current = nav;
    },
    [],
  );
  const announcementAdvanceRef = useRef<() => boolean>(() => false);
  const registerAnnouncementAdvance = useCallback((advance: () => boolean) => {
    announcementAdvanceRef.current = advance;
  }, []);
  const updateSettings = (patch: Partial<PresentationSettings>) => {
    settingsDirty.current = true;
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      localStorage.setItem(
        "wigilijka-presentation-settings",
        JSON.stringify(next),
      );
      return next;
    });
    setSettingsNotice("Ustawienia zmienione — zapisz dla innych komputerów.");
  };
  const switchMode = () => {
    const next = !rehearsal;
    setRehearsal(next);
    setMenuOpen(false);
    const nextRoomKey = next
      ? "wigilijka-rehearsal-room-code"
      : "wigilijka-room-code";
    const nextRoom = localStorage.getItem(nextRoomKey) || generateRoomCode();
    setRoomCode(nextRoom);
    setPlayers([]);
    setQuizPhase("lobby");
    setQuestionIndex(0);
    setRoundId(Date.now());
    setSubStep(0);
    const url = new URL(location.href);
    if (next) url.searchParams.set("rehearsal", "1");
    else url.searchParams.delete("rehearsal");
    history.replaceState(null, "", url);
  };
  const [subStep, setSubStep] = useState(0);
  const [blackout, setBlackout] = useState(false);
  const [speechQuiet, setSpeechQuiet] = useState(false);
  const [melodyPlaying, setMelodyPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Modals / Drawers
  const [showGrid, setShowGrid] = useState(false);
  const [showPrintBingo, setShowPrintBingo] = useState(false);
  const [showQuizEditor, setShowQuizEditor] = useState(false);
  const [showTrackManager, setShowTrackManager] = useState(false);
  const [bonusOverlay, setBonusOverlay] = useState<SlideItem | null>(null);

  // Room & Realtime state
  const [roomCode, setRoomCode] = useState<string>(() => {
    return (
      localStorage.getItem(
        rehearsal ? "wigilijka-rehearsal-room-code" : "wigilijka-room-code",
      ) || generateRoomCode()
    );
  });
  const [earlyWinnerLimit, setEarlyWinnerLimit] = useState<number>(5);
  const [connected, setConnected] = useState(false);
  const [players, setPlayers] = useState<Player[]>([]);

  // Cloud-synced configurable content
  const [questions, setQuestions] = useState<QuizQuestion[]>(() => {
    const saved = localStorage.getItem("wigilijka-quiz-questions");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0)
          return eventQuestions(parsed);
      } catch {
        // fallback
      }
    }
    return DEFAULT_QUIZ_QUESTIONS;
  });

  const [tracks, setTracks] = useState<MelodyTrack[]>(DEFAULT_MELODY_TRACKS);
  const [slideOverrides, setSlideOverrides] = useState<
    Record<string, SlideOverride>
  >({});
  const [cloudUpdatedAt, setCloudUpdatedAt] = useState<string | undefined>();
  const [cloudToast, setCloudToast] = useState(false);

  // Quiz runtime state
  const [quizPhase, setQuizPhase] = useState<QuizPhase>("lobby");
  const [questionIndex, setQuestionIndex] = useState(0);
  const [questionStartedAt, setQuestionStartedAt] = useState(0);
  const [questionSkippedAt, setQuestionSkippedAt] = useState<number>();
  const [roundId, setRoundId] = useState(Date.now());

  const channelRef = useRef<RealtimeChannel | null>(null);
  const publisherRef = useRef<SnapshotPublisher | null>(null);

  const effectiveSlides = useMemo(() => {
    return SLIDES.map((s) => {
      const ov = slideOverrides[s.id];
      if (!ov) return s;
      return {
        ...s,
        title: ov.title ?? s.title,
        body: ov.body ?? s.body,
        durationSeconds: ov.durationSeconds ?? s.durationSeconds,
      };
    });
  }, [slideOverrides]);

  const currentSlide = effectiveSlides[slideIndex];

  useEffect(() => {
    localStorage.setItem(
      rehearsal ? "wigilijka-rehearsal-room-code" : "wigilijka-room-code",
      roomCode,
    );
  }, [roomCode, rehearsal]);

  const loadCloud = useCallback(async (showToastOnUpdate = false) => {
    try {
      const cfg = await fetchCloudConfig();
      if (!cfg) return;
      if (
        cfg.questions &&
        cfg.questions.length > 0 &&
        stateRef.current.quizPhase === "lobby"
      ) {
        setQuestions(eventQuestions(cfg.questions));
        localStorage.setItem(
          "wigilijka-quiz-questions",
          JSON.stringify(eventQuestions(cfg.questions)),
        );
      }
      if (cfg.tracks && cfg.tracks.length > 0) {
        setTracks(cfg.tracks);
      }
      if (cfg.slideOverrides) {
        setSlideOverrides(cfg.slideOverrides);
        if (!settingsDirty.current) {
          const next = parsePresentationSettings(
            cfg.slideOverrides[SETTINGS_SLIDE_ID]?.body,
          );
          setSettings(next);
          localStorage.setItem(
            "wigilijka-presentation-settings",
            JSON.stringify(next),
          );
        }
      }
      if (cfg.earlyWinnerLimit) {
        setEarlyWinnerLimit(cfg.earlyWinnerLimit);
      }
      setCloudUpdatedAt(cfg.updatedAt);
      if (showToastOnUpdate) {
        setCloudToast(true);
        setTimeout(() => setCloudToast(false), 3000);
      }
    } catch {
      // Keep local fallback quietly if offline
    }
  }, []);

  useEffect(() => {
    loadCloud(false);
    const unsub = subscribeCloudUpdates(() => {
      loadCloud(true);
    });
    return unsub;
  }, [loadCloud]);

  const joinUrl = useMemo(() => {
    return `${window.location.origin}${window.location.pathname}?room=${roomCode}`;
  }, [roomCode]);

  const editorUrl = useMemo(() => {
    return `${window.location.origin}${window.location.pathname}?editor=1`;
  }, []);

  // Keep refs for realtime callbacks
  const stateRef = useRef({
    roundId,
    players,
    quizPhase,
    questionIndex,
    questionStartedAt,
    questionSkippedAt,
    questions,
    earlyWinnerLimit,
    roomCode,
  });
  stateRef.current = {
    roundId,
    players,
    quizPhase,
    questionIndex,
    questionStartedAt,
    questionSkippedAt,
    questions,
    earlyWinnerLimit,
    roomCode,
  };

  const buildSyncPayload = useCallback((): HostSyncPayload => {
    const s = stateRef.current;
    const sorted = [...s.players].sort(
      (a, b) => b.score - a.score || a.joinOrder - b.joinOrder,
    );
    const rankMap: Record<string, number> = {};
    sorted.forEach((p, i) => {
      rankMap[p.id] = i + 1;
    });

    const playerResults: HostSyncPayload["playerResults"] = {};
    for (const p of s.players) {
      playerResults[p.id] = {
        answeredQuestionIndex: p.answers[s.questionIndex]
          ? s.questionIndex
          : undefined,
        answerRevision: p.answers[s.questionIndex]?.revision,
        joinOrder: p.joinOrder,
        isEarlyWinner: p.isEarlyWinner,
        score: p.score,
        rank: rankMap[p.id] ?? 99,
        lastCorrect: p.lastCorrect,
        lastPoints: p.lastPoints,
      };
    }

    const q = s.questions[s.questionIndex];
    return {
      serverTime: Date.now(),
      roomCode: s.roomCode,
      phase: s.quizPhase,
      questionIndex: s.questionIndex,
      totalQuestions: s.questions.length,
      roundId: s.roundId,
      question: q ? publicQuestion(q) : undefined,
      answerLabel: s.quizPhase === "reveal" ? q?.answerLabel : undefined,
      correctIndex: s.quizPhase === "reveal" && q ? q.correctIndex : undefined,
      questionStartedAt: s.questionStartedAt,
      questionSkippedAt: s.questionSkippedAt,
      earlyWinnerLimit: s.earlyWinnerLimit,
      totalPlayers: s.players.length,
      leaderboard: sorted.slice(0, 10).map((p, idx) => ({
        id: p.id,
        name: p.name,
        avatar: p.avatar,
        score: p.score,
        rank: idx + 1,
        isEarlyWinner: p.isEarlyWinner,
      })),
      playerResults,
    };
  }, []);

  const broadcastSync = useCallback(() => {
    publisherRef.current?.request();
  }, []);

  // Connect Supabase Realtime channel
  useEffect(() => {
    const ch = createInputChannel(roomCode);
    const publisher = new SnapshotPublisher(roomCode, buildSyncPayload, () =>
      setSettingsNotice("Utracono kontakt z chmurą. Ponawiam połączenie…"),
    );
    publisherRef.current = publisher;
    channelRef.current = ch;

    ch.on("broadcast", { event: "player:join" }, ({ payload }) => {
      const incoming = payload as {
        id: string;
        name: string;
        avatar: string;
        joinedAt: number;
      };
      if (
        !incoming?.id ||
        typeof incoming.id !== "string" ||
        incoming.id.length > 80 ||
        !incoming?.name ||
        typeof incoming.name !== "string"
      )
        return;
      incoming.name = incoming.name.trim().slice(0, 18);
      incoming.avatar =
        typeof incoming.avatar === "string"
          ? incoming.avatar.slice(0, 8)
          : "🎁";
      if (!incoming.name) return;

      setPlayers((prev) => {
        const exists = prev.find((p) => p.id === incoming.id);
        if (exists) {
          if (
            exists.name === incoming.name &&
            exists.avatar === incoming.avatar
          )
            return prev;
          return prev.map((p) =>
            p.id === incoming.id
              ? { ...p, name: incoming.name, avatar: incoming.avatar }
              : p,
          );
        }
        const order = prev.length + 1;
        const isEarlyWinner = order <= stateRef.current.earlyWinnerLimit;
        return [
          ...prev,
          {
            id: incoming.id,
            name: incoming.name,
            avatar: incoming.avatar,
            joinedAt: incoming.joinedAt || Date.now(),
            joinOrder: order,
            isEarlyWinner,
            score: 0,
            streak: 0,
            answers: {},
          },
        ];
      });
    });

    ch.on("broadcast", { event: "player:answer" }, ({ payload }) => {
      const ans = payload as {
        playerId: string;
        questionIndex: number;
        value: QuizAnswer;
        roundId: number;
        revision?: number;
        answeredAt?: number;
      };
      const current = stateRef.current;
      const question = current.questions[current.questionIndex];
      const now = Date.now();
      if (
        !ans ||
        !question ||
        current.quizPhase !== "question" ||
        ans.roundId !== current.roundId ||
        ans.questionIndex !== current.questionIndex ||
        now < current.questionStartedAt ||
        now >
          (current.questionSkippedAt === undefined
            ? current.questionStartedAt +
              question.timeSeconds * 1000 +
              ANSWER_WINDOW_MS
            : current.questionSkippedAt + SKIP_ANSWER_WINDOW_MS)
      )
        return;
      const revision = ans.revision ?? 0;
      if (!Number.isSafeInteger(revision) || revision < 0) return;
      const value = wireAnswer(question, ans.value);
      const accuracy = scoreAnswer(question, value);
      if (accuracy === null) return;
      const selectedAt =
        typeof ans.answeredAt === "number" && Number.isFinite(ans.answeredAt)
          ? Math.max(current.questionStartedAt, Math.min(now, ans.answeredAt))
          : now;
      if (
        current.questionSkippedAt !== undefined &&
        selectedAt > current.questionSkippedAt
      )
        return;
      const points = roundPoints(
        question,
        accuracy,
        selectedAt - current.questionStartedAt,
      );
      setPlayers((players) =>
        players.map((player) => {
          if (
            player.id !== ans.playerId ||
            (player.answers[ans.questionIndex]?.revision ?? -1) >= revision
          )
            return player;
          return {
            ...player,
            answers: {
              ...player.answers,
              [ans.questionIndex]: {
                option: typeof value === "number" ? value : -1,
                value,
                points,
                correct: points >= 800,
                answeredAt: selectedAt,
                revision,
              },
            },
          };
        }),
      );
    });

    ch.subscribe((status) => {
      setConnected(status === "SUBSCRIBED");
    });

    return () => {
      publisher.stop();
      publisherRef.current = null;
      ch.unsubscribe();
    };
  }, [roomCode, buildSyncPayload]);

  // Broadcast state whenever players or quiz state changes, plus every 3s heartbeat
  useEffect(() => {
    if (!connected) return;
    broadcastSync();
  }, [
    connected,
    players,
    quizPhase,
    questionIndex,
    questionStartedAt,
    questionSkippedAt,
    roundId,
    earlyWinnerLimit,
    broadcastSync,
  ]);

  useEffect(() => {
    if (!connected) return;
    const id = window.setInterval(broadcastSync, 5000);
    return () => clearInterval(id);
  }, [connected, broadcastSync]);

  // Quiz phase handlers
  const openQuizQuestion = useCallback((index: number) => {
    setQuestionIndex(index);
    setQuizPhase("question");
    setQuestionSkippedAt(undefined);
    setQuestionStartedAt(Date.now() + QUESTION_PREPARATION_MS);
  }, []);

  const renewRoundId = useCallback(() => {
    setRoundId((prev) => Math.max(Date.now(), prev + 1));
  }, []);

  const handleStartQuiz = useCallback(() => {
    renewRoundId();
    openQuizQuestion(0);
  }, [openQuizQuestion, renewRoundId]);

  const revealedRound = useRef("");
  const handleShowReveal = useCallback(() => {
    const { roundId, questionIndex, quizPhase } = stateRef.current;
    const key = `${roundId}-${questionIndex}`;
    if (quizPhase !== "question" || revealedRound.current === key) return;
    revealedRound.current = key;
    setPlayers((players) =>
      players.map((player) => {
        const answer = player.answers[questionIndex];
        return {
          ...player,
          score: player.score + (answer?.points ?? 0),
          streak: answer?.correct ? player.streak + 1 : 0,
          lastCorrect: answer?.correct ?? false,
          lastPoints: answer?.points ?? 0,
        };
      }),
    );
    setQuizPhase("reveal");
  }, []);

  const roundDurationMs = (questions[questionIndex]?.timeSeconds ?? 0) * 1000;
  useEffect(() => {
    if (quizPhase !== "question") return;
    const revealAt =
      questionSkippedAt === undefined
        ? questionStartedAt + roundDurationMs + ANSWER_WINDOW_MS
        : questionSkippedAt + SKIP_ANSWER_WINDOW_MS;
    const timer = window.setTimeout(
      handleShowReveal,
      Math.max(0, revealAt - Date.now()),
    );
    return () => window.clearTimeout(timer);
  }, [
    quizPhase,
    questionStartedAt,
    questionSkippedAt,
    roundDurationMs,
    handleShowReveal,
  ]);

  const skipQuizTime = useCallback(() => {
    const current = stateRef.current;
    const cutoff = Date.now();
    const question = current.questions[current.questionIndex];
    if (
      !question ||
      current.quizPhase !== "question" ||
      current.questionSkippedAt !== undefined ||
      cutoff >= current.questionStartedAt + question.timeSeconds * 1000
    )
      return;
    // Use the deadline immediately in the host's realtime handler, even before React paints.
    stateRef.current.questionSkippedAt = cutoff;
    setQuestionSkippedAt(cutoff);
  }, []);

  const handleNextQuestion = useCallback(() => {
    if (questionIndex < questions.length - 1) {
      openQuizQuestion(questionIndex + 1);
    } else {
      setQuizPhase("podium");
    }
  }, [questionIndex, questions.length, openQuizQuestion]);

  const rewindQuiz = useCallback(
    (index: number) => {
      setPlayers((prev) =>
        prev.map((player) => rewindQuizPlayer(player, index)),
      );
      renewRoundId();
      if (index >= 0) {
        openQuizQuestion(index);
      } else {
        setQuestionIndex(0);
        setQuestionStartedAt(0);
        setQuestionSkippedAt(undefined);
        setQuizPhase("lobby");
      }
    },
    [openQuizQuestion, renewRoundId],
  );

  const handleResetQuiz = useCallback(() => {
    rewindQuiz(-1);
    setTimeout(() => loadCloud(false), 0);
  }, [loadCloud, rewindQuiz]);

  // Navigation (Presenter Clicker & Buttons)
  const goToSlide = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(effectiveSlides.length - 1, idx));
      setDirection(clamped < slideIndex ? -1 : 1);
      setSlideIndex(clamped);
      setMenuOpen(false);
      setSubStep(0);
    },
    [effectiveSlides.length, slideIndex],
  );

  const handleNext = useCallback(() => {
    if (
      (bonusOverlay ?? currentSlide).kind === "komunikat" &&
      announcementAdvanceRef.current()
    )
      return;
    if (bonusOverlay) {
      setBonusOverlay(null);
      return;
    }

    if (
      (currentSlide.kind === "bingo_rush" ||
        currentSlide.kind === "rzucanie_kostka") &&
      subStep === 0
    ) {
      setSubStep(1);
      return;
    }

    if (
      currentSlide.kind === "jaka_to_melodia" &&
      (melodyNavigationRef.current?.advance() ?? subStep === 0)
    )
      return;

    if (currentSlide.kind === "quiz_qr") {
      if (quizPhase === "lobby") {
        handleStartQuiz();
        return;
      }
      if (quizPhase === "question") {
        skipQuizTime();
        return;
      }
      if (quizPhase === "reveal") {
        handleNextQuestion();
        return;
      }
    }

    if (slideIndex < effectiveSlides.length - 1) {
      goToSlide(slideIndex + 1);
    }
  }, [
    bonusOverlay,
    currentSlide.kind,
    subStep,
    quizPhase,
    slideIndex,
    effectiveSlides.length,
    goToSlide,
    handleStartQuiz,
    skipQuizTime,
    handleNextQuestion,
  ]);

  const handlePrev = useCallback(() => {
    if (bonusOverlay) {
      setBonusOverlay(null);
      return;
    }

    if (currentSlide.kind === "quiz_qr" && quizPhase !== "lobby") {
      rewindQuiz(quizPhase === "podium" ? questionIndex : questionIndex - 1);
      return;
    }

    if (subStep > 0) {
      if (
        currentSlide.kind === "jaka_to_melodia" &&
        melodyNavigationRef.current?.back()
      )
        return;
      setDirection(-1);
      setSubStep(0);
      return;
    }

    if (slideIndex > 0) {
      goToSlide(slideIndex - 1);
    }
  }, [
    bonusOverlay,
    currentSlide.kind,
    quizPhase,
    questionIndex,
    rewindQuiz,
    subStep,
    slideIndex,
    goToSlide,
  ]);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((value) => !value);
  }, []);

  // Global keyboard listener for Presenter Clicker
  useEffect(() => {
    const anyModalOpen =
      showGrid || showPrintBingo || showQuizEditor || showTrackManager;

    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }

      if (e.key === "Escape") {
        setShowGrid(false);
        setShowPrintBingo(false);
        setShowQuizEditor(false);
        setShowTrackManager(false);
        setBonusOverlay(null);
        setMenuOpen(false);
        return;
      }

      if (e.key.toLowerCase() === "v") {
        setSpeechQuiet((quiet) => !quiet);
        return;
      }
      if (e.key.toLowerCase() === "m") {
        e.preventDefault();
        setMenuOpen((open) => !open);
        return;
      }
      if (anyModalOpen) return;

      if (
        e.key === "ArrowRight" ||
        e.key === "PageDown" ||
        e.key === " " ||
        e.key === "Enter"
      ) {
        e.preventDefault();
        if (!e.repeat) handleNext();
      } else if (
        e.key === "ArrowLeft" ||
        e.key === "PageUp" ||
        e.key === "Backspace"
      ) {
        e.preventDefault();
        if (!e.repeat) handlePrev();
      } else if (e.key.toLowerCase() === "b" || e.key === ".") {
        e.preventDefault();
        setBlackout((b) => !b);
      } else if (e.key.toLowerCase() === "f") {
        e.preventDefault();
        toggleFullscreen();
      } else if (e.key.toLowerCase() === "u") {
        e.preventDefault();
        toggleMute();
      } else if (e.key.toLowerCase() === "g") {
        e.preventDefault();
        setMenuOpen(true);
        setShowGrid((g) => !g);
      } else if (e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (slideIndex < effectiveSlides.length - 1) goToSlide(slideIndex + 1);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    showGrid,
    showPrintBingo,
    showQuizEditor,
    showTrackManager,
    handleNext,
    handlePrev,
    toggleFullscreen,
    toggleMute,
    slideIndex,
    effectiveSlides.length,
    goToSlide,
  ]);

  const activeSlide = bonusOverlay ?? currentSlide;
  const saveSettings = async () => {
    setSavingSettings(true);
    try {
      const cfg = await fetchCloudConfig();
      const overrides = {
        ...cfg?.slideOverrides,
        [SETTINGS_SLIDE_ID]: { body: JSON.stringify(settings) },
      };
      const saved = await saveCloudConfig({ slideOverrides: overrides });
      setSlideOverrides(saved.slideOverrides ?? {});
      settingsDirty.current = false;
      setSettingsNotice("Ustawienia zapisane w chmurze.");
    } catch (err) {
      setSettingsNotice(String(err));
    } finally {
      setSavingSettings(false);
    }
  };

  return (
    <PresentationContext.Provider
      value={{
        controlsVisible,
        settings,
        updateSettings,
        shortcutsEnabled:
          !showGrid && !showPrintBingo && !showQuizEditor && !showTrackManager,
      }}
    >
      <div
        className={`presentation ${rehearsal ? "presentation-rehearsal" : "presentation-live"} ${controlsVisible ? "controls-open" : ""} relative flex h-screen w-screen flex-col overflow-hidden select-none`}
      >
        <LedBackground mood={activeSlide.mood} blackout={blackout} />
        <BackgroundMusic
          overrides={slideOverrides}
          playlist={activeSlide.kind === "intro" ? "waiting" : "game"}
          volume={
            muted ||
            blackout ||
            (activeSlide.kind === "jaka_to_melodia" &&
              subStep === 1 &&
              melodyPlaying)
              ? 0
              : speechQuiet ||
                  activeSlide.kind === "komunikat" ||
                  activeSlide.kind === "rules"
                ? 0.12
                : 0.36
          }
        />

        {/* Live Cloud Sync Toast */}
        {cloudToast && controlsVisible && (
          <div className="fixed top-4 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 rounded-full border border-[#E3BD78] bg-[#1F4A3A]/95 px-5 py-2 text-xs font-extrabold text-[#F4EAD6] shadow-2xl">
            <Cloud className="h-4 w-4 text-[#E3BD78]" /> Zaktualizowano z
            chmury!
          </div>
        )}

        {/* Main Slide Stage */}
        <main className="relative flex-1 overflow-hidden">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={`${rehearsal ? "rehearsal" : "live"}-${activeSlide.id}`}
              custom={direction}
              variants={slideMotion}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="h-full w-full"
            >
              {activeSlide.kind === "intro" && <IntroSlide />}
              {activeSlide.kind === "rules" && <RulesSlide />}
              {activeSlide.kind === "qr_join" && (
                <QrJoinSlide
                  joinUrl={joinUrl}
                  roomCode={roomCode}
                  players={players}
                  earlyWinnerLimit={earlyWinnerLimit}
                  connected={connected}
                />
              )}
              {activeSlide.kind === "komunikat" && (
                <KomunikatSlide
                  slide={activeSlide}
                  registerAdvance={registerAnnouncementAdvance}
                />
              )}
              {activeSlide.kind === "bingo_rush" && (
                <BingoRushSlide
                  subStep={subStep}
                  onNextStep={() => setSubStep(1)}
                  onOpenPrintBingo={() => setShowPrintBingo(true)}
                />
              )}
              {activeSlide.kind === "jaka_to_melodia" && (
                <MelodySlide
                  subStep={subStep}
                  tracks={tracks}
                  onPlaybackChange={setMelodyPlaying}
                  registerNavigation={registerMelodyNavigation}
                  onNextStep={() => setSubStep(1)}
                  onOpenTrackManager={() => setShowTrackManager(true)}
                />
              )}
              {activeSlide.kind === "quiz_qr" && (
                <QuizSlide
                  questions={questions}
                  players={players}
                  phase={quizPhase}
                  questionIndex={questionIndex}
                  questionStartedAt={questionStartedAt}
                  joinUrl={joinUrl}
                  roomCode={roomCode}
                  onStartQuiz={handleStartQuiz}
                  questionSkippedAt={questionSkippedAt}
                  onSkipTime={skipQuizTime}
                  onNextQuestion={handleNextQuestion}
                  onResetQuiz={handleResetQuiz}
                  onOpenEditor={() => setShowQuizEditor(true)}
                  onAdvanceSlide={() => goToSlide(slideIndex + 1)}
                />
              )}
              {activeSlide.kind === "rzucanie_kostka" && (
                <DiceSlide subStep={subStep} onNextStep={() => setSubStep(1)} />
              )}
              {activeSlide.kind === "finale" && <FinaleSlide />}
            </motion.div>
          </AnimatePresence>

          {/* Close Bonus Overlay button if bonus is active */}
          {bonusOverlay && (
            <button
              onClick={() => setBonusOverlay(null)}
              className="absolute top-5 right-5 z-30 flex items-center gap-2 rounded-full border border-[#E3BD78] bg-[#2A0F12]/90 px-4 py-2 text-xs font-extrabold text-[#E3BD78] shadow-lg hover:bg-[#E3BD78] hover:text-[#241012] cursor-pointer"
            >
              <X className="h-4 w-4" /> Wróć do prezentacji
            </button>
          )}
        </main>

        {/* Subtle Bottom Presenter Bar */}
        {menuOpen && (
          <div className="organizer-menu no-print">
            <div className="flex flex-wrap items-center gap-3">
              <strong>{rehearsal ? "PRÓBA" : "MENU PROWADZĄCEGO"}</strong>
              <button onClick={switchMode}>
                {rehearsal ? "Przejdź do czystego pokazu" : "Przejdź do prób"}
              </button>
              <button onClick={() => setMenuOpen(false)}>Ukryj menu (M)</button>
              <button onClick={saveSettings} disabled={savingSettings}>
                {savingSettings
                  ? "Zapisywanie…"
                  : "Zapisz ustawienia w chmurze"}
              </button>
            </div>
            <p>
              Próba i pokaz mają osobne pokoje graczy. Ustawienia udostępnisz
              przyciskiem „Zapisz ustawienia w chmurze”.
            </p>
            <p>
              ← / → lub pilot: slajdy · quiz: dalej kończy czas · M: menu · G:
              plan · F: pełny ekran · U: wycisz tło · V: ścisz tło na mowę · B:
              wygaszenie
            </p>
            <p>
              Bingo: P pauza, W zwycięzca · Melodia: P odtwarzanie MP3, O
              odpowiedź, N kolejny utwór · Kostka: D losuj
            </p>
            <div className="flex flex-wrap gap-3">
              <label>
                Bingo co{" "}
                <select
                  value={settings.bingoIntervalMs}
                  onChange={(e) =>
                    updateSettings({
                      bingoIntervalMs: Number(
                        e.target.value,
                      ) as PresentationSettings["bingoIntervalMs"],
                    })
                  }
                >
                  {[2000, 2500, 3000, 4000, 5000].map((v) => (
                    <option key={v} value={v}>
                      {v / 1000} s
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Zakres bingo{" "}
                <select
                  value={settings.bingoMaxNumber}
                  onChange={(e) =>
                    updateSettings({
                      bingoMaxNumber: Number(e.target.value) as 75 | 90,
                    })
                  }
                >
                  <option value={75}>1–75</option>
                  <option value={90}>1–90</option>
                </select>
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={settings.diceDynamic}
                  onChange={(e) =>
                    updateSettings({ diceDynamic: e.target.checked })
                  }
                />{" "}
                Zmienna liczba na kostce
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={settings.diceAuto}
                  onChange={(e) =>
                    updateSettings({ diceAuto: e.target.checked })
                  }
                />{" "}
                Autozmiana kostki
              </label>
              <label>
                Co{" "}
                <input
                  type="number"
                  min="3"
                  max="60"
                  value={settings.diceIntervalSeconds}
                  onChange={(e) =>
                    updateSettings({
                      diceIntervalSeconds: Math.max(
                        3,
                        Math.min(60, Number(e.target.value)),
                      ),
                    })
                  }
                />{" "}
                s
              </label>
            </div>
            {settingsNotice && <p role="status">{settingsNotice}</p>}
          </div>
        )}
        {menuOpen && (
          <footer className="no-print z-20 flex items-center justify-between px-5 py-2.5 text-xs text-[#F4EAD6]/65 opacity-60 hover:opacity-100 transition-opacity duration-200">
            <div className="flex items-center gap-3">
              <span className="font-mono-num font-bold text-[#E3BD78]">
                {slideIndex + 1} / {effectiveSlides.length}
              </span>
              <span className="hidden sm:inline font-semibold">
                {currentSlide.title}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={handlePrev}
                title="Poprzedni (Strzałka w lewo / PageUp)"
                className="rounded-lg border border-[#E3BD78]/25 bg-[#1C0B0D]/70 p-2 hover:bg-[#4A1D1F] hover:text-[#F4EAD6] cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={handleNext}
                title="Następny (Strzałka w prawo / PageDown / Spacja)"
                className="rounded-lg border border-[#E3BD78]/25 bg-[#1C0B0D]/70 p-2 hover:bg-[#4A1D1F] hover:text-[#F4EAD6] cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <button
                onClick={() => setShowGrid(true)}
                title="Panel slajdów, współpraca w chmurze i bonusy (G)"
                className="flex items-center gap-1.5 rounded-lg border border-[#E3BD78]/25 bg-[#1C0B0D]/70 px-3 py-2 font-bold hover:bg-[#4A1D1F] hover:text-[#F4EAD6] cursor-pointer"
              >
                <LayoutGrid className="h-4 w-4 text-[#E3BD78]" />
                <span className="hidden md:inline">Panel (G)</span>
              </button>
              <button
                onClick={() => setShowPrintBingo(true)}
                title="Drukuj karty Bingo"
                className="rounded-lg border border-[#E3BD78]/25 bg-[#1C0B0D]/70 p-2 hover:bg-[#4A1D1F] hover:text-[#F4EAD6] cursor-pointer"
              >
                <Printer className="h-4 w-4 text-[#E3BD78]" />
              </button>
              <button
                onClick={toggleMute}
                title="Dźwięki (U)"
                className="rounded-lg border border-[#E3BD78]/25 bg-[#1C0B0D]/70 p-2 hover:bg-[#4A1D1F] hover:text-[#F4EAD6] cursor-pointer"
              >
                {muted ? (
                  <VolumeX className="h-4 w-4" />
                ) : (
                  <Volume2 className="h-4 w-4 text-[#E3BD78]" />
                )}
              </button>
              <button
                onClick={toggleFullscreen}
                title="Pełny ekran (F)"
                className="rounded-lg border border-[#E3BD78]/25 bg-[#1C0B0D]/70 p-2 hover:bg-[#4A1D1F] hover:text-[#F4EAD6] cursor-pointer"
              >
                {isFullscreen ? (
                  <Minimize2 className="h-4 w-4" />
                ) : (
                  <Maximize2 className="h-4 w-4 text-[#E3BD78]" />
                )}
              </button>
            </div>
          </footer>
        )}

        {/* Modals */}
        {showGrid && (
          <SlideGridModal
            slides={effectiveSlides}
            currentIndex={slideIndex}
            earlyWinnerLimit={earlyWinnerLimit}
            roomCode={roomCode}
            editorUrl={editorUrl}
            cloudUpdatedAt={cloudUpdatedAt}
            onSelectSlide={goToSlide}
            onLaunchBonus={(b) => {
              setBonusOverlay(b);
              setMenuOpen(false);
            }}
            onChangeEarlyLimit={(n) => {
              setEarlyWinnerLimit(n);
              saveCloudConfig({ earlyWinnerLimit: n }).catch(() => {});
            }}
            onRegenerateRoom={() => {
              setRoomCode(generateRoomCode());
              setPlayers([]);
              setQuizPhase("lobby");
            }}
            onSyncFromCloud={() => loadCloud(true)}
            onOpenQuizEditor={() => setShowQuizEditor(true)}
            onOpenTrackManager={() => setShowTrackManager(true)}
            onClose={() => setShowGrid(false)}
          />
        )}

        {showPrintBingo && (
          <BingoPrintModal onClose={() => setShowPrintBingo(false)} />
        )}

        {showQuizEditor && (
          <QuizEditorModal
            questions={questions}
            onSave={(nextQ) => {
              setQuestions(nextQ);
              localStorage.setItem(
                "wigilijka-quiz-questions",
                JSON.stringify(nextQ),
              );
            }}
            onClose={() => setShowQuizEditor(false)}
          />
        )}

        {showTrackManager && (
          <TrackManagerModal
            tracks={tracks}
            onSave={setTracks}
            onClose={() => setShowTrackManager(false)}
          />
        )}
      </div>
    </PresentationContext.Provider>
  );
};

export default HostPresentation;
