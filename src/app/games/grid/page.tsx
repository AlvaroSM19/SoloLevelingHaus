'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import './styles.css'
import { ArrowLeft, Shuffle, RotateCcw, Timer, Trophy } from 'lucide-react'
import Link from 'next/link'
import { useTranslation } from 'react-i18next'
import { getAllCharacters, getRandomCharacter, type AnimeCharacter } from '../../../lib/anime-data'
import { recordMemoryGridSession } from '../../../lib/progress'

interface GameCard extends AnimeCharacter {
  id: string;
  isFlipped: boolean;
  isMatched: boolean;
  matchTag: string; // unique identifier for its matching pair
}

interface MatchNotification {
  id: string;
  connection: string;
  names: [string, string];
}

// Helper to parse matchTag into human-readable connection
const parseConnection = (matchTag: string, t: (key: string, opts?: any) => string): string => {
  const [prefix, value] = matchTag.split(':')
  switch (prefix) {
    case 'haki':
      const hakiTypes = value.split('|')
      if (hakiTypes.length === 1) return t('games.memoryCards.connectionHaki', { types: hakiTypes[0] })
      if (hakiTypes.length === 2) return t('games.memoryCards.connectionHaki', { types: `${hakiTypes[0]} & ${hakiTypes[1]}` })
      return t('games.memoryCards.connectionHaki', { types: `${hakiTypes.slice(0, -1).join(', ')} & ${hakiTypes.slice(-1)}` })
    case 'crew':
      return value
    case 'origin':
      return t('games.memoryCards.connectionFrom', { origin: value })
    case 'char':
    case 'char-extra':
      return t('games.memoryCards.connectionSameCharacter')
    default:
      return t('games.memoryCards.connectionDefault')
  }
}

export default function GridGamePage() {
  const { t } = useTranslation()
  // Build a solvable deck with 8 disjoint pairs: 2 per category (character, guild, origin, ability set).
  // Each pair gets a unique matchTag and matching only occurs when tags are equal.
  const buildDeck = (): GameCard[] => {
    const all = getAllCharacters()
    const shuffle = <T,>(arr: T[]) => arr.sort(() => Math.random() - 0.5)
    const usedChars = new Set<string>()
    const tagsUsed = new Set<string>()
    const deck: GameCard[] = []

    const pushPair = (a: AnimeCharacter, b: AnimeCharacter, tag: string) => {
      [a,b].forEach((c, i) => deck.push({
        ...c,
        id: `${c.id}-${tag}-${i}-${Math.random().toString(36).slice(2,6)}`,
        isFlipped: false,
        isMatched: false,
        matchTag: tag
      }))
      usedChars.add(a.id); usedChars.add(b.id); tagsUsed.add(tag)
    }

    // Helper for attribute pairs (crew/origin/haki)
    // Bias selection towards larger groups first; only use 2‑member groups as fallback.
    const buildAttributePairs = (count: number, keyFn: (c: AnimeCharacter)=>string|null, prefix: string) => {
      const groups = new Map<string, AnimeCharacter[]>()
      for (const c of all) {
        if (usedChars.has(c.id)) continue
        const k = keyFn(c)
        if (!k) continue
        if (!groups.has(k)) groups.set(k, [])
        groups.get(k)!.push(c)
      }
      const entries = Array.from(groups.entries()).filter(([, list]) => list.length >= 2)
      const large = shuffle(entries.filter(([, list]) => list.length >= 3))
      let small = shuffle(entries.filter(([, list]) => list.length === 2))
      // If selecting Haki groups, push the specific 2‑member combo Armament|Conqueror to the end
      if (prefix === 'haki') {
        small = small.sort(([kA], [kB]) => {
          const target = 'Armament|Conqueror'
          const aIsTarget = kA === target
          const bIsTarget = kB === target
          if (aIsTarget && !bIsTarget) return 1
          if (!aIsTarget && bIsTarget) return -1
          return 0
        })
      }

      const takeFrom = (arr: [string, AnimeCharacter[]][]) => {
        for (const [k, list] of arr) {
          if (count <= 0) break
          if (tagsUsed.has(`${prefix}:${k}`)) continue
          const avail: AnimeCharacter[] = shuffle(list.filter(c => !usedChars.has(c.id)))
          if (avail.length < 2) continue
          pushPair(avail[0], avail[1], `${prefix}:${k}`)
          count--
        }
      }

      // Prefer larger groups to increase variety
      takeFrom(large)
      if (count > 0) takeFrom(small)
    }

    // Distribution: 45% haki (3.6→4), 25% crew (2), 15% origin (1.2→1), 15% identical (1.2→1)
    // Randomize category order a bit to avoid repetitive patterns across games.
    const tasks: Array<{ count: number; key: (c: AnimeCharacter) => string | null; prefix: string }> = [
      { count: 4, key: (c) => (c.hakiTypes.length ? c.hakiTypes.slice().sort().join('|') : null), prefix: 'haki' },
      { count: 2, key: (c) => c.crew, prefix: 'crew' },
      { count: 1, key: (c) => c.origin, prefix: 'origin' },
    ]
    for (const t of shuffle(tasks)) {
      buildAttributePairs(t.count, t.key, t.prefix)
    }
    
    // 4) Character identical pairs (15% = ~1 pair)
    const charsPool = shuffle([...all])
    let charPairs = 0
    for (const c of charsPool) {
      if (charPairs >= 1) break
      if (usedChars.has(c.id)) continue
      pushPair(c, c, `char:${c.id}`)
      charPairs++
    }

    // Fallback fill: solo agrega pares de personajes únicos que no estén ya en el tablero
    const fillNeeded = 16 - deck.length;
    if (fillNeeded > 0) {
      const pool = shuffle(all.filter(c => !usedChars.has(c.id)));
      let added = 0;
      for (let i = 0; i < pool.length && added < fillNeeded / 2; i++) {
        const c = pool[i];
        if (!usedChars.has(c.id)) {
          pushPair(c, c, `char-extra:${c.id}:${added}`);
          added++;
        }
      }
    }

    return shuffle(deck)
  }

  const [characters, setCharacters] = useState<GameCard[]>(() => buildDeck())
  // Responsive sizing state
  const headerRef = useRef<HTMLDivElement>(null)
  const statsRef = useRef<HTMLDivElement>(null)
  const [cardSize, setCardSize] = useState(170)
  
  const [score, setScore] = useState(0)
  const [bestScore, setBestScore] = useState(0)
  const [moves, setMoves] = useState(0)
  const [time, setTime] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [firstChoice, setFirstChoice] = useState<GameCard | null>(null)
  const [secondChoice, setSecondChoice] = useState<GameCard | null>(null)
  const [canClick, setCanClick] = useState(true)
  const [showPreview, setShowPreview] = useState(false) // Vista previa al iniciar (auto y en "New Game")
  const [previewTimeLeft, setPreviewTimeLeft] = useState(3) // Tiempo restante de vista previa (3s)
  const [matchNotifications, setMatchNotifications] = useState<MatchNotification[]>([]) // Match connection popups
  const recordedRef = useRef(false)

  // Load best score from localStorage on client-side
  useEffect(() => {
    const saved = localStorage.getItem('gridGameBestScore')
    if (saved) {
      setBestScore(parseInt(saved))
    }
  }, [])

  // Vista previa - mostrar todas las cartas por 3 segundos (cuando se habilita)
  useEffect(() => {
    if (showPreview) {
      setCanClick(false) // Deshabilitar clics durante la vista previa
      setPreviewTimeLeft(3) // Resetear contador
      
      // Contador regresivo
      const countdownTimer = setInterval(() => {
  setPreviewTimeLeft((prev: number) => {
          const newTime = prev - 0.1
          if (newTime <= 0) {
            clearInterval(countdownTimer)
            return 0
          }
          return newTime
        })
      }, 100)
      
      // Timer principal para terminar la vista previa
      const timer = setTimeout(() => {
        setShowPreview(false)
        setCanClick(true) // Habilitar clics después de la vista previa
        clearInterval(countdownTimer)
      }, 3000)
      
      return () => {
        clearTimeout(timer)
        clearInterval(countdownTimer)
      }
    }
  }, [showPreview])

  // Activar vista previa automáticamente al cargar por primera vez
  useEffect(() => {
    // No comenzar el juego aún; solo mostrar la previsualización
    setIsPlaying(false)
    setCanClick(false)
    setShowPreview(true)
    setPreviewTimeLeft(3)
  }, [])

  useEffect(() => {
    let timer: ReturnType<typeof setInterval>
    if (isPlaying) {
      timer = setInterval(() => {
        setTime((prev: number) => prev + 1)
      }, 1000)
    }
    return () => clearInterval(timer)
  }, [isPlaying])

  const recomputeCardSize = useCallback(() => {
    if (typeof window === 'undefined') return
    const viewportW = window.innerWidth
    const viewportH = window.innerHeight
    const headerH = headerRef.current?.getBoundingClientRect().height || 60
    const statsH = statsRef.current?.getBoundingClientRect().height || 100
    // Gap dinámico: más pequeño en móvil
    const gap = viewportW < 380 ? 4 : viewportW < 480 ? 6 : viewportW < 640 ? 8 : 12
    // Ajustar para barra de preview
    const previewAllowance = showPreview ? 50 : 0
    // En móvil, usar casi todo el ancho disponible
    const horizontalPadding = viewportW < 380 ? 8 : viewportW < 480 ? 12 : viewportW < 640 ? 16 : 32
    const availableW = viewportW - (horizontalPadding * 2)
    const maxByWidth = Math.floor((availableW - gap * 3) / 4)
    // Altura disponible (considerando header, stats, preview y algo de margen)
    const availableH = viewportH - headerH - statsH - previewAllowance - 40
    const maxByHeight = Math.floor((availableH - gap * 3) / 4)
    // Elegir el menor para que quepan todas
    const base = Math.min(maxByHeight, maxByWidth, 200)
    // Mínimos más bajos para pantallas pequeñas
    const minAdaptive = viewportW > 820 ? 140 : viewportW > 640 ? 120 : viewportW > 480 ? 100 : viewportW > 380 ? 75 : 65
    setCardSize(Math.max(minAdaptive, base))
  }, [showPreview])

  useEffect(() => {
  recomputeCardSize()
    window.addEventListener('resize', recomputeCardSize)
    window.addEventListener('orientationchange', recomputeCardSize)
    return () => {
      window.removeEventListener('resize', recomputeCardSize)
      window.removeEventListener('orientationchange', recomputeCardSize)
    }
  }, [recomputeCardSize])

  const startNewGame = () => {
    const newDeck = buildDeck()
    setCharacters(newDeck)
    setScore(0)
    setMoves(0)
    setTime(0)
    setIsPlaying(false) // No empezar el juego hasta después de la vista previa
    setFirstChoice(null)
    setSecondChoice(null)
    setCanClick(false) // Deshabilitar clics durante la vista previa
    setShowPreview(true) // Activar la vista previa
    setPreviewTimeLeft(3) // Resetear contador de vista previa
    setMatchNotifications([]) // Clear any lingering notifications
  recordedRef.current = false
  }

  const handleCardClick = (clickedCard: GameCard) => {
    if (!canClick || clickedCard.isFlipped || clickedCard.isMatched || showPreview) return
    if (!isPlaying) setIsPlaying(true) // Comenzar el juego en el primer clic

  const newCards: GameCard[] = characters.map((card: GameCard) => 
      card.id === clickedCard.id ? { ...card, isFlipped: true } : card
    )

    setCharacters(newCards)

    if (firstChoice === null) {
      setFirstChoice(clickedCard)
    } else {
      setSecondChoice(clickedCard)
      setCanClick(false)
  setMoves((prev: number) => prev + 1)

  // Match only if they share the same matchTag (ensures solvable unique pairing)
  const isMatch = firstChoice.matchTag === clickedCard.matchTag

      if (isMatch) {
  setScore((prev: number) => prev + 10)
        // Mark both as matched and guarantee they remain visually flipped
        setCharacters((prev: GameCard[]) => 
          prev.map((card: GameCard) => 
            card.id === firstChoice.id || card.id === clickedCard.id
              ? { ...card, isMatched: true, isFlipped: true }
              : card
          )
        )
        // Show connection notification
        const notificationId = `${firstChoice.id}-${clickedCard.id}-${Date.now()}`
        const connection = parseConnection(firstChoice.matchTag, t)
        setMatchNotifications(prev => [...prev, {
          id: notificationId,
          connection,
          names: [firstChoice.name, clickedCard.name]
        }])
        // Auto-remove notification after 2.5s
        setTimeout(() => {
          setMatchNotifications(prev => prev.filter(n => n.id !== notificationId))
        }, 2500)
        setCanClick(true)
      } else {
        // No match - flip cards back
        setTimeout(() => {
          setCharacters((prev: GameCard[]) => 
            prev.map((card: GameCard) => 
              card.id === firstChoice.id || card.id === clickedCard.id
                ? { ...card, isFlipped: false }
                : card
            )
          )
          setCanClick(true)
        }, 1000)
      }
      setFirstChoice(null)
      setSecondChoice(null)
    }
  }

  // Check for game completion
  useEffect(() => {
  if (characters.every((card: GameCard) => card.isMatched)) {
      setIsPlaying(false)
      if (score > bestScore) {
        setBestScore(score)
        localStorage.setItem('gridGameBestScore', score.toString())
      }
      if(!recordedRef.current){
        recordedRef.current = true
        try { console.debug('[grid] recording session',{score,time,moves}) } catch {}
        recordMemoryGridSession(score, time, moves)
      }
    }
  }, [characters, score, bestScore])

  const formatTime = (seconds: number): string => {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  const secsStr = secs < 10 ? `0${secs}` : String(secs)
  return `${mins}:${secsStr}`
  }

  return (
    <div className="min-h-screen relative text-emerald-100">
  {/* Removed internal background: we use global wallpaper */}
      <div className="relative z-10">
        {/* Header */}
  <div ref={headerRef} className="border-b border-emerald-700/40 bg-[#071a0c]/70 backdrop-blur-sm sticky top-0 z-40 shadow-lg shadow-black/40">
        <div className="container mx-auto px-2 sm:px-4 py-2 sm:py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 sm:gap-4">
              <Link 
                href="/"
                className="flex items-center gap-1 sm:gap-2 text-muted-foreground hover:text-foreground transition-colors text-sm sm:text-base"
              >
                <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="hidden xs:inline">{t('common.home')}</span>
              </Link>
              <h1 className="text-base sm:text-2xl font-extrabold tracking-wide bg-gradient-to-r from-emerald-300 via-green-300 to-emerald-400 bg-clip-text text-transparent drop-shadow">{t('games.memoryCards.title')}</h1>
            </div>
            <div className="flex gap-2">
              <button
                onClick={startNewGame}
                className="flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-1.5 sm:py-2 rounded-lg bg-gradient-to-br from-emerald-500 via-green-500 to-emerald-600 text-black font-semibold shadow shadow-black/40 hover:brightness-110 transition text-xs sm:text-base"
              >
                <RotateCcw className="w-3 h-3 sm:w-4 sm:h-4" />
                {t('common.newGame')}
              </button>
            </div>
          </div>
        </div>
      </div>

  {/* Game Stats & Area */}
  <>
      {/* Match Notifications - Fixed position toast */}
      <div className="fixed top-24 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 pointer-events-none">
        {matchNotifications.map((notification) => (
          <div
            key={notification.id}
            className="bg-gradient-to-r from-green-600/95 to-emerald-600/95 backdrop-blur-sm border border-green-400/50 rounded-xl px-4 py-3 shadow-lg shadow-black/30 animate-in fade-in slide-in-from-top-2 duration-300"
          >
            <div className="text-center">
              <p className="text-green-100 text-xs uppercase tracking-wide mb-1">{t('games.memoryCards.matchFound')}</p>
              <p className="text-white font-bold text-sm">{notification.connection}</p>
              <p className="text-green-200/80 text-xs mt-1">{notification.names[0]} + {notification.names[1]}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="container mx-auto px-2 sm:px-4 py-2 sm:py-4" ref={statsRef}>
  <div className="mx-auto" style={{maxWidth: cardSize*4 + ( (typeof window!=='undefined' ? (window.innerWidth<380?4: window.innerWidth<480?6: window.innerWidth<640?8:12):12) *3) }}>
      {/* Preview message */}
          {showPreview && (
            <div className="bg-emerald-500/20 border border-emerald-400/40 backdrop-blur-sm rounded-lg p-2 sm:p-4 mb-2 sm:mb-4 text-center">
              <div className="flex items-center justify-center gap-1 sm:gap-2 text-emerald-200">
                <Timer className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" />
        <span className="font-semibold text-xs sm:text-base">{t('games.memoryCards.memorize', { time: previewTimeLeft.toFixed(1) })}</span>
              </div>
            </div>
          )}
          
          <div className="flex justify-between items-center bg-[#06394f]/70 border border-emerald-700/40 backdrop-blur-sm rounded-lg p-2 sm:p-3 mb-3 sm:mb-6 shadow shadow-black/40">
            <div className="flex items-center gap-3 sm:gap-8">
              <div className="flex items-center gap-1 sm:gap-2">
                <Trophy className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-500" />
                <div>
                    <p className="text-[10px] sm:text-xs uppercase tracking-wide text-emerald-200/60">{t('games.memoryCards.best')}</p>
                  <p className="font-bold text-sm sm:text-base">{bestScore}</p>
                </div>
              </div>
              <div className="flex items-center gap-1 sm:gap-2">
                <Timer className="w-4 h-4 sm:w-5 sm:h-5 text-blue-500" />
                <div>
                    <p className="text-[10px] sm:text-xs uppercase tracking-wide text-emerald-200/60">{t('games.memoryCards.time')}</p>
                  <p className="font-bold text-sm sm:text-base">{formatTime(time)}</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3 sm:gap-8">
              <div>
                <p className="text-[10px] sm:text-xs uppercase tracking-wide text-emerald-200/60">{t('games.memoryCards.moves')}</p>
                <p className="font-bold text-sm sm:text-base">{moves}</p>
              </div>
              <div>
                <p className="text-[10px] sm:text-xs uppercase tracking-wide text-emerald-200/60">{t('games.memoryCards.score')}</p>
                <p className="font-bold text-sm sm:text-base">{score}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Game Area */}
      <div className="container mx-auto px-1 sm:px-4 pb-4 sm:pb-12">
  <div className="mx-auto" style={{maxWidth: cardSize*4 + ((typeof window!=='undefined' ? (window.innerWidth<380?4: window.innerWidth<480?6: window.innerWidth<640?8:12):12) *3) }}>
          <div className="w-full">
            <div className="grid grid-cols-4 mb-4 sm:mb-8 mx-auto" style={{gap: (typeof window!=='undefined' ? (window.innerWidth<380?4: window.innerWidth<480?6: window.innerWidth<640?8:12):12), width: cardSize*4 + ((typeof window!=='undefined' ? (window.innerWidth<380?4: window.innerWidth<480?6: window.innerWidth<640?8:12):12) *3)}}>
            {characters.map((character) => (
              <div
                key={character.id}
                onClick={() => handleCardClick(character)}
                className={`group rounded-xl transition-transform duration-300 ${character.isMatched ? 'matched-card cursor-default' : 'cursor-pointer hover:scale-[1.02]'} ${showPreview ? 'cursor-default' : ''}`}
                style={{ perspective: '1000px', width: cardSize, height: cardSize }}
              >
                <div className={`card-3d-wrapper transition-transform duration-500 ${(character.isFlipped || character.isMatched || showPreview) ? 'rotate-y-180' : 'rotate-y-0'}`} style={{width: cardSize, height: cardSize}}>
                  {/* Back */}
                  <div className="card-face back rounded-xl overflow-hidden" style={{width: cardSize, height: cardSize}}>
                    <img
                      src="/memory-cards/back/card-back.webp"
                      alt="Card back"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        // Fallback to themed back if custom image not found
                        const parent = (e.currentTarget.parentElement as HTMLElement)
                        if (parent) parent.classList.add('card-back-purple')
                        e.currentTarget.style.display = 'none'
                      }}
                    />
                    {/* Fallback themed elements will show when 'card-back-purple' is applied */}
                    <div className="compass-ring" />
                    <div className="compass-needle" />
                    <div className="game-title">Solo Leveling</div>
                  </div>
                  {/* Front */}
                  <div className="card-face front rounded-xl overflow-hidden" style={{width: cardSize, height: cardSize}}>
                    <div className="w-full h-full card-front-frame hover:shadow-lg shadow shadow-black/40 relative" style={{width: cardSize, height: cardSize}}>
                      <img
                        src={character.imageUrl}
                        alt={character.name}
                        className="w-full h-full object-cover"
                        onError={(e) => { e.currentTarget.src = '/placeholder-character.jpg' }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                      <div className="absolute bottom-0 left-0 right-0 p-3">
                        <h3 className="text-emerald-100 font-semibold text-sm drop-shadow">{character.name}</h3>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            {!isPlaying && characters.every(card => card.isMatched) && (
              <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" role="dialog" aria-modal="true">
                <div
                  className="relative w-full rounded-2xl overflow-hidden shadow-2xl border border-emerald-700/50"
                  style={{
                    backgroundImage: `url(/congratulations/congratulations.webp)`,
                    backgroundSize: 'contain',
                    backgroundPosition: 'center',
                    backgroundRepeat: 'no-repeat',
                    backgroundColor: '#000',
                    aspectRatio: '16 / 9',
                    width: 'min(90vw, 800px)'
                  }}
                >
                  <div className="absolute inset-0 bg-black/25" />
                  <div className="absolute inset-0 z-10 px-6 text-center text-white flex flex-col items-center justify-center">
                    <h2 className="text-2xl font-extrabold mb-2 drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)]">{t('games.memoryCards.congratulations')}</h2>
                    <p className="text-white/95 mb-4 text-sm drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)]">
                      {t('games.memoryCards.timeMovesScore', { time: formatTime(time), moves, score })}
                    </p>
                    <button
                      onClick={startNewGame}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-br from-emerald-500 via-green-500 to-emerald-600 text-black font-semibold shadow-lg shadow-black/40 hover:brightness-110 active:scale-[0.98] transition"
                    >
                      <RotateCcw className="w-5 h-5" />
                      {t('common.playAgain')}
                    </button>
                  </div>
                </div>
              </div>
            )}
            </div>
          </div>
        </div>
      </div>
  </>
      </div>
    </div>
  )
}
