import { MetadataRoute } from 'next'

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://SOLOLEVELINGHAUS.com'
  const currentDate = new Date().toISOString()

  // Main pages
  const mainPages = [
    { url: baseUrl, lastModified: currentDate, changeFrequency: 'daily' as const, priority: 1.0 },
    { url: `${baseUrl}/auth`, lastModified: currentDate, changeFrequency: 'monthly' as const, priority: 0.3 },
    { url: `${baseUrl}/leaderboard`, lastModified: currentDate, changeFrequency: 'hourly' as const, priority: 0.7 },
    { url: `${baseUrl}/characters`, lastModified: currentDate, changeFrequency: 'weekly' as const, priority: 0.6 },
    { url: `${baseUrl}/privacy`, lastModified: currentDate, changeFrequency: 'yearly' as const, priority: 0.1 },
    { url: `${baseUrl}/terms`, lastModified: currentDate, changeFrequency: 'yearly' as const, priority: 0.1 },
  ]

  // Games - high priority for SEO
  const games = [
    'higher-lower',
    'crew-quiz', 
    'connections',
    'wordle',
    'sololevelingdle',
    'grid',
    'anime-grid',
    'impostor',
    'tapone',
  ]

  const gamePages = games.flatMap(game => [
    {
      url: `${baseUrl}/games/${game}`,
      lastModified: currentDate,
      changeFrequency: 'weekly' as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/games/${game}/about`,
      lastModified: currentDate,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
  ])

  return [...mainPages, ...gamePages]
}
