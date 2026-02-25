'use client';

import { useTranslation } from 'react-i18next';

export function NavLinks() {
  const { t } = useTranslation();
  return (
    <nav className="flex items-center space-x-6 text-sm font-semibold tracking-wide">
      <a className="text-emerald-100/80 hover:text-emerald-50 transition-colors drop-shadow" href="/">
        {t('navbar.games')}
      </a>
      <a className="text-emerald-100/80 hover:text-emerald-50 transition-colors drop-shadow" href="/characters">
        {t('navbar.wiki')}
      </a>
      <a className="text-emerald-100/80 hover:text-emerald-50 transition-colors drop-shadow" href="/logbook">
        {t('navbar.logbook')}
      </a>
      <a className="text-emerald-100/80 hover:text-emerald-50 transition-colors drop-shadow" href="/leaderboard">
        {t('navbar.leaderboard')}
      </a>
    </nav>
  );
}

export function FooterContent() {
  const { t } = useTranslation();
  return (
    <>
      <nav aria-label="Legal Links" className="flex flex-wrap gap-6 justify-center mb-2">
        <a href="/privacy" className="text-xs text-emerald-300/80 hover:text-emerald-100 underline">{t('footer.privacyPolicy')}</a>
        <a href="/terms" className="text-xs text-emerald-300/80 hover:text-emerald-100 underline">{t('footer.termsOfService')}</a>
      </nav>
      <div className="text-xs text-emerald-300/60 text-center max-w-xl">
        {t('footer.disclaimer')}
      </div>
    </>
  );
}
