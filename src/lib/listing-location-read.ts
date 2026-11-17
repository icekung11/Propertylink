import type { Location, Prisma } from "@prisma/client"

export async function describeListingLocations<T extends { locations: Location }>(
  db: Pick<Prisma.TransactionClient, "location">,
  listings: T[],
): Promise<T[]> {
  const locations = new Map(listings.map(({ locations }) => [locations.id, locations]))
  let level = [...locations.values()]
  for (let depth = 0; depth < 2; depth++) {
    const ids = [...new Set(level.flatMap(row => row.parentId === null ? [] : [row.parentId]))]
      .filter(id => !locations.has(id))
    if (!ids.length) break
    level = await db.location.findMany({ where: { id: { in: ids } } })
    for (const row of level) locations.set(row.id, row)
  }
  return listings.map(listing => {
    const leaf = listing.locations
    const parent = leaf.parentId === null ? undefined : locations.get(leaf.parentId)
    let name = leaf.name
    if (!name.includes(",") && parent) {
      if (leaf.location_type === "subdistrict" && parent.location_type === "province") {
        name = [name, parent.name].join(", ")
      }
      if (leaf.location_type === "district" && parent.location_type === "province") {
        name = [name, parent.name].join(", ")
      }
      if (leaf.location_type === "subdistrict" && parent.location_type === "district") {
        const province = parent.parentId === null ? undefined : locations.get(parent.parentId)
        const districtPath = parent.name.includes(",") ? parent.name
          : [parent.name, province?.location_type === "province" ? province.name : undefined].filter(Boolean).join(", ")
        name = [name, districtPath].join(", ")
      }
    }
    return { ...listing, locations: { ...leaf, name } }
  })
}
