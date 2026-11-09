"use client";
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { usePreferences, useFormatters } from '@/context/PreferencesContext';
import { Bell, Check, CheckCheck, X, RefreshCw, ShieldCheck, MessageCircle, Pencil, Lock, Reply } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { Notification } from '@/types';

const TYPE_ICONS = {
  listing_approved: Check, listing_rejected: X, revision_requested: Pencil,
  buyer_inquiry: MessageCircle, seller_response: Reply, listing_hidden: Lock,
  admin_application_pending: ShieldCheck,
};

export default function NotificationDropdown() {
  const { translateText: t } = usePreferences();
  const { formatRelativeTime } = useFormatters();
  const router = useRouter();
  const { notifications, unreadCount, notificationsLoading, notificationsError, refreshNotifications,
    markNotificationRead, markAllRead, setShowNotifications } = useApp();
  const [busy, setBusy] = useState(false);
  useEffect(() => { void refreshNotifications(); }, [refreshNotifications]);

  async function open(notification: Notification) {
    if (busy) return;
    setBusy(true);
    try {
      if (!notification.read && !await markNotificationRead(notification.id)) return;
      if (notification.linkUrl) {
        setShowNotifications(false);
        router.push(notification.linkUrl);
      }
    } finally { setBusy(false); }
  }

  return <div className="fixed top-16 right-4 sm:absolute sm:top-12 sm:right-0 w-80 max-w-[calc(100vw-2rem)] bg-white border border-[#D9E1EA] rounded-xl shadow-xl z-50"
    role="region" aria-label={t('Notifications')} aria-busy={notificationsLoading}>
    <div className="flex items-center justify-between px-4 py-3 border-b border-[#D9E1EA]">
      <div className="flex items-center gap-2">
        <Bell className="w-4 h-4 text-[#1672DC]" aria-hidden="true" />
        <span className="text-sm font-semibold text-[#10243E]">{t('Notifications')}</span>
        {unreadCount > 0 && <span className="text-xs bg-[#1672DC] text-white px-1.5 py-0.5 rounded-full">{unreadCount}</span>}
      </div>
      <div className="flex items-center gap-1">
        <button onClick={() => void refreshNotifications()} disabled={notificationsLoading} aria-label={t('Refresh notifications')}
          className="p-1.5 rounded-lg text-[#66758A] hover:bg-slate-100 disabled:opacity-50">
          <RefreshCw className={`w-4 h-4 ${notificationsLoading ? 'animate-spin' : ''}`} />
        </button>
        {unreadCount > 0 && <button disabled={busy} onClick={async () => { setBusy(true); try { await markAllRead(); } finally { setBusy(false); } }}
          title={t('Mark all as read')} aria-label={t('Mark all notifications as read')}
          className="p-1.5 rounded-lg text-[#66758A] hover:text-[#1672DC] hover:bg-slate-100 disabled:opacity-50"><CheckCheck className="w-4 h-4" /></button>}
        <button onClick={() => setShowNotifications(false)} aria-label={t('Close notifications')}
          className="p-1.5 rounded-lg text-[#66758A] hover:bg-slate-100"><X className="w-4 h-4" /></button>
      </div>
    </div>
    {notificationsError && <p role="alert" className="px-4 py-3 text-xs text-red-700 bg-red-50">{t('Unable to load notifications.')}</p>}
    <div className="max-h-80 overflow-y-auto divide-y divide-[#D9E1EA]">
      {notifications.length === 0 ? <div className="py-8 text-center text-[#66758A] text-sm">{t(notificationsLoading ? 'Loading...' : notificationsError ? 'Unable to load notifications.' : 'No notifications')}</div>
        : notifications.map(notification => {
          const Icon = TYPE_ICONS[notification.type] ?? Bell;
          return <div key={notification.id} data-notification-id={notification.id}
            className={`flex items-start gap-2 px-3 py-3 hover:bg-slate-50 transition-colors ${notification.read ? '' : 'bg-blue-50/50'}`}>
            <button onClick={() => void open(notification)} disabled={busy} className="flex flex-1 min-w-0 items-start gap-3 text-left rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1672DC]">
              <Icon className="w-5 h-5 mt-0.5 shrink-0 text-[#1672DC]" aria-hidden="true" />
              <span className="flex-1 min-w-0">
                <span className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-[#10243E]">{t(notification.title)}</span>
                  {!notification.read && <span className="w-2 h-2 rounded-full bg-[#1672DC] shrink-0" aria-label={t('Unread')} />}
                </span>
                <span className="block text-xs text-[#66758A] break-words line-clamp-2 mt-0.5">{notification.message}</span>
                <span className="block text-xs text-[#66758A] mt-1">{formatRelativeTime(notification.createdAt)}</span>
              </span>
            </button>
            {!notification.read && <button disabled={busy} onClick={async () => { setBusy(true); try { await markNotificationRead(notification.id); } finally { setBusy(false); } }}
              aria-label={t('Mark as read')} className="shrink-0 p-1 text-[#1672DC] hover:bg-blue-100 rounded"><Check className="w-3 h-3" /></button>}
          </div>;
        })}
    </div>
  </div>;
}
