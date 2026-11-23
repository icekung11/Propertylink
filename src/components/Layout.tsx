"use client"
import { useEffect } from "react"
import { useRouter, usePathname } from "next/navigation"
import { useApp } from "../context/AppContext"
import { usePreferences } from "../context/PreferencesContext"
import type { UserRole } from "../types"
import Header from "./Header"
import Footer from "./Footer"
import LoginModal from "./LoginModal"
import FavoritesDrawer from "./FavoritesDrawer"
import ToastContainer from "./Toast"

const WORKSPACE_PATHS = ["/buyer", "/seller", "/admin", "/owner"]
const WORKSPACE_ROLES: Record<string, UserRole[]> = {
  "/buyer": ["BUYER"],
  "/seller": ["SELLER"],
  "/admin": ["ADMIN", "OWNER"],
  "/owner": ["OWNER"],
}

const ROLE_ROUTES: Record<string, string> = {
  BUYER: "/buyer",
  SELLER: "/seller",
  ADMIN: "/admin",
  OWNER: "/owner",
}

const PUBLIC_PATHS = [
  "/",
  "/properties",
  "/account",
  "/settings",
  "/reset-password",
]

export default function Layout({ children }: { children: React.ReactNode }) {
  const {
    user,
    showLoginModal,
    loginModalTab,
    setShowLoginModal,
    showFavoritesDrawer,
    setShowFavoritesDrawer,
  } = useApp()
  const router = useRouter()
  const pathname = usePathname()
  const { translateText } = usePreferences()
  const requiredRoles = WORKSPACE_ROLES[pathname]
  const canView = !requiredRoles || user?.roles.some(role => requiredRoles.includes(role))

  useEffect(() => {
    if (!user) return
    const isBuyer = !user.roles.some(
      (r) => r === "SELLER" || r === "ADMIN" || r === "OWNER",
    )
    const staffRole = ["SELLER", "ADMIN", "OWNER"].find((r) =>
      user.roles.includes(r as never),
    )
    const onWorkspace = WORKSPACE_PATHS.some((p) => pathname.startsWith(p))
    const onPublic = PUBLIC_PATHS.some((p) =>
      p === "/" ? pathname === "/" : pathname.startsWith(p),
    )
    if (!onWorkspace && !onPublic && !isBuyer) {
      const dest = ROLE_ROUTES[staffRole ?? "BUYER"]
      router.replace(dest)
    }
  }, [user, pathname, router])

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F8FC]">
      <Header />
      <main id="main-content" className="flex-1">
        {canView ? children : (
          <div className="mx-auto max-w-[1280px] px-6 py-24 text-center">
            <h1 className="text-xl font-semibold text-[#10243E]">
              {translateText(user ? "Workspace access restricted" : "Sign In Required")}
            </h1>
            {!user && (
              <button
                type="button"
                onClick={() => setShowLoginModal(true)}
                className="mt-5 rounded-lg bg-[#1672DC] px-5 py-2.5 font-semibold text-white hover:bg-[#125BB8]"
              >
                {translateText("Sign In")}
              </button>
            )}
          </div>
        )}
      </main>
      <Footer />
      {showLoginModal && (
        <LoginModal initialTab={loginModalTab} onClose={() => setShowLoginModal(false)} />
      )}
      {showFavoritesDrawer && (
        <FavoritesDrawer onClose={() => setShowFavoritesDrawer(false)} />
      )}
      <ToastContainer />
    </div>
  )
}
