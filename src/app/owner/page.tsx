"use client";
import { usePreferences, useFormatters } from "@/context/PreferencesContext";
 /* KPIs — Listings */ /* KPIs — Users */ /* Listings by category */ /* Admin activity */ /* Recent audit timeline */
import { Suspense, useCallback, useEffect, useRef, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import {
  LayoutDashboard,
  Building2,
  Users,
  Activity,
  LogOut,
  TrendingUp,
  Eye,
  Shield,
  Menu,
  X as CloseIcon,
  CheckCircle,
  AlertTriangle,
  BarChart3,
  Clock,
  PieChart,
  RefreshCw,
} from "lucide-react"
import { useApp } from "../../context/AppContext"

import StatusBadge from "../../components/StatusBadge"
import OwnerAdminApplications from "@/components/OwnerAdminApplications"
import OwnerAdminControls, { type ManagedAdmin } from "@/components/OwnerAdminControls"

type Tab = "dashboard" | "logs" | "applications"

const AUDIT_STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
  revision_required: "Needs Revision",
  hidden: "Hidden",
  buyer: "Buyer",
  seller: "Seller",
  admin: "Admin",
  owner: "Owner",
  unassigned: "Unassigned",
  granted: "Granted",
  "not granted": "Not granted",
}

const AUDIT_STATUS_TONES: Record<string, string> = {
  Pending: "bg-amber-100 text-amber-900",
  Approved: "bg-emerald-100 text-emerald-900",
  Rejected: "bg-red-100 text-red-900",
  "Needs Revision": "bg-orange-100 text-orange-900",
  Hidden: "bg-violet-100 text-violet-900",
  Granted: "bg-emerald-100 text-emerald-900",
  "Not granted": "bg-red-100 text-red-900",
  Admin: "bg-blue-100 text-blue-900",
}

const NAV_ITEMS: {
  id: Tab
  label: string
  icon: React.ComponentType<{ className?: string }>
}[] = [
  { id: "dashboard", label: "Business Dashboard", icon: LayoutDashboard },
  { id: "applications", label: "Admin applications", icon: Users },
  { id: "logs", label: "Audit Logs", icon: Activity },
]

export default function OwnerPage() {
  return <Suspense><OwnerDashboard /></Suspense>
}

function OwnerDashboard() {
  const { translateText } = usePreferences();
  const { formatDateTime, formatRelativeTime } = useFormatters();

  const { user, logout, showToast, refreshNotifications } = useApp()
  const router = useRouter()
  const searchParams = useSearchParams()
  const requestedTab = searchParams.get('tab')
  const applicationId = searchParams.get('application') ?? ''
  const [tab, setTab] = useState<Tab>("dashboard")
  useEffect(() => {
    setTab(requestedTab === 'applications' || requestedTab === 'logs' ? requestedTab : 'dashboard')
  }, [requestedTab, applicationId])
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [showPermModal, setShowPermModal] = useState(false)
  const managementDialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (showPermModal) managementDialog.current?.showModal(); }, [showPermModal]);
  const [dashboard, setDashboard] = useState<Record<string, any> | null>(null)
  const [admins, setAdmins] = useState<ManagedAdmin[]>([]);
  const [selectedAdminId, setSelectedAdminId] = useState<string | null>(null);
  const [refreshVersion, setRefreshVersion] = useState(0);
  const refreshWorkspace = useCallback(() => {
    setRefreshVersion(value => value + 1)
    void refreshNotifications()
  }, [refreshNotifications]);
  const [auditPage, setAuditPage] = useState(1);
  const [auditRows, setAuditRows] = useState<Array<Record<string, any>>>([]);
  const [auditTotal, setAuditTotal] = useState(0);
  const [auditLoading, setAuditLoading] = useState(false);
  const [auditError, setAuditError] = useState(false);
  const auditPageSize = 20;
  const [auditLogs, setAuditLogs] = useState<Array<Record<string, any>>>([])
  const [pageLoading, setPageLoading] = useState(true)
  const [pageError, setPageError] = useState(false)

  useEffect(() => {
    if (!user) return
    let cancelled = false
    const controller = new AbortController();
    setPageLoading(true)
    setPageError(false)
    Promise.all([
      fetch("/api/owner/dashboard", { signal: controller.signal }).then(async (r) => {
        if (!r.ok) throw new Error()
        return r.json()
      }),
      fetch("/api/owner/admins", { signal: controller.signal }).then(async (r) => {
        if (!r.ok) throw new Error()
        return r.json()
      }),
      fetch("/api/owner/audit-logs?limit=5", { signal: controller.signal }).then(async (r) => {
        if (!r.ok) throw new Error()
        return r.json()
      }),
    ])
      .then(([stats, adminData, logs]) => {
        if (cancelled) return
        setDashboard(stats.dashboard)
        setAdmins(
          (adminData.admins ?? []).map((admin: any) => ({
            ...admin,
            name: `${admin.firstName} ${admin.lastName}`.trim(),
            permissions: admin.permissions ?? [],
          })),
        )
        setAuditLogs(logs.logs ?? [])
      })
      .catch(() => {
        if (!cancelled) setPageError(true)
      })
      .finally(() => {
        if (!cancelled) setPageLoading(false)
      })
    return () => {
      cancelled = true
      controller.abort();
    }
  }, [user, refreshVersion])

  useEffect(() => {
    if (!user || tab !== 'logs') { setAuditLoading(false); return; }
    const controller = new AbortController();
    setAuditLoading(true); setAuditError(false);
    fetch(`/api/owner/audit-logs?limit=${auditPageSize}&offset=${(auditPage - 1) * auditPageSize}`, { signal: controller.signal })
      .then(async response => {
        const data = await response.json(); if (!response.ok) throw new Error();
        if (controller.signal.aborted) return;
        const lastPage = Math.max(1, Math.ceil(data.total / auditPageSize));
        if (auditPage > lastPage) { setAuditPage(lastPage); return; }
        setAuditRows(data.logs); setAuditTotal(data.total);
      }).catch(() => { if (!controller.signal.aborted) setAuditError(true); })
      .finally(() => { if (!controller.signal.aborted) setAuditLoading(false); });
    return () => controller.abort();
  }, [user, tab, auditPage, refreshVersion]);

  const approvedCount = dashboard?.approvedListings ?? 0
  const pendingCount = dashboard?.pendingListings ?? 0
  const catCounts: Record<string, number> = dashboard?.categoryCounts ?? {}

  const handleNav = (id: Tab) => {
    setTab(id)
    router.replace(`/owner?tab=${id}`, { scroll: false })
    setSidebarOpen(false)
  }

  const Sidebar = () => (
    <div className="flex flex-col h-full">
      <div className="p-5 border-b border-[#D9E1EA]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-[#F4B740] text-[#102B4B] text-sm font-bold flex items-center justify-center">
            {user?.firstName[0]}
          </div>
          <div>
            <div className="font-semibold text-[#10243E] text-sm">
              {user?.firstName} {user?.lastName}
            </div>
            <span className="text-xs bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full font-medium">
              {translateText("Owner")}</span>
          </div>
        </div>
      </div>
      <nav className="flex-1 p-3 space-y-0.5" aria-label={translateText("Owner navigation")}>
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => handleNav(id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
              tab === id
                ? "bg-[#102B4B] text-white font-medium"
                : "text-[#66758A] hover:bg-slate-100 hover:text-[#10243E]"
            }`}
          >
            <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{translateText(label)}</span>
          </button>
        ))}
      </nav>
      <div className="p-3 border-t border-[#D9E1EA]">
        <button
          onClick={async () => {
            if (await logout()) router.push("/")
          }}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
        >
          <LogOut className="w-4 h-4" aria-hidden="true" />
          {translateText("Logout")}</button>
      </div>
    </div>
  )

  return (
    <div className="flex min-h-[calc(100vh-64px)] bg-[#F5F8FC]">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <div className="fixed inset-y-0 left-0 w-64 bg-white shadow-xl">
            <div className="flex justify-end p-3 border-b border-[#D9E1EA]">
              <button
                onClick={() => setSidebarOpen(false)}
                aria-label={translateText("Close sidebar")}
              >
                <CloseIcon className="w-5 h-5 text-[#66758A]" />
              </button>
            </div>
            <Sidebar />
          </div>
        </div>
      )}

      <aside className="hidden lg:flex w-64 shrink-0 flex-col bg-white border-r border-[#D9E1EA]">
        <Sidebar />
      </aside>

      <div className="flex-1 overflow-auto">
        <div className="flex items-center gap-3 p-4 lg:p-6 border-b border-[#D9E1EA] bg-white">
          <button
            onClick={() => setSidebarOpen(true)}
            aria-label={translateText("Open menu")}
            className="lg:hidden w-9 h-9 flex items-center justify-center rounded-lg text-[#66758A] hover:bg-slate-100"
          >
            <Menu className="w-5 h-5" />
          </button>
          <h1 className="text-lg font-semibold text-[#10243E]">
            {translateText(NAV_ITEMS.find((n) => n.id === tab)?.label)}
          </h1>
          <button type="button" disabled={pageLoading || auditLoading} onClick={refreshWorkspace}
            aria-label={translateText('Refresh workspace')} className="ml-auto flex items-center gap-2 rounded-lg border border-[#D9E1EA] px-3 py-2 text-sm text-[#66758A] hover:bg-slate-50 disabled:opacity-50">
            <RefreshCw className={`h-4 w-4 ${pageLoading ? 'animate-spin' : ''}`} /><span className="hidden sm:inline">{translateText('Refresh')}</span>
          </button>
          {tab === "dashboard" && (
            <button
              onClick={() => { setSelectedAdminId(null); setShowPermModal(true); }}
              className="flex items-center gap-2 px-4 py-2 text-sm border border-[#D9E1EA] rounded-lg text-[#10243E] hover:border-[#1672DC] hover:text-[#1672DC] transition-colors"
            >
              <Shield className="w-4 h-4" aria-hidden="true" />
              {translateText("Manage Admins")}</button>
          )}
        </div>

        <div className="p-4 lg:p-6 space-y-6">
          {pageLoading && (
            <div className="text-sm text-[#66758A]" role="status">
              {translateText("Loading owner workspace data…")}</div>
          )}
          {pageError && (
            <div className="text-sm text-red-600" role="alert">
              {translateText("Unable to load owner workspace data. Retry when the API is available.")}</div>
          )}
          {tab === "applications" && <OwnerAdminApplications key={applicationId} onChanged={refreshWorkspace} applicationId={applicationId} refreshVersion={refreshVersion} />}
          {tab === "dashboard" && (
            <>
              {}
              <div>
                <p className="text-xs font-semibold text-[#66758A] uppercase tracking-wider mb-3">
                  {translateText("Listings Overview")}</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    {
                      label: "Total Listings",
                      value: dashboard?.listings ?? 0,
                      icon: Building2,
                      color: "text-blue-600",
                      bg: "bg-blue-50",
                    },
                    {
                      label: "Live",
                      value: approvedCount,
                      icon: CheckCircle,
                      color: "text-emerald-600",
                      bg: "bg-emerald-50",
                    },
                    {
                      label: "Pending Review",
                      value: pendingCount,
                      icon: Clock,
                      color: "text-amber-600",
                      bg: "bg-amber-50",
                    },
                    {
                      label: "Total Views",
                      value: dashboard?.totalViews ?? 0,
                      icon: Eye,
                      color: "text-indigo-600",
                      bg: "bg-indigo-50",
                    },
                  ].map(({ label, value, icon: Icon, color, bg }) => (
                    <div
                      key={label}
                      data-owner-stat={label}
                      className="bg-white rounded-xl border border-[#D9E1EA] p-4"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div
                          className={`w-8 h-8 ${bg} rounded-lg flex items-center justify-center`}
                        >
                          <Icon
                            className={`w-4 h-4 ${color}`}
                            aria-hidden="true"
                          />
                        </div>
                        <TrendingUp
                          className="w-3.5 h-3.5 text-slate-300"
                          aria-hidden="true"
                        />
                      </div>
                      <div className="text-2xl font-bold text-[#10243E]">
                        {value}
                      </div>
                      <div className="text-xs text-[#66758A] mt-0.5">
                        {translateText(label)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <p className="text-xs leading-relaxed text-[#66758A]">{translateText('View counts started when tracking was enabled. Repeat visits from the same browser within 30 minutes are counted once.')}</p>

              {}
              <div>
                <p className="text-xs font-semibold text-[#66758A] uppercase tracking-wider mb-3">
                  {translateText("User Overview")}</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    {
                      label: "Buyers",
                      value: dashboard?.buyerUsers ?? 0,
                      icon: Users,
                      color: "text-purple-600",
                      bg: "bg-purple-50",
                    },
                    {
                      label: "Sellers",
                      value: dashboard?.sellerUsers ?? 0,
                      icon: TrendingUp,
                      color: "text-teal-600",
                      bg: "bg-teal-50",
                    },
                    {
                      label: "Admins",
                      value: admins.length,
                      icon: Shield,
                      color: "text-slate-600",
                      bg: "bg-slate-100",
                    },
                    {
                      label: "Audit Events",
                      value: dashboard?.auditEvents ?? 0,
                      icon: Activity,
                      color: "text-rose-600",
                      bg: "bg-rose-50",
                    },
                  ].map(({ label, value, icon: Icon, color, bg }) => (
                    <div
                      key={label}
                      data-owner-stat={label}
                      className="bg-white rounded-xl border border-[#D9E1EA] p-4"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div
                          className={`w-8 h-8 ${bg} rounded-lg flex items-center justify-center`}
                        >
                          <Icon
                            className={`w-4 h-4 ${color}`}
                            aria-hidden="true"
                          />
                        </div>
                        <TrendingUp
                          className="w-3.5 h-3.5 text-slate-300"
                          aria-hidden="true"
                        />
                      </div>
                      <div className="text-2xl font-bold text-[#10243E]">
                        {pageLoading ? "…" : pageError ? "—" : value}
                      </div>
                      <div className="text-xs text-[#66758A] mt-0.5">
                        {translateText(label)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {}
                <div className="bg-white rounded-xl border border-[#D9E1EA] p-5">
                  <h2 className="font-semibold text-[#10243E] mb-4 flex items-center gap-2">
                    <PieChart
                      className="w-4 h-4 text-[#1672DC]"
                      aria-hidden="true"
                    />
                    {translateText("Listings by Category")}</h2>
                  <div className="space-y-3">
                    {Object.entries(catCounts).map(([cat, count]) => {
                      const pct = Math.round((count / approvedCount) * 100)
                      return (
                        <div key={cat}>
                          <div className="flex items-center justify-between text-sm mb-1.5">
                            <span className="text-[#10243E] font-medium">
                              {translateText(cat)}
                            </span>
                            <span className="text-[#66758A] text-xs">
                              {count} · {pct}%
                            </span>
                          </div>
                          <div
                            className="h-2 bg-slate-100 rounded-full overflow-hidden"
                            role="progressbar"
                            aria-valuenow={pct}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-label={`${cat}: ${pct}%`}
                          >
                            <div
                              className="h-full bg-[#1672DC] rounded-full transition-all"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>

                {}
                <div className="bg-white rounded-xl border border-[#D9E1EA] p-5">
                  <h2 className="font-semibold text-[#10243E] mb-4 flex items-center gap-2">
                    <BarChart3
                      className="w-4 h-4 text-[#1672DC]"
                      aria-hidden="true"
                    />
                    {translateText("Admin Activity")}</h2>
                  <div className="space-y-3">
                    {admins.map((admin) => (
                      <div
                        key={admin.id}
                        className="flex items-center gap-3 p-3 rounded-lg border border-[#D9E1EA] hover:bg-slate-50 transition-colors"
                      >
                        <div className="w-9 h-9 rounded-full bg-[#102B4B] text-white text-xs font-semibold flex items-center justify-center shrink-0">
                          {admin.name[0]}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-semibold text-[#10243E]">
                            {admin.name}
                          </div>
                          <div className="text-xs text-[#66758A]">
                            {admin.permissions.length} {translateText("listing permission")}{admin.permissions.length !== 1 ? translateText("s") : ""} · {translateText("Appointed on")}{" "}
                            {formatDateTime(admin.assignedAt)}
                          </div>
                        </div>
                        <button
                          onClick={() => { setSelectedAdminId(admin.id); setShowPermModal(true); }}
                          aria-label={translateText("Manage {name}", { name: admin.name })}
                          className="text-xs px-2.5 py-1.5 text-[#1672DC] border border-[#1672DC]/30 rounded-lg hover:bg-[#1672DC] hover:text-white transition-colors shrink-0 font-medium"
                        >
                          {translateText("Manage")}</button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {}
              <div className="bg-white rounded-xl border border-[#D9E1EA] p-5">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-semibold text-[#10243E] flex items-center gap-2">
                    <Activity
                      className="w-4 h-4 text-[#1672DC]"
                      aria-hidden="true"
                    />
                    {translateText("Recent Activity Timeline")}</h2>
                  <button
                    onClick={() => setTab("logs")}
                    className="text-xs text-[#1672DC] hover:underline"
                  >
                    {translateText("View full log")}</button>
                </div>
                <ol className="space-y-4 relative before:content-[''] before:absolute before:left-3.5 before:top-0 before:bottom-0 before:w-px before:bg-[#D9E1EA]">
                  {auditLogs.map((event, i) => (
                    <li
                      key={event.id}
                      className="flex items-start gap-4 pl-9 relative"
                    >
                      <span
                        className="absolute left-1.5 top-1.5 w-4 h-4 rounded-full bg-[#1672DC] ring-2 ring-white text-white text-[10px] flex items-center justify-center font-bold"
                        aria-hidden="true"
                      >
                        {i + 1}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-[#10243E]">
                          <span className="font-semibold">
                            {event.actor_user_email ??
                              event.actor_user_id ??
                              translateText("System")}
                          </span>{" "}
                          <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">
                            {translateText(event.action)}
                          </span>
                        </p>
                        <p className="text-xs text-[#66758A] mt-0.5 truncate">
                          {event.entity_type} {event.details?.listingReference ?? event.entity_id}
                          {event.details?.reason ? ` — "${event.details.reason}"` : ""}
                        </p>
                        <p className="text-xs text-[#66758A]">
                          {formatRelativeTime(event.created_at)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </>
          )}

          {tab === "logs" && (
            <div className="bg-white rounded-xl border border-[#D9E1EA] overflow-hidden">
              <div className="p-4 border-b border-[#D9E1EA]">
                <h2 className="font-semibold text-[#10243E]">
                  {translateText("Full Activity Logs")}</h2>
                <p className="text-xs text-[#66758A] mt-0.5">
                  {translateText("Read-only audit record. Admins cannot edit or delete these records.")}</p>
              </div>
              {auditError && <p role="alert" className="p-4 text-sm text-red-600">{translateText('Unable to load audit logs.')}</p>}
              {auditLoading && <p role="status" className="p-4 text-sm text-[#66758A]">{translateText('Loading audit logs...')}</p>}
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[#D9E1EA] bg-slate-50">
                      {[
                        "Actor",
                        "Action",
                        "Entity",
                        "Before → After",
                        "IP",
                        "Time",
                        "Reason",
                      ].map((h) => (
                        <th
                          key={h}
                          className="text-left px-4 py-3 text-xs font-semibold text-[#66758A] uppercase tracking-wider whitespace-nowrap"
                        >
                          {translateText(h)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D9E1EA]">
                    {auditRows.map((event) => {
                      const applicationResult = event.action === "ADMIN_APPLICATION_APPROVED" ? "Approved"
                        : event.action === "ADMIN_APPLICATION_REJECTED" ? "Rejected" : undefined
                      const statusLabel = (value: unknown, fallback?: string) => {
                        const status = (typeof value === "string" && value.trim()) || fallback
                        return status ? AUDIT_STATUS_LABELS[status.toLowerCase()] ?? status : "—"
                      }
                      const before = statusLabel(event.details?.before, applicationResult && "Pending")
                      const after = statusLabel(event.details?.after, applicationResult)
                      return (
                      <tr key={event.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 text-xs font-semibold text-[#10243E]">
                          {event.actor_user_name ??
                            event.actor_user_email ??
                            event.actor_user_id ??
                            translateText("System")}
                        </td>
                        <td className="px-4 py-3 text-xs text-[#66758A] font-mono">
                          {translateText(event.action)}
                        </td>
                        <td className="px-4 py-3 text-xs text-[#66758A]">
                          {event.entity_type} · {event.details?.listingReference ?? event.entity_id}
                        </td>
                        <td className="px-4 py-3 text-xs font-medium">
                          <div className="inline-flex items-center gap-1.5 whitespace-nowrap">
                            <span className={`rounded px-2 py-1 ${AUDIT_STATUS_TONES[before] ?? "bg-slate-100 text-slate-700"}`}>{translateText(before)}</span>
                            <span className="text-slate-500">→</span>
                            <span className={`rounded px-2 py-1 ${AUDIT_STATUS_TONES[after] ?? "bg-slate-100 text-slate-700"}`}>{translateText(after)}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs text-[#66758A] font-mono">
                          {event.ip_address || "—"}
                        </td>
                        <td className="px-4 py-3 text-xs text-[#66758A] whitespace-nowrap">
                          {formatDateTime(event.created_at)}
                        </td>
                        <td className="px-4 py-3 text-xs text-[#66758A] max-w-40 truncate">
                          {event.action === "APPROVE" && (!event.details?.reason || event.details.reason === "Approved by admin")
                            ? translateText("Approved by {name}", { name: event.actor_user_name || event.actor_user_email || translateText("Admin") })
                            : event.details?.reason || "—"}
                        </td>
                      </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
              {!auditLoading && !auditError && auditRows.length === 0 && <p className="py-5 text-center text-sm text-[#66758A]">{translateText('No audit events yet.')}</p>}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#D9E1EA] p-4 text-sm text-[#66758A]">
                <p>{translateText('Audit events: {count}', { count: auditTotal })}</p>
                <div className="flex items-center gap-3">
                  <button disabled={auditLoading || auditPage <= 1} onClick={() => setAuditPage(page => page - 1)} className="rounded-lg border border-[#D9E1EA] bg-white px-3 py-2 disabled:opacity-40">{translateText('Previous')}</button>
                  <span>{translateText('Page {page} of {total}', { page: auditPage, total: Math.max(1, Math.ceil(auditTotal / auditPageSize)) })}</span>
                  <button disabled={auditLoading || auditPage * auditPageSize >= auditTotal} onClick={() => setAuditPage(page => page + 1)} className="rounded-lg border border-[#D9E1EA] bg-white px-3 py-2 disabled:opacity-40">{translateText('Next')}</button>
                </div>
              </div>

            </div>
          )}
        </div>
      </div>

      {showPermModal && (
        <dialog
          ref={managementDialog}
          onCancel={event => { event.preventDefault(); setShowPermModal(false); }}
          className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%_-_2rem)] max-w-xl overflow-visible border-0 bg-transparent p-0 backdrop:bg-black/50"
          aria-label={translateText("Admin management")}
        >
          <div className="relative w-full max-w-xl max-h-[85vh] overflow-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
            <button
              className="absolute right-4 top-4 rounded-lg border border-[#D9E1EA] bg-white px-3 py-1.5 text-xs font-medium text-[#66758A] transition-colors hover:bg-slate-50"
              onClick={() => setShowPermModal(false)}
            >
              {translateText("Close")}</button>
            <OwnerAdminControls key={selectedAdminId ?? "all"} admin={admins.find(admin => admin.id === selectedAdminId)} onChanged={refreshWorkspace} />
          </div>
        </dialog>
      )}
    </div>
  )
}
