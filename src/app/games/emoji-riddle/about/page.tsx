"use client";
import Link from 'next/link';

export default function EmojiRiddleAboutPage() {
  return (
    <main className="min-h-screen relative text-emerald-100">
      <div className="fixed inset-0 -z-10 opacity-10 bg-[url('/images/sl-gate-bg.svg')] bg-center bg-contain bg-no-repeat" />
      <div className="container mx-auto px-4 py-10 max-w-2xl">
        <div className="mb-6">
          <Link href="/games/emoji-riddle" className="inline-flex items-center text-sm text-emerald-200/80 hover:text-emerald-100">← Back</Link>
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-8 w-full text-center">Emoji Riddle – Daily Character Puzzle</h1>
        <div className="rounded-2xl border border-emerald-700/50 bg-black/55 backdrop-blur-sm shadow-lg p-6 md:p-7 space-y-5 text-sm">
          <p><span className="font-bold text-emerald-200">Goal:</span> Guess the Solo Leveling character represented by a sequence of emojis.</p>
          <p><span className="font-bold text-emerald-200">1. Decode:</span> Abstract emojis appear first, key hints come later.</p>
          <p><span className="font-bold text-emerald-200">2. Guess:</span> Type a character name and select from suggestions.</p>
          <p><span className="font-bold text-emerald-200">3. Reveal:</span> Each wrong guess reveals another emoji clue.</p>
          <p><span className="font-bold text-emerald-200">4. Bonus:</span> After 2 guesses, request an extra clue for help!</p>
          <p><span className="font-bold text-emerald-200">Win:</span> Guess correctly within 5 attempts! New puzzle daily.</p>
          <Link href="/games/emoji-riddle" className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-extrabold text-sm tracking-wide text-black bg-gradient-to-br from-emerald-400 via-yellow-400 to-emerald-500 border border-emerald-300/70 shadow hover:brightness-110 transition">
            PLAY NOW
          </Link>
          <p className="text-xs text-emerald-200/60 pt-2">Like this? Try <Link href="/games/pixel-royale" className="underline hover:text-emerald-100">Pixel Hunter</Link> or <Link href="/games/connections" className="underline hover:text-emerald-100">Connections</Link></p>
        </div>
      </div>
    </main>
  );
}
