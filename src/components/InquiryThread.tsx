"use client";
import { useEffect, useState } from 'react';
import { useApp } from '@/context/AppContext';
import { usePreferences, useFormatters } from '@/context/PreferencesContext';
import { fetchCollection } from '@/lib/fetch-collection';
import type { Inquiry } from '@/types';

type Message = { id: string; sender_id: string; message: string; created_at: string };

export default function InquiryThread({ inquiry, isSeller, closed }: { inquiry: Inquiry; isSeller: boolean; closed: boolean }) {
  const { user, replyToInquiry } = useApp();
  const { translateText: t } = usePreferences();
  const { formatDate } = useFormatters();
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    setMessages([]);
    fetchCollection<Message>(`/api/inquiries/${encodeURIComponent(inquiry.id)}/messages`, 'messages', controller.signal)
      .then(rows => { if (!controller.signal.aborted) setMessages(rows); })
      .catch(() => { if (!controller.signal.aborted) setError('Unable to load messages.'); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [inquiry.id, user?.id, revision]);

  return <div className="space-y-3 pt-2">
    <button type="button" disabled={loading || sending} onClick={() => setRevision(value => value + 1)} className="text-sm text-[#1672DC] underline disabled:opacity-50">{t('Refresh messages')}</button>
    <div className="rounded-xl bg-[#F5F8FC] p-3 text-sm">
      <p className="whitespace-pre-wrap break-words">{inquiry.message}</p>
      <p className="mt-1 text-xs text-[#66758A]">{inquiry.buyerName} · {formatDate(inquiry.createdAt)}</p>
    </div>
    {loading && <p role="status" className="text-sm">{t('Loading messages…')}</p>}
    {messages.map(message => <div key={message.id} className={`rounded-xl p-3 text-sm ${message.sender_id === user?.id ? 'bg-blue-50' : 'bg-[#F5F8FC]'}`}>
      <p className="whitespace-pre-wrap break-words">{message.message}</p>
      <p className="mt-1 text-xs text-[#66758A]">{message.sender_id === user?.id ? t('You') : message.sender_id === inquiry.sellerId ? inquiry.sellerName : inquiry.buyerName} · {formatDate(message.created_at)}</p>
    </div>)}
    {error && <div role="alert" className="text-sm text-red-600">{t(error)} <button className="underline" onClick={() => setRevision(value => value + 1)}>{t('Retry')}</button></div>}
    {!closed && <form onSubmit={async event => {
      event.preventDefault();
      if (sending || !draft.trim()) return;
      setSending(true);
      try {
        if (await replyToInquiry(inquiry.id, draft.trim())) {
          setDraft('');
          setRevision(value => value + 1);
        }
      } finally { setSending(false); }
    }} className="space-y-2">
      <label className="block text-sm font-medium" htmlFor={`message-${inquiry.id}`}>{t(isSeller ? 'Your reply' : 'Your message')}</label>
      <textarea id={`message-${inquiry.id}`} value={draft} onChange={event => setDraft(event.target.value)} maxLength={5000} rows={3} required disabled={sending} className="w-full rounded-lg border border-[#D9E1EA] p-3 text-sm" />
      <button disabled={sending || loading || !!error || !draft.trim()} className="rounded-lg bg-[#1672DC] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{t(sending ? 'Sending…' : 'Send message')}</button>
    </form>}
  </div>;
}
