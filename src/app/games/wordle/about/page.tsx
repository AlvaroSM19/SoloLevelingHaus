import Link from 'next/link';

export default function WordleAboutPage() {
  return (
    <main className="min-h-screen relative text-emerald-100">
      <div className="fixed inset-0 -z-10 opacity-10 bg-[url('/images/sl-gate-bg.svg')] bg-center bg-contain bg-no-repeat" />
      <div className="container mx-auto px-4 py-6 sm:py-10 max-w-5xl">
        <div className="mb-4 sm:mb-6">
          <Link href="/games/wordle" className="inline-flex items-center text-sm text-emerald-200/80 hover:text-emerald-100">← Back</Link>
        </div>
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight mb-6 sm:mb-8 w-full text-center">Solo Leveling Wordle – Anime Character Guessing Game Guide</h1>
        <div className="flex flex-col items-center justify-center gap-6 sm:gap-10 mx-auto">
          {/* Instructions Panel */}
          <div className="w-full max-w-lg text-center">
            <div className="rounded-2xl border border-emerald-700/50 bg-black/55 backdrop-blur-sm shadow-lg p-5 sm:p-6 md:p-7 space-y-4 sm:space-y-5 text-sm">
              <p><span className="font-bold text-emerald-200">Goal:</span> Guess the hidden Solo Leveling character name.</p>
              <p><span className="font-bold text-emerald-200">1. Type:</span> Enter a character name (letters only, no spaces).</p>
              <p><span className="font-bold text-emerald-200">2. Colors:</span> Green = right spot, Yellow = in name wrong spot, Gray = not present.</p>
              <p><span className="font-bold text-emerald-200">3. Attempts:</span> You have 6 guesses. Word length matches the target automatically.</p>
              <p><span className="font-bold text-emerald-200">Tip:</span> Think of well‑known characters first; shorter names can appear too.</p>
              <Link href="/games/wordle" className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-extrabold text-sm tracking-wide text-black bg-gradient-to-br from-emerald-400 via-yellow-400 to-emerald-500 border border-emerald-300/70 shadow hover:brightness-110 transition">PLAY NOW</Link>
              <p className="text-xs text-emerald-200/60 pt-2">Like this? Try <Link href="/games/SoloLevelingdle" className="underline hover:text-emerald-100">SoloLevelingdle</Link> or <Link href="/games/connections" className="underline hover:text-emerald-100">Connections</Link></p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
