export const LISTING_ADDRESS_FIELDS = [
  ['district', 'District', 200],
  ['subdistrict', 'Subdistrict', 200],
  ['postalCode', 'Postal Code', 5],
] as const;

export function parseListingAddress(body: Record<string, unknown>) {
  const data: Partial<Record<(typeof LISTING_ADDRESS_FIELDS)[number][0], string | null>> = {};
  for (const [key, , maxLength] of LISTING_ADDRESS_FIELDS) {
    const value = body[key];
    if (value === undefined) continue;
    if (value !== null && typeof value !== 'string') return null;
    const text = value?.trim() || null;
    if (text && (text.length > maxLength || (key === 'postalCode' && !/^[0-9]{5}$/.test(text)))) return null;
    data[key] = text;
  }
  return data;
}
