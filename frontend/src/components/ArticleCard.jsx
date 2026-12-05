import { Link } from 'react-router-dom';

export default function ArticleCard({ section, title, summary, actionLabel, actionTo }) {
  return (
    <article className="flex flex-col justify-between border border-stone-300 bg-white p-5">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-2">
          <span className="font-sans text-xs font-semibold uppercase tracking-wider text-stone-700">
            {section}
          </span>
          <span className="rounded bg-stone-100 px-2 py-0.5 font-sans text-[11px] font-medium uppercase tracking-wide text-stone-700">
            Informational
          </span>
        </div>

        <h2 className="mt-3 font-serif text-xl font-bold leading-snug text-stone-900">
          {title}
        </h2>

        <p className="mt-2 font-sans text-sm leading-relaxed text-stone-700">
          {summary}
        </p>
      </div>

      {actionLabel && actionTo ? (
        <div className="mt-4 pt-2">
          <Link
            to={actionTo}
            className="inline-flex min-h-11 items-center text-sm font-medium text-stone-900 underline underline-offset-4 hover:text-stone-600"
          >
            {actionLabel}
          </Link>
        </div>
      ) : null}
    </article>
  );
}
