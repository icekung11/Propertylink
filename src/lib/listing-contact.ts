export const LISTING_CONTACT_FIELDS = [
  ["contactPhone", "Contact phone", "tel", 30],
  ["contactEmail", "Contact email", "email", 254],
  ["contactLine", "LINE ID", "text", 100],
] as const;

export function parseListingContact(body: Record<string, unknown>) {
  const data: Partial<Record<(typeof LISTING_CONTACT_FIELDS)[number][0], string | null>> = {};
  for (const [key, , , maxLength] of LISTING_CONTACT_FIELDS) {
    const value = body[key];
    if (value === undefined) continue;
    if (value !== null && typeof value !== "string") return null;
    const text = value?.trim() || null;
    if (text && (text.length > maxLength ||
      (key === "contactEmail" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)))) return null;
    data[key] = text;
  }
  return data;
}
