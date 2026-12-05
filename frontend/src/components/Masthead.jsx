import { Link } from 'react-router-dom';

export default function Masthead() {
  const today = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date());

  return (
    <header className="border-b-4 border-double border-stone-900 bg-stone-50 pb-4 pt-5">
      <div className="mx-auto max-w-5xl px-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-300 pb-2 font-sans text-xs uppercase tracking-wider text-stone-600">
          <span>Informational Edition</span>
          <time dateTime={new Date().toISOString().slice(0, 10)}>{today}</time>
        </div>

        <div className="py-4 text-center">
          <h1 className="font-serif text-4xl font-bold tracking-tight text-stone-900 sm:text-5xl">
            <Link
              to="/account"
              className="inline-flex min-h-11 items-center rounded px-2 hover:underline focus:outline-2 focus:outline-offset-2 focus:outline-stone-900"
              aria-label="Miskir — go to account sign in"
            >
              Miskir
            </Link>
          </h1>
          <p className="mt-1 font-sans text-xs text-stone-600">
            Informational Digital Safety &amp; Documentation Resource
          </p>
        </div>

        <nav
          aria-label="Primary navigation"
          className="flex flex-wrap items-center justify-center gap-2 border-t border-stone-300 pt-2 font-sans text-sm"
        >
          <Link
            to="/"
            className="inline-flex min-h-11 items-center rounded px-3 py-2 text-stone-800 hover:bg-stone-200"
          >
            Home
          </Link>
          <Link
            to="/support"
            className="inline-flex min-h-11 items-center rounded px-3 py-2 text-stone-800 hover:bg-stone-200"
          >
            Rights &amp; Support
          </Link>
          <Link
            to="/privacy"
            className="inline-flex min-h-11 items-center rounded px-3 py-2 text-stone-800 hover:bg-stone-200"
          >
            Privacy
          </Link>
          <Link
            to="/account"
            className="inline-flex min-h-11 items-center rounded border border-stone-800 px-3 py-2 font-medium text-stone-900 hover:bg-stone-900 hover:text-stone-50"
          >
            Account
          </Link>
        </nav>
      </div>
    </header>
  );
}
