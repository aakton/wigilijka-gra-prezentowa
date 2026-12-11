import { QuestionVisual, GuessMap, NumberLine } from "../InteractiveQuestion";
import { KIND_LABELS, distanceKm } from "../../lib/quiz";
import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";
import { createJoinQr } from "../../lib/qr";
import {
  Award,
  CheckCircle2,
  Edit3,
  Play,
  SkipForward,
  Sparkles,
  Trophy,
  Users,
} from "lucide-react";
import { Player, QuizPhase, QuizQuestion } from "../../types";

interface QuizSlideProps {
  questions: QuizQuestion[];
  players: Player[];
  phase: QuizPhase;
  questionIndex: number;
  questionStartedAt: number;
  joinUrl: string;
  roomCode: string;
  onStartQuiz: () => void;
  questionSkippedAt?: number;
  onSkipTime: () => void;
  onNextQuestion: () => void;
  onResetQuiz: () => void;
  onOpenEditor: () => void;
  onAdvanceSlide: () => void;
}

const OPTION_STYLES = [
  { letter: "A", bg: "bg-[#B8452F]", border: "border-[#F4EAD6]/60" }, // Czerwień
  { letter: "B", bg: "bg-[#1F4A3A]", border: "border-[#E3BD78]/70" }, // Butelkowa zieleń
  { letter: "C", bg: "bg-[#B07A32]", border: "border-[#F4EAD6]/60" }, // Stare złoto
  { letter: "D", bg: "bg-[#4A1D1F]", border: "border-[#E3BD78]/70" }, // Wino
];

export const QuizSlide: React.FC<QuizSlideProps> = ({
  questions,
  players,
  phase,
  questionIndex,
  questionStartedAt,
  joinUrl,
  roomCode,
  onStartQuiz,
  questionSkippedAt,
  onSkipTime,
  onNextQuestion,
  onResetQuiz,
  onOpenEditor,
  onAdvanceSlide,
}) => {
  const [miniQr, setMiniQr] = useState("");
  const [timeLeft, setTimeLeft] = useState(8);

  const currentQ = questions[questionIndex];

  useEffect(() => {
    createJoinQr(joinUrl, 260)
      .then(setMiniQr)
      .catch(() => {});
  }, [joinUrl]);

  // Countdown timer during active question
  useEffect(() => {
    if (phase !== "question" || !currentQ) return;

    const update = () => {
      const elapsed = (Date.now() - questionStartedAt) / 1000;
      const rem = Math.max(
        0,
        Math.ceil(currentQ.timeSeconds - Math.max(0, elapsed)),
      );
      setTimeLeft(questionSkippedAt === undefined ? rem : 0);
    };

    update();
    const id = window.setInterval(update, 200);
    return () => clearInterval(id);
  }, [phase, currentQ, questionStartedAt, questionSkippedAt]);

  // Trigger confetti on podium
  useEffect(() => {
    if (phase === "podium") {
      confetti({
        particleCount: 110,
        spread: 95,
        origin: { y: 0.6 },
        colors: ["#E3BD78", "#F4EAD6", "#B8452F", "#1F4A3A"],
      });
    }
  }, [phase]);

  const sortedPlayers = [...players].sort(
    (a, b) => b.score - a.score || a.joinOrder - b.joinOrder,
  );

  // Answers distribution for current question
  const counts = [0, 0, 0, 0];
  let answeredCount = 0;
  if (currentQ) {
    for (const p of players) {
      const ans = p.answers[questionIndex];
      if (ans !== undefined) {
        answeredCount++;
        if (ans.option >= 0 && ans.option <= 3) counts[ans.option]++;
      }
    }
  }

  // Lobby View
  if (phase === "lobby") {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center px-6 md:px-12">
        <div className="grid w-full max-w-6xl grid-cols-1 gap-8 lg:grid-cols-12 items-center">
          <div className="flex flex-col items-center lg:items-start text-center lg:text-left lg:col-span-8">
            <span className="mb-3 rounded-full bg-[#E3BD78] px-4 py-1 text-xs font-extrabold tracking-[0.22em] text-[#241012] uppercase">
              MINIGIERKA #3 • 5 MINUT
            </span>
            <h2 className="font-display text-5xl sm:text-6xl md:text-7xl font-extrabold text-[#F4EAD6] leading-none">
              RAPID <span className="text-[#E3BD78]">QUIZ + QR</span>
            </h2>
            <p className="mt-4 text-xl md:text-2xl text-[#F4EAD6]/85 max-w-2xl">
              {questions.length} błyskawicznych pytań! Liczy się celność, pamięć
              i spostrzegawczość.
            </p>

            {/* Reward Pills */}
            <div className="mt-6 flex flex-wrap justify-center lg:justify-start gap-3">
              <div className="flex items-center gap-2 rounded-2xl border-2 border-[#E3BD78] bg-[#2A0F12]/90 px-5 py-3 shadow-lg">
                <Trophy className="h-6 w-6 text-[#E3BD78]" />
                <span className="text-lg font-extrabold text-[#E3BD78]">
                  TOP 3 = PO 2 PREZENTY!
                </span>
              </div>
              <div className="flex items-center gap-2 rounded-2xl border border-[#F4EAD6]/35 bg-[#14231E]/85 px-5 py-3 shadow-lg">
                <Award className="h-6 w-6 text-[#F4EAD6]" />
                <span className="text-lg font-bold text-[#F4EAD6]">
                  TOP 4–10 = PO 1 PREZENCIE
                </span>
              </div>
            </div>

            {/* Player count & buttons */}
            <div className="organizer-control mt-8 flex flex-wrap items-center justify-center lg:justify-start gap-4">
              <button
                onClick={onStartQuiz}
                className="flex items-center gap-3 rounded-2xl bg-[#E3BD78] px-8 py-4 text-xl font-extrabold text-[#241012] shadow-xl hover:bg-[#F4EAD6] transition cursor-pointer"
              >
                <Play className="h-6 w-6 fill-current" /> START QUIZU (lub
                pilotem →)
              </button>
              <button
                onClick={onOpenEditor}
                className="flex items-center gap-2 rounded-2xl border-2 border-[#E3BD78]/50 bg-[#2A0F12]/80 px-5 py-4 text-base font-bold text-[#F4EAD6] hover:bg-[#4A1D1F] transition cursor-pointer"
              >
                <Edit3 className="h-5 w-5 text-[#E3BD78]" /> Edytuj pytania (
                {questions.length})
              </button>
            </div>
          </div>

          {/* Mini QR for latecomers */}
          <div className="flex flex-col items-center lg:col-span-4">
            <div className="rounded-3xl border-4 border-[#E3BD78] bg-[#F3E7D6] p-4 text-center shadow-2xl">
              <div className="mb-2 text-xs font-extrabold tracking-widest text-[#241012] uppercase">
                SPÓŹNIONY? DOŁĄCZ TERAZ!
              </div>
              {miniQr && (
                <img
                  src={miniQr}
                  alt="QR Quiz"
                  className="h-48 w-48 rounded-xl mx-auto"
                />
              )}
              <div className="mt-3 flex items-center justify-center gap-2 font-mono-num text-sm font-extrabold text-[#1F4A3A]">
                <Users className="h-4 w-4" /> {players.length} graczy gotowych •{" "}
                {roomCode}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Question / Reveal View
  if ((phase === "question" || phase === "reveal") && currentQ) {
    const isReveal = phase === "reveal";
    const mapTarget = currentQ.target as { lat: number; lng: number };
    const locations =
      isReveal && currentQ.kind === "geo"
        ? players
            .flatMap((player) => {
              const point = player.answers[questionIndex]?.value as
                | { lat: number; lng: number }
                | undefined;
              return point
                ? [{ ...player, point, km: distanceKm(point, mapTarget) }]
                : [];
            })
            .sort((a, b) => a.km - b.km || a.joinOrder - b.joinOrder)
        : [];
    const nearest = locations[0];
    const progressPct =
      currentQ.timeSeconds > 0 ? (timeLeft / currentQ.timeSeconds) * 100 : 0;

    return (
      <div className="flex h-full w-full flex-col justify-between px-6 py-4 md:px-14 md:py-4">
        {/* Top Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-[#E3BD78] px-4 py-1.5 font-mono-num text-sm font-extrabold text-[#241012]">
              PYTANIE {questionIndex + 1} / {questions.length}
            </span>
            <span className="rounded-full border border-[#E3BD78]/50 bg-[#2A0F12]/80 px-4 py-1.5 text-xs font-extrabold uppercase tracking-widest text-[#E3BD78]">
              {currentQ.category}
            </span>
          </div>

          <div className="flex items-center gap-4">
            <div className="rounded-2xl border border-[#F4EAD6]/25 bg-[#1C0B0D]/80 px-4 py-2 font-mono-num text-base font-bold text-[#F4EAD6]">
              Odpowiedzi:{" "}
              <span className="text-[#E3BD78]">{answeredCount}</span> /{" "}
              {players.length}
            </div>
            {!isReveal ? (
              <>
                <button
                  type="button"
                  onClick={onSkipTime}
                  disabled={timeLeft <= 0}
                  className="rounded-xl border border-[#E3BD78]/40 bg-[#2A0F12] px-4 py-2 text-sm font-bold disabled:opacity-40"
                >
                  Zakończ czas
                </button>
                <div
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl font-mono-num text-3xl font-extrabold border-2 ${
                    timeLeft <= 3
                      ? "bg-[#B8452F] border-[#F4EAD6] text-[#F4EAD6] animate-bounce"
                      : "bg-[#2A0F12] border-[#E3BD78] text-[#E3BD78]"
                  }`}
                >
                  {timeLeft > 0 ? timeLeft : "0"}
                </div>
              </>
            ) : (
              <button
                onClick={onNextQuestion}
                className="flex items-center gap-2 rounded-2xl bg-[#E3BD78] px-5 py-3 text-base font-extrabold text-[#241012] shadow-lg hover:bg-[#F4EAD6] transition cursor-pointer"
              >
                {questionIndex < questions.length - 1
                  ? "Następne pytanie"
                  : "Pokaż Podium!"}
                <SkipForward className="h-5 w-5" />
              </button>
            )}
          </div>
        </div>

        {/* Countdown bar */}
        {!isReveal && (
          <div className="my-3 h-3 w-full overflow-hidden rounded-full bg-[#1C0B0D]/80 border border-[#E3BD78]/25">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#B8452F] via-[#E0A03C] to-[#E3BD78] transition-all duration-200"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        )}

        {/* Question Card */}
        <motion.div
          key={currentQ.id}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 shrink-0 rounded-[2rem] border-2 border-[#E3BD78]/60 bg-[#2A0F12]/90 px-8 py-4 text-center shadow-2xl backdrop-blur-xl"
        >
          <h3 className="font-display text-3xl sm:text-4xl md:text-4xl font-extrabold text-[#F4EAD6] leading-snug">
            {currentQ.question}
          </h3>
        </motion.div>

        {currentQ.kind ? (
          <div className="round-visual flex min-h-0 flex-1 w-full flex-col items-center justify-center gap-3">
            <p className="round-kicker text-center">
              {KIND_LABELS[currentQ.kind]}
            </p>
            {isReveal ? (
              <div className="w-full text-center">
                {currentQ.kind !== "number" && (
                  <p className="text-2xl font-bold text-[#E3BD78]">
                    {currentQ.answerLabel}
                  </p>
                )}
                {currentQ.kind === "number" ? (
                  <NumberLine
                    q={currentQ}
                    reveal
                    guesses={players.flatMap((player) => {
                      const value = player.answers[questionIndex]?.value;
                      return typeof value === "number" ? [value] : [];
                    })}
                  />
                ) : currentQ.kind === "geo" ? (
                  <>
                    {nearest && (
                      <p className="geo-winner">
                        {nearest.avatar} Najbliżej:{" "}
                        <strong>{nearest.name}</strong> ·{" "}
                        {nearest.km.toLocaleString("pl-PL", {
                          maximumFractionDigits: 1,
                        })}{" "}
                        km
                      </p>
                    )}
                    <GuessMap
                      key={currentQ.id}
                      target={mapTarget}
                      guesses={locations.map((entry) => entry.point)}
                      nearest={nearest?.point}
                    />
                    <p className="geo-legend">
                      ● Lokalizacja &nbsp; · &nbsp; ● {locations.length} wskazań
                      &nbsp; · &nbsp; ● Najbliższe trafienie
                    </p>
                  </>
                ) : (
                  <QuestionVisual q={currentQ} reveal />
                )}
              </div>
            ) : currentQ.kind === "number" ? (
              <NumberLine q={currentQ} />
            ) : (
              <QuestionVisual q={currentQ} />
            )}
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-3">
            {currentQ.options.map((o, i) => (
              <div className="order-row" key={i}>
                {o}
                {isReveal && i === currentQ.correctIndex ? " ✓" : ""}
              </div>
            ))}
          </div>
        )}

        {/* Mini Leaderboard strip on reveal */}
        {isReveal && sortedPlayers.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#E3BD78] mr-2">
              Liderzy:
            </span>
            {sortedPlayers.slice(0, 5).map((p, i) => (
              <span
                key={p.id}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E3BD78]/40 bg-[#1C0B0D]/85 px-3 py-1.5 text-sm font-bold text-[#F4EAD6]"
              >
                <span className="font-mono-num text-[#E3BD78]">#{i + 1}</span>
                <span>{p.avatar}</span>
                <span>{p.name}</span>
                <span className="font-mono-num text-xs text-[#E3BD78]">
                  ({p.score})
                </span>
              </span>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Podium View
  const top3 = sortedPlayers.slice(0, 3);
  const top4to10 = sortedPlayers.slice(3, 10);

  return (
    <div className="flex h-full w-full flex-col items-center justify-center px-6 md:px-12">
      <motion.div
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-2 inline-flex items-center gap-2 rounded-full bg-[#E3BD78] px-5 py-1.5 text-xs font-extrabold tracking-[0.22em] text-[#241012] uppercase"
      >
        <Sparkles className="h-4 w-4" /> WYNIKI QUIZU!
      </motion.div>
      <h2 className="font-display text-4xl sm:text-5xl md:text-6xl font-extrabold text-[#F4EAD6] mb-6 text-center">
        PODIUM <span className="text-[#E3BD78]">ZWYCIĘZCÓW</span>
      </h2>

      {sortedPlayers.length === 0 ? (
        <div className="rounded-3xl border border-[#E3BD78]/40 bg-[#2A0F12]/85 p-8 text-center">
          <p className="text-xl text-[#F4EAD6]/80">
            Brak graczy w tym pokoju — czas na kolejny slajd!
          </p>
        </div>
      ) : (
        <div className="w-full max-w-5xl space-y-6">
          {/* Top 3 */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {top3.map((p, idx) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 30, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: idx * 0.15, type: "spring" }}
                className={`relative flex flex-col items-center rounded-3xl border-2 p-6 text-center shadow-2xl ${
                  idx === 0
                    ? "border-[#F4EAD6] bg-gradient-to-b from-[#E3BD78] to-[#B07A32] text-[#241012]"
                    : "border-[#E3BD78] bg-[#2A0F12]/90 text-[#F4EAD6]"
                }`}
              >
                <span className="font-mono-num text-sm font-extrabold uppercase tracking-widest opacity-80">
                  MIEJSCE #{idx + 1}
                </span>
                <div className="my-2 text-5xl">{p.avatar}</div>
                <div className="font-display text-3xl font-extrabold truncate max-w-full">
                  {p.name}
                </div>
                <div className="font-mono-num text-xl font-bold mt-1">
                  {p.score} pkt
                </div>
                <div
                  className={`mt-3 rounded-full px-4 py-1 text-xs font-extrabold uppercase ${
                    idx === 0
                      ? "bg-[#241012] text-[#E3BD78]"
                      : "bg-[#E3BD78] text-[#241012]"
                  }`}
                >
                  🎁🎁 2 PREZENTY!
                </div>
              </motion.div>
            ))}
          </div>

          {/* Top 4-10 */}
          {top4to10.length > 0 && (
            <div className="rounded-3xl border border-[#E3BD78]/40 bg-[#14231E]/85 p-5 backdrop-blur-md">
              <div className="mb-3 text-center text-xs font-extrabold uppercase tracking-[0.2em] text-[#E3BD78]">
                MIEJSCA 4–10 • PO 1 PREZENCIE 🎁
              </div>
              <div className="flex flex-wrap justify-center gap-2.5">
                {top4to10.map((p, i) => (
                  <div
                    key={p.id}
                    className="flex items-center gap-2 rounded-2xl border border-[#E3BD78]/35 bg-[#2A0F12]/80 px-4 py-2 text-base font-bold text-[#F4EAD6]"
                  >
                    <span className="font-mono-num text-[#E3BD78]">
                      #{i + 4}
                    </span>
                    <span>{p.avatar}</span>
                    <span>{p.name}</span>
                    <span className="font-mono-num text-xs text-[#F4EAD6]/60">
                      {p.score}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="organizer-control mt-7 flex flex-wrap gap-3">
        <button
          onClick={onResetQuiz}
          className="rounded-2xl border border-[#E3BD78]/50 bg-[#2A0F12]/80 px-5 py-3 text-sm font-bold text-[#F4EAD6] hover:bg-[#4A1D1F] cursor-pointer"
        >
          Zagraj Quiz jeszcze raz
        </button>
        <button
          onClick={onAdvanceSlide}
          className="flex items-center gap-2 rounded-2xl bg-[#E3BD78] px-6 py-3 text-base font-extrabold text-[#241012] hover:bg-[#F4EAD6] cursor-pointer"
        >
          Następny komunikat →
        </button>
      </div>
    </div>
  );
};
