"use client";

import { useState } from "react";
import { Check, Copy, Mail } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

const SUBJECT = "Az Igazoláskezelő bevezetésének megfontolása";

const INITIAL_LETTER = `Szép napot!

Egy barátomtól, akinek az osztályában már használják, hallottam az Igazoláskezelőről, és szeretném megkérdezni, megfontolná-e, hogy utánanézzen, bevezethető-e a mi osztályunkban is.

A rendszerben a diákok digitálisan beküldhetik és nyomon követhetik a tanórai mulasztások igazolásait, az osztályfőnökök pedig egy helyen áttekinthetik és elbírálhatják a hozzájuk tartozó osztály igazolásait. Dokumentumokat is lehet csatolni, a BKK/MÁV hivatalos közlekedési adatai pedig szintén segíthetik az ügyintézést.

Részletes bemutató: https://igazolas.szlg.info/bemutato
Osztályfőnöki útmutató: https://igazolas.szlg.info/utmutato/osztalyfonoki

Ha érdekesnek találja, a bevezetés lehetőségeiről az Igazoláskezelő rendszergazdája tud tájékoztatást adni: balla.botond.23f@szlgbp.hu.

Előre is köszönöm szépen!`;

export function TeacherRequestLetter() {
  const [letter, setLetter] = useState(INITIAL_LETTER);
  const [isCopied, setIsCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(letter);
      setIsCopied(true);
      window.setTimeout(() => setIsCopied(false), 1800);
    } catch {
      toast.error("Nem sikerült másolni. Jelöld ki és másold ki a szöveget kézzel.");
    }
  };

  const mailtoHref = `mailto:?subject=${encodeURIComponent(SUBJECT)}&body=${encodeURIComponent(letter)}`;

  return (
    <div>
      <label htmlFor="teacher-request-letter" className="mb-2 block text-sm font-medium">
        Mintalevél, szabadon átírható
      </label>
      <Textarea
        id="teacher-request-letter"
        value={letter}
        onChange={(event) => setLetter(event.target.value)}
        rows={17}
        className="min-h-80 resize-y rounded-lg bg-background p-5 text-base leading-relaxed shadow-sm md:text-base"
      />

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button type="button" onClick={handleCopy} className="sm:flex-1">
          {isCopied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
          {isCopied ? "Kimásolva" : "Levél másolása"}
        </Button>
        <Button asChild variant="outline" className="sm:flex-1">
          <a href={mailtoHref}>
            <Mail aria-hidden="true" />
            E-mail megnyitása
          </a>
        </Button>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        A levelezőprogramod nyílik meg a kész szöveggel. A címzettet te adod meg, magától semmi nem megy el.
      </p>
    </div>
  );
}
