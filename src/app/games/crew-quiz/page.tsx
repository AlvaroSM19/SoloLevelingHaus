'use client'

import { useState, useEffect, useMemo, useRef } from 'react'
import Link from 'next/link'
import { ArrowLeft, RotateCcw, Clock, Trophy, Target } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { getAllCharacters, type AnimeCharacter } from '../../../lib/anime-data'
import { recordCrewQuizSession } from '../../../lib/progress'

interface Question {
  id: string
  question: string
  answers: string[]
  category: string
  aliases?: Record<string, string[]> // Map canonical name -> aliases
}

// Aliases for special questions (alias -> canonical name)
const CHARACTER_ALIASES: Record<string, string> = {
  'jinwoo': 'Sung Jinwoo',
  'haein': 'Cha Hae-In',
  'jinho': 'Yoo Jinho',
  'thomas': 'Thomas Andre',
  'goto': 'Goto Ryuji',
  'gunhee': 'Go Gunhee',
  'baek': 'Baek Yoonho',
  'dongsu': 'Hwang Dongsoo',
  'liu': 'Liu Zhigang',
  'christopher': 'Christopher Reed',
}

interface GameState {
  currentQuestion: Question | null
  userAnswers: string[]
  correctAnswers: string[]
  timeLeft: number
  gameStatus: 'waiting' | 'playing' | 'finished'
  score: number
}

export default function CrewQuizPage() {
  const { t } = useTranslation()
  const allCharacters = useMemo(() => getAllCharacters(), [])
  const [currentInput, setCurrentInput] = useState('')
  const [filteredSuggestions, setFilteredSuggestions] = useState<AnimeCharacter[]>([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [showVictoryAnimation, setShowVictoryAnimation] = useState(false)
  const [timerEnabled, setTimerEnabled] = useState(true) // Timer toggle option
  const [gameState, setGameState] = useState<GameState>({
    currentQuestion: null,
    userAnswers: [],
    correctAnswers: [],
    timeLeft: 0,
    gameStatus: 'waiting', // auto-started on mount
    score: 0
  })
  const recordedRef = useRef(false)

  // Generate questions dynamically based on data
  const questions = useMemo(() => {
    // Dynamic generation
    const questions: Question[] = []
    
  // Group characters by crew
    const crewGroups = new Map<string, string[]>()
    allCharacters.forEach(char => {
      if (char.crew && char.crew.trim() !== '') {
        if (!crewGroups.has(char.crew)) {
          crewGroups.set(char.crew, [])
        }
        crewGroups.get(char.crew)!.push(char.name)
      }
    })

    // Create crew questions (min 3 members)
    crewGroups.forEach((members, crew) => {
      if (members.length >= 3) {
        questions.push({
      id: `crew-${crew}`,
      question: t('games.crewQuiz.membersOf', { name: crew }),
      answers: members,
      category: t('games.crewQuiz.categoryLabels.crew')
        })
      }
    })

    // Group by origin
    const originGroups = new Map<string, string[]>()
    allCharacters.forEach(char => {
      if (char.origin && char.origin.trim() !== '') {
        if (!originGroups.has(char.origin)) {
          originGroups.set(char.origin, [])
        }
        originGroups.get(char.origin)!.push(char.name)
      }
    })

  // Create origin questions (min 4 members)
    originGroups.forEach((members, origin) => {
      if (members.length >= 4) {
        questions.push({
      id: `origin-${origin}`,
      question: t('games.crewQuiz.charactersFrom', { name: origin }),
      answers: members,
      category: t('games.crewQuiz.categoryLabels.origin')
        })
      }
    })

  // Special questions
    const specialQuestions: Question[] = [
      {
        id: 'monarchs',
    question: t('games.crewQuiz.yonko'),
        answers: ['Antares', 'Ashborn', 'Legia', 'Querehsha', 'Baran', 'Tarnak', 'Yogumunt', 'Rakan', 'Sillad'],
    category: t('games.crewQuiz.categoryLabels.special')
      },
      {
        id: 'national-level',
    question: t('games.crewQuiz.marineAdmirals'),
        answers: ['Thomas Andre', 'Liu Zhigang', 'Christopher Reed', 'Jonas', 'Siddharth Bachchan', 'Go Gunhee'],
    category: t('games.crewQuiz.categoryLabels.special')
      },
      {
        id: 'shadow-army-elite',
    question: t('games.crewQuiz.supernovas'),
        answers: [
          'Igris', 'Beru', 'Tank', 'Iron', 'Greed', 'Tusk',
          'Kaisel', 'Bellion', 'Fang', 'Hawk', 'Jima'
        ],
    category: t('games.crewQuiz.categoryLabels.special')
      }
    ]

    questions.push(...specialQuestions)
    return questions
  }, [allCharacters])

  const startGame = () => {
    if (questions.length === 0) return
    
    const randomQuestion = questions[Math.floor(Math.random() * questions.length)]
  const initialTime = Math.max(60, randomQuestion.answers.length * 5) // Minimum 60s, 5s per answer
    
    setGameState({
      currentQuestion: randomQuestion,
      userAnswers: [],
      correctAnswers: [],
      timeLeft: initialTime,
      gameStatus: 'playing',
      score: 0
    })
    setCurrentInput('')
    setShowVictoryAnimation(false)
    setShowSuggestions(false)
    setFilteredSuggestions([])
  }

  // Filter suggestions by input
  useEffect(() => {
    if (currentInput.trim().length >= 2 && gameState.gameStatus === 'playing') {
      const filtered = allCharacters
        .filter(char => 
          char.name.toLowerCase().includes(currentInput.toLowerCase()) &&
          !gameState.correctAnswers.includes(char.name) &&
          !gameState.userAnswers.includes(char.name)
        )
        .slice(0, 8)
      
      setFilteredSuggestions(filtered)
      setShowSuggestions(filtered.length > 0)
    } else {
      setFilteredSuggestions([])
      setShowSuggestions(false)
    }
  }, [currentInput, gameState.correctAnswers, gameState.userAnswers, gameState.gameStatus, allCharacters])

  const submitAnswer = (selectedCharacter?: AnimeCharacter) => {
    if (!gameState.currentQuestion) return
    
    let characterToSubmit: AnimeCharacter | null = null
    let inputName = currentInput.trim()
    
    if (selectedCharacter) {
      characterToSubmit = selectedCharacter
      inputName = selectedCharacter.name
    } else {
      if (inputName === '') return
      
      // Check if input is an alias first
      const canonicalName = CHARACTER_ALIASES[inputName.toLowerCase()]
      if (canonicalName) {
        // Find the character by canonical name
        characterToSubmit = allCharacters.find(char => 
          char.name.toLowerCase() === canonicalName.toLowerCase()
        ) || null
        inputName = canonicalName
      } else {
        // Exact match by name
        characterToSubmit = allCharacters.find(char => 
          char.name.toLowerCase() === inputName.toLowerCase()
        ) || null
      }
    }
    
    if (!characterToSubmit) {
      // Check if input matches any answer directly (for aliases that aren't in allCharacters)
      const question = gameState.currentQuestion
      const inputLower = inputName.toLowerCase()
      
      // Check if the input matches an alias
      const canonicalFromAlias = CHARACTER_ALIASES[inputLower]
      if (canonicalFromAlias && question.answers.includes(canonicalFromAlias)) {
        // Valid alias for this question - check if already answered
        const alreadyAnswered = gameState.correctAnswers.includes(canonicalFromAlias)
        if (!alreadyAnswered) {
          const newCorrectAnswers = [...gameState.correctAnswers, canonicalFromAlias]
          const newScore = Math.round((newCorrectAnswers.length / question.answers.length) * 100)
          
          setGameState(prev => ({
            ...prev,
            correctAnswers: newCorrectAnswers,
            userAnswers: [...prev.userAnswers, canonicalFromAlias],
            score: newScore,
            timeLeft: prev.timeLeft + 5
          }))
          
          if (newCorrectAnswers.length === question.answers.length) {
            setShowVictoryAnimation(true)
            setTimeout(() => {
              setGameState(prev => ({ ...prev, gameStatus: 'finished' }))
              setShowVictoryAnimation(false)
            }, 3000)
          }
          setCurrentInput('')
          setFilteredSuggestions([])
          return
        }
      }
      
      // Respuesta incorrecta: restar 3 segundos
      setGameState(prev => ({
        ...prev,
        userAnswers: [...prev.userAnswers, currentInput.trim()],
        timeLeft: Math.max(0, prev.timeLeft - 3)
      }))
      setCurrentInput('')
      return
    }
    
    const question = gameState.currentQuestion
    
    // Check if character is a valid answer (check both direct name and if it's a canonical from alias)
    const charNameLower = characterToSubmit.name.toLowerCase()
    const canonicalName = CHARACTER_ALIASES[charNameLower] || characterToSubmit.name
    const isCorrect = question.answers.includes(characterToSubmit.name) || question.answers.includes(canonicalName)
    const alreadyAnswered = gameState.correctAnswers.some(answer => 
      answer === characterToSubmit.name || answer === canonicalName ||
      allCharacters.find(char => char.name === answer)?.id === characterToSubmit.id
    )
    
    if (isCorrect && !alreadyAnswered) {
      const newCorrectAnswers = [...gameState.correctAnswers, characterToSubmit.name]
      const newScore = Math.round((newCorrectAnswers.length / question.answers.length) * 100)
      
      setGameState(prev => ({
        ...prev,
        correctAnswers: newCorrectAnswers,
        userAnswers: [...prev.userAnswers, characterToSubmit.name],
        score: newScore,
        timeLeft: prev.timeLeft + 5 // Bonus de 5 segundos por respuesta correcta
      }))
      
  // Check if 100% completed
      if (newCorrectAnswers.length === question.answers.length) {
        setShowVictoryAnimation(true)
        setTimeout(() => {
          setGameState(prev => ({ ...prev, gameStatus: 'finished' }))
          setShowVictoryAnimation(false)
        }, 3000) // Mostrar animación por 3 segundos
      }
    } else {
  // Incorrect or duplicate answer: subtract 3 seconds
      setGameState(prev => ({
        ...prev,
        userAnswers: [...prev.userAnswers, characterToSubmit.name],
        timeLeft: Math.max(0, prev.timeLeft - 3)
      }))
    }
    
    setCurrentInput('')
    setFilteredSuggestions([])
  }

  const resetGame = () => {
    setGameState({
      currentQuestion: null,
      userAnswers: [],
      correctAnswers: [],
      timeLeft: 0,
      gameStatus: 'waiting',
      score: 0
    })
    setCurrentInput('')
    setShowVictoryAnimation(false)
    setShowSuggestions(false)
    setFilteredSuggestions([])
    recordedRef.current = false
  }

  // Give up - ends the game immediately to see remaining answers
  const giveUp = () => {
    if (gameState.gameStatus !== 'playing') return
    setGameState(prev => ({ ...prev, gameStatus: 'finished' }))
  }

  // Timer effect - only countdown if timerEnabled
  useEffect(() => {
    if (gameState.gameStatus === 'playing' && gameState.timeLeft > 0 && timerEnabled) {
      const timer = setTimeout(() => {
        setGameState(prev => ({ ...prev, timeLeft: prev.timeLeft - 1 }))
      }, 1000)
      return () => clearTimeout(timer)
    } else if (gameState.gameStatus === 'playing' && gameState.timeLeft === 0 && timerEnabled) {
      setGameState(prev => ({ ...prev, gameStatus: 'finished' }))
    }
  }, [gameState.timeLeft, gameState.gameStatus, timerEnabled])

  // Record once when a game reaches finished
  useEffect(()=>{
    if(gameState.gameStatus==='finished' && !recordedRef.current){
      recordedRef.current=true;
      try { console.debug('[crew-quiz] recording session',{score:gameState.score,completed:gameState.score===100}); } catch {}
      recordCrewQuizSession(gameState.score, gameState.score===100);
    }
  },[gameState.gameStatus,gameState.score])

  const handleSubmit = () => {
    submitAnswer()
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      // If we have suggestions, choose the first one. Otherwise do nothing.
      if (filteredSuggestions.length > 0) {
        submitAnswer(filteredSuggestions[0])
      }
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const progressPercentage = gameState.currentQuestion 
    ? Math.round((gameState.correctAnswers.length / gameState.currentQuestion.answers.length) * 100)
    : 0

  // Auto-start once questions are ready (remove intermediate waiting screen)
  useEffect(()=>{
    if(gameState.gameStatus==='waiting' && questions.length>0){
      startGame();
    }
  },[questions,gameState.gameStatus]);

  return (
    <div className="min-h-screen text-emerald-100 relative">
      {/* Remove local gradient/SVG background to show global wallpaper; add subtle dark overlay for readability */}
      <div className="fixed inset-0 pointer-events-none bg-gradient-to-b from-black/65 via-black/55 to-black/70 -z-10" />
      <div className="border-b border-emerald-700/40 bg-[#071a0c]/70 backdrop-blur-sm sticky top-0 z-40 shadow shadow-black/40">
        <div className="container mx-auto px-2 sm:px-4 py-2 sm:py-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 sm:gap-4">
              <Link href="/" className="flex items-center gap-1 text-emerald-300/70 hover:text-emerald-100 transition-colors">
                <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="hidden sm:inline">{t('common.home')}</span>
              </Link>
              <h1 className="text-base sm:text-2xl font-extrabold tracking-wide bg-gradient-to-r from-emerald-300 via-green-300 to-emerald-400 bg-clip-text text-transparent drop-shadow">{t('games.crewQuiz.title')}</h1>
            </div>
            <div className="flex items-center gap-1 sm:gap-3 text-xs sm:text-sm">
              {gameState.gameStatus === 'playing' && (
                <>
                  <div className="flex items-center gap-1 sm:gap-3 bg-[#071a0c]/80 px-2 sm:px-4 py-1.5 sm:py-2 rounded-lg border border-emerald-700/40">
                    <Clock className={`w-4 h-4 sm:w-5 sm:h-5 ${timerEnabled ? 'text-emerald-300' : 'text-slate-500'}`} />
                    <span className={`text-lg sm:text-2xl font-bold ${timerEnabled && gameState.timeLeft <= 10 ? 'text-red-400 animate-pulse' : 'text-emerald-100'}`}>
                      {timerEnabled ? formatTime(gameState.timeLeft) : '∞'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 px-2 py-1 rounded bg-black/30">
                    <Target className="w-3 h-3 sm:w-4 sm:h-4 text-emerald-300" />
                    <span className="text-xs sm:text-sm">{gameState.correctAnswers.length}/{gameState.currentQuestion?.answers.length || 0}</span>
                  </div>
                </>
              )}
              <button
                onClick={() => setTimerEnabled(!timerEnabled)}
                className={`hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg font-semibold shadow shadow-black/40 transition text-xs ${timerEnabled ? 'bg-red-600/80 hover:bg-red-600 text-white' : 'bg-slate-700/80 hover:bg-slate-600 text-emerald-100'}`}
                title={timerEnabled ? 'Click to disable timer' : 'Click to enable timer'}
              >
                <Clock className="w-3 h-3" />
                {timerEnabled ? t('games.crewQuiz.timerOn') : t('games.crewQuiz.timerOff')}
              </button>
              <button 
                onClick={startGame} 
                className="flex items-center gap-1 px-2 sm:px-3 py-1.5 rounded-lg bg-gradient-to-br from-emerald-500 via-green-500 to-emerald-600 text-black font-semibold shadow shadow-black/40 hover:brightness-110 transition text-xs sm:text-sm"
              >
                <RotateCcw className="w-3 h-3 sm:w-4 sm:h-4" />
                <span className="hidden xs:inline">New</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-2 sm:px-4 py-3 sm:py-8">
        <div className="max-w-4xl mx-auto space-y-3 sm:space-y-6">
          {/* Victory Animation */}
          {showVictoryAnimation && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
              <div className="text-center space-y-6 animate-bounce">
                <div className="text-8xl animate-pulse">🎉</div>
                <h2 className="text-6xl font-extrabold text-yellow-300 animate-pulse drop-shadow-lg">
                  {t('games.crewQuiz.perfect')}
                </h2>
                <div className="text-2xl text-emerald-300 font-bold">
                  {t('games.crewQuiz.completed100')}
                </div>
                <div className="flex justify-center gap-4 text-4xl">
                  <span className="animate-bounce" style={{ animationDelay: '0ms' }}>🏆</span>
                  <span className="animate-bounce" style={{ animationDelay: '100ms' }}>⭐</span>
                  <span className="animate-bounce" style={{ animationDelay: '200ms' }}>🎊</span>
                  <span className="animate-bounce" style={{ animationDelay: '300ms' }}>⭐</span>
                  <span className="animate-bounce" style={{ animationDelay: '400ms' }}>🏆</span>
                </div>
              </div>
              
              {/* Confetti effect */}
              <div className="absolute inset-0 pointer-events-none">
                {[...Array(50)].map((_, i) => (
                  <div
                    key={i}
                    className="absolute animate-ping"
                    style={{
                      left: `${Math.random() * 100}%`,
                      top: `${Math.random() * 100}%`,
                      animationDelay: `${Math.random() * 2}s`,
                      animationDuration: `${1 + Math.random() * 2}s`
                    }}
                  >
                    <div className={`w-2 h-2 rounded-full ${
                      ['bg-yellow-400', 'bg-emerald-400', 'bg-blue-400', 'bg-red-400', 'bg-purple-400'][Math.floor(Math.random() * 5)]
                    }`}></div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Waiting screen removed – game auto starts */}

          {gameState.gameStatus === 'playing' && gameState.currentQuestion && (
            <div className="space-y-3 sm:space-y-6">
              {/* Question & progress bar */}
              <div className="p-3 sm:p-6 bg-[#06394f]/60 border border-emerald-700/40 rounded-lg shadow shadow-black/40">
                <div className="text-center mb-3 sm:mb-4">
                  <h2 className="text-lg sm:text-2xl font-bold text-emerald-200 mb-1 sm:mb-2">
                    {gameState.currentQuestion.question}
                  </h2>
                  <span className="inline-block px-2 sm:px-3 py-0.5 sm:py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs sm:text-sm">
          {gameState.currentQuestion.category}
                  </span>
                </div>
                
        {/* Progress bar */}
                <div className="mb-3 sm:mb-4">
                  <div className="flex justify-between text-xs sm:text-sm text-emerald-200/80 mb-1 sm:mb-2">
          <span>{t('games.crewQuiz.progress')}</span>
                    <span>{progressPercentage}%</span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2 sm:h-3">
                    <div 
                      className="bg-gradient-to-r from-emerald-500 to-green-500 h-2 sm:h-3 rounded-full transition-all duration-300"
                      style={{ width: `${progressPercentage}%` }}
                    ></div>
                  </div>
                </div>

                {/* Autocomplete input */}
                <div className="flex gap-2 sm:gap-3">
                  <div className="flex-1 relative">
                    <input
                      type="text"
                      value={currentInput}
                      onChange={(e) => setCurrentInput(e.target.value)}
                      onKeyDown={handleKeyDown}
                      onFocus={() => setShowSuggestions(filteredSuggestions.length > 0)}
                      onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                      placeholder={t('games.crewQuiz.typeCharacter')}
                      className="w-full px-2 sm:px-4 py-2 sm:py-3 rounded-lg border border-emerald-700/40 bg-[#071a0c]/60 focus:outline-none focus:ring-2 focus:ring-emerald-400/40 backdrop-blur-sm text-sm sm:text-base"
                    />
                    
                    {/* Suggestions dropdown */}
                    {showSuggestions && filteredSuggestions.length > 0 && (
                      <div className="absolute top-full left-0 right-0 bg-[#071a0c]/90 border border-emerald-700/40 rounded-lg mt-1 max-h-60 overflow-y-auto z-50 backdrop-blur-sm shadow-lg">
                        {filteredSuggestions.map((char) => (
                          <div
                            key={char.id}
                            className="flex items-center gap-3 px-4 py-2 hover:bg-emerald-500/20 cursor-pointer transition-colors"
                            onClick={() => {
                              submitAnswer(char)
                              setShowSuggestions(false)
                            }}
                          >
                            <img 
                              src={char.imageUrl} 
                              alt={char.name}
                              className="w-8 h-8 object-cover rounded-full border border-emerald-500/40"
                              onError={(e) => {
                                (e.currentTarget as HTMLImageElement).src = '/images/characters/placeholder.svg'
                              }}
                            />
                            <div className="text-emerald-100 font-medium text-sm flex-1">{char.name}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <button
                    onClick={handleSubmit}
                    disabled={!currentInput.trim()}
                    className="px-3 sm:px-6 py-2 sm:py-3 rounded-lg bg-gradient-to-br from-emerald-500 via-green-500 to-emerald-600 text-black font-semibold disabled:opacity-40 shadow shadow-black/40 hover:brightness-110 text-xs sm:text-base"
                  >
          {t('games.crewQuiz.submit')}
                  </button>
                  <button
                    onClick={giveUp}
                    className="px-3 sm:px-6 py-2 sm:py-3 rounded-lg bg-gradient-to-br from-red-600 via-red-500 to-red-600 text-white font-semibold shadow shadow-black/40 hover:brightness-110 text-xs sm:text-base"
                  >
          {t('games.crewQuiz.giveUp')}
                  </button>
                </div>
              </div>

        {/* User answers */}
              {gameState.userAnswers.length > 0 && (
                <div className="p-6 bg-[#06394f]/40 border border-emerald-700/40 rounded-lg shadow shadow-black/40">
          <h3 className="text-lg font-semibold text-emerald-200 mb-4">{t('games.crewQuiz.yourAnswers')}</h3>
                  <div className="flex flex-wrap gap-2">
                    {gameState.userAnswers.map((answer, index) => {
                      const isCorrect = gameState.correctAnswers.includes(answer)
                      const matchedChar = allCharacters.find(char => char.name === answer)
                      
                      return (
                        <div
                          key={index}
                          className={`flex items-center gap-2 px-3 py-2 rounded-full text-sm font-medium ${
                            isCorrect
                              ? 'bg-green-500/20 text-green-300 border border-green-500/40'
                              : 'bg-red-500/20 text-red-300 border border-red-500/40'
                          }`}
                        >
                          {matchedChar && (
                            <img 
                              src={matchedChar.imageUrl} 
                              alt={matchedChar.name}
                              className="w-5 h-5 object-cover rounded-full"
                              onError={(e) => {
                                (e.currentTarget as HTMLImageElement).src = '/images/characters/placeholder.svg'
                              }}
                            />
                          )}
                          <span>{answer}</span>
                          {!isCorrect && <span className="text-red-400 text-xs">{t('games.crewQuiz.penaltyTime')}</span>}
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {gameState.gameStatus === 'finished' && gameState.currentQuestion && (
            <div className="space-y-6">
              <div className="p-8 bg-[#06394f]/60 border border-emerald-600/40 rounded-lg text-center shadow shadow-black/40">
                <h2 className="text-3xl font-bold text-emerald-300 mb-4">{t('games.crewQuiz.timesUp')}</h2>
                <div className="text-6xl font-bold text-emerald-300 mb-2">{gameState.score}%</div>
                <p className="text-emerald-200/80 mb-6">
                  {t('games.crewQuiz.youFound', { found: gameState.correctAnswers.length, total: gameState.currentQuestion.answers.length })}
                </p>
                
                {/* Show all correct answers */}
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-emerald-200 mb-4">{t('games.crewQuiz.correctAnswers')}:</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                    {gameState.currentQuestion.answers.map((answer, index) => {
                      const wasFound = gameState.correctAnswers.includes(answer)
                      const character = allCharacters.find(char => char.name === answer)
                      
                      return (
                        <div
                          key={index}
                          className={`flex flex-col items-center p-3 rounded-lg border text-sm font-medium ${
                            wasFound
                              ? 'bg-green-500/20 text-green-300 border-green-500/40'
                              : 'bg-gray-500/20 text-gray-300 border-gray-500/40'
                          }`}
                        >
                          {character && (
                            <img 
                              src={character.imageUrl} 
                              alt={character.name}
                              className="w-12 h-12 object-cover rounded-full mb-2 border border-emerald-500/40"
                              onError={(e) => {
                                (e.currentTarget as HTMLImageElement).src = '/images/characters/placeholder.svg'
                              }}
                            />
                          )}
                          <span className="text-center text-xs leading-tight">{answer}</span>
                        </div>
                      )
                    })}
                  </div>
                </div>

                <div className="flex gap-4 justify-center">
                  <button 
                    onClick={startGame}
                    className="px-6 py-3 rounded-lg bg-gradient-to-br from-emerald-500 via-green-500 to-emerald-600 text-black font-semibold shadow shadow-black/40 hover:brightness-110"
                  >
                    {t('games.crewQuiz.playAgain')}
                  </button>
                  <Link 
                    href="/"
                    className="px-6 py-3 rounded-lg bg-[#071a0c]/70 border border-emerald-700/40 text-emerald-200/90 font-semibold hover:brightness-110"
                  >
                    {t('common.home')}
                  </Link>
                </div>
              </div>
            </div>
          )}

          {/* Instructions removed per request */}
        </div>
      </div>
    </div>
  )
}
