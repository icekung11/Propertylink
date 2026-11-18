import type { Language } from './preferences';

// Reference location labels only. Unknown names and free-form address text stay intact.
const THAI_LOCATIONS: Record<string, string> = {
  Bangkok: 'กรุงเทพมหานคร',
  'Chiang Mai': 'เชียงใหม่',
  Phuket: 'ภูเก็ต',
  Watthana: 'วัฒนา',
  'Khlong Toei': 'คลองเตย',
  'Charoen Nakhon': 'เจริญนคร',
  'Phra Khanong': 'พระโขนง',
  Asoke: 'อโศก',
  'Lat Krabang': 'ลาดกระบัง',
  'Huai Khwang': 'ห้วยขวาง',
  'Bang Na': 'บางนา',
  Rangsit: 'รังสิต',
  'Pathum Thani': 'ปทุมธานี',
  Nonthaburi: 'นนทบุรี',
  'Nakhon Nayok': 'นครนายก',
  'Bang Kapi': 'บางกะปิ',
  'Khlong San': 'คลองสาน',
  'Khlong Ton Sai': 'คลองต้นไทร',
  Ongkharak: 'องครักษ์',
  Klongyai: 'คลองใหญ่',
  Thailand: 'ประเทศไทย',
};
const ENGLISH_LOCATIONS = Object.fromEntries(Object.entries(THAI_LOCATIONS).map(([en, th]) => [th, en]));
const BANGKOK_ALIASES = ['กรุงเทพ', 'กรุงเทพฯ'];
for (const alias of BANGKOK_ALIASES) ENGLISH_LOCATIONS[alias] = 'Bangkok';

export function locationNameVariants(value: string) {
  const name = value.trim();
  const english = (Object.prototype.hasOwnProperty.call(ENGLISH_LOCATIONS, name) ? ENGLISH_LOCATIONS[name] : undefined)
    ?? (name.toLowerCase() === 'nakhonnayok' ? 'Nakhon Nayok' : undefined)
    ?? Object.keys(THAI_LOCATIONS).find(key => key.toLowerCase() === name.toLowerCase())
    ?? (/^[a-z][a-z .'-]*$/i.test(name) ? name : null);
  const thai = english ? THAI_LOCATIONS[english] : undefined;
  const aliases = english === 'Bangkok' ? BANGKOK_ALIASES : [];
  return { english, names: [...new Set([name, english, thai, ...aliases].filter((x): x is string => !!x))] };
}

export function localizedLocation(value: string, language: Language): string {
  return value.split(/(,\s*)/).map((part, index) => {
    if (index % 2) return part;
    const key = part.trim();
    const label = language === 'th' ? THAI_LOCATIONS[key] : ENGLISH_LOCATIONS[key];
    return label ? part.replace(key, label) : part;
  }).join('');
}

export function locationSearchTerms(value: string): string[] {
  const needle = value.trim().toLowerCase();
  const terms = [value, localizedLocation(value, 'th'), localizedLocation(value, 'en')];
  for (const [english, thai] of Object.entries(THAI_LOCATIONS)) {
    if (english.toLowerCase().includes(needle) || thai.includes(needle)) terms.push(english, thai);
  }
  if (terms.includes('Bangkok')) terms.push(...BANGKOK_ALIASES);
  return [...new Set(terms)];
}
