import Image from "next/image"
import Link from "next/link"
import type { ReactNode } from "react"

const NAV = [
  { href: "/bemutato", label: "Bemutató" },
  { href: "/utmutato/tanuloi", label: "Diákoknak" },
  { href: "/utmutato/osztalyfonoki", label: "Osztályfőnököknek" },
]

const link = "rounded-sm underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current"

/** Header and footer shared by the landing page and the guides. */
export function PublicShell({ current, children }: { current: string; children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="bg-board text-board-foreground print:hidden">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 px-4 sm:px-6">
          <Link href="/bemutato" className={`flex min-h-14 items-center gap-2.5 font-serif text-lg font-semibold ${link}`}>
            <Image src="/logo.svg" alt="" width={28} height={28} className="size-7 brightness-0 invert" />
            Igazoláskezelő
          </Link>
          <nav aria-label="Fő navigáció" className="order-last -mx-1 flex w-full gap-x-5 overflow-x-auto px-1 text-sm sm:order-none sm:w-auto">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={current === item.href ? "page" : undefined}
                className={`flex min-h-11 items-center whitespace-nowrap ${link} ${current === item.href ? "font-semibold underline decoration-2" : "text-board-muted hover:text-board-foreground"}`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <Link href="/login" className="flex min-h-10 items-center rounded-md bg-board-foreground px-4 text-sm font-semibold text-[#17382f] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current">
            Belépés
          </Link>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t print:hidden">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-muted-foreground sm:px-6 md:flex-row md:justify-between">
          <p>Szent László Gimnázium, Igazoláskezelő</p>
          <nav aria-label="Lábléc" className="flex flex-wrap gap-x-5 gap-y-2">
            <Link href="/login" className={link}>Belépés</Link>
            <a href="https://sso.szlg.info/adatvedelem/" target="_blank" rel="noopener noreferrer" className={link}>Adatvédelem</a>
            <a href="https://sso.szlg.info/aszf/" target="_blank" rel="noopener noreferrer" className={link}>ÁSZF</a>
          </nav>
        </div>
      </footer>
    </div>
  )
}
