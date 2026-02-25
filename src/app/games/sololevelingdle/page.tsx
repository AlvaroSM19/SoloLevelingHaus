'use client'

import { useState, useEffect, useMemo, useRef } from 'react'
import Link from 'next/link'
import { ArrowLeft, HelpCircle, Search, ArrowUp, ArrowDown, Check, Trophy, Clock, Flame, CheckCircle } from 'lucide-react'
import { getSubsetCharacters, type AnimeCharacter } from '../../../lib/anime-data'
import { recordSoloLevelingdleSession } from '../../../lib/progress'
import { useTranslation } from 'react-i18next'
import { useAuth } from '@/lib/useAuth'

interface GuessEntry {
  character: AnimeCharacter
  result: AttributeResult
}

interface AttributeResult {
  crew: boolean | null
  origin: boolean | null
  haki: 'match' | 'partial' | 'none' | 'unknown'
  devilFruit: boolean | null
  bountyDir: 'up' | 'down' | 'equal' | 'unknown'
}

// Infinite attempts
const MAX_ATTEMPTS = Infinity

// --- Daily challenge helpers (same pattern as pixel-royale / emoji-riddle) ---
interface DailyResult {
  won: boolean;
  guesses: number;
  characterId: string;
}

interface DailyStreakData {
  currentStreak: number;
  bestStreak: number;
  lastPlayedDate: string;
  history: string[];
}

const DAILY_STREAK_KEY = 'SoloLevelingdle-daily-streak';

function getDailyStreakData(): DailyStreakData | null {
  if (typeof window === 'undefined') return null;
  const stored = localStorage.getItem(DAILY_STREAK_KEY);
  if (!stored) return null;
  try { return JSON.parse(stored); } catch { return null; }
}

function updateDailyStreak(): DailyStreakData {
  const today = new Date().toISOString().slice(0, 10);
  const existing = getDailyStreakData();
  if (!existing) {
    const d: DailyStreakData = { currentStreak: 1, bestStreak: 1, lastPlayedDate: today, history: [today] };
    localStorage.setItem(DAILY_STREAK_KEY, JSON.stringify(d));
    return d;
  }
  if (existing.lastPlayedDate === today) return existing;
  const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().slice(0, 10);
  const newStreak = existing.lastPlayedDate === yesterdayStr ? existing.currentStreak + 1 : 1;
  const d: DailyStreakData = { currentStreak: newStreak, bestStreak: Math.max(newStreak, existing.bestStreak), lastPlayedDate: today, history: [...existing.history, today].slice(-30) };
  localStorage.setItem(DAILY_STREAK_KEY, JSON.stringify(d));
  return d;
}

function getTimeUntilReset(): string {
  const now = new Date();
  const tomorrow = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 0, 0, 0));
  const diff = tomorrow.getTime() - now.getTime();
  const h = Math.floor(diff / 3600000); const m = Math.floor((diff % 3600000) / 60000); const s = Math.floor((diff % 60000) / 1000);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function seededRandom(seed: number): number {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

function getDailyCharacter(characters: AnimeCharacter[]): AnimeCharacter {
  const today = new Date().toISOString().slice(0, 10);
  const seed = today.split('-').reduce((acc, part) => acc + parseInt(part), 0) * 31337;
  return characters[Math.floor(seededRandom(seed) * characters.length)];
}

export default function SoloLevelingdlePage() {
  const { t } = useTranslation()
  const { user } = useAuth()
  const all = useMemo(() => getSubsetCharacters(), [])
  const [target, setTarget] = useState<AnimeCharacter | null>(null)
  const [input, setInput] = useState('')
  const [filtered, setFiltered] = useState<AnimeCharacter[]>([])
  const [guesses, setGuesses] = useState<GuessEntry[]>([])
  const [gameState, setGameState] = useState<'playing' | 'won'>('playing')
  const [showHelp, setShowHelp] = useState(false)
  // Staged, user-revealable hints
  const [revealOrigin, setRevealOrigin] = useState(false)
  const [revealPhoto, setRevealPhoto] = useState(false)
  const [revealInitial, setRevealInitial] = useState(false)
  // Daily state (same pattern as pixel-royale / emoji-riddle)
  const [dailyCompleted, setDailyCompleted] = useState(false)
  const [dailyResult, setDailyResult] = useState<DailyResult | null>(null)
  const [dailyStreak, setDailyStreak] = useState<DailyStreakData | null>(null)
  const [countdown, setCountdown] = useState('')
  const recordedRef = useRef(false)

  // Countdown timer
  useEffect(() => {
    const update = () => setCountdown(getTimeUntilReset());
    update(); const iv = setInterval(update, 1000); return () => clearInterval(iv);
  }, []);

  // Initialize daily game - load daily state
  useEffect(() => {
    if (all.length === 0) return

    const today = new Date().toISOString().slice(0, 10);
    const lastDaily = localStorage.getItem('SoloLevelingdle-last-daily');
    const lastResultStr = localStorage.getItem('SoloLevelingdle-daily-result');

    if (lastDaily === today && lastResultStr) {
      try {
        const result = JSON.parse(lastResultStr) as DailyResult;
        setDailyCompleted(true); setDailyResult(result); setDailyStreak(getDailyStreakData());
        const char = all.find(c => c.id === result.characterId) || getDailyCharacter(all);
        setTarget(char); setGameState('won');
        return;
      } catch { /* continue */ }
    }

    setDailyCompleted(false); setDailyResult(null);
    setGuesses([]); setInput('');
    setGameState('playing');
    setTarget(getDailyCharacter(all));
  }, [all])

  // Build a set of already guessed character ids to avoid repeats
  const guessedIds = useMemo(() => new Set(guesses.map(g => g.character.id)), [guesses])

  useEffect(() => {
    const term = input.trim().toLowerCase()
    if (term.length < 2) { setFiltered([]); return }
    setFiltered(
      all.filter(c => !guessedIds.has(c.id) && c.name.toLowerCase().includes(term)).slice(0,8)
    )
  }, [input, all, guessedIds])

  // Class/rank type classification for Solo Leveling characters
  const getDevilFruitType = (character: AnimeCharacter): string => {
    if (!character.devilFruit) return 'No Class'
    
    const classType = character.devilFruit.toLowerCase()
    
    // Monarchs
    if (classType.includes('monarch')) return 'Monarch'
    // Rulers
    if (classType.includes('ruler')) return 'Ruler'
    // Shadow ranks
    if (classType.includes('grand marshal')) return 'Grand Marshal'
    if (classType.includes('shadow marshal')) return 'Shadow Marshal'
    if (classType.includes('shadow knight')) return 'Shadow Knight'
    if (classType.includes('shadow wyvern')) return 'Shadow Wyvern'
    if (classType.includes('shadow soldier')) return 'Shadow Soldier'
    if (classType.includes('shadow')) return 'Shadow'
    // Hunter ranks
    if (classType.includes('national level')) return 'National Level'
    if (classType.includes('s-rank')) return 'S-Rank'
    if (classType.includes('a-rank')) return 'A-Rank'
    if (classType.includes('b-rank')) return 'B-Rank'
    if (classType.includes('c-rank')) return 'C-Rank'
    if (classType.includes('d-rank')) return 'D-Rank'
    if (classType.includes('e-rank')) return 'E-Rank'
    // Boss / Dungeon
    if (classType.includes('boss') || classType.includes('dungeon')) return 'Boss'
    
    return character.devilFruit
  }

  const evaluate = (guess: AnimeCharacter, target: AnimeCharacter): AttributeResult => {
    // Bounty direction relative to target bounty
    let bountyDir: AttributeResult['bountyDir'] = 'unknown'
    if (guess.bounty !== undefined && guess.bounty !== null && target.bounty !== undefined && target.bounty !== null) {
      if (guess.bounty === target.bounty) bountyDir = 'equal'
      else if (target.bounty > guess.bounty) bountyDir = 'up'
      else bountyDir = 'down'
    }
    // Crew / Origin simple equality (null treated as value)
    const crewMatch = (guess.crew || '') === (target.crew || '')
    const originMatch = (guess.origin || '') === (target.origin || '')
    // Haki types overlap logic
    const gTypes = new Set(guess.hakiTypes.map(t => t.toLowerCase()))
    const tTypes = new Set(target.hakiTypes.map(t => t.toLowerCase()))
    let hakiStatus: AttributeResult['haki'] = 'unknown'
    if (gTypes.size === 0 && tTypes.size === 0) {
      hakiStatus = 'match'
    } else if (gTypes.size === 0 && tTypes.size > 0) {
      hakiStatus = 'none'
    } else {
      let overlap = 0
      gTypes.forEach(t => { if (tTypes.has(t)) overlap++ })
      if (overlap === 0) hakiStatus = 'none'
      else if (overlap === tTypes.size && gTypes.size === tTypes.size) hakiStatus = 'match'
      else hakiStatus = 'partial'
    }
    // Class type comparison instead of specific names
    const devilFruitMatch = getDevilFruitType(guess) === getDevilFruitType(target)
    return {
      crew: crewMatch,
      origin: originMatch,
      haki: hakiStatus,
      devilFruit: devilFruitMatch,
      bountyDir
    }
  }

  const submit = (c: AnimeCharacter) => {
    if (!target || gameState !== 'playing') return
    if (guessedIds.has(c.id)) return // prevent duplicate guess
    
    const res = evaluate(c, target)
    const entry: GuessEntry = { character: c, result: res }
    const newGuesses = [entry, ...guesses]
    const isWin = c.id === target.id
    const newGameState = isWin ? 'won' : 'playing'
    
    setGuesses(newGuesses)
    setInput('')
    setFiltered([])
    setGameState(newGameState)
    
    if (isWin) {
      const today = new Date().toISOString().slice(0, 10);
      localStorage.setItem('SoloLevelingdle-last-daily', today);
      localStorage.setItem('SoloLevelingdle-daily-result', JSON.stringify({ won: true, guesses: newGuesses.length, characterId: target.id }));
      setDailyCompleted(true);
      setDailyResult({ won: true, guesses: newGuesses.length, characterId: target.id });
      const newStreakData = updateDailyStreak(); setDailyStreak(newStreakData);
    }
  }



  const crewBox = (guess: AnimeCharacter, match: boolean | null) => {
    const color = match ? 'bg-green-600 text-white' : 'bg-red-600 text-white'
    return (
      <div className={`px-3 py-2 rounded flex flex-col items-center justify-center min-w-[120px] ${color}`}>
        <span className="text-[10px] uppercase tracking-wide opacity-80 mb-1">{t('games.SoloLevelingdle.attributeLabels.crew')}</span>
        <span className="text-[11px] font-semibold text-center leading-tight line-clamp-2">{guess.crew || '—'}</span>
      </div>
    )
  }

  const originBox = (guess: AnimeCharacter, match: boolean | null) => {
    const color = match ? 'bg-green-600 text-white' : 'bg-red-600 text-white'
    return (
      <div className={`px-3 py-2 rounded flex flex-col items-center justify-center min-w-[120px] ${color}`}>
        <span className="text-[10px] uppercase tracking-wide opacity-80 mb-1">{t('games.SoloLevelingdle.attributeLabels.origin')}</span>
        <span className="text-[11px] font-semibold text-center leading-tight line-clamp-2">{guess.origin || '—'}</span>
      </div>
    )
  }

  const hakiBox = (guess: AnimeCharacter, status: AttributeResult['haki']) => {
    let color = 'bg-zinc-700 text-white'
    if (status === 'match') color = 'bg-green-600 text-white'
    else if (status === 'partial') color = 'bg-orange-500 text-white'
    else if (status === 'none') color = 'bg-red-600 text-white'
    const typesLower = guess.hakiTypes.map(t => t.toLowerCase())
    const icons: string[] = []
    if (typesLower.includes('conqueror')) icons.push('👑')
    if (typesLower.includes('observation')) icons.push('👁️')
    if (typesLower.includes('armament')) icons.push('🛡️')
    return (
      <div className={`px-3 py-2 rounded flex flex-col items-center justify-center min-w-[120px] ${color}`}>
        <span className="text-[10px] uppercase tracking-wide opacity-80 mb-1">{t('games.SoloLevelingdle.attributeLabels.haki')}</span>
        <span className="text-sm font-semibold flex gap-1">{icons.length ? icons.join('') : '—'}</span>
      </div>
    )
  }

  const fruitBox = (guess: AnimeCharacter, match: boolean | null) => {
    const color = match ? 'bg-green-600 text-white' : 'bg-red-600 text-white'
    const fruitType = getDevilFruitType(guess)
    return (
      <div className={`px-3 py-2 rounded flex flex-col items-center justify-center min-w-[140px] ${color}`}>
        <span className="text-[10px] uppercase tracking-wide opacity-80 mb-1">{t('games.SoloLevelingdle.attributeLabels.devilFruit')}</span>
        <span className="text-[10px] font-semibold text-center leading-tight line-clamp-3">{fruitType}</span>
      </div>
    )
  }

  const bountyBox = (guess: AnimeCharacter, targetChar: AnimeCharacter | null, dir: AttributeResult['bountyDir']) => {
    const baseInner = 'px-3 py-2 rounded flex flex-col items-center justify-center'
    let color = 'bg-zinc-700 text-zinc-200'
    let icon: JSX.Element | null = null
    const hasGuessBounty = guess.bounty !== undefined && guess.bounty !== null
    const hasTargetBounty = targetChar?.bounty !== undefined && targetChar?.bounty !== null
    let displayValue: string = hasGuessBounty ? (guess.bounty as number).toLocaleString() : '—'

    // If the guessed character has no bounty (display is '—'), show it as green/neutral
    if (!hasGuessBounty) {
      color = 'bg-green-600 text-white'
      icon = null
    } else if (guess.bounty === 0) {
      // Special: 0 bounty should also be green
      color = 'bg-green-600 text-white'
      if (dir === 'up') icon = <ArrowUp className="w-4 h-4"/>
      else if (dir === 'down') icon = <ArrowDown className="w-4 h-4"/>
      else if (dir === 'equal') icon = <Check className="w-4 h-4"/>
    } else if (hasGuessBounty && !hasTargetBounty) {
      // guess with bounty, target without bounty -> red (cannot compare properly)
      color = 'bg-red-600 text-white'
      icon = <ArrowDown className="w-4 h-4" />
    } else {
      // both have bounties -> use direction coloring
      if (dir === 'up') { color = 'bg-green-600 text-white'; icon = <ArrowUp className="w-4 h-4"/> }
      else if (dir === 'down') { color = 'bg-red-600 text-white'; icon = <ArrowDown className="w-4 h-4"/> }
      else if (dir === 'equal') { color = 'bg-green-700 text-white'; icon = <Check className="w-4 h-4"/> }
      else { color = 'bg-zinc-700 text-zinc-200'; icon = null }
    }
    return (
      <div className={`min-w-[140px] ${color} ${baseInner}`}>
        <span className="text-[10px] uppercase tracking-wide opacity-80 mb-1">{t('games.SoloLevelingdle.attributeLabels.bounty')}</span>
        <div className="flex items-center gap-1 text-xs font-semibold">
          <span>{displayValue}</span>
          {icon}
        </div>
      </div>
    )
  }

  // Record session once when game ends
  useEffect(()=>{
    if((gameState==='won') && !recordedRef.current){
      recordedRef.current = true
      const attemptsUsed = guesses.length
      const won = true
      try { console.debug('[SoloLevelingdle] recording session',{attemptsUsed,won}) } catch {}
      recordSoloLevelingdleSession(attemptsUsed, won)
    }
  },[gameState,guesses.length])

  return (
    <>
    <div className="min-h-screen text-emerald-100 flex flex-col relative">
      {/* Overlay solo para oscurecer el wallpaper. Lo mandamos detrás con -z-10 */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 bg-gradient-to-b from-black/65 via-black/55 to-black/70" />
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
              <h1 className="text-lg sm:text-2xl font-extrabold tracking-wide bg-gradient-to-r from-emerald-300 via-green-300 to-emerald-400 bg-clip-text text-transparent drop-shadow flex items-center gap-2">
                {t('games.SoloLevelingdle.title')}
                <span className="text-[10px] px-2 py-0.5 bg-purple-500/20 border border-purple-500/50 text-purple-400 rounded-full font-bold">DAILY</span>
              </h1>
            </div>
            <div className="flex items-center gap-1 sm:gap-3 text-xs">
              {dailyCompleted && (
                <div className="flex items-center gap-1.5 text-gray-400 text-xs">
                  <Clock className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{countdown}</span>
                </div>
              )}
              <button onClick={() => setShowHelp(s=>!s)} className="p-1 rounded hover:bg-emerald-300/10"><HelpCircle className="w-4 h-4 sm:w-5 sm:h-5"/></button>
            </div>
          </div>
        </div>
      </div>

  <div className="w-full max-w-4xl mx-auto p-4 flex-1 flex flex-col relative z-10">
        {/* Daily Completed Banner (same pattern as pixel-royale / emoji-riddle) */}
        {dailyCompleted && dailyResult && target && (
          <div className="mb-8 max-w-2xl mx-auto w-full">
            <div
              className="relative rounded-2xl p-6 text-center overflow-hidden border-2 border-green-500/50"
              style={{ background: 'linear-gradient(180deg, rgba(20, 50, 40, 0.95) 0%, rgba(15, 40, 30, 0.98) 100%)' }}
            >
              <div className="absolute top-2 left-2 w-6 h-6 border-l-2 border-t-2 border-green-400/60" />
              <div className="absolute top-2 right-2 w-6 h-6 border-r-2 border-t-2 border-green-400/60" />
              <div className="absolute bottom-2 left-2 w-6 h-6 border-l-2 border-b-2 border-green-400/60" />
              <div className="absolute bottom-2 right-2 w-6 h-6 border-r-2 border-b-2 border-green-400/60" />

              <div className="flex items-center justify-center gap-2 mb-3">
                <CheckCircle className="w-8 h-8 text-green-400" />
                <h3 className="text-xl font-black text-green-400 uppercase tracking-wider">Daily Completed!</h3>
              </div>

              <div className="flex items-center justify-center gap-4 mb-4">
                <img src={target.imageUrl} alt={target.name} className="w-16 h-20 object-contain rounded-lg border-2 border-green-500/50" />
                <div className="text-left">
                  <div className="text-white font-bold text-lg">{target.name}</div>
                  <div className="text-green-300/80 text-sm">
                    <span className="flex items-center gap-1"><Trophy className="w-4 h-4" />{t('games.SoloLevelingdle.youWin')} — {dailyResult.guesses} {t('games.SoloLevelingdle.attempts')}</span>
                  </div>
                </div>
              </div>

              {dailyStreak && dailyStreak.currentStreak > 0 && (
                <div className="mt-3 flex items-center justify-center gap-2 text-emerald-400">
                  <Flame className="w-5 h-5" />
                  <span className="font-bold">{dailyStreak.currentStreak} day streak</span>
                  {dailyStreak.currentStreak === dailyStreak.bestStreak && dailyStreak.currentStreak > 1 && (
                    <span className="text-xs bg-emerald-400/20 px-2 py-0.5 rounded-full">Best!</span>
                  )}
                </div>
              )}

              <div className="mt-3 flex items-center justify-center gap-2 text-gray-400 text-sm">
                <Clock className="w-4 h-4" />
                <span>Next daily in {countdown}</span>
              </div>

              {!user && (
                <div className="mt-4 p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                  <p className="text-gray-400 text-sm text-center mb-3">Create an account to save your stats and streaks</p>
                  <a href="/auth" className="block w-full px-4 py-2 bg-blue-500 text-white font-bold rounded-lg hover:bg-blue-400 transition-colors text-center text-sm">Create Account</a>
                </div>
              )}
            </div>
          </div>
        )}
        
        {showHelp && (
          <div className="mb-6 p-4 rounded-lg bg-[#06394f]/60 border border-emerald-700/40 text-sm leading-relaxed shadow shadow-black/40">
            {t('games.SoloLevelingdle.helpText')}
          </div>
        )}

  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4 text-sm md:text-base uppercase tracking-wide text-emerald-100 font-bold">
          <div className="flex items-center gap-3 flex-wrap">
            <span>{t('games.SoloLevelingdle.attempts')}: {guesses.length}</span>
            {gameState === 'won' && <span className="text-green-400 font-semibold">{t('games.SoloLevelingdle.youWin')}</span>}
          </div>
          <div className="flex items-center gap-4 flex-wrap text-sm md:text-base normal-case font-semibold">
            <div className="flex items-center gap-2"><span className="w-4 h-4 rounded-sm bg-green-600 inline-block"></span><span className="text-green-300">{t('games.SoloLevelingdle.match')}</span></div>
            <div className="flex items-center gap-2"><span className="w-4 h-4 rounded-sm bg-orange-500 inline-block"></span><span className="text-orange-300">{t('games.SoloLevelingdle.partial')}</span></div>
            <div className="flex items-center gap-2"><span className="w-4 h-4 rounded-sm bg-red-600 inline-block"></span><span className="text-red-300">{t('games.SoloLevelingdle.noMatch')}</span></div>
          </div>
        </div>

        {/* Hints (staged image buttons) */}
        {gameState === 'playing' && !dailyCompleted && target && (
          <div className="mb-4 flex flex-col gap-4">
            {/* Row of image hint buttons above the search bar (centered, equidistant, equal size) */}
            <div className="flex items-start justify-center gap-4 sm:gap-6 md:gap-8 flex-nowrap">
              {/* sl1 -> Origin (image acts as the button) */}
              <div className="w-24 sm:w-32 md:w-40 lg:w-44 flex flex-col items-center">
                <img
                  src="/images/sl/sl1.webp"
                  alt="Reveal Origin"
                  role="button"
                  tabIndex={0}
                  aria-disabled={guesses.length < 4}
                  title={guesses.length < 4 ? t('games.SoloLevelingdle.unlocksAt', { count: 4 }) : t('games.SoloLevelingdle.showHintOrigin')}
                  onClick={() => { if (guesses.length >= 4) setRevealOrigin(true) }}
                  onKeyDown={(e) => { if (guesses.length >= 4 && (e.key === 'Enter' || e.key === ' ')) setRevealOrigin(true) }}
                  className={`block h-20 w-24 sm:h-24 sm:w-32 md:h-28 md:w-40 lg:h-32 lg:w-44 object-contain select-none rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#071a0c] ${guesses.length < 4 ? 'opacity-40 grayscale pointer-events-none' : 'cursor-pointer hover:brightness-110 hover:scale-[1.02]'}`}
                />
                <div className={`mt-2 px-2 py-1 rounded-md text-center text-[11px] sm:text-xs font-bold tracking-wide border ${(guesses.length < 4) ? 'bg-[#042f42]/70 border-emerald-700/40 text-emerald-200/80' : 'bg-emerald-600/25 border-emerald-500/40 text-emerald-300'}`}>
                  {guesses.length < 4
                    ? t('games.SoloLevelingdle.attemptsToUnlock', { count: 4 - guesses.length })
                    : t('games.SoloLevelingdle.available')}
                </div>
              </div>
              {/* sl2 -> Photo */}
              <div className="w-24 sm:w-32 md:w-40 lg:w-44 flex flex-col items-center">
                <img
                  src="/images/sl/sl2.webp"
                  alt={t('games.SoloLevelingdle.revealPhoto')}
                  role="button"
                  tabIndex={0}
                  aria-disabled={guesses.length < 8}
                  title={guesses.length < 8 ? t('games.SoloLevelingdle.unlocksAt', { count: 8 }) : t('games.SoloLevelingdle.showHintPhoto') }
                  onClick={() => { if (guesses.length >= 8) setRevealPhoto(true) }}
                  onKeyDown={(e) => { if (guesses.length >= 8 && (e.key === 'Enter' || e.key === ' ')) setRevealPhoto(true) }}
                  className={`block h-20 w-24 sm:h-24 sm:w-32 md:h-28 md:w-40 lg:h-32 lg:w-44 object-contain select-none rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#071a0c] ${guesses.length < 8 ? 'opacity-40 grayscale pointer-events-none' : 'cursor-pointer hover:brightness-110 hover:scale-[1.02]'}`}
                />
                <div className={`mt-2 px-2 py-1 rounded-md text-center text-[11px] sm:text-xs font-bold tracking-wide border ${(guesses.length < 8) ? 'bg-[#042f42]/70 border-emerald-700/40 text-emerald-200/80' : 'bg-emerald-600/25 border-emerald-500/40 text-emerald-300'}`}>
                  {guesses.length < 8
                    ? t('games.SoloLevelingdle.attemptsToUnlock', { count: 8 - guesses.length })
                    : t('games.SoloLevelingdle.available')}
                </div>
              </div>
              {/* sl3 -> Initial */}
              <div className="w-24 sm:w-32 md:w-40 lg:w-44 flex flex-col items-center">
                <img
                  src="/images/sl/sl3.webp"
                  alt={t('games.SoloLevelingdle.revealInitial')}
                  role="button"
                  tabIndex={0}
                  aria-disabled={guesses.length < 12}
                  title={guesses.length < 12 ? t('games.SoloLevelingdle.unlocksAt', { count: 12 }) : t('games.SoloLevelingdle.showHintInitial') }
                  onClick={() => { if (guesses.length >= 12) setRevealInitial(true) }}
                  onKeyDown={(e) => { if (guesses.length >= 12 && (e.key === 'Enter' || e.key === ' ')) setRevealInitial(true) }}
                  className={`block h-20 w-24 sm:h-24 sm:w-32 md:h-28 md:w-40 lg:h-32 lg:w-44 object-contain select-none rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#071a0c] ${guesses.length < 12 ? 'opacity-40 grayscale pointer-events-none' : 'cursor-pointer hover:brightness-110 hover:scale-[1.02]'}`}
                />
                <div className={`mt-2 px-2 py-1 rounded-md text-center text-[11px] sm:text-xs font-bold tracking-wide border ${(guesses.length < 12) ? 'bg-[#042f42]/70 border-emerald-700/40 text-emerald-200/80' : 'bg-emerald-600/25 border-emerald-500/40 text-emerald-300'}`}>
                  {guesses.length < 12
                    ? t('games.SoloLevelingdle.attemptsToUnlock', { count: 12 - guesses.length })
                    : t('games.SoloLevelingdle.available')}
                </div>
              </div>
            </div>
            {/* Revealed contents */}
            {revealOrigin && (
              <div className="px-5 py-3 text-center text-base md:text-lg rounded-lg bg-[#06394f]/60 border border-emerald-700/40 shadow shadow-black/30">
                <span className="text-emerald-200/80 font-medium">{t('games.SoloLevelingdle.originHint')} </span>
                <span className="font-extrabold text-emerald-300">{target.origin || 'Unknown'}</span>
              </div>
            )}
            {revealPhoto && (
              <div className="relative w-64 h-64 md:w-72 md:h-72 mx-auto rounded-lg overflow-hidden ring-2 ring-emerald-600/50">
                <img
                  src={target.imageUrl}
                  alt="Hint character"
                  className="w-full h-full object-cover filter blur-md brightness-75"
                  style={{ WebkitFilter: 'blur(12px)' }}
                />
              </div>
            )}
            {revealInitial && (
              <div className="px-5 py-3 text-center text-base md:text-lg rounded-lg bg-[#06394f]/60 border border-emerald-700/40 shadow shadow-black/30">
                <span className="text-emerald-200/80 font-medium">{t('games.SoloLevelingdle.firstLetter')} </span>
                <span className="font-extrabold text-emerald-300">{target.name.charAt(0).toUpperCase()}</span>
              </div>
            )}
          </div>
        )}

        {/* Input */}
  {gameState === 'playing' && !dailyCompleted && (
          <div className="mb-6 relative">
            <div className="flex items-center gap-2 bg-[#06394f]/60 border border-emerald-700/40 rounded-lg px-3 py-2 shadow shadow-black/30">
              <Search className="w-5 h-5 text-emerald-300/80"/>
              <input
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key==='Enter' && filtered.length>0 && input.trim().length>=2) { submit(filtered[0]); } }}
                placeholder={t('games.SoloLevelingdle.typeAtLeast2')}
                className="flex-1 bg-transparent outline-none text-sm placeholder-zinc-500"
              />
            </div>
            {filtered.length > 0 && (
              <div className="absolute z-10 mt-1 w-full bg-[#071a0c]/95 backdrop-blur border border-emerald-600/50 rounded-xl shadow-2xl shadow-black/60 max-h-64 overflow-auto ring-1 ring-emerald-400/20">
                <ul className="py-1 divide-y divide-amber-400/10">
                  {filtered.map((c,i) => (
                    <li key={c.id}>
                      <button onClick={() => submit(c)} className="w-full text-left px-3 py-2 text-sm hover:bg-emerald-300/10 flex items-center gap-3 transition-colors">
                        <img src={c.imageUrl} alt={c.name} className="w-9 h-9 object-cover rounded-lg ring-1 ring-emerald-500/30"/>
                        <span className="font-medium tracking-wide text-emerald-100/90">{c.name}</span>
                        {i===0 && input.trim().length>=2 && <span className="ml-auto text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">{t('games.SoloLevelingdle.enter')}</span>}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Guesses table */}
        <div className="space-y-3 flex-1 overflow-y-auto pb-6">
          {guesses.map(g => {
            const boxes = [
              crewBox(g.character, g.result.crew),
              originBox(g.character, g.result.origin),
              bountyBox(g.character, target, g.result.bountyDir),
              hakiBox(g.character, g.result.haki),
              fruitBox(g.character, g.result.devilFruit)
            ]
            return (
              <div key={g.character.id} className="p-4 rounded-lg bg-[#06394f]/55 border border-emerald-700/40 flex flex-wrap items-center gap-3 shadow shadow-black/30">
                <div className="relative group flex-none">
                  <img src={g.character.imageUrl} alt={g.character.name} className="w-16 h-16 object-cover rounded ring-1 ring-emerald-600/40"/>
                  <span className="pointer-events-none absolute left-1/2 -translate-x-1/2 -top-1 -translate-y-full opacity-0 group-hover:opacity-100 group-hover:-translate-y-[6px] transition-all duration-200 bg-[#042f42]/95 border border-emerald-600/50 px-2 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap shadow shadow-black/50">
                    {g.character.name}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2 items-center flex-1">
                  {boxes.map((b,i) => (
                    <div key={i} className="attr-reveal" style={{animationDelay: `${i*140}ms`}}>{b}</div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>

  {/* No win poster overlay — daily completed banner shown above */}
  {/* No loss state in unlimited attempts version */}
      </div>
  </div>
  <style jsx>{`
      @keyframes attrIn { from { opacity:0; transform:translateX(-10px);} to { opacity:1; transform:translateX(0);} }
      .attr-reveal { opacity:0; animation: attrIn .35s ease-out forwards; }
    `}</style>
  </>
  )
}
