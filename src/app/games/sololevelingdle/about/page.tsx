"use client";
import Link from 'next/link';

export default function SoloLevelingdleAboutPage() {
  return (
    <main className="min-h-screen relative text-emerald-100">
      <div className="fixed inset-0 -z-10 opacity-10 bg-[url('/images/sl-gate-bg.svg')] bg-center bg-contain bg-no-repeat" />
      <div className="container mx-auto px-4 py-10 max-w-2xl">
        <div className="mb-6">
          <Link href="/games/SoloLevelingdle" className="inline-flex items-center text-sm text-emerald-200/80 hover:text-emerald-100">← Back</Link>
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-8 w-full text-center">SoloLevelingdle – Solo Leveling Character Guessing Game Guide</h1>
        <div className="rounded-2xl border border-emerald-700/50 bg-black/55 backdrop-blur-sm shadow-lg p-6 md:p-7 space-y-5 text-sm">
          <p><span className="font-bold text-emerald-200">Goal:</span> Guess the hidden Solo Leveling character using attribute hints.</p>
          <p><span className="font-bold text-emerald-200">1. Type:</span> Enter at least 2 letters to see suggestions. Press ENTER to pick the first result quickly.</p>
          <p><span className="font-bold text-emerald-200">2. Evaluate:</span> Each guess shows colored attribute tiles (Guild, Origin, Power direction, Abilities overlap, Class type).</p>
          <p><span className="font-bold text-emerald-200">3. Hints:</span> After 4 / 8 / 12 attempts you unlock Origin / Photo / Initial hints.</p>
          <p><span className="font-bold text-emerald-200">4. Win:</span> Unlimited attempts—guess the exact character to win.</p>
          <p className="text-emerald-300/80">Green = match, Orange = partial abilities overlap, Red = no match, arrows on power show if target power is higher or lower.</p>
          <Link href="/games/SoloLevelingdle" className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-extrabold text-sm tracking-wide text-black bg-gradient-to-br from-emerald-400 via-yellow-400 to-emerald-500 border border-emerald-300/70 shadow hover:brightness-110 transition">PLAY NOW</Link>
          <p className="text-xs text-emerald-200/60 pt-2">Like this? Try <Link href="/games/wordle" className="underline hover:text-emerald-100">Anime Wordle</Link> or <Link href="/games/higher-lower" className="underline hover:text-emerald-100">Higher or Lower</Link></p>
        </div>
      </div>
    </main>
  );
}
