export type Language = 'en' | 'th';
export type DisplayCurrency = 'THB';
export interface Preferences {
  language: Language;
  currency: DisplayCurrency;
  showUnreadBadge: boolean;
}
export const DEFAULT_PREFERENCES: Preferences = { language: 'th', currency: 'THB', showUnreadBadge: true };
export function validPreferences(value: unknown): value is Preferences {
  if (!value || typeof value !== 'object') return false;
  const data = value as Preferences;
  return ['en','th'].includes(data.language) && data.currency === 'THB' && typeof data.showUnreadBadge === 'boolean';
}

// Preserve saved language and notification choices while retiring legacy USD settings.
export function normalizePreferences(value: unknown): Preferences {
  if (!value || typeof value !== 'object') return { ...DEFAULT_PREFERENCES };
  const data = value as Record<string, unknown>;
  return {
    language: data.language === 'en' || data.language === 'th' ? data.language : DEFAULT_PREFERENCES.language,
    currency: 'THB',
    showUnreadBadge: typeof data.showUnreadBadge === 'boolean' ? data.showUnreadBadge : DEFAULT_PREFERENCES.showUnreadBadge,
  };
}
