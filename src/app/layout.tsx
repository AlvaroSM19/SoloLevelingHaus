import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import WallpaperSelector from '@/components/WallpaperSelector'
import dynamic from 'next/dynamic'
import CookieNotice from '@/components/CookieNotice'
import MobileMenu from '@/components/MobileMenu'
import I18nProvider from '@/components/I18nProvider'
import { SideRailAds } from '@/components/AdSense'
const LevelBadge = dynamic(() => import('@/components/LevelBadge'), { ssr: false });
const FeedbackButton = dynamic(() => import('@/components/FeedbackModal').then(m => m.FeedbackButton), { ssr: false });
const VisitorCounter = dynamic(() => import('@/components/VisitorCounter'), { ssr: false });
const NavLinks = dynamic(() => import('@/components/TranslatedLayout').then(m => m.NavLinks), { ssr: false });
const FooterContent = dynamic(() => import('@/components/TranslatedLayout').then(m => m.FooterContent), { ssr: false });
const HausBar = dynamic(() => import('@/components/HausBar'), { ssr: false });
const LanguageSelector = dynamic(() => import('@/components/LanguageSelector'), { ssr: false });

const AuthNav = dynamic(() => import('@/components/AuthNav'), { ssr: false });

const inter = Inter({ 
  subsets: ['latin'],
  variable: '--font-anime',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'SoloLevelingHaus – Solo Leveling Mini Games & Quizzes | Free Online',
    template: '%s | SoloLevelingHaus'
  },
  description: 'Play free Solo Leveling mini games online: Higher or Lower power rating game, Guild Quiz, Connections, Anime Wordle, Memory Cards, SoloLevelingdle, Tic Tac Toe and Impostor. Test your knowledge of hunters, shadow army, monarchs, rulers and gates.',
  keywords: [
    // Primary keywords
    'solo leveling games', 'solo leveling mini games', 'solo leveling games online free',
    // Higher or Lower specific
    'solo leveling higher lower', 'solo leveling higher or lower', 'solo leveling power game', 'guess the power solo leveling', 'solo leveling power higher lower',
    // Quiz keywords
    'solo leveling quiz', 'solo leveling trivia', 'solo leveling guild quiz', 'hunter quiz', 'solo leveling quizzes',
    // Wordle keywords
    'solo leveling wordle', 'sololevelingdle', 'anime wordle', 'solo leveling guessing game', 'guess the solo leveling character',
    // Connections keywords
    'solo leveling connections', 'solo leveling puzzle game', 'solo leveling character connections',
    // Memory game keywords
    'solo leveling memory game', 'solo leveling matching game', 'anime memory cards',
    // Tic Tac Toe keywords
    'solo leveling tic tac toe', 'solo leveling grid game', 'anime grid puzzle',
    // Impostor keywords
    'solo leveling impostor', 'solo leveling odd one out', 'solo leveling spot the fake',
    // Character keywords
    'sung jinwoo', 'cha hae-in', 'igris', 'beru', 'thomas andre', 'liu zhigang', 'go gunhee',
    // Feature keywords
    'shadow army game', 'monarch quiz', 'solo leveling rankings', 'hunter guilds'
  ],
  authors: [{ name: 'SoloLevelingHaus Team' }],
  creator: 'SoloLevelingHaus',
  publisher: 'SoloLevelingHaus',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL('https://sololevelinghaus.com'),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
  url: 'https://sololevelinghaus.com',
  title: 'SoloLevelingHaus – Solo Leveling Mini Games & Quizzes',
    description: 'Test your knowledge of hunters, shadow army, monarchs & rulers while playing fast anime mini games.',
  siteName: 'SoloLevelingHaus',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
  alt: 'SoloLevelingHaus – Solo Leveling Mini Games & Quizzes',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
  title: 'SoloLevelingHaus – Solo Leveling Mini Games & Quizzes',
    description: 'Play interactive Solo Leveling themed mini games: Wordle, Connections, Memory Cards & more.',
    images: ['/og-image.png'],
  creator: '@sololevelinghaus',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: 'MFMENDqViXpv5EyLPy9BL3coGWs_x93EshPt0MU1BII',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        {/* Google Analytics GA4 */}
        <script
          async
          src="https://www.googletagmanager.com/gtag/js?id=G-9FWXYMK9BK"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-9FWXYMK9BK');
            `,
          }}
        />
        {/* Google AdSense */}
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5600773908261141"
          crossOrigin="anonymous"
        />
        {/* Favicons - múltiples formatos para compatibilidad */}
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <link rel="shortcut icon" href="/favicon.ico" />
        <link rel="manifest" href="/site.webmanifest" />
        <meta name="theme-color" content="#0d5e2e" />
        <meta name="msapplication-TileColor" content="#0d5e2e" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify({
          '@context':'https://schema.org',
          '@type':'WebSite',
          name:'SoloLevelingHaus',
          url:'https://sololevelinghaus.com',
          description:'Solo Leveling inspired anime mini games: Wordle, Connections, Memory Cards, Higher or Lower, Tic Tac Toe, Guild Quiz and more.',
          potentialAction:{
            '@type':'SearchAction',
            target:'https://sololevelinghaus.com/characters?query={search_term_string}',
            'query-input':'required name=search_term_string'
          }
        })}} />
      </head>
  <body className={`${inter.variable} antialiased min-h-screen bg-black text-emerald-100 relative overflow-x-hidden wallpaper-body`}>
      <I18nProvider>
        {/* Overlays decorativos que se mantienen siempre */}
  <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_15%,rgba(34,197,94,0.12),transparent_60%)] z-10 wallpaper-global-overlay"/>
  <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_80%_70%,rgba(34,197,94,0.08),transparent_55%)] z-10 wallpaper-global-overlay"/>
  <div className="relative flex min-h-screen flex-col z-20 wallpaper-content">
          <header className="sticky top-0 z-50 w-full border-b border-emerald-900/30 backdrop-blur supports-[backdrop-filter]:bg-background/60 relative overflow-hidden">
            {/* Solo Leveling themed background - dark, shadow-gate integrated */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#050d08] via-[#0a1f10] to-[#050d08] opacity-95 header-bg-overlay"></div>
            <div className="absolute inset-0 opacity-15 header-pattern-overlay" style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='120' height='120' viewBox='0 0 120 120' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' stroke='%2322c55e' stroke-width='1' stroke-opacity='0.1'%3E%3Cpath d='M0 60h120M60 0v120'/%3E%3C/g%3E%3C/svg%3E")`
            }}></div>
            
            {/* Decorative flag & eye removed as requested */}
            
            <div className="container flex h-10 items-center relative z-10 px-2 xs:px-1">
              <div className="mr-4 hidden md:flex">
                <a className="mr-6 flex items-center space-x-2" href="/">
                  <span className="hidden font-extrabold sm:inline-block text-xl tracking-wide bg-gradient-to-r from-emerald-400 via-green-300 to-emerald-500 bg-clip-text text-transparent drop-shadow">
                    SOLOLEVELINGHAUS
                  </span>
                </a>
                <nav className="flex items-center space-x-6 text-sm font-semibold tracking-wide">
                  <NavLinks />
                </nav>
              </div>
              
              {/* Mobile Menu */}
              <MobileMenu />
              
              <div className="flex flex-1 items-center justify-between space-x-2 md:justify-end">
                <div className="w-full flex-1 md:w-auto md:flex-none">
                  <a className="inline-flex items-center rounded-lg font-extrabold text-sm tracking-wide transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 hover:bg-accent hover:text-accent-foreground py-2 px-4 bg-gradient-to-r from-emerald-400 via-green-300 to-emerald-500 bg-clip-text text-transparent md:hidden" href="/">
                    SOLOLEVELINGHAUS
                  </a>
                </div>
                <nav className="flex items-center space-x-2 sm:space-x-4">
                  <div className="hidden md:block"><VisitorCounter /></div>
                  <WallpaperSelector />
                  <div className="hidden md:block"><LevelBadge /></div>
                  <LanguageSelector />
                  <div className="hidden md:block"><FeedbackButton /></div>
                  <div className="hidden md:block"><AuthNav /></div>
                </nav>
              </div>
            </div>
          </header>

          {/* Haus Universe Bar */}
          <HausBar />
          
          <main className="flex-1">
            {children}
          </main>
          
          {/* Side Rail Ads - Deshabilitado temporalmente
          <SideRailAds />
          */}
          
          <footer className="w-full bg-black/80 border-t border-emerald-900/30 py-10 mt-20" role="contentinfo">
            <div className="container mx-auto px-4 flex flex-col items-center gap-4">
              <FooterContent />
            </div>
          </footer>
          <CookieNotice />
        </div>
      </I18nProvider>
      </body>
    </html>
  )
}
