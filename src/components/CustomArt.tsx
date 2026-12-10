import React from 'react';
import { motion } from 'framer-motion';
import { KomunikatArt } from '../types';

export const StarGlyph: React.FC<{ className?: string }> = ({ className = 'w-12 h-12' }) => (
  <svg className={className} viewBox="0 0 100 100" fill="none">
    <path
      d="M50 4 L59 41 L96 50 L59 59 L50 96 L41 59 L4 50 L41 41 Z"
      fill="#E3BD78"
    />
    <path
      d="M50 18 L55 45 L82 50 L55 55 L50 82 L45 55 L18 50 L45 45 Z"
      fill="#F4EAD6"
      opacity="0.5"
    />
  </svg>
);

export const GiftBoxArt: React.FC<{ color?: string; ribbon?: string; className?: string }> = ({
  color = '#B8452F',
  ribbon = '#E3BD78',
  className = 'w-32 h-32',
}) => (
  <motion.svg
    className={className}
    viewBox="0 0 140 140"
    fill="none"
    animate={{ y: [0, -7, 0], rotate: [0, -2, 2, 0] }}
    transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
  >
    {/* Shadow */}
    <ellipse cx="70" cy="126" rx="42" ry="7" fill="#1C0B0D" opacity="0.55" />
    {/* Box body */}
    <rect x="28" y="54" width="84" height="66" rx="10" fill={color} stroke="#F4EAD6" strokeWidth="2.5" />
    {/* Vertical ribbon */}
    <rect x="61" y="54" width="18" height="66" fill={ribbon} />
    {/* Lid */}
    <rect x="20" y="38" width="100" height="22" rx="7" fill={color} stroke="#F4EAD6" strokeWidth="2.5" />
    <rect x="61" y="38" width="18" height="22" fill={ribbon} />
    {/* Bow */}
    <path
      d="M70 38 C52 16, 30 22, 42 36 C48 42, 62 39, 70 38 Z"
      fill={ribbon}
      stroke="#F4EAD6"
      strokeWidth="2"
    />
    <path
      d="M70 38 C88 16, 110 22, 98 36 C92 42, 78 39, 70 38 Z"
      fill={ribbon}
      stroke="#F4EAD6"
      strokeWidth="2"
    />
    <circle cx="70" cy="38" r="6" fill="#F4EAD6" />
    {/* Sparkles */}
    <path d="M116 18 L119 25 L126 28 L119 31 L116 38 L113 31 L106 28 L113 25 Z" fill="#E3BD78" />
    <path d="M22 14 L24 19 L29 21 L24 23 L22 28 L20 23 L15 21 L20 19 Z" fill="#F4EAD6" opacity="0.8" />
  </motion.svg>
);

export const KomunikatIllustration: React.FC<{ art?: KomunikatArt }> = ({ art }) => {
  switch (art) {
    case 'tweens':
      return (
        <div className="relative flex items-center justify-center">
          <GiftBoxArt color="#1F4A3A" ribbon="#E3BD78" className="w-40 h-40" />
          <motion.div
            animate={{ scale: [1, 1.12, 1], rotate: [-6, -3, -6] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="absolute -top-3 -right-6 rounded-2xl bg-[#E3BD78] px-4 py-1.5 font-display text-xl font-extrabold text-[#241012] shadow-xl border-2 border-[#F4EAD6]"
          >
            TWEENS!
          </motion.div>
        </div>
      );

    case 'legendary':
      return (
        <motion.svg
          className="w-44 h-44"
          viewBox="0 0 160 160"
          fill="none"
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ duration: 2.5, repeat: Infinity }}
        >
          {/* Radiant burst */}
          <circle cx="80" cy="80" r="66" fill="#E0A03C" opacity="0.16" />
          <circle cx="80" cy="80" r="48" fill="#E3BD78" opacity="0.22" />
          {/* Crown */}
          <path
            d="M32 104 L26 52 L58 76 L80 34 L102 76 L134 52 L128 104 Z"
            fill="#E3BD78"
            stroke="#F4EAD6"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <rect x="32" y="106" width="96" height="16" rx="6" fill="#B07A32" stroke="#F4EAD6" strokeWidth="3" />
          <circle cx="80" cy="30" r="7" fill="#F4EAD6" />
          <circle cx="24" cy="48" r="6" fill="#F4EAD6" />
          <circle cx="136" cy="48" r="6" fill="#F4EAD6" />
          <circle cx="80" cy="84" r="7" fill="#B8452F" />
        </motion.svg>
      );

    case 'siblings':
      return (
        <div className="flex items-center justify-center gap-4">
          <motion.div
            animate={{ x: [0, 8, 0] }}
            transition={{ duration: 1.8, repeat: Infinity }}
            className="flex flex-col items-center"
          >
            <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-[#4A1D1F] border-2 border-[#E3BD78] text-5xl shadow-lg">
              🧑
            </div>
            <span className="mt-2 text-xs font-bold uppercase tracking-widest text-[#E3BD78]">Starszy</span>
          </motion.div>
          <motion.div
            animate={{ x: [0, 12, 0], scale: [1, 1.15, 1] }}
            transition={{ duration: 1.2, repeat: Infinity }}
            className="text-4xl"
          >
            ➡️🎁➡️
          </motion.div>
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 1.6, repeat: Infinity }}
            className="flex flex-col items-center"
          >
            <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-[#1F4A3A] border-2 border-[#F4EAD6] text-4xl shadow-lg">
              🧒
            </div>
            <span className="mt-2 text-xs font-bold uppercase tracking-widest text-[#F4EAD6]">Młodsze</span>
          </motion.div>
        </div>
      );

    case 'red_outfit':
      return (
        <motion.svg
          className="w-44 h-44"
          viewBox="0 0 160 160"
          fill="none"
          animate={{ rotate: [-3, 3, -3] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
        >
          {/* Sweater / T-shirt in Czerwień #B8452F */}
          <path
            d="M44 34 L62 28 C66 36, 94 36, 98 28 L116 34 L142 62 L124 80 L112 68 L112 132 L48 132 L48 68 L36 80 L18 62 Z"
            fill="#B8452F"
            stroke="#F4EAD6"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          {/* Swap arrows */}
          <path d="M62 84 H98 M88 74 L98 84 L88 94" stroke="#E3BD78" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M98 106 H62 M72 96 L62 106 L72 116" stroke="#F4EAD6" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        </motion.svg>
      );

    case 'rps':
      return (
        <div className="flex items-center gap-4">
          {['✊', '✋', '✌️'].map((emoji, idx) => (
            <motion.div
              key={emoji}
              animate={{ y: [0, -14, 0], scale: [1, 1.12, 1] }}
              transition={{ duration: 1.5, delay: idx * 0.25, repeat: Infinity }}
              className="flex h-24 w-24 items-center justify-center rounded-3xl bg-[#4A1D1F]/90 border-2 border-[#E3BD78] text-5xl shadow-2xl"
            >
              {emoji}
            </motion.div>
          ))}
        </div>
      );

    case 'latecomer':
      return (
        <div className="flex items-center gap-5">
          <motion.div
            animate={{ x: [0, -14, 0] }}
            transition={{ duration: 1.2, repeat: Infinity }}
            className="text-6xl font-black text-[#E3BD78]"
          >
            ⬅️
          </motion.div>
          <motion.svg
            className="w-36 h-36"
            viewBox="0 0 140 140"
            fill="none"
            animate={{ rotate: [-4, 4, -4] }}
            transition={{ duration: 0.7, repeat: Infinity }}
          >
            <circle cx="70" cy="74" r="48" fill="#4A1D1F" stroke="#E3BD78" strokeWidth="5" />
            <circle cx="70" cy="74" r="38" fill="#2A0F12" />
            <path d="M70 46 V74 L90 86" stroke="#F4EAD6" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="60" y="14" width="20" height="8" rx="3" fill="#E3BD78" />
            <path d="M26 28 L38 18" stroke="#B8452F" strokeWidth="6" strokeLinecap="round" />
            <path d="M114 28 L102 18" stroke="#B8452F" strokeWidth="6" strokeLinecap="round" />
          </motion.svg>
          <div className="rounded-2xl bg-[#B8452F] px-3 py-2 font-mono-num text-lg font-extrabold text-[#F4EAD6] border border-[#F4EAD6]/50">
            DZIŚ! 🛍️
          </div>
        </div>
      );

    case 'unlucky_letters':
      return (
        <div className="flex items-center gap-5">
          {['S', 'M', 'P'].map((letter, idx) => (
            <motion.div
              key={letter}
              animate={{
                y: [0, -10, 0],
                borderColor: ['#E3BD78', '#B8452F', '#E3BD78'],
              }}
              transition={{ duration: 2, delay: idx * 0.3, repeat: Infinity }}
              className="flex h-28 w-24 items-center justify-center rounded-3xl bg-[#2A0F12] border-4 border-[#E3BD78] font-display text-6xl font-extrabold text-[#F4EAD6] shadow-2xl"
            >
              {letter}
            </motion.div>
          ))}
        </div>
      );

    case 'table_shift':
      return (
        <motion.svg
          className="w-44 h-44"
          viewBox="0 0 160 160"
          fill="none"
          animate={{ rotate: 360 }}
          transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
        >
          <circle cx="80" cy="80" r="54" stroke="#E3BD78" strokeWidth="6" strokeDasharray="24 14" />
          <path d="M126 52 L138 78 L110 74 Z" fill="#E3BD78" />
          <path d="M34 108 L22 82 L50 86 Z" fill="#F4EAD6" />
          <circle cx="80" cy="80" r="24" fill="#1F4A3A" stroke="#F4EAD6" strokeWidth="3" />
          <text x="80" y="88" textAnchor="middle" fill="#F4EAD6" fontSize="24">
            🎁
          </text>
        </motion.svg>
      );

    case 'share_extra':
      return (
        <div className="flex items-center gap-4">
          <div className="relative flex">
            <GiftBoxArt color="#1F4A3A" ribbon="#E3BD78" className="w-28 h-28" />
            <GiftBoxArt color="#B8452F" ribbon="#F4EAD6" className="w-28 h-28 -ml-10" />
          </div>
          <motion.span
            animate={{ x: [0, 10, 0] }}
            transition={{ duration: 1, repeat: Infinity }}
            className="text-4xl font-black text-[#E3BD78]"
          >
            ➜ 🫶
          </motion.span>
        </div>
      );

    case 'screen_time':
      return (
        <div className="flex items-center gap-4">
          <motion.div
            animate={{ rotate: [-4, 4, -4] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="flex h-36 w-24 flex-col items-center justify-center rounded-3xl bg-[#241012] border-4 border-[#E3BD78] p-2 shadow-2xl"
          >
            <span className="text-xs font-bold uppercase text-[#E3BD78]">EKRAN</span>
            <span className="font-mono-num text-3xl font-extrabold text-[#B8452F] mt-1">&gt;5h</span>
            <span className="text-xs text-[#F4EAD6]/70 mt-1">📱💀</span>
          </motion.div>
        </div>
      );

    case 'staring_contest':
      return (
        <div className="flex items-center gap-6">
          <motion.div
            animate={{ scaleY: [1, 1, 0.1, 1] }}
            transition={{ duration: 4, repeat: Infinity, times: [0, 0.9, 0.95, 1] }}
            className="flex h-24 w-24 items-center justify-center rounded-full bg-[#F4EAD6] border-4 border-[#E3BD78] text-5xl shadow-2xl"
          >
            👁️
          </motion.div>
          <span className="font-display text-3xl font-extrabold text-[#E3BD78]">VS</span>
          <motion.div
            animate={{ scaleY: [1, 1, 0.1, 1] }}
            transition={{ duration: 3.3, repeat: Infinity, times: [0, 0.9, 0.95, 1] }}
            className="flex h-24 w-24 items-center justify-center rounded-full bg-[#F4EAD6] border-4 border-[#E3BD78] text-5xl shadow-2xl"
          >
            👁️
          </motion.div>
        </div>
      );

    default:
      return <GiftBoxArt className="w-36 h-36" />;
  }
};
