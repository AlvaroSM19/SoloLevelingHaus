import { Metadata } from 'next'

// SEO metadata for each game
export const gamesSeoData: Record<string, {
  title: string
  description: string
  keywords: string[]
  ogTitle: string
  ogDescription: string
}> = {
  'higher-lower': {
    title: 'Solo Leveling Higher or Lower – Power Rating Guessing Game',
    description: 'Play Solo Leveling Higher or Lower! Guess if the next power rating is higher or lower. Test your knowledge of Solo Leveling power levels from Jinwoo to the Monarchs. Free online power game.',
    keywords: [
      'Solo Leveling higher lower', 'Solo Leveling higher or lower', 'Solo Leveling power game',
      'Guess the Power Rating Solo Leveling', 'Solo Leveling power quiz', 'higher lower power',
      'power rating game', 'Solo Leveling power game', 'Power Rating Guessing Game'
    ],
    ogTitle: 'Solo Leveling Higher or Lower – Guess the Power Rating!',
    ogDescription: 'Can you guess if the next power rating is higher or lower? Test your Solo Leveling knowledge!'
  },
  'crew-quiz': {
    title: 'Solo Leveling Guild Quiz – Name All Members',
    description: 'Solo Leveling Guild Quiz: Can you name every member of the Ahjin Guild, Hunters Guild, or other organizations? Test your Solo Leveling knowledge with this timed trivia game.',
    keywords: [
      'Solo Leveling Guild Quiz', 'Solo Leveling trivia', 'hunter guild quiz', 'Solo Leveling quiz',
      'name the guild Solo Leveling', 'Solo Leveling guild quiz', 'hunter guild quiz',
      'Solo Leveling guild members', 'Solo Leveling quizzes'
    ],
    ogTitle: 'Solo Leveling Guild Quiz – How Many Can You Name?',
    ogDescription: 'Name every guild member before time runs out! Ahjin Guild, Shadow Army, and more.'
  },
  'connections': {
    title: 'Solo Leveling Connections – Group Characters by Theme',
    description: 'Play Solo Leveling Connections! Find 4 groups of 4 characters connected by theme, affiliation, guild, or traits. Like NYT Connections but with Solo Leveling characters.',
    keywords: [
      'Solo Leveling connections', 'Solo Leveling puzzle', 'Solo Leveling character groups',
      'connections game Solo Leveling', 'Solo Leveling nyt connections', 'anime connections',
      'group characters Solo Leveling', 'Solo Leveling categories game'
    ],
    ogTitle: 'Solo Leveling Connections – Find the Hidden Groups!',
    ogDescription: 'Spot the 4 hidden categories connecting 16 Solo Leveling characters. Can you solve it?'
  },
  'wordle': {
    title: 'Anime Wordle – Solo Leveling Character Guessing Game',
    description: 'Play Anime Wordle with Solo Leveling characters! Guess the hidden character name in 6 tries. Green, yellow, and gray hints guide you. Free Solo Leveling Wordle game.',
    keywords: [
      'anime wordle', 'Solo Leveling wordle', 'wordle anime characters',
      'Solo Leveling word game', 'guess the anime character', 'Solo Leveling name game',
      'anime guessing game', 'wordle Solo Leveling edition'
    ],
    ogTitle: 'Anime Wordle – Guess the Solo Leveling Character!',
    ogDescription: 'Can you guess the hidden Solo Leveling character in 6 tries? Play Anime Wordle now!'
  },
  'SoloLevelingdle': {
    title: 'SoloLevelingdle – Daily Solo Leveling Character Guessing Game',
    description: 'Play SoloLevelingdle! Guess the Solo Leveling character using attribute hints: guild, origin, class, abilities, and power. Like Wordle but for Solo Leveling fans.',
    keywords: [
      'SoloLevelingdle', 'Solo Leveling guessing game', 'guess the Solo Leveling character',
      'Solo Leveling daily game', 'Solo Leveling character quiz', 'solo leveling dle',
      'Solo Leveling attributes game', 'hunter class guessing game'
    ],
    ogTitle: 'SoloLevelingdle – Guess the Character by Attributes!',
    ogDescription: 'Use crew, class, abilities, and power hints to guess the Solo Leveling character!'
  },
  'grid': {
    title: 'Solo Leveling Memory Cards – Match Character Pairs',
    description: 'Play Solo Leveling Memory Cards! Flip and match character pairs by guild, affiliation, abilities, or identity. Classic memory game with Solo Leveling characters.',
    keywords: [
      'Solo Leveling memory game', 'Solo Leveling matching game', 'anime memory cards',
      'Solo Leveling card game', 'match pairs Solo Leveling', 'Solo Leveling flip cards',
      'memory game anime', 'Solo Leveling concentration game'
    ],
    ogTitle: 'Solo Leveling Memory Cards – Match the Pairs!',
    ogDescription: 'Flip cards and find matching Solo Leveling character pairs. Test your memory!'
  },
  'anime-grid': {
    title: 'Solo Leveling Tic Tac Toe – Character Grid Puzzle',
    description: 'Play Solo Leveling Tic Tac Toe! Fill the 3x3 grid with characters matching row and column constraints. Affiliation, guild, abilities, class, and power challenges.',
    keywords: [
      'Solo Leveling tic tac toe', 'Solo Leveling grid game', 'anime grid puzzle',
      'Solo Leveling character grid', 'immaculate grid Solo Leveling', 'Solo Leveling puzzle game',
      'anime tic tac toe', 'Solo Leveling crossword grid'
    ],
    ogTitle: 'Solo Leveling Tic Tac Toe – Solve the Grid!',
    ogDescription: 'Fill the grid with characters matching both row and column conditions!'
  },
  'impostor': {
    title: 'Solo Leveling Impostor – Spot the Odd One Out',
    description: 'Play Solo Leveling Impostor! Find the character that does NOT belong to the category. Quick reflex game testing your Solo Leveling knowledge.',
    keywords: [
      'Solo Leveling impostor', 'Solo Leveling odd one out', 'spot the fake Solo Leveling',
      'Solo Leveling find the impostor', 'which one doesnt belong Solo Leveling',
      'Solo Leveling category game', 'anime impostor game'
    ],
    ogTitle: 'Solo Leveling Impostor – Spot the Fake!',
    ogDescription: 'One character doesn\'t belong. Can you spot the impostor before time runs out?'
  },
  'emoji-riddle': {
    title: 'Emoji Riddle – Guess the Solo Leveling Character by Emojis',
    description: 'Play Emoji Riddle! Decode which Solo Leveling character the emojis represent. Each wrong guess reveals a new clue. Daily challenge for Solo Leveling fans.',
    keywords: [
      'emoji riddle Solo Leveling', 'Solo Leveling emoji game', 'emoji quiz anime',
      'guess character by emoji', 'Solo Leveling daily game', 'emoji guessing game',
      'Solo Leveling emoji riddle', 'anime emoji quiz'
    ],
    ogTitle: 'Emoji Riddle – Decode the Solo Leveling Character!',
    ogDescription: 'Can you figure out which Solo Leveling character the emojis represent? New daily challenge!'
  },
  'pixel-royale': {
    title: 'Pixel Hunter – Guess the Pixelated Solo Leveling Character',
    description: 'Play Pixel Hunter! Guess the hidden Solo Leveling character as the pixelated image gradually reveals itself. Daily challenge with blur, zoom, and pixelation.',
    keywords: [
      'pixel Solo Leveling', 'pixelated character game', 'Solo Leveling pixel quiz',
      'blur character game', 'Solo Leveling image guessing', 'Pixel Hunter game',
      'anime pixel game', 'guess the character pixel'
    ],
    ogTitle: 'Pixel Hunter – Guess the Pixelated Character!',
    ogDescription: 'The image is pixelated and blurred. Can you guess the Solo Leveling character as it reveals?'
  },
  'tapone': {
    title: 'Tap One – Solo Leveling Squad Builder Game',
    description: 'Play Tap One! Build your 10-character hunter squad with perfect timing. Rare characters, synergy bonuses, and power rankings. Reflex game for Solo Leveling fans.',
    keywords: [
      'Solo Leveling tap game', 'Solo Leveling squad builder', 'Solo Leveling reflex game',
      'tap one Solo Leveling', 'build a squad Solo Leveling', 'anime timing game',
      'Solo Leveling arcade game', 'Solo Leveling character collection'
    ],
    ogTitle: 'Tap One – Build Your Ultimate Hunter Squad!',
    ogDescription: 'Tap at the perfect moment to recruit rare characters and build the ultimate squad!'
  }
}

// Generate JSON-LD structured data for a game
export function generateGameJsonLd(gameId: string, url: string) {
  const game = gamesSeoData[gameId]
  if (!game) return null

  return {
    '@context': 'https://schema.org',
    '@type': 'VideoGame',
    'name': game.title.split(' – ')[0],
    'description': game.description,
    'url': url,
    'genre': ['Puzzle', 'Quiz', 'Casual'],
    'gamePlatform': ['Web Browser'],
    'applicationCategory': 'Game',
    'operatingSystem': 'Any',
    'offers': {
      '@type': 'Offer',
      'price': '0',
      'priceCurrency': 'USD',
      'availability': 'https://schema.org/InStock'
    },
    'author': {
      '@type': 'Organization',
      'name': 'SOLOLEVELINGHAUS',
      'url': 'https://SOLOLEVELINGHAUS.com'
    },
    'publisher': {
      '@type': 'Organization',
      'name': 'SOLOLEVELINGHAUS',
      'url': 'https://SOLOLEVELINGHAUS.com'
    },
    'inLanguage': 'en',
    'isAccessibleForFree': true
  }
}

// Generate metadata for a game page
export function generateGameMetadata(gameId: string): Metadata {
  const game = gamesSeoData[gameId]
  if (!game) {
    return {
      title: 'Solo Leveling Mini Game',
      description: 'Play free Solo Leveling mini games online at SOLOLEVELINGHAUS.'
    }
  }

  return {
    title: game.title,
    description: game.description,
    keywords: game.keywords,
    alternates: {
      canonical: `/games/${gameId}`,
    },
    openGraph: {
      title: game.ogTitle,
      description: game.ogDescription,
      url: `https://SOLOLEVELINGHAUS.com/games/${gameId}`,
      type: 'website',
      images: [
        {
          url: `/images/games-ft/${gameId === 'grid' ? 'animegridft' : gameId === 'anime-grid' ? 'gridft' : gameId.replace('-', '')}ft.webp`,
          width: 1200,
          height: 630,
          alt: game.ogTitle,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: game.ogTitle,
      description: game.ogDescription,
    },
  }
}

// Generate metadata for about pages
export function generateAboutMetadata(gameId: string): Metadata {
  const game = gamesSeoData[gameId]
  if (!game) {
    return {
      title: 'How to Play',
      description: 'Learn how to play this Solo Leveling mini game.'
    }
  }

  return {
    title: `How to Play ${game.title.split(' – ')[0]}`,
    description: `Learn how to play ${game.title.split(' – ')[0]}. Quick guide with rules, tips, and strategies for this Solo Leveling game.`,
    keywords: [...game.keywords, 'how to play', 'rules', 'guide', 'tutorial'],
    alternates: {
      canonical: `/games/${gameId}/about`,
    },
    openGraph: {
      title: `How to Play ${game.title.split(' – ')[0]}`,
      description: `Quick guide: rules, tips and strategies for ${game.title.split(' – ')[0]}`,
      url: `https://SOLOLEVELINGHAUS.com/games/${gameId}/about`,
      type: 'article',
    },
  }
}

// Homepage structured data
export const homepageJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  'name': 'SOLOLEVELINGHAUS',
  'url': 'https://SOLOLEVELINGHAUS.com',
  'description': 'Play free Solo Leveling mini games online: Higher or Lower, Guild Quiz, Connections, Wordle, Memory Cards, SoloLevelingdle, and more.',
  'potentialAction': {
    '@type': 'SearchAction',
    'target': 'https://SOLOLEVELINGHAUS.com/characters?q={search_term_string}',
    'query-input': 'required name=search_term_string'
  },
  'publisher': {
    '@type': 'Organization',
    'name': 'SOLOLEVELINGHAUS',
    'logo': {
      '@type': 'ImageObject',
      'url': 'https://SOLOLEVELINGHAUS.com/favicon-512x512.png'
    }
  }
}

// Collection page structured data
export const gamesCollectionJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  'name': 'Solo Leveling Mini Games Collection',
  'description': 'Collection of free Solo Leveling mini games: Higher or Lower, Guild Quiz, Wordle, Connections, Memory Cards, and more.',
  'url': 'https://SOLOLEVELINGHAUS.com',
  'hasPart': Object.entries(gamesSeoData).map(([id, game]) => ({
    '@type': 'VideoGame',
    'name': game.title.split(' – ')[0],
    'url': `https://SOLOLEVELINGHAUS.com/games/${id}`,
    'description': game.ogDescription
  }))
}
