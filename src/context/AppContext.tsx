"use client"
// Visitors without a valid session start signed out.
import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useRef,
  type ReactNode,
} from "react"
import { usePathname } from "next/navigation"
import { fetchCollection } from '@/lib/fetch-collection'
import { PreferencesProvider } from './PreferencesContext'
import type {
  User,
  Property,
  Notification,
  Inquiry,
  InquiryStatus,
} from "../types"

interface Toast {
  id: string
  message: string
  type: "success" | "error" | "info"
}

interface AppContextValue {
  user: User | null
  login: (user: User) => void
  updateProfileName: (firstName: string, lastName: string) => void
  logout: () => void
  favorites: string[]
  toggleFavorite: (propertyId: string) => void
  isFavorite: (propertyId: string) => boolean
  notifications: Notification[]
  unreadCount: number
  notificationsLoading: boolean
  notificationsError: boolean
  refreshNotifications: () => Promise<void>
  markNotificationRead: (id: string) => Promise<boolean>
  markAllRead: () => Promise<void>
  showLoginModal: boolean
  setShowLoginModal: (v: boolean, tab?: "login" | "register") => void
  loginModalTab: "login" | "register"
  showFavoritesDrawer: boolean
  setShowFavoritesDrawer: (v: boolean) => void
  showNotifications: boolean
  setShowNotifications: (v: boolean) => void
  toasts: Toast[]
  showToast: (message: string, type?: Toast["type"]) => void
  inquiries: Inquiry[]
  inquiriesState: "loading" | "ready" | "error"
  addInquiry: (property: Property, message: string) => Promise<boolean>
  updateInquiryStatus: (id: string, status: InquiryStatus) => Promise<boolean>
  replyToInquiry: (id: string, reply: string) => Promise<boolean>
  selectedProperty: Property | null
  setSelectedProperty: (p: Property | null) => void
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [favorites, setFavorites] = useState<string[]>([])
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [notificationsLoading, setNotificationsLoading] = useState(false)
  const [notificationsError, setNotificationsError] = useState(false)
  const [showLoginModal, setLoginModalVisible] = useState(false)
  const [loginModalTab, setLoginModalTab] = useState<"login" | "register">("login")
  const setShowLoginModal = (visible: boolean, tab: "login" | "register" = "login") => {
    if (visible) setLoginModalTab(tab)
    setLoginModalVisible(visible)
  }
  const [showFavoritesDrawer, setShowFavoritesDrawer] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)
  const [toasts, setToasts] = useState<Toast[]>([])
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(
    null,
  )
  const [inquiries, setInquiries] = useState<Inquiry[]>([])
  const [inquiriesState, setInquiriesState] = useState<AppContextValue["inquiriesState"]>("loading")
  const inquiryRevision = useRef(0)
  const sellerWorkspace = usePathname() === "/seller" && !!user?.roles.includes("SELLER")
  const sessionGeneration = useRef(0)
  const favoriteRequests = useRef(new Set<string>())
  const notificationRequest = useRef<AbortController | null>(null)
  const currentUserId = useRef(user?.id)
  currentUserId.current = user?.id

  const refreshNotifications = useCallback(async () => {
    const userId = currentUserId.current
    if (!userId) return
    const generation = sessionGeneration.current
    notificationRequest.current?.abort()
    const controller = new AbortController()
    notificationRequest.current = controller
    const isCurrent = () => !controller.signal.aborted && currentUserId.current === userId && sessionGeneration.current === generation
    setNotificationsLoading(true)
    try {
      const response = await fetch('/api/notifications?limit=50', { cache: 'no-store', signal: controller.signal })
      if (!response.ok) throw new Error('Unable to load notifications.')
      const data = await response.json()
      const rows: Notification[] = data.notifications.map((item: any) => ({
        id: item.id, userId: item.userId,
        type: item.type === 'new_inquiry' ? 'buyer_inquiry' : item.type === 'listing_revision_required' ? 'revision_requested' : item.type === 'inquiry_reply' ? 'seller_response' : item.type,
        title: item.title, message: item.body || '', read: item.isRead, createdAt: item.createdAt,
        linkUrl: item.type === 'admin_application_pending' && item.payload?.application_id
          ? `/owner?tab=applications&application=${encodeURIComponent(item.payload.application_id)}`
          : item.payload?.listing_id ? `/properties/${encodeURIComponent(item.payload.listing_id)}` : undefined,
      }))
      if (isCurrent()) {
        setNotifications(rows)
        setUnreadCount(data.unreadCount ?? rows.filter(row => !row.read).length)
        setNotificationsError(false)
      }
    } catch {
      if (isCurrent()) setNotificationsError(true)
    } finally {
      if (isCurrent()) setNotificationsLoading(false)
    }
  }, [])

  useEffect(() => {
    setNotifications([])
    setUnreadCount(0)
    setNotificationsError(false)
    setNotificationsLoading(false)
    setShowNotifications(false)
    if (!user?.id) return
    const refresh = () => { if (document.visibilityState !== 'hidden') void refreshNotifications() }
    refresh()
    const interval = window.setInterval(refresh, 15000)
    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      window.clearInterval(interval)
      window.removeEventListener('focus', refresh)
      document.removeEventListener('visibilitychange', refresh)
      notificationRequest.current?.abort()
    }
  }, [user?.id, refreshNotifications])

  useEffect(() => {
    let cancelled = false
    const generation = sessionGeneration.current
    const restoreSession = async () => {
      try {
        const profileResponse = await fetch("/api/users/me?session=optional", { cache: "no-store" })
        if (!profileResponse.ok) return
        const profileData = await profileResponse.json()
        const profile = profileData.user
        if (
          !profile ||
          cancelled ||
          generation !==
            sessionGeneration.current
        )
          return
        const restoredUser: User = {
          id: profile.id,
          firstName: profile.firstName,
          lastName: profile.lastName,
          email: profile.email,
          phone: profile.phone,
          roles: profile.roles,
          status: profile.status.toUpperCase(),
          createdAt: profile.createdAt,
        }
        setUser(restoredUser)
      } catch {}
    }
    void restoreSession()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    const controller = new AbortController()
    setFavorites([])
    setInquiries([])
    setInquiriesState("loading")
    if (!user) return
    const restoredUser = user
    const hasInquiries = restoredUser.roles.some((role) => role === "BUYER" || role === "SELLER")
    const generation = sessionGeneration.current
    const isCurrent = () => !cancelled && sessionGeneration.current === generation && currentUserId.current === restoredUser.id
    let inquiriesPending = false
    const loadInquiries = async () => {
      if (inquiriesPending || !isCurrent()) return
      inquiriesPending = true
      const revision = inquiryRevision.current
      try {
        const items = await fetchCollection("/api/inquiries", "inquiries", controller.signal)
        const rows: Inquiry[] = items.map((item: any) => ({
          id: item.id,
          propertyId: item.listingId,
          propertyTitle: item.listings?.title || "Property inquiry",
          propertyImage: item.listings?.images?.[0]?.image_url || "",
          buyerId: item.buyerId,
          buyerName:
            `${item.buyer?.firstName || ""} ${item.buyer?.lastName || ""}`.trim(),
          buyerEmail: "",
          buyerPhone: "",
          sellerId: item.sellerId,
          sellerName:
            `${item.users_inquiries_seller_idTousers?.firstName || ""} ${item.users_inquiries_seller_idTousers?.lastName || ""}`.trim(),
          message: item.message,
          status:
            item.status === "PENDING"
              ? "NEW"
              : item.status === "REPLIED"
                ? "CONTACTED"
                : item.status,
          createdAt: item.createdAt,
          reply:
            item.inquiry_messages?.[0]?.sender_id === item.sellerId
              ? item.inquiry_messages[0].message
              : undefined,
          repliedAt:
            item.inquiry_messages?.[0]?.sender_id === item.sellerId
              ? item.inquiry_messages[0].created_at
              : undefined,
        }))
        if (isCurrent()) {
          if (revision === inquiryRevision.current) setInquiries(rows)
          setInquiriesState("ready")
        }
      } catch (error) {
        if (isCurrent()) setInquiriesState("error")
        throw error
      } finally {
        inquiriesPending = false
      }
    }
    const loadCollections = async () => {
      const requests: Promise<void>[] = []
      if (restoredUser.roles.includes("BUYER")) {
        requests.push(
          fetchCollection<{ id: string }>("/api/buyer/favorites", "favorites", controller.signal).then(async (items) => {
            if (cancelled) return

            if (!cancelled)
              setFavorites(
                items.map((item) => item.id),
              )
          }),
        )
      }
      if (hasInquiries) requests.push(loadInquiries())
      const results = await Promise.allSettled(requests)
      if (
        !cancelled &&
        results.some((result) => result.status === "rejected")
      ) {
        const id = crypto.randomUUID()
        setToasts((previous) => [
          ...previous,
          {
            id,
            message:
              "Some account data could not be loaded. Please refresh to retry.",
            type: "error",
          },
        ])
        setTimeout(
          () =>
            setToasts((previous) =>
              previous.filter((toast) => toast.id !== id),
            ),
          6000,
        )
      }
    }
    void loadCollections()
    const refreshVisibleInquiries = () => {
      if (document.visibilityState === "visible") void loadInquiries().catch(() => {})
    }
    const timer = sellerWorkspace ? window.setInterval(refreshVisibleInquiries, 30_000) : undefined
    if (sellerWorkspace) document.addEventListener("visibilitychange", refreshVisibleInquiries)
    return () => {
      cancelled = true
      controller.abort()
      if (timer !== undefined) window.clearInterval(timer)
      document.removeEventListener("visibilitychange", refreshVisibleInquiries)
    }
  }, [user, sellerWorkspace])

  const login = useCallback((u: User) => {
    sessionGeneration.current += 1
    notificationRequest.current?.abort()
    currentUserId.current = u.id
    setNotifications([])
    setUnreadCount(0)
    setShowNotifications(false)
    setUser(u)
    setShowLoginModal(false)
  }, [])

  const updateProfileName = useCallback(
    (firstName: string, lastName: string) => {
      setUser((current) =>
        current ? { ...current, firstName, lastName } : current,
      )
    },
    [],
  )

  const logout = useCallback(() => {
    sessionGeneration.current += 1
    currentUserId.current = undefined
    notificationRequest.current?.abort()
    setUser(null)
    setFavorites([])
    setNotifications([])
    setUnreadCount(0)
    setShowNotifications(false)
    setInquiries([])
    void fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined)
  }, [])

  const showToastFn = useCallback(
    (message: string, type: Toast["type"] = "success") => {
      const id = crypto.randomUUID()
      setToasts((prev) => [...prev, { id, message, type }])
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id))
      }, 3000)
    },
    [],
  )

  const toggleFavorite = useCallback(
    async (propertyId: string) => {
      if (!user) {
        setShowLoginModal(true)
        return
      }
      if (!user.roles.includes("BUYER")) {
        showToastFn("Only buyer accounts can save properties.", "error")
        return
      }
      const saved = favorites.includes(propertyId)
      const generation = sessionGeneration.current
      const requestKey = `${user.id}:${propertyId}`
      if (favoriteRequests.current.has(requestKey)) return
      favoriteRequests.current.add(requestKey)
      try {
        const response = await fetch(
          saved
            ? `/api/favorites/${encodeURIComponent(propertyId)}`
            : "/api/favorites",
          {
            method: saved ? "DELETE" : "POST",
            headers: saved ? undefined : { "Content-Type": "application/json" },
            body: saved ? undefined : JSON.stringify({ listingId: propertyId }),
          },
        )
        if (!response.ok) throw new Error("Unable to update favorites.")
        if (generation !== sessionGeneration.current || currentUserId.current !== user.id) return
        setFavorites((prev) =>
          saved
            ? prev.filter((id) => id !== propertyId)
            : [...new Set([...prev, propertyId])],
        )
        showToastFn(
          saved
            ? "Property removed from favorites."
            : "Property saved to favorites!",
          "success",
        )
      } catch (error) {
        if (generation !== sessionGeneration.current || currentUserId.current !== user.id) return
        showToastFn(
          error instanceof Error
            ? error.message
            : "Unable to update favorites.",
          "error",
        )
      } finally {
        favoriteRequests.current.delete(requestKey)
      }
    },
    [user, favorites, showToastFn],
  )

  const isFavorite = useCallback(
    (propertyId: string) => favorites.includes(propertyId),
    [favorites],
  )

  const markNotificationRead = useCallback(
    async (id: string) => {
      const userId = currentUserId.current
      const generation = sessionGeneration.current
      if (!userId) return false
      try {
        const response = await fetch(
          `/api/notifications/${encodeURIComponent(id)}/read`,
          { method: "PUT" },
        )
        if (!response.ok) throw new Error("Unable to update notification.")
        if (currentUserId.current !== userId || sessionGeneration.current !== generation) return false
        await refreshNotifications()
        return currentUserId.current === userId && sessionGeneration.current === generation
      } catch {
        if (currentUserId.current === userId && sessionGeneration.current === generation) showToastFn("Unable to update notification.", "error")
        return false
      }
    },
    [showToastFn, refreshNotifications],
  )

  const markAllRead = useCallback(async () => {
    const userId = currentUserId.current
    const generation = sessionGeneration.current
    if (!userId) return
    try {
      const response = await fetch('/api/notifications/read-all', { method: 'PUT' })
      if (!response.ok) throw new Error()
      if (currentUserId.current === userId && sessionGeneration.current === generation) await refreshNotifications()
    } catch {
      if (currentUserId.current === userId && sessionGeneration.current === generation) showToastFn('Some notifications could not be updated.', 'error')
    }
  }, [refreshNotifications, showToastFn])

  const addInquiry = useCallback(
    async (property: Property, message: string) => {
      if (!user) {
        setShowLoginModal(true)
        return false
      }
      if (!user.roles.includes("BUYER")) {
        showToastFn("Only buyer accounts can contact a seller.", "error")
        return false
      }
      try {
        const response = await fetch("/api/inquiries", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ listingId: property.id, message }),
        })
        const data = await response.json()
        if (!response.ok)
          throw new Error(data.error || "Unable to send inquiry.")
        const inq: Inquiry = {
          id: data.inquiry.id,
          propertyId: property.id,
          propertyTitle: property.title,
          propertyImage: property.coverImage,
          buyerId: user.id,
          buyerName: `${user.firstName} ${user.lastName}`,
          buyerEmail: user.email,
          buyerPhone: user.phone,
          sellerId: property.sellerId,
          sellerName: property.sellerName,
          message,
          status: "NEW",
          createdAt: data.inquiry.createdAt,
        }
        inquiryRevision.current += 1
        setInquiries((prev) => [inq, ...prev])
        return true
      } catch (error) {
        showToastFn(
          error instanceof Error ? error.message : "Unable to send inquiry.",
          "error",
        )
        return false
      }
    },
    [user, showToastFn],
  )

  const updateInquiryStatus = useCallback(
    async (id: string, status: InquiryStatus) => {
      try {
        const response = await fetch(
          `/api/inquiries/${encodeURIComponent(id)}`,
          {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status }),
          },
        )
        if (!response.ok) throw new Error("Unable to update inquiry status.")
        inquiryRevision.current += 1
        setInquiries((prev) =>
          prev.map((inquiry) =>
            inquiry.id === id ? { ...inquiry, status } : inquiry,
          ),
        )
        return true
      } catch (error) {
        showToastFn(
          error instanceof Error
            ? error.message
            : "Unable to update inquiry status.",
          "error",
        )
        return false
      }
    },
    [showToastFn],
  )

  const replyToInquiry = useCallback(
    async (id: string, reply: string) => {
      try {
        const response = await fetch(
          `/api/inquiries/${encodeURIComponent(id)}/messages`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message: reply }),
          },
        )
        if (!response.ok) throw new Error("Unable to send reply.")
        const data = await response.json()
        inquiryRevision.current += 1
        setInquiries((prev) =>
          prev.map((inquiry) =>
            inquiry.id === id
              ? {
                  ...inquiry,
                  ...(user?.roles.includes("SELLER") ? { reply: data.message.message, repliedAt: data.message.created_at, status: "CONTACTED" as const } : {}),
                }
              : inquiry,
          ),
        )
        return true
      } catch (error) {
        showToastFn(
          error instanceof Error ? error.message : "Unable to send reply.",
          "error",
        )
        return false
      }
    },
    [showToastFn, user],
  )

  return (
    <AppContext.Provider
      value={{
        user,
        login,
        updateProfileName,
        logout,
        favorites,
        toggleFavorite,
        isFavorite,
        notifications,
        unreadCount,
        notificationsLoading,
        notificationsError,
        refreshNotifications,
        markNotificationRead,
        markAllRead,
        showLoginModal,
        loginModalTab,
        setShowLoginModal,
        showFavoritesDrawer,
        setShowFavoritesDrawer,
        showNotifications,
        setShowNotifications,
        toasts,
        showToast: showToastFn,
        inquiries,
        inquiriesState,
        addInquiry,
        updateInquiryStatus,
        replyToInquiry,
        selectedProperty,
        setSelectedProperty,
      }}
    >
      <PreferencesProvider userId={user?.id}>{children}</PreferencesProvider>
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error("useApp must be used within AppProvider")
  return ctx
}
