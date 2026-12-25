import { toast } from 'sonner';

export const SUPPORT_EMAIL = 'balla.botond.23f@szlgbp.hu';

export interface Problem {
  title: string;
  /** What the user can do about it */
  advice: string;
  /** Short code the user can pass on, e.g. HTTP-503 or SSO_UNAVAILABLE-1A2B3C4D */
  code: string;
  /** Technical detail; only goes into the copied text */
  detail?: string;
}

type APIErrorLike = { status?: number; detail?: string; message?: string } | undefined;

const statusOf = (error: unknown) => (error as APIErrorLike)?.status;

/** Turn a caught error into something a user can act on. */
export function describeProblem(title: string, error: unknown): Problem {
  const status = statusOf(error);
  const detail = (error as APIErrorLike)?.detail || (error as APIErrorLike)?.message;
  let advice = 'Próbáld újra. Ha ismét előfordul, küldd el nekünk a hibakódot.';
  if (!status) advice = 'Nem érjük el a szervert. Ellenőrizd az internetkapcsolatot, majd próbáld újra.';
  else if (status === 401) advice = 'Lejárt a munkameneted. Jelentkezz be újra.';
  else if (status === 403) advice = 'Ehhez nincs jogosultságod.';
  else if (status === 404) advice = 'Ez az elem már nem létezik. Frissítsd az oldalt.';
  else if (status < 500 && detail && !detail.startsWith('HTTP ')) advice = detail;
  return { title, advice, code: status ? `HTTP-${status}` : 'KAPCSOLAT', detail };
}

export function problemReport(problem: Problem): string {
  return [
    `Hiba: ${problem.title}`,
    `Hibakód: ${problem.code}`,
    `Időpont: ${new Date().toLocaleString('hu-HU')}`,
    `Oldal: ${window.location.pathname}${window.location.hash}`,
    problem.detail && `Részletek: ${problem.detail}`,
  ].filter(Boolean).join('\n');
}

export function supportMailto(problem: Problem): string {
  const subject = encodeURIComponent(`Igazoláskezelő hiba: ${problem.code}`);
  return `mailto:${SUPPORT_EMAIL}?subject=${subject}&body=${encodeURIComponent(problemReport(problem))}`;
}

export async function copyProblem(problem: Problem): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(problemReport(problem));
    return true;
  } catch {
    return false;
  }
}

/**
 * Report a failed action. Failures the user can't fix themselves (server or network) stay
 * on screen until closed, with a code to copy; the rest are ordinary error toasts.
 */
export function reportProblem(title: string, error: unknown): void {
  const problem = describeProblem(title, error);
  const status = statusOf(error);
  const serious = !status || status >= 500;
  toast.error(title, {
    id: `problem-${title}`,
    description: serious ? `${problem.advice} Hibakód: ${problem.code}` : problem.advice,
    duration: serious ? Infinity : 10000,
    action: serious
      ? {
          label: 'Hiba másolása',
          onClick: (event) => {
            // Keep the message open, so the code is still readable after copying
            event.preventDefault();
            const button = event.currentTarget;
            void copyProblem(problem).then((copied) => {
              button.textContent = copied ? 'Másolva' : 'Nem sikerült';
            });
          },
        }
      : undefined,
  });
}
