import type { Metadata } from "next";

const pageUrl = "https://igazolas.szlg.info/utmutato/tanuloi";
const title = "Tanulói útmutató - Szent László Gimnázium";
const description =
  "Részletes útmutató diákoknak: igazolás beküldése, dokumentum és BKK/MÁV-adat csatolása, hiánypótlás, FTV-szinkronizáció és státuszkövetés.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: pageUrl },
  openGraph: {
    type: "article",
    url: pageUrl,
    title,
    description,
    siteName: "Szent László Gimnázium Igazoláskezelő",
    locale: "hu_HU",
    images: ["https://igazolas.szlg.info/icons/igazolas-512.png"],
  },
};

export default function GuideLayout({ children }: { children: React.ReactNode }) {
  return children;
}
