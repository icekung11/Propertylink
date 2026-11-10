"use client";
import { useState } from 'react';
import { Languages } from 'lucide-react';
import { usePreferences } from '@/context/PreferencesContext';
import type { Language } from '@/lib/preferences';

export default function HomeLanguageToggle() {
  const { preferences, loading, savePreferences, translateText } = usePreferences();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  return <div className="relative z-20 mt-5 mr-4 self-end sm:absolute sm:top-5 sm:right-8 sm:mt-0 sm:mr-0">
    <div role="group" aria-label={translateText('Language')} className="flex items-center gap-1 rounded-xl border border-white/25 bg-[#102B4B]/60 p-1.5 shadow-lg backdrop-blur-md">
      <Languages aria-hidden="true" className="mx-2 h-4 w-4 text-white/80" />
      {([{ language: 'th', label: 'TH', name: 'ภาษาไทย' }, { language: 'en', label: 'ENG', name: 'English' }] as const).map(option =>
        <button key={option.language} type="button" lang={option.language} aria-label={option.name}
          aria-pressed={preferences.language === option.language} disabled={loading || saving}
          onClick={async () => {
            if (saving || preferences.language === option.language) return;
            setSaving(true); setError('');
            try { await savePreferences({ ...preferences, language: option.language as Language }); }
            catch { setError('Unable to save settings.'); }
            finally { setSaving(false); }
          }}
          className={`min-h-11 min-w-11 rounded-lg px-3 py-1.5 text-xs font-semibold tracking-wide transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:opacity-50 sm:min-h-0 ${preferences.language === option.language ? 'bg-white text-[#102B4B] shadow-sm' : 'text-white/80 hover:bg-white/10 hover:text-white'}`}>
          {option.label}
        </button>)}
    </div>
    {error && <p role="alert" className="mt-2 max-w-64 rounded-lg bg-white p-2 text-sm text-red-600">{translateText(error)}</p>}
  </div>;
}
