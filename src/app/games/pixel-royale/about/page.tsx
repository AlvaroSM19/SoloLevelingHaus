"use client";
import Link from 'next/link';

export default function PixelRoyaleAboutPage() {
  return (
    <main className="min-h-screen relative text-emerald-100">
      <div className="fixed inset-0 -z-10 opacity-10 bg-[url('/images/sl-gate-bg.svg')] bg-center bg-contain bg-no-repeat" />
      <div className="container mx-auto px-4 py-10 max-w-2xl">
        <div className="mb-6">
          <Link href="/games/pixel-royale" className="inline-flex items-center text-sm text-emerald-200/80 hover:text-emerald-100">← Back</Link>
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-8 w-full text-center">Pixel Hunter – Daily Character Guessing Game</h1>
        <div className="rounded-2xl border border-emerald-700/50 bg-black/55 backdrop-blur-sm shadow-lg p-6 md:p-7 space-y-5 text-sm">
          <p><span className="font-bold text-emerald-200">Goal:</span> Identify the hidden Solo Leveling character from a blurred/pixelated image.</p>
          <p><span className="font-bold text-emerald-200">1. Observe:</span> The character image starts heavily blurred.</p>
          <p><span className="font-bold text-emerald-200">2. Guess:</span> Type a character name and select from suggestions.</p>
          <p><span className="font-bold text-emerald-200">3. Reveal:</span> Each wrong guess reveals the image a bit more.</p>
          <p><span className="font-bold text-emerald-200">4. Hints:</span> After 2 guesses, you can reveal a text hint (guild, class, power rating).</p>
          <p><span className="font-bold text-emerald-200">Win:</span> Guess correctly within 6 attempts! New challenge daily.</p>
          <Link href="/games/pixel-royale" className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-extrabold text-sm tracking-wide text-black bg-gradient-to-br from-emerald-400 via-yellow-400 to-emerald-500 border border-emerald-300/70 shadow hover:brightness-110 transition">
            PLAY NOW
          </Link>
          <p className="text-xs text-emerald-200/60 pt-2">Like this? Try <Link href="/games/emoji-riddle" className="underline hover:text-emerald-100">Emoji Riddle</Link> or <Link href="/games/wordle" className="underline hover:text-emerald-100">Solo Leveling Wordle</Link></p>
        </div>
      </div>
    </main>
  );
}
