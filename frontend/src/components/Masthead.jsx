import { useState } from 'react';
import { Link } from 'react-router-dom';

const SECTION_LINKS = [
  { label: 'Top Stories', href: '/#latest-stories' },
  { label: 'Skincare', href: '/#community' },
  { label: 'Celebrity', href: '/#digital-life' },
  { label: 'Beauty', href: '/#rights-resources' },
  { label: 'Style', href: '/#voices' },
  { label: 'Roundup', href: '/#editorial' },
];

export default function Masthead({
  brandTitle = 'Miskir',
  brandSubtitle = 'Informational. Digital Life. Community.',
  showAccountButton = true,
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  const today = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date());

  return (
    <header className="border-b border-[#E5DDD0] bg-[#FAF7F2]">
      <div className="border-b border-[#EAE2D6]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs text-[#6E675F]">
          <div className="flex items-center gap-2">
            <time dateTime={new Date().toISOString().slice(0, 10)}>{today}</time>
            <span aria-hidden="true">|</span>
            <span>Addis Ababa, Ethiopia • Informational Edition</span>
          </div>

          <div className="flex items-center gap-4">
            <Link to="/support" className="hover:text-[#73223A] hover:underline">
              Support Directory
            </Link>
            <Link to="/privacy" className="hover:text-[#73223A] hover:underline">
              Privacy
            </Link>
          </div>
        </div>
      </div>

      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
        <div className="flex items-center gap-3">
          <Link
            to="/account"
            aria-label={`${brandTitle} — go to account sign in`}
            className="inline-flex min-h-11 items-center gap-3 rounded px-1 focus:outline-2 focus:outline-offset-2 focus:outline-[#73223A]"
          >
            <img
              src="/images/logo-m.png"
              alt=""
              className="h-10 w-auto shrink-0 object-contain"
            />
            <span className="h-9 w-px bg-[#D8CFC0]" aria-hidden="true" />
            <span>
              <span className="block font-serif text-3xl font-bold leading-none tracking-tight text-[#1C1917] sm:text-4xl">
                {brandTitle}
              </span>
              <span className="mt-1 block font-serif text-xs italic text-[#6E675F]">
                {brandSubtitle}
              </span>
            </span>
          </Link>
        </div>

        <nav aria-label="Editorial sections" className="hidden items-center gap-5 text-sm lg:flex">
          {SECTION_LINKS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="text-[#3C3732] transition-colors hover:text-[#73223A]"
            >
              {item.label}
            </a>
          ))}
          {showAccountButton ? (
            <Link
              to="/account"
              className="inline-flex min-h-11 items-center rounded-md border border-[#73223A] px-3.5 py-2 text-xs font-semibold text-[#73223A] hover:bg-[#73223A] hover:text-white"
            >
              Account
            </Link>
          ) : null}
        </nav>

        <div className="flex items-center gap-2 lg:hidden">
          {showAccountButton ? (
            <Link
              to="/account"
              className="inline-flex min-h-11 items-center rounded-md border border-[#73223A] px-3 py-2 text-xs font-semibold text-[#73223A]"
            >
              Account
            </Link>
          ) : null}
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-label="Toggle sections menu"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border border-[#D8CFC0] bg-white text-[#1C1917]"
          >
            <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </div>

      {menuOpen ? (
        <nav
          aria-label="Mobile sections"
          className="border-t border-[#EAE2D6] bg-[#F4EFE6] px-4 py-3 lg:hidden"
        >
          <div className="grid grid-cols-2 gap-2 text-sm">
            {SECTION_LINKS.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="inline-flex min-h-11 items-center rounded px-2 text-[#3C3732] hover:bg-white"
              >
                {item.label}
              </a>
            ))}
          </div>
        </nav>
      ) : null}
    </header>
  );
}
