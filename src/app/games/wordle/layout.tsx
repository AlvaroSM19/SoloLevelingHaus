import { Metadata } from 'next'
import { generateGameMetadata, generateGameJsonLd } from '@/lib/seo'

export const metadata: Metadata = generateGameMetadata('wordle')

export default function WordleLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const jsonLd = generateGameJsonLd('wordle', 'https://SOLOLEVELINGHAUS.com/games/wordle')
  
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
