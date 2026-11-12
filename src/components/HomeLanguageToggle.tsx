"use client";
import { useState } from 'react';
import { usePreferences } from '@/context/PreferencesContext';
import type { Language } from '@/lib/preferences';

function Flag({ language }: { language: Language }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 60 30" preserveAspectRatio="none"
      className="h-3.5 w-5 shrink-0 overflow-hidden rounded-[3px]">
      {language === 'th' ? (
        <>
          <path fill="#a51931" d="M0 0h60v30H0z" />
          <path fill="#f4f5f8" d="M0 5h60v20H0z" />
          <path fill="#2d2a4a" d="M0 10h60v10H0z" />
        </>
      ) : (
        <>
          <path fill="#012169" d="M0 0h60v30H0z" />
          <path stroke="#fff" strokeWidth="6" d="m0 0 60 30M60 0 0 30" />
          <path stroke="#c8102e" strokeWidth="2" d="m0 0 60 30M60 0 0 30" />
          <path stroke="#fff" strokeWidth="10" d="M0 15h60M30 0v30" />
          <path stroke="#c8102e" strokeWidth="6" d="M0 15h60M30 0v30" />
        </>
      )}
    </svg>
  );
}

export default function HomeLanguageToggle() {
  const { preferences, loading, savePreferences, translateText } = usePreferences();
  const [saving, setSaving] = useState(false);
  const [hasError, setHasError] = useState(false);
  const current = preferences.language;
  const next = current === 'th' ? 'en' : 'th';

  async function switchLanguage() {
    setHasError(false);
    setSaving(true);
    try {
      await savePreferences({ ...preferences, language: next });
    } catch {
      setHasError(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="relative shrink-0">
      <button type="button" disabled={loading || saving}
        aria-label={current === 'th' ? 'เปลี่ยนเป็นภาษาอังกฤษ' : 'Switch to Thai'}
        onClick={switchLanguage}
        className="group/language flex h-11 min-w-11 items-center justify-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1672DC] disabled:opacity-50">
        <span className="flex h-8 items-center gap-1.5 rounded-md border border-[#CBD9E8] bg-linear-to-b from-white to-[#EDF4FC] px-2 text-xs font-semibold text-[#334E68] shadow-sm transition-colors group-hover/language:border-[#7DADE3]">
          <Flag language={current} />
          <span>{current.toUpperCase()}</span>
        </span>
      </button>
      {hasError && (
        <p role="alert" className="absolute right-0 top-full z-20 mt-2 w-40 rounded-lg border border-red-200 bg-white px-2.5 py-2 text-xs text-red-700">
          {translateText('Unable to save settings.')}
        </p>
      )}
    </div>
  );
}
