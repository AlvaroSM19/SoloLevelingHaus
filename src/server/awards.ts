// Central server-side definitions for stickers & cards
export const STICKER_DEFS: Record<string,{title:string;description:string}>={
  'first-game':{title:'First Awakening',description:'Play your first game.'},
  'ten-games':{title:'E-Rank Hunter',description:'Play 10 games.'},
  'fifty-games':{title:'S-Rank Hunter',description:'Play 50 games.'},
  'legend-rank':{title:'National Level',description:'Reach Tap One Rank ≤ 5.'},
  'emperor-rank':{title:'Monarch Vessel',description:'Reach Tap One Rank ≤ 2.'},
  'shadow-monarch':{title:'Shadow Monarch',description:'Reach Tap One Rank 1.'},
  'seven-day-streak':{title:'Weekly Streak',description:'Play 7 days in a row.'}
};

export const CARD_DEFS: Record<string,{title:string;subtitle?:string;description:string;imageUrl:string;rarity:string}>={
  'founder-2025':{title:'FOUNDER',subtitle:'Gate Pioneer',description:'Granted to hunters who joined before Sept 1, 2025. Early supporter of the system.',imageUrl:'/images/characters/sl-jinwoo.webp',rarity:'gold'},
  'admin':{title:'ADMIN',subtitle:'System Administrator',description:'This card is exclusive to the admins of the site.',imageUrl:'/images/characters/sl-antares.webp',rarity:'neon'},
  // Level milestone cards (silver)
  'level-2-yoojinho':{title:'PARTY MEMBER',subtitle:'Yoo Jinho',description:'Awarded for reaching Level 2 — the crew’s little doctor joins your deck.',imageUrl:'/images/characters/sl-yoojinho.webp',rarity:'silver'},
  'level-5-igris':{title:'SHADOW KNIGHT',subtitle:'Igris',description:'Awarded for reaching Level 5 — a true nakama never leaves a friend behind.',imageUrl:'/images/characters/sl-igris.webp',rarity:'silver'},
  'level-10-beru':{title:'SHADOW ANT KING',subtitle:'Beru',description:'Awarded for reaching Level 10 — still a rookie, but your bounce is getting dangerous.',imageUrl:'/images/characters/sl-beru.webp',rarity:'silver'}
};

export function computeCurrentStreak(progress:any):number{ if(!progress) return 0; const set=new Set(progress.calendar||[]); let streak=0; for(let i=0;i<400;i++){ const d=new Date(); d.setDate(d.getDate()-i); const key=d.toISOString().slice(0,10); if(set.has(key)) streak++; else break;} return streak; }
