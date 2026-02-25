'use client'

import { useState, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import Image from 'next/image'
import { useTranslation } from 'react-i18next'

interface Wallpaper {
  id: string
  name: string
  preview: string
  file: string // preview (same base path; Next/Image will downscale)
  full: string // high-res original for background
}

// Wallpapers – use the same file for both thumb & full (Next/Image handles resizing)
const wallpapers: Wallpaper[] = [
  { id: 'wallpaper1', name: 'Wallpaper 1', preview: 'w1', file: '/images/wallpapers/wallpaper1.webp', full: '/images/wallpapers/wallpaper1.webp' },
  { id: 'wallpaper2', name: 'Wallpaper 2', preview: 'w2', file: '/images/wallpapers/wallpaper2.webp', full: '/images/wallpapers/wallpaper2.webp' },
  { id: 'wallpaper3', name: 'Wallpaper 3', preview: 'w3', file: '/images/wallpapers/wallpaper3.webp', full: '/images/wallpapers/wallpaper3.webp' },
  { id: 'wallpaper4', name: 'Wallpaper 4', preview: 'w4', file: '/images/wallpapers/wallpaper4.webp', full: '/images/wallpapers/wallpaper4.webp' },
]

// Singleton portal element - created once and reused across navigations
let globalPortalEl: HTMLDivElement | null = null

function getOrCreatePortal(): HTMLDivElement | null {
  if (typeof document === 'undefined') return null
  if (!globalPortalEl) {
    const existing = document.getElementById('wallpaper-selector-portal') as HTMLDivElement | null
    if (existing) {
      globalPortalEl = existing
    } else {
      globalPortalEl = document.createElement('div')
      globalPortalEl.setAttribute('id', 'wallpaper-selector-portal')
      document.body.appendChild(globalPortalEl)
    }
  }
  return globalPortalEl
}

export default function WallpaperSelector() {
  const [mounted, setMounted] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const [selectedWallpaper, setSelectedWallpaper] = useState<string>('')
  const [menuPos, setMenuPos] = useState<{ top: number; left: number }>({ top: 0, left: 0 })
  const buttonRef = useRef<HTMLButtonElement>(null)
  const portalEl = useRef<HTMLDivElement | null>(null)
  const { t } = useTranslation()

  // Mark as mounted after hydration
  useEffect(() => {
    setMounted(true)
    portalEl.current = getOrCreatePortal()
  }, [])

  // Apply wallpaper from localStorage on mount - only if not already applied
  useEffect(() => {
    if (!mounted) return
    
    // Check if wallpaper is already applied to avoid re-applying on navigation
    const existingBg = document.getElementById('wallpaper-bg')
    const currentBgImage = existingBg?.style.backgroundImage || ''
    
    try {
      const stored = localStorage.getItem('wallpaper:selected')
      if (stored && wallpapers.some(w => w.id === stored)) {
        const wallpaper = wallpapers.find(w => w.id === stored)
        // Only apply if different from current
        if (!currentBgImage.includes(wallpaper?.full || '')) {
          setSelectedWallpaper(stored)
          applyWallpaper(stored)
        } else {
          setSelectedWallpaper(stored)
        }
        return
      }
    } catch {}
    // Fallback: first wallpaper (stable, no randomness)
    if (wallpapers[0] && !currentBgImage) {
      setSelectedWallpaper(wallpapers[0].id)
      applyWallpaper(wallpapers[0].id)
    } else if (wallpapers[0]) {
      setSelectedWallpaper(wallpapers[0].id)
    }
  }, [mounted])

  const applyWallpaper = (wallpaperId: string) => {
  const wallpaper = wallpapers.find(w => w.id === wallpaperId)
    if (!wallpaper) return
    const body = document.body
    const html = document.documentElement
  // Mark that a custom wallpaper is active (used by global CSS to adjust overlays / hide default homepage bg)
  body.classList.add('has-custom-bg')
  html.classList.add('has-custom-bg')
    // Ensure a fixed full-screen background layer exists
    let bgLayer = document.getElementById('wallpaper-bg') as HTMLDivElement | null
    if (!bgLayer) {
      bgLayer = document.createElement('div')
      bgLayer.id = 'wallpaper-bg'
      bgLayer.className = 'fixed inset-0 pointer-events-none z-0'
      document.body.insertBefore(bgLayer, document.body.firstChild)
    }
    Object.assign(bgLayer.style, {
  backgroundImage: `url('${wallpaper.full || wallpaper.file}')`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat'
    } as CSSStyleDeclaration)
    // Mirror to body/html (avoid background-attachment:fixed to reduce paint cost)
  body.style.backgroundImage = `url('${wallpaper.full || wallpaper.file}')`
    body.style.backgroundSize = 'cover'
    body.style.backgroundPosition = 'center'
    body.style.backgroundRepeat = 'no-repeat'
  html.style.backgroundImage = `url('${wallpaper.full || wallpaper.file}')`
    html.style.backgroundSize = 'cover'
    html.style.backgroundPosition = 'center'
    html.style.backgroundRepeat = 'no-repeat'
    // Overlay for readability - styles defined in globals.css
    const existingOverlay = document.getElementById('wallpaper-overlay')
    if (!existingOverlay) {
      const overlayDiv = document.createElement('div')
      overlayDiv.id = 'wallpaper-overlay'
      overlayDiv.className = 'fixed inset-0 pointer-events-none z-0'
      body.insertBefore(overlayDiv, body.firstChild)
    }
  }

  const handleWallpaperChange = (wallpaperId: string) => {
    setSelectedWallpaper(wallpaperId)
    try { localStorage.setItem('wallpaper:selected', wallpaperId) } catch {}
    applyWallpaper(wallpaperId)
    setIsOpen(false)
  }

  const handleToggleDropdown = () => {
    if (!isOpen && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect()
      const menuWidth = 320
      const spacing = 8
      const tentativeLeft = rect.left
      const maxLeft = Math.max(8, window.innerWidth - menuWidth - 8)
      const left = Math.min(tentativeLeft, maxLeft)
      const top = rect.bottom + spacing
      setMenuPos({ top, left })
    }
    setIsOpen(!isOpen)
  }

  // Reposition on resize/scroll when open
  useEffect(() => {
    if (!isOpen) return
    const updatePos = () => {
      if (!buttonRef.current) return
      const rect = buttonRef.current.getBoundingClientRect()
      const menuWidth = 320
      const spacing = 8
      const tentativeLeft = rect.left
      const maxLeft = Math.max(8, window.innerWidth - menuWidth - 8)
      const left = Math.min(tentativeLeft, maxLeft)
      const top = rect.bottom + spacing
      setMenuPos({ top, left })
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false)
    }
    window.addEventListener('resize', updatePos)
    window.addEventListener('scroll', updatePos, { passive: true })
    window.addEventListener('keydown', onKey)
    updatePos()
    return () => {
      window.removeEventListener('resize', updatePos)
      window.removeEventListener('scroll', updatePos)
      window.removeEventListener('keydown', onKey)
    }
  }, [isOpen])

  const currentWallpaper = wallpapers.find(w => w.id === selectedWallpaper)

  // Render a placeholder with identical dimensions during SSR/hydration to prevent layout shift
  if (!mounted) {
    return (
      <div className="relative">
        <div className="inline-flex items-center justify-center rounded-md text-sm font-medium h-9 px-3 py-2 bg-white/10 backdrop-blur-sm border border-white/20 opacity-0">
          <span className="w-4 h-4 mr-2" />
          <span className="hidden md:inline">Wallpaper</span>
          <span className="w-4 h-4 ml-1" />
        </div>
      </div>
    )
  }

  return (
    <div className="relative">
      {/* Botón del selector */}
      <button
        ref={buttonRef}
        onClick={handleToggleDropdown}
        className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 hover:bg-accent hover:text-accent-foreground h-9 px-3 py-2 bg-white/10 backdrop-blur-sm border border-white/20"
        title={t('wallpaper.label')}
        type="button"
      >
        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        <span className="hidden md:inline">{t('wallpaper.label')}</span>
        <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Dropdown rendered via portal to avoid clipping by header */}
      {isOpen && portalEl.current && createPortal(
        <>
          {/* Backdrop */}
          <div
            className="backdrop-highest fixed inset-0"
            onClick={() => setIsOpen(false)}
          />
          {/* Menu desplegable */}
          <div
            className="dropdown-highest fixed bg-slate-900/95 backdrop-blur-md border border-white/20 rounded-lg shadow-xl overflow-hidden"
            style={{
              width: 320,
              maxHeight: 400,
              top: menuPos.top,
              left: menuPos.left
            }}
            role="menu"
            aria-label="Selector de wallpaper"
          >
            {/* Grid previews without titles */}
            <div className="grid grid-cols-2 gap-2 p-2 max-h-80 overflow-y-auto">
              {wallpapers.map((wallpaper) => (
                <button
                  key={wallpaper.id}
                  onClick={() => handleWallpaperChange(wallpaper.id)}
                  className={`relative aspect-[3/2] rounded-lg overflow-hidden border ${selectedWallpaper === wallpaper.id ? 'border-blue-400 ring-2 ring-blue-400/60' : 'border-white/20'} hover:brightness-110 transition`}
                  role="menuitem"
                  title={wallpaper.name}
                >
                  <Image
                    src={wallpaper.file}
                    alt={wallpaper.name}
                    width={320}
                    height={214}
                    quality={35}
                    loading="lazy"
                    className="object-cover w-full h-full"
                    placeholder="blur"
                    blurDataURL="data:image/webp;base64,UklGRiIAAABXRUJQVlA4IBAAAADQAgCdASoIAAgAAkA4JZQCdAD0P///8DAAD//wAA/v//AACgBwA="
                  />
                  <div className="absolute inset-0 bg-black/20" />
                </button>
              ))}
            </div>
          </div>
        </>,
        portalEl.current
      )}
    </div>
  )
}
