"use client";
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { getAllCharacters, type AnimeCharacter } from '../lib/anime-data';
import Link from 'next/link';
import { recordConnectionsSession } from '@/lib/progress';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import Image from 'next/image';
import CategoryBanner from './connections/CategoryBanner';
import { useTranslation } from 'react-i18next';

// ----------------- Types -----------------
type Character = AnimeCharacter;
interface GroupRule { id: string; type: 'crew' | 'origin' | 'haki' | 'devilFruit' | 'bounty_lt' | 'bounty_gte'; label: string; test: (c: Character) => boolean; candidates: string[]; }
interface PuzzleGroup { ruleId: string; type: GroupRule['type']; title: string; characterIds: string[]; revealed: boolean; solved: boolean; }
interface Puzzle { groups: PuzzleGroup[]; tiles: Character[]; }

// ----------------- Helpers -----------------
const ALL_CHARACTERS: Character[] = getAllCharacters();
const ALL_CHARACTERS_BY_ID: Record<string, Character> = Object.fromEntries(ALL_CHARACTERS.map(c => [c.id, c]));
const formatBounty = (v: number) => {
  if (v >= 1_000_000_000) return `${(v / 1_000_000_000).toFixed(0)}B`;
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(0)}M`;
  if (v >= 1_000) return `${(v / 1_000).toFixed(0)}K`;
  return v.toLocaleString();
};
function classifyRankTier(df: string | null): 'Monarch' | 'S-Rank' | 'Hunter' | 'Shadow' | null { if (!df) return null; const lower = df.toLowerCase(); if (lower.includes('monarch')) return 'Monarch'; if (lower.includes('s-rank') || lower.includes('national level')) return 'S-Rank'; if (lower.includes('shadow') || lower.includes('marshal')) return 'Shadow'; if (lower.includes('rank') || lower.includes('hunter')) return 'Hunter'; return 'Hunter'; }
function buildRules(): GroupRule[] { 
  const rules: GroupRule[] = []; 
  const pushRule = (rule: Omit<GroupRule,'candidates'>) => { 
    const candidates = ALL_CHARACTERS.filter(rule.test).map(c=>c.id); 
    if (candidates.length >= 4) rules.push({...rule, candidates}); 
  }; 
  
  // Guilds (excluding Unknown)
  const crewCounts: Record<string,string[]> = {}; 
  ALL_CHARACTERS.forEach(c=>{ 
    if(!c.crew || c.crew.toLowerCase() === 'unknown') return; 
    (crewCounts[c.crew] ||= []).push(c.id); 
  }); 
  Object.entries(crewCounts).forEach(([crew,ids])=>{ 
    if(ids.length>=4) pushRule({id:`crew:${crew}`, type:'crew', label:`Same guild: ${crew}`, test:c=>c.crew===crew}); 
  }); 
  
  // Origins (excluyendo Unknown)
  const originCounts: Record<string,string[]> = {}; 
  ALL_CHARACTERS.forEach(c=>{ 
    if(!c.origin || c.origin.toLowerCase() === 'unknown') return; 
    (originCounts[c.origin] ||= []).push(c.id); 
  }); 
  Object.entries(originCounts).forEach(([origin,ids])=>{ 
    if(ids.length>=4) pushRule({id:`origin:${origin}`, type:'origin', label:`Same origin: ${origin}`, test:c=>c.origin===origin}); 
  }); 
  
  // Ability types
  ['Shadow Extraction','Sword Mastery','Fire Magic'].forEach(ht=> 
    pushRule({id:`haki:${ht}`, type:'haki', label:`${ht} ability users`, test:c=>c.hakiTypes.includes(ht)})
  ); 
  
  // Rank/Class types
  const dfTypeBuckets: Record<string,string[]> = {}; 
  ALL_CHARACTERS.forEach(c=>{ 
    const t = classifyRankTier(c.devilFruit); 
    if(!t) return; 
    (dfTypeBuckets[t] ||= []).push(c.id); 
  }); 
  Object.keys(dfTypeBuckets).forEach(t=> 
    pushRule({id:`devilFruit:${t}`, type:'devilFruit', label:`${t} users`, test:c=>classifyRankTier(c.devilFruit)===t})
  ); 
  
  // Power thresholds - usar rangos más específicos para evitar solapamientos
  // High power ratings (más exclusivos)
  [1_000_000_000, 2_000_000_000, 3_000_000_000, 4_000_000_000].forEach(th=> 
    pushRule({id:`bounty_gte:${th}`, type:'bounty_gte', label:`Bounty ≥ ${formatBounty(th)}`, test:c=>c.bounty!==null && c.bounty >= th})
  );
  
  // Low power rating específico (< 10M es más exclusivo que < 500M)
  [10_000_000, 50_000_000].forEach(th=> 
    pushRule({id:`bounty_lt:${th}`, type:'bounty_lt', label:`Power < ${formatBounty(th)}`, test:c=>c.bounty!==null && c.bounty < th})
  );
  
  return rules; 
}
function exclusiveCandidates(rule: GroupRule, others: GroupRule[]): string[] { const otherTests = others.map(r=>r.test); return rule.candidates.filter(id => { const ch = ALL_CHARACTERS_BY_ID[id]; return !otherTests.some(t=>t(ch)); }); }
function generatePuzzle(difficulty: number): Puzzle { const rules = buildRules(); const maxAttempts=300; const allowedTypesByDifficulty: GroupRule['type'][][] = Array(5).fill(['crew','origin','haki','devilFruit','bounty_gte','bounty_lt']); const allowedTypes = allowedTypesByDifficulty[Math.min(Math.max(difficulty,1),4)]; const filteredRules = rules.filter(r=>allowedTypes.includes(r.type)); for(let attempt=0; attempt<maxAttempts; attempt++){ const selected: GroupRule[] = []; const pool=[...filteredRules]; while(selected.length<4 && pool.length){ const idx = Math.floor(Math.random()*pool.length); selected.push(pool.splice(idx,1)[0]); } if(selected.length!==4) continue; const exclusives: Record<string,string[]> = {}; let ok=true; for(let i=0;i<4;i++){ const rule=selected[i]; const others=selected.filter((_,j)=>j!==i); const ex=exclusiveCandidates(rule, others); if(ex.length<4){ ok=false; break; } exclusives[rule.id]=ex; } if(!ok) continue; const groups: PuzzleGroup[] = selected.map(rule=>{ const ex=[...exclusives[rule.id]].sort(()=>Math.random()-0.5).slice(0,4); return {ruleId:rule.id,type:rule.type,title:rule.label,characterIds:ex,revealed:false,solved:false}; }); let conflict=false; for(const g of groups){ const r=selected.find(r=>r.id===g.ruleId)!; for(const cid of g.characterIds){ if(selected.some(or=>or.id!==r.id && or.test(ALL_CHARACTERS_BY_ID[cid]))){ conflict=true; break; } } if(conflict) break; } if(conflict) continue; const tiles = groups.flatMap(g=>g.characterIds.map(id=>ALL_CHARACTERS_BY_ID[id])); for(let i=tiles.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [tiles[i],tiles[j]]=[tiles[j],tiles[i]]; } return {groups, tiles}; } throw new Error('Failed to generate puzzle after many attempts'); }

// ----------------- Component -----------------
const ConnectionsGame: React.FC<{ difficulty?: number }> = ({ difficulty = 1 }) => {
  const { t } = useTranslation();
  const [puzzle, setPuzzle] = useState<Puzzle | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [lives, setLives] = useState(5);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [status, setStatus] = useState<'playing'|'win'|'lose'>('playing');
  const [message, setMessage] = useState<string | null>(null);
  const [startTime, setStartTime] = useState<number>(Date.now());
  const [endTime, setEndTime] = useState<number | null>(null);
  const maxHints = 2;
  const boardRef = useRef<HTMLDivElement>(null);

  useEffect(() => { try { const p = generatePuzzle(difficulty); setPuzzle(p); setStartTime(Date.now()); setSelected([]); setLives(5); setHintsUsed(0); setStatus('playing'); setMessage(null); setEndTime(null);} catch (e:any) { setMessage(t('games.connections.errorGenerating')); console.error(e);} }, [difficulty]);

  const remainingTiles = useMemo(() => { if (!puzzle) return []; const solvedIds = new Set(puzzle.groups.filter(g=>g.solved).flatMap(g=>g.characterIds)); return puzzle.tiles.filter(c => !solvedIds.has(c.id)); }, [puzzle]);
  const solvedCount = puzzle?.groups.filter(g=>g.solved).length ?? 0;

  const toggleSelect = (id: string) => { if (status !== 'playing') return; if (!remainingTiles.find(t=>t.id===id)) return; setSelected(prev => prev.includes(id) ? prev.filter(x=>x!==id) : prev.length < 4 ? [...prev, id] : prev); };
  const submitGroup = () => { if (!puzzle || selected.length !== 4 || status !== 'playing') return; const selSet = new Set(selected); const matched = puzzle.groups.find(g => !g.solved && g.characterIds.every(id => selSet.has(id))); if (matched) { setPuzzle(prev => prev ? ({...prev, groups: prev.groups.map(g => g.ruleId === matched.ruleId ? { ...g, solved: true, revealed: true } : g)}) : prev); setMessage(matched.title); setSelected([]); if (puzzle.groups.filter(g=>g.solved).length + 1 === 4) { setStatus('win'); setEndTime(Date.now()); incrementStreak(); try { recordConnectionsSession(Date.now() - startTime, true); } catch {} } } else { setLives(l => l-1); setMessage('❌ ' + t('games.connections.incorrectGroup')); if (boardRef.current) { boardRef.current.classList.remove('animate-[shake_0.4s]'); void boardRef.current.offsetWidth; boardRef.current.classList.add('animate-[shake_0.4s]'); } if (lives -1 <= 0) { setStatus('lose'); setEndTime(Date.now()); try { recordConnectionsSession(Date.now() - startTime, false); } catch {} } } };
  const useHint = () => { if (!puzzle || hintsUsed >= maxHints || status !== 'playing') return; const target = puzzle.groups.find(g => !g.revealed && !g.solved); if (!target) return; setPuzzle(prev => prev ? ({...prev, groups: prev.groups.map(g => g.ruleId === target.ruleId ? { ...g, revealed: true } : g)}) : prev); setHintsUsed(h => h+1); };
  const shuffleTiles = () => { if (!puzzle || status !== 'playing') return; setPuzzle(prev => prev ? ({...prev, tiles: [...prev.tiles].sort(()=>Math.random()-0.5)}) : prev); };
  const resetGame = () => { try { const p = generatePuzzle(difficulty); setPuzzle(p); setStartTime(Date.now()); setSelected([]); setLives(5); setHintsUsed(0); setStatus('playing'); setMessage(null); setEndTime(null);} catch { setMessage(t('games.connections.errorRegenerating')); } };
  const incrementStreak = () => { try { const key='connections:streak'; const current=parseInt(localStorage.getItem(key)||'0'); localStorage.setItem(key,String(current+1)); } catch {} };
  const streak = (() => { if (typeof window === 'undefined') return 0; return parseInt(localStorage.getItem('connections:streak')||'0'); })();
  const timeTakenMs = endTime ? endTime - startTime : null;
  const score = useMemo(() => { if (status === 'playing' || !puzzle) return 0; let s = solvedCount * 100; if (hintsUsed === 0) s += 50; s += lives * 20; s -= hintsUsed * 25; return s; }, [status, solvedCount, hintsUsed, lives, puzzle]);

  return (
    <div className="min-h-screen text-emerald-100 relative">
      <div className="fixed inset-0 pointer-events-none bg-gradient-to-b from-black/65 via-black/55 to-black/70 -z-10" />
      <div className="border-b border-emerald-700/40 bg-[#071a0c]/70 backdrop-blur-sm sticky top-0 z-40 shadow-lg shadow-black/40">
        <div className="container mx-auto px-2 sm:px-4 py-2 sm:py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 sm:gap-4">
              <Link href="/" className="flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors">
                <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="hidden sm:inline">{t('common.home')}</span>
              </Link>
              <h1 className="text-base sm:text-2xl font-extrabold tracking-wide bg-gradient-to-r from-emerald-300 via-green-300 to-emerald-400 bg-clip-text text-transparent drop-shadow">{t('games.connections.title')}</h1>
            </div>
            <div className="flex gap-2">
              <button onClick={resetGame} className="flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-1.5 sm:py-2 rounded-lg bg-gradient-to-br from-emerald-500 via-green-500 to-emerald-600 text-black font-semibold shadow shadow-black/40 hover:brightness-110 transition text-xs sm:text-base">
                <RotateCcw className="w-3 h-3 sm:w-4 sm:h-4" />
                {t('common.newGame')}
              </button>
            </div>
          </div>
        </div>
      </div>
      <div className="min-h-screen bg-black/10 backdrop-blur-[0.5px]">
        <div className="mx-auto max-w-7xl">
          <section className="mx-auto px-2 sm:px-4 mb-4 sm:mb-6 pt-4">
            <div className="mt-2 sm:mt-3 rounded-xl border border-orange-400/30 bg-black/30 backdrop-blur-md px-3 sm:px-4 py-2 text-orange-200 text-xs sm:text-sm shadow-lg">
              <span>{t('games.connections.instruction')}</span>
            </div>
            <div className="flex gap-1.5 sm:gap-3 flex-wrap text-[10px] sm:text-sm mt-2 sm:mt-4">
              <div className="px-2 sm:px-4 py-1 sm:py-2 rounded-lg sm:rounded-xl bg-black/40 backdrop-blur-md border border-white/20 shadow-lg">
                <div className="flex items-center gap-0.5" aria-label={`Lives: ${lives}/5`}>
                  <span className="sr-only">Lives</span>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <span key={i} aria-hidden="true" className={`text-base sm:text-2xl leading-none ${i < lives ? 'text-pink-400' : 'text-slate-500'}`}>{i < lives ? '❤️' : '🖤'}</span>
                  ))}
                </div>
              </div>
              <div className="px-2 sm:px-4 py-1 sm:py-2 rounded-lg sm:rounded-xl bg-black/40 backdrop-blur-md border border-white/20 shadow-lg">
                <span className="text-white">{t('games.connections.hints')}: </span>
                <span className="text-emerald-300 font-bold">{hintsUsed}/{maxHints}</span>
              </div>
              <div className="px-2 sm:px-4 py-1 sm:py-2 rounded-lg sm:rounded-xl bg-black/40 backdrop-blur-md border border-white/20 shadow-lg">
                <span className="text-white">{t('games.connections.solved')}: </span>
                <span className="text-emerald-300 font-bold">{solvedCount}/4</span>
              </div>
            </div>
          </section>
          <section className="mx-auto px-2 sm:px-4">
            <div className="grid grid-cols-4 gap-1.5 sm:gap-5 mb-2 sm:mb-10">
              {puzzle?.groups.map((g, idx) => {
                const hidden = !(g.solved || g.revealed);
                return (
                  <div
                    key={g.ruleId}
                    className={`relative rounded-lg sm:rounded-2xl flex items-center justify-center text-center font-bold tracking-wide transition-all duration-300 h-14 sm:h-28 md:h-32 xl:h-32 shadow-lg overflow-hidden ${g.solved ? 'text-emerald-100' : g.revealed ? 'text-emerald-100' : 'text-white/90'}`}
                  >
                    {hidden ? (
                      <CategoryBanner index={(idx + 1) as 1 | 2 | 3 | 4} disabled={status !== 'playing'} className="w-full h-full" />
                    ) : (
                      <div className={`absolute inset-0 ${g.solved ? 'bg-emerald-800/25' : 'bg-emerald-800/25'} backdrop-blur-[1px]`} />
                    )}
                    <div className="absolute inset-0 z-10 flex items-center justify-center px-1 sm:px-3 pointer-events-none">
                      {hidden ? (
                        <span className="sr-only">Hidden category</span>
                      ) : (
                        <span
                          className={`inline-block px-3 sm:px-6 py-2 sm:py-3 rounded-xl sm:rounded-2xl leading-tight drop-shadow-2xl text-xs sm:text-lg md:text-xl lg:text-2xl tracking-wider font-extrabold uppercase ${g.solved ? 'bg-gradient-to-br from-emerald-600/90 to-emerald-700/90 text-emerald-50' : 'bg-gradient-to-br from-emerald-600/90 to-emerald-700/90 text-emerald-50'}`}
                          style={{ letterSpacing: '0.08em' }}
                        >
                          {g.title}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            {message && (
              <div className="mb-4 sm:mb-6 text-center">
                <div className="inline-block px-4 sm:px-6 py-2 sm:py-3 rounded-xl bg-black/50 backdrop-blur-md text-white text-sm sm:text-base font-bold border border-white/30 animate-pulse shadow-lg">{message}</div>
              </div>
            )}
            <div ref={boardRef} className="conn-mobile-grid grid grid-cols-4 gap-1.5 sm:gap-4 mb-3 sm:mb-8">
              {remainingTiles.map(ch => {
                const sel = selected.includes(ch.id);
                return (
                  <button key={ch.id} onClick={() => toggleSelect(ch.id)} disabled={status !== 'playing'} className={`conn-mobile-tile group relative rounded-lg sm:rounded-2xl overflow-hidden border-2 transition-all duration-300 focus:outline-none focus:ring-1 sm:focus:ring-4 focus:ring-orange-400/50 ${sel ? 'border-orange-400 ring-1 ring-orange-300 scale-[1.02] sm:scale-105 shadow-xl shadow-orange-500/30' : 'border-white/30 hover:border-white/50 hover:scale-[1.01] sm:hover:scale-102'} ${status!=='playing' ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`} style={{ height: 'clamp(75px, 18vw, 220px)', boxShadow: sel ? '0 0 0 2px rgba(251,146,60,0.4), 0 4px 16px rgba(251,146,60,0.25)' : '0 2px 8px rgba(0,0,0,0.4)' }} aria-pressed={sel}>
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
                    <div className="relative z-10 h-full flex flex-col">
                      <Image src={ch.imageUrl} alt={ch.name} width={120} height={120} className="flex-1 w-full object-cover p-1 sm:p-2 pointer-events-none drop-shadow-lg" />
                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/60 to-transparent p-1 sm:p-3">
                        <span className="conn-mobile-name text-white text-[8px] sm:text-sm font-bold text-center block leading-tight tracking-wide drop-shadow-lg break-words line-clamp-2">{ch.name}</span>
                      </div>
                    </div>
                    {sel && (
                      <div className="absolute top-2 right-2 w-6 h-6 bg-orange-400 rounded-full flex items-center justify-center z-20 shadow-lg">
                        <span className="text-white text-sm font-bold">✓</span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
            <div className="conn-mobile-actions flex flex-wrap gap-1.5 sm:gap-4 justify-center mb-4 sm:mb-12 pb-2">
              <button onClick={submitGroup} disabled={selected.length !== 4 || status !== 'playing'} className={`px-2.5 sm:px-6 py-2 sm:py-3 rounded-lg sm:rounded-xl font-bold text-[10px] sm:text-sm tracking-wide shadow-lg transition-all duration-300 backdrop-blur-md border ${selected.length===4 && status==='playing' ? 'bg-emerald-500/40 border-emerald-400/60 text-white hover:bg-emerald-400/50 hover:scale-105 shadow-emerald-500/25' : 'bg-black/40 border-white/20 text-white/50 cursor-not-allowed'}`}>{t('games.connections.confirm')}</button>
              <button onClick={useHint} disabled={hintsUsed>=maxHints || status!=='playing'} className={`px-2.5 sm:px-6 py-2 sm:py-3 rounded-lg sm:rounded-xl font-bold text-[10px] sm:text-sm tracking-wide transition-all duration-300 backdrop-blur-md border ${hintsUsed<maxHints && status==='playing' ? 'bg-emerald-500/40 border-emerald-400/60 text-white hover:bg-emerald-400/50 hover:scale-105 shadow-emerald-500/25' : 'bg-black/40 border-white/20 text-white/50 cursor-not-allowed'}`}>{t('games.connections.hint')}</button>
              <button onClick={shuffleTiles} disabled={status!=='playing'} className={`px-2.5 sm:px-6 py-2 sm:py-3 rounded-lg sm:rounded-xl font-bold text-[10px] sm:text-sm tracking-wide transition-all duration-300 backdrop-blur-md border ${status==='playing' ? 'bg-indigo-500/40 border-indigo-400/60 text-white hover:bg-indigo-400/50 hover:scale-105 shadow-indigo-500/25' : 'bg-black/40 border-white/20 text-white/50 cursor-not-allowed'}`}>{t('games.connections.shuffle')}</button>
              <button onClick={()=>setSelected([])} disabled={selected.length===0 || status!=='playing'} className={`px-2.5 sm:px-6 py-2 sm:py-3 rounded-lg sm:rounded-xl font-bold text-[10px] sm:text-sm tracking-wide transition-all duration-300 backdrop-blur-md border ${selected.length>0 && status==='playing' ? 'bg-pink-500/40 border-pink-400/60 text-white hover:bg-pink-400/50 hover:scale-105 shadow-pink-500/25' : 'bg-black/40 border-white/20 text-white/50 cursor-not-allowed'}`}>{t('games.connections.clear')}</button>
            </div>
          </section>
          {/* Poster overlay moved outside scaled container (see below) */}
          {/* Instructions dropdown removed; see /games/connections/about for guide */}
        </div>
      </div>
      {(status==='win' || status==='lose') && puzzle && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center px-3 sm:p-6 overflow-y-auto">
          <div className="absolute inset-0 bg-black/85 backdrop-blur-sm" />
          <div className="relative w-full max-w-sm sm:max-w-md md:max-w-2xl lg:max-w-4xl mx-auto flex flex-col items-center">
            <div className="relative w-full rounded-2xl sm:rounded-[50px] overflow-hidden shadow-2xl border-4 border-emerald-400/40 aspect-[3/4] sm:aspect-[4/5] md:aspect-[16/9] bg-black/10">
              <Image src={status==='lose'?'/gameover/gameover.webp':'/congratulations/congratulations.webp'} alt={status==='lose'?'Poster':'Poster'} fill className="object-cover" priority />
              <div className="absolute inset-0 flex items-center justify-center px-3 sm:px-6">
                <div className="w-full max-w-4xl grid grid-cols-2 gap-2 sm:gap-3.5 md:gap-5 xl:gap-7">
                  {puzzle.groups.map(g => (
                    <div key={g.ruleId} className="rounded-lg bg-black/35 border border-white/10 p-1.5 sm:p-2 backdrop-blur-sm shadow-lg flex flex-col min-h-0">
                      <h3 className="font-extrabold text-emerald-200 mb-1 text-[9px] sm:text-[10px] md:text-xs tracking-wider drop-shadow uppercase text-center leading-snug line-clamp-2">{g.title}</h3>
                      <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
                        {g.characterIds.map(id => { const ch = ALL_CHARACTERS_BY_ID[id]; return (
                          <div key={id} className="flex flex-col items-center text-center">
                            <Image src={ch.imageUrl} alt={ch.name} width={100} height={100} className="h-10 sm:h-14 md:h-16 object-contain drop-shadow-[0_0_6px_rgba(0,0,0,0.6)]" />
                            <span className="mt-0.5 leading-tight tracking-wide line-clamp-2 text-[8px] sm:text-[9px] md:text-[11px] font-semibold drop-shadow">{ch.name}</span>
                          </div>
                        ); })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="mt-4 flex flex-col gap-2 w-full">
              <button onClick={resetGame} className={`w-full px-7 py-4 rounded-xl font-bold text-lg shadow-lg transition bg-gradient-to-br ${status==='lose' ? 'from-rose-500 via-rose-600 to-red-600 text-white shadow-rose-900/40' : 'from-emerald-400 via-emerald-500 to-emerald-600 text-white shadow-emerald-900/40'} hover:brightness-110`}>{status==='lose' ? t('common.retry') : t('common.newGame')}</button>
              <Link href="/" className="w-full px-7 py-4 rounded-xl font-bold text-lg shadow-lg transition bg-gradient-to-br from-emerald-400 via-yellow-400 to-emerald-500 text-black shadow-emerald-900/30 hover:brightness-110 text-center">{t('common.goToMenu')}</Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ConnectionsGame;
