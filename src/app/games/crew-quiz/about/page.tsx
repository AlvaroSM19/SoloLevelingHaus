"use client";
import Link from 'next/link';

export default function CrewQuizAboutPage(){
  return (
    <main className="min-h-screen relative text-emerald-100">
      <div className="fixed inset-0 -z-10 opacity-10 bg-[url('/images/sl-gate-bg.svg')] bg-center bg-contain bg-no-repeat" />
      <div className="container mx-auto px-4 py-10 max-w-2xl">
        <div className="mb-6">
          <Link href="/games/crew-quiz" className="inline-flex items-center text-sm text-emerald-200/80 hover:text-emerald-100">← Back</Link>
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-8 w-full text-center">Solo Leveling Guild Quiz – Name All Guild Members Guide</h1>
        <div className="rounded-2xl border border-emerald-700/50 bg-black/55 backdrop-blur-sm shadow-lg p-6 md:p-7 space-y-5 text-sm">
          <p><span className="font-bold text-emerald-200">Goal:</span> Reach 100% by naming every Solo Leveling character that fits the question (guild, origin or special group).</p>
          <p><span className="font-bold text-emerald-200">1. Type:</span> Enter at least 2 letters to see suggestions. Press ENTER to instantly pick the first result.</p>
          <p><span className="font-bold text-emerald-200">2. Time:</span> You start with a time pool (min 60s, +5s per answer slot). Correct answers +5s. Wrong answers −3s.</p>
          <p><span className="font-bold text-emerald-200">3. Accuracy:</span> Only valid characters from the list count. ENTER never adds an invalid name.</p>
          <p><span className="font-bold text-emerald-200">4. Finish:</span> Timer ends or you reach 100%. Try to complete sets fast!</p>
          <Link href="/games/crew-quiz" className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-extrabold text-sm tracking-wide text-black bg-gradient-to-br from-emerald-400 via-yellow-400 to-emerald-500 border border-emerald-300/70 shadow hover:brightness-110 transition">PLAY NOW</Link>
          <p className="text-xs text-emerald-200/60 pt-2">Like this? Try <Link href="/games/higher-lower" className="underline hover:text-emerald-100">Higher or Lower</Link> or <Link href="/games/connections" className="underline hover:text-emerald-100">Connections</Link></p>
        </div>
      </div>
    </main>
  );
}
