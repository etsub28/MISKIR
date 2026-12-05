import { Link } from 'react-router-dom';
import Masthead from '../components/Masthead.jsx';
import ArticleCard from '../components/ArticleCard.jsx';

const TOP_NOTES = [
  {
    id: 'latest-stories',
    section: 'Latest Stories',
    title: 'Understanding Online Harassment Patterns',
    summary:
      'Educational overview of impersonation, doxxing, and targeted abuse, and why keeping dated personal notes helps clarify timelines.',
    imageSrc: '/images/top-1.jpg',
  },
  {
    id: 'digital-life',
    section: 'Digital Life',
    title: 'Account Privacy & Local Screenshot Copies',
    summary:
      'Practical steps for enabling two-factor authentication, reviewing permissions, and organizing original files on your own device.',
    imageSrc: '/images/top-2.jpg',
  },
  {
    id: 'voices',
    section: 'Voices',
    title: 'Documenting at Your Own Pace',
    summary:
      'Reflections on recording only what feels comfortable right now—knowing nothing is shared unless you review and confirm it.',
    imageSrc: '/images/top-3.jpg',
  },
];

const FEATURED_SECTIONS = [
  {
    id: 'community',
    section: 'Community',
    title: 'Community Care and Survivor-Centered Support',
    summary:
      'General guidance on leaning on trusted community spaces and reviewing local support listings without pressure.',
    imageSrc: '/images/card-1.jpg',
    actionLabel: 'Browse support directory',
    actionTo: '/support',
  },
  {
    id: 'digital-life-card',
    section: 'Digital Life',
    title: 'Everyday Security & Redacting Sensitive Details',
    summary:
      'Why removing personal phone numbers, addresses, and faces with solid black boxes matters before sharing copies.',
    imageSrc: '/images/card-2.jpg',
    actionLabel: 'Read privacy details',
    actionTo: '/privacy',
  },
  {
    id: 'rights-resources',
    section: 'Rights & Resources',
    title: 'Knowing Your Options Before Sharing',
    summary:
      'Informational overview of preparing documentation and checking whether a directory contact has been verified.',
    imageSrc: '/images/card-3.jpg',
    actionLabel: 'View support resources',
    actionTo: '/support',
  },
  {
    id: 'editorial',
    section: 'Editorial',
    title: 'How This Portal Handles Your Data',
    summary:
      'Accounts collect only a username or email and password; evidence images remain inside your browser.',
    imageSrc: '/images/card-4.jpg',
    actionLabel: 'Read privacy note',
    actionTo: '/privacy',
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1C1917]">
      <Masthead
        brandTitle="Mikir"
        brandSubtitle="Informational. Digital Life. Community."
      />

      <main className="mx-auto max-w-6xl px-4 py-6">
        <div
          role="note"
          className="mb-6 rounded-md border border-[#E5DDD0] bg-[#F4EFE6] px-4 py-2.5 text-xs text-[#5C554E]"
        >
          <strong className="uppercase tracking-wider text-[#73223A]">Informational Notice:</strong>{' '}
          All sections below provide general educational information only and are not news reporting
          or legal advice.
        </div>

        {/* Hero + Top Stories column */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="overflow-hidden rounded-lg border border-[#E5DDD0] bg-[#EAE2E0] lg:col-span-2">
            <div className="grid grid-cols-1 items-stretch md:grid-cols-5">
              <div className="flex flex-col justify-center space-y-4 p-6 sm:p-8 md:col-span-3">
                <span className="inline-block w-fit rounded-full bg-white/85 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#73223A]">
                  Informational Feature
                </span>
                <h1 className="font-serif text-3xl font-bold leading-tight text-[#1C1917] sm:text-4xl">
                  Personal Documentation &amp; Digital Safety Guide
                </h1>
                <p className="text-sm leading-relaxed text-[#5C554E]">
                  Calm, practical educational notes on preserving records of online abuse in
                  Ethiopia, redacting personal details locally, and reviewing support options on
                  your own terms.
                </p>
                <div className="pt-1">
                  <Link
                    to="/privacy"
                    className="inline-flex min-h-11 items-center rounded-md bg-[#73223A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#5B192D]"
                  >
                    Read More →
                  </Link>
                </div>
              </div>

              <div className="relative min-h-[220px] md:col-span-2">
                <img
                  src="/images/hero.jpg"
                  alt="Editorial feature portrait"
                  className="h-full w-full object-cover object-top"
                />
              </div>
            </div>
          </div>

          <aside aria-label="Top informational notes" className="rounded-lg border border-[#E5DDD0] bg-white p-5">
            <div className="border-b border-[#EAE2D6] pb-2">
              <h2 className="inline-block border-b-2 border-[#73223A] pb-2 font-serif text-xl font-bold text-[#1C1917]">
                Top Stories
              </h2>
            </div>

            <div className="mt-4 divide-y divide-[#EFEAE2]">
              {TOP_NOTES.map((note) => (
                <article key={note.id} id={note.id} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-start gap-3">
                    <img
                      src={note.imageSrc}
                      alt=""
                      className="h-14 w-14 shrink-0 rounded-md border border-[#E5DDD0] object-cover"
                    />
                    <div>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-[#73223A]">
                        {note.section} • Informational
                      </span>
                      <h3 className="mt-0.5 font-serif text-sm font-bold leading-snug text-[#1C1917]">
                        {note.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#6E675F]">{note.summary}</p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </aside>
        </section>

        {/* Bottom 4 cards + rose callout card */}
        <section
          aria-label="Informational sections"
          className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5"
        >
          {FEATURED_SECTIONS.map((item) => (
            <ArticleCard
              key={item.id}
              id={item.id}
              section={item.section}
              title={item.title}
              summary={item.summary}
              imageSrc={item.imageSrc}
              imageAlt={`${item.section} informational illustration`}
              actionLabel={item.actionLabel}
              actionTo={item.actionTo}
            />
          ))}

          <aside className="relative flex flex-col justify-between overflow-hidden rounded-lg border border-[#E4C8D1] bg-[#F3E6EA] p-5">
            <div>
              <svg
                viewBox="0 0 80 80"
                className="pointer-events-none absolute -right-2 -top-2 h-20 w-20 text-[#9B4D64] opacity-30"
                aria-hidden="true"
              >
                <path
                  d="M15 65C28 40 44 26 68 15c-6 24-22 42-53 50z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                />
              </svg>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#73223A]">
                Informational
              </span>
              <h2 className="mt-1 font-serif text-xl font-bold leading-snug text-[#1C1917]">
                Private Documentation Space
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[#5C554E]">
                Create an account with only a username or email and password—no real name, phone,
                or location required.
              </p>
            </div>

            <div className="mt-4 space-y-2">
              <Link
                to="/account"
                className="inline-flex min-h-11 w-full items-center justify-center rounded-md bg-[#73223A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5B192D]"
              >
                Sign In or Create Account
              </Link>
              <Link
                to="/support"
                className="inline-flex min-h-11 w-full items-center justify-center rounded-md border border-[#C89AA8] bg-white/80 px-4 py-2 text-xs font-semibold text-[#73223A] hover:bg-white"
              >
                Support Directory
              </Link>
            </div>
          </aside>
        </section>
      </main>

      <footer className="mx-auto mt-10 max-w-6xl border-t border-[#E5DDD0] px-4 py-6 text-xs text-[#6E675F]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span>Mikir — Informational Portal</span>
          <div className="flex flex-wrap gap-5">
            <Link to="/support" className="inline-flex min-h-11 items-center hover:text-[#73223A] hover:underline">
              Support Directory
            </Link>
            <Link to="/privacy" className="inline-flex min-h-11 items-center hover:text-[#73223A] hover:underline">
              Privacy Note
            </Link>
            <Link to="/account" className="inline-flex min-h-11 items-center hover:text-[#73223A] hover:underline">
              Account
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
