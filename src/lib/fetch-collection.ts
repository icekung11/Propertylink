// Follow the API's bounded pages rather than silently truncating account data.
export async function fetchCollection<T = any>(path: string, key: string, signal?: AbortSignal): Promise<T[]> {
  const rows: T[] = [];
  for (let offset = 0; ; offset += 100) {
    const url = new URL(path, window.location.origin);
    url.searchParams.set('limit', '100');
    url.searchParams.set('offset', String(offset));
    const response = await fetch(url.pathname + url.search, { signal, cache: 'no-store' });
    if (!response.ok) throw new Error('Unable to load account data.');
    const data = await response.json();
    const page = data[key];
    if (!Array.isArray(page)) throw new Error('Unable to load account data.');
    rows.push(...page);
    if (page.length < 100) return rows;
  }
}
