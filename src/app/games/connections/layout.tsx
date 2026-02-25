import { Metadata } from 'next'
import { generateGameMetadata, generateGameJsonLd } from '@/lib/seo'

export const metadata: Metadata = generateGameMetadata('connections')

export default function ConnectionsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const jsonLd = generateGameJsonLd('connections', 'https://SOLOLEVELINGHAUS.com/games/connections')
  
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
