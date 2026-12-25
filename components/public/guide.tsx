import type { ReactNode } from "react"
import { PublicShell } from "./public-shell"
import { GuideToc } from "./guide-toc"

export type Chapter = { id: string; title: string; content: ReactNode }

/** Layout of the public guides: title band, table of contents, running text. */
export function Guide({ path, title, intro, chapters }: {
  path: string
  title: string
  intro: string
  chapters: Chapter[]
}) {
  const entries = chapters.map(({ id, title: chapterTitle }) => ({ id, title: chapterTitle }))

  return (
    <PublicShell current={path}>
      <div id="bevezetes" className="bg-board text-board-foreground print:bg-transparent print:text-black">
        <div className="mx-auto max-w-6xl px-4 pb-10 pt-8 sm:px-6 sm:pb-14 sm:pt-12">
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">{title}</h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-board-muted print:text-black">{intro}</p>
        </div>
      </div>
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-x-16 px-4 sm:px-6 lg:grid-cols-[14rem_minmax(0,42rem)]">
        <GuideToc entries={entries} />
        <article className="pb-16 pt-6 lg:pt-12">
          {chapters.map((chapter) => (
            <section key={chapter.id} id={chapter.id} aria-labelledby={`${chapter.id}-cim`} className="scroll-mt-20 pb-14 lg:scroll-mt-8">
              <h2 id={`${chapter.id}-cim`} className="text-2xl font-semibold tracking-tight sm:text-3xl">{chapter.title}</h2>
              <div className="mt-4 space-y-4 leading-relaxed [&_a]:font-medium [&_a]:underline [&_a]:underline-offset-4 [&_h3]:pt-4 [&_h3]:text-xl [&_h3]:font-semibold">
                {chapter.content}
              </div>
            </section>
          ))}
        </article>
      </div>
    </PublicShell>
  )
}

/** Name of a button or menu item, as it appears in the app. */
export function Ui({ children }: { children: ReactNode }) {
  return <strong className="whitespace-nowrap font-semibold">{children}</strong>
}

export function Steps({ children }: { children: ReactNode }) {
  return <ol className="list-decimal space-y-2 pl-6 marker:font-semibold marker:text-coral">{children}</ol>
}

export function Bullets({ children }: { children: ReactNode }) {
  return <ul className="list-disc space-y-1.5 pl-6 marker:text-muted-foreground">{children}</ul>
}

/** Term and explanation pairs, divided by rules. */
export function Terms({ items }: { items: Array<[term: ReactNode, text: ReactNode]> }) {
  return (
    <dl className="divide-y border-y">
      {items.map(([term, text], index) => (
        <div key={index} className="grid gap-x-6 gap-y-1 py-3 sm:grid-cols-[11rem_minmax(0,1fr)]">
          <dt className="font-semibold">{term}</dt>
          <dd>{text}</dd>
        </div>
      ))}
    </dl>
  )
}

/** For the one thing in a chapter that must not be missed. */
export function Important({ children }: { children: ReactNode }) {
  return <p className="rounded-lg bg-board px-5 py-4 text-board-foreground print:border print:bg-transparent print:text-black">{children}</p>
}
