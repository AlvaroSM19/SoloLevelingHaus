'use client';

import { useTranslation } from 'react-i18next';

export default function HausBar() {
  const { t } = useTranslation();

  return (
    <div className="w-full bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 border-b border-emerald-900/30">
      <div className="container flex items-center justify-center gap-1.5 sm:gap-3 py-1 sm:py-1.5 px-2 sm:px-4">
        <div className="flex items-center gap-1.5 sm:gap-3 justify-center">
          {/* SOLOLEVELINGHAUS - highlighted as current site */}
          <a
            href="/"
            className="flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded-md bg-emerald-500/20 border border-emerald-400/40"
          >
            <img src="/branding/sl-logo.webp" alt="" className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
            <span className="text-[9px] sm:text-xs font-bold tracking-wide bg-gradient-to-r from-emerald-300 via-green-300 to-emerald-400 bg-clip-text text-transparent">
              {t('hausBar.onepiecehaus')}
            </span>
          </a>

          <span className="text-emerald-700/50">•</span>

          <a
            href="https://royalehaus-royalehaus-onzlvx-fc7f15-72-62-237-156.traefik.me/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded-md hover:bg-emerald-500/15 transition group"
          >
            <svg className="w-3.5 h-3.5 sm:w-5 sm:h-5" viewBox="0 0 24 24" fill="none">
              <rect x="4" y="8" width="16" height="12" rx="1" fill="#3B82F6" />
              <rect x="4" y="12" width="16" height="4" fill="#EF4444" />
              <rect x="4" y="16" width="16" height="4" rx="1" fill="#FBBF24" />
              <path d="M5 8L3 4l5.5 4L12 3l3.5 5L21 4l-2 4H5z" fill="#FBBF24" />
            </svg>
            <span className="text-[9px] sm:text-xs font-bold tracking-wide bg-gradient-to-r from-emerald-300 via-green-300 to-emerald-400 bg-clip-text text-transparent group-hover:from-emerald-200 group-hover:to-green-100">
              {t('hausBar.royalehaus')}
            </span>
          </a>

          <span className="text-emerald-700/50">•</span>

          <a
            href="https://jujutsukaisenhaus-jujutsu-f3r2po-cddd1f-72-62-237-156.traefik.me/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded-md hover:bg-purple-500/15 transition group"
          >
            <span className="text-[9px] sm:text-xs font-bold tracking-wide bg-gradient-to-r from-purple-300 via-fuchsia-200 to-purple-400 bg-clip-text text-transparent group-hover:from-purple-200 group-hover:to-fuchsia-100">
              {t('hausBar.jjkhaus')}
            </span>
          </a>
        </div>
      </div>
    </div>
  );
}
