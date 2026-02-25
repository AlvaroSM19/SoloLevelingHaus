'use client';
import React, { useState, useEffect, useRef } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import { recordGameSession } from '@/lib/progress';
import Image from 'next/image';
import { getGif } from '@/lib/gif-cache';
import { preloadGifs } from '@/lib/preload-gifs';
import { useAuth } from '@/lib/useAuth';
import { fetchServerProgress } from '@/lib/progress';
import { useTranslation } from 'react-i18next';

// Modelo de datos para una categoría y sus elementos
export interface TapOneElement {
  name: string;
  image: string; // ruta relativa a public
}

export interface TapOneCategory {
  id: string;
  label: string;
  elements: TapOneElement[];
}


// Solo Leveling categorías y elementos (ordenados de mejor a peor)
// Images use existing character portraits from /images/characters/
const categories: TapOneCategory[] = [
  {
    id: 'power', label: 'Power', elements: [
      { name: 'Sung Jinwoo', image: '/images/characters/sl-jinwoo.webp' },
      { name: 'Thomas Andre', image: '/images/characters/sl-thomas.webp' },
      { name: 'Go Gunhee', image: '/images/characters/sl-gunhee.webp' },
      { name: 'Liu Zhigang', image: '/images/characters/sl-liuzhigang.webp' },
      { name: 'Cha Hae-In', image: '/images/characters/sl-haein.webp' },
      { name: 'Baek Yoonho', image: '/images/characters/sl-baek.webp' },
      { name: 'Choi Jong-In', image: '/images/characters/sl-jongin.webp' },
      { name: 'Yoo Jinho', image: '/images/characters/sl-jinho.webp' },
      { name: 'Sung Jinah', image: '/images/characters/sl-jinah.webp' },
    ]
  },
  {
    id: 'abilities', label: 'Abilities', elements: [
      { name: 'Shadow Extraction', image: '/images/characters/sl-jinwoo.webp' },
      { name: 'Rulers Authority', image: '/images/characters/sl-ruler1.webp' },
      { name: 'Domain Expansion', image: '/images/characters/sl-antares.webp' },
      { name: 'Sword Mastery', image: '/images/characters/sl-igris.webp' },
      { name: 'Fire Magic', image: '/images/characters/sl-jongin.webp' },
      { name: 'Mana Sensing', image: '/images/characters/sl-haein.webp' },
      { name: 'Shield Mastery', image: '/images/characters/sl-tank.webp' },
      { name: 'Healing Light', image: '/images/characters/sl-selner.webp' },
      { name: 'Stealth', image: '/images/characters/sl-esil.webp' },
    ]
  },
  {
    id: 'rank', label: 'Rank', elements: [
      { name: 'National Level', image: '/images/characters/sl-jinwoo.webp' },
      { name: 'S-Rank', image: '/images/characters/sl-thomas.webp' },
      { name: 'A-Rank', image: '/images/characters/sl-haein.webp' },
      { name: 'B-Rank', image: '/images/characters/sl-baek.webp' },
      { name: 'C-Rank', image: '/images/characters/sl-park.webp' },
      { name: 'D-Rank', image: '/images/characters/sl-kim.webp' },
      { name: 'E-Rank', image: '/images/characters/sl-jinho.webp' },
      { name: 'Reawakened', image: '/images/characters/sl-ilhwan.webp' },
      { name: 'Civilian', image: '/images/characters/sl-jinah.webp' },
    ]
  },
  {
    id: 'mentors', label: 'Mentors', elements: [
      { name: 'The System', image: '/images/characters/sl-system.webp' },
      { name: 'Ashborn', image: '/images/characters/sl-ashborn.webp' },
      { name: 'Go Gunhee', image: '/images/characters/sl-gunhee.webp' },
      { name: 'Sung Ilhwan', image: '/images/characters/sl-ilhwan.webp' },
      { name: 'Norma Selner', image: '/images/characters/sl-selner.webp' },
      { name: 'Esil Radiru', image: '/images/characters/sl-esil.webp' },
      { name: 'Kandiaru', image: '/images/characters/sl-kandiaru.webp' },
      { name: 'Sangshik Yoo', image: '/images/characters/sl-song.webp' },
      { name: 'Doctor', image: '/images/characters/sl-lim.webp' },
    ]
  },
  {
    id: 'monarchs', label: 'Monarchs', elements: [
      { name: 'Antares', image: '/images/characters/sl-antares.webp' },
      { name: 'Ashborn', image: '/images/characters/sl-ashborn.webp' },
      { name: 'Baran', image: '/images/characters/sl-baran.webp' },
      { name: 'Legia', image: '/images/characters/sl-legia.webp' },
      { name: 'Querehsha', image: '/images/characters/sl-querehsha.webp' },
      { name: 'Tarnak', image: '/images/characters/sl-tarnak.webp' },
      { name: 'Yogumunt', image: '/images/characters/sl-yogumunt.webp' },
      { name: 'Rakan', image: '/images/characters/sl-rakan.webp' },
    ]
  },
  {
    id: 'shadows', label: 'Shadows', elements: [
      { name: 'Igris', image: '/images/characters/sl-igris.webp' },
      { name: 'Beru', image: '/images/characters/sl-beru.webp' },
      { name: 'Bellion', image: '/images/characters/sl-bellion.webp' },
      { name: 'Tank', image: '/images/characters/sl-tank.webp' },
      { name: 'Iron', image: '/images/characters/sl-iron.webp' },
      { name: 'Greed', image: '/images/characters/sl-greed.webp' },
      { name: 'Tusk', image: '/images/characters/sl-tusk.webp' },
      { name: 'Kaisel', image: '/images/characters/sl-kaisel.webp' },
      { name: 'Fang', image: '/images/characters/sl-greed.webp' },
    ]
  },
  {
    id: 'bosses', label: 'Bosses', elements: [
      { name: 'Statue of God', image: '/images/characters/sl-statueofgod.webp' },
      { name: 'Ant Queen', image: '/images/characters/sl-antqueen.webp' },
      { name: 'Igris Boss', image: '/images/characters/sl-igris-boss.webp' },
      { name: 'Vulcan', image: '/images/characters/sl-vulcan.webp' },
      { name: 'Baruka', image: '/images/characters/sl-baruka.webp' },
      { name: 'Kargalgan', image: '/images/characters/sl-kargalgan.webp' },
      { name: 'Cerberus', image: '/images/characters/sl-kargalgan.webp' },
      { name: 'Spider Queen', image: '/images/characters/sl-baruka.webp' },
      { name: 'Ice Bear', image: '/images/characters/sl-vulcan.webp' },
    ]
  },
  {
    id: 'rulers', label: 'Rulers', elements: [
      { name: 'Ruler of Light', image: '/images/characters/sl-ruler1.webp' },
      { name: 'Ruler of Destruction', image: '/images/characters/sl-ruler2.webp' },
      { name: 'Ruler of Beginning', image: '/images/characters/sl-ashborn.webp' },
      { name: 'Ruler of Waves', image: '/images/characters/sl-ruler1.webp' },
      { name: 'Ruler of Iron Body', image: '/images/characters/sl-ruler2.webp' },
      { name: 'Ruler of Beastly Fang', image: '/images/characters/sl-ruler1.webp' },
      { name: 'Ruler of Tranquility', image: '/images/characters/sl-ruler2.webp' },
      { name: 'Ruler of Frost', image: '/images/characters/sl-ruler1.webp' },
      { name: 'Ruler of Shadows', image: '/images/characters/sl-ashborn.webp' },
    ]
  },
  {
    id: 'guilds', label: 'Guilds', elements: [
      { name: 'Ahjin Guild', image: '/images/characters/sl-jinwoo.webp' },
      { name: 'Hunters Guild', image: '/images/characters/sl-haein.webp' },
      { name: 'Korean Association', image: '/images/characters/sl-gunhee.webp' },
      { name: 'Japanese Association', image: '/images/characters/sl-goto.webp' },
      { name: 'US Bureau', image: '/images/characters/sl-adam.webp' },
      { name: 'Chinese Association', image: '/images/characters/sl-liuzhigang.webp' },
      { name: 'White Tiger Guild', image: '/images/characters/sl-baek.webp' },
      { name: 'Fame Guild', image: '/images/characters/sl-mah.webp' },
      { name: 'Fiend Guild', image: '/images/characters/sl-dongsu.webp' },
    ]
  },
  {
    id: 'gates', label: 'Gates', elements: [
      { name: 'S-Rank Gate', image: '/images/characters/sl-jinwoo.webp' },
      { name: 'A-Rank Gate', image: '/images/characters/sl-thomas.webp' },
      { name: 'B-Rank Gate', image: '/images/characters/sl-baek.webp' },
      { name: 'Red Gate', image: '/images/characters/sl-goto.webp' },
      { name: 'Double Dungeon', image: '/images/characters/sl-statueofgod.webp' },
      { name: 'Demon Castle', image: '/images/characters/sl-baran.webp' },
      { name: 'Jeju Island', image: '/images/characters/sl-antqueen.webp' },
      { name: 'Cartenon Temple', image: '/images/characters/sl-ashborn.webp' },
      { name: 'Kamish Gate', image: '/images/characters/sl-adam.webp' },
    ]
  },
];


// Spin timing: cards spin showing a cover for a random duration, then reveal character
const SPIN_MIN = 2000; // fixed 2s
const SPIN_MAX = 2000; // fixed 2s to keep total spin at 2 seconds
const REVEAL_READY_DELAY = 120; // small delay after assigning indices before enabling selection
// Animated transition per category (put files in public/images/tapone/transition)
// Mapping requested: gf1 = power, gf2 = abilities, gf3 = abilities, gf4 = mentors, gf5 = monarchs,
// gf6 = shadows, gf7 = bosses, gf8 = rulers, gf9 = guilds, gf10 = gates
const TRANSITION_OVERLAYS: Record<string, string> = {
  power: '/images/tapone/card-cover.svg',
  strength: '/images/tapone/card-cover.svg',
  abilities: '/images/tapone/card-cover.svg',
  mentors: '/images/tapone/card-cover.svg',
  monarchs: '/images/tapone/card-cover.svg',
  shadows: '/images/tapone/card-cover.svg',
  bosses: '/images/tapone/card-cover.svg',
  'rulers': '/images/tapone/card-cover.svg',
  guilds: '/images/tapone/card-cover.svg',
  gates: '/images/tapone/card-cover.svg',
};
const TRANSITION_OVERLAY_LIST: string[] = [
  TRANSITION_OVERLAYS.power,
  TRANSITION_OVERLAYS.strength,
  TRANSITION_OVERLAYS.abilities,
  TRANSITION_OVERLAYS.mentors,
  TRANSITION_OVERLAYS.monarchs,
  TRANSITION_OVERLAYS.shadows,
  TRANSITION_OVERLAYS.bosses,
  TRANSITION_OVERLAYS['rulers'],
  TRANSITION_OVERLAYS.guilds,
  TRANSITION_OVERLAYS.gates,
];

// Control whether the game auto-restarts in the background while the results poster is open.
// Disabled to avoid loops when closing the poster.
const AUTO_RESTART_AFTER_RESULTS = false;

// Utility to warm a list of images (decode if supported)
const warmImages = async (urls: string[], priority: 'high' | 'low' = 'low') => {
  if (typeof window === 'undefined') return;
  const decodes: Promise<void>[] = [];
  for (const u of urls) {
    const img = new window.Image();
    try { (img as any).fetchPriority = priority; } catch {}
    img.decoding = 'async';
    img.src = u;
    if (typeof (img as any).decode === 'function') {
      decodes.push((img as any).decode().then(() => undefined).catch(() => undefined));
    }
  }
  // Wait for first to decode or 200ms, whichever comes first
  await Promise.race([
    Promise.all(decodes),
    new Promise<void>(resolve => setTimeout(resolve, 200)),
  ]);
};

// Rank info type and lookup table
type RankInfo = { title: string; bountyValue: number; rank: number };

const RANKS: RankInfo[] = [
  { rank: 1, title: '#1 SHADOW MONARCH', bountyValue: 25_000_000_000 },
  { rank: 2, title: '#2 ABSOLUTE BEING', bountyValue: 15_000_000_000 },
  { rank: 3, title: '#3 MONARCH', bountyValue: 10_000_000_000 },
  { rank: 4, title: '#4 RULER', bountyValue: 8_000_000_000 },
  { rank: 5, title: '#5 NATIONAL LEVEL', bountyValue: 6_000_000_000 },
  { rank: 6, title: '#6 NATION PROTECTOR', bountyValue: 4_500_000_000 },
  { rank: 7, title: '#7 SUPREME S-RANK', bountyValue: 3_500_000_000 },
  { rank: 8, title: '#8 ELITE S-RANK', bountyValue: 2_800_000_000 },
  { rank: 9, title: '#9 S-RANK HUNTER', bountyValue: 2_200_000_000 },
  { rank: 10, title: '#10 A-RANK ELITE', bountyValue: 1_800_000_000 },
  { rank: 11, title: '#11 A-RANK HUNTER', bountyValue: 1_400_000_000 },
  { rank: 12, title: '#12 B-RANK HUNTER', bountyValue: 1_000_000_000 },
  { rank: 13, title: '#13 C-RANK HUNTER', bountyValue: 750_000_000 },
  { rank: 14, title: '#14 D-RANK HUNTER', bountyValue: 500_000_000 },
  { rank: 15, title: '#15 E-RANK HUNTER', bountyValue: 300_000_000 },
  { rank: 16, title: '#16 AWAKENED ROOKIE', bountyValue: 150_000_000 },
  { rank: 17, title: '#17 GUILD MEMBER', bountyValue: 80_000_000 },
  { rank: 18, title: '#18 ROOKIE HUNTER', bountyValue: 30_000_000 },
  { rank: 19, title: '#19 WEAK HUNTER', bountyValue: 5_000_000 },
  { rank: 20, title: '#20 E-RANK PORTER', bountyValue: 100_000 },
];

const getRankInfoByRankNumber = (rank: number): RankInfo => {
  return RANKS[Math.min(Math.max(rank, 1), 20) - 1];
};

const TapOneGame: React.FC = () => {
  const gameRef = useRef<HTMLDivElement>(null);
  // Refs para controlar timeouts de animación (previenen spins infinitos al reiniciar)
  const spinTimeoutRef = useRef<number | null>(null);
  const revealTimeoutRef = useRef<number | null>(null);
  // Removed firstCycle special logic to simplify restart/spin flow

  // Índices visibles actuales de cada categoría (resultado del último shuffle)
  const [indices, setIndices] = useState<number[]>(categories.map(() => 0));
  // Fase del ciclo: 'spinning' (carta girando), 'reveal' (mostrando personajes), 'finished'
  const [phase, setPhase] = useState<'spinning' | 'reveal' | 'finished'>('spinning');
  // Control para habilitar la selección (evita clicks durante animación)
  const [canSelect, setCanSelect] = useState(false);
  // Categorías ya seleccionadas (no rotan)
  const [locked, setLocked] = useState<boolean[]>(categories.map(() => false));
  // Elementos seleccionados por el usuario (índice por categoría)
  const [selected, setSelected] = useState<(number | null)[]>(categories.map(() => null));
  // Ronda actual (cuántas selecciones llevamos)
  const [round, setRound] = useState(0);
  // Estado de fin de juego
  const finished = locked.every(Boolean);
  // Estado para mostrar los resultados
  const [showResults, setShowResults] = useState(false);
  const [finalScore, setFinalScore] = useState(0);
  const [playerRank, setPlayerRank] = useState<RankInfo>({ title: '', bountyValue: 0, rank: 0 });
  // Snapshot de selección para mostrar en el póster aunque el juego se reinicie en segundo plano
  const [resultsSelected, setResultsSelected] = useState<(number|null)[] | null>(null);
  // Estado para manejar localStorage en cliente
  const [isClient, setIsClient] = useState(false);
  const [bestRank, setBestRank] = useState<RankInfo | null>(null);
  // Track if results poster already shown (avoid reopening after Close)
  const [resultsShownOnce, setResultsShownOnce] = useState(false);
  // Auth state (to decide persistence of best rank)
  const { user, loading: authLoading } = useAuth();
  const { t } = useTranslation();
  const getCatLabel = (catId: string) => {
    const key = catId === 'mythical-zoan' ? 'mythicalZoan' : catId;
    return t(`games.tapone.categories.${key}`);
  };
  // Ref to export only the poster area
  const posterRef = useRef<HTMLDivElement>(null);

  // Efecto para detectar si estamos en el cliente
  useEffect(() => {
    setIsClient(true);
  }, []);

  // Load persisted best rank ONLY if authenticated; otherwise keep it ephemeral per visit
  useEffect(() => {
    if (!isClient || authLoading) return;
    if (!user) { setBestRank(null); return; }
    try {
      const savedBestJson = localStorage.getItem('tapOneBest');
      if (savedBestJson) {
        const parsed = JSON.parse(savedBestJson) as RankInfo;
        if (parsed && typeof parsed.rank === 'number') {
          setBestRank(getRankInfoByRankNumber(parsed.rank));
        }
      }
    } catch {}
    // Fetch authoritative server progress (may have better rank from another device)
    (async () => {
      try {
        const server = await fetchServerProgress();
        const r = (server as any)?.highScores?.tapone;
        if (r && typeof r.bestRank === 'number') {
          const info = getRankInfoByRankNumber(r.bestRank);
            setBestRank(info);
            try { localStorage.setItem('tapOneBest', JSON.stringify(info)); } catch {}
        }
      } catch {}
    })();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, authLoading, isClient]);

  // Defer warming non-critical overlays and first images to idle
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const restOverlays = TRANSITION_OVERLAY_LIST.slice(4); // warm after first render
    const idle = (window as any).requestIdleCallback || ((cb: any) => setTimeout(cb, 200));
    idle(async () => {
      try { await warmImages(restOverlays, 'low'); } catch {}
      // Warm the first candidate image of each category (low priority)
      const firsts = categories.map(c => c.elements[0]?.image).filter(Boolean) as string[];
      try { await warmImages(firsts, 'low'); } catch {}
    });
  }, []);

  // Register service worker for image caching
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js')
        .catch(() => {/* ignore */});
    }
  }, []);

  // Sistema de puntuación y rangos
  const calculateScore = (): number => {
    let totalScore = 0;
    selected.forEach((selectedIndex: number | null) => {
      if (selectedIndex !== null) {
        // Puntuación inversa: 1º=100pts, 2º=90pts, ..., 9º=20pts
        const points = 110 - (selectedIndex + 1) * 10;
        totalScore += points;
      }
    });
    return totalScore;
  };

  const getRankAndBounty = (score: number): RankInfo => {
    let rank = 20;
    if (score >= 950) rank = 1;
    else if (score >= 900) rank = 2;
    else if (score >= 850) rank = 3;
    else if (score >= 800) rank = 4;
    else if (score >= 750) rank = 5;
    else if (score >= 700) rank = 6;
    else if (score >= 650) rank = 7;
    else if (score >= 600) rank = 8;
    else if (score >= 550) rank = 9;
    else if (score >= 500) rank = 10;
    else if (score >= 450) rank = 11;
    else if (score >= 400) rank = 12;
    else if (score >= 350) rank = 13;
    else if (score >= 300) rank = 14;
    else if (score >= 250) rank = 15;
    else if (score >= 200) rank = 16;
    else if (score >= 150) rank = 17;
    else if (score >= 100) rank = 18;
    else if (score >= 50) rank = 19;
    return getRankInfoByRankNumber(rank);
  };

  // Función para generar nuevos índices aleatorios independientes (evita agrupaciones secuenciales)
  const generateRandomIndices = (prev: number[]): number[] => {
    return prev.map((oldIdx, i) => {
      if (locked[i]) return oldIdx; // no cambiar bloqueados
      const len = categories[i].elements.length;
      if (len <= 1) return 0;
      // Evitar repetir el mismo índice inmediatamente si es posible
      let r: number;
      do {
        r = Math.floor(Math.random() * len);
      } while (r === oldIdx && len > 1);
      return r;
    });
  };
  // Inicia un ciclo de spin -> reveal
  const startSpinCycle = (force=false) => {
    if (!force && finished) return; // allow forced start right after restart
    if (spinTimeoutRef.current) clearTimeout(spinTimeoutRef.current);
    if (revealTimeoutRef.current) clearTimeout(revealTimeoutRef.current);
    setPhase('spinning');
    setCanSelect(false);
    const spinDuration = SPIN_MIN + Math.floor(Math.random() * (SPIN_MAX - SPIN_MIN + 1));
    spinTimeoutRef.current = window.setTimeout(() => {
      setIndices((prev: number[]) => {
        // Si todos son 0 (inicio), genera una base aleatoria completa para evitar repetición idéntica
        const allZero = prev.every(v => v === 0);
        if (allZero) {
          return prev.map((_, i) => Math.floor(Math.random() * categories[i].elements.length));
        }
        return generateRandomIndices(prev);
      });
      revealTimeoutRef.current = window.setTimeout(() => {
        setPhase('reveal');
        setCanSelect(true);
      }, REVEAL_READY_DELAY);
    }, spinDuration);
  };

  // Primer ciclo: calentamos overlays de la primera fila y arrancamos
  useEffect(() => {
    // Warm some overlays then start
    const firstRow = [TRANSITION_OVERLAYS.strength, TRANSITION_OVERLAYS.abilities, TRANSITION_OVERLAYS.power, TRANSITION_OVERLAYS.mentors];
  warmImages(firstRow, 'high').catch(() => {}).then(() => startSpinCycle());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Seleccionar una categoría (solo si está parado)
  const handleSelect = (catIdx: number) => {
    if (!canSelect || phase !== 'reveal' || locked[catIdx] || finished) return;
    const newLocked = [...locked];
    newLocked[catIdx] = true;
    const newSelected = [...selected];
    newSelected[catIdx] = indices[catIdx];
    setLocked(newLocked);
    setSelected(newSelected);
  setRound((r: number) => r + 1);
    if (newLocked.filter(Boolean).length === categories.length) {
      // Juego terminado: limpiar cualquier timeout pendiente
      if (spinTimeoutRef.current) clearTimeout(spinTimeoutRef.current);
      if (revealTimeoutRef.current) clearTimeout(revealTimeoutRef.current);
      setPhase('finished');
    } else {
      // próximo ciclo para las cartas no bloqueadas
      setTimeout(() => startSpinCycle(), 400);
    }
  };

  // Funciones de exportación
  const exportBountyPoster = async () => {
    // Export only the poster area if available
    const target = posterRef.current ?? gameRef.current;
    if (!target) return;
    
    try {
      const html2canvas = (await import('html2canvas')).default;
      // Stabilize dimensions to prevent layout shifts while capturing
      const width = (target as HTMLElement).scrollWidth;
      const height = (target as HTMLElement).scrollHeight;
      const prevScroll = { x: window.scrollX, y: window.scrollY };
      window.scrollTo({ left: 0, top: 0, behavior: 'auto' });
      const canvas = await html2canvas(target, {
        useCORS: true,
        allowTaint: true,
        background: undefined,
  width,
  height,
      });
      window.scrollTo({ left: prevScroll.x, top: prevScroll.y, behavior: 'auto' });
      
      const link = document.createElement('a');
  link.download = `tap-one-bounty-rank-${playerRank.rank}.png`;
      link.href = canvas.toDataURL();
      link.click();
    } catch (error) {
      console.error('Export error:', error);
    }
  };

  // Reiniciar el juego
  const handleRestart = () => {
    if (spinTimeoutRef.current) clearTimeout(spinTimeoutRef.current);
    if (revealTimeoutRef.current) clearTimeout(revealTimeoutRef.current);
  setIndices(categories.map(() => 0)); // se sustituirá por aleatorios en primer spin
    setLocked(categories.map(() => false));
    setSelected(categories.map(() => null));
    setRound(0);
    setPhase('spinning');
    setCanSelect(false);
    setShowResults(false);
    setFinalScore(0);
    recordedRef.current = false;
    setResultsShownOnce(false);
    // Iniciar spin en el siguiente tick, ya con locked actualizado, forzando inicio aunque finished previo sea true
    setTimeout(() => startSpinCycle(true), 0);
  };

  // Cerrar poster manteniendo resultados visibles en tablero
  const handleClosePoster = () => {
    setShowResults(false);
    setPhase('finished');
    setCanSelect(false);
    setResultsShownOnce(true);
  };

  // Calcular puntuación al finalizar
  const recordedRef = useRef(false);
  useEffect(() => {
  if (finished && phase === 'finished' && !showResults && isClient && !resultsShownOnce) {
      const score = calculateScore();
      const rank = getRankAndBounty(score);
  setFinalScore(score);
  setPlayerRank(rank);
  setResultsSelected([...selected]);
      
      // Guardar mejor rango (menor número es mejor) solo en cliente y solo persistente si user logueado
      if (isClient) {
        try {
          if (user) { // persist only if authenticated
            const currentBestJson = localStorage.getItem('tapOneBest');
            let currentBest: RankInfo | null = null;
            if (currentBestJson) {
              currentBest = JSON.parse(currentBestJson) as RankInfo;
            }
            if (!currentBest || rank.rank < currentBest.rank) {
              localStorage.setItem('tapOneBest', JSON.stringify(rank));
              setBestRank(rank);
            }
          } else {
            // Ephemeral: just set state (lost on navigation)
            if (!bestRank || rank.rank < bestRank.rank) setBestRank(rank);
          }
        } catch (e) {
          // ignore
        }
        if(!recordedRef.current){
          console.debug('[TapOneGame] recording game session', {score,rank:rank.rank});
          recordGameSession('tapone', { score, rank: rank.rank, bountyValue: rank.bountyValue });
          recordedRef.current = true;
        }
      }
      
      // Mostrar resultados tras un breve delay
    setTimeout(() => { setShowResults(true); setResultsShownOnce(true); }, 800);
    }
  }, [finished, showResults, isClient, phase, resultsShownOnce, user, bestRank, selected]);

  // Bloquear scroll del body cuando mostramos resultados y permitir scroll interno en el overlay
  useEffect(() => {
    if (showResults) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => { document.body.style.overflow = prev; };
    }
  }, [showResults]);

  // Reinicio automático en segundo plano una vez se muestra el póster (sin cerrar overlay)
  useEffect(() => {
  if (!AUTO_RESTART_AFTER_RESULTS) return;
  if (showResults) {
      // Esperar a que el póster se renderice antes de reiniciar
      const t = setTimeout(() => {
        // No reiniciar si el usuario ya cerró el póster
        if (!showResults) return;
        // Reinicio suave sin tocar resultsSelected / finalScore / playerRank
        if (spinTimeoutRef.current) clearTimeout(spinTimeoutRef.current);
        if (revealTimeoutRef.current) clearTimeout(revealTimeoutRef.current);
        setIndices(categories.map(() => 0));
        setLocked(categories.map(() => false));
        setSelected(categories.map(() => null));
        setRound(0);
        setPhase('spinning');
        setCanSelect(false);
        recordedRef.current = false;
        startSpinCycle();
      }, 900); // un poco después que el delay de aparición (1000ms al mostrar -> 900 para solaparse suavemente)
      return () => clearTimeout(t);
    }
  }, [showResults]);

  // Limpiar timeouts al desmontar
  useEffect(() => {
    return () => {
  if (spinTimeoutRef.current) clearTimeout(spinTimeoutRef.current);
  if (revealTimeoutRef.current) clearTimeout(revealTimeoutRef.current);
    };
  }, []);

  return (
    <div ref={gameRef} className="min-h-screen text-emerald-100 relative">
      <Head>
        {[TRANSITION_OVERLAYS.strength, TRANSITION_OVERLAYS.abilities, TRANSITION_OVERLAYS.power, TRANSITION_OVERLAYS.mentors].map((u: string) => (
          <link key={u} rel="preload" as="image" href={u} />
        ))}
      </Head>
      {/* Remove local gradient/SVG background to show global wallpaper; add subtle dark overlay for readability */}
      <div className="fixed inset-0 pointer-events-none bg-gradient-to-b from-black/65 via-black/55 to-black/70 -z-10" />
      {/* Header */}
      <div className="tapone-header border-b border-emerald-700/40 bg-[#071a0c]/70 backdrop-blur-sm sticky top-0 z-40 shadow-lg shadow-black/40">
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
              <h1 className="text-2xl font-extrabold tracking-wide bg-gradient-to-r from-emerald-300 via-green-300 to-emerald-400 bg-clip-text text-transparent drop-shadow">{t('games.tapone.title')}</h1>
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleRestart}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-br from-emerald-500 via-green-500 to-emerald-600 text-black font-semibold shadow shadow-black/40 hover:brightness-110 transition"
              >
                <RotateCcw className="w-4 h-4" />
                {t('common.newGame')}
              </button>
            </div>
          </div>
        </div>
      </div>

  {/* Restore spacing below game header; previously removed margin created cramped look */}
  <section className="tapone-status max-w-7xl mx-auto px-2 sm:px-4 mt-2 sm:mt-4">
        {/* Status pill */}
        <div className="rounded-xl border border-violet-400/20 bg-violet-600/10 px-3 sm:px-4 py-2 text-violet-200/90 text-xs sm:text-sm">
          {finished ? (
            <span>{t('games.tapone.gameCompleted', { total: categories.length })}</span>
          ) : phase === 'spinning' && !finished ? (
            <span>🌀 {t('games.tapone.spinningCards')}</span>
          ) : phase === 'reveal' ? (
            <span>{t('games.tapone.selectCategory', { current: round + 1, total: categories.length })}</span>
          ) : null}
        </div>
      </section>

      {/* Grid: 3 filas x 4 columnas */}
      <div className="tapone-card-container mx-auto max-w-6xl px-1 sm:px-0 mt-2 lg:mt-3">
        {/* Fila 1: Strength, Haki, Race, Sensei */}
  <div className="tapone-mobile-grid grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 lg:gap-4 px-1 sm:px-2 mb-2 sm:mb-3 lg:mb-4">
          {categories.slice(0, 4).map((cat, i) => {
            const idx = locked[i] && selected[i] !== null ? selected[i]! : indices[i];
            const el = cat.elements[idx];
            const clickable = canSelect && phase === 'reveal' && !locked[i] && !finished;
            const overlaySrc = TRANSITION_OVERLAYS[cat.id];
            return (
              <button
                key={cat.id}
                onClick={() => handleSelect(i)}
                disabled={!clickable}
                className={`tapone-mobile-card group relative rounded-xl sm:rounded-2xl p-[2px] transition-transform duration-200 ${clickable ? 'hover:scale-[1.02] tapone-card-active' : ''}`}
                aria-label={`Select ${cat.label}`}
                style={{
                  boxShadow: locked[i]
                    ? '0 0 0 2px rgba(139,92,246,0.65), 0 4px 12px rgba(139,92,246,0.25)'
                    : '0 6px 16px rgba(0,0,0,0.35)'
                }}
              >
                <div className={`rounded-xl sm:rounded-2xl bg-gradient-to-br ${locked[i] ? 'from-violet-500/80 via-fuchsia-500/70 to-pink-500/70' : 'from-slate-600/50 via-slate-700/50 to-slate-800/50'}`}>
                  <div className="rounded-[10px] sm:rounded-[14px] bg-slate-900/70 backdrop-blur-md overflow-hidden flex flex-col items-center justify-between h-[140px] sm:h-[170px] lg:h-[180px]">
                    <div className="w-full flex-1 flex items-center justify-center">
                      {phase === 'spinning' && !locked[i] ? (
                        <img
                          src={overlaySrc}
                          alt=""
                          decoding="async"
                          fetchPriority="high"
                          loading="eager"
                          width={200}
                          height={130}
                          className="w-full max-w-[120px] sm:max-w-[180px] md:max-w-[200px] h-[70px] sm:h-[110px] md:h-[130px] object-contain drop-shadow-[0_4px_12px_rgba(0,0,0,0.45)]"
                          onError={(e) => { (e.currentTarget as HTMLImageElement).src = '/images/tapone/card-cover.svg'; }}
                        />
                      ) : (
                        <Image
                          src={getGif(el.image) ?? el.image}
                          alt={el.name}
                          width={200}
                          height={130}
                          className="w-full max-w-[120px] sm:max-w-[180px] md:max-w-[200px] h-[70px] sm:h-[110px] md:h-[130px] object-contain drop-shadow-[0_4px_12px_rgba(0,0,0,0.45)] opacity-0 animate-fade-in"
                          draggable={false}
                          onError={(e: any) => { (e.target as HTMLImageElement).style.opacity = '0.35'; }}
                        />
                      )}
                    </div>
                    <div className={`tapone-mobile-label w-full py-1.5 sm:py-2 text-center text-[9px] sm:text-[11px] md:text-sm font-extrabold uppercase tracking-wide border-t ${locked[i] ? 'bg-gradient-to-r from-violet-600/30 via-fuchsia-600/25 to-pink-600/30 border-violet-400/30 text-violet-200' : 'bg-gradient-to-r from-slate-700/40 to-slate-800/40 border-slate-600/50 text-slate-200/90'}`}>
                      {getCatLabel(cat.id)}
                    </div>
                  </div>
                </div>
                {locked[i] && (
                  <span className="absolute top-2 right-2 inline-flex items-center gap-1 bg-violet-600 text-white text-[11px] px-2 py-1 rounded-xl shadow-md">✓</span>
                )}
                {clickable && (
                  <span className="pointer-events-none absolute inset-0 rounded-2xl ring-2 ring-violet-400/60 group-hover:ring-violet-300/80" />
                )}
              </button>
            );
          })}
        </div>
        
        {/* Row 2: Monarch, Hunter, Shadow, Ruler */}
  <div className="tapone-mobile-grid grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 lg:gap-4 px-1 sm:px-2 mb-2 sm:mb-3 lg:mb-4">
          {categories.slice(4, 8).map((cat, i) => {
            const catIndex = i + 4;
            const idx = locked[catIndex] && selected[catIndex] !== null ? selected[catIndex]! : indices[catIndex];
            const el = cat.elements[idx];
            const clickable = canSelect && phase === 'reveal' && !locked[catIndex] && !finished;
            const overlaySrc = TRANSITION_OVERLAYS[cat.id];
            return (
              <button
                key={cat.id}
                onClick={() => handleSelect(catIndex)}
                disabled={!clickable}
                className={`group relative rounded-2xl p-[2px] transition-transform duration-200 ${clickable ? 'hover:scale-[1.02]' : ''}`}
                aria-label={`Select ${cat.label}`}
                style={{
                  boxShadow: locked[catIndex]
                    ? '0 0 0 2px rgba(139,92,246,0.65), 0 8px 24px rgba(139,92,246,0.25)'
                    : '0 12px 24px rgba(0,0,0,0.35)'
                }}
              >
                <div className={`rounded-2xl bg-gradient-to-br ${locked[catIndex] ? 'from-violet-500/80 via-fuchsia-500/70 to-pink-500/70' : 'from-slate-600/50 via-slate-700/50 to-slate-800/50'}`}>
                  <div className="rounded-[14px] bg-slate-900/70 backdrop-blur-md overflow-hidden flex flex-col items-center justify-between h-[170px] lg:h-[180px]">
                    <div className="w-full flex-1 flex items-center justify-center">
                      {phase === 'spinning' && !locked[catIndex] ? (
                        <img
                          src={overlaySrc}
                          alt=""
                          decoding="async"
                          fetchPriority="low"
                          loading="lazy"
                          width={200}
                          height={130}
                          className="w-full max-w-[180px] md:max-w-[200px] h-[110px] md:h-[130px] object-contain drop-shadow-[0_8px_18px_rgba(0,0,0,0.45)]"
                          onError={(e) => { (e.currentTarget as HTMLImageElement).src = '/images/tapone/card-cover.svg'; }}
                        />
                      ) : (
                        <Image
                          src={getGif(el.image) ?? el.image}
                          alt={el.name}
                          className="w-full max-w-[120px] sm:max-w-[180px] md:max-w-[200px] h-[70px] sm:h-[110px] md:h-[130px] object-contain drop-shadow-[0_4px_12px_rgba(0,0,0,0.45)] opacity-0 animate-fade-in"
                          draggable={false}
                          onError={(e: any) => { (e.target as HTMLImageElement).style.opacity = '0.35'; }}
                        />
                      )}
                    </div>
                    <div className={`tapone-mobile-label w-full py-1.5 sm:py-2 text-center text-[9px] sm:text-[11px] md:text-sm font-extrabold uppercase tracking-wide border-t ${locked[catIndex] ? 'bg-gradient-to-r from-violet-600/30 via-fuchsia-600/25 to-pink-600/30 border-violet-400/30 text-violet-200' : 'bg-gradient-to-r from-slate-700/40 to-slate-800/40 border-slate-600/50 text-slate-200/90'}`}>
                      {getCatLabel(cat.id)}
                    </div>
                  </div>
                </div>
                {locked[catIndex] && (
                  <span className="absolute top-2 right-2 inline-flex items-center gap-1 bg-violet-600 text-white text-[11px] px-2 py-1 rounded-xl shadow-md">✓</span>
                )}
                {clickable && (
                  <span className="pointer-events-none absolute inset-0 rounded-2xl ring-2 ring-violet-400/60 group-hover:ring-violet-300/80" />
                )}
              </button>
            );
          })}
        </div>
        
  {/* Fila 3: Ship, Creature en móvil - Ship, Best Rank (span 2), Creature en desktop */}
  {/* En móvil: Ship y Creature van juntos en una fila */}
  <div className="grid grid-cols-2 gap-2 sm:hidden px-1 mb-2">
          {/* Ship (índice 8) - móvil */}
          {(() => {
            const catIndex = 8;
            const cat = categories[catIndex];
            const idx = locked[catIndex] && selected[catIndex] !== null ? selected[catIndex]! : indices[catIndex];
            const el = cat.elements[idx];
            const clickable = canSelect && phase === 'reveal' && !locked[catIndex] && !finished;
            const overlaySrc = TRANSITION_OVERLAYS[cat.id];
            return (
              <button
                key={cat.id}
                onClick={() => handleSelect(catIndex)}
                disabled={!clickable}
                className={`group relative rounded-2xl p-[2px] transition-transform duration-200 ${clickable ? 'hover:scale-[1.02]' : ''}`}
                aria-label={`Select ${cat.label}`}
                style={{
                  boxShadow: locked[catIndex]
                    ? '0 0 0 2px rgba(139,92,246,0.65), 0 8px 24px rgba(139,92,246,0.25)'
                    : '0 12px 24px rgba(0,0,0,0.35)'
                }}
              >
                <div className={`rounded-2xl bg-gradient-to-br ${locked[catIndex] ? 'from-violet-500/80 via-fuchsia-500/70 to-pink-500/70' : 'from-slate-600/50 via-slate-700/50 to-slate-800/50'}`}>
                  <div className="rounded-[14px] bg-slate-900/70 backdrop-blur-md overflow-hidden flex flex-col items-center justify-between h-[200px]">
                    <div className="w-full flex-1 flex items-center justify-center">
                      {phase === 'spinning' && !locked[catIndex] ? (
                        <img
                          src={overlaySrc}
                          alt=""
                          decoding="async"
                          fetchPriority="low"
                          loading="lazy"
                          width={200}
                          height={130}
                          className="w-full max-w-[180px] h-[110px] object-contain drop-shadow-[0_8px_18px_rgba(0,0,0,0.45)]"
                          onError={(e) => { (e.currentTarget as HTMLImageElement).src = '/images/tapone/card-cover.svg'; }}
                        />
                      ) : (
                        <Image
                          src={(getGif(el.image) ?? el.image)}
                          alt={el.name}
                          width={200}
                          height={130}
                          className="w-full max-w-[180px] h-[110px] object-contain drop-shadow-[0_8px_18px_rgba(0,0,0,0.45)] opacity-0 animate-fade-in"
                          draggable={false}
                          onError={(e: any) => { (e.target as HTMLImageElement).style.opacity = '0.35'; }}
                        />
                      )}
                    </div>
                    <div className={`tapone-mobile-label w-full py-1.5 text-center text-[9px] font-extrabold uppercase tracking-wide border-t ${locked[catIndex] ? 'bg-gradient-to-r from-violet-600/30 via-fuchsia-600/25 to-pink-600/30 border-violet-400/30 text-violet-200' : 'bg-gradient-to-r from-slate-700/40 to-slate-800/40 border-slate-600/50 text-slate-200/90'}`}>
                      {getCatLabel(cat.id)}
                    </div>
                  </div>
                </div>
                {locked[catIndex] && (
                  <span className="absolute top-2 right-2 inline-flex items-center gap-1 bg-violet-600 text-white text-[11px] px-2 py-1 rounded-xl shadow-md">✓</span>
                )}
                {clickable && (
                  <span className="pointer-events-none absolute inset-0 rounded-2xl ring-2 ring-violet-400/60 group-hover:ring-violet-300/80" />
                )}
              </button>
            );
          })()}
          
          {/* Creature (índice 9) - móvil */}
          {(() => {
            const catIndex = 9;
            const cat = categories[catIndex];
            const idx = locked[catIndex] && selected[catIndex] !== null ? selected[catIndex]! : indices[catIndex];
            const el = cat.elements[idx];
            const clickable = canSelect && phase === 'reveal' && !locked[catIndex] && !finished;
            const overlaySrc = TRANSITION_OVERLAYS[cat.id];
            return (
              <button
                key={cat.id}
                onClick={() => handleSelect(catIndex)}
                disabled={!clickable}
                className={`group relative rounded-2xl p-[2px] transition-transform duration-200 ${clickable ? 'hover:scale-[1.02]' : ''}`}
                aria-label={`Select ${cat.label}`}
                style={{
                  boxShadow: locked[catIndex]
                    ? '0 0 0 2px rgba(139,92,246,0.65), 0 8px 24px rgba(139,92,246,0.25)'
                    : '0 12px 24px rgba(0,0,0,0.35)'
                }}
              >
                <div className={`rounded-2xl bg-gradient-to-br ${locked[catIndex] ? 'from-violet-500/80 via-fuchsia-500/70 to-pink-500/70' : 'from-slate-600/50 via-slate-700/50 to-slate-800/50'}`}>
                  <div className="rounded-[14px] bg-slate-900/70 backdrop-blur-md overflow-hidden flex flex-col items-center justify-between h-[200px]">
                    <div className="w-full flex-1 flex items-center justify-center">
                      {phase === 'spinning' && !locked[catIndex] ? (
                        <img
                          src={overlaySrc}
                          alt=""
                          decoding="async"
                          fetchPriority="low"
                          loading="lazy"
                          width={200}
                          height={130}
                          className="w-full max-w-[180px] h-[110px] object-contain drop-shadow-[0_8px_18px_rgba(0,0,0,0.45)]"
                          onError={(e) => { (e.currentTarget as HTMLImageElement).src = '/images/tapone/card-cover.svg'; }}
                        />
                      ) : (
                        <Image
                          src={(getGif(el.image) ?? el.image)}
                          alt={el.name}
                          width={200}
                          height={130}
                          className="w-full max-w-[180px] h-[110px] object-contain drop-shadow-[0_8px_18px_rgba(0,0,0,0.45)] opacity-0 animate-fade-in"
                          draggable={false}
                          onError={(e: any) => { (e.target as HTMLImageElement).style.opacity = '0.35'; }}
                        />
                      )}
                    </div>
                    <div className={`tapone-mobile-label w-full py-1.5 text-center text-[9px] font-extrabold uppercase tracking-wide border-t ${locked[catIndex] ? 'bg-gradient-to-r from-violet-600/30 via-fuchsia-600/25 to-pink-600/30 border-violet-400/30 text-violet-200' : 'bg-gradient-to-r from-slate-700/40 to-slate-800/40 border-slate-600/50 text-slate-200/90'}`}>
                      {getCatLabel(cat.id)}
                    </div>
                  </div>
                </div>
                {locked[catIndex] && (
                  <span className="absolute top-2 right-2 inline-flex items-center gap-1 bg-violet-600 text-white text-[11px] px-2 py-1 rounded-xl shadow-md">✓</span>
                )}
                {clickable && (
                  <span className="pointer-events-none absolute inset-0 rounded-2xl ring-2 ring-violet-400/60 group-hover:ring-violet-300/80" />
                )}
              </button>
            );
          })()}
        </div>
        
        {/* Best Rank en móvil - fila completa separada */}
        <div className="sm:hidden px-1 mb-2">
          <div className="relative rounded-2xl p-[2px] bg-gradient-to-br from-emerald-500/60 via-green-500/60 to-orange-500/60">
            <div className="rounded-[14px] bg-slate-900/70 backdrop-blur-md overflow-hidden h-auto min-h-[140px] flex flex-col items-center py-4 px-4">
              <h3 className="text-sm font-semibold text-emerald-300 flex items-center gap-1 mb-2"><span>🏆</span><span>{t('games.tapone.bestRank')}</span></h3>
              {bestRank ? (
                <div className="text-center space-y-1">
                  <div className="text-3xl font-extrabold text-emerald-200 drop-shadow">#{bestRank.rank}</div>
                  <div className="text-[10px] text-emerald-100/90 font-bold leading-snug max-w-[200px]">{t(`games.tapone.ranks.${bestRank.rank}`)}</div>
                  <div className="text-[10px] text-emerald-300 font-extrabold tracking-wide">
                    ₿{bestRank.bountyValue.toLocaleString()} {t('games.tapone.berries')}
                  </div>
                </div>
              ) : (
                <p className="text-xs text-emerald-200/90">{t('common.notSet')}</p>
              )}
            </div>
          </div>
        </div>
        
        {/* Desktop: Fila 3 completa con Ship, Best Rank (span 2), Creature */}
  <div className="hidden sm:grid grid-cols-4 gap-3 lg:gap-4 px-2">
          {/* Ship (índice 8) */}
          {(() => {
            const catIndex = 8;
            const cat = categories[catIndex];
            const idx = locked[catIndex] && selected[catIndex] !== null ? selected[catIndex]! : indices[catIndex];
            const el = cat.elements[idx];
            const clickable = canSelect && phase === 'reveal' && !locked[catIndex] && !finished;
            const overlaySrc = TRANSITION_OVERLAYS[cat.id];
            return (
              <button
                key={cat.id}
                onClick={() => handleSelect(catIndex)}
                disabled={!clickable}
                className={`group relative rounded-2xl p-[2px] transition-transform duration-200 ${clickable ? 'hover:scale-[1.02]' : ''}`}
                aria-label={`Select ${cat.label}`}
                style={{
                  boxShadow: locked[catIndex]
                    ? '0 0 0 2px rgba(139,92,246,0.65), 0 8px 24px rgba(139,92,246,0.25)'
                    : '0 12px 24px rgba(0,0,0,0.35)'
                }}
              >
                <div className={`rounded-2xl bg-gradient-to-br ${locked[catIndex] ? 'from-violet-500/80 via-fuchsia-500/70 to-pink-500/70' : 'from-slate-600/50 via-slate-700/50 to-slate-800/50'}`}>
                  <div className="rounded-[14px] bg-slate-900/70 backdrop-blur-md overflow-hidden flex flex-col items-center justify-between h-[220px]">
                    <div className="w-full flex-1 flex items-center justify-center">
                      {phase === 'spinning' && !locked[catIndex] ? (
                        <img
                          src={overlaySrc}
                          alt=""
                          decoding="async"
                          fetchPriority="low"
                          loading="lazy"
                          width={200}
                          height={130}
                          className="w-full max-w-[200px] h-[130px] object-contain drop-shadow-[0_8px_18px_rgba(0,0,0,0.45)]"
                          onError={(e) => { (e.currentTarget as HTMLImageElement).src = '/images/tapone/card-cover.svg'; }}
                        />
                      ) : (
                        <Image
                          src={(getGif(el.image) ?? el.image)}
                          alt={el.name}
                          width={200}
                          height={130}
                          className="w-full max-w-[200px] h-[130px] object-contain drop-shadow-[0_8px_18px_rgba(0,0,0,0.45)] opacity-0 animate-fade-in"
                          draggable={false}
                          onError={(e: any) => { (e.target as HTMLImageElement).style.opacity = '0.35'; }}
                        />
                      )}
                    </div>
                    <div className={`w-full py-2 text-center text-sm font-extrabold uppercase tracking-wide border-t ${locked[catIndex] ? 'bg-gradient-to-r from-violet-600/30 via-fuchsia-600/25 to-pink-600/30 border-violet-400/30 text-violet-200' : 'bg-gradient-to-r from-slate-700/40 to-slate-800/40 border-slate-600/50 text-slate-200/90'}`}>
                      {getCatLabel(cat.id)}
                    </div>
                  </div>
                </div>
                {locked[catIndex] && (
                  <span className="absolute top-2 right-2 inline-flex items-center gap-1 bg-violet-600 text-white text-[11px] px-2 py-1 rounded-xl shadow-md">✓</span>
                )}
                {clickable && (
                  <span className="pointer-events-none absolute inset-0 rounded-2xl ring-2 ring-violet-400/60 group-hover:ring-violet-300/80" />
                )}
              </button>
            );
          })()}
          
          {/* Best Rank Display (span 2) - desktop */}
          <div className="relative rounded-2xl p-[2px] bg-gradient-to-br from-emerald-500/60 via-green-500/60 to-orange-500/60 col-span-2">
            <div className="rounded-[14px] bg-slate-900/70 backdrop-blur-md overflow-hidden h-[170px] lg:h-[180px] flex flex-row items-stretch">
              <div className="flex-1 flex items-center justify-center px-4 py-5">
                <div className="text-center md:text-left space-y-2">
                  <h3 className="text-sm font-semibold text-emerald-300 flex items-center gap-1 justify-center md:justify-start"><span>🏆</span><span>{t('games.tapone.bestRank')}</span></h3>
                  {bestRank ? (
                    <>
                      <div className="flex flex-col md:flex-row md:items-end gap-1 md:gap-3">
                        <div className="text-4xl font-extrabold text-emerald-200 drop-shadow">#{bestRank.rank}</div>
                        <div className="text-xs text-emerald-100/90 font-bold leading-tight max-w-xs">{t(`games.tapone.ranks.${bestRank.rank}`)}</div>
                      </div>
                      <div className="text-xs text-emerald-300 font-extrabold tracking-wide">
                        ₿{bestRank.bountyValue.toLocaleString()} {t('games.tapone.berries')}
                      </div>
                    </>
                  ) : (
                    <p className="text-xs text-emerald-200/90">{t('common.notSet')}</p>
                  )}
                </div>
              </div>
              <div className="w-px bg-gradient-to-b from-emerald-400/40 via-emerald-300/30 to-emerald-400/40 my-6"></div>
              <div className="w-1/2 flex items-center justify-center px-4">
                {bestRank ? (
                  <div className="grid grid-cols-3 gap-2 w-full max-w-md">
                    {RANKS.slice(0,3).map(r => (
                      <div key={r.rank} className={`rounded-lg border px-2 py-2 text-center ${r.rank === bestRank.rank ? 'bg-emerald-500/30 border-emerald-300 text-emerald-100' : 'bg-emerald-500/10 border-emerald-400/30 text-emerald-200/80'}`}> 
                        <div className="text-[10px] font-black">#{r.rank}</div>
                        <div className="text-[9px] font-semibold truncate max-w-[80px] mx-auto">{t(`games.tapone.ranks.${r.rank}`).replace(/^#\d+\s*/, '')}</div>
                      </div>
                    ))}
                    <div className="col-span-3 text-[10px] text-emerald-200/60 font-semibold mt-1 text-center">{t('games.tapone.topRanksPreview')}</div>
                  </div>
                ) : (
                  <div className="text-emerald-300/80 text-xs font-semibold">{t('games.tapone.playToSetRank')}</div>
                )}
              </div>
            </div>
          </div>
          
          {/* Creature (índice 9) - desktop */}
          {(() => {
            const catIndex = 9;
            const cat = categories[catIndex];
            const idx = locked[catIndex] && selected[catIndex] !== null ? selected[catIndex]! : indices[catIndex];
            const el = cat.elements[idx];
            const clickable = canSelect && phase === 'reveal' && !locked[catIndex] && !finished;
            const overlaySrc = TRANSITION_OVERLAYS[cat.id];
            return (
              <button
                key={cat.id}
                onClick={() => handleSelect(catIndex)}
                disabled={!clickable}
                className={`group relative rounded-2xl p-[2px] transition-transform duration-200 ${clickable ? 'hover:scale-[1.02]' : ''}`}
                aria-label={`Select ${cat.label}`}
                style={{
                  boxShadow: locked[catIndex]
                    ? '0 0 0 2px rgba(139,92,246,0.65), 0 8px 24px rgba(139,92,246,0.25)'
                    : '0 12px 24px rgba(0,0,0,0.35)'
                }}
              >
                <div className={`rounded-2xl bg-gradient-to-br ${locked[catIndex] ? 'from-violet-500/80 via-fuchsia-500/70 to-pink-500/70' : 'from-slate-600/50 via-slate-700/50 to-slate-800/50'}`}>
                  <div className="rounded-[14px] bg-slate-900/70 backdrop-blur-md overflow-hidden flex flex-col items-center justify-between h-[170px] lg:h-[180px]">
                    <div className="w-full flex-1 flex items-center justify-center">
                      {phase === 'spinning' && !locked[catIndex] ? (
                        <img
                          src={overlaySrc}
                          alt=""
                          decoding="async"
                          fetchPriority="low"
                          loading="lazy"
                          width={200}
                          height={110}
                          className="w-full max-w-[180px] lg:max-w-[200px] h-[100px] lg:h-[110px] object-contain drop-shadow-[0_8px_18px_rgba(0,0,0,0.45)]"
                          onError={(e) => { (e.currentTarget as HTMLImageElement).src = '/images/tapone/card-cover.svg'; }}
                        />
                      ) : (
                        <Image
                          src={(getGif(el.image) ?? el.image)}
                          alt={el.name}
                          width={200}
                          height={110}
                          className="w-full max-w-[180px] lg:max-w-[200px] h-[100px] lg:h-[110px] object-contain drop-shadow-[0_8px_18px_rgba(0,0,0,0.45)] opacity-0 animate-fade-in"
                          draggable={false}
                          onError={(e: any) => { (e.target as HTMLImageElement).style.opacity = '0.35'; }}
                        />
                      )}
                    </div>
                    <div className={`w-full py-2 text-center text-sm font-extrabold uppercase tracking-wide border-t ${locked[catIndex] ? 'bg-gradient-to-r from-violet-600/30 via-fuchsia-600/25 to-pink-600/30 border-violet-400/30 text-violet-200' : 'bg-gradient-to-r from-slate-700/40 to-slate-800/40 border-slate-600/50 text-slate-200/90'}`}>
                      {getCatLabel(cat.id)}
                    </div>
                  </div>
                </div>
                {locked[catIndex] && (
                  <span className="absolute top-2 right-2 inline-flex items-center gap-1 bg-violet-600 text-white text-[11px] px-2 py-1 rounded-xl shadow-md">✓</span>
                )}
                {clickable && (
                  <span className="pointer-events-none absolute inset-0 rounded-2xl ring-2 ring-violet-400/60 group-hover:ring-violet-300/80" />
                )}
              </button>
            );
          })()}
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="flex justify-center mt-8 gap-4">
        {finished ? (
          <button
            onClick={handleRestart}
            className="px-6 py-2 rounded-xl font-semibold text-white bg-gradient-to-r from-emerald-500 to-emerald-600 shadow-lg hover:from-emerald-400 hover:to-emerald-600 transition-colors"
          >
            New Game
          </button>
        ) : phase === 'spinning' && !finished ? (
          <span className="text-base md:text-lg text-emerald-200/90 bg-emerald-600/10 border border-emerald-400/30 rounded-lg px-4 py-3 animate-pulse">🌀 {t('games.tapone.spinning')}</span>
        ) : phase === 'reveal' ? (
          <span className="text-base md:text-lg text-violet-200/90 bg-violet-600/10 border border-violet-400/30 rounded-lg px-3 py-2">{t('games.tapone.selectCategoryPrompt', { current: round + 1, total: categories.length })}</span>
        ) : null}
      </div>
  {/* Local styles for fade only; spin overlay is an animated WebP, with per-cell stagger (150ms steps) and total spin fixed at 2s */}
      <style>{`
        @keyframes fadeIn { from {opacity:0; transform: scale(0.9);} to {opacity:1; transform: scale(1);} }
        .animate-fade-in { animation: fadeIn 280ms ease-out forwards; }
      `}</style>

      {/* Summary */}
  {/* Removed bottom summary grid after finishing (requested) */}

      {/* Results Screen (parchment poster) */}
      {showResults && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center px-3 sm:p-4 bg-black/85 backdrop-blur-sm overflow-y-auto pt-14 lg:pt-16">
          {/* Wrapper for poster + buttons */}
          <div className="flex flex-col items-center w-full max-w-2xl sm:max-w-3xl lg:max-w-5xl">
            {/* Background container - horizontal format */}
            <div
              className="relative w-full mx-auto overflow-hidden bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 bg-center bg-cover bg-no-repeat rounded-xl shadow-2xl"
            >
              {/* Poster area to export */}
              <div
                ref={posterRef}
                className="relative px-3 sm:px-6 lg:px-8 py-3 sm:py-4 lg:py-5 flex items-center justify-center"
              >
              {/* Content */}
              <div className="relative w-full py-2 sm:py-3 lg:py-4 text-white">
                {/* Header centered */}
                <div className="text-center mb-2 sm:mb-3 lg:mb-4">
                  <div className="text-xl sm:text-3xl lg:text-4xl font-black tracking-[0.15em] sm:tracking-[0.25em] text-white drop-shadow uppercase">{t('games.tapone.wanted')}</div>
                  <div className="mt-0.5 text-[9px] sm:text-[10px] lg:text-xs font-extrabold tracking-[0.2em] sm:tracking-[0.35em] text-white drop-shadow uppercase">{t('games.tapone.deadOrAlive')}</div>
                  <div className="mt-1 sm:mt-2 text-sm sm:text-lg lg:text-xl font-black text-white drop-shadow leading-tight">{t(`games.tapone.ranks.${playerRank.rank}`)}</div>
                </div>

                {/* Characters grid (middle) - 2 rows x 5 columns */}
                <div className="mb-2 sm:mb-3 lg:mb-4">
                  <div className="grid grid-cols-5 gap-1.5 sm:gap-2 lg:gap-3">
                    {categories.map((cat, i) => {
                      const base = (resultsSelected ?? selected);
                      const idx = base[i]! as number; const el = cat.elements[idx];
                      return (
                        <div key={cat.id} className="relative rounded-md sm:rounded-lg border-2 border-emerald-900/40 bg-emerald-50/85 p-1 sm:p-1.5 lg:p-2 flex flex-col items-center shadow-inner">
                          <div className="text-[6px] sm:text-[8px] lg:text-[10px] font-black text-amber-700/80 uppercase tracking-wider mb-0.5">{getCatLabel(cat.id)}</div>
                          <Image src={getGif(el.image) ?? el.image} alt={el.name} width={160} height={160} className="w-full h-12 sm:h-16 lg:h-20 object-contain drop-shadow" />
                          <div className="mt-0.5 text-[8px] sm:text-[10px] lg:text-xs font-bold text-amber-900 text-center leading-tight line-clamp-2" title={`${getCatLabel(cat.id)} — ${el.name}`}>{el.name}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Bounty at bottom */}
                <div className="text-center">
                  <div className="text-[10px] sm:text-xs lg:text-sm font-black tracking-[0.3em] text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)]">{t('games.tapone.bounty')}</div>
                  <div className="text-lg sm:text-2xl lg:text-3xl font-black text-green-300 flex items-baseline justify-center gap-1 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
                    <span>₿{playerRank.bountyValue.toLocaleString()}</span>
                  </div>
                  {/* Watermark / site branding */}
                  <div className="mt-1 sm:mt-2">
                    <div className="text-[8px] sm:text-[9px] lg:text-[10px] font-extrabold tracking-[0.3em] text-amber-900/70 select-none">SOLOLEVELINGHAUS.COM</div>
                  </div>
                </div>
              </div>
              </div>
            </div>

            {/* Buttons - outside poster, full width */}
            <div className="mt-4 flex flex-col sm:flex-row gap-2 sm:gap-4 w-full">
              <button
                onClick={handleRestart}
                className="flex-1 px-6 py-3 sm:py-4 rounded-xl font-bold text-base sm:text-lg bg-gradient-to-br from-emerald-600 via-green-600 to-emerald-700 text-white shadow-lg shadow-emerald-900/30 hover:brightness-110 transition"
              >
                {t('common.newGame')}
              </button>
              <Link
                href="/"
                className="flex-1 px-6 py-3 sm:py-4 rounded-xl font-bold text-base sm:text-lg bg-gradient-to-br from-emerald-600 via-emerald-500 to-emerald-600 text-black shadow-lg shadow-emerald-900/30 hover:brightness-110 transition text-center"
              >
                {t('common.goToMenu')}
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TapOneGame;
