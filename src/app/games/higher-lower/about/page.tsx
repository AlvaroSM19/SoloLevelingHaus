"use client";
import Link from 'next/link';

export default function HigherLowerAboutPage() {
  return (
    <main className="min-h-screen relative text-emerald-100">
      <div className="fixed inset-0 -z-10 opacity-10 bg-[url('/images/sl-gate-bg.svg')] bg-center bg-contain bg-no-repeat" />
      <div className="container mx-auto px-4 py-10 max-w-2xl">
        <div className="mb-6">
          <Link href="/games/higher-lower" className="inline-flex items-center text-sm text-emerald-200/80 hover:text-emerald-100">← Back</Link>
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-8 w-full text-center">Solo Leveling Higher or Lower – Bounty Guessing Game Guide</h1>
        <div className="rounded-2xl border border-emerald-700/50 bg-black/55 backdrop-blur-sm shadow-lg p-6 md:p-7 space-y-5 text-sm">
          <p><span className="font-bold text-emerald-200">Goal:</span> Build the longest streak guessing if the next Solo Leveling bounty is higher or lower.</p>
          <p><span className="font-bold text-emerald-200">1. Compare:</span> Look at the current hunter&apos;s power rating.</p>
          <p><span className="font-bold text-emerald-200">2. Predict:</span> Decide Higher or Lower for the next hunter.</p>
          <p><span className="font-bold text-emerald-200">3. Reveal:</span> Result shows; if correct, streak +1 and score +1.</p>
          <p><span className="font-bold text-emerald-200">4. Rank:</span> Your score advances through rank tiers.</p>
          <p><span className="font-bold text-emerald-200">Tie:</span> Same bounty counts as correct.</p>
          <Link href="/games/higher-lower" className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-extrabold text-sm tracking-wide text-black bg-gradient-to-br from-emerald-400 via-yellow-400 to-emerald-500 border border-emerald-300/70 shadow hover:brightness-110 transition">PLAY NOW</Link>
          <p className="text-xs text-emerald-200/60 pt-2">Like this? Try <Link href="/games/SoloLevelingdle" className="underline hover:text-emerald-100">SoloLevelingdle</Link> or <Link href="/games/crew-quiz" className="underline hover:text-emerald-100">Guild Quiz</Link></p>
        </div>
      </div>
    </main>
  );
}
