"use client";
import { useEffect, useState } from 'react';
import { Activity, BarChart3, CheckCircle, ClipboardList, EyeOff, RefreshCw, RotateCcw, XCircle } from 'lucide-react';
import { usePreferences, useFormatters } from '@/context/PreferencesContext';
import { useApp } from '@/context/AppContext';
import { ACTION_LABELS, REPORT_ACTIONS, type AdminReport } from '@/lib/admin-reports';

const STATUS_CARDS = [
  { status: 'PENDING', label: 'Pending review', icon: ClipboardList, color: 'text-amber-700 bg-amber-50' },
  { status: 'APPROVED', label: 'Published listings', icon: CheckCircle, color: 'text-emerald-700 bg-emerald-50' },
  { status: 'REVISION_REQUIRED', label: 'Needs Revision', icon: RotateCcw, color: 'text-blue-700 bg-blue-50' },
  { status: 'REJECTED', label: 'Rejected', icon: XCircle, color: 'text-red-700 bg-red-50' },
  { status: 'HIDDEN', label: 'Hidden', icon: EyeOff, color: 'text-slate-700 bg-slate-100' },
];
const button = 'rounded-lg border border-[#D9E1EA] bg-white px-3 py-2 text-sm text-[#10243E] hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed';

export default function AdminReports({ refreshKey }: { refreshKey: number }) {
  const { user } = useApp();
  const { translateText: t } = usePreferences();
  const { formatDate, formatDateTime, formatNumber } = useFormatters();
  const [days, setDays] = useState(30), [page, setPage] = useState(1), [reload, setReload] = useState(0);
  const [report, setReport] = useState<AdminReport | null>(null);
  const [loading, setLoading] = useState(true), [error, setError] = useState(false);
  const limit = 10;
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setError(false); setReport(null);
    fetch(`/api/admin/reports?days=${days}&limit=${limit}&offset=${(page - 1) * limit}`, { signal: controller.signal, cache: 'no-store' })
      .then(async response => {
        if (!response.ok) throw new Error();
        const data = await response.json();
        if (controller.signal.aborted) return;
        const lastPage = Math.max(1, Math.ceil(data.report.totalActions / limit));
        if (page > lastPage) { setPage(lastPage); return; }
        setReport(data.report);
      }).catch(() => { if (!controller.signal.aborted) setError(true); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [days, page, reload, refreshKey, user?.id]);
  const maxDaily = Math.max(1, ...(report?.daily.map(day => day.total) ?? []));
  return <section aria-label={t('Moderation reports')} className="space-y-6">
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div><h2 className="text-xl font-bold text-[#10243E]">{t('Moderation reports')}</h2>
        <p className="mt-1 text-sm text-[#66758A]">{t('Live listing statuses and your moderation activity.')}</p></div>
      <div className="flex flex-wrap items-center gap-2">
        <button className={`${button} flex items-center gap-2`} disabled={loading} onClick={() => setReload(value => value + 1)} aria-label={t('Refresh reports')}>
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />{t('Refresh')}</button>
      </div>
    </div>
    <div className="flex flex-wrap items-center gap-2">
      <label className="text-sm font-medium text-[#10243E]" htmlFor="admin-report-period">{t('Report period')}</label>
      <select id="admin-report-period" value={days} onChange={event => { setDays(Number(event.target.value)); setPage(1); }} className={button}>
        {[7, 30, 90].map(value => <option key={value} value={value}>{t('Last {days} days', { days: value })}</option>)}
      </select>
      <span className="text-sm text-[#66758A]">{t('My moderation activity')}</span>
    </div>
    {error ? <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">{t('Unable to load moderation reports. Please try again.')}</div>
      : loading || !report ? <div role="status" className="rounded-xl border border-[#D9E1EA] bg-white p-10 text-center text-sm text-[#66758A]">{t('Loading reports...')}</div>
        : <>
          <div><h3 className="mb-3 text-sm font-semibold text-[#10243E]">{t('Current listing statuses')}</h3>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">{STATUS_CARDS.map(({ status, label, icon: Icon, color }) =>
              <div key={status} data-admin-report-status={status} className="rounded-xl border border-[#D9E1EA] bg-white p-4">
                <span className={`inline-flex h-9 w-9 items-center justify-center rounded-lg ${color}`}><Icon className="h-4 w-4" /></span>
                <p className="mt-3 text-2xl font-bold tabular-nums text-[#10243E]">{formatNumber(report.listingCounts[status])}</p>
                <p className="mt-1 text-xs text-[#66758A]">{t(label)}</p>
              </div>)}</div>
            <p className="mt-2 text-xs text-[#66758A]">{t('Current totals across all listings; independent of the selected period.')}</p>
          </div>
          <div className="grid gap-4 xl:grid-cols-3">
            <div className="rounded-xl border border-[#D9E1EA] bg-white p-5 xl:col-span-1">
              <div className="flex items-center gap-2"><Activity className="h-4 w-4 text-[#1672DC]" /><h3 className="font-semibold text-[#10243E]">{t('My moderation activity')}</h3></div>
              <p className="mt-4 text-3xl font-bold text-[#10243E]" data-admin-report-total>{formatNumber(report.totalActions)}</p>
              <p className="mt-1 text-xs text-[#66758A]">{t('Last {days} days', { days: report.period.days })}</p>
              <dl className="mt-5 space-y-3">{REPORT_ACTIONS.map(action => <div key={action} className="flex items-center justify-between gap-3 text-sm">
                <dt className="text-[#66758A]">{t(ACTION_LABELS[action])}</dt><dd className="font-semibold tabular-nums text-[#10243E]" data-admin-report-action={action}>{formatNumber(report.actionCounts[action])}</dd>
              </div>)}</dl>
            </div>
            <figure className="min-w-0 rounded-xl border border-[#D9E1EA] bg-white p-5 xl:col-span-2">
              <figcaption className="flex items-center gap-2 font-semibold text-[#10243E]"><BarChart3 className="h-4 w-4 text-[#1672DC]" />{t('Daily moderation activity')}</figcaption>
              <p className="mt-1 text-xs text-[#66758A]">{t('Calendar days in Thailand (UTC+7).')}</p>
              {report.totalActions === 0 ? <p className="flex h-44 items-center justify-center text-center text-sm text-[#66758A]">{t('No moderation activity in this period.')}</p>
                : <div className="mt-5"><div className={`flex h-40 items-end border-b border-[#D9E1EA] ${days > 30 ? 'gap-px' : 'gap-1'}`} role="img" aria-label={t('Daily moderation activity')}>
                  {report.daily.map(day => <div key={day.date} className="flex h-full min-w-0 flex-1 items-end" title={`${formatDate(day.date)}: ${formatNumber(day.total)}`}>
                    <span className="w-full rounded-t bg-[#1672DC]" style={{ height: day.total ? `${Math.max(3, day.total / maxDaily * 100)}%` : '0%' }} />
                  </div>)}
                </div><div className="mt-2 flex justify-between gap-2 text-xs text-[#66758A]"><span>{formatDate(report.daily[0].date)}</span><span>{formatDate(report.daily[report.daily.length - 1].date)}</span></div></div>}
              <details className="mt-4 text-xs text-[#66758A]"><summary className="cursor-pointer font-medium text-[#1672DC]">{t('View daily totals')}</summary>
                <dl className="mt-2 max-h-40 space-y-1 overflow-y-auto">{report.daily.map(day => <div key={day.date} className="flex justify-between gap-4"><dt>{formatDate(day.date)}</dt><dd>{formatNumber(day.total)}</dd></div>)}</dl>
              </details>
            </figure>
          </div>
          <div className="overflow-hidden rounded-xl border border-[#D9E1EA] bg-white">
            <div className="border-b border-[#D9E1EA] p-5"><h3 className="font-semibold text-[#10243E]">{t('My recent moderation actions')}</h3>
              <p className="mt-1 text-xs text-[#66758A]">{t('Your recorded decisions and reasons. Only your activity is shown.')}</p></div>
            {!report.activity.length ? <p className="p-10 text-center text-sm text-[#66758A]">{t('No moderation activity in this period.')}</p>
              : <ul className="divide-y divide-[#D9E1EA]">{report.activity.map(row => <li key={row.id} data-admin-report-activity={row.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between sm:p-5">
                <div className="min-w-0"><p className="break-words text-sm font-semibold text-[#10243E]">{row.listing.title}</p>
                  <p className="mt-1 text-xs font-mono text-[#66758A]">{row.listing.reference}</p>
                  {row.action === 'APPROVE' && <p className="mt-2 break-words text-sm text-[#66758A]">{t('Approved by {name}', { name: row.moderatorName || t('Admin') })}</p>}
                  {!(row.action === 'APPROVE' && (!row.reason || row.reason === 'Approved by admin')) && <p className="mt-2 whitespace-pre-wrap break-words text-sm text-[#66758A]">{row.reason || '—'}</p>}</div>
                <div className="shrink-0 sm:text-right"><span className="inline-block rounded-full bg-[#EEF3F9] px-2.5 py-1 text-xs font-medium text-[#102B4B]">{t(ACTION_LABELS[row.action] || row.action)}</span>
                  <time dateTime={row.createdAt} className="mt-2 block text-xs text-[#66758A]">{formatDateTime(row.createdAt)}</time></div>
              </li>)}</ul>}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#D9E1EA] p-4">
              <p className="text-xs text-[#66758A]">{t('Page {page} of {pages} · {total} actions', { page, pages: Math.max(1, Math.ceil(report.totalActions / limit)), total: report.totalActions })}</p>
              <div className="flex gap-2"><button className={button} disabled={page === 1} onClick={() => setPage(value => value - 1)}>{t('Previous')}</button>
                <button className={button} disabled={page * limit >= report.totalActions} onClick={() => setPage(value => value + 1)}>{t('Next')}</button></div>
            </div>
          </div>
        </>}
  </section>;
}
