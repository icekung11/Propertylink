import { prisma } from "./prisma"
import { storedListingTranslation } from "./listing-translation"

export async function translatedListingIds(keyword: string): Promise<string[]> {
  const pattern = `%${keyword.replace(/[\\%_]/g, "\\$&")}%`
  const candidates = await prisma.$queryRaw<Array<{
    id: string
    title: string
    description: string | null
    translations: unknown
  }>>`
    SELECT id, title, description, content_translations AS translations
    FROM public.listings
    WHERE status = 'APPROVED' AND (
      content_translations #>> '{th,title}' ILIKE ${pattern}
      OR content_translations #>> '{th,description}' ILIKE ${pattern}
      OR content_translations #>> '{en,title}' ILIKE ${pattern}
      OR content_translations #>> '{en,description}' ILIKE ${pattern}
    )`
  const needle = keyword.toLowerCase()
  return candidates.filter(listing => (['th', 'en'] as const).some(language => {
    const text = storedListingTranslation(listing.translations, {
      title: listing.title, description: listing.description ?? "",
    }, language)
    return text && (text.title.toLowerCase().includes(needle) || text.description.toLowerCase().includes(needle))
  })).map(listing => listing.id)
}
