import { Metadata } from 'next'
import { generateGameMetadata, generateGameJsonLd } from '@/lib/seo'

export const metadata: Metadata = generateGameMetadata('anime-grid')

export default function AnimeGridLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const jsonLd = generateGameJsonLd('anime-grid', 'https://SOLOLEVELINGHAUS.com/games/anime-grid')
  
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {children}
    </>
  )
}
