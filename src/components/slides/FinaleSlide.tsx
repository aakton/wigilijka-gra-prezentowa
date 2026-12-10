import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { GiftBoxArt, StarGlyph } from '../CustomArt';
import { sound } from '../../lib/sound';

export const FinaleSlide: React.FC = () => {
  useEffect(() => {
    sound.playFanfare();
    const t = window.setTimeout(() => {
      confetti({
        particleCount: 120,
        spread: 110,
        origin: { y: 0.55 },
        colors: ['#E3BD78', '#F4EAD6', '#B8452F', '#1F4A3A'],
      });
    }, 300);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="flex h-full w-full flex-col items-center justify-center px-6 text-center">
      <motion.div
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 150 }}
        className="mb-4"
      >
        <StarGlyph className="h-24 w-24 animate-pulse-glow mx-auto" />
      </motion.div>

      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="font-display text-6xl sm:text-7xl md:text-8xl font-extrabold text-[#F4EAD6]"
      >
        WESOŁYCH <span className="text-[#E3BD78]">ŚWIĄT!</span>
      </motion.h2>

      <motion.p
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="mt-4 text-2xl md:text-3xl font-bold text-[#E3BD78]"
      >
        MOŻECIE OTWIERAĆ SWOJE PREZENTY! 🎁✨
      </motion.p>

      <div className="mt-8 flex items-center justify-center gap-6">
        <GiftBoxArt color="#1F4A3A" ribbon="#E3BD78" className="h-28 w-28" />
        <GiftBoxArt color="#B8452F" ribbon="#F4EAD6" className="h-32 w-32" />
        <GiftBoxArt color="#4A1D1F" ribbon="#E3BD78" className="h-28 w-28" />
      </div>

      <p className="mt-8 text-sm font-bold tracking-[0.3em] uppercase text-[#F4EAD6]/60">
        Idź w Wierze • Młodzieżowy Wieczór Świąteczny
      </p>
    </div>
  );
};
