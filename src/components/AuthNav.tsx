"use client";
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/useAuth';
import { useTranslation } from 'react-i18next';

export default function AuthNav() {
  const [mounted, setMounted] = useState(false);
  const { user, logout } = useAuth();
  const [confirming, setConfirming] = useState(false);
  const { t } = useTranslation();
  const doLogout = async () => { await logout(); setConfirming(false); };

  useEffect(() => {
    setMounted(true);
  }, []);

  // Prevent flash during SSR/hydration - render placeholder with same dimensions
  if (!mounted) {
    return (
      <div className="flex items-center gap-2 opacity-0">
        <span className="px-3 py-1.5 rounded-lg text-xs">{t('auth.login')}</span>
        <span className="px-3 py-1.5 rounded-lg text-xs">{t('auth.register')}</span>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Link href="/auth?mode=login" className="px-3 py-1.5 rounded-lg text-xs font-bold tracking-wide bg-slate-900/40 border border-emerald-500/40 text-emerald-100 hover:bg-slate-800/60 transition">{t('auth.login')}</Link>
        <Link href="/auth?mode=register" className="px-3 py-1.5 rounded-lg text-xs font-bold tracking-wide bg-gradient-to-r from-emerald-400 via-yellow-400 to-emerald-500 text-black border border-emerald-300/70 shadow hover:brightness-110 transition">{t('auth.register')}</Link>
      </div>
    );
  }
  return (
    <div className="relative">
      {!confirming ? (
        <div className="flex items-center gap-2">
          <span className="hidden lg:inline text-[11px] font-semibold tracking-wide text-emerald-100/80">{user.username.toUpperCase()}</span>
          <button onClick={()=>setConfirming(true)} className="px-3 py-1.5 rounded-lg text-xs font-bold tracking-wide bg-red-600/70 hover:bg-red-600 text-white border border-red-400/60 shadow transition">{t('auth.logout')}</button>
        </div>
      ) : (
        <div className="flex items-center gap-2 bg-slate-900/70 border border-emerald-500/40 rounded-lg px-2 py-1">
          <span className="text-[10px] font-semibold text-emerald-200/80">{t('auth.confirmLogout')}</span>
          <button onClick={doLogout} className="px-2 py-1 rounded bg-red-600 text-[10px] font-bold text-white hover:bg-red-500">{t('common.yes')}</button>
          <button onClick={()=>setConfirming(false)} className="px-2 py-1 rounded bg-slate-700 text-[10px] font-bold text-emerald-200 hover:bg-slate-600">{t('common.no')}</button>
        </div>
      )}
    </div>
  );
}
