'use client'

import { useState, useEffect, useMemo, useRef } from 'react'
import { ArrowLeft, RotateCcw, Trophy, Target, Brain, CheckCircle, Lightbulb, Eye, EyeOff } from 'lucide-react'
import Link from 'next/link'
import { getSubsetCharacters, type AnimeCharacter } from '../../../lib/anime-data'
import { recordWordleSession } from '../../../lib/progress'
import GameOverScreen from '@/components/GameOverScreen'
import { useRouter } from 'next/navigation'
import { useTranslation } from 'react-i18next'

type LetterState = 'correct' | 'present' | 'absent' | 'empty'
type GameState = 'playing' | 'won' | 'lost'

interface GuessLetter {
  letter: string
  state: LetterState
}

// Word length becomes dynamic per selected character name (sanitized)
const DEFAULT_WORD_LENGTH = 5
const MAX_GUESSES = 6

// Hint thresholds: which attempt unlocks each hint (0-indexed)
const HINT_UNLOCK = [2, 3, 4] // after 3rd, 4th, 5th attempt

export default function WordlePage() {
  const router = useRouter()
  const { t } = useTranslation()
  const [gameState, setGameState] = useState<GameState>('playing')
  const [showGameOverPopup, setShowGameOverPopup] = useState(false)
  const [currentGuess, setCurrentGuess] = useState('')
  const [guesses, setGuesses] = useState<GuessLetter[][]>([])
  const [currentRow, setCurrentRow] = useState(0)
  const [targetCharacter, setTargetCharacter] = useState<AnimeCharacter | null>(null)
  const [targetWord, setTargetWord] = useState('')
  const [wordLength, setWordLength] = useState(DEFAULT_WORD_LENGTH)
  const [usedLetters, setUsedLetters] = useState<Map<string, LetterState>>(new Map())
  const [score, setScore] = useState(() => {
    if (typeof window !== 'undefined') {
      return parseInt(localStorage.getItem('wordle-score') || '0')
    }
    return 0
  })
  const [gamesPlayed, setGamesPlayed] = useState(() => {
    if (typeof window !== 'undefined') {
      return parseInt(localStorage.getItem('wordle-games') || '0')
    }
    return 0
  })
  const recordedRef = useRef(false)
  const gameOverTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Get characters with names consisting only of letters (any length)
  const validCharacters = useMemo(() => {
    return getSubsetCharacters().filter(char => {
      const name = char.name.replace(/\s+/g, '').toLowerCase()
      return name.length > 0 && /^[a-z]+$/.test(name)
    })
  }, [])

  // Build a set of valid words (character names) for validation
  const validWords = useMemo(() => {
    const words = new Set<string>()
    validCharacters.forEach(char => {
      const name = char.name.replace(/\s+/g, '').toLowerCase()
      words.add(name)
    })
    return words
  }, [validCharacters])

  // State for invalid word shake animation
  const [shakeRow, setShakeRow] = useState(false)
  const [invalidMessage, setInvalidMessage] = useState('')

  const initializeGame = () => {
    if (validCharacters.length === 0) return
    
    const randomChar = validCharacters[Math.floor(Math.random() * validCharacters.length)]
  const word = randomChar.name.replace(/\s+/g, '').toLowerCase()
    
    setTargetCharacter(randomChar)
  setTargetWord(word)
  setWordLength(word.length)
    setCurrentGuess('')
    setGuesses([])
    setCurrentRow(0)
    setUsedLetters(new Map())
    setGameState('playing')
  recordedRef.current = false
  }

  const checkGuess = (guess: string): GuessLetter[] => {
    const result: GuessLetter[] = []
    const targetLetters = targetWord.split('')
    const guessLetters = guess.split('') // all lowercase currently
    
    // First pass: mark correct positions
  for (let i = 0; i < wordLength; i++) {
      if (guessLetters[i] === targetLetters[i]) {
        result[i] = { letter: guessLetters[i].toUpperCase(), state: 'correct' }
        targetLetters[i] = '' // Mark as used
      } else {
        result[i] = { letter: guessLetters[i].toUpperCase(), state: 'absent' }
      }
    }
    
    // Second pass: mark present letters
  for (let i = 0; i < wordLength; i++) {
      if (result[i].state === 'absent') {
        const letterIndex = targetLetters.indexOf(guessLetters[i])
        if (letterIndex !== -1) {
          result[i].state = 'present'
          targetLetters[letterIndex] = '' // Mark as used
        }
      }
    }
    
    return result
  }

  const submitGuess = () => {
  if (currentGuess.length !== wordLength || gameState !== 'playing') return
    
    const guessResult = checkGuess(currentGuess.toLowerCase())
    const newGuesses = [...guesses, guessResult]
    setGuesses(newGuesses)
    
    // Update used letters
    const newUsedLetters = new Map(usedLetters)
    guessResult.forEach(({ letter, state }) => {
      const lower = letter.toLowerCase()
      const currentState = newUsedLetters.get(lower)
      if (!currentState || 
          (currentState === 'absent' && (state === 'present' || state === 'correct')) ||
          (currentState === 'present' && state === 'correct')) {
        newUsedLetters.set(lower, state)
      }
    })
    setUsedLetters(newUsedLetters)
    
    // Check win condition
  if (currentGuess.toLowerCase() === targetWord) {
      setGameState('won')
      const newScore = score + (MAX_GUESSES - currentRow)
      const newGamesPlayed = gamesPlayed + 1
      setScore(newScore)
      setGamesPlayed(newGamesPlayed)
      if (typeof window !== 'undefined') {
        localStorage.setItem('wordle-score', newScore.toString())
        localStorage.setItem('wordle-games', newGamesPlayed.toString())
      }
    } else if (currentRow >= MAX_GUESSES - 1) {
      setGameState('lost')
      // Delay the Game Over popup so the player can see the correct character
      setShowGameOverPopup(false)
      if (gameOverTimeoutRef.current) clearTimeout(gameOverTimeoutRef.current)
      gameOverTimeoutRef.current = setTimeout(() => setShowGameOverPopup(true), 1800)
      const newGamesPlayed = gamesPlayed + 1
      setGamesPlayed(newGamesPlayed)
      if (typeof window !== 'undefined') {
        localStorage.setItem('wordle-games', newGamesPlayed.toString())
      }
    }
    
    setCurrentGuess('')
    setCurrentRow(currentRow + 1)
  }

  const handleKeyPress = (key: string) => {
    if (gameState !== 'playing') return
    
    if (key === 'ENTER') {
      submitGuess()
    } else if (key === 'BACKSPACE') {
      setCurrentGuess(prev => prev.slice(0, -1))
    } else if (key.length === 1 && /^[a-zA-Z]$/.test(key) && currentGuess.length < wordLength) {
      setCurrentGuess(prev => prev + key.toUpperCase())
    }
  }

  const resetGame = () => {
    initializeGame()
  recordedRef.current = false
  setShowGameOverPopup(false)
  if (gameOverTimeoutRef.current) {
    clearTimeout(gameOverTimeoutRef.current)
    gameOverTimeoutRef.current = null
  }
  }

  useEffect(() => {
    initializeGame()
  }, [validCharacters])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        handleKeyPress('ENTER')
      } else if (e.key === 'Backspace') {
        handleKeyPress('BACKSPACE')
  } else if (e.key.length === 1 && /^[a-zA-Z]$/.test(e.key)) {
        handleKeyPress(e.key.toUpperCase())
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [currentGuess, gameState, currentRow])

  // Record session once when game ends
  useEffect(()=>{
    if((gameState==='won' || gameState==='lost') && !recordedRef.current){
      recordedRef.current = true
      const won = gameState==='won'
      const attemptNumber = currentRow // currentRow has been incremented after submission
      try { console.debug('[wordle] recording session',{won,attemptNumber,wordLength}) } catch {}
      recordWordleSession(won, attemptNumber, wordLength)
    }
  },[gameState,currentRow,wordLength])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (gameOverTimeoutRef.current) clearTimeout(gameOverTimeoutRef.current)
    }
  }, [])

  const getLetterStateClass = (state: LetterState) => {
    switch (state) {
      case 'correct': return 'bg-green-500 text-white border-green-500'
      case 'present': return 'bg-yellow-500 text-white border-yellow-500'
      case 'absent': return 'bg-gray-500 text-white border-gray-500'
      default: return 'bg-background border-border text-foreground'
    }
  }

  const getDevilFruitType = (character: AnimeCharacter): string => {
    if (!character.devilFruit) return t('games.wordle.noFruit')
    const classType = character.devilFruit.toLowerCase()
    // Monarchs
    if (classType.includes('monarch')) return t('games.wordle.fruitTypes.mythicalZoan')
    // Rulers
    if (classType.includes('ruler')) return t('games.wordle.fruitTypes.logia')
    // Shadow ranks
    if (classType.includes('grand marshal') || classType.includes('shadow marshal')) return t('games.wordle.fruitTypes.zoan')
    if (classType.includes('shadow')) return t('games.wordle.fruitTypes.zoan')
    // National level / S-Rank
    if (classType.includes('national level') || classType.includes('s-rank')) return t('games.wordle.fruitTypes.paramecia')
    // Lower ranks
    return t('games.wordle.fruitTypes.paramecia')
  }

  if (!targetCharacter) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Brain className="w-16 h-16 mx-auto mb-4 text-muted-foreground animate-spin" />
          <p className="text-muted-foreground">{t('common.loadingGame')}</p>
        </div>
      </div>
    )
  }

  return (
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
              <h1 className="text-sm sm:text-2xl font-extrabold tracking-wide bg-gradient-to-r from-emerald-300 via-green-300 to-emerald-400 bg-clip-text text-transparent drop-shadow">{t('games.wordle.title')}</h1>
            </div>
            <div className="flex items-center gap-2 sm:gap-6 text-[10px] sm:text-sm">
              <div className="flex items-center gap-1 sm:gap-2 bg-black/30 px-1.5 sm:px-2 py-1 rounded">
                <Trophy className="w-3 h-3 sm:w-4 sm:h-4 text-yellow-400" />
                <span className="hidden xs:inline">{t('common.score')}:</span>
                <span>{score}</span>
              </div>
              <div className="flex items-center gap-1 sm:gap-2 bg-black/30 px-1.5 sm:px-2 py-1 rounded">
                <Target className="w-3 h-3 sm:w-4 sm:h-4 text-blue-400" />
                <span className="hidden xs:inline">{t('common.games')}:</span>
                <span>{gamesPlayed}</span>
              </div>
              <button
                onClick={initializeGame}
                className="flex items-center gap-1 px-2 sm:px-4 py-1.5 sm:py-2 rounded-lg bg-gradient-to-br from-emerald-500 via-green-500 to-emerald-600 text-black font-semibold shadow shadow-black/40 hover:brightness-110 transition text-[10px] sm:text-base"
              >
                <RotateCcw className="w-3 h-3 sm:w-4 sm:h-4" />
                <span>{t('common.newGame')}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10">

      {/* Game Area */}
      <div className="container mx-auto px-1 sm:px-4 py-3 sm:py-8">
  <div className="max-w-xl mx-auto flex flex-col items-center">

          {/* Hints Panel - ABOVE the grid */}
          {targetCharacter && gameState === 'playing' && (
            <div className="mb-3 sm:mb-6 w-full max-w-md px-1">
              <div className="flex items-center gap-2 mb-2 justify-center">
                <Lightbulb className="w-4 h-4 text-emerald-400" />
                <span className="text-xs sm:text-sm font-bold text-emerald-300 uppercase tracking-wider">{t('games.wordle.hints')}</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {/* Hint 1: Haki */}
                <div className={`relative rounded-lg border-2 px-2 py-2 sm:py-3 text-center transition-all duration-500 ${currentRow > HINT_UNLOCK[0] ? 'border-emerald-400/60 bg-emerald-900/30' : 'border-gray-600/40 bg-gray-800/40'}`}>
                  <div className="text-[10px] sm:text-xs font-semibold text-emerald-400/80 mb-1">{t('games.wordle.hintHaki')}</div>
                  {currentRow > HINT_UNLOCK[0] ? (
                    <div className="text-xs sm:text-sm font-bold text-emerald-100">
                      {targetCharacter.haki
                        ? (targetCharacter.hakiTypes.length > 0 ? targetCharacter.hakiTypes.join(', ') : t('common.yes'))
                        : t('common.no')}
                    </div>
                  ) : (
                    <div className="flex items-center justify-center gap-1 text-gray-500">
                      <EyeOff className="w-3 h-3" />
                      <span className="text-[10px] sm:text-xs">{t('games.wordle.hintUnlocksAt', { number: HINT_UNLOCK[0] + 1 })}</span>
                    </div>
                  )}
                </div>
                {/* Hint 2: Origin */}
                <div className={`relative rounded-lg border-2 px-2 py-2 sm:py-3 text-center transition-all duration-500 ${currentRow > HINT_UNLOCK[1] ? 'border-cyan-400/60 bg-cyan-900/30' : 'border-gray-600/40 bg-gray-800/40'}`}>
                  <div className="text-[10px] sm:text-xs font-semibold text-cyan-400/80 mb-1">{t('games.wordle.hintOrigin')}</div>
                  {currentRow > HINT_UNLOCK[1] ? (
                    <div className="text-xs sm:text-sm font-bold text-cyan-100">
                      {targetCharacter.origin || t('games.wordle.unknown')}
                    </div>
                  ) : (
                    <div className="flex items-center justify-center gap-1 text-gray-500">
                      <EyeOff className="w-3 h-3" />
                      <span className="text-[10px] sm:text-xs">{t('games.wordle.hintUnlocksAt', { number: HINT_UNLOCK[1] + 1 })}</span>
                    </div>
                  )}
                </div>
                {/* Hint 3: Class Type */}
                <div className={`relative rounded-lg border-2 px-2 py-2 sm:py-3 text-center transition-all duration-500 ${currentRow > HINT_UNLOCK[2] ? 'border-purple-400/60 bg-purple-900/30' : 'border-gray-600/40 bg-gray-800/40'}`}>
                  <div className="text-[10px] sm:text-xs font-semibold text-purple-400/80 mb-1">{t('games.wordle.hintFruit')}</div>
                  {currentRow > HINT_UNLOCK[2] ? (
                    <div className="text-xs sm:text-sm font-bold text-purple-100">
                      {getDevilFruitType(targetCharacter)}
                    </div>
                  ) : (
                    <div className="flex items-center justify-center gap-1 text-gray-500">
                      <EyeOff className="w-3 h-3" />
                      <span className="text-[10px] sm:text-xs">{t('games.wordle.hintUnlocksAt', { number: HINT_UNLOCK[2] + 1 })}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Game Grid */}
          <div className="mb-4 sm:mb-8 flex flex-col items-center">
            {/* Invalid word message */}
            {invalidMessage && (
              <div className="mb-2 px-4 py-2 bg-red-500/90 text-white text-sm font-bold rounded-lg animate-pulse">
                {invalidMessage}
              </div>
            )}
      {Array.from({ length: MAX_GUESSES }, (_, rowIndex) => (
              <div key={rowIndex} className={`flex gap-1 sm:gap-3 mb-1 sm:mb-3 ${rowIndex === currentRow && shakeRow ? 'animate-shake' : ''}`}>
        {Array.from({ length: wordLength }, (_, colIndex) => {
                  let letter = ''
                  let state: LetterState = 'empty'
                  
                  if (rowIndex < guesses.length) {
                    // Past guess
                    letter = guesses[rowIndex][colIndex].letter
                    state = guesses[rowIndex][colIndex].state
                  } else if (rowIndex === currentRow && colIndex < currentGuess.length) {
                    // Current guess
                    letter = currentGuess[colIndex]
                  }
                  
                  return (
                    <div
                      key={colIndex}
                      className={`${wordLength <= 6 ? 'w-10 h-10 sm:w-12 sm:h-12 text-base sm:text-lg' : wordLength <= 8 ? 'w-8 h-9 sm:w-12 sm:h-12 text-sm sm:text-lg' : wordLength <= 10 ? 'w-7 h-8 sm:w-10 sm:h-12 text-xs sm:text-base' : 'w-6 h-7 sm:w-8 sm:h-10 text-[10px] sm:text-base'} border-2 flex items-center justify-center font-bold rounded-md sm:rounded-lg transition-all duration-300 uppercase ${getLetterStateClass(state)}`}
                    >
                      {letter}
                    </div>
                  )
                })}
              </div>
            ))}
          </div>

          {/* Virtual Keyboard */}
          <div className="space-y-1 sm:space-y-3 mt-1 sm:mt-2 w-full max-w-md px-1">
            {['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'].map((row, rowIndex) => (
              <div key={rowIndex} className="flex gap-[3px] sm:gap-2 justify-center">
                {rowIndex === 2 && (
                  <button
                    onClick={() => handleKeyPress('ENTER')}
                    className="px-1.5 sm:px-4 py-2 sm:py-3 bg-emerald-600 text-white rounded text-[9px] sm:text-sm font-semibold hover:bg-emerald-500 transition-colors"
                  >
                    ✓
                  </button>
                )}
                {row.split('').map(letter => {
                  const letterState = usedLetters.get(letter.toLowerCase()) || 'empty'
                  return (
                    <button
                      key={letter}
                      onClick={() => handleKeyPress(letter)}
                      className={`w-7 h-10 sm:w-10 sm:h-12 text-xs sm:text-sm font-semibold rounded transition-all duration-300 uppercase ${getLetterStateClass(letterState)}`}
                    >
                      {letter}
                    </button>
                  )
                })}
                {rowIndex === 2 && (
                  <button
                    onClick={() => handleKeyPress('BACKSPACE')}
                    className="px-1.5 sm:px-4 py-2 sm:py-3 bg-rose-600 text-white rounded text-[9px] sm:text-sm font-semibold hover:bg-rose-500 transition-colors"
                  >
                    ⌫
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Poster Overlay */}
          {(gameState === 'won' || gameState === 'lost') && targetCharacter && (
            <div className="fixed inset-0 z-50 flex flex-col items-center justify-center px-3 sm:p-6 overflow-y-auto pt-16 lg:pt-20">
              <div className="absolute inset-0 bg-black/85 backdrop-blur-sm" />
              <div className="relative w-full max-w-xs sm:max-w-sm md:max-w-md lg:max-w-lg mx-auto flex flex-col items-center">
                <div className="relative w-full rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl border-4 border-emerald-400/40 aspect-[3/4] md:aspect-[4/5] lg:max-h-[65vh] bg-black">
                  <img
                    src={gameState==='lost'?'/gameover/gameover.webp':'/congratulations/congratulations.webp'}
                    alt={gameState==='lost'? t('games.wordle.gameOver') : t('games.wordle.congratulations')}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  {/* Character portrait centered (square) */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="flex flex-col items-center gap-2 sm:gap-3">
                      <div className="relative w-24 h-24 sm:w-32 sm:h-32 md:w-36 md:h-36 lg:w-40 lg:h-40 overflow-hidden rounded-xl border-4 border-emerald-300/70 shadow-2xl shadow-black/70 bg-black/60 backdrop-blur">
                        <img
                          src={targetCharacter.imageUrl}
                          alt={targetCharacter.name}
                          className="w-full h-full object-cover"
                          onError={(e)=>{ (e.currentTarget as HTMLImageElement).src='/placeholder-character.jpg'; }}
                        />
                      </div>
                      <div className="px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg bg-black/65 border border-emerald-300/30 text-xs sm:text-sm md:text-base font-bold tracking-wide uppercase text-emerald-100 shadow-lg">
                        {targetCharacter.name}
                      </div>
                    </div>
                  </div>
                  {/* Bottom gradient */}
                  <div className="absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
                </div>
                <div className="mt-3 sm:mt-4 flex flex-col gap-2 w-full">
                  <button
                    onClick={resetGame}
                    className={`w-full px-5 py-3 sm:px-7 sm:py-4 rounded-xl font-bold text-base sm:text-lg shadow-lg transition bg-gradient-to-br ${gameState==='lost' ? 'from-rose-500 via-rose-600 to-red-600 text-white shadow-rose-900/40' : 'from-emerald-400 via-emerald-500 to-emerald-600 text-white shadow-emerald-900/40'} hover:brightness-110`}
                  >
                    {gameState==='lost' ? t('common.retry') : t('common.newGame')}
                  </button>
                  <Link
                    href="/"
                    className="w-full px-5 py-3 sm:px-7 sm:py-4 rounded-xl font-bold text-base sm:text-lg shadow-lg transition bg-gradient-to-br from-emerald-400 via-yellow-400 to-emerald-500 text-black shadow-emerald-900/30 hover:brightness-110 text-center"
                  >
                    {t('common.menu')}
                  </Link>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
      </div>
    </div>
  )
}
