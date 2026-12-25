import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Kbd } from "@/components/ui/kbd";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { 
  FileText, 
  Calendar, 
  Clock, 
  Upload, 
  CheckCircle2, 
  XCircle, 
  AlertCircle,
  Eye,
  Home,
  Plus,
  CirclePlus
} from "lucide-react";

export default function TanuloiUtmutato() {
  return (
      <div className="min-h-screen bg-background">
        {/* Navigation Bar */}
        <div className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="container flex h-16 items-center justify-between gap-3 px-4">
            <Link href="/bemutato" className="flex min-w-0 items-center gap-2 rounded-md text-foreground hover:text-primary">
              <Home className="h-5 w-5 shrink-0 text-muted-foreground" />
              <span className="truncate font-semibold">Igazoláskezelő</span>
            </Link>
            <div className="flex shrink-0 items-center gap-2">
              <Button asChild size="sm" variant="ghost" className="hidden sm:inline-flex">
                <Link href="/utmutato/osztalyfonoki">Osztályfőnöki útmutató</Link>
              </Button>
              <Button asChild size="sm" variant="outline">
                <Link href="/login">Bejelentkezés</Link>
              </Button>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="container max-w-4xl mx-auto py-8 px-4 space-y-8">
          {/* Header */}
          <div className="space-y-2">
            <h1 className="text-4xl font-bold tracking-tight">Tanulói útmutató</h1>
            <p className="text-xl text-muted-foreground">
              Szent László Gimnázium - Igazoláskezelő Rendszer
            </p>
            <p className="text-sm text-muted-foreground">
              Utoljára frissítve: 2026. december 25.
            </p>
          </div>

          <nav aria-label="Tanulói útmutató fejezetei" className="rounded-2xl border bg-card p-4 shadow-sm print:hidden">
            <p className="text-sm font-semibold">Ugrás egy fejezethez</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {[
                ["#bejelentkezes", "Bejelentkezés"],
                ["#ftv-szinkron", "FTV-szinkron"],
                ["#uj-igazolas", "Új igazolás"],
                ["#dokumentum", "Dokumentum"],
                ["#bkk-mav", "BKK/MÁV"],
                ["#statusz", "Státuszok"],
                ["#reszletek", "Részletek"],
                ["#tippek", "Tippek"],
                ["#segitseg", "Segítség"],
              ].map(([href, label]) => (
                <Link key={href} href={href} className="rounded-full border px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-foreground">
                  {label}
                </Link>
              ))}
            </div>
          </nav>

          <Separator />

          {/* Introduction */}
          <section id="bevezetes" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold">Bevezetés</h2>
            <p className="text-muted-foreground leading-relaxed">
              Ez az útmutató segít eligazodni az igazoláskezelő rendszerben. A rendszer lehetővé teszi, 
              hogy egyszerűen és gyorsan benyújts mulasztások igazolásait, nyomon kövesd azok státuszát, 
              és kommunikálj az osztályfőnököddel.
            </p>
          </section>

          <Separator />

          {/* Login */}
          <section id="bejelentkezes" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold flex items-center gap-2">
              <span className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground text-sm font-bold">
                1
              </span>
              Bejelentkezés
            </h2>
            
            <div className="space-y-3 ml-10">
              <p className="text-muted-foreground">
                Háromféleképpen jelentkezhetsz be:
              </p>

              <div className="space-y-3 p-4 bg-muted/50 rounded-lg text-sm">
                <div>
                  <p className="font-medium">SZLG+ (ajánlott)</p>
                  <p className="text-muted-foreground">
                    A <Kbd>Bejelentkezés SZLG+-szal</Kbd> gombbal a központi iskolai fiókoddal léphetsz be, külön jelszó nélkül.
                  </p>
                </div>
                <div>
                  <p className="font-medium">Felhasználónév vagy e-mail-cím és jelszó</p>
                  <p className="text-muted-foreground">
                    A felhasználóneved az iskolai e-mail-címed első része: a minta.diak.00f@szlgbp.hu címnél például{" "}
                    <Kbd>minta.diak.00f</Kbd>. Az első jelszavadat a <strong>Még nincs jelszavam</strong> gombbal állíthatod be.
                  </p>
                </div>
                <div>
                  <p className="font-medium">Jelkulcs</p>
                  <p className="text-muted-foreground">
                    Belépés után a Beállítások &gt; Profil oldalon jelkulcsot is létrehozhatsz, így később ujjlenyomattal,
                    arcfelismeréssel vagy a készüléked PIN-kódjával léphetsz be.
                  </p>
                </div>
              </div>
            </div>
          </section>

          <Separator />

          {/* Dashboard Overview */}
          <section id="iranyitopult" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold flex items-center gap-2">
              <span className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground text-sm font-bold">
                2
              </span>
              Irányítópult áttekintése
            </h2>
            
            <div className="space-y-4 ml-10">
              <p className="text-muted-foreground">
                Számítógépen a bal oldali menüsávban, telefonon a képernyő alján az alábbi lehetőségeket találod:
              </p>
              
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-3 rounded-lg border">
                  <CirclePlus className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <p className="font-medium">Új igazolás</p>
                    <p className="text-sm text-muted-foreground">
                        Új igazolás beküldése az osztályfőnöködnek
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-lg border">
                  <FileText className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <p className="font-medium">Igazolások</p>
                    <p className="text-sm text-muted-foreground">
                        Az összes beküldött igazolásod és azok státusza
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-lg border">
                  <Upload className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <p className="font-medium">Mulasztások</p>
                    <p className="text-sm text-muted-foreground">
                      Az eKrétából exportált mulasztásaid (XLSX) összevetése a beküldött igazolásaiddal. A lefedetlen mulasztásokból előre kitöltött igazolást indíthatsz.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-lg border">
                  <Calendar className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <p className="font-medium">Naptár</p>
                    <p className="text-sm text-muted-foreground">
                      Az igazolásaid és a tanév rendje havi nézetben
                    </p>
                  </div>
                </div>

                <p className="text-sm text-muted-foreground">
                  Ezt az útmutatót a fejléc kérdőjel ikonjával, telefonon a „Több” menüből bármikor megnyithatod,
                  és a bevezető túrákat is ott indíthatod újra.
                </p>
              </div>
            </div>
          </section>

          <Separator className="print-page-break" />

          {/* FTV Automatic Sync */}
          <section id="ftv-szinkron" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold flex items-center gap-2">
              <span className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground text-sm font-bold">
                3
              </span>
              FTV Automatikus Szinkronizálás
            </h2>
            
            <div className="space-y-4 ml-10">
              <Alert className="border-2 border-blue-500 bg-blue-50 dark:bg-blue-950/30">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-blue-500 text-white rounded-lg flex items-center justify-center flex-shrink-0">
                    <span className="text-xl">🎬</span>
                  </div>
                  <div className="space-y-2 flex-1">
                    <AlertTitle className="text-blue-900 dark:text-blue-100 text-lg">
                      Figyelem - Hivatalos FTV Szinkronizálás
                    </AlertTitle>
                    <AlertDescription className="text-blue-800 dark:text-blue-200">
                      A <strong>Forgatásszervezési Platformban (FTV)</strong> médiás tanár által rögzített és 
                      beosztott forgatási igazolások <strong>automatikusan szinkronizálódnak</strong> a rendszerbe. 
                      Ezeket az igazolásokat <strong>nem szükséges újra beküldened!</strong>
                    </AlertDescription>
                  </div>
                </div>
              </Alert>

              <div className="space-y-3">
                <h3 className="font-semibold flex items-center gap-2">
                  <span className="text-purple-600 dark:text-purple-400">📝</span>
                  Korrekciók kezelése
                </h3>
                <div className="ml-7 space-y-3">
                  <p className="text-sm text-muted-foreground">
                    Ha az FTV-ben rögzített forgatás időpontját módosítani szeretnéd, azt az 
                    <strong> FTV oldalán</strong> teheted meg, ahol megadhatod:
                  </p>
                  <div className="p-4 bg-purple-50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-700 rounded-lg space-y-2">
                    <div className="flex items-start gap-2">
                      <span className="text-purple-600 dark:text-purple-400 font-bold">•</span>
                      <div>
                        <span className="font-medium text-purple-900 dark:text-purple-100">Hány perccel korábban érkeztél</span>
                        <p className="text-xs text-purple-700 dark:text-purple-300">
                          Például előkészületek, helyszínre utazás
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="text-purple-600 dark:text-purple-400 font-bold">•</span>
                      <div>
                        <span className="font-medium text-purple-900 dark:text-purple-100">Hány perccel tartott utána</span>
                        <p className="text-xs text-purple-700 dark:text-purple-300">
                          Például utómunkálatok, leszerelés
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="text-purple-600 dark:text-purple-400 font-bold">•</span>
                      <div>
                        <span className="font-medium text-purple-900 dark:text-purple-100">Részletes indoklás</span>
                        <p className="text-xs text-purple-700 dark:text-purple-300">
                          Minden megjegyzés látható az osztályfőnök számára
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 bg-muted/30 rounded-lg border">
                    <div className="w-6 h-6 bg-purple-500 rounded flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-white text-xs font-bold">K</span>
                    </div>
                    <div>
                      <p className="text-sm font-medium mb-1">Korrekciók jelölése a rendszerben</p>
                      <p className="text-xs text-muted-foreground">
                        A korrigált forgatási igazolások <Badge variant="purple" className="inline-flex mx-1">LILA SZÍNNEL</Badge> 
                        jelennek meg a rendszerben, így könnyen felismerhető, hogy módosításra került.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <Separator />

          {/* Creating New Request */}
          <section id="uj-igazolas" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold flex items-center gap-2">
              <span className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground text-sm font-bold">
                4
              </span>
              Új igazolás beküldése
            </h2>
            
            <div className="space-y-4 ml-10">
              <p className="text-muted-foreground">
                Új igazolás beküldéséhez kattints a menüben található gombra, vagy navigálj az 
                <Kbd className="mx-1">Új igazolás</Kbd> menüpontra.
              </p>

              <div className="space-y-6">
                {/* Date Selection */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-blue-500" />
                    <h3 className="text-lg font-semibold">Dátum megadása</h3>
                  </div>
                  <div className="ml-7 space-y-2">
                    <p className="text-sm text-muted-foreground">
                      Válaszd ki azt a dátumot, amikor hiányoztál. Ha több napig voltál távol,
                      válts a &quot;Több nap&quot; lehetőségre, és add meg a befejező dátumot is.
                    </p>
                    <div className="p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <Kbd>Egy nap</Kbd>
                        <Kbd>Több nap</Kbd>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Többnapos hiányzásnál a rendszer az egész napokat fogja figyelembe venni
                      </p>
                    </div>
                  </div>
                </div>

                {/* Period Selection */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Clock className="h-5 w-5 text-blue-500" />
                    <h3 className="text-lg font-semibold">Órarend időszak</h3>
                  </div>
                  <div className="ml-7 space-y-2">
                    <p className="text-sm text-muted-foreground">
                      Egynapos hiányzás esetén koppints azokra az órákra, amelyekről hiányoztál, vagy húzd végig
                      rajtuk az ujjad, illetve az egeret. Az űrlap néhány órát előre kijelöl, ezért mindig nézd át,
                      hogy valóban a hiányzott óráid vannak-e megjelölve.
                    </p>
                    <div className="p-3 bg-muted/50 rounded-lg text-sm">
                      <p className="font-medium mb-1">Példa:</p>
                      <p className="text-muted-foreground">
                        0. óra (07:30-08:15) - 2. óra (09:20-10:05)
                      </p>
                    </div>
                  </div>
                </div>

                {/* Type Selection */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-blue-500" />
                    <h3 className="text-lg font-semibold">Igazolás típusa</h3>
                  </div>
                  <div className="ml-7 space-y-3">
                    <p className="text-sm text-muted-foreground">
                      Válaszd ki, hogy milyen okból hiányoztál. A lista az osztályodtól függően eltérhet, a leggyakoribb típusok:
                    </p>
                    
                    <div className="space-y-3">
                      <div>
                        <h4 className="text-sm font-semibold mb-2 text-teal-700 dark:text-teal-400">Iskolaérdekű távollét</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          <div className="p-2 border border-teal-300 dark:border-teal-700 rounded flex items-center gap-2 bg-teal-50 dark:bg-teal-950/20">
                            <span className="text-lg">🎬</span>
                            <span className="text-sm font-medium">Stúdiós távollét</span>
                          </div>
                          <div className="p-2 border border-blue-300 dark:border-blue-700 rounded flex items-center gap-2 bg-blue-50 dark:bg-blue-950/20">
                            <span className="text-lg">📺</span>
                            <span className="text-sm font-medium">Médiás távollét</span>
                          </div>
                          <div className="p-2 border border-orange-300 dark:border-orange-700 rounded flex items-center gap-2 bg-orange-50 dark:bg-orange-950/20">
                            <span className="text-lg">🎓</span>
                            <span className="text-sm font-medium">OKTV</span>
                          </div>
                        </div>
                      </div>

                      <div>
                        <h4 className="text-sm font-semibold mb-2 text-gray-700 dark:text-gray-400">Igazolt hiányzás</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          <div className="p-2 border rounded flex items-center gap-2">
                            <span className="text-lg">🏥</span>
                            <span className="text-sm">Orvosi igazolás</span>
                          </div>
                          <div className="p-2 border rounded flex items-center gap-2">
                            <span className="text-lg">🤢</span>
                            <span className="text-sm">Rosszullét</span>
                          </div>
                          <div className="p-2 border rounded flex items-center gap-2">
                            <span className="text-lg">🎓</span>
                            <span className="text-sm">Verseny</span>
                          </div>
                          <div className="p-2 border rounded flex items-center gap-2">
                            <span className="text-lg">🌐</span>
                            <span className="text-sm">Nyelvvizsga</span>
                          </div>
                          <div className="p-2 border rounded flex items-center gap-2">
                            <span className="text-lg">📝</span>
                            <span className="text-sm">Érettségi</span>
                          </div>
                          <div className="p-2 border rounded flex items-center gap-2">
                            <span className="text-lg">🚇</span>
                            <span className="text-sm">Közlekedés</span>
                          </div>
                          <div className="p-2 border rounded flex items-center gap-2">
                            <span className="text-lg">👨‍👩‍👧‍👦</span>
                            <span className="text-sm">Családi okok</span>
                          </div>
                          <div className="p-2 border rounded flex items-center gap-2">
                            <span className="text-lg">⛷️</span>
                            <span className="text-sm">Sítábor</span>
                          </div>
                          <div className="p-2 border rounded flex items-center gap-2">
                            <span className="text-lg">🏖️</span>
                            <span className="text-sm">Utazás</span>
                          </div>
                          <div className="p-2 border rounded flex items-center gap-2">
                            <span className="text-lg">📝</span>
                            <span className="text-sm">Igazgatói engedély</span>
                          </div>
                          <div className="p-2 border rounded flex items-center gap-2">
                            <span className="text-lg">📝</span>
                            <span className="text-sm">Egyéb</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <Separator className="print-page-break" />

          {/* Document Upload */}
          <section id="dokumentum" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold flex items-center gap-2">
              <span className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground text-sm font-bold">
                5
              </span>
              Kép csatolása
            </h2>
            
            <div className="space-y-4 ml-10">
              <p className="text-muted-foreground">
                Az igazoláshoz támogató dokumentumot csatolhatsz képfeltöltéssel közvetlenül a rendszerbe.
              </p>

              <Alert>
                <Upload className="h-4 w-4" />
                <AlertTitle>Képfeltöltés</AlertTitle>
                <AlertDescription>
                  A dokumentumokat (pl. orvosi igazolás, közlekedési igazolás fotója) közvetlenül feltöltheted az igazoláskezelő rendszerbe.
                  Nincs szükség Google Drive-ra vagy más külső szolgáltatásra.
                </AlertDescription>
              </Alert>

              <div className="space-y-3 p-4 bg-muted/30 rounded-lg">
                <h4 className="font-semibold text-sm">Lépések:</h4>
                <ol className="space-y-2 text-sm text-muted-foreground list-decimal list-inside">
                  <li>Az igazolás beküldési űrlap &quot;Kép feltöltése&quot; szekciójára kattints</li>
                  <li>Válaszd ki a képet a készülékedről (JPEG, PNG vagy WebP formátum)</li>
                  <li>Ellenőrizd, hogy a fájl mérete nem haladja meg a 10 MB-ot</li>
                  <li>Küldd be az igazolást — a kép automatikusan feltöltődik</li>
                </ol>
              </div>

              <div className="p-3 bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-md">
                <p className="text-sm text-blue-800 dark:text-blue-200">
                  💡 <strong>Tipp:</strong> A képet csak te, az osztályfőnököd és a rendszer adminisztrátorai érhetik el, osztálytársaid nem.
                </p>
              </div>

              <div className="p-3 bg-muted/30 rounded-lg">
                <h4 className="font-semibold text-sm mb-2">Elfogadott formátumok:</h4>
                <ul className="space-y-1 text-sm text-muted-foreground">
                  <li>• JPEG / JPG (.jpg, .jpeg)</li>
                  <li>• PNG (.png)</li>
                  <li>• WebP (.webp)</li>
                  <li>• Maximum fájlméret: 10 MB</li>
                </ul>
              </div>

              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Visszafelé kompatibilitás</AlertTitle>
                <AlertDescription>
                  Korábban Google Drive linkkel csatolt dokumentumok továbbra is elérhetők maradnak.
                  Az új igazolásoknál azonban a közvetlen képfeltöltést ajánljuk.
                </AlertDescription>
              </Alert>
            </div>
          </section>

          <Separator />

          {/* BKK Verification */}
          <section id="bkk-mav" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold flex items-center gap-2">
              <span className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground text-sm font-bold">
                6
              </span>
              BKK/MÁV igazolás csatolása
            </h2>
            
            <div className="space-y-4 ml-10">
              <p className="text-muted-foreground">
                Közlekedési probléma esetén a rendszer lehetővé teszi hivatalos BKK és MÁV 
                adatok csatolását az igazolásodhoz.
              </p>

              <div className="space-y-3">
                <div className="p-4 border rounded-lg bg-purple-50 dark:bg-purple-950/20 border-purple-200 dark:border-purple-800">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-purple-600 dark:text-purple-400 mt-0.5" />
                    <div className="space-y-2">
                      <h4 className="font-semibold text-purple-900 dark:text-purple-100">
                        Hivatalos közlekedési adatok
                      </h4>
                      <p className="text-sm text-purple-800 dark:text-purple-200">
                        A rendszer valós időben lekérdezi a BKK és MÁV rendszeréből a forgalmi 
                        zavarokat, késéseket és járatinformációkat. A csatolt adat alátámasztja az
                        indoklásodat, de az igazolásról továbbra is az osztályfőnököd dönt.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="font-medium">Mit csatolhatsz?</h4>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <span className="mt-1">•</span>
                      <span><strong>BKK forgalmi zavarok:</strong> Metrók, villamosok, buszok szolgáltatási problémái</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="mt-1">•</span>
                      <span><strong>Járművek késése:</strong> Konkrét járat aktuális késési információja</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="mt-1">•</span>
                      <span><strong>MÁV vonatok:</strong> Vonatok valós idejű helyzete és késések</span>
                    </li>
                  </ul>
                </div>

                <p className="text-sm text-muted-foreground">
                  A leggyorsabb út: az Igazolások oldalon a <Kbd>BKK gyorsigazolás</Kbd> gomb előre kitöltött űrlapot
                  nyit Közlekedés típussal, rögtön a forgalmi adatok kiválasztásával.
                </p>

                <Button variant="outline" className="w-full" disabled>
                  <Plus className="h-4 w-4 mr-2" />
                  BKK/MÁV adat csatolása
                </Button>
              </div>
            </div>
          </section>

          <Separator className="print-page-break" />

          {/* Status Tracking */}
          <section id="statusz" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold flex items-center gap-2">
              <span className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground text-sm font-bold">
                7
              </span>
              Státusz követése
            </h2>
            
            <div className="space-y-4 ml-10">
              <p className="text-muted-foreground">
                Az igazolásaid státuszát a táblázatban követheted nyomon. Minden igazolás 
                négy állapot egyikében lehet:
              </p>

              <div className="space-y-3">
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Clock className="h-5 w-5 text-blue-500" />
                      <span className="font-medium">Függőben</span>
                    </div>
                    <Badge variant="pending">Függőben</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Az igazolást beküldted, és az osztályfőnökre vár az elbírálás.
                  </p>
                </div>

                <div className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-5 w-5 text-green-500" />
                      <span className="font-medium">Elfogadva</span>
                    </div>
                    <Badge variant="approved">Elfogadva</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Az osztályfőnök elfogadta az igazolást. A hiányzás igazoltnak számít.
                  </p>
                </div>

                <div className="p-4 border rounded-lg">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <AlertCircle className="h-5 w-5 text-orange-500" />
                      <span className="font-medium">Hiánypótlásra visszaküldve</span>
                    </div>
                    <Badge variant="revision">Hiánypótlásra visszaküldve</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Valami hiányzik vagy javításra szorul. Erről e-mailt is kapsz, a teendőt pedig az osztályfőnök
                    megjegyzésében olvashatod. Nyisd meg az igazolást, javítsd, mentsd el, majd nyomd meg
                    a <strong>Visszaállítás függőben állapotra / Beküldés újból</strong> gombot. A mentés önmagában
                    nem elég: az osztályfőnököd csak az újbóli beküldés után tudja, hogy elkészültél.
                  </p>
                </div>

                <div className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <XCircle className="h-5 w-5 text-red-500" />
                      <span className="font-medium">Elutasítva</span>
                    </div>
                    <Badge variant="rejected">Elutasítva</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Az osztályfőnök elutasította az igazolást. Vedd fel vele a kapcsolatot, különben az eKréta rendszerben igazolatlan hiányzásként fog szerepelni!
                  </p>
                </div>
              </div>
            </div>
          </section>

          <Separator />

          {/* Details View */}
          <section id="reszletek" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold flex items-center gap-2">
              <span className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground text-sm font-bold">
                8
              </span>
              Részletes nézet
            </h2>
            
            <div className="space-y-4 ml-10">
              <p className="text-muted-foreground">
                Az igazolások listájában bármelyik sorra kattintva megtekintheted a részleteket.
              </p>

              <div className="space-y-2">
                <h4 className="font-medium">Mit láthatsz a részletes nézetben?</h4>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <Eye className="h-4 w-4 mt-1 text-blue-500" />
                    <span>Teljes igazolási információ (dátum, időszak, típus)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Eye className="h-4 w-4 mt-1 text-blue-500" />
                    <span>A te indoklásod és megjegyzéseid</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Eye className="h-4 w-4 mt-1 text-blue-500" />
                    <span>Csatolt kép (ha van feltöltve)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Eye className="h-4 w-4 mt-1 text-blue-500" />
                    <span>BKK/MÁV igazolás részletei (ha van csatolva)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Eye className="h-4 w-4 mt-1 text-blue-500" />
                    <span>Osztályfőnök megjegyzése (ha van)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Eye className="h-4 w-4 mt-1 text-blue-500" />
                    <span>Igazolás beküldésének időpontja</span>
                  </li>
                </ul>
              </div>

              <div className="space-y-2">
                <h4 className="font-medium">Módosítás és visszavonás</h4>
                <p className="text-sm text-muted-foreground">
                  Az igazolást addig szerkesztheted, amíg függőben van vagy hiánypótlásra vár. Visszavonni bármikor
                  tudod, amíg el nem fogadták. Telefonon a sort balra húzva is eléred ezeket a műveleteket.
                </p>
              </div>
            </div>
          </section>

          <Separator className="print-page-break" />

          {/* Tips & Best Practices */}
          <section id="tippek" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold">Tippek és jó gyakorlatok</h2>
            
            <div className="space-y-3">
              <Alert>
                <CheckCircle2 className="h-4 w-4" />
                <AlertTitle>Küldd be minél hamarabb!</AlertTitle>
                <AlertDescription>
                  Igazolásokat lehetőleg azonnal, vagy legkésőbb 1-2 napon belül küldd be 
                  a hiányzás után. Így nem lesz abból probléma, hogy egy későbbi időpontban már nem emlékszel a hiányzás okára.
                </AlertDescription>
              </Alert>

              <Alert>
                <CheckCircle2 className="h-4 w-4" />
                <AlertTitle>Pontos indoklás</AlertTitle>
                <AlertDescription>
                  Mindig adj meg konkrét és érthető indoklást. Ez segíti az osztályfőnököt 
                  a döntésben, és gyorsítja az elbírálást.
                </AlertDescription>
              </Alert>

              <Alert>
                <CheckCircle2 className="h-4 w-4" />
                <AlertTitle>Támogató dokumentum</AlertTitle>
                <AlertDescription>
                  Ha van orvosi papír vagy más igazolás, mindig csatold! Ez nagyban növeli 
                  az elfogadás esélyét.
                </AlertDescription>
              </Alert>

              <Alert>
                <CheckCircle2 className="h-4 w-4" />
                <AlertTitle>BKK/MÁV adat használata</AlertTitle>
                <AlertDescription>
                  Közlekedési probléma esetén mindig csatold a hivatalos BKK vagy MÁV adatot, 
                  ha elérhető. Így az osztályfőnököd első kézből látja, mi történt.
                </AlertDescription>
              </Alert>

              <Alert>
                <CheckCircle2 className="h-4 w-4" />
                <AlertTitle>Ellenőrizd az adatokat</AlertTitle>
                <AlertDescription>
                  Beküldés előtt mindig ellenőrizd, hogy a dátum, időszak és típus helyesen 
                  van-e megadva. Elfogadás vagy elutasítás után már nem módosíthatod.
                </AlertDescription>
              </Alert>
            </div>
          </section>

          <Separator />

          {/* Support */}
          <section id="segitseg" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-semibold">Segítség és támogatás</h2>
            
            <div className="space-y-3">
              <p className="text-muted-foreground">
                Ha problémád van a rendszer használatával, vagy kérdésed merül fel:
              </p>

              <div className="p-4 border rounded-lg space-y-2">
                <h4 className="font-medium">Fordulj az osztályfőnöködhöz</h4>
                <p className="text-sm text-muted-foreground">
                  Az osztályfőnökök segítenek a rendszer használatában és a technikai problémák 
                  megoldásában.
                </p>
              </div>

              <div className="p-4 border rounded-lg space-y-2">
                <h4 className="font-medium">Ellenőrizd az adatokat</h4>
                <p className="text-sm text-muted-foreground">
                  Gyakori hibaforrás a helytelen dátum megadás vagy nem megfelelő képformátum feltöltése. 
                  Mindig győződj meg róla, hogy minden adat helyes!
                </p>
              </div>
            </div>
          </section>

          <Separator />

          {/* Footer */}
          <footer className="text-center text-sm text-muted-foreground py-8">
            <p>Szent László Gimnázium</p>
            <p>Igazoláskezelő Rendszer - Tanulói útmutató</p>
            <p className="mt-2">© {new Date().getFullYear()} - Minden jog fenntartva</p>
          </footer>
        </div>
      </div>
  );
}
