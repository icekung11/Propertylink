"use client";
import { usePreferences, useFormatters } from "@/context/PreferencesContext";
import { useEffect, useState } from "react"
import { useApp } from "@/context/AppContext"

export type ManagedAdmin = { id: string; name: string; email: string; status: string; assignedAt: string; permissions: string[] };
type AccountOption = { id: string; firstName: string; lastName: string; email: string };
export default function OwnerAdminControls({ admin, onChanged }: { admin?: ManagedAdmin; onChanged?: () => void }) {
  const { translateText } = usePreferences();
  const { formatDateTime } = useFormatters();

  const { showToast } = useApp()
  const [permissions, setPermissions] = useState<Array<{
    code: string
    granted: boolean
  }>>([])
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const [pending, setPending] = useState<{
    code: string
    granted: boolean
  } | null>(null)
  const [target, setTarget] = useState("")
  const [confirmed, setConfirmed] = useState(false)
  const [query, setQuery] = useState('');
  const [candidates, setCandidates] = useState<AccountOption[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [selectedAccount, setSelectedAccount] = useState<AccountOption | null>(null);
  useEffect(() => {
    const search = query.trim();
    if (search.length < 2) { setCandidates([]); setSearching(false); setSearchError(''); return; }
    const controller = new AbortController();
    setSearching(true); setSearchError(''); setCandidates([]);
    const timer = setTimeout(() => {
      fetch(`/api/owner/users?query=${encodeURIComponent(search)}`, { signal: controller.signal })
        .then(async response => { const data = await response.json(); if (!response.ok) throw new Error(); if (!controller.signal.aborted) setCandidates(data.users); })
        .catch(() => { if (!controller.signal.aborted) setSearchError('Unable to search accounts.'); })
        .finally(() => { if (!controller.signal.aborted) setSearching(false); });
    }, 250);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [query]);
  useEffect(() => {
    const controller = new AbortController()
    fetch("/api/owner/permissions", { signal: controller.signal })
      .then(async (response) => {
        const data = await response.json()
        if (!response.ok) throw new Error(data.error)
        setPermissions(data.permissions)
      })
      .catch((failure) => {
        if (!controller.signal.aborted) setError(failure.message)
      })
    return () => controller.abort()
  }, [])
  const labels: Record<string, string> = {
    "listing.approve": "Approve listings",
    "listing.reject": "Reject listings",
    "listing.request_revision": "Request revisions",
    "listing.hide": "Hide published listings",
  }
  return (
    <div className="space-y-6">
      <h2 className="pr-10 text-lg font-bold tracking-tight text-[#10243E]">{translateText("Admin Management")}</h2>
      {admin && <div className="space-y-2 rounded-xl border border-[#D9E1EA] bg-white p-4 text-sm">
        <h3 className="font-semibold text-[#10243E]">{admin.name}</h3>
        <p className="break-all text-[#66758A]">{admin.email}</p>
        <p>{translateText('Status')}: {translateText(({ active: 'Active', inactive: 'Inactive', suspended: 'Suspended', banned: 'Banned' } as Record<string, string>)[admin.status] ?? admin.status)}</p>
        <p>{translateText('Appointed on')}: {formatDateTime(admin.assignedAt)}</p>
        <p>{admin.permissions.length} {translateText('listing permissions')}</p>
      </div>}
      {error && (
        <p className="text-red-600 text-sm" role="alert">
          {translateText(error)}
        </p>
      )}
      <div className="space-y-3 rounded-xl border border-[#D9E1EA] bg-[#F5F8FC] p-4">
        <p className="text-sm text-[#66758A]">
          {translateText("These permissions apply to every Admin account. Changes take effect immediately.")}</p>
        {permissions.map((permission) => (
          <label
            className="flex items-center gap-3 rounded-lg border border-[#D9E1EA] bg-white p-3 text-sm font-medium text-[#10243E]"
            key={permission.code}
          >
            <input
              type="checkbox"
              className="h-4 w-4 shrink-0 accent-[#1672DC]"
              checked={permission.granted}
              disabled={busy || !!pending}
              onChange={() =>
                setPending({
                  code: permission.code,
                  granted: !permission.granted,
                })
              }
            />
            {translateText(labels[permission.code])}
          </label>
        ))}
        {pending && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            <p>
              {pending.granted ? translateText("Grant") : translateText("Revoke")} {translateText(labels[pending.code])} {translateText("for all Admins?")}</p>
            <div className="flex gap-3 mt-3">
              <button disabled={busy} onClick={() => setPending(null)}>
                {translateText("Cancel")}</button>
              <button
                disabled={busy}
                onClick={async () => {
                  setBusy(true)
                  setError("")
                  try {
                    const response = await fetch("/api/owner/permissions", {
                      method: "PUT",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify(pending),
                    })
                    const data = await response.json()
                    if (!response.ok) throw new Error(data.error)
                    setPermissions((rows) =>
                      rows.map((row) =>
                        row.code === pending.code
                          ? { ...row, granted: pending.granted }
                          : row,
                      ),
                    )
                    setPending(null)
                    showToast("Admin permissions updated.")
                    onChanged?.();
                  } catch (failure) {
                    setError(
                      failure instanceof Error
                        ? failure.message
                        : "Unable to update permissions.",
                    )
                  } finally {
                    setBusy(false)
                  }
                }}
                className="rounded-lg bg-[#1672DC] px-4 py-2 text-sm font-medium text-white hover:bg-[#125BB8] disabled:opacity-50"
              >
                {translateText("Confirm")}</button>
            </div>
          </div>
        )}
      </div>
      {!admin && <form
        className="space-y-4 border-t border-[#D9E1EA] pt-5"
        onSubmit={async (event) => {
          event.preventDefault()
          if (busy || !confirmed) return
          setBusy(true)
          setError("")
          try {
            const response = await fetch("/api/owner/admins", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ userId: target }),
            })
            const data = await response.json()
            if (!response.ok) throw new Error(data.error)
            showToast(
              "Admin assigned. Their existing sessions have been revoked.",
            )
            setTarget("")
            setConfirmed(false)
            setQuery('');
            setSelectedAccount(null);
            onChanged?.();
          } catch (failure) {
            setError(
              failure instanceof Error ? failure.message : "Assignment failed.",
            )
          } finally {
            setBusy(false)
          }
        }}
      >
        <h3 className="font-semibold">{translateText("Assign an existing account as Admin")}</h3>
        <label className="block text-sm">{translateText('Search by name or email')}
          <input type="search" value={query} maxLength={100} disabled={busy}
            onChange={event => { setQuery(event.target.value); setTarget(''); setSelectedAccount(null); setConfirmed(false); }}
            className="mt-2 w-full rounded-lg border border-[#D9E1EA] p-3 text-sm" />
        </label>
        {searching && <p role="status" className="text-sm text-[#66758A]">{translateText('Searching accounts…')}</p>}
        {searchError && <p role="alert" className="text-sm text-red-600">{translateText(searchError)}</p>}
        {!searching && query.trim().length >= 2 && !searchError && candidates.length === 0 && <p className="text-sm text-[#66758A]">{translateText('No eligible accounts found.')}</p>}
        {candidates.length > 0 && <ul className="max-h-48 divide-y overflow-auto rounded-lg border border-[#D9E1EA]" aria-label={translateText('Account search results')}>
          {candidates.map(candidate => <li key={candidate.id}><button type="button" disabled={busy}
            onClick={() => { setTarget(candidate.id); setSelectedAccount(candidate); setQuery(''); setCandidates([]); setConfirmed(false); }}
            className="w-full p-3 text-left text-sm hover:bg-blue-50"><span className="block font-medium">{candidate.firstName} {candidate.lastName}</span><span className="block break-all text-xs text-[#66758A]">{candidate.email}</span></button></li>)}
        </ul>}
        {selectedAccount && <div className="rounded-lg bg-blue-50 p-3 text-sm text-[#10243E]"><p className="font-medium">{selectedAccount.firstName} {selectedAccount.lastName}</p><p className="break-all text-xs text-[#66758A]">{selectedAccount.email}</p></div>}
        <label className="block text-sm">
          {translateText("Account ID")}<input
            value={target}
            disabled={busy}
            onChange={(event) => {
              setTarget(event.target.value)
              setSelectedAccount(null)
              setConfirmed(false)
            }}
            required
            pattern="[0-9a-fA-F-]{36}"
            className="mt-2 w-full rounded-lg border border-[#D9E1EA] bg-[#F5F8FC] p-3 font-mono text-sm outline-none focus:border-[#1672DC] focus:ring-2 focus:ring-blue-100"
          />
        </label>
        <label className="flex items-start gap-3 rounded-lg bg-blue-50 p-3 text-xs leading-relaxed text-[#66758A]">
          <input
            type="checkbox"
              className="h-4 w-4 shrink-0 accent-[#1672DC]"
            checked={confirmed}
            required
            onChange={(event) => setConfirmed(event.target.checked)}
          />
          {translateText("Replace this account’s current role with Admin and sign out its existing sessions.")}</label>
        <button
          disabled={busy || !confirmed}
          className="w-full rounded-lg bg-[#1672DC] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#125BB8] disabled:opacity-50"
        >
          {translateText("Assign Admin")}</button>
      </form>}
    </div>
  )
}
