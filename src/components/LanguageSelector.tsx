'use client';

import { useTranslation } from 'react-i18next';
import { SUPPORTED_LANGUAGES } from '@/lib/i18n';
import { useState, useRef, useEffect } from 'react';

export default function LanguageSelector() {
  const { i18n } = useTranslation();
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentLang = SUPPORTED_LANGUAGES.find(l => l.code === i18n.language)
    || SUPPORTED_LANGUAGES.find(l => i18n.language?.startsWith(l.code))
    || SUPPORTED_LANGUAGES[0];

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  // Close on Escape
  useEffect(() => {
    function handleEsc(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    if (open) document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [open]);

  const changeLang = (code: string) => {
    i18n.changeLanguage(code);
    setOpen(false);
  };

  return (
    <div ref={dropdownRef} className="relative">
      {/* Trigger Button */}
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1 px-2 py-0.5 rounded-md text-sm font-medium
                   hover:bg-white/10 transition-all duration-200"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label="Select language"
      >
        <span className="text-sm leading-none">{currentLang.flag}</span>
        <span className="text-[10px] font-bold tracking-wider uppercase text-emerald-200/70">
          {currentLang.code}
        </span>
        <svg
          className={`w-2.5 h-2.5 opacity-40 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
          fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Dropdown */}
      {open && (
        <div
          className="absolute right-0 top-full mt-2 w-52 max-h-80 overflow-y-auto
                     bg-[#0a1f10] border border-emerald-500/20 rounded-xl shadow-2xl shadow-black/60
                     z-[9999] backdrop-blur-xl py-1
                     animate-in fade-in slide-in-from-top-2 duration-200"
          role="listbox"
          aria-label="Languages"
        >
          {SUPPORTED_LANGUAGES.map(lang => {
            const isActive = currentLang.code === lang.code;
            return (
              <button
                key={lang.code}
                role="option"
                aria-selected={isActive}
                onClick={() => changeLang(lang.code)}
                className={`w-full flex items-center gap-3 px-3 py-2 text-left text-sm transition-colors
                  ${isActive
                    ? 'bg-emerald-500/15 text-emerald-200'
                    : 'text-slate-300 hover:bg-white/5 hover:text-emerald-100'
                  }`}
              >
                <span className="text-lg leading-none w-6 text-center">{lang.flag}</span>
                <span className="font-medium flex-1">{lang.name}</span>
                {isActive && (
                  <svg className="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
