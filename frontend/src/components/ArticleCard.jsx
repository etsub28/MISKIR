import { Link } from 'react-router-dom';

export default function ArticleCard({
  id,
  section,
  title,
  summary,
  imageSrc,
  imageAlt = '',
  actionLabel,
  actionTo,
}) {
  return (
    <article
      id={id}
      className="flex flex-col justify-between overflow-hidden rounded-lg border border-[#E5DDD0] bg-white transition-colors hover:border-[#C9BBAE]"
    >
      <div>
        {imageSrc ? (
          <img
            src={imageSrc}
            alt={imageAlt}
            className="h-36 w-full border-b border-[#E5DDD0] object-cover"
          />
        ) : null}

        <div className="p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#73223A]">
              {section}
            </span>
            <span className="rounded-full bg-[#F3E6EA] px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-[#73223A]">
              Informational
            </span>
          </div>

          <h2 className="mt-2 font-serif text-lg font-bold leading-snug text-[#1C1917]">
            {title}
          </h2>

          <p className="mt-2 text-xs leading-relaxed text-[#6E675F]">{summary}</p>
        </div>
      </div>

      {actionLabel && actionTo ? (
        <div className="border-t border-[#F0EAE0] px-4 py-2.5">
          <Link
            to={actionTo}
            className="inline-flex min-h-11 items-center text-xs font-semibold text-[#73223A] hover:underline"
          >
            {actionLabel} →
          </Link>
        </div>
      ) : null}
    </article>
  );
}
