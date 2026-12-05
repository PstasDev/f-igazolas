"use client";

import { useState } from "react";
import { Check, Copy, Mail } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

const SUBJECT = "Az Igazoláskezelő bevezetésének megfontolása";

const INITIAL_LETTER = `Szép napot!

Hallottam az Igazoláskezelőről —  egy barátomtól, akinek az osztályában már használják —, és szeretném megkérdezni, megfontolná-e, hogy utánanézzen, bevezethető-e a mi osztályunkban is.

A rendszerben a diákok digitálisan beküldhetik és nyomon követhetik a tanórai mulasztások igazolásait, az osztályfőnökök pedig egy helyen áttekinthetik és elbírálhatják a hozzájuk tartozó osztály igazolásait. Dokumentumokat is lehet csatolni, a BKK/MÁV hivatalos közlekedési adatai  pedig szintén segíthetik az ügyintézést.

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
      toast.success("A mintalevél a vágólapra került.");
      window.setTimeout(() => setIsCopied(false), 1800);
    } catch {
      toast.error("Nem sikerült másolni. Jelöld ki és másold ki a szöveget kézzel.");
    }
  };

  const mailtoHref = `mailto:?subject=${encodeURIComponent(SUBJECT)}&body=${encodeURIComponent(letter)}`;

  return (
    <div className="rounded-2xl border bg-card p-5 shadow-sm sm:p-7">
      <div className="mb-5 flex items-start gap-3">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Mail className="size-5" aria-hidden="true" />
        </div>
        <div>
          <h3 className="text-xl font-semibold">Küldhető mintalevél</h3>
        </div>
      </div>

      <label htmlFor="teacher-request-letter" className="sr-only">
        Szerkeszthető levélminta
      </label>
      <Textarea
        id="teacher-request-letter"
        value={letter}
        onChange={(event) => setLetter(event.target.value)}
        rows={17}
        className="min-h-80 resize-y bg-background text-sm leading-relaxed"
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

      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
        Az e-mail gomb a készülékeden beállított levelezőprogramot nyitja meg a kitöltött tárggyal és szöveggel. A címzettet neked kell megadnod, az üzenet nem küldődik el automatikusan.
      </p>
    </div>
  );
}
