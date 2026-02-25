'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useTranslation } from 'react-i18next'

interface GameDef {
  id: string
  title: string
  description: string
  difficulty: 'Easy' | 'Medium' | 'Hard'
  players: string
  time: string
  status: 'available'
  href: string
  color: string
  glow: string
  token: string
}

type HomeContentProps = {
  games: GameDef[]
  imageCardVersions: Record<string, string>
  imageExtensions: Record<string, string>
}

const GAME_KEY_BY_ID: Record<string, string> = {
  tapone: 'tapone',
  'higher-lower': 'higherLower',
  'crew-quiz': 'crewQuiz',
  connections: 'connections',
  grid: 'memoryCards',
  'anime-grid': 'ticTacToe',
  wordle: 'wordle',
  SoloLevelingdle: 'sololevelingdle',
  impostor: 'impostor',
  'emoji-riddle': 'emojiRiddle',
  'pixel-royale': 'pixelRoyale',
}

export default function HomeContent({ games, imageCardVersions, imageExtensions }: HomeContentProps) {
  const { t } = useTranslation()

  return (
    <main className="min-h-screen relative text-emerald-100 selection:bg-emerald-400/20" role="main">
      {/* Dark overlay for custom wallpaper readability */}
      <div className="fixed inset-0 pointer-events-none bg-gradient-to-b from-black/60 via-black/50 to-black/70 z-[1]" />
      {/* Solo Leveling Gate Background (hidden when custom wallpaper active) */}
      <div className="fixed inset-0 z-0 homepage-flag-bg">
        {/* Gate portal base */}
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url('/images/sl-gate-bg.svg')" }}
        />
        {/* Deep sea to parchment vertical gradient for Solo Leveling vibe */}
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(2,20,32,0.92),rgba(6,54,86,0.85)_40%,rgba(165,118,40,0.15)_78%,rgba(242,216,167,0.08))]" />
        {/* Subtle map lines & vignette */}
        <div className="absolute inset-0 sl-map-overlay mix-blend-soft-light" />
        <div className="absolute inset-0 bg-gradient-radial from-transparent via-transparent to-black/40" />
      </div>

      {/* Content with relative positioning & decorative rope divider at top (no text) */}
      <div className="relative z-10">
        {/* Games Section */}
        <section className="py-16 relative" aria-labelledby="games-heading">
          {/* Subtle layered compass & wave ornaments (purely decorative) */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute -top-10 -left-10 w-72 h-72 opacity-[0.04] rotate-12 bg-[radial-gradient(circle_at_center,rgba(255,216,128,0.6),transparent_60%)] rounded-full" />
            <div className="absolute bottom-0 right-0 w-[38rem] h-[38rem] opacity-[0.05] -rotate-6 bg-[conic-gradient(from_45deg,rgba(255,196,90,0.4),transparent_55%)]" />
          </div>
          <div className="container mx-auto px-4">
            <h1 id="games-heading" className="sr-only">{t('home.srTitle')}</h1>
            <div className="home-games-grid grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5 lg:gap-7 max-w-7xl mx-auto mb-16">
              {games.map(game => {
                const isAvailable = game.status === 'available'
                const hasImage = Boolean(imageCardVersions[game.id])
                const gameKey = GAME_KEY_BY_ID[game.id] || game.id
                const translatedTitle = t(`home.gameCards.${gameKey}.title`)
                const translatedDesc = t(`home.gameCards.${gameKey}.description`)

                return (
                  <div
                    key={game.id}
                    style={{ ['--glow' as any]: game.glow }}
                    className={
                      hasImage
                        ? `home-game-card group relative overflow-hidden transition-all duration-500 hover:scale-[1.02] ${isAvailable ? '' : 'opacity-60 grayscale-[8%]'}`
                        : `home-game-card group relative sl-card sl-card--hover overflow-hidden transition-all duration-500 ${isAvailable ? '' : 'opacity-60 grayscale-[8%]'}`
                    }
                  >
                    {/* Subtle flag watermark - only for non-image cards */}
                    {!hasImage && (
                      <div className="pointer-events-none absolute inset-0 opacity-[0.05] group-hover:opacity-10 transition-opacity duration-500 bg-[url('/images/sl-gate-bg.svg')] bg-center bg-contain bg-no-repeat mix-blend-multiply" />
                    )}
                    {hasImage ? (
                      <Link
                        href={game.href}
                        aria-label={`Play ${translatedTitle}`}
                        className="relative z-10 block focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60 rounded-xl overflow-hidden group/card"
                      >
                        {/* Card container with subtle border and shadow */}
                        <div className="relative rounded-xl overflow-hidden bg-gradient-to-b from-slate-900/90 to-slate-950 shadow-[0_4px_20px_rgba(0,0,0,0.3),0_0_0_1px_rgba(255,255,255,0.05)] group-hover/card:shadow-[0_8px_30px_rgba(0,0,0,0.4),0_0_0_1px_rgba(255,255,255,0.1)] transition-all duration-300">
                          {/* Image container */}
                          <div className="relative w-full aspect-[4/3] overflow-hidden">
                            <Image
                              src={`/images/games/${imageExtensions[game.id]}?v=${imageCardVersions[game.id]}`}
                              alt={`${translatedTitle} — card image`}
                              fill
                              className="object-cover select-none transition-transform duration-500 group-hover/card:scale-105"
                              priority={game.id === 'tapone'}
                            />
                            {/* Subtle gradient overlay at bottom for text readability */}
                            <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/60 via-black/20 to-transparent pointer-events-none" />
                          </div>
                          {/* Title bar - modern dark design */}
                          <div className="game-title-bar relative w-full bg-gradient-to-r from-slate-800 via-slate-700 to-slate-800 py-2 sm:py-2.5 px-2 sm:px-4 border-t border-slate-600/40">
                            <h3
                              className="text-center text-emerald-100 font-bold text-[0.65rem] sm:text-base md:text-lg tracking-wider uppercase"
                              style={{ textShadow: '0 2px 4px rgba(0,0,0,0.6)' }}
                            >
                              {game.id === 'anime-grid'
                                ? t('home.gameCards.ticTacToe.titleShort')
                                : game.id === 'grid'
                                  ? t('home.gameCards.memoryCards.title')
                                  : translatedTitle}
                            </h3>
                          </div>
                        </div>
                      </Link>
                    ) : (
                      <>
                        <h3 className="sl-heading text-[1.45rem] md:text-[1.55rem] leading-none mb-3 tracking-wide drop-shadow-[0_0_4px_rgba(0,0,0,0.25)] group-hover:tracking-wider transition-all duration-500">
                          {translatedTitle}
                        </h3>
                        <p className="text-sm leading-relaxed font-medium text-[#5c3b17] mb-6 group-hover:text-[#3b2816] transition-colors duration-400">
                          {translatedDesc}
                        </p>
                        <div className="mt-auto relative z-10">
                          <Link
                            href={game.href}
                            className="relative w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg font-extrabold text-sm tracking-wide text-emerald-100 bg-gradient-to-br from-slate-800 via-slate-700 to-slate-800 hover:from-slate-700 hover:via-slate-600 hover:to-slate-700 border border-slate-600/50 hover:border-emerald-500/50 shadow-[0_4px_12px_-2px_rgba(0,0,0,0.7),0_0_0_1px_rgba(148,163,184,0.3)] hover:shadow-[0_6px_20px_-2px_rgba(0,0,0,0.8),0_0_0_1px_rgba(251,191,36,0.5)] transition-all duration-400 overflow-hidden"
                            aria-label={`Play ${translatedTitle}`}
                          >
                            <span className="absolute inset-0 opacity-0 group-hover:opacity-20 transition-opacity bg-[radial-gradient(circle_at_35%_30%,rgba(251,191,36,0.4),transparent_65%)]" />
                            <span className="font-black">{t('common.play')}</span>
                          </Link>
                        </div>
                      </>
                    )}
                    {!isAvailable && (
                      <div className="absolute top-3 right-3 z-20">
                        <span className="sl-stamp" data-tone="red">{t('common.soon')}</span>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
            {/* Badges and trophy below games */}
            <div className="flex items-center gap-2 justify-center mt-8">
              <span role="img" aria-label="trophy" className="text-emerald-400">🏆</span>
              <span className="text-emerald-200/80">{t('common.endlessFun')}</span>
            </div>
          </div>
        </section>

        {/* Wiki Section – cleaner, centered, and more subdued */}
        <section className="py-20 bg-[#0b1117]/70 relative overflow-hidden before:absolute before:inset-0 before:bg-[radial-gradient(circle_at_60%_30%,rgba(148,163,184,0.08),transparent_70%)] before:pointer-events-none" aria-labelledby="wiki-heading">
          <div className="container mx-auto px-4">
            <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
              {/* Copy */}
              <div className="relative text-center">
                <h2 id="wiki-heading" className="text-3xl md:text-4xl font-extrabold mb-4 tracking-tight text-slate-100">
                  {t('home.wikiTitle')}
                </h2>
                <p className="text-slate-300 leading-relaxed text-base md:text-lg mb-6 max-w-2xl mx-auto">
                  {t('home.wikiDescription')}
                </p>
                <ul className="space-y-2 text-sm text-slate-400 mb-8 max-w-2xl mx-auto">
                  <li>• {t('home.wikiFeature1')}</li>
                  <li>• {t('home.wikiFeature2')}</li>
                  <li>• {t('home.wikiFeature3')}</li>
                </ul>
                <Link href="/characters" className="inline-flex items-center justify-center px-8 py-3 rounded-lg font-semibold text-slate-900 bg-emerald-300 hover:bg-emerald-200 border border-emerald-400/40 shadow transition">
                  <span role="img" aria-label="users" className="mr-2">👥</span>
                  {t('home.enterWiki')}
                </Link>
              </div>
              {/* Preview */}
              <div className="relative">
                <div className="bg-[#0f1720]/70 border border-slate-700/50 rounded-2xl p-8 backdrop-blur-sm shadow-2xl shadow-black/40 relative overflow-hidden">
                  {/* Feature chips – toned down */}
                  <div className="wiki-preview-grid grid grid-cols-3 gap-3 sm:gap-4 mb-6 text-center">
                    <div className="h-16 sm:h-24 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-slate-200 text-[0.625rem] sm:text-xs font-semibold tracking-wide">{t('home.wikiChipCrews')}</div>
                    <div className="h-16 sm:h-24 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-slate-200 text-[0.625rem] sm:text-xs font-semibold tracking-wide">{t('home.wikiChipHaki')}</div>
                    <div className="h-16 sm:h-24 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-slate-200 text-[0.625rem] sm:text-xs font-semibold tracking-wide">{t('home.wikiChipFruits')}</div>
                    <div className="h-16 sm:h-24 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-slate-200 text-[0.625rem] sm:text-xs font-semibold tracking-wide">{t('home.wikiChipOrigin')}</div>
                    <div className="h-16 sm:h-24 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-slate-200 text-[0.625rem] sm:text-xs font-semibold tracking-wide">{t('home.wikiChipBounties')}</div>
                    <div className="h-16 sm:h-24 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-slate-200 text-[0.625rem] sm:text-xs font-semibold tracking-wide">{t('home.wikiChipAttributes')}</div>
                  </div>
                  {/* Removed bounty sample pill */}
                  <p className="text-slate-300 text-sm leading-relaxed text-center mb-4">
                    {t('home.wikiPreviewText')}
                  </p>
                  <div className="flex flex-wrap gap-2 justify-center text-xs">
                    <div className="px-3 py-1.5 rounded-md bg-white/5 border border-white/10 text-slate-300">{t('home.wikiSearchChip')}</div>
                    <div className="px-3 py-1.5 rounded-md bg-white/5 border border-white/10 text-slate-300">{t('home.wikiCrewsChip')}</div>
                    <div className="px-3 py-1.5 rounded-md bg-white/5 border border-white/10 text-slate-300">{t('home.wikiBountiesChip')}</div>
                  </div>
                  <div className="pointer-events-none absolute inset-0 opacity-[0.035] bg-[url('/images/sl-gate-bg.svg')] bg-center bg-contain bg-no-repeat" />
                </div>
              </div>
            </div>
          </div>
        </section>
        {/* Page content ends; footer is provided globally in layout.tsx */}
      </div>
    </main>
  )
}
