import Link from "next/link"
import { Bullets, Guide, Important, Steps, Terms, Ui, type Chapter } from "@/components/public/guide"
import { Periods, Swatch } from "@/components/public/periods"

const chapters: Chapter[] = [
  {
    id: "bejelentkezes",
    title: "Bejelentkezés",
    content: (
      <>
        <p>Háromféleképpen léphetsz be. Ha most kezded, válaszd az elsőt.</p>
        <Terms
          items={[
            ["SZLG+", <>A <Ui>Bejelentkezés SZLG+-szal</Ui> gombbal az iskolai fiókoddal lépsz be, külön jelszó nélkül.</>],
            ["Jelszó", <>A felhasználóneved az iskolai e-mail-címed első része: a minta.diak.00f@szlgbp.hu címnél minta.diak.00f. Első jelszót a <Ui>Még nincs jelszavam</Ui> gombbal kérhetsz.</>],
            ["Jelkulcs", <>Belépés után a <Ui>Beállítások &gt; Profil</Ui> oldalon hozhatod létre. Utána ujjlenyomattal, arcfelismeréssel vagy a készüléked PIN-kódjával is beléphetsz.</>],
          ]}
        />
      </>
    ),
  },
  {
    id: "iranyitopult",
    title: "Mit hol találsz?",
    content: (
      <>
        <p>A menü számítógépen bal oldalon, telefonon a képernyő alján van.</p>
        <Terms
          items={[
            ["Új igazolás", "Itt küldesz be igazolást az osztályfőnöködnek."],
            ["Igazolások", "Minden beküldött igazolásod és az állapotuk."],
            ["Mulasztások", "Töltsd fel az eKrétából exportált mulasztásaidat (XLSX), és kiderül, melyikhez nincs még igazolásod. Ezekből előre kitöltött űrlapot indíthatsz."],
            ["Naptár", "Az igazolásaid és a tanév rendje havi nézetben."],
          ]}
        />
        <p>
          Ezt az útmutatót a fejléc kérdőjel ikonjával, telefonon a <Ui>Több</Ui> menüből bármikor megnyithatod.
          Ugyanott a bevezető túrákat is újraindíthatod.
        </p>
      </>
    ),
  },
  {
    id: "uj-igazolas",
    title: "Új igazolás beküldése",
    content: (
      <>
        <Steps>
          <li>Nyisd meg az <Ui>Új igazolás</Ui> menüpontot.</li>
          <li>Add meg a napot. Ha tovább voltál távol, válts a <Ui>Több nap</Ui> lehetőségre, és add meg az utolsó napot is. Ilyenkor a teljes napok számítanak.</li>
          <li>Egy napnál jelöld ki a hiányzott órákat: koppints rájuk, vagy húzd végig rajtuk az ujjad.</li>
          <li>Válaszd ki a hiányzás okát, írd meg az indoklást, és ha van papírod, csatolj róla képet.</li>
          <li>Nézd át az adatokat, és küldd be.</li>
        </Steps>
        <figure className="space-y-2 py-2">
          <Periods hours={[0, 1, 2]} tone="pending" label="Példa: a 0., az 1. és a 2. óra kijelölve" />
          <figcaption className="text-sm text-muted-foreground">Kijelölve a 0., 1. és 2. óra, vagyis 07:30-tól 10:05-ig.</figcaption>
        </figure>
        <Important>Az űrlap néhány órát előre kijelöl. Beküldés előtt mindig nézd meg, hogy valóban a te hiányzott óráid vannak-e megjelölve.</Important>
        <h3>A hiányzás oka</h3>
        <p>A lista osztályonként eltérhet, mert az osztályfőnök dönti el, mit fogad el. A leggyakoribb típusok:</p>
        <Terms
          items={[
            ["Iskolaérdekű", "Stúdiós távollét, médiás távollét, OKTV"],
            ["Egészségügyi", "Orvosi igazolás, rosszullét"],
            ["Tanulmányi", "Verseny, nyelvvizsga, érettségi"],
            ["Egyéb", "Közlekedés, családi okok, sítábor, utazás, igazgatói engedély, egyéb"],
          ]}
        />
      </>
    ),
  },
  {
    id: "dokumentum",
    title: "Kép csatolása",
    content: (
      <>
        <p>
          Az orvosi papírt vagy más igazolást lefotózhatod, és az űrlap <Ui>Kép feltöltése</Ui> részénél csatolhatod.
          JPEG, PNG vagy WebP képet tölthetsz fel, legfeljebb 10 MB méretben.
        </p>
        <p>A képet csak te, az osztályfőnököd és a rendszer adminisztrátorai láthatják, az osztálytársaid nem.</p>
        <p>A korábban Google Drive-linkkel csatolt dokumentumok továbbra is elérhetők, de az új igazolásokhoz már közvetlenül töltsd fel a képet.</p>
      </>
    ),
  },
  {
    id: "bkk-mav",
    title: "Késett a busz vagy a vonat",
    content: (
      <>
        <p>
          Az Igazolások oldalon a <Ui>BKK gyorsigazolás</Ui> gomb olyan űrlapot nyit, amelyen a típus már Közlekedés,
          és rögtön a forgalmi adatok közül választhatsz. Csatolhatsz:
        </p>
        <Bullets>
          <li>BKK-forgalmi zavart metróról, villamosról vagy buszról,</li>
          <li>egy konkrét járat aktuális késését,</li>
          <li>MÁV-vonat valós idejű helyzetét és késését.</li>
        </Bullets>
        <p>Az adat közvetlenül a BKK-tól vagy a MÁV-tól érkezik, és alátámasztja az indoklásodat. Az igazolásról továbbra is az osztályfőnököd dönt.</p>
      </>
    ),
  },
  {
    id: "ftv-szinkron",
    title: "Forgatások az FTV-ből",
    content: (
      <>
        <Important>A Forgatásszervezési Platformban (FTV) a médiás tanár által beosztott forgatásaid maguktól megjelennek. Ezeket ne küldd be még egyszer.</Important>
        <p>
          Ha korábban kellett érkezned vagy tovább tartott a pakolás, azt az FTV oldalán add meg: hány perccel előtte,
          hány perccel utána, és miért. Az indoklást az osztályfőnököd is látja. A korrekcióval érintett órák itt lila színnel jelennek meg.
        </p>
        <Periods hours={[3, 4, 5]} corrected={[2]} tone="pending" label="Példa: a 3–5. óra forgatás, a 2. óra korrekció" />
      </>
    ),
  },
  {
    id: "statusz",
    title: "Mit jelent az igazolás állapota?",
    content: (
      <>
        <Terms
          items={[
            [<Swatch key="p" tone="pending">Függőben</Swatch>, "Beküldted, és az osztályfőnöködre vár."],
            [<Swatch key="a" tone="approved">Jóváhagyva</Swatch>, "Az osztályfőnököd elfogadta."],
            [<Swatch key="h" tone="revision">Hiánypótlás</Swatch>, "Valami hiányzik vagy pontatlan. E-mailt kapsz, a teendőt az osztályfőnököd megjegyzésében olvashatod."],
            [<Swatch key="r" tone="rejected">Elutasítva</Swatch>, "Az osztályfőnököd nem fogadta el. Beszélj vele, különben a hiányzás az eKrétában igazolatlan maradhat."],
          ]}
        />
        <h3>Ha hiánypótlást kapsz</h3>
        <Steps>
          <li>Nyisd meg az igazolást, és olvasd el a megjegyzést.</li>
          <li>Javítsd vagy egészítsd ki, majd mentsd el.</li>
          <li>Nyomd meg a <strong>Visszaállítás függőben állapotra / Beküldés újból</strong> gombot.</li>
        </Steps>
        <p>A mentés önmagában nem elég: az osztályfőnököd csak az újbóli beküldésből tudja, hogy elkészültél.</p>
      </>
    ),
  },
  {
    id: "reszletek",
    title: "Módosítás és visszavonás",
    content: (
      <>
        <p>Kattints az igazolás sorára, és látod az összes adatát, a csatolt képet vagy közlekedési adatot, a beküldés idejét és az osztályfőnököd megjegyzését.</p>
        <p>Szerkeszteni addig tudod, amíg függőben van vagy hiánypótlásra vár. Visszavonni addig, amíg el nem fogadták. Telefonon a sort balra húzva is eléred ezeket.</p>
      </>
    ),
  },
  {
    id: "tippek",
    title: "Így megy a leggyorsabban",
    content: (
      <Bullets>
        <li>Küldd be egy-két napon belül, amíg pontosan emlékszel az órákra és az okra.</li>
        <li>Írj konkrét indoklást: „lázas voltam, 2. óra után hazamentem” többet mond, mint a „beteg voltam”.</li>
        <li>Ha van papírod, csatold. Késésnél csatold a BKK- vagy MÁV-adatot.</li>
        <li>Beküldés előtt nézd át a napot, az órákat és a típust.</li>
      </Bullets>
    ),
  },
  {
    id: "segitseg",
    title: "Ha elakadtál",
    content: (
      <>
        <p>Az igazolásokkal kapcsolatban az osztályfőnöködhöz fordulj. Ha a kép nem töltődik fel, ellenőrizd a formátumát és a méretét.</p>
        <p>
          Ha hibaüzenetet látsz, másold ki a hibakódot, és írd meg a <a href="mailto:balla.botond.23f@szlgbp.hu">balla.botond.23f@szlgbp.hu</a> címre.
          A rendszerről általában a <Link href="/bemutato">bemutatóban</Link> olvashatsz.
        </p>
      </>
    ),
  },
]

export default function TanuloiUtmutato() {
  return (
    <Guide
      path="/utmutato/tanuloi"
      title="Tanulói útmutató"
      intro="Hogyan küldj be igazolást, mit jelentenek az állapotok, és mit tegyél, ha az osztályfőnököd visszaküldte."
      chapters={chapters}
    />
  )
}
