import { usePresentation } from "../../lib/presentation";
import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { Pause, Play, Printer, RotateCcw, Trophy } from "lucide-react";
import { sound } from "../../lib/sound";

interface BingoRushSlideProps {
  subStep: number; // 0 = splash, 1 = active caller
  onNextStep: () => void;
  onOpenPrintBingo: () => void;
}

export const BingoRushSlide: React.FC<BingoRushSlideProps> = ({
  subStep,
  onNextStep,
  onOpenPrintBingo,
}) => {
  const { settings, updateSettings, shortcutsEnabled } = usePresentation();
  const maxNumber = settings.bingoMaxNumber;
  const intervalMs = settings.bingoIntervalMs;
  const [drawn, setDrawn] = useState<number[]>([]);
  const [running, setRunning] = useState<boolean>(false);
  const [winners, setWinners] = useState<number>(0);

  const pool = useMemo(
    () => Array.from({ length: maxNumber }, (_, i) => i + 1),
    [maxNumber],
  );

  // Auto-start when entering step 1
  useEffect(() => {
    if (subStep === 1) {
      setRunning(true);
    } else {
      setRunning(false);
    }
  }, [subStep]);

  // Auto-draw interval
  useEffect(() => {
    if (subStep !== 1 || !running) return;

    const timer = window.setInterval(() => {
      setDrawn((prev) => {
        if (prev.length >= maxNumber) {
          setRunning(false);
          return prev;
        }
        const drawnSet = new Set(prev);
        const remaining = pool.filter((n) => !drawnSet.has(n));
        if (remaining.length === 0) return prev;
        const pick = remaining[Math.floor(Math.random() * remaining.length)];
        sound.playBingoBall();
        return [pick, ...prev];
      });
    }, intervalMs);

    return () => clearInterval(timer);
  }, [subStep, running, intervalMs, maxNumber, pool]);

  // Keyboard W for +1 winner, P for pause
  useEffect(() => {
    if (subStep !== 1 || !shortcutsEnabled) return;
    const onKey = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      )
        return;
      if (e.key.toLowerCase() === "w") {
        handleAddWinner();
      } else if (e.key.toLowerCase() === "p") {
        setRunning((r) => !r);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const handleAddWinner = () => {
    setWinners((w) => {
      const next = Math.min(10, w + 1);
      if (next > w) {
        sound.playFanfare();
        confetti({
          particleCount: 45,
          spread: 65,
          origin: { y: 0.7 },
          colors: ["#E3BD78", "#F4EAD6", "#1F4A3A", "#B8452F"],
        });
      }
      return next;
    });
  };

  const resetGame = (newMax?: 75 | 90) => {
    if (newMax) updateSettings({ bingoMaxNumber: newMax });
    setDrawn([]);
    setWinners(0);
    setRunning(false);
  };

  const currentNumber = drawn[0] ?? null;
  const recentNumbers = drawn.slice(1, 7);
  const drawnSet = useMemo(() => new Set(drawn), [drawn]);

  const getLetter = (num: number) => {
    if (maxNumber === 75) {
      if (num <= 15) return "B";
      if (num <= 30) return "I";
      if (num <= 45) return "N";
      if (num <= 60) return "G";
      return "O";
    }
    return "";
  };

  if (subStep === 0) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 rounded-full border border-[#E3BD78]/60 bg-[#E3BD78] px-5 py-1.5 text-sm font-extrabold tracking-[0.22em] text-[#241012] uppercase"
        >
          MINIGIERKA #1 • 5 MINUT
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="font-display text-6xl md:text-8xl font-extrabold text-[#F4EAD6]"
        >
          BINGO <span className="text-[#E3BD78]">RUSH!</span>
        </motion.h2>

        <div className="mt-8 grid max-w-4xl grid-cols-1 gap-5 md:grid-cols-3">
          {[
            {
              icon: "🪑",
              title: "POD KRZESŁEM",
              text: "Odklej swoją kartę Bingo!",
            },
            {
              icon: "⚡",
              title: `CO ${(intervalMs / 1000).toLocaleString("pl-PL")} ${intervalMs === 5000 ? "SEKUND" : "SEKUNDY"}`,
              text: "Liczby lecą ekspresowo na ekranie!",
            },
            {
              icon: "🏃",
              title: "PIERWSZE 10 OSÓB",
              text: "Masz pełną linię? Biegnij na scenę!",
            },
          ].map((item, idx) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + idx * 0.12 }}
              className="rounded-3xl border-2 border-[#E3BD78]/45 bg-[#14231E]/85 p-6 shadow-2xl backdrop-blur-md"
            >
              <div className="text-5xl mb-3">{item.icon}</div>
              <div className="font-display text-xl font-extrabold text-[#E3BD78]">
                {item.title}
              </div>
              <div className="mt-1.5 text-base font-medium text-[#F4EAD6]/85">
                {item.text}
              </div>
            </motion.div>
          ))}
        </div>

        <div className="organizer-control mt-8 flex flex-wrap items-center justify-center gap-4">
          <button
            onClick={onNextStep}
            className="flex items-center gap-3 rounded-2xl bg-[#E3BD78] px-8 py-4 text-xl font-extrabold text-[#241012] shadow-xl hover:bg-[#F4EAD6] transition cursor-pointer"
          >
            <Play className="h-6 w-6 fill-current" /> START LOSOWANIA (lub
            kliknij pilotem →)
          </button>
          <button
            onClick={onOpenPrintBingo}
            className="flex items-center gap-2 rounded-2xl border-2 border-[#E3BD78]/50 bg-[#2A0F12]/80 px-5 py-4 text-base font-bold text-[#F4EAD6] hover:bg-[#4A1D1F] transition cursor-pointer"
          >
            <Printer className="h-5 w-5 text-[#E3BD78]" /> Drukuj karty Bingo
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full w-full flex-col items-center justify-center px-4 md:px-10">
      <div className="grid w-full max-w-6xl grid-cols-1 gap-6 lg:grid-cols-12 items-center">
        {/* Left: Giant Current Ball + Recent + Controls */}
        <div className="flex flex-col items-center lg:col-span-5">
          <div className="mb-3 flex items-center gap-2">
            <span className="rounded-full bg-[#E3BD78] px-4 py-1 text-xs font-extrabold tracking-widest text-[#241012] uppercase">
              BINGO RUSH • {drawn.length}/{maxNumber}
            </span>
          </div>

          {/* Big Golden Sphere */}
          <div className="relative flex h-56 w-56 md:h-64 md:w-64 items-center justify-center">
            <div className="absolute inset-0 rounded-full bg-gradient-to-br from-[#F4EAD6] via-[#E3BD78] to-[#B07A32] p-2 shadow-[0_0_65px_rgba(227,189,120,0.45)]">
              <div className="flex h-full w-full flex-col items-center justify-center rounded-full bg-gradient-to-b from-[#2A0F12] to-[#1C0B0D] border-4 border-[#F4EAD6]/30">
                <AnimatePresence mode="popLayout">
                  {currentNumber !== null ? (
                    <motion.div
                      key={currentNumber}
                      initial={{ scale: 0.35, opacity: 0, rotate: -15 }}
                      animate={{ scale: 1, opacity: 1, rotate: 0 }}
                      exit={{ scale: 1.3, opacity: 0 }}
                      transition={{
                        type: "spring",
                        stiffness: 260,
                        damping: 18,
                      }}
                      className="flex flex-col items-center"
                    >
                      {getLetter(currentNumber) && (
                        <span className="font-display text-2xl font-extrabold text-[#E3BD78] -mb-2">
                          {getLetter(currentNumber)}
                        </span>
                      )}
                      <span className="font-mono-num text-8xl md:text-9xl font-extrabold text-[#F4EAD6] leading-none">
                        {currentNumber}
                      </span>
                    </motion.div>
                  ) : (
                    <span className="font-display text-3xl font-bold text-[#E3BD78]">
                      GOTOWI?
                    </span>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Recent balls */}
          <div className="mt-5 flex items-center gap-2 min-h-[48px]">
            {recentNumbers.map((num) => (
              <motion.span
                key={num}
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[#E3BD78]/50 bg-[#4A1D1F] font-mono-num text-lg font-bold text-[#F4EAD6]"
              >
                {num}
              </motion.span>
            ))}
          </div>

          {/* Controls */}
          <div className="organizer-control mt-5 flex flex-wrap items-center justify-center gap-2">
            <button
              onClick={() => setRunning((r) => !r)}
              className="flex items-center gap-2 rounded-xl bg-[#E3BD78] px-4 py-2.5 text-sm font-extrabold text-[#241012] hover:bg-[#F4EAD6] transition cursor-pointer"
            >
              {running ? (
                <Pause className="h-4 w-4" />
              ) : (
                <Play className="h-4 w-4" />
              )}
              {running ? "Pauza (P)" : "Start (P)"}
            </button>

            <button
              onClick={() => resetGame()}
              className="flex items-center gap-1.5 rounded-xl border border-[#E3BD78]/40 bg-[#2A0F12]/80 px-3 py-2.5 text-sm font-bold text-[#F4EAD6] hover:bg-[#4A1D1F] transition cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" /> Reset
            </button>

            <div className="flex rounded-xl border border-[#E3BD78]/40 bg-[#1C0B0D]/80 p-1 text-xs font-bold">
              {([2000, 2500, 3000] as const).map((ms) => (
                <button
                  key={ms}
                  onClick={() => updateSettings({ bingoIntervalMs: ms })}
                  className={`rounded-lg px-2.5 py-1.5 transition cursor-pointer ${
                    intervalMs === ms
                      ? "bg-[#E3BD78] text-[#241012]"
                      : "text-[#F4EAD6]/70"
                  }`}
                >
                  {ms / 1000}s
                </button>
              ))}
            </div>

            <div className="flex rounded-xl border border-[#E3BD78]/40 bg-[#1C0B0D]/80 p-1 text-xs font-bold">
              {([75, 90] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => resetGame(m)}
                  className={`rounded-lg px-2.5 py-1.5 transition cursor-pointer ${
                    maxNumber === m
                      ? "bg-[#1F4A3A] text-[#F4EAD6]"
                      : "text-[#F4EAD6]/70"
                  }`}
                >
                  1–{m}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Board & Winner Counter */}
        <div className="flex flex-col gap-4 lg:col-span-7">
          {/* Winner tracker */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#E3BD78]/60 bg-[#2A0F12]/85 px-5 py-3.5 backdrop-blur-md">
            <div className="flex items-center gap-3">
              <Trophy className="h-7 w-7 text-[#E3BD78]" />
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#E3BD78]">
                  Zwycięzcy na scenie
                </div>
                <div className="font-mono-num text-2xl font-extrabold text-[#F4EAD6]">
                  {winners} / 10 osób
                </div>
              </div>
            </div>
            <div className="organizer-control flex items-center gap-2">
              <button
                onClick={() => setWinners((w) => Math.max(0, w - 1))}
                className="rounded-xl border border-[#E3BD78]/40 px-3 py-2 font-mono-num font-bold text-[#F4EAD6] hover:bg-[#4A1D1F] cursor-pointer"
              >
                -1
              </button>
              <button
                onClick={handleAddWinner}
                className="rounded-xl bg-[#1F4A3A] border border-[#E3BD78] px-4 py-2 font-bold text-[#F4EAD6] hover:bg-[#E3BD78] hover:text-[#241012] transition cursor-pointer"
              >
                +1 BINGO! (klawisz W)
              </button>
            </div>
          </div>

          {/* Grid of all numbers */}
          <div className="rounded-3xl border border-[#E3BD78]/35 bg-[#1C0B0D]/75 p-4 backdrop-blur-md">
            <div
              className={`grid gap-1.5 ${
                maxNumber === 75
                  ? "grid-cols-10 sm:grid-cols-15"
                  : "grid-cols-10 sm:grid-cols-15"
              }`}
              style={{
                gridTemplateColumns: "repeat(15, minmax(0, 1fr))",
              }}
            >
              {pool.map((num) => {
                const isDrawn = drawnSet.has(num);
                const isCurrent = num === currentNumber;
                return (
                  <div
                    key={num}
                    className={`flex aspect-square items-center justify-center rounded-lg font-mono-num text-xs sm:text-sm font-bold transition-all duration-300 ${
                      isCurrent
                        ? "scale-115 bg-[#F4EAD6] text-[#241012] ring-2 ring-[#E3BD78] shadow-lg"
                        : isDrawn
                          ? "bg-[#E3BD78] text-[#241012]"
                          : "bg-[#2A0F12]/60 text-[#F4EAD6]/25"
                    }`}
                  >
                    {num}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
