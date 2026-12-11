import { usePresentation } from "../../lib/presentation";
import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";
import { Pause, Play, RotateCcw } from "lucide-react";
import { SlideItem } from "../../types";
import { KomunikatIllustration } from "../CustomArt";

interface KomunikatSlideProps {
  slide: SlideItem;
  autoStart?: boolean;
  registerAdvance: (advance: () => boolean) => void;
}

export const KomunikatSlide: React.FC<KomunikatSlideProps> = ({
  slide,
  autoStart = true,
  registerAdvance,
}) => {
  const { shortcutsEnabled } = usePresentation();
  const total = slide.durationSeconds ?? 30;
  const [secondsLeft, setSecondsLeft] = useState(total);
  const [running, setRunning] = useState(autoStart);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    registerAdvance(() => {
      if (finished || secondsLeft <= 0) return false;
      setSecondsLeft(0);
      setRunning(false);
      setFinished(true);
      return true;
    });
    return () => registerAdvance(() => false);
  }, [registerAdvance, secondsLeft, finished]);

  // Reset when slide changes
  useEffect(() => {
    setSecondsLeft(total);
    setRunning(autoStart);
    setFinished(false);
  }, [slide.id, total, autoStart]);

  useEffect(() => {
    if (!running || finished) return;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setRunning(false);
          setFinished(true);
          confetti({
            particleCount: 55,
            spread: 70,
            origin: { y: 0.7 },
            colors: ["#E3BD78", "#F4EAD6", "#B8452F", "#1F4A3A"],
          });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [running, finished]);

  // Keyboard shortcut T to pause/resume, R to reset
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!shortcutsEnabled) return;
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      )
        return;
      if (e.key.toLowerCase() === "t") {
        if (finished) {
          setSecondsLeft(total);
          setFinished(false);
          setRunning(true);
        } else {
          setRunning((r) => !r);
        }
      } else if (e.key.toLowerCase() === "r") {
        setSecondsLeft(total);
        setFinished(false);
        setRunning(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [finished, total, shortcutsEnabled]);

  const progress = total > 0 ? (secondsLeft / total) * 100 : 0;
  const urgent = secondsLeft <= 5 && secondsLeft > 0;
  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const timeStr = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;

  return (
    <div className="flex h-full w-full flex-col items-center justify-center px-6 md:px-14">
      {/* Main Card */}
      <motion.div
        key={slide.id}
        initial={{ opacity: 0, scale: 0.9, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 160, damping: 18 }}
        className="announcement-card relative flex w-full max-w-5xl flex-col items-center rounded-[2.5rem] border-2 border-[#E3BD78]/65 bg-[#2A0F12]/85 px-8 py-10 md:px-14 md:py-12 text-center shadow-[0_25px_70px_rgba(0,0,0,0.65)] backdrop-blur-xl"
      >
        {/* Top Badge */}
        <div className="mb-6 flex flex-wrap items-center justify-center gap-3">
          {slide.orderNumber && (
            <span className="rounded-full bg-[#E3BD78] px-4 py-1 font-mono-num text-sm font-extrabold text-[#241012]">
              #{slide.orderNumber} / 13
            </span>
          )}
          <span className="rounded-full border border-[#E3BD78]/50 bg-[#4A1D1F] px-5 py-1 text-sm font-extrabold tracking-[0.22em] text-[#E3BD78] uppercase">
            {slide.badge}
          </span>
        </div>

        {/* Visual Art */}
        <div className="mb-6 flex min-h-[150px] items-center justify-center">
          {slide.art === "legendary" ? (
            <img
              className="legendary-gift"
              src={`${import.meta.env.BASE_URL}event/legendary.webp`}
              alt="Złoty prezent Legendary"
            />
          ) : (
            <KomunikatIllustration art={slide.art} />
          )}
        </div>

        {/* Title */}
        <h2 className="font-display text-4xl sm:text-5xl md:text-6xl font-extrabold text-[#E3BD78] leading-tight">
          {slide.title}
        </h2>

        {/* Rule Body */}
        <p className="mt-5 max-w-3xl text-2xl sm:text-3xl md:text-4xl font-bold text-[#F4EAD6] leading-snug">
          {slide.body}
        </p>

        {/* Timer Bar & Controls */}
        <div className="mt-9 flex w-full max-w-xl flex-col items-center gap-3">
          <div className="flex w-full items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  if (finished) {
                    setSecondsLeft(total);
                    setFinished(false);
                    setRunning(true);
                  } else {
                    setRunning((r) => !r);
                  }
                }}
                title="Pauza / Wznów (klawisz T)"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E3BD78]/40 bg-[#4A1D1F]/80 text-[#F4EAD6] hover:bg-[#E3BD78] hover:text-[#241012] transition"
              >
                {running ? (
                  <Pause className="h-4 w-4" />
                ) : (
                  <Play className="h-4 w-4" />
                )}
              </button>
              <button
                onClick={() => {
                  setSecondsLeft(total);
                  setFinished(false);
                  setRunning(true);
                }}
                title="Resetuj czas (klawisz R)"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E3BD78]/40 bg-[#4A1D1F]/80 text-[#F4EAD6] hover:bg-[#E3BD78] hover:text-[#241012] transition"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>

            <motion.div
              animate={urgent ? { scale: [1, 1.12, 1] } : {}}
              transition={{ duration: 0.5, repeat: Infinity }}
              className={`font-mono-num text-4xl md:text-5xl font-extrabold tracking-tight ${
                finished
                  ? "text-[#E3BD78]"
                  : urgent
                    ? "text-[#B8452F]"
                    : "text-[#F4EAD6]"
              }`}
            >
              {finished ? "CZAS!" : timeStr}
            </motion.div>

            <span className="text-xs font-bold uppercase tracking-widest text-[#F4EAD6]/50">
              {total} SEK
            </span>
          </div>

          <div className="h-3.5 w-full overflow-hidden rounded-full bg-[#1C0B0D] border border-[#E3BD78]/30">
            <motion.div
              className={`h-full rounded-full transition-colors duration-300 ${
                urgent
                  ? "bg-[#B8452F]"
                  : "bg-gradient-to-r from-[#B07A32] via-[#E3BD78] to-[#F1A55A]"
              }`}
              initial={{ width: "100%" }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.4, ease: "linear" }}
            />
          </div>
        </div>
      </motion.div>
    </div>
  );
};
