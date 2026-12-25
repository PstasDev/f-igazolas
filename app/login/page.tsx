"use client"

import Link from "next/link"
import Image from "next/image"
import { useEffect, useState, lazy, Suspense } from "react"
import { useRouter } from "next/navigation"
import { ArrowRight } from "lucide-react"
import { LoginForm } from "@/components/login-form"
import { useRole } from "@/app/context/RoleContext"
import { useTheme } from "@/app/context/ThemeContext"
import { Spinner } from "@/components/ui/spinner"
import type { Problem } from "@/lib/problem"

// Load the WebGL effect only on desktop, and keep it in a separate chunk.
const Heatwave = lazy(() => import("@/components/Heatwave"))

const SPECIAL_MODE_COLORS = ["#164e63", "#0e7490", "#0891b2", "#6366f1", "#a78bfa"]

const RETRY_SSO = 'Próbáld újra. Ha ismét előfordul, lépj be jelszóval, és küldd el nekünk a hibakódot.'

// What happened, and what the user can do about it
const SSO_PROBLEMS: Record<string, [title: string, advice: string]> = {
  sso_not_configured: ['Az SZLG+ belépés még nincs beállítva', 'Lépj be a felhasználóneveddel és a jelszavaddal.'],
  sso_unavailable: ['Az SZLG+ most nem érhető el', 'Próbáld újra pár perc múlva, vagy lépj be jelszóval.'],
  sso_invalid_state: ['Lejárt a bejelentkezési kérés', 'Kezdd újra a belépést az SZLG+ gombbal, és fejezd be tíz percen belül, ugyanebben a böngészőben.'],
  sso_cancelled: ['Az SZLG+ belépés megszakadt', 'Kezdd újra, vagy lépj be jelszóval.'],
  sso_email_not_verified: ['Az SZLG+ fiókod e-mail-címe nincs megerősítve', 'Erősítsd meg a címedet az SZLG+ fiókodban, majd próbáld újra. Addig jelszóval is beléphetsz.'],
  sso_account_not_linked: ['Nem találtunk az SZLG+ fiókodhoz tartozó felhasználót', 'Lépj be jelszóval, vagy küldd el nekünk a hibakódot, és összekapcsoljuk a fiókodat.'],
  sso_account_disabled: ['A fiókod le van tiltva', 'Küldd el nekünk a hibakódot, és utánanézünk.'],
  sso_token_rejected: ['Az SZLG+ nem fogadta el az Igazoláskezelő kérését', 'Ezt nekünk kell megjavítani. Küldd el a hibakódot, és addig lépj be jelszóval.'],
  sso_exchange_failed: ['Nem fejeződött be a bejelentkezés', RETRY_SSO],
  sso_failed: ['Nem sikerült az SZLG+ belépés', RETRY_SSO],
}

function ssoProblem(errorCode: string, reference: string | null): Problem {
  const key = errorCode in SSO_PROBLEMS ? errorCode : 'sso_failed'
  const [title, advice] = SSO_PROBLEMS[key]
  // The reference is also in the server log, so support can find this exact attempt
  const safeReference = reference && /^[0-9A-F]{8}$/.test(reference) ? `-${reference}` : ''
  return { title, advice, code: `${key.toUpperCase()}${safeReference}` }
}

export default function LoginPage() {
  const { isAuthenticated, isLoading } = useRole()
  const { isDark } = useTheme()
  const router = useRouter()
  const [problem, setProblem] = useState<Problem | null>(null)
  const [shouldRender, setShouldRender] = useState(false)
  const [isSpecialMode, setIsSpecialMode] = useState(false)
  const [isDesktop, setIsDesktop] = useState(false)

  useEffect(() => {
    const desktopQuery = window.matchMedia("(min-width: 1024px)")
    const updateDesktopState = () => setIsDesktop(desktopQuery.matches)

    updateDesktopState()
    desktopQuery.addEventListener("change", updateDesktopState)
    return () => desktopQuery.removeEventListener("change", updateDesktopState)
  }, [])

  useEffect(() => {
    const url = new URL(window.location.href)
    const ssoError = url.searchParams.get('sso_error')
    if (ssoError) {
      setProblem(ssoProblem(ssoError, url.searchParams.get('sso_ref')))
      url.searchParams.delete('sso_error')
      url.searchParams.delete('sso_ref')
      window.history.replaceState(null, '', url.toString())
    }

    // Only check authentication after loading is complete
    if (!isLoading) {
      if (isAuthenticated) {
        const params = new URLSearchParams(window.location.search)
        const editId = params.get('editIgazolas')
        router.replace(editId ? `/dashboard?editIgazolas=${editId}` : '/dashboard')
      } else {
        setShouldRender(true)
      }
    }
  }, [isAuthenticated, isLoading, router])

  // Show loading while restoring the session or redirecting. The form stays mounted
  // during a login attempt, so a failed one doesn't wipe what the user typed.
  if (!shouldRender || isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <Spinner className="w-8 h-8" />
      </div>
    )
  }

  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <div className="flex flex-col gap-3 p-4 sm:p-6 md:gap-4 md:p-10">
        <div className="flex justify-center gap-2 md:justify-start">
          <Link href="/" className="flex items-center gap-2 font-medium">
            <Image
              src="/logo.svg"
              alt="Szent László Gimnázium"
              width={32}
              height={32}
              className="w-8 h-8 md:w-8 md:h-8 transition-all"
              priority
              style={
                isDark
                  ? { filter: 'brightness(0) saturate(100%) invert(100%)' }
                  : { filter: 'brightness(0) saturate(100%) invert(19%) sepia(9%) saturate(879%) hue-rotate(137deg) brightness(95%) contrast(91%)' }
              }
            />
            <span className="font-serif">Igazoláskezelő</span>
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center py-2 md:py-4">
          <div className="w-full max-w-sm sm:px-4">
            <LoginForm onModeChange={setIsSpecialMode} problem={problem} onProblemChange={setProblem} />
          </div>
        </div>
        <div className="text-center text-[11px] text-muted-foreground">
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5">
            <Link href="/bemutato" className="transition-colors hover:text-foreground hover:underline">
              Bemutató és útmutatók
            </Link>
            <a
              href="https://sso.szlg.info/adatvedelem/"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-foreground hover:underline"
            >
              Adatvédelem
            </a>
            <a
              href="https://sso.szlg.info/aszf/"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-foreground hover:underline"
            >
              ÁSZF
            </a>
          </div>
        </div>
      </div>
      <div className="bg-black relative hidden lg:block overflow-hidden lg:sticky lg:top-0 lg:h-svh lg:self-start">
        <div className="absolute inset-0 w-full h-full overflow-hidden">
          {isDesktop && (
            <Suspense fallback={<div className="absolute inset-0" aria-hidden="true" />}>
              <Heatwave
                colors={isSpecialMode ? SPECIAL_MODE_COLORS : undefined}
                colorTransition={1.1}
                source="bottom"
                spacing={1}
                spread={1.15}
                heat={1.1}
                haze={0.3}
                shimmer={0.08}
                speed={0.55}
                grain={0.12}
                fade={0.2}
                opacity={0.9}
                mouseInteraction
                mouseStrength={1}
                clickWave
                intro
                className="absolute inset-0"
                aria-hidden="true"
              />
            </Suspense>
          )}
          <div className="absolute inset-0 z-10 flex h-full items-center justify-center p-8 xl:p-12">
            <div className="w-full max-w-md rounded-3xl border border-white/20 bg-neutral-950/55 p-7 text-white shadow-2xl shadow-black/25 backdrop-blur-sm sm:p-9">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-white/65">
                Szent László Gimnázium
              </p>
              <h2 className="mb-4 text-3xl font-bold font-serif xl:text-4xl">Igazolások, átláthatóbban.</h2>
              <p className="leading-relaxed text-white/85">
                A mulasztások igazolásainak digitális beküldése és osztályfőnöki elbírálása egy helyen.
              </p>
              <Link
                href="/bemutato"
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-neutral-950 transition-colors hover:bg-white/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950"
              >
                Részletes bemutató <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
