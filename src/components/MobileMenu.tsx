"use client";
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { createPortal } from 'react-dom';
import { Menu, X, Gamepad2, Users, BookOpen, Trophy, MessageSquare } from 'lucide-react';
import WallpaperSelector from './WallpaperSelector';
import dynamic from 'next/dynamic';
import FeedbackModal from './FeedbackModal';
import { useTranslation } from 'react-i18next';

const AuthNav = dynamic(()=>import('./AuthNav'),{ssr:false});

export default function MobileMenu(){
  const [open,setOpen]=useState(false);
  const [mounted,setMounted]=useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const { t } = useTranslation();
  useEffect(()=>{ setMounted(true);},[]);
  // Lock body scroll when menu open
  useEffect(()=>{
    if(!mounted) return;
    if(open){
      const original = document.body.style.overflow;
      document.body.style.overflow='hidden';
      return ()=>{ document.body.style.overflow=original; };
    }
  },[open,mounted]);

  const close=()=>setOpen(false);

  return (
    <div className="md:hidden mr-2">
      <button
        aria-label={open ? t('navbar.closeMenu') : t('navbar.openMenu')}
        onClick={()=>setOpen(o=>!o)}
        className="inline-flex items-center justify-center rounded-md px-3 py-2 text-emerald-100 hover:text-emerald-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/50 transition"
      >
        {open ? <X className="w-5 h-5"/> : <Menu className="w-5 h-5"/>}
      </button>
      {mounted && createPortal(
        <>
          {/* Backdrop */}
          <div
            onClick={close}
            className={`fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300 z-[1000] ${open? 'opacity-100 pointer-events-auto':'opacity-0 pointer-events-none'}`}
          />
          {/* Side drawer */}
          <aside
            className={`fixed top-0 left-0 h-full w-[78%] max-w-xs bg-[#050d08]/95 backdrop-blur-md border-r border-emerald-700/40 shadow-2xl shadow-black/50 flex flex-col overflow-y-auto transition-transform duration-300 z-[1001] ${open? 'translate-x-0':'-translate-x-full'}`}
            aria-hidden={!open}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
              <span className="font-extrabold tracking-wide text-emerald-300 text-sm">SOLOLEVELINGHAUS</span>
              <button aria-label={t('mobileMenu.closeMenu')} onClick={close} className="p-2 rounded-md hover:bg-white/10 text-emerald-200"><X className="w-4 h-4"/></button>
            </div>
            <nav className="flex flex-col px-2 py-4 text-sm font-semibold tracking-wide">
              <Link href="/" onClick={close} className="flex items-center gap-3 px-3 py-3 rounded-lg hover:bg-emerald-400/10 text-emerald-100">
                <Gamepad2 className="w-4 h-4 text-emerald-300"/> <span>{t('mobileMenu.games')}</span>
              </Link>
              <Link href="/characters" onClick={close} className="flex items-center gap-3 px-3 py-3 rounded-lg hover:bg-emerald-400/10 text-emerald-100">
                <Users className="w-4 h-4 text-emerald-300"/> <span>{t('mobileMenu.characters')}</span>
              </Link>
              <Link href="/logbook" onClick={close} className="flex items-center gap-3 px-3 py-3 rounded-lg hover:bg-emerald-400/10 text-emerald-100">
                <BookOpen className="w-4 h-4 text-sky-300"/> <span>{t('mobileMenu.logbook')}</span>
              </Link>
              <button
                onClick={() => { close(); setFeedbackOpen(true); }}
                className="flex items-center gap-3 px-3 py-3 rounded-lg hover:bg-emerald-400/10 text-emerald-100 text-left"
              >
                <MessageSquare className="w-4 h-4 text-pink-300"/> <span>{t('mobileMenu.feedback')}</span>
              </button>
              <Link href="/leaderboard" onClick={close} className="flex items-center gap-3 px-3 py-3 rounded-lg hover:bg-emerald-400/10 text-emerald-100">
                <Trophy className="w-4 h-4 text-emerald-300"/> <span>{t('mobileMenu.leaderboard')}</span>
              </Link>

            </nav>
            <div className="mt-auto px-4 pb-5 flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <WallpaperSelector />
                <div className="flex-1"/>
              </div>
              <div className="flex items-center justify-start"><AuthNav /></div>
              <p className="text-[10px] text-emerald-300/40 font-medium leading-tight">{t('mobileMenu.copyright', { year: new Date().getFullYear() })}</p>
            </div>
          </aside>
          {/* Feedback Modal */}
          <FeedbackModal isOpen={feedbackOpen} onClose={() => setFeedbackOpen(false)} />
        </>,
        document.body
      )}
    </div>
  );
}
