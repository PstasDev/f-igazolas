import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  GraduationCap,
  ListChecks,
  Mail,
  RotateCcw,
  Search,
  ShieldCheck,
  Upload,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { TeacherRequestLetter } from "@/components/landing/TeacherRequestLetter";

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

const pageSections = [
  { href: "#attekintes", label: "Áttekintés" },
  { href: "#diakoknak", label: "Diákoknak" },
  { href: "#osztalyfonokoknek", label: "Osztályfőnököknek" },
  { href: "#kiegeszito-funkciok", label: "Kiegészítő funkciók" },
  { href: "#utmutatok", label: "Útmutatók" },
  { href: "#gyik", label: "Gyakori kérdések" },
  { href: "#bevezetes", label: "Bevezetés" },
  { href: "#mintalevel", label: "Mintalevél" },
];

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

type FeatureTone = "blue" | "violet" | "amber";

const featureToneClasses: Record<FeatureTone, string> = {
  blue: "bg-blue-500/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300",
  violet: "bg-violet-500/10 text-violet-700 dark:bg-violet-400/15 dark:text-violet-300",
  amber: "bg-amber-500/10 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300",
};

const sectionToneClasses: Record<FeatureTone, string> = {
  blue: "text-blue-700 dark:text-blue-300",
  violet: "text-violet-700 dark:text-violet-300",
  amber: "text-amber-700 dark:text-amber-300",
};

function FeatureCard({
  icon: Icon,
  title,
  tone = "blue",
  children,
}: {
  icon: typeof FileText;
  title: string;
  tone?: FeatureTone;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border bg-card p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className={`mb-4 flex size-10 items-center justify-center rounded-xl ${featureToneClasses[tone]}`}>
        <Icon className="size-5" aria-hidden="true" />
      </div>
      <h3 className="font-semibold">{title}</h3>
      <div className="mt-2 text-sm leading-relaxed text-muted-foreground">{children}</div>
    </div>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
  tone = "blue",
}: {
  eyebrow: string;
  title: string;
  description: string;
  tone?: FeatureTone;
}) {
  return (
    <div className="mb-8 max-w-3xl">
      <p className={`text-sm font-semibold uppercase tracking-[0.16em] ${sectionToneClasses[tone]}`}>{eyebrow}</p>
      <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h2>
      <p className="mt-3 leading-relaxed text-muted-foreground">{description}</p>
    </div>
  );
}

export default function BemutatoPage() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link href="/bemutato" className="flex min-w-0 items-center gap-3" aria-label="Igazoláskezelő bemutató – kezdőlap">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <FileCheck2 className="size-5" aria-hidden="true" />
            </span>
            <span className="truncate font-semibold">Igazoláskezelő</span>
          </Link>
          <Button asChild size="sm">
            <Link href="/login">
              Bejelentkezés
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </header>

      <section className="relative isolate overflow-hidden border-b bg-background">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:py-24">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border bg-card/80 px-3 py-1.5 text-sm font-medium text-muted-foreground shadow-sm">
              <ShieldCheck className="size-4 text-primary" aria-hidden="true" />
              A Szent László Gimnázium rendszere
            </p>
            <h1 className="mt-6 max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
              Mulasztások igazolása, <span className="text-primary">átláthatóbban.</span>
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              Az Igazoláskezelő egy digitális felület, ahol a diákok beküldhetik és követhetik a hiányzási igazolásaikat, az osztályfőnökök pedig egy helyen áttekinthetik és elbírálhatják azokat.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg">
                <Link href="/login">
                  Bejelentkezés
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="#attekintes">
                  Ismerd meg a rendszert
                  <ArrowDown aria-hidden="true" />
                </Link>
              </Button>
            </div>
            <p className="mt-5 text-sm text-muted-foreground">
              A belépéshez az iskolai (SZLG+) fiók szükséges. Ha az osztályodban még nem használjátok, az alábbi bemutató segít tájékozódni a lehetőségekről.
            </p>
          </div>

          <div className="relative mx-auto w-full max-w-xl">
            <div className="rounded-[1.75rem] border bg-card p-5 shadow-sm sm:p-7">
              <div className="flex items-center justify-between gap-3 border-b border-blue-500/15 pb-5">
                <div>
                  <p className="text-sm font-medium text-violet-600 dark:text-violet-300">Röviden</p>
                  <h2 className="mt-1 text-xl font-semibold">Egy átlátható igazolási folyamat</h2>
                </div>
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <ClipboardCheck className="size-5" aria-hidden="true" />
                </span>
              </div>
              <ol className="mt-5 space-y-4">
                <li className="flex gap-4">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">1</span>
                  <div>
                    <p className="font-medium">A diák beküldi</p>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">Megadja a hiányzás adatait, indoklását, és szükség esetén dokumentumot csatol.</p>
                  </div>
                </li>
                <li className="flex gap-4">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-semibold text-muted-foreground">2</span>
                  <div>
                    <p className="font-medium">Az osztályfőnök elbírálja</p>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">A saját osztályához tartozó igazolásokat áttekintheti, elfogadhatja, elutasíthatja vagy hiánypótlásra visszaküldheti.</p>
                  </div>
                </li>
                <li className="flex gap-4">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-semibold text-muted-foreground">3</span>
                  <div>
                    <p className="font-medium">A státusz követhető</p>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">A diák látja, hol tart az igazolás, és elolvashatja az osztályfőnök megjegyzését.</p>
                  </div>
                </li>
              </ol>
            </div>
          </div>
        </div>
      </section>

      <nav aria-label="A bemutató fejezetei" className="sticky top-16 z-30 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 py-3 sm:px-6 lg:px-8">
          {pageSections.map((section) => (
            <Link
              key={section.href}
              href={section.href}
              className="shrink-0 rounded-full border bg-background px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {section.label}
            </Link>
          ))}
        </div>
      </nav>

      <div className="mx-auto max-w-7xl space-y-20 px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <section id="attekintes" className="scroll-mt-36">
          <SectionHeading
            eyebrow="Mi ez?"
            title="A mulasztások igazolásainak kezelése egy helyen"
            description="A rendszer a diákok és az osztályfőnökök közötti igazolási folyamatot teszi áttekinthetőbbé. A felület a Szent László Gimnáziumban használt igazolási folyamatokhoz készült."
            tone="blue"
          />
          <div className="grid gap-4 md:grid-cols-3">
            <FeatureCard icon={GraduationCap} title="A diákoknak" tone="violet">
              Az igazolás adatai és a hozzá tartozó dokumentumok online küldhetők be; a döntés és az esetleges megjegyzés később is visszanézhető.
            </FeatureCard>
            <FeatureCard icon={Users} title="Az osztályfőnököknek" tone="amber">
              A hozzájuk rendelt osztályok igazolásait és tanulóit egy felületen tekinthetik át, és kezelhetik az elbírálást.
            </FeatureCard>
            <FeatureCard icon={Search} title="Követhető ügyintézés" tone="blue">
              Az igazolások státusza és részletei mindkét oldalon visszakereshetők, így egyértelműbb, hogy mi igényel még teendőt.
            </FeatureCard>
          </div>
        </section>

        <section id="diakoknak" className="scroll-mt-36">
          <SectionHeading
            eyebrow="Diákoknak"
            title="Beküldés, csatolás és státuszkövetés"
            description="A diák megadja a hiányzás dátumát, érintett óráit és az igazolás típusát, majd elküldi az osztályfőnökének."
            tone="violet"
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <FeatureCard icon={FileText} title="Igazolás beküldése" tone="blue">
              A beküldőfelületen rögzíthető a dátum, az órarendi időszak, az igazolás típusa és az indoklás.
            </FeatureCard>
            <FeatureCard icon={Upload} title="Dokumentum csatolása" tone="amber">
              A szükséges dokumentum vagy igazolás képe közvetlenül feltölthető az űrlaphoz.
            </FeatureCard>
            <FeatureCard icon={CheckCircle2} title="Döntés és megjegyzés" tone="blue">
              A diák nyomon követheti, hogy az igazolás függőben van, elfogadták, elutasították vagy hiánypótlást kértek, és láthatja az osztályfőnök megjegyzését.
            </FeatureCard>
            <FeatureCard icon={RotateCcw} title="Hiánypótlás" tone="violet">
              Ha valami kimaradt, a visszaküldött igazolás javítható és újra beküldhető, nem kell elölről kezdeni.
            </FeatureCard>
            <FeatureCard icon={FileSpreadsheet} title="Mulasztások az eKrétából" tone="amber">
              Az eKrétából exportált mulasztások feltöltése után látszik, melyikhez nincs még igazolás, és az űrlap ezekből előre kitölthető.
            </FeatureCard>
            <FeatureCard icon={CalendarDays} title="Naptár" tone="violet">
              Az igazolások a tanév rendjével együtt, havi nézetben is áttekinthetők.
            </FeatureCard>
          </div>
        </section>

        <section id="osztalyfonokoknek" className="scroll-mt-36">
          <SectionHeading
            eyebrow="Osztályfőnököknek"
            title="Az osztály igazolásai áttekinthetően"
            description="Az osztályfőnöki felületen az osztályhoz rendelt tanulók igazolásai kezelhetők; a részletes nézet további adatokat és megjegyzést is kínál."
            tone="amber"
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <FeatureCard icon={ClipboardCheck} title="Elbírálás" tone="violet">
              Az igazolás elfogadható, elutasítható vagy függőben hagyható; a részleteknél megjegyzés is fűzhető hozzá.
            </FeatureCard>
            <FeatureCard icon={RotateCcw} title="Hiánypótlás kérése" tone="amber">
              A javítható igazolás megjegyzéssel visszaküldhető; a diák e-mailben értesül a teendőről.
            </FeatureCard>
            <FeatureCard icon={ListChecks} title="Tömeges műveletek" tone="blue">
              Több igazolás egyszerre is elbírálható, a lista pedig XLSX, CSV vagy TSV formátumban exportálható.
            </FeatureCard>
            <FeatureCard icon={Users} title="Tanulói áttekintés" tone="blue">
              A tanulók igazolási előzményei és az igazolások státuszai osztályonként áttekinthetők.
            </FeatureCard>
            <FeatureCard icon={Search} title="Keresés és szűrés" tone="amber">
              A listák szűrésével és keresésével könnyebb megtalálni az elbírálandó vagy korábbi igazolásokat.
            </FeatureCard>
          </div>
        </section>

        <section id="kiegeszito-funkciok" className="scroll-mt-36 rounded-3xl border bg-muted/30 p-6 sm:p-9">
          <SectionHeading
            eyebrow="Kiegészítő lehetőségek"
            title="Bizonyos igazolások automatikusan is bekerülhetnek"
            description="A rendszer több, az iskolai folyamathoz kapcsolódó adatforrást is kezel. Ezek elérhetősége az adott igazolás típusától függ."
            tone="blue"
          />
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border bg-card p-5">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-300">🚇</span>
                <h3 className="font-semibold">BKK/MÁV közlekedési adatok</h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Közlekedési probléma esetén a diák hivatalos, a BKK vagy a MÁV rendszeréből származó adatot csatolhat az igazoláshoz.
              </p>
            </div>
            <div className="rounded-2xl border bg-card p-5">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-300">🎬</span>
                <h3 className="font-semibold">FTV-szinkronizálás</h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Az FTV-ben a médiás tanár által rögzített és beosztott forgatási igazolások automatikusan megjelenhetnek; ezeket nem kell újra beküldeni.
              </p>
            </div>
          </div>
        </section>

        <section id="utmutatok" className="scroll-mt-36">
          <SectionHeading
            eyebrow="Részletes segítség"
            title="Válaszd ki a neked szóló útmutatót"
            description="A bemutató a rendszer céljáról és főbb lehetőségeiről szól. A részletes kézikönyvek lépésről lépésre mutatják be az egyes felületeket."
            tone="blue"
          />
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border bg-card p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <span className="flex size-11 items-center justify-center rounded-xl bg-blue-500/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300"><GraduationCap className="size-5" aria-hidden="true" /></span>
                <div>
                  <h3 className="font-semibold">Tanulói útmutató</h3>
                  <p className="text-sm text-muted-foreground">Igazolás beküldése és követése</p>
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">Bejelentkezés, új igazolás, dokumentumcsatolás, BKK/MÁV-adatok, FTV és státuszok.</p>
              <Button asChild variant="outline" className="mt-5">
                <Link href="/utmutato/tanuloi">Tanulói útmutató megnyitása <ArrowRight aria-hidden="true" /></Link>
              </Button>
            </div>
            <div className="rounded-2xl border bg-card p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <span className="flex size-11 items-center justify-center rounded-xl bg-violet-500/10 text-violet-700 dark:bg-violet-400/15 dark:text-violet-300"><BookOpen className="size-5" aria-hidden="true" /></span>
                <div>
                  <h3 className="font-semibold">Osztályfőnöki útmutató</h3>
                  <p className="text-sm text-muted-foreground">Igazolások és tanulók kezelése</p>
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">Elbírálás, keresés és szűrés, tanulói előzmények, hivatalos igazolások és gyakori kérdések.</p>
              <Button asChild variant="outline" className="mt-5">
                <Link href="/utmutato/osztalyfonoki">Osztályfőnöki útmutató megnyitása <ArrowRight aria-hidden="true" /></Link>
              </Button>
            </div>
          </div>
        </section>

        <section id="gyik" className="scroll-mt-36">
          <SectionHeading
            eyebrow="Gyakori kérdések"
            title="Rövid válaszok az induláshoz"
            description="Belépés, javítás, eKréta és adatok: a legfontosabb tudnivalók."
            tone="violet"
          />
          <div className="divide-y rounded-2xl border bg-card shadow-sm">
            {faqItems.map((item) => (
              <details key={item.question} className="group px-5 sm:px-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-md py-4 font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
                  {item.question}
                  <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
                </summary>
                <p className="max-w-3xl pb-5 text-sm leading-relaxed text-muted-foreground">{item.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section id="bevezetes" className="scroll-mt-36">
          <SectionHeading
            eyebrow="Érdeklődés"
            title="Szívesen használnátok az osztályotokban?"
            description="Ha hallottál a rendszerről, vagy egy másik osztályban láttad és megtetszett, kérd meg az osztályfőnöködet, hogy tájékozódjon a bevezetés lehetőségéről."
            tone="amber"
          />
          <div className="grid gap-5 lg:grid-cols-[1fr_0.85fr]">
            <div className="rounded-2xl border bg-blue-500/[0.04] p-6 sm:p-8">
              <div className="flex size-11 items-center justify-center rounded-xl bg-blue-500/15 text-blue-700 dark:text-blue-300">
                <GraduationCap className="size-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-xl font-semibold">Diákként</h3>
              <p className="mt-2 leading-relaxed text-muted-foreground">
                Küldd el az osztályfőnöködnek az alábbi mintalevelet. A szöveg elmagyarázza, mire használható az Igazoláskezelő, és megadja a további tájékozódási lehetőségeket.
              </p>
              <Link href="#mintalevel" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
                Ugrás a mintalevélhez <ArrowDown className="size-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="rounded-2xl border bg-amber-500/[0.04] p-6 sm:p-8">
              <div className="flex size-11 items-center justify-center rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300">
                <Mail className="size-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-xl font-semibold">Osztályfőnökként</h3>
              <p className="mt-2 leading-relaxed text-muted-foreground">
                Az osztályfőnöki útmutatóban megismerheted a tanári felületet. A bevezetés lehetőségeiről és feltételeiről az Igazoláskezelő rendszergazdája ad tájékoztatást.
              </p>
              <a
                href="mailto:balla.botond.23f@szlgbp.hu?subject=Igazol%C3%A1skezel%C5%91%20-%20%C3%A9rdekl%C5%91d%C3%A9s%20a%20bevezet%C3%A9sr%C5%91l"
                className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
              >
                balla.botond.23f@szlgbp.hu <ArrowRight className="size-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>

        <section id="mintalevel" className="scroll-mt-36">
          <SectionHeading
            eyebrow="Továbbküldhető"
            title="Kérd meg az osztályfőnöködet, hogy nézzen utána"
            description="A levél szövegét szabadon alakíthatod. A részletes bemutató és az osztályfőnöki útmutató linkje már benne van."
            tone="violet"
          />
          <TeacherRequestLetter />
        </section>

        <section className="rounded-3xl bg-foreground px-6 py-9 text-background sm:px-10 sm:py-12">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-background/65">Már használod a rendszert?</p>
              <h2 className="mt-2 text-2xl font-semibold sm:text-3xl">Lépj be az Igazoláskezelőbe</h2>
              <p className="mt-2 text-background/70">A bejelentkezéshez az iskolai fiók szükséges.</p>
            </div>
            <Button asChild size="lg" variant="secondary">
              <Link href="/login">Bejelentkezés <ArrowRight aria-hidden="true" /></Link>
            </Button>
          </div>
        </section>
      </div>

      <footer className="border-t">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-8 text-sm text-muted-foreground sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <div>
            <p className="font-medium text-foreground">Szent László Gimnázium · Igazoláskezelő</p>
            <p className="mt-1">Tájékoztató a rendszer főbb funkcióiról.</p>
          </div>
          <nav aria-label="Lábléc" className="flex flex-wrap gap-x-5 gap-y-2">
            <Link href="/login" className="hover:text-foreground hover:underline">Bejelentkezés</Link>
            <Link href="/utmutato/tanuloi" className="hover:text-foreground hover:underline">Tanulói útmutató</Link>
            <Link href="/utmutato/osztalyfonoki" className="hover:text-foreground hover:underline">Osztályfőnöki útmutató</Link>
            <a href="https://sso.szlg.info/adatvedelem/" target="_blank" rel="noopener noreferrer" className="hover:text-foreground hover:underline">Adatvédelem</a>
            <a href="https://sso.szlg.info/aszf/" target="_blank" rel="noopener noreferrer" className="hover:text-foreground hover:underline">ÁSZF</a>
          </nav>
        </div>
      </footer>
    </main>
  );
}
