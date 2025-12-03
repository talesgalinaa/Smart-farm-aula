"use client"
import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import { IconMenu, IconUserCircle, IconLogin, IconLogout } from "@tabler/icons-react"
import StaggeredMenu from "./StaggeredMenu"
import { auth } from "../app/firebaseConfig"
import { onAuthStateChanged, signOut, type User } from "firebase/auth"
import { usePathname } from "next/navigation"

export default function Header() {
  const pathname = usePathname()
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [user, setUser] = useState<User | null>(null)
  const dropdownRef = useRef<HTMLDivElement | null>(null)
  const userButtonRef = useRef<HTMLButtonElement | null>(null)

  const [isStaggeredMounted, setIsStaggeredMounted] = useState(false)

  // Hide header on auth pages
  const hideOn = ["/log-in", "/sign-up", "/forgot-password"]
  if (!pathname) return null
  if (hideOn.some((p) => pathname.startsWith(p))) return null

  const isHero = pathname === "/"

  const staggeredCloseTimer = useRef<number | null>(null)

  // show/hide on scroll: hide when scrolling down, show when scrolling up
  const [visible, setVisible] = useState(true)
  const lastScrollY = useRef<number>(0)
  const ticking = useRef<boolean>(false)
  const [atTop, setAtTop] = useState<boolean>(true)

  useEffect(() => {
    lastScrollY.current = typeof window !== "undefined" ? window.scrollY : 0
    if (typeof window !== "undefined") setAtTop(window.scrollY <= 10)
    const onScroll = () => {
      const currentY = window.scrollY
      if (!ticking.current) {
        window.requestAnimationFrame(() => {
          if (currentY > lastScrollY.current && currentY > 50) {
            setVisible(false)
          } else {
            setVisible(true)
          }
          // track whether we're at the top (for hero transparency)
          setAtTop(currentY <= 10)
          lastScrollY.current = currentY
          ticking.current = false
        })
        ticking.current = true
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node

      if (userButtonRef.current && userButtonRef.current.contains(target)) {
        return
      }

      if (!isDropdownOpen) return

      if (dropdownRef.current && dropdownRef.current.contains(target)) {
        const tEl = (target as HTMLElement) || null
        try {
          if (tEl && tEl.closest && tEl.closest("[data-ignore-dropdown-close]")) {
            return
          }
        } catch (err) {}

        setIsDropdownOpen(false)
        return
      }

      setIsDropdownOpen(false)
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [isDropdownOpen])

  useEffect(() => {
    if (!isStaggeredMounted) return
    const t = setTimeout(() => {
      const btn = document.querySelector(".sm-scope .sm-toggle") as HTMLButtonElement | null
      if (btn) btn.click()
    }, 50)
    return () => clearTimeout(t)
  }, [isStaggeredMounted])

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u)
      setIsLoggedIn(!!u)
    })
    return () => unsub()
  }, [])

  const handleMenuToggle = () => {
    if (isDropdownOpen) setIsDropdownOpen(false)

    if (!isStaggeredMounted) {
      setIsStaggeredMounted(true)
      return
    }

    const btn = document.querySelector(".sm-scope .sm-toggle") as HTMLButtonElement | null
    if (btn) btn.click()
  }

  useEffect(() => {
    return () => {
      if (staggeredCloseTimer.current) {
        window.clearTimeout(staggeredCloseTimer.current)
        staggeredCloseTimer.current = null
      }
    }
  }, [])

  return (
    <div
      className="fixed inset-x-0 top-0 z-50 overflow-hidden transition-all duration-500 ease-out"
      style={{ maxHeight: visible ? "200px" : "0px" }}
    >
      <header
        className={`px-4 sm:px-6 md:px-8 py-4 md:py-6 transition-colors duration-200 ${isHero && atTop ? "bg-transparent" : "bg-[#146c3b]"}`}
      >
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div className="">
            <Image
              alt="Fazenda"
              src="/SmartFarmLogo.png"
              width={120}
              height={48}
              className="object-contain w-24 sm:w-32 md:w-40 h-auto"
              priority
            />
          </div>

          {/* Menu de navegação central */}
          <nav className="hidden lg:flex absolute left-1/2 -translate-x-1/2 items-center gap-6 xl:gap-8 text-white font-medium text-sm xl:text-base">
            <a href="/" className="hover:text-[#7ee7ad] transition-colors">
              Home
            </a>
            <a href="overview" className="hover:text-[#7ee7ad] transition-colors text-nowrap">
              Visão Geral
            </a>
            <a href="sensores" className="hover:text-[#7ee7ad] transition-colors">
              Sensores
            </a>
            <a href="atuadores" className="hover:text-[#7ee7ad] transition-colors">
              Atuadores
            </a>
            <a href="indicadores" className="hover:text-[#7ee7ad] transition-colors">
              Indicadores
            </a>
            <a href="contato" className="hover:text-[#7ee7ad] transition-colors">
              Contato
            </a>
          </nav>

          {/* Botões responsivos: usuário (lg+) e menu (mobile) */}
          <div className="relative">
            <button
              ref={userButtonRef}
              onClick={() => setIsDropdownOpen((prev) => !prev)}
              className="hidden lg:inline-flex text-white hover:text-[#7ee7ad] transition-all duration-200 items-center p-2 rounded-full hover:bg-white/10 hover:scale-110"
              aria-haspopup="true"
              aria-expanded={isDropdownOpen}
            >
              <IconUserCircle size={28} className="sm:w-8 sm:h-8" />
            </button>

            {isDropdownOpen && (
              <div
                ref={dropdownRef}
                className="absolute right-0 mt-2 w-56 bg-white text-gray-800 rounded-xl shadow-2xl z-50 overflow-hidden border border-gray-100 animate-in fade-in slide-in-from-top-2 duration-200"
              >
                <div className="absolute -top-2 right-4 w-4 h-4 bg-white border-l border-t border-gray-100 transform rotate-45" />

                {isLoggedIn && user ? (
                  <>
                    <div className="px-4 py-3 bg-gradient-to-br from-[#7ee7ad]/10 to-[#49e993]/5 border-b border-gray-100">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#49e993] to-[#3dd483] flex items-center justify-center text-white font-semibold shadow-md">
                          {user.email?.[0].toUpperCase() || "U"}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs text-gray-500 truncate">{user.email}</p>
                        </div>
                      </div>
                    </div>

                    <div className="py-2">
                      <button
                        data-ignore-dropdown-close="true"
                        onClick={async () => {
                          try {
                            await signOut(auth)
                          } catch (err) {
                            console.error("Sign out error", err)
                          } finally {
                            setIsDropdownOpen(false)
                          }
                        }}
                        className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-red-50 transition-all duration-200 group"
                      >
                        <IconLogout size={18} className="text-gray-600 group-hover:text-red-600 transition-colors" />
                        <span className="text-sm font-medium text-gray-700 group-hover:text-red-600 transition-colors">
                          Sair
                        </span>
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="py-2">
                    <a
                      href="/log-in"
                      onClick={() => setIsDropdownOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 hover:bg-gradient-to-r hover:from-[#7ee7ad]/10 hover:to-transparent transition-all duration-200 group"
                    >
                      <IconLogin size={18} className="text-gray-600 group-hover:text-[#146c3b] transition-colors" />
                      <span className="text-sm font-medium text-gray-700 group-hover:text-[#146c3b] transition-colors">
                        Entrar
                      </span>
                    </a>
                  </div>
                )}
              </div>
            )}

            <button
              onClick={handleMenuToggle}
              className="lg:hidden text-white hover:text-[#7ee7ad] transition-colors p-2"
            >
              <IconMenu size={28} className="text-white sm:w-8 sm:h-8" />
            </button>
          </div>
        </div>

        {isStaggeredMounted && (
          <StaggeredMenu
            isFixed={true}
            position="right"
            onMenuClose={() => {
              if (staggeredCloseTimer.current) window.clearTimeout(staggeredCloseTimer.current)
              staggeredCloseTimer.current = window.setTimeout(() => {
                setIsStaggeredMounted(false)
                staggeredCloseTimer.current = null
              }, 380)
            }}
            items={[
              { label: "Home", ariaLabel: "Home", link: "/" },
              { label: "Visão Geral", ariaLabel: "Visão Geral", link: "overview" },
              { label: "Sensores", ariaLabel: "Sensores", link: "sensores" },
              { label: "Atuadores", ariaLabel: "Atuadores", link: "atuadores" },
              { label: "Indicadores", ariaLabel: "Indicadores", link: "indicadores" },
              { label: "Contato", ariaLabel: "Contato", link: "contato" },
            ]}
          />
        )}
      </header>
    </div>
  )
}
