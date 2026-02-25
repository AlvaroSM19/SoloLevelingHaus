"use client";
import React, { useEffect, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';

type XpSummary = {
  level: number;
  xpTotal: number;
  toNext: number;
  progress: number; // 0..1
  today?: { total: number; perGame?: Record<string, number> };
};

const fetchSummary = async (): Promise<XpSummary | null> => {
  try {
    const r = await fetch('/api/xp', { credentials: 'include' });
    if (!r.ok) return null;
    const j = await r.json();
    return j?.data || null;
  } catch {
    return null;
  }
};

export default function LevelBadge() {
  const { t } = useTranslation();
  const [mounted, setMounted] = useState(false);
  const [sum, setSum] = useState<XpSummary | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const s = await fetchSummary();
    setSum(s);
    setLoading(false);
  }, []);

  useEffect(() => {
    setMounted(true);
    load();
    // react instantly to auth changes: when authUser is removed, hide badge
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'authUser' && e.newValue === null) {
        setSum(null);
        setLoading(false);
      }
      if (e.key === 'authUser' && e.newValue) {
        // user logged in elsewhere; refresh
        load();
      }
    };
    window.addEventListener('storage', onStorage);
    const onFocus = () => load();
    const onUpdated = () => load();
    const onAuthChanged = () => {
      // On logout, auth store clears localStorage and dispatches event; hide badge instantly
      try { const raw = localStorage.getItem('authUser'); if (!raw) { setSum(null); setLoading(false); return; } } catch {}
      load();
    };
    window.addEventListener('focus', onFocus);
    window.addEventListener('xp:updated', onUpdated as any);
    window.addEventListener('auth:changed', onAuthChanged as any);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('xp:updated', onUpdated as any);
      window.removeEventListener('auth:changed', onAuthChanged as any);
    };
  }, [load]);

  // Prevent flash during SSR/hydration
  if (!mounted) return null;

  // Don't show loading state to prevent visual glitch - just show nothing until loaded
  if (loading || !sum) return null;

  const pct = Math.max(0, Math.min(100, Math.round((sum.progress || 0) * 100)));

  return (
    <div className="hidden md:flex items-center gap-3 px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600/20 to-green-500/20 border border-emerald-400/30 shadow-sm">
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded-full bg-emerald-500/30 border border-emerald-300/50 flex items-center justify-center text-[11px] font-extrabold text-emerald-100">
          {sum.level}
        </div>
        <div className="text-[11px] font-extrabold tracking-wide text-emerald-100/90">{t('levelBadge.level')}</div>
      </div>
      <div className="w-28 h-2 rounded bg-emerald-900/30 overflow-hidden">
        <div className="h-full bg-gradient-to-r from-emerald-400 to-emerald-600" style={{ width: `${pct}%` }} />
      </div>
      <div className="text-[10px] font-bold text-emerald-300/90">{pct}%</div>
    </div>
  );
}
