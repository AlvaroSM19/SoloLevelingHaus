"use client";
import Link from 'next/link';

export default function AnimeGridAboutPage() {
	return (
		<main className="min-h-screen relative text-emerald-100">
			<div className="fixed inset-0 -z-10 opacity-10 bg-[url('/images/sl-gate-bg.svg')] bg-center bg-contain bg-no-repeat" />
			<div className="container mx-auto px-4 py-10 max-w-2xl">
				<div className="mb-6">
					<Link href="/games/anime-grid" className="inline-flex items-center text-sm text-emerald-200/80 hover:text-emerald-100">← Back</Link>
				</div>
				<h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-8 w-full text-center">Solo Leveling Tic Tac Toe – Character Grid Puzzle Guide</h1>
				<div className="rounded-2xl border border-emerald-700/50 bg-black/55 backdrop-blur-sm shadow-lg p-6 md:p-7 space-y-5 text-sm">
					<p><span className="font-bold text-emerald-200">Goal:</span> Fill the 3×3 grid; every cell must satisfy BOTH its row and column condition.</p>
					<p><span className="font-bold text-emerald-200">1. Open:</span> Click a cell to search Solo Leveling characters.</p>
					<p><span className="font-bold text-emerald-200">2. Pick:</span> Choose a character that matches both constraints (each character only once).</p>
					<p><span className="font-bold text-emerald-200">3. Win (Solo):</span> Complete all 9 cells with valid picks.</p>
					<p><span className="font-bold text-emerald-200">4. Win (Versus):</span> First player to form any valid 3‑in‑a‑row line wins. All filled = draw.</p>
					<p><span className="font-bold text-emerald-200">Tip:</span> If a board feels impossible, start a new one—every layout is pre‑validated for at least one solution.</p>
					<Link href="/games/anime-grid" className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-extrabold text-sm tracking-wide text-black bg-gradient-to-br from-emerald-400 via-yellow-400 to-emerald-500 border border-emerald-300/70 shadow hover:brightness-110 transition">PLAY NOW</Link>
					<p className="text-xs text-emerald-200/60 pt-2">Like this? Try <Link href="/games/grid" className="underline hover:text-emerald-100">Memory Cards</Link> or <Link href="/games/connections" className="underline hover:text-emerald-100">Connections</Link></p>
				</div>
			</div>
		</main>
	);
}
