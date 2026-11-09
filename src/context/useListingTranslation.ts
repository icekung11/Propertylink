"use client";
import { useEffect, useState } from 'react';
import { usePreferences } from './PreferencesContext';
import type { ListingText } from '@/lib/listing-translation';

export function useListingTranslation(id: string, title: string, description: string, updatedAt: string) {
  const { preferences, loading } = usePreferences();
  const key = JSON.stringify([id, title, description, updatedAt, preferences.language]);
  const [result, setResult] = useState<{ key: string; text: ListingText | null } | null>(null);
  useEffect(() => {
    if (!id || loading) return;
    const controller = new AbortController();
    fetch(`/api/listings/${encodeURIComponent(id)}/translation?language=${preferences.language}`, { signal: controller.signal })
      .then(async response => {
        const data = await response.json();
        if (!response.ok || typeof data.translation?.title !== 'string' || typeof data.translation?.description !== 'string') throw new Error('Translation unavailable');
        if (!controller.signal.aborted) setResult({ key, text: data.translation });
      }).catch(() => { if (!controller.signal.aborted) setResult({ key, text: null }); });
    return () => controller.abort();
  }, [id, key, preferences.language, loading]);
  const active = result?.key === key ? result : null;
  return {
    title: active?.text ? active.text.title : title,
    description: active?.text ? active.text.description : description,
  };
}
