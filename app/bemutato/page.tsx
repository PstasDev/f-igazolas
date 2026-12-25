import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { TeacherRequestLetter } from "@/components/landing/TeacherRequestLetter";
import { Periods, TONES, type Tone } from "@/components/public/periods";
import { PublicShell } from "@/components/public/public-shell";
import { TryIt } from "@/components/public/try-it";

const pageUrl = "https://igazolas.szlg.info/bemutato";

export const metadata: Metadata = {
  title: "Az Igazoláskezelőről - Szent László Gimnázium",
  description:
    "Ismerd meg a Szent László Gimnázium Igazoláskezelő rendszerét: hogyan küldenek be és bírálnak el a diákok mulasztásainak igazolásait.",
  alternates: {
    canonical: pageUrl,
  },
  openGraph: {
    type: "website",
    url: pageUrl,
    title: "Az Igazoláskezelőről - Szent László Gimnázium",
    description:
      "Közérthető bemutató diákoknak, osztályfőnököknek és mindenkinek, aki szeretné megismerni az Igazoláskezelőt.",
    siteName: "Szent László Gimnázium Igazoláskezelő",
    locale: "hu_HU",
    images: ["https://igazolas.szlg.info/icons/igazolas-512.png"],
  },
};

const faqItems = [
  {
    question: "Kell külön fiókot létrehoznom?",
    answer: "Nem. Az SZLG+ iskolai fiókoddal egy gombnyomással beléphetsz. Jelszót vagy jelkulcsot is beállíthatsz, ha azt kényelmesebbnek találod.",
  },
  {
    question: "Mi történik, ha hiányos igazolást küldök be?",
    answer: "Az osztályfőnök hiánypótlásra visszaküldheti, és megírja, mire van szükség. Erről e-mailt kapsz, javíthatod az igazolást, majd újra beküldheted.",
  },
  {
    question: "Módosíthatom, amit már beküldtem?",
    answer: "Igen, amíg az igazolás függőben van vagy hiánypótlásra vár. Visszavonni egészen az elfogadásig lehet.",
  },
  {
    question: "Az eKrétába is bekerül az igazolás?",
    answer: "Nem automatikusan. Az Igazoláskezelő a beküldést és az elbírálást segíti, az eKrétában továbbra is az osztályfőnök rögzíti az igazolást. A diákok az eKrétából exportált mulasztásaikat összevethetik a beküldött igazolásaikkal.",
  },
  {
    question: "Telefonon is használható?",
    answer: "Igen, a felület mobilra is elkészült, külön alkalmazást nem kell telepíteni.",
  },
  {
    question: "Ki látja a feltöltött dokumentumokat?",
    answer: "A beküldő diák, az osztályfőnöke és a rendszer adminisztrátorai.",
  },
];

const studentFeatures: Array<[string, string]> = [
  ["Beküldés", "Megadod a napot, a hiányzott órákat, az okot és az indoklást. A papírról képet is csatolhatsz."],
  ["Állapot", "Látod, hogy az igazolás függőben van, jóváhagyták, elutasították vagy hiánypótlást kértek, és elolvashatod az osztályfőnököd megjegyzését."],
  ["Hiánypótlás", "Ha valami kimaradt, a visszaküldött igazolást kijavítod és újra beküldöd. Nem kell elölről kezdened."],
  ["eKréta-mulasztások", "Feltöltöd az eKrétából exportált mulasztásaidat, és kiderül, melyikhez nincs még igazolásod. Ezekből előre kitöltött űrlap indul."],
  ["Naptár", "Az igazolásaid és a tanév rendje egy havi nézetben."],
];

const teacherFeatures: Array<[string, string]> = [
  ["Elbírálás", "Jóváhagyás, elutasítás vagy hiánypótlás a listából, megjegyzéssel. Több igazolás egyszerre is elbírálható."],
  ["Diákok", "Az osztály névsora az igazolások állapotával, diákonként a teljes előzménnyel."],
  ["Keresés", "Szűrés állapotra, dátumra, névre, és egy gomb, amely csak a teendőket mutatja."],
  ["Export", "A szűrt lista letölthető XLSX, CSV vagy TSV formátumban."],
];

const sampleRows: Array<{ name: string; day: string; type: string; hours: number[]; tone: Tone; status: string }> = [
  { name: "Minta Anna", day: "dec. 11.", type: "Orvosi igazolás", hours: [1, 2, 3, 4, 5, 6], tone: "pending", status: "Függőben" },
  { name: "Példa Bence", day: "dec. 11.", type: "Közlekedés", hours: [0, 1], tone: "pending", status: "Függőben" },
  { name: "Teszt Csilla", day: "dec. 10.", type: "Családi okok", hours: [5, 6, 7], tone: "revision", status: "Hiánypótlás" },
  { name: "Próba Dániel", day: "dec. 9.", type: "Verseny", hours: [2, 3, 4], tone: "approved", status: "Jóváhagyva" },
];

const heading = "text-3xl font-semibold tracking-tight sm:text-4xl";
const wrap = "mx-auto max-w-6xl px-4 sm:px-6";
const textLink = "font-semibold underline underline-offset-4 hover:decoration-2";

function Features({ items }: { items: Array<[string, string]> }) {
  return (
    <dl className="divide-y border-y">
      {items.map(([term, text]) => (
        <div key={term} className="grid gap-x-8 gap-y-1 py-4 sm:grid-cols-[11rem_minmax(0,1fr)]">
          <dt className="font-semibold">{term}</dt>
          <dd className="leading-relaxed text-muted-foreground">{text}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function BemutatoPage() {
  return (
    <PublicShell current="/bemutato">
      <section className="bg-board text-board-foreground">
        <div className={`${wrap} grid grid-cols-1 items-center gap-10 pb-14 pt-10 lg:grid-cols-[minmax(0,1fr)_27rem] lg:gap-16 lg:pb-20 lg:pt-16`}>
          <div>
            <h1 className="max-w-xl text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
              Hiányzások igazolása papír nélkül
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-board-muted">
              A Szent László Gimnázium diákjai itt küldik be az igazolásaikat, az osztályfőnökök pedig itt bírálják el őket.
              Mindketten látják, mi hol tart.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link href="/login" className="inline-flex min-h-12 items-center gap-2 rounded-md bg-board-foreground px-6 font-semibold text-[#17382f] hover:bg-white">
                Belépés iskolai fiókkal <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link href="#bevezetes" className={`inline-flex min-h-11 items-center ${textLink}`}>Nálunk még nincs, érdekel</Link>
            </div>
          </div>
          <TryIt />
        </div>
      </section>

      <section id="attekintes" className={`${wrap} scroll-mt-6 py-16 sm:py-20`}>
        <h2 className={heading}>Három lépés az egész</h2>
        <ol className="mt-8 grid gap-8 md:grid-cols-3">
          {[
            ["A diák beküldi", "Kijelöli a hiányzott órákat, megírja az okot, és ha van papírja, lefotózza."],
            ["Az osztályfőnök dönt", "Elfogadja, elutasítja, vagy megírja, mi hiányzik még."],
            ["A diák értesül", "A döntést és a megjegyzést a saját listájában látja. Hiánypótlásról e-mailt is kap."],
          ].map(([title, text], index) => (
            <li key={title} className="border-t-2 border-foreground pt-4">
              <p className="font-serif text-xl font-semibold">{index + 1}. {title}</p>
              <p className="mt-2 leading-relaxed text-muted-foreground">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="diakoknak" className="scroll-mt-6 border-t">
        <div className={`${wrap} grid grid-cols-1 gap-x-16 gap-y-8 py-16 sm:py-20 lg:grid-cols-[18rem_minmax(0,1fr)]`}>
          <div>
            <h2 className={heading}>Diákoknak</h2>
            <p className="mt-4"><Link href="/utmutato/tanuloi" className={textLink}>Tanulói útmutató</Link></p>
          </div>
          <Features items={studentFeatures} />
        </div>
      </section>

      <section id="osztalyfonokoknek" className="scroll-mt-6 border-t">
        <div className={`${wrap} py-16 sm:py-20`}>
          <div className="grid grid-cols-1 gap-x-16 gap-y-8 lg:grid-cols-[18rem_minmax(0,1fr)]">
            <div>
              <h2 className={heading}>Osztály&shy;főnököknek</h2>
              <p className="mt-4"><Link href="/utmutato/osztalyfonoki" className={textLink}>Osztályfőnöki útmutató</Link></p>
            </div>
            <Features items={teacherFeatures} />
          </div>
          <figure className="mt-12">
            <ul className="divide-y rounded-lg border">
              {sampleRows.map((row) => (
                <li key={row.name} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-5 lg:grid-cols-[minmax(0,1fr)_5rem_minmax(0,1fr)_auto_7.5rem]">
                  <span className="font-medium">{row.name}</span>
                  <span className="text-right text-sm text-muted-foreground lg:text-left">{row.day}</span>
                  <span className="text-sm">{row.type}</span>
                  <Periods hours={row.hours} tone={row.tone} label={`Hiányzott órák: ${row.hours.join(", ")}`} className="max-lg:col-span-2 max-lg:row-start-3" />
                  <span className={`justify-self-end rounded px-2 py-0.5 text-sm font-semibold ${TONES[row.tone]}`}>{row.status}</span>
                </li>
              ))}
            </ul>
            <figcaption className="mt-3 text-sm text-muted-foreground">Így néz ki az osztály listája. A nevek kitaláltak.</figcaption>
          </figure>
        </div>
      </section>

      <section id="kiegeszito-funkciok" className="scroll-mt-6 bg-board text-board-foreground">
        <div className={`${wrap} grid grid-cols-1 gap-x-16 gap-y-10 py-16 sm:py-20 md:grid-cols-2`}>
          <div>
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Késett a metró?</h2>
            <p className="mt-3 max-w-md leading-relaxed text-board-muted">
              A diák a BKK vagy a MÁV rendszeréből származó forgalmi zavart, járatkésést csatolhat az igazoláshoz. Az osztályfőnök az eredeti adatot látja.
            </p>
          </div>
          <div>
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Forgatáson volt?</h2>
            <p className="mt-3 max-w-md leading-relaxed text-board-muted">
              A médiás tanár által a Forgatásszervezési Platformban (FTV) beosztott forgatások igazolása magától megérkezik. Ezeket nem kell újra beküldeni.
            </p>
          </div>
        </div>
      </section>

      <section id="utmutatok" className={`${wrap} scroll-mt-6 py-16 sm:py-20`}>
        <h2 className={heading}>Útmutatók lépésről lépésre</h2>
        <ul className="mt-8 divide-y border-y">
          {[
            ["/utmutato/tanuloi", "Tanulói útmutató", "Belépés, beküldés, képek, BKK és MÁV, állapotok"],
            ["/utmutato/osztalyfonoki", "Osztályfőnöki útmutató", "Elbírálás, diákok, szűrés, gyakori problémák"],
          ].map(([href, title, text]) => (
            <li key={href}>
              <Link href={href} className="group flex items-center justify-between gap-6 py-5 focus-visible:outline-2 focus-visible:outline-current">
                <span>
                  <span className="block font-serif text-xl font-semibold underline-offset-4 group-hover:underline">{title}</span>
                  <span className="mt-1 block text-muted-foreground">{text}</span>
                </span>
                <ArrowRight className="size-5 shrink-0" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section id="gyik" className="scroll-mt-6 border-t">
        <div className={`${wrap} grid grid-cols-1 gap-x-16 gap-y-8 py-16 sm:py-20 lg:grid-cols-[18rem_minmax(0,1fr)]`}>
          <h2 className={heading}>Gyakori kérdések</h2>
          <div className="divide-y border-y">
            {faqItems.map((item) => (
              <details key={item.question} className="group">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-lg font-medium focus-visible:outline-2 focus-visible:outline-current [&::-webkit-details-marker]:hidden">
                  {item.question}
                  <span className="text-2xl font-light leading-none transition-transform group-open:rotate-45" aria-hidden="true">+</span>
                </summary>
                <p className="max-w-2xl pb-5 leading-relaxed text-muted-foreground">{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section id="bevezetes" className="scroll-mt-6 border-t bg-muted/50">
        <div className={`${wrap} grid grid-cols-1 gap-x-16 gap-y-10 py-16 sm:py-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]`}>
          <div>
            <h2 className={heading}>Szeretnétek ti is használni?</h2>
            <p className="mt-4 leading-relaxed text-muted-foreground">
              <strong className="text-foreground">Diákként</strong> küldd el ezt a levelet az osztályfőnöködnek. Átírhatod, ahogy szeretnéd, a bemutató és az útmutató linkje már benne van.
            </p>
            <p className="mt-4 leading-relaxed text-muted-foreground">
              <strong className="text-foreground">Osztályfőnökként</strong> a bevezetésről a rendszergazda ad tájékoztatást:
            </p>
            <p className="mt-2">
              <a href="mailto:balla.botond.23f@szlgbp.hu?subject=Igazol%C3%A1skezel%C5%91%20-%20%C3%A9rdekl%C5%91d%C3%A9s%20a%20bevezet%C3%A9sr%C5%91l" className={`break-all ${textLink}`}>
                balla.botond.23f@szlgbp.hu
              </a>
            </p>
          </div>
          <div id="mintalevel" className="scroll-mt-6"><TeacherRequestLetter /></div>
        </div>
      </section>
    </PublicShell>
  );
}
