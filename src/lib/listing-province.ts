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

type ListingArea = { district?: string | null; subdistrict?: string | null }

export async function resolveListingArea(
  tx: Prisma.TransactionClient,
  baseId: bigint,
  address: ListingArea,
) {
  const base = await tx.location.findUniqueOrThrow({ where: { id: baseId } })
  if (address.district === undefined && address.subdistrict === undefined) return base

  const parts = base.name.split(",").map(part => part.trim())
  const province = base.location_type === "province" ? base : await resolveListingProvince(tx, parts.at(-1) ?? base.name)
  const provinceName = base.location_type === "province" ? base.name : parts.at(-1) ?? base.name

  async function resolveChild(parentId: bigint, type: "district" | "subdistrict", name: string) {
    await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtextextended(${'listing-area:' + parentId + ':' + type + ':' + name.toLowerCase()}, 0))::text`
    const existing = await tx.location.findFirst({
      where: { parentId, location_type: type, name: { equals: name, mode: "insensitive" } },
      orderBy: { id: "asc" },
    })
    return existing ?? tx.location.create({ data: { parentId, location_type: type, name } })
  }

  const district = address.district
    ? await resolveChild(province.id, "district", [address.district, provinceName].join(", "))
    : province
  return address.subdistrict
    ? resolveChild(district.id, "subdistrict", [address.subdistrict, address.district, provinceName].filter(Boolean).join(", "))
    : district
}
