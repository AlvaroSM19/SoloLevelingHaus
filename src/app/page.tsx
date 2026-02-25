import fs from 'fs'
import path from 'path'
import HomeContent from '@/components/HomeContent'

interface GameDef {
  id: string
  title: string
  description: string
  difficulty: 'Easy' | 'Medium' | 'Hard'
  players: string
  time: string
  status: 'available'
  href: string
  color: string
  glow: string
  token: string
}

const games: GameDef[] = [
  // Row 1: TAP ONE, HIGHER OR LOWER, GUILD QUIZ
  { id: 'tapone', title: 'TAP ONE', description: 'Timing & reflex: tap exactly when your category glows to build an endless streak.', difficulty: 'Medium', players: '', time: '', status: 'available', href: '/games/tapone/about', color: 'from-red-600 to-red-500', glow: '#ff3d3d', token: '#d9483d' },
  { id: 'higher-lower', title: 'HIGHER OR LOWER', description: 'Is the next power rating higher or lower? Build a fearless hunter streak.', difficulty: 'Medium', players: '', time: '', status: 'available', href: '/games/higher-lower/about', color: 'from-emerald-600 to-green-500', glow: '#22c55e', token: '#059669' },
  { id: 'crew-quiz', title: 'GUILD QUIZ', description: 'Type every guild or affiliation member before the timer ends your run (+/- time bonuses).', difficulty: 'Hard', players: '', time: '', status: 'available', href: '/games/crew-quiz/about', color: 'from-green-700 to-emerald-800', glow: '#16a34a', token: '#166534' },
  // Row 2
  { id: 'connections', title: 'CONNECTIONS', description: 'Spot 4 hidden groups of 4 characters linked by theme, affiliation or shared traits.', difficulty: 'Medium', players: '', time: '', status: 'available', href: '/games/connections/about', color: 'from-violet-700 to-fuchsia-600', glow: '#bb6dff', token: '#8b5cf6' },
  { id: 'grid', title: 'MEMORY CARDS', description: 'Flip & memorize: find every matching pair (guild, affiliation, ability set or same character).', difficulty: 'Easy', players: '', time: '', status: 'available', href: '/games/grid/about', color: 'from-pink-600 to-rose-500', glow: '#ff6fa5', token: '#ec4899' },
  { id: 'anime-grid', title: 'SL TIC TAC TOE', description: 'Cross constraints (AFFILIATION, GUILD, ABILITIES, CLASS, POWER) and validate every tile.', difficulty: 'Hard', players: '', time: '', status: 'available', href: '/games/anime-grid/about', color: 'from-emerald-600 to-green-600', glow: '#16c172', token: '#059669' },
  // Row 3
  { id: 'wordle', title: 'ANIME WORDLE', description: 'Guess the character in 6 tries: hints show attribute matches or mismatches.', difficulty: 'Medium', players: '', time: '', status: 'available', href: '/games/wordle/about', color: 'from-emerald-500 to-green-500', glow: '#4ade80', token: '#16a34a' },
  { id: 'sololevelingdle', title: 'SOLOLEVELINGDLE DAILY', description: 'Daily character challenge: deduce the target using guild, affiliation, class, abilities & power feedback. New character every day!', difficulty: 'Medium', players: '', time: '', status: 'available', href: '/games/SoloLevelingdle', color: 'from-green-600 to-stone-800', glow: '#22c55e', token: '#166534' },
  { id: 'impostor', title: 'IMPOSTOR', description: 'Identify the odd character out – the one that breaks the hidden theme.', difficulty: 'Hard', players: '', time: '', status: 'available', href: '/games/impostor/about', color: 'from-indigo-900 to-purple-700', glow: '#8e66ff', token: '#4f46e5' },
  // Row 4: Daily games
  { id: 'emoji-riddle', title: 'EMOJI RIDDLE', description: 'Decode which character the emojis represent. Each wrong guess reveals another clue.', difficulty: 'Medium', players: '', time: '', status: 'available', href: '/games/emoji-riddle', color: 'from-pink-500 to-fuchsia-600', glow: '#f472b6', token: '#ec4899' },
  { id: 'pixel-royale', title: 'PIXEL HUNTER', description: 'Guess the pixelated character as the image progressively reveals itself.', difficulty: 'Medium', players: '', time: '', status: 'available', href: '/games/pixel-royale', color: 'from-purple-600 to-indigo-700', glow: '#a78bfa', token: '#7c3aed' }
]

// Coming soon section removed per request

export default function HomePage() {
  // Auto-enable image cards: if /public/images/games/{id}1.webp exists, render a full clickable image.
  // Drop-in more images in that folder to switch other games to the same method.
  const IMAGE_CARD_VERSIONS = new Map<string, string>()
  const IMAGE_EXTENSIONS = new Map<string, string>()
  for (const g of games) {
    // Check for new naming convention: id1.webp, crewquiz1.webp, impostor12.webp, wordle1.jpg, etc.
    // Also check for .png and .jpg variants in case files were renamed
    const variants = [
      { file: `${g.id}1.webp`, ext: 'webp' },
      { file: `${g.id === 'crew-quiz' ? 'crewquiz' : g.id}1.webp`, ext: 'webp' },
      { file: `${g.id === 'impostor' ? 'impostor12' : g.id + '1'}.webp`, ext: 'webp' },
      { file: `${g.id}1.png`, ext: 'png' },
      { file: `${g.id === 'crew-quiz' ? 'crewquiz' : g.id}1.png`, ext: 'png' },
      { file: `${g.id}1.jpg`, ext: 'jpg' },
      { file: `${g.id === 'crew-quiz' ? 'crewquiz' : g.id}1.jpg`, ext: 'jpg' },
      { file: `${g.id}.webp`, ext: 'webp' },
      { file: `${g.id === 'emoji-riddle' ? 'emoji' : g.id === 'pixel-royale' ? 'pixel' : g.id}.webp`, ext: 'webp' }
    ]
    for (const v of variants) {
      const p = path.join(process.cwd(), 'public', 'images', 'games', v.file)
      if (fs.existsSync(p)) {
        try {
          const stat = fs.statSync(p)
          const ver = Math.floor(stat.mtimeMs).toString(36)
          IMAGE_CARD_VERSIONS.set(g.id, ver)
          IMAGE_EXTENSIONS.set(g.id, v.file)
        } catch {
          IMAGE_CARD_VERSIONS.set(g.id, '1')
          IMAGE_EXTENSIONS.set(g.id, v.file)
        }
        break
      }
    }
  }

  const imageCardVersions = Object.fromEntries(IMAGE_CARD_VERSIONS)
  const imageExtensions = Object.fromEntries(IMAGE_EXTENSIONS)

  // Enhanced structured data for SEO
  const websiteJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    'name': 'SoloLevelingHaus',
    'url': 'https://sololevelinghaus.com',
    'description': 'Play free Solo Leveling mini games online: Higher or Lower, Guild Quiz, Connections, Wordle, Memory Cards, SoloLevelingdle, and more. Test your Solo Leveling knowledge!',
    'potentialAction': {
      '@type': 'SearchAction',
      'target': 'https://sololevelinghaus.com/characters?q={search_term_string}',
      'query-input': 'required name=search_term_string'
    },
    'publisher': {
      '@type': 'Organization',
      'name': 'SoloLevelingHaus',
      'logo': {
        '@type': 'ImageObject',
        'url': 'https://sololevelinghaus.com/favicon-512x512.png'
      }
    }
  }

  const gamesCollectionJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    'name': 'Solo Leveling Mini Games Collection',
    'description': 'Collection of free Solo Leveling mini games: Higher or Lower power game, Guild Quiz, Wordle, Connections, Memory Cards, SoloLevelingdle, Tic Tac Toe, and Impostor.',
    'url': 'https://sololevelinghaus.com',
    'mainEntity': {
      '@type': 'ItemList',
      'itemListElement': games.map((game, index) => ({
        '@type': 'ListItem',
        'position': index + 1,
        'item': {
          '@type': 'VideoGame',
          'name': game.title,
          'description': game.description,
          'url': `https://sololevelinghaus.com${game.href.replace('/about', '')}`,
          'gamePlatform': 'Web Browser',
          'applicationCategory': 'Game',
          'offers': {
            '@type': 'Offer',
            'price': '0',
            'priceCurrency': 'USD'
          }
        }
      }))
    }
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(gamesCollectionJsonLd) }}
      />
      <HomeContent
        games={games}
        imageCardVersions={imageCardVersions}
        imageExtensions={imageExtensions}
      />
    </>
  )
}
