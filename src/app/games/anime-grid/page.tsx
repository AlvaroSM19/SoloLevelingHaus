'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { getAllCharacters, type AnimeCharacter } from '../../../lib/anime-data'
import { Search, RotateCcw, Trophy, Clock, Users, X, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'
import { recordTicTacToeSingleSession } from '@/lib/progress'
import { useTranslation } from 'react-i18next'

// Estilos CSS para la animación de error
const shakeAnimation = `
  @keyframes shake {
    0%, 20%, 40%, 60%, 80% { transform: translateX(0) }
    10%, 30%, 50%, 70% { transform: translateX(-8px) }
    15%, 35%, 55%, 75% { transform: translateX(8px) }
  }
  .shake {
    animation: shake 0.6s ease-in-out;
  }
`

type Player = 'X' | 'O'
type GameMode = 'setup' | 'playing' | 'finished'
type GameVariant = 'menu' | 'single' | 'multi'

interface GridCondition {
  id: string
  name: string
  description: string
  check: (character: AnimeCharacter) => boolean
}

interface GridCell {
  player: Player | null
  character: AnimeCharacter | null
  isValid: boolean
}

interface GameState {
  mode: GameMode
  currentPlayer: Player
  timeLeft: number
  winner: Player | 'draw' | null
  scores: { X: number; O: number }
}

// ---------------- Nuevas utilidades para condiciones dinámicas ----------------
interface SimpleCondition extends GridCondition {
  category: 'crew' | 'origin' | 'bounty_lt' | 'bounty_gte' | 'haki' | 'devilFruit' | 'noFruit'
}

// Helper for themed header backgrounds (row/column labels)
function getHeaderTheme(cond?: GridCondition): { bg?: string; border: string; fallback: string } {
  const id = cond?.id || ''
  if (id.startsWith('crew:') || id === 'crew_any') {
    return { bg: '/assets/anime-grid/labels/crew.webp', border: 'border-emerald-400/50', fallback: 'bg-emerald-700/60' }
  }
  if (id.startsWith('origin:') || id === 'origin_any') {
    return { bg: '/assets/anime-grid/labels/origin.webp', border: 'border-blue-400/50', fallback: 'bg-blue-700/60' }
  }
  if (id.startsWith('haki') || id === 'haki_any') {
    return { bg: '/assets/anime-grid/labels/haki.webp', border: 'border-purple-400/50', fallback: 'bg-purple-700/60' }
  }
  if (id.startsWith('fruit') || id === 'fruit_any' || id === 'fruit_none') {
    return { bg: '/assets/anime-grid/labels/fruit.webp', border: 'border-pink-400/50', fallback: 'bg-pink-700/60' }
  }
  if (id.startsWith('bounty') || id === 'bounty_any') {
    return { bg: '/assets/anime-grid/labels/bounty.webp', border: 'border-yellow-400/50', fallback: 'bg-yellow-700/60' }
  }
  return { border: 'border-yellow-400/40', fallback: 'bg-gray-700/60' }
}

function buildDynamicConditions(characters: AnimeCharacter[]): SimpleCondition[] {
  const conditions: SimpleCondition[] = []

  const MIN_GROUP = 4

  // Crew
  const crewMap: Record<string, number> = {}
  characters.forEach(c => { if (c.crew) crewMap[c.crew] = (crewMap[c.crew]||0)+1 })
  Object.entries(crewMap).forEach(([crew, count]) => {
    if (count >= MIN_GROUP) {
      conditions.push({
        id: `crew:${crew}`,
        name: crew,
        description: `Miembros de ${crew}`,
        check: (ch)=> ch.crew === crew,
        category: 'crew'
      })
    }
  })

  // Origin
  const originMap: Record<string, number> = {}
  // Excluir origen 'Unknown' para que no aparezca como categoría
  characters.forEach(c => { if (c.origin && c.origin.toLowerCase() !== 'unknown') originMap[c.origin] = (originMap[c.origin]||0)+1 })
  Object.entries(originMap).forEach(([origin, count]) => {
    if (count >= MIN_GROUP && origin.toLowerCase() !== 'unknown') {
      conditions.push({
        id: `origin:${origin}`,
        name: origin,
        description: `Originarios de ${origin}`,
        check: (ch)=> ch.origin === origin,
        category: 'origin'
      })
    }
  })

  // Bounty thresholds
  const ltThresholds = [50_000_000, 100_000_000, 300_000_000]
  ltThresholds.forEach(th => {
    const count = characters.filter(c => c.bounty !== null && c.bounty! < th).length
    if (count >= MIN_GROUP) {
      conditions.push({
        id: `bounty_lt:${th}`,
        name: `< ${th/1_000_000}M`,
        description: `Recompensa menor a ${th.toLocaleString()}`,
        check: c => c.bounty !== null && c.bounty! < th,
        category: 'bounty_lt'
      })
    }
  })
  const gteThresholds = [300_000_000, 1_000_000_000]
  gteThresholds.forEach(th => {
    const count = characters.filter(c => c.bounty !== null && c.bounty! >= th).length
    if (count >= MIN_GROUP) {
      conditions.push({
        id: `bounty_gte:${th}`,
        name: `≥ ${th/1_000_000}M`,
        description: `Recompensa al menos ${th.toLocaleString()}`,
        check: c => c.bounty !== null && c.bounty! >= th,
        category: 'bounty_gte'
      })
    }
  })

  // Abilities (general)
  const hakiCount = characters.filter(c => (c as any).haki === true || (c as any).hakiTypes?.length > 0).length
  if (hakiCount >= MIN_GROUP) {
    conditions.push({
      id: 'haki',
      name: 'Abilities',
      description: 'Ability Users',
      check: c => (c as any).haki === true || (c as any).hakiTypes?.length > 0,
      category: 'haki'
    })
  }

  // Class user / No Class
  const dfUsers = characters.filter(c => c.devilFruit && c.devilFruit !== 'None').length
  if (dfUsers >= MIN_GROUP) {
    conditions.push({
      id: 'devilFruit',
      name: 'Fruta',
      description: 'Has a class or rank',
      check: c => Boolean(c.devilFruit && c.devilFruit !== 'None'),
      category: 'devilFruit'
    })
  }
  const noDfUsers = characters.filter(c => !c.devilFruit || c.devilFruit === 'None').length
  if (noDfUsers >= MIN_GROUP) {
    conditions.push({
      id: 'noFruit',
      name: 'Sin Fruta',
      description: 'No class assigned',
      check: c => !c.devilFruit || c.devilFruit === 'None',
      category: 'noFruit'
    })
  }

  return conditions
}

// Nuevo pool simplificado de condiciones base (usado sólo como fallback multi)
const SIMPLIFIED_POOL: GridCondition[] = [
  { id: 'crew_any', name: 'Crew', description: 'Misma crew', check: c => Boolean(c.crew) },
  { id: 'origin_any', name: 'Origen', description: 'Mismo origen', check: c => Boolean(c.origin) },
  { id: 'haki_any', name: 'Haki', description: 'Usuario de Haki', check: c => Boolean((c as any).haki === true || (c as any).hakiTypes?.length) },
  { id: 'fruit_any', name: 'Fruta', description: 'Usuario de Fruta', check: c => Boolean(c.devilFruit && c.devilFruit !== 'None') },
  { id: 'bounty_gt_any', name: 'Bounty ≥ 300M', description: 'Recompensa mayor o igual a 300M', check: c => Boolean(c.bounty && c.bounty >= 300_000_000) },
  { id: 'bounty_lt_any', name: 'Bounty < 100M', description: 'Recompensa menor a 100M', check: c => Boolean(c.bounty && c.bounty < 100_000_000) }
]

// Eliminado ALL_COLUMN_CONDITIONS para simplificación

export default function AnimeGridPage() {
  const [characters, setCharacters] = useState<AnimeCharacter[]>([])
  const [variant, setVariant] = useState<GameVariant>('menu')
  const [grid, setGrid] = useState<GridCell[][]>(() => 
    Array(3).fill(null).map(() => Array(3).fill(null).map(() => ({ 
      player: null, 
      character: null, 
      isValid: false 
    })))
  )
  const [selectedCell, setSelectedCell] = useState<{row: number, col: number} | null>(null)
  const [showIncorrectAnimation, setShowIncorrectAnimation] = useState<{row: number, col: number, character: AnimeCharacter} | null>(null)
  const [showPicker, setShowPicker] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [gameState, setGameState] = useState<GameState>({
    mode: 'setup',
    currentPlayer: 'X',
    timeLeft: 30,
    winner: null,
    scores: { X: 0, O: 0 }
  })
  // Timer toggle for multiplayer mode
  const [timerEnabled, setTimerEnabled] = useState(true)
  // Track single-player timing
  const singleStartRef = useRef<number | null>(null)
  const recordedRef = useRef(false)
  
  // Condiciones aleatorias para esta partida
  const [rowConditions, setRowConditions] = useState<GridCondition[]>([])
  const [colConditions, setColConditions] = useState<GridCondition[]>([])
  const { t } = useTranslation()

  const generateRandomConditions = useCallback(() => {
    // LÓGICA MEJORADA: 
    // 1. No repetir categorías del mismo tipo en el mismo eje
    // 2. Preferir casillas con 3+ soluciones, pero permitir algunas con 1-2 (menos frecuentes)
    // 3. Máximo 1 crew, 1 origin, 1 haki, 1 fruit por eje (filas/columnas)
    
    const MIN_GROUP = 3
    const charList = getAllCharacters()
    
    // Clasificador de tipo de fruta
    const classifyFruit = (c: AnimeCharacter): string | null => {
      if (!c.devilFruit) return null
      const f = c.devilFruit.toLowerCase()
      // Monarchs
      if (f.includes('monarch')) return 'Monarch'
      // Rulers
      if (f.includes('ruler')) return 'Ruler'
      // Shadow ranks (Grand Marshal, Shadow Marshal, Shadow Knight, etc.)
      if (f.includes('shadow') || f.includes('grand marshal')) return 'Shadow'
      // National Level
      if (f.includes('national level')) return 'National Level'
      // S-Rank and above
      if (f.includes('s-rank')) return 'S-Rank'
      // Other ranks (A, B, C, D, E)
      return 'Hunter'
    }

    // Construir condiciones por categoría
    type ConditionCategory = 'crew' | 'origin' | 'haki' | 'fruit' | 'bounty'
    interface CategorizedCondition extends GridCondition {
      category: ConditionCategory
    }

    const conditions: CategorizedCondition[] = []
    
    // Crews con suficientes miembros (excluyendo "Unknown")
    const crewCounts: Record<string, number> = {}
    charList.forEach(c => { 
      if (c.crew && c.crew.toLowerCase() !== 'unknown') 
        crewCounts[c.crew] = (crewCounts[c.crew] || 0) + 1
      // Also count former crews
      c.formerCrews?.forEach(fc => {
        if (fc.toLowerCase() !== 'unknown')
          crewCounts[fc] = (crewCounts[fc] || 0) + 1
      })
    })
    Object.entries(crewCounts)
      .filter(([crew, n]) => n >= MIN_GROUP && crew.toLowerCase() !== 'unknown')
      .forEach(([crew]) => {
        conditions.push({
          id: `crew:${crew}`,
          name: `${t('games.ticTacToe.conditionLabels.crew')} ${crew}`,
          description: `Members of ${crew}`,
          // Accept both current crew AND former crews
          check: ch => ch.crew === crew || (ch.formerCrews?.includes(crew) ?? false),
          category: 'crew'
        })
      })

    // Origins con suficientes personajes
    const originCounts: Record<string, number> = {}
    charList.forEach(c => { 
      if (c.origin && c.origin.toLowerCase() !== 'unknown') 
        originCounts[c.origin] = (originCounts[c.origin] || 0) + 1 
    })
    Object.entries(originCounts)
      .filter(([_, n]) => n >= MIN_GROUP)
      .forEach(([origin]) => {
        conditions.push({
          id: `origin:${origin}`,
          name: `${t('games.ticTacToe.conditionLabels.origin')} ${origin}`,
          description: `Born in ${origin}`,
          check: ch => ch.origin === origin,
          category: 'origin'
        })
      })

    // Tipos de Haki individuales
    const hakiTypes = ['armament', 'observation', 'conqueror']
    hakiTypes.forEach(type => {
      const count = charList.filter(c => 
        (c as any).hakiTypes?.map((t: string) => t.toLowerCase()).includes(type)
      ).length
      if (count >= MIN_GROUP) {
        const label = type.charAt(0).toUpperCase() + type.slice(1)
        conditions.push({
          id: `haki:${type}`,
          name: `${t('games.ticTacToe.conditionLabels.haki')} ${label}`,
          description: `Has ${label} Haki`,
          check: ch => (ch as any).hakiTypes?.map((t: string) => t.toLowerCase()).includes(type),
          category: 'haki'
        })
      }
    })

    // Class types
    const fruitTypes = ['Monarch', 'Ruler', 'Shadow', 'National Level', 'S-Rank', 'Hunter']
    fruitTypes.forEach(ft => {
      const count = charList.filter(c => classifyFruit(c) === ft).length
      if (count >= MIN_GROUP) {
        conditions.push({
          id: `fruit:${ft}`,
          name: `${t('games.ticTacToe.conditionLabels.fruit')} ${ft}`,
          description: `${ft} class type`,
          check: ch => classifyFruit(ch) === ft,
          category: 'fruit'
        })
      }
    })

    // Bounty ranges
    const bountyRanges: [number, number | null, string][] = [
      [0, 100_000_000, '< 100M'],
      [100_000_000, 500_000_000, '100M-500M'],
      [500_000_000, 1_000_000_000, '500M-1B'],
      [1_000_000_000, null, '≥ 1B']
    ]
    bountyRanges.forEach(([min, max, label]) => {
      const count = charList.filter(c => {
        if (c.bounty === null) return false
        if (c.bounty < min) return false
        if (max !== null && c.bounty >= max) return false
        return true
      }).length
      if (count >= MIN_GROUP) {
        conditions.push({
          id: `bounty:${label}`,
          name: `${t('games.ticTacToe.conditionLabels.bounty')} ${label}`,
          description: `Bounty ${label}`,
          check: ch => {
            if (ch.bounty === null) return false
            if (ch.bounty < min) return false
            if (max !== null && ch.bounty >= max) return false
            return true
          },
          category: 'bounty'
        })
      }
    })

    // Helper para mezclar
    const shuffle = <T,>(arr: T[]): T[] => [...arr].sort(() => Math.random() - 0.5)

    // Cache de intersecciones
    const intersectionCache = new Map<string, number>()
    const countIntersection = (a: GridCondition, b: GridCondition): number => {
      const key = a.id < b.id ? `${a.id}|${b.id}` : `${b.id}|${a.id}`
      if (!intersectionCache.has(key)) {
        const cnt = charList.filter(ch => a.check(ch) && b.check(ch)).length
        intersectionCache.set(key, cnt)
      }
      return intersectionCache.get(key)!
    }

    // Función para verificar si hay solución con 9 personajes únicos
    const hasUniqueSolution = (rows: GridCondition[], cols: GridCondition[]): boolean => {
      const cells: { candidates: AnimeCharacter[] }[] = []
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          const candidates = charList.filter(ch => rows[r].check(ch) && cols[c].check(ch))
          if (candidates.length === 0) return false
          cells.push({ candidates })
        }
      }
      cells.sort((a, b) => a.candidates.length - b.candidates.length)
      const used = new Set<string>()
      const dfs = (idx: number): boolean => {
        if (idx === cells.length) return true
        for (const ch of cells[idx].candidates) {
          if (used.has(ch.id)) continue
          used.add(ch.id)
          if (dfs(idx + 1)) return true
          used.delete(ch.id)
        }
        return false
      }
      return dfs(0)
    }

    // Función para evaluar calidad de una combinación
    // Retorna: { valid: boolean, score: number, singleSolutionCount: number }
    const evaluateCombination = (rows: CategorizedCondition[], cols: CategorizedCondition[]) => {
      let totalSolutions = 0
      let singleSolutionCount = 0
      let emptyCells = 0
      let goodCells = 0 // celdas con 3-15 soluciones (ni muy fácil ni muy difícil)

      for (const r of rows) {
        for (const c of cols) {
          const cnt = countIntersection(r, c)
          if (cnt === 0) emptyCells++
          else if (cnt <= 2) singleSolutionCount++
          else if (cnt >= 3 && cnt <= 15) goodCells++
          totalSolutions += cnt
        }
      }

      // Penalizar celdas vacías fuertemente
      if (emptyCells > 0) return { valid: false, score: -1, singleSolutionCount: 9 }
      
      // Verificar solución única
      if (!hasUniqueSolution(rows, cols)) return { valid: false, score: -1, singleSolutionCount: 9 }

      // Score: priorizar buenas celdas (3-15), limitar celdas difíciles (1-2)
      // Máximo 2 celdas con solución única/doble
      const score = goodCells * 100 + totalSolutions - (singleSolutionCount > 2 ? singleSolutionCount * 50 : 0)
      
      return { valid: true, score, singleSolutionCount }
    }

    // Función para verificar que no hay categorías repetidas en un eje
    const hasNoDuplicateCategories = (conds: CategorizedCondition[]): boolean => {
      const categories = conds.map(c => c.category)
      return new Set(categories).size === categories.length
    }

    // Función para verificar que categorías mutuamente excluyentes no se cruzan entre ejes
    // (crew en filas + crew en columnas = imposible, igual con origin)
    const hasNoExclusiveCrossings = (rows: CategorizedCondition[], cols: CategorizedCondition[]): boolean => {
      const rowCats = new Set(rows.map(r => r.category))
      const colCats = new Set(cols.map(c => c.category))
      // crew y origin son mutuamente excluyentes (un personaje solo puede tener 1 crew y 1 origin)
      if (rowCats.has('crew') && colCats.has('crew')) return false
      if (rowCats.has('origin') && colCats.has('origin')) return false
      return true
    }

    // List of known IMPOSSIBLE combinations (verified against the database)
    // Power < 100M has no: Ruler's Authority, Shadow, Monarch, Ruler class users
    const isKnownImpossible = (cond1: CategorizedCondition, cond2: CategorizedCondition): boolean => {
      const id1 = cond1.id.toLowerCase()
      const id2 = cond2.id.toLowerCase()
      
      // Low power with rare abilities/classes
      const isBountyLow = (id: string) => id.includes('bounty') && (id.includes('< 100m') || id.includes('< 50m'))
      const isConqueror = (id: string) => id.includes('conqueror') || id.includes('ruler')
      const isZoan = (id: string) => id.includes('shadow') && !id.includes('monarch')
      const isMythicalZoan = (id: string) => id.includes('monarch')
      const isLogia = (id: string) => id.includes('ruler')
      
      if (isBountyLow(id1) && (isConqueror(id2) || isZoan(id2) || isMythicalZoan(id2) || isLogia(id2))) return true
      if (isBountyLow(id2) && (isConqueror(id1) || isZoan(id1) || isMythicalZoan(id1) || isLogia(id1))) return true
      
      return false
    }

    // Verify that no grid cell is impossible
    const hasNoImpossibleCells = (rows: CategorizedCondition[], cols: CategorizedCondition[]): boolean => {
      for (const r of rows) {
        for (const c of cols) {
          if (isKnownImpossible(r, c)) return false
        }
      }
      return true
    }

    // Agrupar condiciones por categoría
    const byCategory: Record<ConditionCategory, CategorizedCondition[]> = {
      crew: shuffle(conditions.filter(c => c.category === 'crew')),
      origin: shuffle(conditions.filter(c => c.category === 'origin')),
      haki: shuffle(conditions.filter(c => c.category === 'haki')),
      fruit: shuffle(conditions.filter(c => c.category === 'fruit')),
      bounty: shuffle(conditions.filter(c => c.category === 'bounty'))
    }

    // Intentar construir filas y columnas con categorías distintas
    // Ideal: 3 categorías diferentes por eje
    const categoryOrder: ConditionCategory[] = shuffle(['crew', 'origin', 'haki', 'fruit', 'bounty'])
    
    let bestRows: CategorizedCondition[] = []
    let bestCols: CategorizedCondition[] = []
    let bestScore = -1
    let attempts = 0
    const maxAttempts = 500

    while (attempts < maxAttempts && bestScore < 500) {
      attempts++
      
      // Seleccionar 3 categorías para filas y 3 para columnas (pueden compartir algunas)
      const shuffledCats = shuffle([...categoryOrder])
      const rowCats = shuffledCats.slice(0, 3)
      const colCats = shuffle([...categoryOrder]).slice(0, 3)

      // Seleccionar una condición de cada categoría
      const rowConds: CategorizedCondition[] = []
      const colConds: CategorizedCondition[] = []

      for (const cat of rowCats) {
        if (byCategory[cat].length > 0) {
          const pick = byCategory[cat][Math.floor(Math.random() * byCategory[cat].length)]
          rowConds.push(pick)
        }
      }

      for (const cat of colCats) {
        if (byCategory[cat].length > 0) {
          // Evitar elegir la misma condición que está en filas
          const available = byCategory[cat].filter(c => !rowConds.find(r => r.id === c.id))
          if (available.length > 0) {
            const pick = available[Math.floor(Math.random() * available.length)]
            colConds.push(pick)
          } else if (byCategory[cat].length > 0) {
            // Si no hay disponibles diferentes, usar cualquiera (raro)
            const pick = byCategory[cat][Math.floor(Math.random() * byCategory[cat].length)]
            colConds.push(pick)
          }
        }
      }

      if (rowConds.length !== 3 || colConds.length !== 3) continue
      if (!hasNoDuplicateCategories(rowConds) || !hasNoDuplicateCategories(colConds)) continue
      // Evitar cruces imposibles (crew x crew, origin x origin)
      if (!hasNoExclusiveCrossings(rowConds, colConds)) continue
      // Evitar combinaciones imposibles conocidas (bounty bajo + conqueror, etc.)
      if (!hasNoImpossibleCells(rowConds, colConds)) continue

      const evaluation = evaluateCombination(rowConds, colConds)
      if (evaluation.valid && evaluation.score > bestScore) {
        // Permitir máximo 2 celdas con 1-2 soluciones
        if (evaluation.singleSolutionCount <= 2) {
          bestScore = evaluation.score
          bestRows = rowConds
          bestCols = colConds
        } else if (bestScore < 0) {
          // Si no tenemos nada mejor, aceptar temporalmente
          bestScore = evaluation.score / 2
          bestRows = rowConds
          bestCols = colConds
        }
      }
    }

    // Fallback si no encontramos buena combinación
    if (bestRows.length !== 3 || bestCols.length !== 3) {
      // Fallback: iterar hasta encontrar una combinación válida
      let fallbackAttempts = 0
      const maxFallbackAttempts = 100
      
      while (fallbackAttempts < maxFallbackAttempts) {
        fallbackAttempts++
        const fallbackPool = shuffle(conditions).slice(0, 6)
        const tryRows = fallbackPool.slice(0, 3) as CategorizedCondition[]
        const tryCols = fallbackPool.slice(3, 6) as CategorizedCondition[]
        
        // Verificar todas las restricciones
        if (!hasNoExclusiveCrossings(tryRows, tryCols)) continue
        if (!hasNoImpossibleCells(tryRows, tryCols)) continue
        
        const eval2 = evaluateCombination(tryRows, tryCols)
        if (eval2.valid) {
          bestRows = tryRows
          bestCols = tryCols
          break
        }
      }
      
      // Si aún no tenemos nada, usar estrategia segura: 
      // Filas de una categoría (crew), columnas de otra (haki/fruit/bounty)
      if (bestRows.length !== 3 || bestCols.length !== 3) {
        // Seleccionar crews para filas (excluyendo "Unknown")
        const validCrews = byCategory.crew.filter(c => !c.id.toLowerCase().includes('unknown'))
        const validHakis = byCategory.haki
        const validFruits = byCategory.fruit
        const validBounties = byCategory.bounty.filter(c => {
          const id = c.id.toLowerCase()
          return !(id.includes('< 100m') || id.includes('< 50m'))
        })
        
        // Combinar categorías seguras para columnas
        const safeColPool = [...validHakis, ...validFruits, ...validBounties]
        
        if (validCrews.length >= 3 && safeColPool.length >= 3) {
          const tryRows2 = shuffle(validCrews).slice(0, 3)
          const tryCol2 = shuffle(safeColPool).slice(0, 3)
          
          const eval3 = evaluateCombination(tryRows2, tryCol2)
          if (eval3.valid) {
            bestRows = tryRows2
            bestCols = tryCol2
          }
        }
        
        // Último recurso: origins para filas, haki/fruit para columnas
        if (bestRows.length !== 3 || bestCols.length !== 3) {
          const validOrigins = byCategory.origin.filter(c => !c.id.toLowerCase().includes('unknown'))
          if (validOrigins.length >= 3 && safeColPool.length >= 3) {
            const tryRows3 = shuffle(validOrigins).slice(0, 3)
            const tryCols3 = shuffle(safeColPool).slice(0, 3)
            
            const eval4 = evaluateCombination(tryRows3, tryCols3)
            if (eval4.valid) {
              bestRows = tryRows3
              bestCols = tryCols3
            }
          }
        }
      }
    }

    // FALLBACK DE EMERGENCIA: Si todavía no hay condiciones válidas, usar condiciones seguras hardcodeadas
    if (bestRows.length !== 3 || bestCols.length !== 3) {
      console.warn('[TicTacToe] Using emergency fallback conditions')
      // Condiciones que siempre tendrán muchos personajes
      const emergencyRows: CategorizedCondition[] = [
        { id: 'haki:armament', name: 'Haki: Armament', description: 'Has Armament Haki', check: ch => (ch as any).hakiTypes?.map((t: string) => t.toLowerCase()).includes('armament'), category: 'haki' },
        { id: 'haki:observation', name: 'Haki: Observation', description: 'Has Observation Haki', check: ch => (ch as any).hakiTypes?.map((t: string) => t.toLowerCase()).includes('observation'), category: 'haki' },
        { id: 'haki:conqueror', name: 'Haki: Conqueror', description: 'Has Conqueror Haki', check: ch => (ch as any).hakiTypes?.map((t: string) => t.toLowerCase()).includes('conqueror'), category: 'haki' },
      ]
      const emergencyCols: CategorizedCondition[] = [
        { id: 'bounty:≥ 1B', name: 'Bounty: ≥ 1B', description: 'Bounty ≥ 1B', check: ch => ch.bounty !== null && ch.bounty >= 1_000_000_000, category: 'bounty' },
        { id: 'bounty:500M-1B', name: 'Bounty: 500M-1B', description: 'Bounty 500M-1B', check: ch => ch.bounty !== null && ch.bounty >= 500_000_000 && ch.bounty < 1_000_000_000, category: 'bounty' },
        { id: 'bounty:100M-500M', name: 'Bounty: 100M-500M', description: 'Bounty 100M-500M', check: ch => ch.bounty !== null && ch.bounty >= 100_000_000 && ch.bounty < 500_000_000, category: 'bounty' },
      ]
      bestRows = emergencyRows
      bestCols = emergencyCols
    }

    setRowConditions(bestRows)
    setColConditions(bestCols)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [t])

  useEffect(() => {
    setCharacters(getAllCharacters())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (characters.length > 0) {
      generateRandomConditions()
    }
  }, [characters, generateRandomConditions])

  // Timer countdown (solo multijugador)
  useEffect(() => {
    if (variant !== 'multi') return
    if (!timerEnabled) return // Skip if timer is disabled
    if (gameState.mode !== 'playing' || gameState.timeLeft <= 0) return

    const timer = setTimeout(() => {
      if (gameState.timeLeft <= 1) {
        switchPlayer()
      } else {
        setGameState(prev => ({ ...prev, timeLeft: prev.timeLeft - 1 }))
      }
    }, 1000)
    return () => clearTimeout(timer)
  }, [gameState.timeLeft, gameState.mode, variant, timerEnabled])

  const checkCharacterValidForCell = (character: AnimeCharacter, row: number, col: number): boolean => {
    if (!rowConditions[row] || !colConditions[col]) return false
    return rowConditions[row].check(character) && colConditions[col].check(character)
  }

  const switchPlayer = () => {
    setGameState(prev => ({
      ...prev,
      currentPlayer: prev.currentPlayer === 'X' ? 'O' : 'X',
      timeLeft: 30
    }))
  }

  const checkWinner = (newGrid: GridCell[][]): Player | 'draw' | null => {
    const flat = newGrid.flat()
    if (variant === 'single') {
      // Victoria single: todas las celdas llenas y válidas
      if (flat.every(c => c.isValid)) return 'X'
      return null
    }
    // Multi: lógica tic tac toe clásica
    const lines = [ [0,1,2],[3,4,5],[6,7,8], [0,3,6],[1,4,7],[2,5,8], [0,4,8],[2,4,6] ]
    for (const [a,b,c] of lines) {
      if (flat[a]?.player && flat[a].player === flat[b]?.player && flat[a].player === flat[c]?.player && flat[a].isValid && flat[b].isValid && flat[c].isValid) {
        return flat[a].player
      }
    }
    if (flat.every(cell => cell.player !== null)) return 'draw'
    return null
  }

  const handleCellClick = (row: number, col: number) => {
  if (gameState.mode !== 'playing') return
  if (grid[row][col].player) return
    
    setSelectedCell({ row, col })
    setShowPicker(true)
  }

  const handleCharacterSelect = (character: AnimeCharacter) => {
    if (!selectedCell || gameState.mode !== 'playing') return
    
    const { row, col } = selectedCell
    const isValid = checkCharacterValidForCell(character, row, col)
    
    if (isValid) {
      // Si es correcto, colocar el personaje y marcar la casilla como del jugador actual
      const newGrid = [...grid]
      newGrid[row][col] = { player: variant==='single' ? 'X' : gameState.currentPlayer, character, isValid: true }
      setGrid(newGrid)
      
      // Verificar ganador
      const winner = checkWinner(newGrid)
      if (winner) {
        setGameState(prev => ({
          ...prev,
          mode: 'finished',
          winner,
          scores: variant==='single' ? prev.scores : (winner !== 'draw' ? { ...prev.scores, [winner]: prev.scores[winner] + 1 } : prev.scores)
        }))
      } else {
        if (variant === 'multi') switchPlayer()
      }
      
      setShowPicker(false)
      setSelectedCell(null)
      setSearchTerm('')
    } else {
      // Si es incorrecto, mostrar animación de error
  setShowIncorrectAnimation({ row, col, character })
  console.log(`❌ ${gameState.currentPlayer} falló con ${character.name} en [${row}, ${col}]`)
      
      // Ocultar el picker inmediatamente
      setShowPicker(false)
      setSelectedCell(null)
      setSearchTerm('')
      
      // Después de 1.5 segundos, quitar la animación y cambiar turno
      setTimeout(() => {
        setShowIncorrectAnimation(null)
        if (variant==='multi') switchPlayer()
      }, 1500)
    }
  }

  const startNewGame = () => {
    setGrid(Array(3).fill(null).map(() => Array(3).fill(null).map(() => ({ 
      player: null, 
      character: null, 
      isValid: false 
    }))))
    generateRandomConditions()
    setGameState(prev => ({
      ...prev,
      mode: 'playing',
      currentPlayer: 'X',
      timeLeft: 30,
      winner: null
    }))
    if (variant==='single') {
      singleStartRef.current = performance.now()
      recordedRef.current = false
    }
  }

  const resetScores = () => {
    setGameState(prev => ({
      ...prev,
      mode: 'setup',
      scores: { X: 0, O: 0 },
      winner: null
    }))
  }

  // Personajes ya usados en el tablero (unicidad)
  const usedCharacterIds = new Set<string>(
    grid.flat().filter(c => c.character).map(c => c.character!.id)
  )

  const filteredCharacters = characters.filter(char =>
    char.name.toLowerCase().includes(searchTerm.toLowerCase()) && !usedCharacterIds.has(char.id)
  )

  // Auto-start game when leaving menu (removes need for Start / New Game buttons)
  useEffect(() => {
    if (variant !== 'menu' && gameState.mode === 'setup') {
      startNewGame()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variant, gameState.mode])

  // Record completion for single-player (winner X means grid solved)
  useEffect(() => {
    if (variant==='single' && gameState.winner === 'X' && !recordedRef.current) {
      const start = singleStartRef.current
      if (start) {
        const elapsed = performance.now() - start
  try { recordTicTacToeSingleSession(Math.round(elapsed), true); console.debug('[AnimeGrid] single session recorded', { elapsedMs: Math.round(elapsed) }) } catch {}
      }
      recordedRef.current = true
    }
  }, [gameState.winner, variant])

  return (
    <>
      <style jsx>{`
        @keyframes shake {
          0%, 20%, 40%, 60%, 80% { transform: translateX(0) }
          10%, 30%, 50%, 70% { transform: translateX(-8px) }
          15%, 35%, 55%, 75% { transform: translateX(8px) }
        }
        .shake {
          animation: shake 0.6s ease-in-out;
        }
      `}</style>
      
      <div className="min-h-screen text-emerald-100 relative">
        {/* Remove local gradient/SVG background to show global wallpaper; add subtle dark overlay for readability */}
        <div className="fixed inset-0 pointer-events-none bg-gradient-to-b from-black/65 via-black/55 to-black/70 -z-10" />
        {/* Header */}
        <div className="border-b border-emerald-700/40 bg-[#071a0c]/70 backdrop-blur-sm sticky top-0 z-40 shadow-lg shadow-black/40">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Link 
                  href="/"
                  className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  <ArrowLeft className="w-5 h-5" />
                  {t('common.home')}
                </Link>
                <h1 className="text-2xl font-extrabold tracking-wide bg-gradient-to-r from-emerald-300 via-green-300 to-emerald-400 bg-clip-text text-transparent drop-shadow">{t('games.ticTacToe.fullTitle')}</h1>
              </div>
              <div className="flex gap-2">
                {variant !== 'menu' && (
                  <button
                    onClick={startNewGame}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-br from-emerald-500 via-green-500 to-emerald-600 text-black font-semibold shadow shadow-black/40 hover:brightness-110 transition"
                  >
                    <RotateCcw className="w-4 h-4" />
                    {t('common.newGame')}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Fondo propio eliminado para mostrar wallpaper global */}
        <div className="relative z-10 max-w-6xl mx-auto p-6">
        {variant==='menu' && (
          <div className="flex items-center justify-center min-h-[60vh] py-8 sm:py-32">
            <div className="flex flex-col gap-4 sm:gap-10 justify-center items-center w-full px-4">
              <button
                onClick={()=>{setVariant('single'); setGameState(p=>({...p, mode:'setup'})); generateRandomConditions();}}
                className="group relative px-6 sm:px-10 py-6 sm:py-9 rounded-2xl sm:rounded-[2rem] w-full max-w-xs sm:w-72 shadow-2xl border border-emerald-900/30 bg-gradient-to-br from-emerald-200 via-emerald-100 to-emerald-300 text-stone-800 font-semibold tracking-wide transition-all hover:brightness-110 hover:shadow-[0_0_0_3px_rgba(0,0,0,0.25)] before:absolute before:inset-0 before:rounded-2xl sm:before:rounded-[2rem] before:pointer-events-none before:bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.55),rgba(255,255,255,0)_60%)]">
                <span className="text-2xl sm:text-3xl font-serif block mb-2 sm:mb-3 drop-shadow-sm">{t('games.ticTacToe.solo')}</span>
                <span className="text-[10px] sm:text-xs uppercase tracking-wider font-bold rounded-md px-2 py-1 bg-emerald-600/20 border border-emerald-800/30 text-amber-900/80 inline-block mb-2 sm:mb-3 shadow-inner">{t('games.ticTacToe.classic')}</span>
                <span className="text-xs sm:text-sm leading-snug text-stone-700 font-medium block">{t('games.ticTacToe.fillAllCells')}</span>
              </button>
              <button
                onClick={()=>{setVariant('multi'); setGameState(p=>({...p, mode:'setup'})); generateRandomConditions();}}
                className="group relative px-6 sm:px-10 py-6 sm:py-9 rounded-2xl sm:rounded-[2rem] w-full max-w-xs sm:w-72 shadow-2xl border border-teal-900/30 bg-gradient-to-br from-teal-100 via-emerald-100 to-teal-200 text-teal-900 font-semibold tracking-wide transition-all hover:brightness-110 hover:shadow-[0_0_0_3px_rgba(0,0,0,0.25)] before:absolute before:inset-0 before:rounded-2xl sm:before:rounded-[2rem] before:pointer-events-none before:bg-[radial-gradient(circle_at_70%_65%,rgba(255,255,255,0.5),rgba(255,255,255,0)_60%)]">
                <span className="text-2xl sm:text-3xl font-serif block mb-2 sm:mb-3 drop-shadow-sm">{t('games.ticTacToe.versus')}</span>
                <span className="text-[10px] sm:text-xs uppercase tracking-wider font-bold rounded-md px-2 py-1 bg-emerald-600/20 border border-emerald-800/30 text-emerald-900/80 inline-block mb-2 sm:mb-3 shadow-inner">{t('games.ticTacToe.timerOptional')}</span>
                <span className="text-xs sm:text-sm leading-snug text-teal-800 font-medium block">{t('games.ticTacToe.firstValidWins')}</span>
              </button>
            </div>
          </div>
        )}
  {/* Removed top navigation/buttons as requested */}

        {variant!=='menu' && variant==='multi' && (
          <div className="flex items-center gap-6 mb-6 bg-gray-800 px-6 py-4 rounded-xl border-2 border-yellow-600 justify-center flex-wrap">
            <div className="flex items-center gap-3">
              <Users className="w-6 h-6 text-blue-400" />
              <span className="text-lg font-bold">X: <span className="text-blue-400">{gameState.scores.X}</span></span>
            </div>
            <div className="w-px h-8 bg-gray-600" />
            <div className="flex items-center gap-3">
              <Users className="w-6 h-6 text-red-400" />
              <span className="text-lg font-bold">O: <span className="text-red-400">{gameState.scores.O}</span></span>
            </div>
            {gameState.mode==='playing' && (
              <div className={`ml-6 flex items-center gap-2 px-4 py-2 rounded-lg border ${gameState.currentPlayer==='X' ? 'bg-blue-900 border-blue-500' : 'bg-red-900 border-red-500'}`}>
                <Clock className="w-5 h-5" />
                <span className="font-bold text-sm">{t('games.ticTacToe.turn', { player: gameState.currentPlayer })} {timerEnabled ? `${gameState.timeLeft}s` : '∞'}</span>
              </div>
            )}
            {/* Timer toggle button */}
            <button
              onClick={() => setTimerEnabled(!timerEnabled)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-colors font-bold text-sm ${
                timerEnabled 
                  ? 'bg-emerald-700 border-emerald-500 text-emerald-100 hover:bg-emerald-600' 
                  : 'bg-gray-700 border-gray-500 text-gray-300 hover:bg-gray-600'
              }`}
              title={timerEnabled ? `${t('games.ticTacToe.timerOn')}` : `${t('games.ticTacToe.timerOff')}`}
            >
              <Clock className="w-4 h-4" />
              {timerEnabled ? t('games.ticTacToe.timerOn') : t('games.ticTacToe.timerOff')}
            </button>
            <button onClick={resetScores} className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors font-bold text-sm shadow-lg">
              <X className="w-5 h-5" /> {t('games.ticTacToe.reset')}
            </button>
          </div>
        )}

  {/* Winner Announcement */}
  {variant!=='menu' && gameState.winner && (
          <div className="text-center mb-8">
            <div className={`inline-block px-8 py-4 rounded-2xl border-2 shadow-2xl ${
              gameState.winner === 'draw' 
                ? 'bg-gray-700 border-gray-400 text-gray-200' 
                : gameState.winner === 'X'
                  ? 'bg-blue-700 border-blue-400 text-blue-100'
                  : 'bg-red-700 border-red-400 text-red-100'
            }`}>
              <h2 className="text-3xl font-bold mb-2">
                {gameState.winner === 'draw' 
                  ? t('games.ticTacToe.draw') 
                  : t('games.ticTacToe.playerWins', { player: gameState.winner })}
              </h2>
              <p className="text-lg">
                {gameState.winner === 'draw' 
                  ? t('games.ticTacToe.drawMessage') 
                  : t('games.ticTacToe.winMessage')}
              </p>
            </div>
          </div>
        )}

  {/* Grid Container */}
  {variant!=='menu' && (
          <div className="flex justify-center mb-8 px-2 sm:px-0 overflow-x-auto">
          <div className="bg-gray-900/80 backdrop-blur-sm p-3 sm:p-8 rounded-2xl sm:rounded-3xl shadow-2xl border border-yellow-500/30 min-w-fit">
            
            {/* Column Headers */}
            {gameState.mode !== 'setup' && colConditions.length > 0 && (
              <div className="grid grid-cols-4 gap-1.5 sm:gap-3 mb-3 sm:mb-6">
                <div className="w-[72px] sm:w-32"></div>
                {colConditions.map((condition, index) => {
                  const theme = getHeaderTheme(condition)
                  return (
                    <div key={index} className="w-[72px] h-[72px] sm:w-32 sm:h-32 flex items-center justify-center">
                      <div
                        className={`relative overflow-hidden text-white px-1.5 sm:px-4 py-1 sm:py-2 rounded-lg sm:rounded-xl font-bold text-[8px] sm:text-sm shadow-lg border ${theme.border} w-full h-full flex items-center justify-center text-center ${!theme.bg ? theme.fallback : ''}`}
                        style={theme.bg ? { backgroundImage:`url(${theme.bg})`, backgroundSize:'cover', backgroundPosition:'center' } : undefined}
                      >
                        <div className="absolute inset-0 bg-black/35" />
                        <span className="relative z-10 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] leading-tight">{condition.name}</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}

            {/* Grid Rows */}
            <div className="space-y-1.5 sm:space-y-3">
              {grid.map((row, rowIndex) => (
                <div key={rowIndex} className="grid grid-cols-4 gap-1.5 sm:gap-3 items-center">
                  
                  {/* Row Header */}
                  {gameState.mode !== 'setup' && rowConditions.length > 0 && (
                    <div className="w-[72px] h-[72px] sm:w-32 sm:h-32 flex items-center justify-center">
                      {(() => { const theme = getHeaderTheme(rowConditions[rowIndex]); return (
                        <div
                          className={`relative overflow-hidden text-white px-1.5 sm:px-4 py-1 sm:py-2 rounded-lg sm:rounded-xl font-bold text-[8px] sm:text-sm shadow-lg border ${theme.border} w-full h-full flex items-center justify-center text-center ${!theme.bg ? theme.fallback : ''}`}
                          style={theme.bg ? { backgroundImage:`url(${theme.bg})`, backgroundSize:'cover', backgroundPosition:'center' } : undefined}
                        >
                          <div className="absolute inset-0 bg-black/35" />
                          <span className="relative z-10 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] leading-tight">{rowConditions[rowIndex]?.name}</span>
                        </div>
                      )})()}
                    </div>
                  )}

                  {/* Grid Cells */}
                  {row.map((cell, colIndex) => {
                    // Verificar si esta casilla está mostrando animación de error
                    const isShowingError = showIncorrectAnimation?.row === rowIndex && showIncorrectAnimation?.col === colIndex
                    const displayCharacter = isShowingError ? showIncorrectAnimation.character : cell.character
                    
                    return (
                      <div
                        key={colIndex}
                        onClick={() => handleCellClick(rowIndex, colIndex)}
                        className={`
                          w-[72px] h-[72px] sm:w-32 sm:h-32 rounded-xl sm:rounded-2xl cursor-pointer
                          flex flex-col items-center justify-center
                          transition-all duration-300 hover:scale-105
                          border-2 shadow-lg relative overflow-hidden
                          ${isShowingError ? 'shake bg-gradient-to-br from-red-600 to-red-700 border-red-400 shadow-red-500/50' :
                            gameState.mode === 'setup' 
                              ? 'bg-gray-700 border-gray-500 hover:border-gray-400' 
                              : cell.player 
                                ? (cell.isValid 
                                  ? 'bg-gradient-to-br from-green-600 to-green-700 border-green-400 shadow-green-500/25' 
                                  : 'bg-gradient-to-br from-red-600 to-red-700 border-red-400 shadow-red-500/25') 
                                : 'bg-gradient-to-br from-purple-800 to-purple-900 border-purple-600/70 hover:border-yellow-400 hover:shadow-yellow-500/25'
                          }
                        `}
                      >
                        {/* Player Symbol */}
                        {cell.player && variant==='multi' && !isShowingError && (
                          <div className={`absolute top-1 right-1 sm:top-2 sm:right-2 w-5 h-5 sm:w-7 sm:h-7 rounded-full flex items-center justify-center font-bold text-[10px] sm:text-sm border ${
                            cell.player === 'X' 
                              ? 'bg-blue-500 text-white border-blue-300 shadow-lg' 
                              : 'bg-red-500 text-white border-red-300 shadow-lg'
                          }`}>
                            {cell.player}
                          </div>
                        )}

                        {/* Error indicator para animación */}
                        {isShowingError && (
                          <div className="absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center font-bold text-sm bg-red-600 text-white border-red-300 shadow-lg">
                            ❌
                          </div>
                        )}

                        {/* Character Content */}
                        {displayCharacter ? (
                          <div className={`relative w-full h-full flex flex-col items-center ${variant==='single' ? 'pt-1 pb-1 px-1' : 'p-1 sm:p-3'} text-center`}>
                            <div className={`flex-1 flex items-center justify-center w-full ${variant==='single' ? 'mb-1' : ''}`}>
                              {displayCharacter.imageUrl ? (
                                <Image
                                  src={displayCharacter.imageUrl}
                                  alt={displayCharacter.name}
                                  width={96}
                                  height={96}
                                  className={`${variant==='single' ? 'w-full h-full rounded-lg object-cover' : 'w-10 h-10 sm:w-14 sm:h-14 rounded-full object-cover'} border-2 border-white shadow-md`}
                                  onError={(e:any) => { e.currentTarget.style.display='none' }}
                                />
                              ) : (
                                <div className={`${variant==='single' ? 'w-full h-full rounded-lg' : 'w-10 h-10 sm:w-14 sm:h-14 rounded-full'} bg-gray-600 border-2 border-white shadow-md flex items-center justify-center`}>
                                  <span className="text-sm sm:text-lg">⚔️</span>
                                </div>
                              )}
                            </div>
                            <div className="h-3 sm:h-4 w-full flex items-center justify-center">
                              <span className="text-[8px] sm:text-[10px] font-bold text-white leading-tight max-w-full truncate px-0.5 sm:px-1">{displayCharacter.name}</span>
                            </div>
                          </div>
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center relative select-none">
                            {gameState.mode === 'setup' ? (
                              <>
                                <div className="text-xl sm:text-3xl mb-1">🎯</div>
                                <div className="text-[10px] sm:text-xs text-gray-300 font-semibold">Listo</div>
                              </>
                            ) : (
                              <div
                                className="absolute inset-0"
                                style={{
                                  backgroundImage: 'url(/assets/anime-grid/labels/question.webp)',
                                  backgroundSize: 'cover',
                                  backgroundPosition: 'center',
                                  backgroundRepeat: 'no-repeat'
                                }}
                              />
                            )}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              ))}
            </div>
          </div>
  </div>
  )}

        {/* Character Picker Modal */}
        {showPicker && (
          <div className="fixed inset-0 bg-black/75 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-800 rounded-3xl p-7 max-w-3xl w-full max-h-[80vh] overflow-hidden flex flex-col border-2 border-yellow-600 shadow-2xl relative">

              {selectedCell && (
                <div className="mb-4 p-4 bg-purple-900/30 rounded-lg border border-purple-600 relative">
                  <button onClick={()=>setShowPicker(false)} aria-label="Close" className="absolute top-2 right-2 w-7 h-7 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-purple-200 hover:text-white border border-white/20 text-xs font-bold transition">
                    <X className="w-4 h-4" />
                  </button>
                  <p className="text-sm text-center text-white font-medium">
                    <span className="font-bold text-orange-400">{rowConditions[selectedCell.row]?.name}</span>
                    {' + '}
                    <span className="font-bold text-blue-400">{colConditions[selectedCell.col]?.name}</span>
                  </p>
                  {variant==='multi' && (
                    <p className="text-xs text-center text-gray-300 mt-1">
                      {t('games.ticTacToe.timeLeft')} <span className="font-bold text-yellow-400">{gameState.timeLeft}s</span>
                    </p>
                  )}
                  {(() => {
                    const validCharacters = characters.filter(char => 
                      checkCharacterValidForCell(char, selectedCell.row, selectedCell.col)
                    )
                    return (
                      <p className="text-xs text-center text-green-300 mt-1">
                        {t('games.ticTacToe.validCharacters')} <span className="font-bold">{validCharacters.length}</span>
                      </p>
                    )
                  })()}
                </div>
              )}

              <div className="relative mb-4">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-yellow-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder={t('games.ticTacToe.search')}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-6 py-3 bg-gray-700/80 border-2 border-gray-600 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-yellow-400 text-base font-medium shadow-inner"
                />
              </div>

              <div className="flex-1 overflow-y-auto rounded-md">
                {searchTerm.trim().length < 2 ? (
                  <div className="h-full flex items-center justify-center text-gray-500 text-xs font-medium tracking-wide">{t('games.ticTacToe.typeAtLeast2')}</div>
                ) : (
                  <ul className="divide-y divide-gray-700/60">
                    {filteredCharacters.slice(0,150).map(character => (
                      <li key={character.name}>
                        <button
                          onClick={() => handleCharacterSelect(character)}
                          className="w-full flex items-center gap-4 px-4 py-3 hover:bg-gray-700/60 transition-colors text-left"
                        >
                          {character.imageUrl ? (
                            <Image
                              src={character.imageUrl}
                              alt={character.name}
                              width={48}
                              height={48}
                              className="w-12 h-12 object-cover rounded-lg border-2 border-gray-600 shadow"
                              onError={(e:any)=>{e.currentTarget.style.display='none'}}
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-lg bg-gray-600 flex items-center justify-center border-2 border-gray-500">⚔️</div>
                          )}
                          <span className="font-semibold text-white text-sm tracking-wide">{character.name}</span>
                        </button>
                      </li>
                    ))}
                    {filteredCharacters.length === 0 && (
                      <li className="px-4 py-6 text-center text-gray-400 text-sm">{t('games.ticTacToe.noResults')}</li>
                    )}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}

  {/* Rules section removed per request */}
        </div>
      </div>
    </>
  )
}
