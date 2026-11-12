"use client";
import { useEffect, useRef, useState } from 'react';
import { Check, CheckCircle2, Clock3, Mail, Phone, Search, ShieldCheck, Users, X, XCircle, LoaderCircle, AlertCircle } from 'lucide-react';
import { usePreferences, useFormatters } from '@/context/PreferencesContext';

type Application = { id: string; email: string; phone: string; first_name: string; last_name: string; status: string; created_at: string; rejection_reason: string | null };
const button = 'inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1672DC] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50';

export default function OwnerAdminApplications({ onChanged, applicationId, refreshVersion }: { onChanged: () => void; applicationId?: string; refreshVersion: number }) {
  const { translateText: t } = usePreferences();
  const { formatDate } = useFormatters();
  const [rows, setRows] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [decision, setDecision] = useState<{ row: Application; action: 'approve' | 'reject' } | null>(null);
  const [reason, setReason] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (decision) dialog.current?.showModal(); }, [decision]);
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true);
      setError('');
      try {
        const response = await fetch('/api/owner/admin-applications', { signal: controller.signal, cache: 'no-store' });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        if (!controller.signal.aborted) setRows(data.applications);
      } catch {
        if (!controller.signal.aborted) setError('Unable to load Admin applications.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, [refreshVersion]);
  useEffect(() => {
    if (!loading && applicationId) document.getElementById(`application-${applicationId}`)?.scrollIntoView?.({ block: 'center', behavior: 'smooth' });
  }, [loading, applicationId]);
  const visible = rows.filter(row => (filter === 'all' || row.status === filter) &&
    `${row.first_name} ${row.last_name} ${row.email} ${row.phone}`.toLowerCase().includes(search.trim().toLowerCase()));
  const summary = [
    { status: 'pending', label: 'Pending review', icon: Clock3, color: 'bg-amber-50 text-amber-700' },
    { status: 'approved', label: 'Approved', icon: CheckCircle2, color: 'bg-emerald-50 text-emerald-700' },
    { status: 'rejected', label: 'Rejected', icon: XCircle, color: 'bg-red-50 text-red-600' },
  ];
  return <section className="mx-auto max-w-6xl space-y-6">
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-[#1672DC]"><ShieldCheck className="h-5 w-5" /></div>
        <div><h2 className="text-xl font-bold tracking-tight text-[#10243E]">{t('Admin applications')}</h2>
          <p className="mt-1 max-w-lg text-sm leading-relaxed text-[#66758A]">{t('Review applicants and manage access to your admin team.')}</p></div>
      </div>
    </div>
    <div className="grid grid-cols-3 gap-2 sm:gap-4">{summary.map(({ status, label, icon: Icon, color }) =>
      <div key={status} className="rounded-xl border border-[#D9E1EA] bg-white p-3 sm:p-5">
        <div className={`mb-3 inline-flex h-8 w-8 items-center justify-center rounded-lg ${color}`}><Icon className="h-4 w-4" /></div>
        <p className="text-2xl font-bold tabular-nums text-[#10243E]">{loading ? '\u2014' : rows.filter(row => row.status === status).length}</p>
        <p className="mt-1 text-xs text-[#66758A] sm:text-sm">{t(label)}</p>
      </div>)}</div>
    {error && !decision && <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700"><AlertCircle className="h-5 w-5 shrink-0" />{t(error)}</div>}
    <div className="overflow-hidden rounded-xl border border-[#D9E1EA] bg-white">
      <div className="flex flex-col gap-4 border-b border-[#D9E1EA] p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1 rounded-lg bg-[#F5F8FC] p-1" role="group" aria-label={t('Application status')}>
          {[['all', 'All applications'], ['pending', 'Pending review'], ['approved', 'Approved'], ['rejected', 'Rejected']].map(([value, label]) =>
            <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)}
              className={`rounded-md px-3 py-2 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-[#1672DC] ${filter === value ? 'bg-white text-[#10243E] shadow-sm' : 'text-[#66758A] hover:text-[#10243E]'}`}>{t(label)}</button>)}
        </div>
        <label className="relative block w-full lg:max-w-64"><span className="sr-only">{t('Search applicants')}</span>
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#66758A]" />
          <input type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder={t('Search applicants')}
            className="w-full rounded-lg border border-[#D9E1EA] bg-white py-2.5 pl-9 pr-3 text-sm text-[#10243E] outline-none placeholder:text-slate-400 focus:border-[#1672DC] focus:ring-2 focus:ring-blue-100" />
        </label>
      </div>
      {loading ? <div role="status" className="flex items-center justify-center gap-2 py-20 text-sm text-[#66758A]"><LoaderCircle className="h-5 w-5 animate-spin" />{t('Loading...')}</div> : visible.length === 0 ?
        <div className="px-6 py-16 text-center"><div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F5F8FC] text-[#66758A]"><Users className="h-6 w-6" /></div>
          <h3 className="text-sm font-semibold text-[#10243E]">{t(rows.length ? 'No matching applications.' : 'No Admin applications.')}</h3>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-[#66758A]">{t(rows.length ? 'Try another name, email or status.' : 'Verified applications will appear here when someone applies.')}</p>
        </div> : <div className="divide-y divide-[#D9E1EA]">{visible.map(row => {
          const style = row.status === 'pending' ? 'border-amber-200 bg-amber-50 text-amber-700' : row.status === 'approved' ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-red-200 bg-red-50 text-red-600';
          return <article id={`application-${row.id}`} key={row.id} className={`p-4 transition-colors hover:bg-slate-50/60 sm:p-5 ${applicationId === row.id ? 'bg-blue-50/50 ring-1 ring-inset ring-blue-200' : ''}`}>
            <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
              <div className="flex min-w-0 items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EEF3F9] text-sm font-semibold text-[#102B4B]">{row.first_name[0]}{row.last_name[0]}</div>
                <div className="min-w-0"><p className="break-words text-sm font-semibold text-[#10243E]">{row.first_name} {row.last_name}</p>
                  <div className="mt-1.5 flex flex-col gap-1.5 text-xs text-[#66758A] sm:flex-row sm:flex-wrap sm:gap-x-4">
                    <span className="flex min-w-0 items-center gap-1.5"><Mail className="h-3.5 w-3.5 shrink-0" /><span className="break-all">{row.email}</span></span>
                    <span className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" />{row.phone}</span>
                  </div>
                  <p className="mt-2 text-xs text-[#66758A]">{t('Applied on')} {formatDate(row.created_at)}</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3 xl:shrink-0">
                <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium capitalize ${style}`}><span className="h-1.5 w-1.5 rounded-full bg-current" />{t(row.status)}</span>
                {row.status === 'pending' && <div className="ml-auto flex gap-2">
                  <button className={`${button} border border-[#D9E1EA] bg-white text-[#66758A] hover:border-red-200 hover:bg-red-50 hover:text-red-600`} disabled={busy} onClick={() => { setDecision({ row, action: 'reject' }); setReason(''); setError(''); }}><X className="h-4 w-4" />{t('Reject')}</button>
                  <button className={`${button} bg-[#1672DC] text-white hover:bg-[#125BB8]`} disabled={busy} onClick={() => { setDecision({ row, action: 'approve' }); setReason(''); setError(''); }}><Check className="h-4 w-4" />{t('Approve')}</button>
                </div>}
              </div>
            </div>
            {row.rejection_reason && <div className="mt-4 rounded-lg bg-[#F5F8FC] px-3 py-2.5 text-xs leading-relaxed text-[#66758A]"><span className="font-semibold">{t('Rejection reason')}: </span><span className="whitespace-pre-wrap break-words">{row.rejection_reason}</span></div>}
          </article>;
        })}</div>}
    </div>
    {decision && <dialog ref={dialog} aria-labelledby="application-decision-title" onCancel={event => { event.preventDefault(); if (!busy) setDecision(null); }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%_-_2rem)] max-w-lg overflow-y-auto rounded-2xl border-0 bg-white p-0 text-[#10243E] shadow-2xl backdrop:bg-[#102B4B]/50 backdrop:backdrop-blur-sm">
      <form onSubmit={async event => {
        event.preventDefault(); if (busy) return; setBusy(true); setError('');
        try {
          const response = await fetch('/api/owner/admin-applications', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: decision.row.id, action: decision.action, reason }) });
          const data = await response.json(); if (!response.ok) throw new Error(data.error);
          setDecision(null); onChanged();
        } catch { setError('Unable to review application. It may already be reviewed or the account may already exist.'); }
        finally { setBusy(false); }
      }}>
        <div className="flex items-center justify-between border-b border-[#D9E1EA] px-6 py-4"><h3 id="application-decision-title" className="font-semibold">{t(decision.action === 'approve' ? 'Approve application' : 'Reject application')}</h3>
          <button type="button" disabled={busy} aria-label={t('Close')} onClick={() => setDecision(null)} className="rounded-lg p-2 text-[#66758A] hover:bg-slate-100"><X className="h-4 w-4" /></button></div>
        <div className="space-y-5 p-6">
          <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${decision.action === 'approve' ? 'bg-blue-50 text-[#1672DC]' : 'bg-red-50 text-red-600'}`}>{decision.action === 'approve' ? <ShieldCheck className="h-6 w-6" /> : <XCircle className="h-6 w-6" />}</div>
          <p className="text-sm leading-relaxed text-[#66758A]">{t(decision.action === 'approve' ? 'Create Admin account for' : 'Reject Admin application for')} <strong className="break-all font-medium text-[#10243E]">{decision.row.email}</strong>?</p>
          {decision.action === 'reject' && <label className="block text-sm font-medium">{t('Rejection reason')}<textarea required maxLength={1000} rows={4} value={reason} onChange={event => setReason(event.target.value)}
            className="mt-2 block w-full resize-y rounded-lg border border-[#D9E1EA] p-3 text-sm outline-none focus:border-[#1672DC] focus:ring-2 focus:ring-blue-100" /></label>}
          {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{t(error)}</p>}
        </div>
        <div className="flex justify-end gap-3 border-t border-[#D9E1EA] bg-[#F5F8FC] px-6 py-4"><button className={`${button} border border-[#D9E1EA] bg-white text-[#66758A] hover:bg-slate-100`} disabled={busy} type="button" onClick={() => setDecision(null)}>{t('Cancel')}</button>
          <button className={`${button} text-white ${decision.action === 'approve' ? 'bg-[#1672DC] hover:bg-[#125BB8]' : 'bg-red-600 hover:bg-red-700'}`} disabled={busy || (decision.action === 'reject' && !reason.trim())} type="submit">{busy && <LoaderCircle className="h-4 w-4 animate-spin" />}{t(busy ? 'Saving...' : 'Confirm')}</button></div>
      </form>
    </dialog>}
  </section>;
}
