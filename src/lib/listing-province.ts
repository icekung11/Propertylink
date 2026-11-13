import type { Prisma } from "@prisma/client"
import { localizedLocation } from "./location-labels"

export function parseListingProvince(value: unknown): string | null {
  if (typeof value !== "string") return null
  const province = value.trim()
  return province && province.length <= 200 ? province : null
}

export async function resolveListingProvince(tx: Prisma.TransactionClient, province: string) {
  const englishName = localizedLocation(province, "en")
  // Serialize matching names so concurrent drafts reuse the same province row.
  await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtextextended(${`listing-province:${englishName.toLowerCase()}`}, 0))::text`
  const existing = await tx.location.findFirst({
    where: {
      location_type: "province",
      OR: [province, englishName, localizedLocation(province, "th")].map(name => ({
        name: { equals: name, mode: "insensitive" },
      })),
    },
    orderBy: { id: "asc" },
    select: { id: true },
  })
  return existing ?? tx.location.create({
    data: { name: province, location_type: "province" },
    select: { id: true },
  })
}
