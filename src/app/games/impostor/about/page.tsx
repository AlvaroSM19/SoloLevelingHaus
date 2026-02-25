"use client";
import Link from 'next/link';

export default function ImpostorAboutPage(){
  return(
    <main className="min-h-screen relative text-emerald-100">
      <div className="fixed inset-0 -z-10 opacity-10 bg-[url('/images/sl-gate-bg.svg')] bg-center bg-contain bg-no-repeat" />
      <div className="container mx-auto px-4 py-10 max-w-2xl">
        <div className="mb-6">
          <Link href="/games/impostor" className="inline-flex items-center text-sm text-emerald-200/80 hover:text-emerald-100">← Back</Link>
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-8 w-full text-center">Solo Leveling Impostor – Spot the Odd One Out Game Guide</h1>
        <div className="rounded-2xl border border-emerald-700/50 bg-black/55 backdrop-blur-sm shadow-lg p-6 md:p-7 space-y-5 text-sm">
          <p><span className="font-bold text-emerald-200">Goal:</span> Spot the one Solo Leveling character that does NOT fit the category each round.</p>
          <p><span className="font-bold text-emerald-200">1. Read:</span> A category appears (e.g. Shadow Army Members).</p>
          <p><span className="font-bold text-emerald-200">2. Pick:</span> Click the impostor (the character that does not belong). One wrong pick ends the run.</p>
          <p><span className="font-bold text-emerald-200">3. Time:</span> You have 15s per round. Correct = new round + fresh 15s. Points scale with remaining time.</p>
          <p><span className="font-bold text-emerald-200">4. Streak:</span> Your streak is number of correct rounds (shown on the poster at the end).</p>
          <p className="text-emerald-300/80">Speed boosts score; perfection boosts streak. Choose carefully.</p>
          <Link href="/games/impostor" className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-extrabold text-sm tracking-wide text-black bg-gradient-to-br from-emerald-400 via-yellow-400 to-emerald-500 border border-emerald-300/70 shadow hover:brightness-110 transition">PLAY NOW</Link>
          <p className="text-xs text-emerald-200/60 pt-2">Like this? Try <Link href="/games/connections" className="underline hover:text-emerald-100">Connections</Link> or <Link href="/games/crew-quiz" className="underline hover:text-emerald-100">Guild Quiz</Link></p>
        </div>
      </div>
    </main>
  );
}
