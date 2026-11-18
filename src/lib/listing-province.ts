import type { Prisma } from "@prisma/client"
import { locationNameVariants } from "./location-labels"

function distinctEnglishName(name: string, english: string | null) {
  return english?.trim().toLowerCase() === name.trim().toLowerCase() ? null : english
}

export function parseListingProvince(value: unknown): string | null {
  if (typeof value !== "string") return null
  const province = value.trim()
  return province && province.length <= 200 ? province : null
}

export async function resolveListingProvince(tx: Prisma.TransactionClient, province: string) {
  const { english, names } = locationNameVariants(province)
  // Serialize matching names so concurrent drafts reuse the same province row.
  await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtextextended(${`listing-province:${(english ?? province).toLowerCase()}`}, 0))::text`
  const existing = await tx.location.findFirst({
    where: {
      location_type: "province",
      OR: names.flatMap(name => [
        { name: { equals: name, mode: "insensitive" as const } },
        { name_en: { equals: name, mode: "insensitive" as const } },
      ]),
    },
    orderBy: { id: "asc" },
    select: { id: true },
  })
  return existing ?? tx.location.create({
    data: { name: province, name_en: distinctEnglishName(province, english), location_type: "province" },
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

  const parent = base.parentId === null ? null : await tx.location.findUnique({ where: { id: base.parentId } })
  const grandparent = parent?.parentId == null ? null : await tx.location.findUnique({ where: { id: parent.parentId } })
  const linkedProvince = [base, parent, grandparent].find(row => row?.location_type === "province")
  const provinceName = linkedProvince?.name ?? base.name.split(",").at(-1)!.trim()
  const province = linkedProvince ?? await resolveListingProvince(tx, provinceName)

  async function resolveChild(parentId: bigint, type: "district" | "subdistrict", name: string, legacyName: string) {
    const { english, names } = locationNameVariants(name)
    await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtextextended(${'listing-area:' + parentId + ':' + type + ':' + (english ?? name).toLowerCase()}, 0))::text`
    const existing = await tx.location.findFirst({
      where: {
        parentId,
        location_type: type,
        OR: [
          ...[...names, legacyName].map(value => ({ name: { equals: value, mode: "insensitive" as const } })),
          ...names.map(value => ({ name_en: { equals: value, mode: "insensitive" as const } })),
        ],
      },
      orderBy: { id: "asc" },
    })
    return existing ?? tx.location.create({
      data: { parentId, location_type: type, name, name_en: distinctEnglishName(name, english) },
    })
  }

  const district = address.district
    ? await resolveChild(province.id, "district", address.district, [address.district, provinceName].join(", "))
    : province
  return address.subdistrict
    ? resolveChild(district.id, "subdistrict", address.subdistrict, [address.subdistrict, address.district, provinceName].filter(Boolean).join(", "))
    : district
}

