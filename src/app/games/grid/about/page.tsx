"use client";
import Link from 'next/link';

export default function MemoryGridAboutPage() {
  return (
    <main className="min-h-screen relative text-emerald-100">
      <div className="fixed inset-0 -z-10 opacity-10 bg-[url('/images/sl-gate-bg.svg')] bg-center bg-contain bg-no-repeat" />
      <div className="container mx-auto px-4 py-10 max-w-2xl">
        <div className="mb-6">
          <Link href="/games/grid" className="inline-flex items-center text-sm text-emerald-200/80 hover:text-emerald-100">← Back</Link>
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-8 w-full text-center">Solo Leveling Memory Cards – Character Matching Game Guide</h1>
        <div className="rounded-2xl border border-emerald-700/50 bg-black/55 backdrop-blur-sm shadow-lg p-6 md:p-7 space-y-5 text-sm">
          <p><span className="font-bold text-emerald-200">Goal:</span> Find all 8 pairs of Solo Leveling characters on the board.</p>
          <p><span className="font-bold text-emerald-200">Flip:</span> Turn two cards. If their hidden tag matches, they stay revealed.</p>
          <p><span className="font-bold text-emerald-200">Pairs come from:</span> same ability set, same guild, same origin, or identical character.</p>
          <p><span className="font-bold text-emerald-200">Preview:</span> You get a 3s preview at the start and on New Game.</p>
          <p><span className="font-bold text-emerald-200">Score:</span> +10 per match. Track time and moves for mastery.</p>
          <p><span className="font-bold text-emerald-200">Tip:</span> Start with easily recognizable faces and uniforms.</p>
          <Link href="/games/grid" className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-extrabold text-sm tracking-wide text-black bg-gradient-to-br from-emerald-400 via-yellow-400 to-emerald-500 border border-emerald-300/70 shadow hover:brightness-110 transition">
            PLAY NOW
          </Link>
          <p className="text-xs text-emerald-200/60 pt-2">Like this? Try <Link href="/games/connections" className="underline hover:text-emerald-100">Connections</Link> or <Link href="/games/anime-grid" className="underline hover:text-emerald-100">Tic Tac Toe</Link></p>
        </div>
      </div>
    </main>
  );
}
