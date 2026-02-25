'use client'

import { useState, useEffect, useMemo, useRef } from 'react'
import { ArrowLeft, RotateCcw, Timer, Trophy, Target } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { getAllCharacters, type AnimeCharacter } from '../../../lib/anime-data'
import { recordImpostorSession } from '../../../lib/progress'
import { useTranslation } from 'react-i18next'

interface GameRound {
  characters: AnimeCharacter[]
  category: string
  impostorIndex: number
  isCompleted: boolean
  isCorrect?: boolean
}

const CATEGORIES = [
  { name: 'High Power Characters (1B+)', filter: (c: AnimeCharacter) => (c.bounty || 0) >= 1000000000, minCount: 10 },
  { name: 'Ability Users', filter: (c: AnimeCharacter) => c.haki, minCount: 15 },
  { name: 'Class Holders', filter: (c: AnimeCharacter) => !!c.devilFruit, minCount: 15 },
  { name: 'Ahjin Guild', filter: (c: AnimeCharacter) => c.crew === 'Ahjin Guild', minCount: 3 },
  { name: 'Korean Hunters Association', filter: (c: AnimeCharacter) => c.crew === 'Korean Hunters Association', minCount: 5 },
  { name: 'South Korea Natives', filter: (c: AnimeCharacter) => c.origin === 'South Korea', minCount: 8 },
  { name: 'Shadow Army', filter: (c: AnimeCharacter) => c.crew === 'Shadow Army', minCount: 8 },
  { name: 'Monarch Forces', filter: (c: AnimeCharacter) => c.crew === 'Monarchs', minCount: 5 }
]

export default function ImpostorGamePage() {
  const { t } = useTranslation()
  const router = useRouter()
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [time, setTime] = useState(15)
  const [timerEnabled, setTimerEnabled] = useState(true) // Timer toggle option
  const [gameState, setGameState] = useState<'playing' | 'game-over' | 'feedback'>('playing')
  const [currentRound, setCurrentRound] = useState<GameRound | null>(null)
  const [bestScore, setBestScore] = useState(0)
  const [lastAnswerCorrect, setLastAnswerCorrect] = useState<boolean | null>(null)
  // Poster export ref
  const posterRef = useRef<HTMLDivElement | null>(null)
  const exportingRef = useRef(false)

  // Prevent double recording of the same finished session
  const recordedRef = useRef(false)

  const allCharacters = useMemo(() => getAllCharacters(), [])

  // Load best score from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('impostorGameBestScore')
    if (saved) {
      setBestScore(parseInt(saved))
    }
  }, [])

  // Timer countdown - only runs if timerEnabled is true
  useEffect(() => {
    let timer: ReturnType<typeof setInterval>
    if (gameState === 'playing' && time > 0 && timerEnabled) {
      timer = setInterval(() => {
        setTime(prev => {
          if (prev <= 1) {
            // Time's up - game over
            endGame()
            return 15
          }
          return prev - 1
        })
      }, 1000)
    }
    return () => clearInterval(timer)
  }, [gameState, time, timerEnabled])

  const generateRound = (): GameRound => {
    // Pick a random category that has enough characters
    const validCategories = CATEGORIES.filter(cat => 
      allCharacters.filter(cat.filter).length >= cat.minCount
    )
    const category = validCategories[Math.floor(Math.random() * validCategories.length)]
    
    // Get characters that match the category
    const matchingChars = allCharacters.filter(category.filter)
    // Get characters that don't match
    const nonMatchingChars = allCharacters.filter(c => !category.filter(c))
    
    // Pick 4 matching characters
    const shuffledMatching = [...matchingChars].sort(() => Math.random() - 0.5)
    const selectedMatching = shuffledMatching.slice(0, 4)
    
    // Pick 1 impostor (non-matching)
    const shuffledNonMatching = [...nonMatchingChars].sort(() => Math.random() - 0.5)
    const impostor = shuffledNonMatching[0]
    
    // Combine and shuffle
    const allSelected = [...selectedMatching, impostor]
    const shuffled = allSelected.sort(() => Math.random() - 0.5)
    const impostorIndex = shuffled.indexOf(impostor)
    
    return {
      characters: shuffled,
      category: category.name,
      impostorIndex,
      isCompleted: false
    }
  }

  const startNewGame = () => {
    setScore(0)
    setStreak(0)
    setTime(15)
    setGameState('playing')
    setLastAnswerCorrect(null)
    setCurrentRound(generateRound())
  recordedRef.current = false
  }

  const handleCharacterClick = (index: number) => {
    if (!currentRound || gameState !== 'playing') return
    
    const isCorrect = index === currentRound.impostorIndex
    setLastAnswerCorrect(isCorrect)
    
    if (isCorrect) {
      // Correct answer - continue with next round
      const points = Math.max(1, Math.floor(time / 3)) // Bonus for speed
      setScore(prev => prev + points)
      setStreak(prev => prev + 1)
      setGameState('feedback')
      
      // Show feedback briefly then continue
      setTimeout(() => {
        setCurrentRound(generateRound())
        setTime(15)
        setGameState('playing')
        setLastAnswerCorrect(null)
      }, 1500)
    } else {
      // Wrong answer - game over
      setGameState('feedback')
      setTimeout(() => {
        endGame()
      }, 2000)
    }
  }

  const endGame = () => {
    setGameState('game-over')
    // Record session stats exactly once
    if(!recordedRef.current){
      try {
        console.debug('[impostor] recording session', { streak, score })
      } catch {}
      recordImpostorSession(streak, score)
      recordedRef.current = true
    }
    if (score > bestScore) {
      setBestScore(score)
      localStorage.setItem('impostorGameBestScore', score.toString())
    }
  }

  // Export removed for now (matching Higher Lower simple poster)

  useEffect(() => {
    if (!currentRound) {
      setCurrentRound(generateRound())
    }
  }, [])

  const formatTime = (seconds: number): string => {
    return `0:${seconds.toString().padStart(2, '0')}`
  }

  return (
    <div className="min-h-screen text-emerald-100 relative">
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
              <h1 className="text-lg sm:text-2xl font-extrabold tracking-wide bg-gradient-to-r from-emerald-300 via-green-300 to-emerald-400 bg-clip-text text-transparent drop-shadow">{t('games.impostor.title')}</h1>
            </div>
            <div className="flex gap-1 sm:gap-2">
              <button
                onClick={() => setTimerEnabled(!timerEnabled)}
                className={`flex items-center gap-1 px-2 sm:px-4 py-1.5 sm:py-2 rounded-lg font-semibold shadow shadow-black/40 transition text-xs sm:text-sm ${timerEnabled ? 'bg-red-600/80 hover:bg-red-600 text-white' : 'bg-slate-700/80 hover:bg-slate-600 text-emerald-100'}`}
                title={timerEnabled ? 'Click to disable timer' : 'Click to enable timer'}
              >
                <Timer className="w-3 h-3 sm:w-4 sm:h-4" />
                <span className="hidden xs:inline">{timerEnabled ? t('games.impostor.timerOn') : t('games.impostor.timerOff')}</span> {timerEnabled ? t('games.impostor.timerOn') : t('games.impostor.timerOff')}
              </button>
              <button
                onClick={startNewGame}
                className="flex items-center gap-1 px-2 sm:px-4 py-1.5 sm:py-2 rounded-lg bg-gradient-to-br from-emerald-500 via-green-500 to-emerald-600 text-black font-semibold shadow shadow-black/40 hover:brightness-110 transition text-xs sm:text-sm"
              >
                <RotateCcw className="w-3 h-3 sm:w-4 sm:h-4" />
                {t('common.newGame')}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Game Stats (gap below removed) */}
      <div className="container mx-auto px-2 sm:px-4 py-2 sm:py-4">
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-3 gap-2 sm:gap-4 mb-0">
            <div className="bg-[#06394f]/70 border border-emerald-700/40 backdrop-blur-sm rounded-lg p-2 sm:p-4 shadow shadow-black/40 text-center">
              <Trophy className="w-4 h-4 sm:w-6 sm:h-6 text-yellow-500 mx-auto mb-1 sm:mb-2" />
              <p className="text-[10px] sm:text-xs uppercase tracking-wide text-emerald-200/60">{t('games.impostor.score')}</p>
              <p className="text-lg sm:text-2xl font-bold">{score}</p>
            </div>
            <div className="bg-[#06394f]/70 border border-emerald-700/40 backdrop-blur-sm rounded-lg p-2 sm:p-4 shadow shadow-black/40 text-center">
              <Target className="w-4 h-4 sm:w-6 sm:h-6 text-blue-500 mx-auto mb-1 sm:mb-2" />
              <p className="text-[10px] sm:text-xs uppercase tracking-wide text-emerald-200/60">{t('games.impostor.streak')}</p>
              <p className="text-lg sm:text-2xl font-bold">{streak}</p>
            </div>
            <div className="bg-[#06394f]/70 border border-emerald-700/40 backdrop-blur-sm rounded-lg p-2 sm:p-4 shadow shadow-black/40 text-center">
              <Timer className={`w-4 h-4 sm:w-6 sm:h-6 mx-auto mb-1 sm:mb-2 ${timerEnabled ? 'text-red-500' : 'text-slate-500'}`} />
              <p className="text-[10px] sm:text-xs uppercase tracking-wide text-emerald-200/60">{t('games.impostor.time')}</p>
              <p className="text-lg sm:text-2xl font-bold">{timerEnabled ? formatTime(time) : '∞'}</p>
            </div>
          </div>
        </div>
      </div>
      <div className="container mx-auto px-2 sm:px-4 pt-2 sm:pt-4 pb-4 sm:pb-8">
        <div className="max-w-4xl mx-auto">
          {gameState === 'game-over' ? (
            <div className="fixed inset-0 z-50 flex flex-col items-center justify-start px-3 sm:p-6 overflow-y-auto py-4">
              <div className="fixed inset-0 bg-black/90 backdrop-blur-sm -z-10" />
              <div className="w-full max-w-md sm:max-w-lg md:max-w-2xl lg:max-w-4xl flex flex-col items-center">
                <div
                  ref={posterRef}
                  className="relative w-full mx-auto overflow-hidden rounded-2xl sm:rounded-[26px] text-black shadow-[0_0_100px_-12px_rgba(255,200,80,0.45)]"
                  style={{
                    backgroundImage: "url(/assets/impostor/background.webp)",
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    backgroundRepeat: 'no-repeat',
                    aspectRatio: '3 / 4',
                    maxHeight: '60vh'
                  }}
                >
                  {/* parchment overlays */}
                  <div className="absolute inset-0 pointer-events-none">
                    <div className="absolute inset-0 opacity-[0.28] mix-blend-multiply" style={{
                      backgroundImage: 'radial-gradient(1200px_600px at 50% 0%, rgba(120,63,4,0.22), transparent 60%), radial-gradient(800px_400px at 0% 100%, rgba(120,63,4,0.2), transparent 60%), radial-gradient(800px_400px at 100% 100%, rgba(120,63,4,0.2), transparent 60%)'
                    }} />
                    <div className="absolute inset-0 opacity-[0.5]" style={{
                      backgroundImage: 'linear-gradient(transparent 98%, rgba(0,0,0,0.06) 100%)',
                      backgroundSize: '100% 10px'
                    }} />
                    <div className="absolute inset-0 ring-1 ring-emerald-900/20 rounded-[14px]" />
                  </div>
                  <div className="relative px-4 sm:px-10 py-8 sm:py-10 flex flex-col items-center justify-between h-full text-center">
                    <div className="text-center">
                      <div className="text-2xl sm:text-4xl md:text-5xl font-black tracking-[0.2em] sm:tracking-[0.35em] text-white drop-shadow uppercase">{t('games.impostor.finalResult')}</div>
                      <div className="mt-1 text-[10px] sm:text-xs md:text-sm font-extrabold tracking-[0.3em] sm:tracking-[0.45em] text-white drop-shadow uppercase">{t('games.impostor.title')}</div>
                    </div>
                    <div className="flex-1 flex flex-col items-center justify-center py-8">
                      <div className="text-sm sm:text-base font-black tracking-[0.4em] text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)]">{t('games.impostor.score').toUpperCase()}</div>
                      <div className="text-6xl sm:text-7xl md:text-8xl font-black text-green-300 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">{score}</div>
                    </div>
                    <div className="text-[10px] sm:text-[11px] md:text-sm font-extrabold tracking-[0.4em] text-amber-900/80 select-none">SOLOLEVELINGHAUS.COM</div>
                  </div>
                </div>
                {/* Buttons always visible below poster */}
                <div className="mt-4 flex flex-col gap-2 sm:gap-3 w-full px-3 sm:px-0">
                  <button onClick={startNewGame} className="px-5 py-3 sm:py-4 rounded-xl font-bold text-base sm:text-lg bg-gradient-to-br from-red-600 via-rose-600 to-red-700 text-white shadow-lg shadow-red-900/30 hover:brightness-110 transition w-full">{t('common.playAgain')}</button>
                  <button onClick={() => router.push('/')} className="px-5 py-3 sm:py-4 rounded-xl font-bold text-base sm:text-lg bg-gradient-to-br from-emerald-600 via-emerald-500 to-emerald-600 text-black shadow-lg shadow-emerald-900/30 hover:brightness-110 transition w-full">{t('common.goHome')}</button>
                </div>
              </div>
            </div>
          ) : gameState === 'feedback' ? (
            <div className="text-center bg-[#06394f]/70 border border-emerald-700/40 rounded-xl p-8 shadow shadow-black/40">
              {lastAnswerCorrect ? (
                <>
                  <h2 className="text-3xl font-bold mb-4 text-green-400">{t('games.impostor.correct')}</h2>
                  <p className="text-emerald-200/70">{t('games.impostor.plusPoints', { points: Math.max(1, Math.floor(time / 3)) })}</p>
                </>
              ) : (
                <>
                  <h2 className="text-3xl font-bold mb-4 text-red-400">{t('games.impostor.wrong')}</h2>
                  <p className="text-emerald-200/70">{t('gameOver.title')}</p>
                </>
              )}
            </div>
          ) : currentRound ? (
            <>
              <div className="text-center mb-2 sm:mb-6">
                <div className="bg-[#06394f]/70 border border-emerald-700/40 rounded-xl p-2 sm:p-6 shadow shadow-black/40">
                  <h2 className="text-xs sm:text-xl font-bold text-emerald-300 mb-0.5 sm:mb-2">{t('games.impostor.findImpostorAmong')}</h2>
                  <p className="text-sm sm:text-2xl font-extrabold text-yellow-300 tracking-wide drop-shadow">{currentRound.category}</p>
                </div>
              </div>
              <div className="grid grid-cols-5 gap-2 sm:gap-4 max-w-4xl mx-auto flex-1">
                {currentRound.characters.map((character, index) => (
                  <div key={`${character.id}-${index}`} onClick={() => handleCharacterClick(index)} className="group cursor-pointer transition-all duration-300 hover:scale-105 flex flex-col">
                    <div className="bg-[#074860]/80 border-2 border-emerald-700/40 rounded-lg sm:rounded-xl overflow-hidden shadow shadow-black/40 group-hover:border-emerald-500/60 group-hover:shadow-lg group-hover:shadow-emerald-500/20 transition-all flex-1 flex flex-col">
                      <div className="aspect-[3/4] relative flex-1">
                        <img src={character.imageUrl} alt={character.name} className="w-full h-full object-cover" onError={(e)=>{(e.currentTarget as HTMLImageElement).src='/placeholder-character.jpg'}} />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                      </div>
                      <div className="p-1 sm:p-3 text-center">
                        <h3 className="text-emerald-100 font-semibold text-[9px] sm:text-sm drop-shadow truncate">{character.name}</h3>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : null}
        </div>
      </div>
    </div>
  )
}
