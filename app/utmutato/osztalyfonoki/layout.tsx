import type { Metadata } from "next";

const pageUrl = "https://igazolas.szlg.info/utmutato/osztalyfonoki";
const title = "Osztályfőnöki útmutató - Szent László Gimnázium";
const description =
  "Útmutató osztályfőnököknek: igazolások elbírálása, hiánypótlás kérése, tömeges műveletek, keresés, szűrés és a diákok áttekintése.";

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
