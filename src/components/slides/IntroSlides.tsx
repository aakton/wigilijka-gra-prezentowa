import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { createJoinQr } from "../../lib/qr";
import { Crown, Sparkles, Users, Zap } from "lucide-react";
import { GiftBoxArt, StarGlyph } from "../CustomArt";
import { Player } from "../../types";

export const IntroSlide: React.FC = () => {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center px-8 text-center">
      {/* Top badge */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="mb-6 flex items-center gap-3 rounded-full border border-[#E3BD78]/50 bg-[#2A0F12]/70 px-6 py-2 backdrop-blur-md"
      >
        <StarGlyph className="h-5 w-5" />
        <span className="text-sm md:text-base font-bold tracking-[0.28em] text-[#E3BD78] uppercase">
          Idź w Wierze • Młodzieżowy Wieczór Świąteczny
        </span>
        <StarGlyph className="h-5 w-5" />
      </motion.div>

      {/* Center gift showcase */}
      <div className="relative mb-6 flex items-center justify-center gap-6">
        <div className="hidden md:block opacity-85 scale-75">
          <GiftBoxArt color="#1F4A3A" ribbon="#E3BD78" />
        </div>
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{
            type: "spring",
            stiffness: 180,
            damping: 14,
            delay: 0.15,
          }}
        >
          <GiftBoxArt
            color="#B8452F"
            ribbon="#E3BD78"
            className="h-40 w-40 md:h-48 md:w-48 animate-pulse-glow"
          />
        </motion.div>
        <div className="hidden md:block opacity-85 scale-75">
          <GiftBoxArt color="#4A1D1F" ribbon="#F4EAD6" />
        </div>
      </div>

      {/* Main Title */}
      <motion.h1
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.7, delay: 0.25 }}
        className="font-display text-6xl sm:text-7xl md:text-8xl lg:text-9xl font-extrabold tracking-tight text-[#F4EAD6] drop-shadow-[0_10px_30px_rgba(0,0,0,0.65)]"
      >
        GRA <span className="text-[#E3BD78]">PREZENTOWA</span>
      </motion.h1>

      {/* Punchy pills */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.45 }}
        className="mt-8 flex flex-wrap items-center justify-center gap-4"
      >
        {[
          "🎁 WIEK 13–36",
          "⚡ 4 MINIGIERKI",
          "🔀 SZALONE KOMUNIKATY",
          "🎄 NIC NIE JEST PEWNE",
        ].map((item) => (
          <span
            key={item}
            className="rounded-2xl border border-[#E3BD78]/35 bg-[#4A1D1F]/70 px-5 py-2.5 text-base md:text-xl font-bold text-[#F4EAD6] shadow-lg backdrop-blur-sm"
          >
            {item}
          </span>
        ))}
      </motion.div>
    </div>
  );
};

export const RulesSlide: React.FC = () => {
  const cards = [
    {
      num: "01",
      emoji: "🏆",
      title: "WYGRYWASZ = BIERZESZ",
      desc: "4 szybkie minigierki. Za wygraną zgarniasz prezent ze stołu nagród!",
      bg: "bg-[#1F4A3A]/85 border-[#E3BD78]/50",
    },
    {
      num: "02",
      emoji: "🔀",
      title: "KOMUNIKATY MIESZAJĄ",
      desc: "Co chwilę na ekranie wyskakuje zasada, która zamienia i kręci prezentami!",
      bg: "bg-[#4A1D1F]/85 border-[#E3BD78]/50",
    },
    {
      num: "03",
      emoji: "⚡",
      title: "TY DECYDUJESZ",
      desc: "Chcesz biegać na scenę? Biegasz. Wolisz z miejsca i na telefonie? Kibicujesz i klikasz!",
      bg: "bg-[#2A0F12]/90 border-[#E3BD78]/50",
    },
  ];

  return (
    <div className="flex h-full w-full flex-col items-center justify-center px-6 md:px-14">
      <motion.div
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-3 rounded-full bg-[#E3BD78]/20 border border-[#E3BD78]/40 px-5 py-1.5 text-sm font-bold tracking-[0.25em] text-[#E3BD78] uppercase"
      >
        Zasady w 15 sekund
      </motion.div>
      <motion.h2
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="font-display text-5xl md:text-7xl font-extrabold text-[#F4EAD6] mb-10 text-center"
      >
        JAK TO <span className="text-[#E3BD78]">DZIAŁA?</span>
      </motion.h2>

      <div className="grid w-full max-w-6xl grid-cols-1 gap-6 md:grid-cols-3">
        {cards.map((c, idx) => (
          <motion.div
            key={c.num}
            initial={{ opacity: 0, y: 40, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
              delay: 0.18 + idx * 0.14,
              type: "spring",
              stiffness: 150,
            }}
            className={`relative flex flex-col items-center rounded-3xl border-2 p-8 text-center shadow-2xl backdrop-blur-md ${c.bg}`}
          >
            <span className="absolute top-4 right-5 font-mono-num text-sm font-extrabold text-[#E3BD78]/60">
              {c.num}
            </span>
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 2.6, delay: idx * 0.4, repeat: Infinity }}
              className="mb-5 flex h-24 w-24 items-center justify-center rounded-3xl bg-[#1C0B0D]/70 border border-[#E3BD78]/40 text-5xl shadow-inner"
            >
              {c.emoji}
            </motion.div>
            <h3 className="font-display text-2xl md:text-3xl font-extrabold text-[#E3BD78] mb-3 leading-tight">
              {c.title}
            </h3>
            <p className="text-lg md:text-xl font-medium text-[#F4EAD6]/90 leading-snug">
              {c.desc}
            </p>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

interface QrJoinSlideProps {
  joinUrl: string;
  roomCode: string;
  players: Player[];
  earlyWinnerLimit: number;
  connected: boolean;
}

export const QrJoinSlide: React.FC<QrJoinSlideProps> = ({
  joinUrl,
  roomCode,
  players,
  earlyWinnerLimit,
  connected,
}) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>("");

  useEffect(() => {
    createJoinQr(joinUrl, 600)
      .then(setQrDataUrl)
      .catch(() => {});
  }, [joinUrl]);

  const earlyWinners = players
    .filter((p) => p.isEarlyWinner)
    .slice(0, earlyWinnerLimit);

  return (
    <div className="flex h-full w-full flex-col items-center justify-center px-6 md:px-12">
      <div className="grid w-full max-w-6xl grid-cols-1 items-center gap-8 lg:grid-cols-12">
        {/* Left: Huge QR Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.88 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 150 }}
          className="flex flex-col items-center lg:col-span-5"
        >
          <div className="relative rounded-[2.2rem] border-4 border-[#E3BD78] bg-[#F3E7D6] p-5 shadow-[0_20px_60px_rgba(0,0,0,0.65)]">
            <div className="mb-3 flex items-center justify-between px-2 text-[#241012]">
              <span className="text-xs font-extrabold tracking-[0.2em] uppercase">
                SKANUJ APARATEM
              </span>
              <span className="rounded-full bg-[#1F4A3A] px-2.5 py-0.5 font-mono-num text-xs font-bold text-[#F4EAD6]">
                POKÓJ: {roomCode}
              </span>
            </div>
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt="Kod QR do dołączenia do gry"
                className="join-qr rounded-2xl"
              />
            ) : (
              <div className="flex h-72 w-72 items-center justify-center text-[#241012]">
                Generowanie QR...
              </div>
            )}
            <div className="mt-3 text-center">
              <p className="font-mono-num text-xs font-bold text-[#241012]/75 break-all max-w-[300px] mx-auto">
                {joinUrl}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Right: Live Lobby & Early Scanners */}
        <div className="flex flex-col lg:col-span-7">
          <div className="mb-3 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#E3BD78] px-4 py-1.5 text-sm font-extrabold text-[#241012] uppercase tracking-wider">
              <Zap className="h-4 w-4" /> Kto pierwszy skanuje!
            </span>
            <span
              className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold border ${
                connected
                  ? "bg-[#1F4A3A]/80 border-[#E3BD78]/50 text-[#F4EAD6]"
                  : "bg-[#B8452F]/70 border-[#F4EAD6]/40 text-[#F4EAD6]"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${connected ? "bg-emerald-400 animate-ping" : "bg-amber-300"}`}
              />
              {connected ? "LIVE ONLINE" : "Łączenie..."}
            </span>
          </div>

          <h2 className="font-display text-4xl sm:text-5xl md:text-6xl font-extrabold text-[#F4EAD6] leading-tight">
            WSKAKUJ DO <span className="text-[#E3BD78]">GRY!</span>
          </h2>
          <p className="mt-2 text-lg md:text-xl text-[#F4EAD6]/85">
            Zeskanuj kod QR, żeby zagrać w{" "}
            <strong className="text-[#E3BD78]">Quiz</strong>. Pierwsze{" "}
            <strong className="text-[#E3BD78]">{earlyWinnerLimit} osób</strong>{" "}
            zgarnia bonusowy prezent za refleks!
          </p>

          {/* Early Scanners Spotlight */}
          <div className="mt-6 rounded-3xl border-2 border-[#E3BD78]/60 bg-[#2A0F12]/80 p-5 backdrop-blur-md shadow-xl">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-[#E3BD78]">
                <Crown className="h-5 w-5" /> Szybkie Palce (Pierwsze{" "}
                {earlyWinnerLimit})
              </div>
              <span className="font-mono-num text-sm font-bold text-[#F4EAD6]/70">
                {earlyWinners.length} / {earlyWinnerLimit}
              </span>
            </div>

            {earlyWinners.length === 0 ? (
              <div className="flex items-center gap-3 rounded-2xl border border-dashed border-[#E3BD78]/30 bg-[#1C0B0D]/50 px-4 py-4 text-[#F4EAD6]/60">
                <Sparkles className="h-5 w-5 text-[#E3BD78] animate-spin-slow" />
                <span>Czekamy na pierwszych skanujących... Kto pierwszy?!</span>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2.5">
                {earlyWinners.map((p, idx) => (
                  <motion.div
                    key={p.id}
                    initial={{ scale: 0, rotate: -8 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: "spring", stiffness: 260, damping: 16 }}
                    className="flex items-center gap-2 rounded-2xl bg-[#E3BD78] px-4 py-2 text-[#241012] font-extrabold shadow-lg"
                  >
                    <span className="font-mono-num text-xs rounded-full bg-[#241012] text-[#E3BD78] px-2 py-0.5">
                      #{idx + 1}
                    </span>
                    <span className="text-xl">{p.avatar}</span>
                    <span className="text-base">{p.name}</span>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          {/* All Joined Players Wall */}
          <div className="mt-5 rounded-3xl border border-[#F4EAD6]/20 bg-[#1C0B0D]/60 p-5 backdrop-blur-md">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#F4EAD6]/80">
                <Users className="h-4 w-4 text-[#E3BD78]" /> Na pokładzie
              </div>
              <span className="font-mono-num text-2xl font-extrabold text-[#E3BD78]">
                {players.length}{" "}
                {players.length === 1
                  ? "osoba"
                  : players.length < 5 && players.length > 1
                    ? "osoby"
                    : "osób"}
              </span>
            </div>

            <div className="flex max-h-36 flex-wrap gap-2 overflow-y-auto pr-1">
              <AnimatePresence>
                {players.map((p) => (
                  <motion.span
                    key={p.id}
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#E3BD78]/30 bg-[#4A1D1F]/70 px-3 py-1.5 text-sm font-semibold text-[#F4EAD6]"
                  >
                    <span>{p.avatar}</span>
                    <span>{p.name}</span>
                  </motion.span>
                ))}
              </AnimatePresence>
              {players.length === 0 && (
                <span className="text-sm text-[#F4EAD6]/50">
                  Wyciągnijcie telefony i skanujcie kod po lewej!
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
