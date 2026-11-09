/** Phone access is handled by the authenticated reveal-phone endpoint. */
export function publicListing<T extends { contactPhone?: string | null; contentTranslations?: unknown }>(row: T) {
  const { contactPhone: _phone, contentTranslations: _translations, ...listing } = row;
  return listing;
}
