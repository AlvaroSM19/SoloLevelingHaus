import { Metadata } from 'next'
import { generateGameMetadata, generateGameJsonLd } from '@/lib/seo'

export const metadata: Metadata = generateGameMetadata('grid')

export default function MemoryGridLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const jsonLd = generateGameJsonLd('grid', 'https://SOLOLEVELINGHAUS.com/games/grid')
  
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
