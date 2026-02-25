"use client";
import Link from 'next/link';

export default function ConnectionsAboutPage() {
  return (
    <main className="min-h-screen relative text-emerald-100">
      <div className="fixed inset-0 -z-10 opacity-10 bg-[url('/images/sl-gate-bg.svg')] bg-center bg-contain bg-no-repeat" />
      <div className="container mx-auto px-4 py-10 max-w-2xl">
        <div className="mb-6">
          <Link href="/games/connections" className="inline-flex items-center text-sm text-emerald-200/80 hover:text-emerald-100">← Back</Link>
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-8 w-full text-center">Solo Leveling Connections – Character Grouping Puzzle Guide</h1>
        <div className="rounded-2xl border border-emerald-700/50 bg-black/55 backdrop-blur-sm shadow-lg p-6 md:p-7 space-y-5 text-sm">
          <p><span className="font-bold text-emerald-200">Goal:</span> Find 4 hidden categories by grouping 16 Solo Leveling characters into 4 correct sets of 4.</p>
          <p><span className="font-bold text-emerald-200">1. Select:</span> Tap characters to select up to four.</p>
          <p><span className="font-bold text-emerald-200">2. Confirm:</span> Press &quot;Confirm Group&quot; to validate your selection.</p>
          <p><span className="font-bold text-emerald-200">3. Hints:</span> Use up to 2 hints to reveal a category title.</p>
          <p><span className="font-bold text-emerald-200">4. Lives:</span> You start with 5 hearts. A wrong group costs one.</p>
          <p><span className="font-bold text-emerald-200">Win:</span> Solve all 4 categories before you run out of lives.</p>
          <Link href="/games/connections" className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-extrabold text-sm tracking-wide text-black bg-gradient-to-br from-emerald-400 via-yellow-400 to-emerald-500 border border-emerald-300/70 shadow hover:brightness-110 transition">
            PLAY NOW
          </Link>
          <p className="text-xs text-emerald-200/60 pt-2">Like this? Try <Link href="/games/impostor" className="underline hover:text-emerald-100">Impostor</Link> or <Link href="/games/grid" className="underline hover:text-emerald-100">Memory Cards</Link></p>
        </div>
      </div>
    </main>
  );
}
