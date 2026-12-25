import Link from "next/link";
import { cycles } from "@/data/cycles";
import { cycleRoutePath } from "@/lib/cycleRoutes";

/**
 * The claim pages, linked by the question each one answers (2026-12-24). The pages Google already
 * shows (/cycles, /about, the other cycle pages) linked to them by theory name only.
 * `except` drops the page the reader is on. public/about.md mirrors the list on /about.
 */
export default function ClaimLinks({ except, className = "" }: { except?: string; className?: string }) {
  const claims = cycles.filter((c) => c.question && c.id !== except);
  return (
    <section aria-labelledby="claim-links-heading" className={className}>
      <h2 id="claim-links-heading" className="font-display text-[24px] tracking-tight text-ink mb-2">
        Go straight to a question
      </h2>
      <ul className="text-[16px] leading-[1.5]">
        {claims.map((c) => (
          <li key={c.id}>
            <Link
              href={cycleRoutePath(c)}
              className="inline-flex items-center min-h-11 text-ink underline decoration-ink/30 underline-offset-[3px] hover:decoration-ink transition-colors"
            >
              {c.question}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
