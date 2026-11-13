import { translate } from "./translations"

export function categorySearchValue(value: string): string {
  const name = translate(value, "en").toLowerCase()
  return ({
    "single house": "house",
    "detached house": "house",
    condominium: "condo",
    "vacant land": "land",
    "commercial building": "commercial",
    commercial: "commercial",
  } as Record<string, string>)[name] ?? name
}
