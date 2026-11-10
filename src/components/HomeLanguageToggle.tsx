"use client";
import { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { usePreferences } from '@/context/PreferencesContext';
import type { Language } from '@/lib/preferences';

const OPTIONS = [
  { language: 'th', label: 'TH', name: 'ภาษาไทย' },
  { language: 'en', label: 'EN', name: 'English' },
] as const;

function Flag({ language }: { language: Language }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 60 30" preserveAspectRatio="none"
      className="h-3.5 w-5 shrink-0 overflow-hidden rounded-[3px] shadow-sm ring-1 ring-black/10">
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
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const optionsId = useId();
  const current = preferences.language;

  useEffect(() => {
    if (!open) return;
    const dismiss = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [open]);

  async function selectLanguage(language: Language) {
    setError('');
    if (language !== current) {
      setSaving(true);
      try {
        await savePreferences({ ...preferences, language });
      } catch {
        setError('Unable to save settings.');
        return;
      } finally {
        setSaving(false);
      }
    }
    setOpen(false);
    trigger.current?.focus();
  }

  return (
    <div ref={root} className="relative shrink-0"
      onKeyDown={event => {
        if (event.key === 'Escape' && open) {
          setOpen(false);
          trigger.current?.focus();
        }
      }}>
      <button ref={trigger} type="button" disabled={loading}
        aria-label={translateText('Language')} aria-expanded={open} aria-controls={optionsId}
        onClick={() => { setError(''); setOpen(!open); }}
        className="flex h-11 items-center gap-1.5 rounded-lg border border-[#CBD9E8] bg-linear-to-b from-white to-[#EDF4FC] px-2 text-xs font-bold text-[#10243E] shadow-[0_2px_0_#D9E5F3,0_4px_8px_#102B4B14] transition-colors hover:border-[#7DADE3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1672DC] disabled:opacity-50">
        <Flag language={current} />
        <span>{current.toUpperCase()}</span>
        <ChevronDown aria-hidden="true" className={`h-3.5 w-3.5 text-[#526A83] transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div id={optionsId} role="group" aria-label={translateText('Language')}
          className="absolute right-0 top-full z-20 mt-2 w-40 rounded-xl border border-[#D9E5F3] bg-white p-1.5 shadow-[0_10px_25px_#102B4B26,0_2px_5px_#102B4B1A]">
          {OPTIONS.map(option => (
            <button key={option.language} type="button" lang={option.language}
              aria-pressed={current === option.language} disabled={loading || saving}
              onClick={() => void selectLanguage(option.language)}
              className={`flex min-h-11 w-full items-center gap-2 rounded-lg px-2.5 text-left text-sm font-semibold focus-visible:outline-2 focus-visible:outline-[#1672DC] disabled:opacity-50 ${current === option.language ? 'bg-[#EAF3FF] text-[#125BB8]' : 'text-[#10243E] hover:bg-[#F2F6FB]'}`}>
              <Flag language={option.language} />
              <span className="flex-1">{option.name}</span>
              {current === option.language && <Check aria-hidden="true" className="h-4 w-4" />}
            </button>
          ))}
          {error && <p role="alert" className="px-2.5 py-2 text-xs text-red-700">{translateText(error)}</p>}
        </div>
      )}
    </div>
  );
}
