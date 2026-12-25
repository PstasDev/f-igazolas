# Útmutatók és rendszerbemutató

## Nyilvános oldalak

### Rendszerbemutató
- **URL:** `/bemutato`
- **Célcsoport:** Diákok, osztályfőnökök és érdeklődők
- **Tartalom:** A rendszer célja, főbb funkciói, az osztályon belüli bevezetés módja és továbbküldhető mintalevél

### Tanulói útmutató
- **URL:** `/utmutato/tanuloi`
- **Célcsoport:** Diákok
- **Tartalom:** Bejelentkezés, igazolás beküldése, dokumentumok, BKK/MÁV-adatok, FTV-szinkronizálás és státuszkövetés

### Osztályfőnöki útmutató
- **URL:** `/utmutato/osztalyfonoki`
- **Célcsoport:** Osztályfőnökök
- **Tartalom:** Igazolások elbírálása, tanulók kezelése, keresés és szűrés, valamint gyakori problémák

## Navigáció és megjelenés

- A bemutató és az útmutatók bejelentkezés nélkül is megnyithatók.
- A belépőoldalról közvetlenül elérhető a bemutató és mindkét útmutató.
- Az útmutatók fejezetnavigációt és az egymás közötti, illetve a bemutatóra mutató linkeket tartalmaznak.
- Reszponzív kialakításúak, és továbbra is nyomtathatók vagy PDF-ként menthetők.

## PDF készítése

1. Nyisd meg az útmutatót böngészőben.
2. Nyomd meg a Ctrl+P (Macen Cmd+P) billentyűt.
3. Válaszd a „Mentés PDF-ként” opciót.

## Frissítés

Az útmutatók szerkeszthető fájljai:
- Közös fejléc, fejezetek és elemek: `components/public/`
- Bemutató: `app/bemutato/page.tsx`
- Levélkomponens: `components/landing/TeacherRequestLetter.tsx`
- Tanulói: `app/utmutato/tanuloi/page.tsx`
- Osztályfőnöki: `app/utmutato/osztalyfonoki/page.tsx`
