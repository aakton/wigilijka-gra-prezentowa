import { usePresentation } from "../../lib/presentation";
import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";
import { Dices, Pause, Play, RefreshCw } from "lucide-react";
import { sound } from "../../lib/sound";

interface DiceSlideProps {
  subStep: number; // 0 = splash, 1 = interactive dice arena
  onNextStep: () => void;
}

const PIP_POSITIONS: Record<number, Array<[number, number]>> = {
  1: [[50, 50]],
  2: [
    [28, 28],
    [72, 72],
  ],
  3: [
    [28, 28],
    [50, 50],
    [72, 72],
  ],
  4: [
    [28, 28],
    [72, 28],
    [28, 72],
    [72, 72],
  ],
  5: [
    [28, 28],
    [72, 28],
    [50, 50],
    [28, 72],
    [72, 72],
  ],
  6: [
    [28, 24],
    [72, 24],
    [28, 50],
    [72, 50],
    [28, 76],
    [72, 76],
  ],
};

export const DiceSlide: React.FC<DiceSlideProps> = ({
  subStep,
  onNextStep,
}) => {
  const [target, setTarget] = useState<number>(6);
  const { settings, updateSettings, shortcutsEnabled } = usePresentation();
  const dynamicMode = settings.diceDynamic,
    autoRotate = settings.diceAuto;
  const setDynamicMode = (diceDynamic: boolean) =>
    updateSettings({ diceDynamic });
  const setAutoRotate = () => updateSettings({ diceAuto: !autoRotate });
  const [rolling, setRolling] = useState<boolean>(false);

  const rollDice = () => {
    if (rolling) return;
    setRolling(true);
    sound.playDiceRoll();

    let ticks = 0;
    const interval = window.setInterval(() => {
      setTarget(Math.floor(Math.random() * 6) + 1);
      ticks++;
      if (ticks >= 10) {
        clearInterval(interval);
        const final = Math.floor(Math.random() * 6) + 1;
        setTarget(final);
        setRolling(false);
        confetti({
          particleCount: 25,
          spread: 50,
          origin: { y: 0.6 },
          colors: ["#E3BD78", "#F4EAD6"],
        });
      }
    }, 70);
  };

  // Auto-change target every 12 seconds in dynamic mode
  useEffect(() => {
    if (subStep !== 1 || !dynamicMode || !autoRotate) return;
    const id = window.setInterval(() => {
      rollDice();
    }, settings.diceIntervalSeconds * 1000);
    return () => clearInterval(id);
  });

  // Keyboard D to roll
  useEffect(() => {
    if (subStep !== 1 || !shortcutsEnabled) return;
    const onKey = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      )
        return;
      if (e.key.toLowerCase() === "d") {
        rollDice();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (subStep === 0) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 rounded-full bg-[#E3BD78] px-5 py-1.5 text-sm font-extrabold tracking-[0.22em] text-[#241012] uppercase"
        >
          MINIGIERKA #4 • FINAŁOWE ZAPASY
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="font-display text-6xl md:text-8xl font-extrabold text-[#F4EAD6]"
        >
          RZUCANIE <span className="text-[#E3BD78]">KOSTKĄ!</span>
        </motion.h2>

        <div className="mt-8 grid max-w-4xl grid-cols-1 gap-5 md:grid-cols-3">
          {[
            {
              icon: "🎲",
              title: "KOSTKA NA STÓŁ",
              text: "Każdy przy stoliku rzuca po kolei!",
            },
            {
              icon: "🎯",
              title: "TRAFIAJ LICZBĘ",
              text: "Wyrzucisz liczbę z ekranu? Biegniesz po prezent!",
            },
            {
              icon: "🔥",
              title: "DO KOŃCA ZAPASÓW",
              text: "Liczba zmienia się na żywo aż zejdzie cały stół!",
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

        <button
          onClick={onNextStep}
          className="mt-8 flex items-center gap-3 rounded-2xl bg-[#E3BD78] px-8 py-4 text-xl font-extrabold text-[#241012] shadow-xl hover:bg-[#F4EAD6] transition cursor-pointer"
        >
          <Dices className="h-6 w-6" /> ODPAL KOSTKĘ (lub pilotem →)
        </button>
      </div>
    );
  }

  const displayNumber = dynamicMode ? target : 6;
  const pips = PIP_POSITIONS[displayNumber] || PIP_POSITIONS[6];

  return (
    <div className="flex h-full w-full flex-col items-center justify-center px-6 text-center">
      <div className="mb-3 rounded-full border border-[#E3BD78]/60 bg-[#2A0F12]/80 px-5 py-1.5 text-sm font-extrabold tracking-[0.22em] text-[#E3BD78] uppercase">
        AKTUALNY CEL DO WYRZUCENIA
      </div>

      {/* Giant animated SVG Dice */}
      <motion.div
        animate={
          rolling
            ? { rotate: [0, 90, 180, 270, 360], scale: [1, 1.15, 0.92, 1.1, 1] }
            : { y: [0, -8, 0] }
        }
        transition={
          rolling
            ? { duration: 0.45, repeat: Infinity }
            : { duration: 3, repeat: Infinity }
        }
        onClick={dynamicMode ? rollDice : undefined}
        className="my-6 cursor-pointer"
      >
        <svg
          className="h-56 w-56 md:h-68 md:w-68 drop-shadow-[0_24px_50px_rgba(0,0,0,0.65)]"
          viewBox="0 0 100 100"
        >
          <rect
            x="4"
            y="4"
            width="92"
            height="92"
            rx="20"
            fill="#F3E7D6"
            stroke="#E3BD78"
            strokeWidth="4"
          />
          {pips.map(([cx, cy], idx) => (
            <circle
              key={idx}
              cx={cx}
              cy={cy}
              r="9.5"
              fill={displayNumber === 6 ? "#B8452F" : "#241012"}
            />
          ))}
        </svg>
      </motion.div>

      <div className="font-display text-4xl sm:text-5xl md:text-6xl font-extrabold text-[#F4EAD6]">
        WYRZUĆ{" "}
        <span className="font-mono-num text-[#E3BD78]">{displayNumber}</span> =
        BIEGNIESZ PO PREZENT!
      </div>

      {/* Mode & Action controls */}
      <div className="organizer-control mt-8 flex flex-wrap items-center justify-center gap-3">
        <div className="flex rounded-2xl border border-[#E3BD78]/40 bg-[#1C0B0D]/80 p-1.5 text-sm font-bold">
          <button
            onClick={() => setDynamicMode(true)}
            className={`rounded-xl px-4 py-2 transition cursor-pointer ${
              dynamicMode ? "bg-[#E3BD78] text-[#241012]" : "text-[#F4EAD6]/70"
            }`}
          >
            🎲 Zmienna liczba
          </button>
          <button
            onClick={() => setDynamicMode(false)}
            className={`rounded-xl px-4 py-2 transition cursor-pointer ${
              !dynamicMode ? "bg-[#B8452F] text-[#F4EAD6]" : "text-[#F4EAD6]/70"
            }`}
          >
            6️⃣ Zawsze 6
          </button>
        </div>

        {dynamicMode && (
          <>
            <button
              onClick={rollDice}
              className="flex items-center gap-2 rounded-2xl bg-[#E3BD78] px-6 py-3.5 text-base font-extrabold text-[#241012] shadow-lg hover:bg-[#F4EAD6] transition cursor-pointer"
            >
              <RefreshCw
                className={`h-5 w-5 ${rolling ? "animate-spin" : ""}`}
              />{" "}
              Losuj nową liczbę (D)
            </button>
            <button
              onClick={setAutoRotate}
              className="flex items-center gap-2 rounded-2xl border border-[#E3BD78]/40 bg-[#2A0F12]/80 px-4 py-3.5 text-sm font-bold text-[#F4EAD6] hover:bg-[#4A1D1F] cursor-pointer"
            >
              {autoRotate ? (
                <Pause className="h-4 w-4 text-[#E3BD78]" />
              ) : (
                <Play className="h-4 w-4 text-[#E3BD78]" />
              )}
              {autoRotate
                ? `Auto-zmiana co ${settings.diceIntervalSeconds}s`
                : "Auto wyłączone"}
            </button>
          </>
        )}
      </div>
    </div>
  );
};
