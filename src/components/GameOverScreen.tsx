"use client";

import React from 'react';
import { useTranslation } from 'react-i18next';

interface GameOverScreenProps {
  finalScore: number;
  bestStreak: number;
  onPlayAgain: () => void;
  onGoHome: () => void;
  backgroundImageUrl?: string; // optional custom background
}

export default function GameOverScreen({ finalScore, bestStreak, onPlayAgain, onGoHome, backgroundImageUrl = '/gameover/gameover.webp' }: GameOverScreenProps) {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center px-3 sm:p-4">
      <div
        className="relative w-full max-w-md sm:max-w-lg md:max-w-xl rounded-2xl overflow-hidden shadow-2xl border border-emerald-700/50"
        style={{
          backgroundImage: `url(${backgroundImageUrl})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          backgroundColor: '#000',
          aspectRatio: '3 / 4',
        }}
        aria-label="Game Over"
      >
        {/* subtle overlay for readability without hiding the image */}
        <div className="absolute inset-0 bg-black/25" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />

        {/* Content centered */}
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center px-4 text-center text-white">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-extrabold tracking-wide drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)] mb-4">
            {t('gameOver.title')}
          </h2>

          <div className="space-y-2 mb-6">
            <p className="text-base sm:text-lg font-serif drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)] text-white/95">
              {t('gameOver.finalScore')} <span className="font-bold text-xl sm:text-2xl">{finalScore}</span>
            </p>
            <p className="text-base sm:text-lg font-serif drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)] text-white/95">
              {t('gameOver.bestStreak')} <span className="font-bold text-xl sm:text-2xl">{bestStreak}</span>
            </p>
          </div>
        </div>

        {/* subtle parchment vignette */}
        <div className="pointer-events-none absolute inset-0 ring-1 ring-emerald-900/30 rounded-2xl" />
      </div>
      
      {/* Buttons outside the poster */}
      <div className="mt-4 flex flex-col gap-2 w-full max-w-md sm:max-w-lg md:max-w-xl">
        <button
          onClick={onPlayAgain}
          className="w-full px-4 py-4 rounded-xl bg-gradient-to-br from-rose-600 via-rose-500 to-red-600 text-white font-bold text-lg border border-rose-900/60 shadow-lg shadow-black/40 hover:brightness-110 active:scale-[0.98] transition"
        >
          {t('gameOver.playAgain')}
        </button>
        <button
          onClick={onGoHome}
          className="w-full px-4 py-4 rounded-xl bg-gradient-to-br from-emerald-500 via-green-500 to-emerald-600 text-black font-bold text-lg border border-emerald-900/60 shadow-lg shadow-black/40 hover:brightness-110 active:scale-[0.98] transition"
        >
          {t('gameOver.goHome')}
        </button>
      </div>
    </div>
  );
}
