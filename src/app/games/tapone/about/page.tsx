"use client";
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { preloadGifs } from '@/lib/preload-gifs';
import { TAPONE_GIFS } from '@/lib/tapone-assets';

export default function TapOneAboutPage() {
  const abortRef = useRef<AbortController | null>(null);

  // Silent background preload of core assets while user reads rules
  useEffect(() => {
    const ac = new AbortController();
    abortRef.current = ac;
    preloadGifs(TAPONE_GIFS, { signal: ac.signal }).catch(() => {});
    return () => ac.abort();
  }, []);

  return (
    <main className="min-h-screen relative text-emerald-100">
      <div className="fixed inset-0 -z-10 opacity-10 bg-[url('/images/sl-gate-bg.svg')] bg-center bg-contain bg-no-repeat" />
      <div className="container mx-auto px-4 py-10 max-w-2xl">
        <div className="mb-6">
          <Link href="/games/tapone" className="inline-flex items-center text-sm text-emerald-200/80 hover:text-emerald-100">← Back</Link>
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-8 w-full text-center">Tap One – Quick Guide</h1>
        <div className="rounded-2xl border border-emerald-700/50 bg-black/55 backdrop-blur-sm shadow-lg p-6 md:p-7 space-y-5 text-sm">
              <p><span className="font-bold text-emerald-200">Goal:</span> Build a 10‑character squad (one per category) and earn the highest power rating.</p>
              <p><span className="font-bold text-emerald-200">1. Pick:</span> Tap a category to lock it → random characters roll.</p>
              <p><span className="font-bold text-emerald-200">2. Choose:</span> Select exactly one character; it’s final.</p>
              <p><span className="font-bold text-emerald-200">3. Synergy:</span> Rarity + thematic combos boost power.</p>
              <p><span className="font-bold text-emerald-200">4. Rank:</span> Your power maps to a title. Climb the board.</p>
              <p><span className="font-bold text-emerald-200">Tip:</span> Plan categories order to chase stronger sets.</p>
              <Link href="/games/tapone" className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-extrabold text-sm tracking-wide text-black bg-gradient-to-br from-emerald-400 via-yellow-400 to-emerald-500 border border-emerald-300/70 shadow hover:brightness-110 transition">
                PLAY NOW
              </Link>
          <p className="text-xs text-emerald-200/60 pt-2">Like this? Try <Link href="/games/higher-lower" className="underline hover:text-emerald-100">Higher or Lower</Link> or <Link href="/games/impostor" className="underline hover:text-emerald-100">Impostor</Link></p>
        </div>
      </div>
    </main>
  );
}
