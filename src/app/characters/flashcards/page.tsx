'use client'

import { useState, useMemo, useEffect, useCallback } from 'react'
import { ArrowLeft, RotateCcw, Eye, EyeOff, ChevronLeft, ChevronRight, Shuffle, Filter, CheckCircle, X } from 'lucide-react'
import Link from 'next/link'
import type { AnimeCharacter } from '../../../lib/anime-data'

type QuizCategory = 'all' | 'haki' | 'origin' | 'crew' | 'bounty' | 'devilFruit'

interface FlashcardState {
  showAnswer: boolean
  currentIndex: number
  score: number
  totalAttempts: number
  shuffledCharacters: AnimeCharacter[]
}

export default function FlashcardsPage() {
  const [characters, setCharacters] = useState<AnimeCharacter[] | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [category, setCategory] = useState<QuizCategory>('all')
  const [state, setState] = useState<FlashcardState>({
    showAnswer: false,
    currentIndex: 0,
    score: 0,
    totalAttempts: 0,
    shuffledCharacters: []
  })

  // Lazy-load characters
  useEffect(() => {
    let cancelled = false
    ;(async () => {
      setIsLoading(true)
      const mod = await import('../../../lib/anime-data')
      if (cancelled) return
      const all = mod.getAllCharacters()
      setCharacters(all)
      setIsLoading(false)
    })()
    return () => { cancelled = true }
  }, [])

  // Filter and shuffle characters when category changes
  useEffect(() => {
    if (!characters) return
    
    let filtered = [...characters]
    
    // Filter based on category to ensure meaningful data
    switch (category) {
      case 'haki':
        filtered = characters.filter(c => c.hakiTypes && c.hakiTypes.length > 0)
        break
      case 'origin':
        filtered = characters.filter(c => c.origin && c.origin !== 'Unknown')
        break
      case 'crew':
        filtered = characters.filter(c => c.crew && c.crew !== 'Unknown')
        break
      case 'bounty':
        filtered = characters.filter(c => c.bounty !== null && c.bounty > 0)
        break
      case 'devilFruit':
        filtered = characters.filter(c => c.devilFruit !== null)
        break
      default:
        filtered = characters
    }
    
    // Shuffle
    const shuffled = [...filtered].sort(() => Math.random() - 0.5)
    
    setState(prev => ({
      ...prev,
      shuffledCharacters: shuffled,
      currentIndex: 0,
      showAnswer: false
    }))
  }, [characters, category])

  const currentCharacter = state.shuffledCharacters[state.currentIndex]

  const toggleAnswer = () => {
    setState(prev => ({ ...prev, showAnswer: !prev.showAnswer }))
  }

  const markCorrect = () => {
    setState(prev => ({
      ...prev,
      score: prev.score + 1,
      totalAttempts: prev.totalAttempts + 1,
      showAnswer: false,
      currentIndex: (prev.currentIndex + 1) % prev.shuffledCharacters.length
    }))
  }

  const markIncorrect = () => {
    setState(prev => ({
      ...prev,
      totalAttempts: prev.totalAttempts + 1,
      showAnswer: false,
      currentIndex: (prev.currentIndex + 1) % prev.shuffledCharacters.length
    }))
  }

  const nextCard = () => {
    setState(prev => ({
      ...prev,
      showAnswer: false,
      currentIndex: (prev.currentIndex + 1) % prev.shuffledCharacters.length
    }))
  }

  const prevCard = () => {
    setState(prev => ({
      ...prev,
      showAnswer: false,
      currentIndex: prev.currentIndex === 0 
        ? prev.shuffledCharacters.length - 1 
        : prev.currentIndex - 1
    }))
  }

  const shuffle = useCallback(() => {
    if (!characters) return
    setState(prev => ({
      ...prev,
      shuffledCharacters: [...prev.shuffledCharacters].sort(() => Math.random() - 0.5),
      currentIndex: 0,
      showAnswer: false
    }))
  }, [characters])

  const resetScore = () => {
    setState(prev => ({
      ...prev,
      score: 0,
      totalAttempts: 0
    }))
  }

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault()
        toggleAnswer()
      } else if (e.key === 'ArrowRight') {
        nextCard()
      } else if (e.key === 'ArrowLeft') {
        prevCard()
      } else if (e.key === '1' && state.showAnswer) {
        markIncorrect()
      } else if (e.key === '2' && state.showAnswer) {
        markCorrect()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [state.showAnswer])

  const getQuestionText = () => {
    switch (category) {
      case 'haki': return "What ability types does this character have?"
      case 'origin': return "Where is this character from?"
      case 'crew': return "What guild does this character belong to?"
      case 'bounty': return "What is this character's power level?"
      case 'devilFruit': return "What class/rank does this character have?"
      default: return "What do you know about this character?"
    }
  }

  const getAnswerText = () => {
    if (!currentCharacter) return ''
    switch (category) {
      case 'haki':
        return currentCharacter.hakiTypes?.length > 0 
          ? currentCharacter.hakiTypes.join(', ')
          : 'No Abilities'
      case 'origin':
        return currentCharacter.origin || 'Unknown'
      case 'crew':
        return currentCharacter.crew || 'No guild'
      case 'bounty':
        if (currentCharacter.bounty === null) return 'No rating'
        return `⚔${currentCharacter.bounty.toLocaleString()}`
      case 'devilFruit':
        return currentCharacter.devilFruit || 'No Class'
      default:
        // Show all info
        const info: string[] = []
        if (currentCharacter.crew) info.push(`Guild: ${currentCharacter.crew}`)
        if (currentCharacter.origin) info.push(`Origin: ${currentCharacter.origin}`)
        if (currentCharacter.bounty) info.push(`Power: ⚔${currentCharacter.bounty.toLocaleString()}`)
        if (currentCharacter.devilFruit) info.push(`Class: ${currentCharacter.devilFruit}`)
        if (currentCharacter.hakiTypes?.length) info.push(`Abilities: ${currentCharacter.hakiTypes.join(', ')}`)
        return info.join('\n') || 'No additional info'
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 border-4 border-emerald-400 border-t-transparent rounded-full animate-spin" />
          <p className="text-emerald-200/70">Loading flashcards...</p>
        </div>
      </div>
    )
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
                href="/characters"
                className="flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors"
              >
                <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="hidden sm:inline">Wiki</span>
              </Link>
              <h1 className="text-lg sm:text-2xl font-extrabold tracking-wide bg-gradient-to-r from-emerald-300 via-green-300 to-emerald-400 bg-clip-text text-transparent drop-shadow">
                FLASHCARDS
              </h1>
            </div>
            <div className="flex items-center gap-2">
              <div className="text-sm bg-black/30 px-3 py-1 rounded">
                {state.score}/{state.totalAttempts}
              </div>
              <button
                onClick={resetScore}
                className="p-2 rounded-lg bg-rose-600/80 hover:bg-rose-600 text-white transition"
                title="Reset score"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6 max-w-2xl">
        {/* Category Filter */}
        <div className="mb-6 flex flex-wrap gap-2 justify-center">
          {[
            { value: 'all', label: 'All Info' },
            { value: 'haki', label: 'Abilities' },
            { value: 'origin', label: 'Origin' },
            { value: 'crew', label: 'Guild' },
            { value: 'bounty', label: 'Power' },
            { value: 'devilFruit', label: 'Class' }
          ].map(cat => (
            <button
              key={cat.value}
              onClick={() => setCategory(cat.value as QuizCategory)}
              className={`px-4 py-2 rounded-lg font-semibold text-sm transition ${
                category === cat.value
                  ? 'bg-emerald-500 text-black'
                  : 'bg-slate-700/60 text-emerald-100 hover:bg-slate-600/60'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Progress indicator */}
        <div className="mb-4 text-center text-emerald-200/70 text-sm">
          Card {state.currentIndex + 1} of {state.shuffledCharacters.length}
        </div>

        {/* Flashcard */}
        {currentCharacter && (
          <div className="relative">
            <div 
              className="bg-gradient-to-br from-slate-800/90 via-slate-900/90 to-slate-800/90 rounded-2xl border-2 border-emerald-600/40 shadow-2xl shadow-black/50 overflow-hidden cursor-pointer transition-all duration-300 hover:border-emerald-500/60"
              onClick={toggleAnswer}
            >
              {/* Character Image */}
              <div className="relative h-64 sm:h-80 bg-black/40">
                <img
                  src={currentCharacter.imageUrl}
                  alt={currentCharacter.name}
                  className="w-full h-full object-contain"
                  onError={(e) => { (e.currentTarget as HTMLImageElement).src = '/placeholder-character.jpg' }}
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-4">
                  <h2 className="text-2xl sm:text-3xl font-bold text-emerald-100 drop-shadow-lg">
                    {currentCharacter.name}
                  </h2>
                </div>
              </div>

              {/* Question */}
              <div className="p-4 sm:p-6 text-center">
                <p className="text-emerald-300 font-semibold mb-4">
                  {getQuestionText()}
                </p>

                {/* Answer (hidden/shown) */}
                <div className={`transition-all duration-300 ${state.showAnswer ? 'opacity-100' : 'opacity-0 h-0 overflow-hidden'}`}>
                  <div className="bg-emerald-500/20 border border-emerald-500/40 rounded-xl p-4 mb-4">
                    <p className="text-lg font-bold text-emerald-100 whitespace-pre-line">
                      {getAnswerText()}
                    </p>
                  </div>
                </div>

                {/* Show/Hide hint */}
                <div className="flex items-center justify-center gap-2 text-emerald-200/60 text-sm">
                  {state.showAnswer ? (
                    <>
                      <EyeOff className="w-4 h-4" />
                      <span>Click to hide answer</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-4 h-4" />
                      <span>Click to reveal answer</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Self-assessment buttons (only when answer is shown) */}
            {state.showAnswer && (
              <div className="mt-4 flex gap-3 justify-center">
                <button
                  onClick={markIncorrect}
                  className="flex items-center gap-2 px-6 py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold transition"
                >
                  <X className="w-5 h-5" />
                  Wrong
                </button>
                <button
                  onClick={markCorrect}
                  className="flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition"
                >
                  <CheckCircle className="w-5 h-5" />
                  Correct
                </button>
              </div>
            )}
          </div>
        )}

        {/* Navigation */}
        <div className="mt-6 flex items-center justify-center gap-4">
          <button
            onClick={prevCard}
            className="p-3 rounded-xl bg-slate-700/60 hover:bg-slate-600/60 text-emerald-100 transition"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            onClick={shuffle}
            className="flex items-center gap-2 px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-black font-semibold transition"
          >
            <Shuffle className="w-5 h-5" />
            Shuffle
          </button>
          <button
            onClick={nextCard}
            className="p-3 rounded-xl bg-slate-700/60 hover:bg-slate-600/60 text-emerald-100 transition"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>

        {/* Keyboard shortcuts hint */}
        <div className="mt-6 text-center text-emerald-200/50 text-xs">
          <p>Tip: Use arrow keys to navigate, Space to reveal/hide answer</p>
        </div>
      </div>
    </div>
  )
}
