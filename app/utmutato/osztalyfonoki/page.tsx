import { Bullets, Guide, Important, Steps, Terms, Ui, type Chapter } from "@/components/public/guide"
import { BELLS, Periods, Swatch } from "@/components/public/periods"

const chapters: Chapter[] = [
  {
    id: "hozzaferes",
    title: "Bejelentkezés és hozzáférés",
    content: (
      <>
        <p>Osztályfőnökként akkor látja a rendszer, ha legalább egy osztályhoz hozzá van rendelve. Csak a saját osztálya diákjait és igazolásaikat látja.</p>
        <Terms
          items={[
            ["SZLG+", <>A <Ui>Bejelentkezés SZLG+-szal</Ui> gombbal az iskolai fiókjával lép be, külön jelszó nélkül. Ezt ajánljuk.</>],
            ["Jelszó", <>A felhasználónév az iskolai e-mail-cím első része: a minta.tanar@szlgbp.hu címnél minta.tanar. Első jelszót a <Ui>Még nincs jelszavam</Ui> gombbal kérhet.</>],
            ["Jelkulcs", <>Belépés után a <Ui>Beállítások &gt; Profil</Ui> oldalon hozható létre. Utána ujjlenyomattal, arcfelismeréssel vagy PIN-kóddal is beléphet.</>],
          ]}
        />
      </>
    ),
  },
  {
    id: "iranyitopult",
    title: "Mit hol talál?",
    content: (
      <>
        <p>A menü számítógépen bal oldalon, telefonon a képernyő alján van.</p>
        <Terms
          items={[
            ["Igazolások", "Az osztály összes beküldött igazolása, itt történik az elbírálás."],
            ["Diákok", "Az osztály névsora, diákonként az igazolások állapotával és előzményeivel."],
            ["Naptár", "Az osztály igazolásai és a tanév rendje havi nézetben."],
          ]}
        />
        <p>Ezt az útmutatót a fejléc kérdőjel ikonjával, telefonon a <Ui>Több</Ui> menüből bármikor megnyithatja, és ott a bevezető túrákat is újraindíthatja.</p>
      </>
    ),
  },
  {
    id: "gyors-muveletek",
    title: "Elbírálás a listából",
    content: (
      <>
        <p>Az igazolások listájában minden sor végén ott vannak a gombok. Egy kattintás elég, a döntés azonnal mentődik.</p>
        <Terms
          items={[
            [<Swatch key="a" tone="approved">Zöld</Swatch>, "Jóváhagyás"],
            [<Swatch key="h" tone="revision">Narancs</Swatch>, "Visszaküldés hiánypótlásra"],
            [<Swatch key="r" tone="rejected">Piros</Swatch>, "Elutasítás"],
            [<Swatch key="p" tone="pending">Kék</Swatch>, "Vissza függőben állapotba, például téves döntés után"],
          ]}
        />
        <h3>Hiánypótlás vagy elutasítás?</h3>
        <p>
          Ha az igazolás javítható, mert például hiányzik egy papír vagy pontatlan az időszak, küldje vissza hiánypótlásra,
          és írja meg röviden, mire van szükség. A diák e-mailt kap, javít, majd újra beküldi, és az igazolás ismét függőben lesz.
        </p>
        <h3>Több igazolás egyszerre</h3>
        <p>A sorok elején lévő jelölőnégyzetekkel többet is kijelölhet, és együtt hagyhatja jóvá, utasíthatja el vagy állíthatja vissza őket. Telefonon a sort balra húzva éri el a gyors műveleteket.</p>
      </>
    ),
  },
  {
    id: "reszletes-elbiralas",
    title: "Részletes elbírálás",
    content: (
      <>
        <p>A sorra kattintva megnyílik az igazolás minden adata:</p>
        <Bullets>
          <li>a diák neve és osztálya, a hiányzás ideje és típusa,</li>
          <li>a diák indoklása és a beküldés ideje,</li>
          <li>a feltöltött kép, régi igazolásoknál a Google Drive-link,</li>
          <li>a csatolt BKK-, MÁV- vagy FTV-adat.</li>
        </Bullets>
        <p>Itt megjegyzést is írhat. Elutasításnál mindig tegye meg, hogy a diák értse az okát.</p>
      </>
    ),
  },
  {
    id: "hivatalos-igazolasok",
    title: "BKK-, MÁV- és FTV-adatok",
    content: (
      <>
        <Terms
          items={[
            ["BKK és MÁV", "A diák közvetlenül a szolgáltató rendszeréből csatolt forgalmi zavart vagy késést. A részletes nézetben az eredeti adat látszik."],
            ["FTV", "A médiatanár által beosztott forgatások a Forgatásszervezési Platformból maguktól megérkeznek, a produkció és a csapat adataival és az ottani állapotukkal."],
          ]}
        />
        <p>Mindkettő erős bizonyíték, de a döntés az öné.</p>
      </>
    ),
  },
  {
    id: "diakok",
    title: "Diákok",
    content: (
      <>
        <p>
          A <Ui>Diákok</Ui> oldalon minden diáknál látszik, hány igazolása van függőben, hiánypótláson, jóváhagyva és elutasítva.
          Az oszlopok fejlécére kattintva rendezheti a listát, így például a legtöbbet hiányzók kerülnek felülre.
        </p>
        <Bullets>
          <li>A gombokkal csak azokat mutatja, akiknek elbírálásra vagy hiánypótlásra vár igazolása, vagy még egy sincs.</li>
          <li>Az <Ui>Időszak</Ui> szűrővel azokat látja, akik két dátum között küldtek be igazolást.</li>
          <li>Egy diákra kattintva megnyílik az összes igazolása, állapot szerint csoportosítva.</li>
          <li>Az <Ui>Export</Ui> a szűrt listát menti Excel-, CSV- vagy TSV-fájlba.</li>
          <li>Az <Ui>Új diák</Ui> gombbal egyszerre több diákot is felvehet.</li>
        </Bullets>
      </>
    ),
  },
  {
    id: "kereses",
    title: "Keresés és szűrés",
    content: (
      <>
        <p>
          A <Ui>Könnyű feldolgozás</Ui> gomb az igazolások szűrői között egy kattintással a teendőket mutatja:
          a függőben lévő, mai vagy korábbi igazolásokat, a legrégebbivel az elején.
        </p>
        <p>A keresőbe nevet, osztályt vagy más adatot is írhat. Az állapotválasztó a függőben lévő, hiánypótlásra visszaküldött, jóváhagyott vagy elutasított igazolásokra szűr. Bármelyik oszlop fejlécével rendezhet.</p>
      </>
    ),
  },
  {
    id: "orarend",
    title: "Az órák színei",
    content: (
      <>
        <p>Egynapos hiányzásnál a nap óráit látja 0-tól 8-ig, a hiányzott órák színe az igazolás állapota. Többnaposnál a naptári napok jelennek meg ugyanígy.</p>
        <figure className="space-y-2 py-2">
          <Periods hours={[1, 2]} corrected={[3]} tone="pending" label="Példa: az 1–2. óra függőben, a 3. óra a diák korrekciója" />
          <figcaption className="text-sm text-muted-foreground">Az 1. és 2. óra függőben, a 3. óra a diák korrekciója.</figcaption>
        </figure>
        <Terms
          items={[
            [<Swatch key="p" tone="pending">Kék</Swatch>, "Függőben, vagy az FTV-ből érkezett"],
            [<Swatch key="a" tone="approved">Zöld</Swatch>, "Jóváhagyva"],
            [<Swatch key="h" tone="revision">Narancs</Swatch>, "Hiánypótlásra visszaküldve"],
            [<Swatch key="r" tone="rejected">Piros</Swatch>, "Elutasítva"],
            [<Swatch key="c" tone="correction">Lila</Swatch>, "A diák a forgatás előtt vagy után legalább 45 percet hozzáadott. Ez az ön jóváhagyására vár."],
          ]}
        />
        <h3>Csengetési rend</h3>
        <ol className="grid gap-x-8 tabular-nums sm:grid-cols-2">
          {BELLS.map((bell, hour) => (
            <li key={bell} className="flex justify-between border-b py-1.5"><span>{hour}. óra</span><span>{bell}</span></li>
          ))}
        </ol>
      </>
    ),
  },
  {
    id: "igazolastipusok",
    title: "Igazolástípusok",
    content: (
      <>
        <Terms
          items={[
            ["Iskolaérdekű", "Stúdiós távollét, médiás távollét, OKTV"],
            ["Egyéb", "Orvosi igazolás, rosszullét, verseny, nyelvvizsga, érettségi, közlekedés, családi okok, sítábor, utazás, igazgatói engedély, egyéb"],
          ]}
        />
        <p>A <Ui>Beállításokban</Ui> osztályonként megadhatja, melyik típusokat fogadja el. A diákok csak ezek közül választhatnak.</p>
      </>
    ),
  },
  {
    id: "jo-gyakorlatok",
    title: "Jó gyakorlatok",
    content: (
      <Bullets>
        <li>Naponta egyszer nyissa meg a Könnyű feldolgozást, így nem marad le semmi, és a diákok gyorsan választ kapnak.</li>
        <li>Elutasításnál és hiánypótlásnál egy mondatban írja meg, mi hiányzott.</li>
        <li>A feltöltött képet a <Ui>Melléklet megtekintése</Ui> gombbal nyithatja meg.</li>
      </Bullets>
    ),
  },
  {
    id: "gyakori-problemak",
    title: "Gyakori problémák",
    content: (
      <>
        <h3>Nem látom a diák igazolását</h3>
        <p>Nézze meg, nincs-e bekapcsolva szűrő, és üres-e a kereső. A visszavont és a szünnapra eső igazolások nem jelennek meg a listában.</p>
        <h3>Nem nyílik meg a feltöltött kép</h3>
        <p>Kérje meg a diákot, hogy töltse fel újra JPEG, PNG vagy WebP formátumban, legfeljebb 10 MB méretben.</p>
        <h3>Rossz gombra kattintottam</h3>
        <Steps>
          <li>A kék, óra ikonos gombbal állítsa vissza az igazolást függőben állapotra.</li>
          <li>Bírálja el újra.</li>
        </Steps>
      </>
    ),
  },
  {
    id: "segitseg",
    title: "Segítség",
    content: (
      <>
        <Important>Ha hibaüzenetet lát, másolja ki a hibakódot, és küldje el nekünk. Ebből gyorsan kiderül, mi történt.</Important>
        <p>Technikai hibával vagy hozzáférési gonddal írjon a <a href="mailto:balla.botond.23f@szlgbp.hu">balla.botond.23f@szlgbp.hu</a> címre. Az útmutatót a böngésző nyomtatás funkciójával PDF-be is mentheti.</p>
      </>
    ),
  },
]

export default function OsztalyfonokiUtmutato() {
  return (
    <Guide
      path="/utmutato/osztalyfonoki"
      title="Osztályfőnöki útmutató"
      intro="Az igazolások elbírálása, a diákok áttekintése és a leggyakoribb kérdések."
      chapters={chapters}
    />
  )
}
