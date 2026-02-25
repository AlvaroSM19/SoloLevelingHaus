'use client'

import { useState, useEffect, useMemo, useRef, useCallback } from 'react'
import { ArrowLeft, TrendingUp, TrendingDown, RotateCcw, Trophy, Target, Zap } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { getAllCharacters, formatBounty, type AnimeCharacter } from '../../../lib/anime-data'
import { recordHigherLowerSession, syncProgressNowAsync } from '@/lib/progress'
import { useTranslation } from 'react-i18next'

type GameState = 'playing' | 'game-over' | 'victory'
type Choice = 'higher' | 'lower'

// Rank system based on score (Solo Leveling progression)
const RANKS = [
  { key: 'eRankPorter', minScore: 0, icon: '📦', color: 'text-gray-400', bgColor: 'from-gray-800 to-gray-700' },
  { key: 'dRankHunter', minScore: 1, icon: '🗡️', color: 'text-emerald-400', bgColor: 'from-emerald-800 to-emerald-700' },
  { key: 'cRankHunter', minScore: 3, icon: '🎯', color: 'text-green-400', bgColor: 'from-green-800 to-green-700' },
  { key: 'bRankHunter', minScore: 5, icon: '⚔️', color: 'text-blue-400', bgColor: 'from-blue-800 to-blue-700' },
  { key: 'aRankHunter', minScore: 8, icon: '🎖️', color: 'text-indigo-400', bgColor: 'from-indigo-800 to-indigo-700' },
  { key: 'guildMember', minScore: 12, icon: '🏛️', color: 'text-yellow-400', bgColor: 'from-green-800 to-green-700' },
  { key: 'guildMaster', minScore: 17, icon: '👑', color: 'text-orange-400', bgColor: 'from-orange-800 to-orange-700' },
  { key: 'sRankHunter', minScore: 23, icon: '⭐', color: 'text-red-400', bgColor: 'from-red-800 to-red-700' },
  { key: 'nationalLevelHunter', minScore: 30, icon: '🌟', color: 'text-purple-400', bgColor: 'from-purple-800 to-purple-700' },
  { key: 'rulerVessel', minScore: 38, icon: '🔥', color: 'text-rose-400', bgColor: 'from-rose-800 to-rose-700' },
  { key: 'shadowCommander', minScore: 47, icon: '�', color: 'text-violet-400', bgColor: 'from-violet-800 to-violet-700' },
  { key: 'monarchGeneral', minScore: 57, icon: '💀', color: 'text-cyan-400', bgColor: 'from-cyan-800 to-cyan-700' },
  { key: 'monarch', minScore: 68, icon: '⚡', color: 'text-emerald-400', bgColor: 'from-emerald-800 to-emerald-700' },
  { key: 'rulerOfLight', minScore: 80, icon: '✨', color: 'text-emerald-300', bgColor: 'from-emerald-700 to-green-600' },
  { key: 'shadowMonarch', minScore: 93, icon: '👑', color: 'text-gold-200', bgColor: 'from-green-600 to-emerald-500' },
]

const getCurrentRank = (score: number) => {
  for (let i = RANKS.length - 1; i >= 0; i--) {
    if (score >= RANKS[i].minScore) {
      return RANKS[i]
    }
  }
  return RANKS[0]
}

const getNextRank = (score: number) => {
  const currentRankIndex = RANKS.findIndex(rank => rank.minScore > score)
  return currentRankIndex !== -1 ? RANKS[currentRankIndex] : null
}

// Map current rank to 1..15 image index
const getRankImageIndex = (score: number) => {
  const idx = RANKS.findIndex((r, i) => {
    const next = RANKS[i + 1]
    return score >= r.minScore && (!next || score < next.minScore)
  })
  return idx >= 0 ? idx + 1 : 1
}

export default function HigherLowerPage() {
  const router = useRouter()
  const { t } = useTranslation()
  const [gameState, setGameState] = useState<GameState>('playing')
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [maxStreak, setMaxStreak] = useState(0)
  const [currentCharacter, setCurrentCharacter] = useState<AnimeCharacter | null>(null)
  const [nextCharacter, setNextCharacter] = useState<AnimeCharacter | null>(null)
  const [usedCharacters, setUsedCharacters] = useState<Set<string>>(new Set())
  // Transition simplification: remove explicit result overlay; just brief fade when advancing or ending.
  const [advancing, setAdvancing] = useState(false)
  const [revealNext, setRevealNext] = useState(false)
  const [revealFail, setRevealFail] = useState(false)
  // UI simplification: remove rank-up popup and right rank table; keep only left progress panel

  // Filter characters with bounties for the game
  const charactersWithBounties = useMemo(() => {
    return getAllCharacters().filter(char => 
      char.bounty !== null && char.bounty > 0
    )
  }, [])

  const getRandomUnusedCharacter = (excludeCharacter?: AnimeCharacter | null): AnimeCharacter | null => {
    let availableCharacters = charactersWithBounties.filter(
      char => !usedCharacters.has(char.id)
    )
    
    // If we have a character to compare against, exclude same character and same bounty
    if (excludeCharacter) {
      availableCharacters = availableCharacters.filter(
        char => char.id !== excludeCharacter.id && char.bounty !== excludeCharacter.bounty
      )
    }
    
    if (availableCharacters.length === 0) {
      // Reset used characters if we've used them all, but still exclude same bounty
      setUsedCharacters(new Set())
      let resetPool = charactersWithBounties
      if (excludeCharacter) {
        resetPool = resetPool.filter(
          char => char.id !== excludeCharacter.id && char.bounty !== excludeCharacter.bounty
        )
      }
      if (resetPool.length === 0) return null
      return resetPool[Math.floor(Math.random() * resetPool.length)]
    }
    
    return availableCharacters[Math.floor(Math.random() * availableCharacters.length)]
  }

  const initializeGame = () => {
    const firstChar = getRandomUnusedCharacter()
    const secondChar = getRandomUnusedCharacter(firstChar) // Pass firstChar to avoid same bounty
    
    if (firstChar && secondChar) {
      setCurrentCharacter(firstChar)
      setNextCharacter(secondChar)
      setUsedCharacters(new Set([firstChar.id, secondChar.id]))
    }
  }

  const makeChoice = (choice: Choice) => {
    if (!currentCharacter || !nextCharacter || advancing || gameState !== 'playing') return

    const currentBounty = currentCharacter.bounty || 0
    const nextBounty = nextCharacter.bounty || 0
    
    let correct = false
    if (choice === 'higher' && nextBounty > currentBounty) correct = true
    if (choice === 'lower' && nextBounty < currentBounty) correct = true
    // Note: Equal bounties should not happen anymore due to filtering, but keep as fallback
    if (nextBounty === currentBounty) correct = true
    if (correct) {
      setAdvancing(true)
      setRevealNext(true)
      setRevealFail(false)
      const newScore = score + 1
      const newStreak = streak + 1
      setScore(newScore)
      setStreak(newStreak)
      setMaxStreak(Math.max(maxStreak, newStreak))
      setTimeout(() => {
        setCurrentCharacter(nextCharacter)
        const newChar = getRandomUnusedCharacter(nextCharacter) // Pass current to avoid same bounty
        if (newChar) {
          setNextCharacter(newChar)
          setUsedCharacters(prev => {
            const newSet = new Set(prev)
            newSet.add(newChar.id)
            return newSet
          })
        }
        setAdvancing(false)
        setRevealNext(false)
        setRevealFail(false)
      }, 350)
    } else {
      // Show losing bounty in red briefly before poster.
      setStreak(0)
      setRevealNext(true)
      setRevealFail(true)
      setAdvancing(true)
      setTimeout(() => {
        setGameState('game-over');
        setAdvancing(false);
        setRevealNext(false);
        setRevealFail(false);
      }, 650)
    }
  }

  // Track best score achieved in this session for saving on exit
  const sessionBestRef = useRef(0)
  // Record session tracking ref
  const recordedRef = useRef(false)

  const resetGame = () => {
    setGameState('playing')
    setScore(0)
    setStreak(0)
    setUsedCharacters(new Set())
    setAdvancing(false)
    recordedRef.current = false // Allow recording for new game
    sessionBestRef.current = 0 // Reset session best
    initializeGame()
  }

  // Navigate home after ensuring progress is synced
  const [isNavigating, setIsNavigating] = useState(false)
  const handleGoHome = useCallback(async () => {
    setIsNavigating(true)
    try {
      // Wait for server sync to complete before navigating
      await syncProgressNowAsync()
    } catch (e) {
      console.debug('[HigherLower] sync failed on go home', e)
    }
    router.push('/')
  }, [router])

  useEffect(() => {
    initializeGame()
  }, [])

  useEffect(() => {
    // Update session best whenever score changes
    sessionBestRef.current = Math.max(sessionBestRef.current, score)
  }, [score])

  // Record session once when game over
  useEffect(() => {
    if (gameState === 'game-over' && !recordedRef.current) {
      try {
        recordHigherLowerSession(sessionBestRef.current)
        // debug log
        console.debug('[HigherLower] session recorded', { bestScore: sessionBestRef.current })
      } catch (e) { /* ignore */ }
      recordedRef.current = true
    }
  }, [gameState])

  // Save progress when user exits the page (beforeunload, navigation, back button)
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (sessionBestRef.current > 0 && !recordedRef.current) {
        recordHigherLowerSession(sessionBestRef.current)
        console.debug('[HigherLower] session recorded on exit', { bestScore: sessionBestRef.current })
      }
    }

    window.addEventListener('beforeunload', handleBeforeUnload)
    
    // Cleanup function - called when component unmounts (navigation away)
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload)
      // Save on unmount if not already recorded
      if (sessionBestRef.current > 0 && !recordedRef.current) {
        recordHigherLowerSession(sessionBestRef.current)
        console.debug('[HigherLower] session recorded on unmount', { bestScore: sessionBestRef.current })
      }
    }
  }, [])

  if (gameState === 'game-over') {
    const finalRank = getCurrentRank(score)
    return (
      <div className="min-h-screen text-emerald-100 relative">
        {/* Dark backdrop like Tap One */}
        <div className="fixed inset-0 bg-black/90 backdrop-blur-sm z-40" />
        {/* Poster popup (Tap One style) */}
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center px-3 sm:p-6 overflow-y-auto pt-16 lg:pt-20">
          {/* Close not needed; show actions below */}
          <div className="w-full max-w-md md:max-w-2xl lg:max-w-3xl">
            {/* Mobile: vertical 3:4, Desktop: horizontal 16:9 but smaller */}
            <div
              className="relative w-full mx-auto overflow-hidden rounded-2xl sm:rounded-[26px] text-black shadow-[0_0_100px_-12px_rgba(255,200,80,0.45)] aspect-[3/4] md:aspect-[16/9] lg:max-h-[60vh]"
              style={{
                backgroundImage: 'url(/assets/higher-lower/poster/background.webp)',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat',
              }}
            >
              {/* parchment textures */}
              <div className="absolute inset-0 pointer-events-none">
                <div className="absolute inset-0 opacity-[0.28] mix-blend-multiply" style={{
                  backgroundImage:
                    'radial-gradient(1200px_600px at 50% 0%, rgba(120,63,4,0.22), transparent 60%), radial-gradient(800px_400px at 0% 100%, rgba(120,63,4,0.2), transparent 60%), radial-gradient(800px_400px at 100% 100%, rgba(120,63,4,0.2), transparent 60%)'
                }} />
                <div className="absolute inset-0 opacity-[0.5]" style={{
                  backgroundImage: 'linear-gradient(transparent 98%, rgba(0,0,0,0.06) 100%)',
                  backgroundSize: '100% 10px'
                }} />
                <div className="absolute inset-0 ring-1 ring-emerald-900/20 rounded-[14px]" />
              </div>

              {/* content - Mobile: vertical stack, Desktop: horizontal layout */}
              <div className="relative px-4 sm:px-8 lg:px-12 py-4 sm:py-6 lg:py-4 flex flex-col md:flex-row h-full justify-between md:items-center md:gap-6 lg:gap-10">
                {/* Left section (mobile: top) - Title */}
                <div className="text-center md:text-left md:flex-shrink-0">
                  <div className="text-xl sm:text-2xl md:text-3xl lg:text-3xl font-black tracking-[0.15em] sm:tracking-[0.25em] text-white drop-shadow uppercase">{t('games.higherLower.finalRank')}</div>
                  <div className="mt-1 text-[9px] sm:text-[10px] lg:text-xs font-extrabold tracking-[0.25em] sm:tracking-[0.35em] text-white drop-shadow uppercase">{t('games.higherLower.title')}</div>
                </div>

                {/* Center section - Rank image and name */}
                <div className="flex flex-col items-center gap-1 md:gap-2 flex-1 justify-center py-2 md:py-0">
                  <div className="select-none leading-none">
                    <img
                      src={`/assets/higher-lower/ranks/op-rank${getRankImageIndex(score)}.webp`}
                      alt={t(`games.higherLower.ranks.${finalRank.key}`)}
                      className="w-20 h-20 sm:w-24 sm:h-24 md:w-20 md:h-20 lg:w-24 lg:h-24 object-cover drop-shadow rounded-xl border-4 border-emerald-900/60 bg-emerald-50/40"
                      onError={(e: any) => { (e.currentTarget as HTMLImageElement).style.display = 'none' }}
                    />
                  </div>
                  <div className="text-base sm:text-lg md:text-xl lg:text-xl font-black text-white text-center drop-shadow">
                    {t(`games.higherLower.ranks.${finalRank.key}`)}
                  </div>
                  <div className="text-[9px] sm:text-[10px] md:text-xs text-white/95 italic text-center max-w-xs drop-shadow px-2 hidden sm:block">
                    {t(`games.higherLower.rankDescriptions.${finalRank.key}`)}
                  </div>
                </div>

                {/* Right section (mobile: bottom) - Score */}
                <div className="text-center md:text-right md:flex-shrink-0">
                  <div className="text-[10px] sm:text-xs md:text-sm font-black tracking-[0.3em] text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)]">{t('common.score').toUpperCase()}</div>
                  <div className="text-3xl sm:text-4xl md:text-5xl lg:text-5xl font-black text-green-300 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">{score}</div>
                  <div className="mt-1 text-[8px] sm:text-[9px] md:text-[10px] font-extrabold tracking-[0.3em] text-amber-900/80 select-none">SOLOLEVELINGHAUS.COM</div>
                </div>
              </div>
            </div>
          </div>

          {/* actions - Desktop: row, Mobile: column */}
          <div className="mt-4 sm:mt-6 mb-6 sm:mb-10 flex flex-col md:flex-row gap-2 sm:gap-3 w-full max-w-md md:max-w-3xl lg:max-w-4xl px-3 sm:px-0">
            <button onClick={resetGame} className="px-5 py-4 md:py-3 rounded-xl font-bold text-lg md:text-base bg-gradient-to-br from-red-600 via-rose-600 to-red-700 text-white shadow-lg shadow-red-900/30 hover:brightness-110 transition w-full md:w-auto md:flex-1">{t('common.playAgain')}</button>
            <button onClick={handleGoHome} disabled={isNavigating} className="px-5 py-4 md:py-3 rounded-xl font-bold text-lg md:text-base bg-gradient-to-br from-emerald-600 via-emerald-500 to-emerald-600 text-black shadow-lg shadow-emerald-900/30 hover:brightness-110 transition w-full md:w-auto md:flex-1 disabled:opacity-50">
              {isNavigating ? t('common.saving') : t('common.goHome')}
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <>
      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        @keyframes glow {
          0%, 100% { box-shadow: 0 0 5px rgba(251, 191, 36, 0.5); }
          50% { box-shadow: 0 0 20px rgba(251, 191, 36, 0.8); }
        }
        
        @keyframes sparkle {
          0%, 100% { transform: scale(1) rotate(0deg); opacity: 1; }
          50% { transform: scale(1.2) rotate(180deg); opacity: 0.8; }
        }
        
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
        
        .animate-glow {
          animation: glow 2s infinite;
        }
        
        .animate-sparkle {
          animation: sparkle 1s infinite;
        }
        
        .scrollbar-thin {
          scrollbar-width: thin;
        }
        
        .scrollbar-thumb-amber-600\/50::-webkit-scrollbar-thumb {
          background: rgba(217, 119, 6, 0.5);
          border-radius: 10px;
        }
        
        .scrollbar-track-transparent::-webkit-scrollbar-track {
          background: transparent;
        }
        
        ::-webkit-scrollbar {
          width: 6px;
        }
      `}</style>
      
      <div className="min-h-screen text-emerald-100 relative">
      {/* Remove local gradient/SVG background to show global wallpaper; add subtle dark overlay for readability */}
      <div className="fixed inset-0 pointer-events-none bg-gradient-to-b from-black/65 via-black/55 to-black/70 -z-10" />
      {/* Header */}
      <div className="border-b border-emerald-700/40 bg-[#071a0c]/70 backdrop-blur-sm sticky top-0 z-40 shadow-lg shadow-black/40">
        <div className="container mx-auto px-2 sm:px-4 py-2 sm:py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 sm:gap-4">
              <Link 
                href="/"
                className="flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors"
              >
                <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="hidden sm:inline">{t('common.home')}</span>
              </Link>
              <h1 className="text-sm sm:text-2xl font-extrabold tracking-wide bg-gradient-to-r from-emerald-300 via-green-300 to-emerald-400 bg-clip-text text-transparent drop-shadow">{t('games.higherLower.title')}</h1>
            </div>
            <div className="flex items-center gap-2 sm:gap-6 text-[10px] sm:text-sm">
              <div className="flex items-center gap-1 bg-black/30 px-1.5 sm:px-2 py-1 rounded">
                <Trophy className="w-3 h-3 sm:w-4 sm:h-4 text-yellow-400" />
                <span className="hidden xs:inline">{t('common.score')}:</span>
                <span>{score}</span>
              </div>
              <div className="flex items-center gap-1 bg-black/30 px-1.5 sm:px-2 py-1 rounded">
                <Zap className="w-3 h-3 sm:w-4 sm:h-4 text-orange-400" />
                <span className="hidden xs:inline">{t('games.higherLower.streak')}:</span>
                <span>{streak}</span>
              </div>
              <div className="hidden sm:flex items-center gap-1 bg-black/30 px-2 py-1 rounded">
                <Target className="w-4 h-4 text-blue-400" />
                <span>{t('games.higherLower.best')}: {maxStreak}</span>
              </div>
              <button
                onClick={initializeGame}
                className="flex items-center gap-1 px-2 sm:px-4 py-1.5 sm:py-2 rounded-lg bg-gradient-to-br from-emerald-500 via-green-500 to-emerald-600 text-black font-semibold shadow shadow-black/40 hover:brightness-110 transition text-[10px] sm:text-sm"
              >
                <RotateCcw className="w-3 h-3 sm:w-4 sm:h-4" />
                <span>{t('common.newGame')}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Content with relative positioning */}
      <div className="relative z-10">

      {/* Game Area - Mobile optimized layout */}
      <div className="container mx-auto px-2 sm:px-4 py-4 sm:py-10">
        <div className="max-w-7xl mx-auto hl-mobile-layout">
          {/* Main Game Area */}
          <div>
            <div className="flex flex-col gap-6 sm:gap-10 h-full">
              {/* Cards row - más espacio entre ellas */}
              <div className="flex flex-row md:flex-row items-stretch justify-center gap-3 sm:gap-8 flex-1">
                {/* Current Character Card */}
                <div className={`hl-mobile-card bg-[#101b24]/70 border border-emerald-700/40 rounded-xl backdrop-blur-sm p-2 sm:p-4 w-full md:w-[18rem] lg:w-[20rem] xl:w-[22rem] flex flex-col shadow-md shadow-black/50 transition-opacity duration-300 ${advancing ? 'opacity-60' : 'opacity-100'}`}>
                  <div className="aspect-[3/4] w-full rounded-lg overflow-hidden bg-black/40 border border-emerald-700/30 flex items-center justify-center flex-1">
                    {currentCharacter && (
                      <img
                        src={currentCharacter.imageUrl}
                        alt={currentCharacter.name}
                        className="w-full h-full object-contain"
                        onError={(e) => { e.currentTarget.src = '/placeholder-character.jpg' }}
                      />
                    )}
                  </div>
                  <div className="mt-2 sm:mt-4 text-center space-y-0.5 sm:space-y-1">
                    <h3 className="text-sm sm:text-xl md:text-2xl font-extrabold text-emerald-300 tracking-wide truncate">{currentCharacter?.name}</h3>
                    {currentCharacter?.crew && (
                      <p className="text-[10px] sm:text-sm uppercase tracking-wider text-emerald-500/70 truncate">{currentCharacter.crew}</p>
                    )}
                    <div className="pt-1 sm:pt-2">
                      <div className="text-base sm:text-3xl md:text-4xl font-extrabold text-emerald-400 drop-shadow">
                        {currentCharacter && formatBounty(currentCharacter.bounty)}
                      </div>
                      <p className="text-[9px] sm:text-[11px] mt-0.5 sm:mt-1 text-emerald-200/60 tracking-wide">{t('games.higherLower.currentBounty')}</p>
                    </div>
                  </div>
                </div>

                {/* Middle Choice Panel */}
                <div className="hidden md:flex flex-col justify-center items-center gap-4 sm:gap-8 px-2 md:px-2 w-full md:w-auto">
                  <div className="text-center max-w-md hidden sm:block">
                    <p className="text-base md:text-lg text-emerald-200/80 leading-relaxed">
                      {t('games.higherLower.questionPrompt')}
                    </p>
                  </div>
                  <div className="hl-mobile-buttons flex flex-row gap-3 w-full md:w-[22rem]">
                    <button
                      onClick={() => makeChoice('higher')}
                      disabled={advancing}
                      className="flex-1 flex items-center justify-center gap-2 sm:gap-3 px-4 sm:px-8 py-4 sm:py-5 text-base sm:text-xl bg-gradient-to-br from-emerald-500 via-green-500 to-emerald-600 text-black font-extrabold rounded-xl shadow-inner shadow-emerald-900/40 hover:brightness-110 active:scale-[0.98] transition disabled:opacity-50"
                    >
                      <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6" /> {t('games.higherLower.higher')}
                    </button>
                    <button
                      onClick={() => makeChoice('lower')}
                      disabled={advancing}
                      className="flex-1 flex items-center justify-center gap-2 sm:gap-3 px-4 sm:px-8 py-4 sm:py-5 text-base sm:text-xl bg-gradient-to-br from-rose-600 via-red-600 to-rose-700 text-white font-extrabold rounded-xl shadow-inner shadow-rose-900/40 hover:brightness-110 active:scale-[0.98] transition disabled:opacity-50"
                    >
                      <TrendingDown className="w-5 h-5 sm:w-6 sm:h-6" /> {t('games.higherLower.lower')}
                    </button>
                  </div>
                </div>

                {/* Next Character Card */}
                <div className={`hl-mobile-card bg-[#101b24]/70 border border-emerald-700/40 rounded-xl backdrop-blur-sm p-2 sm:p-4 w-full md:w-[18rem] lg:w-[20rem] xl:w-[22rem] flex flex-col shadow-md shadow-black/50 transition-opacity duration-300 ${advancing && !revealNext ? 'opacity-0' : 'opacity-100'}`}>
                  <div className="aspect-[3/4] w-full rounded-lg overflow-hidden bg-black/40 border border-emerald-700/30 flex items-center justify-center flex-1">
                    {nextCharacter && (
                      <img
                        src={nextCharacter.imageUrl}
                        alt={nextCharacter.name}
                        className="w-full h-full object-contain"
                        onError={(e) => { e.currentTarget.src = '/placeholder-character.jpg' }}
                      />
                    )}
                  </div>
                  <div className="mt-2 sm:mt-4 text-center space-y-0.5 sm:space-y-1">
                    <h3 className="text-sm sm:text-xl md:text-2xl font-extrabold tracking-wide text-emerald-300 truncate">{nextCharacter?.name}</h3>
                    {nextCharacter?.crew && (
                      <p className="text-[10px] sm:text-sm uppercase tracking-wider text-emerald-500/70 truncate">{nextCharacter.crew}</p>
                    )}
                    <div className="pt-1 sm:pt-2 min-h-[48px] sm:min-h-[72px] flex flex-col items-center justify-start">
                      {revealNext ? (
                        <div className={`text-base sm:text-3xl md:text-4xl font-extrabold drop-shadow ${revealFail ? 'text-rose-400' : 'text-emerald-400'}`}>
                          {nextCharacter && formatBounty(nextCharacter.bounty)}
                        </div>
                      ) : (
                        <div className="text-2xl sm:text-4xl font-extrabold text-emerald-300/30 tracking-widest">{t('games.higherLower.hiddenBounty')}</div>
                      )}
                      <p className="text-[9px] sm:text-[11px] mt-0.5 sm:mt-1 text-emerald-200/60 tracking-wide">{t('games.higherLower.nextBounty')}</p>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Mobile buttons - uno encima del otro para más tamaño */}
              <div className="md:hidden flex flex-col gap-2 w-full max-w-[320px] mx-auto mt-auto pb-2">
                <button
                  onClick={() => makeChoice('higher')}
                  disabled={advancing}
                  className="w-full flex items-center justify-center gap-3 px-6 py-5 text-lg bg-gradient-to-br from-emerald-500 via-green-500 to-emerald-600 text-black font-extrabold rounded-xl shadow-lg shadow-emerald-900/40 hover:brightness-110 active:scale-[0.98] transition disabled:opacity-50"
                >
                  <TrendingUp className="w-6 h-6" /> {t('games.higherLower.higher').toUpperCase()}
                </button>
                <button
                  onClick={() => makeChoice('lower')}
                  disabled={advancing}
                  className="w-full flex items-center justify-center gap-3 px-6 py-5 text-lg bg-gradient-to-br from-rose-600 via-red-600 to-rose-700 text-white font-extrabold rounded-xl shadow-lg shadow-rose-900/40 hover:brightness-110 active:scale-[0.98] transition disabled:opacity-50"
                >
                  <TrendingDown className="w-6 h-6" /> {t('games.higherLower.lower').toUpperCase()}
                </button>
              </div>

              {/* Instructions removed; see /games/higher-lower/about */}
            </div>
          </div>
          {/* Right panel removed per new design */}
        </div>
      </div>
      </div>
    </div>
    </>
  )
}
