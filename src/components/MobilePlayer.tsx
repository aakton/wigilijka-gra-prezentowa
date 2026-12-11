import { sendPlayerEvent, SKIP_ANSWER_WINDOW_MS } from "../lib/roomTransport";
import { fetchCloudConfig } from "../lib/cloud";
import { imageToken, lastAnswerBefore } from "../lib/quiz";
import { AnswerControl } from "./InteractiveQuestion";
import { QuizAnswer } from "../types";
import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Check, Crown, Sparkles, Trophy, Wifi, WifiOff } from "lucide-react";
import { RealtimeChannel } from "@supabase/supabase-js";
import { PLAYER_AVATARS } from "../data/gameData";
import { createRoomChannel } from "../lib/supabase";
import { HostSyncPayload } from "../types";
import { StarGlyph } from "./CustomArt";

interface MobilePlayerProps {
  roomCode: string;
}

export const MobilePlayer: React.FC<MobilePlayerProps> = ({ roomCode }) => {
  const storageKey = `wigilijka-player-${roomCode}`;
  const [playerId] = useState<string>(() => {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      try {
        return JSON.parse(saved).id;
      } catch {
        // ignore
      }
    }
    return `p-${Math.random().toString(36).slice(2, 10)}`;
  });

  const [name, setName] = useState<string>(() => {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      try {
        return JSON.parse(saved).name || "";
      } catch {
        return "";
      }
    }
    return "";
  });

  const [avatar, setAvatar] = useState<string>(() => {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      try {
        return JSON.parse(saved).avatar || PLAYER_AVATARS[0];
      } catch {
        return PLAYER_AVATARS[0];
      }
    }
    return PLAYER_AVATARS[Math.floor(Math.random() * PLAYER_AVATARS.length)];
  });

  const [joined, setJoined] = useState<boolean>(() => {
    const saved = localStorage.getItem(storageKey);
    return Boolean(saved);
  });

  const [connected, setConnected] = useState(false);
  const [syncState, setSyncState] = useState<HostSyncPayload | null>(null);
  const draftHistory = useRef<{
    key: string;
    answers: { value: QuizAnswer; revision: number; answeredAt: number }[];
  }>({ key: "", answers: [] });
  const sequence = useRef(Date.now() * 100);
  const [timeLeft, setTimeLeft] = useState<number>(0);

  const [images, setImages] = useState<Record<string, string>>({});
  const [imageError, setImageError] = useState<string>();
  const [imageRetry, setImageRetry] = useState(0);
  const mediaKey = syncState?.question?.imageInConfig;
  const mediaQuestionId = syncState?.question?.id;
  useEffect(() => {
    if (!mediaKey || images[mediaKey]) return;
    let cancelled = false;
    setImageError(undefined);
    fetchCloudConfig()
      .then((cfg) => {
        const image = cfg?.questions?.find(
          (q) => q.id === mediaQuestionId,
        )?.imageUrl;
        if (!image || imageToken(image) !== mediaKey)
          throw Error(
            "Ilustracja została zmieniona. Poproś prowadzącego o ponowne rozpoczęcie quizu.",
          );
        if (!cancelled) setImages((prev) => ({ ...prev, [mediaKey]: image }));
      })
      .catch(() => {
        if (!cancelled)
          setImageError(
            "Nie można wczytać ilustracji. Sprawdź połączenie i spróbuj ponownie.",
          );
      });
    return () => {
      cancelled = true;
    };
  }, [mediaKey, mediaQuestionId, imageRetry]);

  const channelRef = useRef<RealtimeChannel | null>(null);
  const identity = useRef({ joined, name, avatar });
  identity.current = { joined, name, avatar };
  const clockOffset = useRef(0);
  const [sendError, setSendError] = useState("");
  const acknowledged = Boolean(syncState?.playerResults?.[playerId]);
  const sendJoin = () => {
    const p = identity.current;
    if (!p.joined || !p.name.trim()) return;
    void sendPlayerEvent(roomCode, "player:join", {
      id: playerId,
      name: p.name.trim(),
      avatar: p.avatar,
      joinedAt: Date.now(),
    }).catch(() => setSendError("Łączenie z prowadzącym…"));
  };

  useEffect(() => {
    const ch = createRoomChannel(roomCode);
    channelRef.current = ch;

    ch.on("broadcast", { event: "host:sync" }, ({ payload }) => {
      const state = payload as HostSyncPayload;
      if (state.serverTime) clockOffset.current = state.serverTime - Date.now();
      setSyncState(state);
      setSendError("");
    });

    // A small spread prevents 100 QR scans from becoming a same-millisecond channel-join storm.
    const delay = window.setTimeout(
      () =>
        ch.subscribe((status) => {
          setConnected(status === "SUBSCRIBED");
          if (status === "SUBSCRIBED") sendJoin();
        }),
      Math.random() * 1000,
    );
    return () => {
      clearTimeout(delay);
      ch.unsubscribe();
    };
  }, [roomCode, playerId]);

  useEffect(() => {
    if (!connected || !joined || acknowledged) return;
    sendJoin();
    const id = window.setInterval(sendJoin, 5000 + Math.random() * 2000);
    return () => clearInterval(id);
  }, [connected, joined, acknowledged, roomCode, playerId]);

  const acknowledgedQuestion =
    syncState?.playerResults?.[playerId]?.answeredQuestionIndex;
  const acknowledgedRevision =
    syncState?.playerResults?.[playerId]?.answerRevision ?? -1;
  const draftKey = `${syncState?.roundId}-${syncState?.questionIndex}`;
  const normalDeadline =
    (syncState?.questionStartedAt ?? 0) +
    (syncState?.question?.timeSeconds ?? 0) * 1000;
  const skipCutoff = syncState?.questionSkippedAt;
  const deadline = skipCutoff ?? normalDeadline;
  const activeDraft =
    draftHistory.current.key === draftKey
      ? lastAnswerBefore(draftHistory.current.answers, deadline)
      : undefined;
  const acknowledgedRef = useRef(acknowledgedRevision);
  acknowledgedRef.current = acknowledgedRevision;
  // Send the newest change at a limited rate and flush outstanding changes at the buzzer.
  useEffect(() => {
    if (!syncState?.question || syncState.phase !== "question") return;
    const { roundId, questionIndex, questionStartedAt = 0 } = syncState;
    const sendUntil =
      deadline +
      (skipCutoff === undefined ? 1850 : SKIP_ANSWER_WINDOW_MS - 250);
    const history = draftHistory;
    let pendingRevision = -1;
    let sentRevision = -1;
    let sentAt = 0;
    const send = async (final = false) => {
      const answer =
        history.current.key === draftKey
          ? lastAnswerBefore(history.current.answers, deadline)
          : undefined;
      const now = Date.now() + clockOffset.current;
      if (
        !answer ||
        answer.revision <= acknowledgedRef.current ||
        answer.revision === pendingRevision ||
        now < questionStartedAt ||
        now > sendUntil ||
        (!final &&
          sentRevision === answer.revision &&
          Date.now() - sentAt < 3600)
      )
        return;
      pendingRevision = answer.revision;
      sentRevision = answer.revision;
      sentAt = Date.now();
      try {
        await sendPlayerEvent(roomCode, "player:answer", {
          playerId,
          questionIndex,
          roundId,
          value: answer.value,
          revision: answer.revision,
          answeredAt: answer.answeredAt,
        });
      } catch {
        setSendError("Ponawiam zapis wyboru…");
      } finally {
        if (pendingRevision === answer.revision) pendingRevision = -1;
      }
    };
    const interval = window.setInterval(
      () => void send(),
      1650 + Math.random() * 500,
    );
    const flush = window.setTimeout(
      () => void send(true),
      Math.max(0, deadline - Date.now() - clockOffset.current) +
        Math.random() * (skipCutoff === undefined ? 240 : 650),
    );
    return () => {
      clearInterval(interval);
      clearTimeout(flush);
    };
  }, [
    draftKey,
    syncState?.phase,
    syncState?.questionStartedAt,
    deadline,
    skipCutoff,
    roomCode,
    playerId,
  ]);

  // Local countdown during question
  useEffect(() => {
    if (
      syncState?.phase !== "question" ||
      !syncState.question ||
      !syncState.questionStartedAt
    )
      return;
    const tick = () => {
      setTimeLeft(
        Math.max(
          0,
          Math.ceil((deadline - Date.now() - clockOffset.current) / 1000),
        ),
      );
    };
    tick();
    const id = window.setInterval(tick, 250);
    return () => clearInterval(id);
  }, [
    syncState?.phase,
    syncState?.questionIndex,
    syncState?.questionStartedAt,
    deadline,
  ]);

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = name.trim().slice(0, 18);
    if (!clean) return;
    localStorage.setItem(
      storageKey,
      JSON.stringify({ id: playerId, name: clean, avatar }),
    );
    setJoined(true);
  };

  const changeAnswer = (value: QuizAnswer) => {
    if (!syncState?.question || syncState.phase !== "question") return;
    const now = Date.now() + clockOffset.current;
    const start = syncState.questionStartedAt ?? 0;
    if (now < start || now > deadline) return;
    if (draftHistory.current.key !== draftKey) {
      draftHistory.current = { key: draftKey, answers: [] };
    }
    draftHistory.current.answers.push({
      value,
      revision: ++sequence.current,
      answeredAt: now,
    });
  };

  const myResult = syncState?.playerResults?.[playerId];

  // 1. Join Form
  if (!joined) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-[#1C0B0D] via-[#2A0F12] to-[#14231E] px-5 py-8 text-[#F4EAD6]">
        <StarGlyph className="h-12 w-12 mb-3 animate-pulse-glow" />
        <p className="text-xs font-extrabold tracking-[0.25em] text-[#E3BD78] uppercase">
          Idź w Wierze • Pokój {roomCode}
        </p>
        <h1 className="font-display text-4xl font-extrabold mt-1 text-center">
          DOŁĄCZ DO <span className="text-[#E3BD78]">GRY!</span>
        </h1>

        <form
          onSubmit={handleJoin}
          className="mt-6 w-full max-w-sm rounded-3xl border-2 border-[#E3BD78]/60 bg-[#2A0F12]/90 p-6 shadow-2xl"
        >
          <label className="block text-xs font-extrabold uppercase tracking-wider text-[#E3BD78] mb-2">
            Twoje imię / nick
          </label>
          <input
            type="text"
            required
            maxLength={18}
            placeholder="np. Kacper"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-2xl border-2 border-[#E3BD78]/50 bg-[#1C0B0D] px-4 py-3.5 text-lg font-bold text-[#F4EAD6] placeholder:text-[#F4EAD6]/35 focus:border-[#E3BD78] focus:outline-none"
          />

          <label className="block text-xs font-extrabold uppercase tracking-wider text-[#E3BD78] mt-5 mb-2">
            Wybierz ikonkę
          </label>
          <div className="grid grid-cols-5 gap-2">
            {PLAYER_AVATARS.map((av) => (
              <button
                type="button"
                key={av}
                onClick={() => setAvatar(av)}
                className={`flex h-12 items-center justify-center rounded-2xl text-2xl transition ${
                  avatar === av
                    ? "bg-[#E3BD78] scale-105 ring-2 ring-[#F4EAD6]"
                    : "bg-[#1C0B0D]/80 border border-[#E3BD78]/25"
                }`}
              >
                {av}
              </button>
            ))}
          </div>

          <button
            type="submit"
            disabled={!name.trim()}
            className="mt-6 w-full rounded-2xl bg-[#E3BD78] py-4 text-lg font-extrabold text-[#241012] shadow-xl active:scale-95 transition disabled:opacity-40"
          >
            WBIEGAM DO GRY! 🎁
          </button>
        </form>
      </div>
    );
  }

  // Header bar for joined player
  const HeaderBar = (
    <div className="flex w-full items-center justify-between border-b border-[#E3BD78]/25 bg-[#1C0B0D]/80 px-4 py-3 backdrop-blur-md">
      <div className="flex items-center gap-2 font-bold">
        <span className="text-xl">{avatar}</span>
        <span className="truncate max-w-[140px]">{name}</span>
      </div>
      <div className="flex items-center gap-2">
        {myResult && (
          <span className="rounded-full bg-[#E3BD78] px-3 py-0.5 font-mono-num text-xs font-extrabold text-[#241012]">
            {myResult.score} pkt • #{myResult.rank}
          </span>
        )}
        {connected ? (
          <Wifi className="h-4 w-4 text-emerald-400" />
        ) : (
          <WifiOff className="h-4 w-4 text-amber-400 animate-pulse" />
        )}
      </div>
    </div>
  );

  // 2. Question Active
  if (syncState?.phase === "question" && syncState.question) {
    const qIdx = syncState.questionIndex;
    const currentTime = Date.now() + clockOffset.current;
    const startTime = syncState.questionStartedAt ?? 0;
    const isPreparing = skipCutoff === undefined && currentTime < startTime;
    const closed = skipCutoff !== undefined || currentTime >= deadline;

    return (
      <div className="min-h-screen flex flex-col bg-gradient-to-b from-[#1C0B0D] via-[#2A0F12] to-[#14231E] text-[#F4EAD6]">
        {HeaderBar}
        <div className="flex flex-1 flex-col justify-between p-4 max-w-md mx-auto w-full">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-[#E3BD78]/20 border border-[#E3BD78]/40 px-3 py-1 font-mono-num text-xs font-bold text-[#E3BD78]">
              PYTANIE {qIdx + 1}/{syncState.totalQuestions}
            </span>
            <span className="font-mono-num text-2xl font-extrabold text-[#E3BD78]">
              {isPreparing ? "Gotowi?" : `${timeLeft}s`}
            </span>
          </div>

          <div className="my-3 rounded-2xl border border-[#E3BD78]/40 bg-[#1C0B0D]/75 p-4 text-center">
            <p className="font-display text-lg font-bold leading-snug">
              {syncState.question.question}
            </p>
          </div>

          {closed ? (
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="my-auto flex flex-col items-center rounded-3xl border-2 border-[#E3BD78] bg-[#1F4A3A]/80 p-8 text-center shadow-2xl"
            >
              <Check className="h-14 w-14 text-[#E3BD78] mb-2" />
              <div className="font-display text-2xl font-extrabold text-[#F4EAD6]">
                {activeDraft && acknowledgedRevision >= activeDraft.revision
                  ? "ODPOWIEDŹ ZAPISANA"
                  : activeDraft
                    ? "ZAPISUJĘ ODPOWIEDŹ…"
                    : "KONIEC CZASU"}
              </div>
              <p className="mt-1 text-sm text-[#F4EAD6]/75">
                {sendError ||
                  (acknowledgedQuestion === qIdx
                    ? "Patrz na duży ekran!"
                    : "Czekam na potwierdzenie prowadzącego.")}
              </p>
            </motion.div>
          ) : mediaKey && !images[mediaKey] ? (
            <div className="answer-control">
              <p>{imageError || "Wczytywanie ilustracji…"}</p>
              {imageError && (
                <button
                  className="quiz-submit"
                  onClick={() => setImageRetry((x) => x + 1)}
                >
                  Spróbuj ponownie
                </button>
              )}
            </div>
          ) : (
            <AnswerControl
              key={`${syncState.roundId}-${qIdx}`}
              q={{
                ...syncState.question,
                imageUrl: mediaKey
                  ? images[mediaKey]
                  : syncState.question.imageUrl,
              }}
              onChange={changeAnswer}
              disabled={isPreparing || closed}
            />
          )}
        </div>
      </div>
    );
  }

  // 3. Reveal screen on phone
  if (syncState?.phase === "reveal") {
    const qIdx = syncState.questionIndex;
    const answered = acknowledgedQuestion === qIdx;
    const isCorrect = myResult?.lastCorrect;

    return (
      <div className="min-h-screen flex flex-col bg-gradient-to-b from-[#1C0B0D] via-[#2A0F12] to-[#14231E] text-[#F4EAD6]">
        {HeaderBar}
        <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className={`w-full max-w-sm rounded-3xl border-2 p-8 shadow-2xl ${
              isCorrect
                ? "border-[#E3BD78] bg-[#1F4A3A]/90"
                : "border-[#F4EAD6]/30 bg-[#4A1D1F]/90"
            }`}
          >
            <div className="text-5xl mb-3">
              {isCorrect ? "🔥" : answered ? "😅" : "⏰"}
            </div>
            <h2 className="font-display text-3xl font-extrabold text-[#F4EAD6]">
              {isCorrect ? "BRAWO!" : answered ? "TWÓJ WYNIK" : "CZAS MINĄŁ!"}
            </h2>
            {answered && myResult?.lastPoints !== undefined ? (
              <p className="mt-2 font-mono-num text-2xl font-extrabold text-[#E3BD78]">
                +{myResult.lastPoints} pkt
              </p>
            ) : null}
            {myResult && (
              <div className="mt-5 rounded-2xl bg-[#1C0B0D]/60 px-4 py-3 font-mono-num text-sm">
                Twoje miejsce:{" "}
                <strong className="text-[#E3BD78]">#{myResult.rank}</strong> z{" "}
                {syncState.totalPlayers}
              </div>
            )}
          </motion.div>
        </div>
      </div>
    );
  }

  // 4. Podium screen on phone
  if (syncState?.phase === "podium") {
    const rank = myResult?.rank ?? 99;
    const wonTwo = rank <= 3;
    const wonOne = rank > 3 && rank <= 10;

    return (
      <div className="min-h-screen flex flex-col bg-gradient-to-b from-[#1C0B0D] via-[#2A0F12] to-[#14231E] text-[#F4EAD6]">
        {HeaderBar}
        <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
          <Trophy className="h-16 w-16 text-[#E3BD78] mb-3 animate-bounce" />
          <h2 className="font-display text-4xl font-extrabold text-[#E3BD78]">
            KONIEC QUIZU!
          </h2>
          {myResult && (
            <div className="mt-6 w-full max-w-sm rounded-3xl border-2 border-[#E3BD78] bg-[#2A0F12]/90 p-7 shadow-2xl">
              <div className="font-mono-num text-sm uppercase tracking-widest text-[#E3BD78]">
                TWOJE MIEJSCE
              </div>
              <div className="font-mono-num text-6xl font-extrabold text-[#F4EAD6] my-2">
                #{myResult.rank}
              </div>
              <div className="font-mono-num text-lg text-[#E3BD78]">
                {myResult.score} punktów
              </div>

              {wonTwo ? (
                <div className="mt-5 rounded-2xl bg-[#E3BD78] p-3 font-extrabold text-[#241012]">
                  🎁🎁 TOP 3! ZGARNIASZ 2 PREZENTY!
                </div>
              ) : wonOne ? (
                <div className="mt-5 rounded-2xl bg-[#1F4A3A] border border-[#E3BD78] p-3 font-extrabold text-[#F4EAD6]">
                  🎁 TOP 10! ZGARNIASZ PREZENT!
                </div>
              ) : (
                <div className="mt-5 rounded-2xl bg-[#1C0B0D]/70 p-3 text-sm text-[#F4EAD6]/80">
                  Walcz dalej w kolejnych grach i komunikatach!
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  // 5. Lobby / Waiting View
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-[#1C0B0D] via-[#2A0F12] to-[#14231E] text-[#F4EAD6]">
      {HeaderBar}
      <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
        <motion.div
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 2.5, repeat: Infinity }}
          className="mb-4 text-6xl"
        >
          {avatar}
        </motion.div>
        <h2 className="font-display text-3xl font-extrabold text-[#F4EAD6]">
          JESTEŚ W GRZE, <span className="text-[#E3BD78]">{name}!</span>
        </h2>

        {myResult?.isEarlyWinner && (
          <div className="mt-4 flex items-center gap-2 rounded-2xl bg-[#E3BD78] px-5 py-3 text-sm font-extrabold text-[#241012] shadow-xl">
            <Crown className="h-5 w-5" /> SZYBKIE PALCE (#{myResult.joinOrder})!
            Zgarniasz bonus!
          </div>
        )}

        <div className="mt-6 w-full max-w-sm rounded-3xl border border-[#E3BD78]/40 bg-[#1C0B0D]/70 p-6">
          <Sparkles className="h-7 w-7 text-[#E3BD78] mx-auto mb-2 animate-spin-slow" />
          <p className="text-base font-semibold text-[#F4EAD6]/90">
            Patrz na duży ekran i baw się dobrze!
          </p>
          <p className="mt-2 text-xs text-[#F4EAD6]/60">
            Gdy na ekranie zacznie się <strong>Rapid Quiz + QR</strong>, tutaj
            pojawi się mapa, suwak lub zadanie do rozwiązania.
          </p>
        </div>

        <button
          onClick={() => {
            localStorage.removeItem(storageKey);
            setJoined(false);
          }}
          className="mt-8 text-xs font-bold uppercase tracking-widest text-[#F4EAD6]/40 underline"
        >
          Zmień nick
        </button>
      </div>
    </div>
  );
};
