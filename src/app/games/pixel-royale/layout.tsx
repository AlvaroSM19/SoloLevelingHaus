import { Metadata } from 'next'
import { generateGameMetadata, generateGameJsonLd } from '@/lib/seo'

export const metadata: Metadata = generateGameMetadata('pixel-royale')

export default function PixelRoyaleLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const jsonLd = generateGameJsonLd('pixel-royale', 'https://SOLOLEVELINGHAUS.com/games/pixel-royale')
  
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
