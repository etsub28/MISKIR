import { Link } from 'react-router-dom';
import Masthead from '../components/Masthead.jsx';
import ArticleCard from '../components/ArticleCard.jsx';

const SECTIONS = [
  {
    section: 'Latest Stories',
    title: 'Understanding Online Harassment Patterns',
    summary:
      'Educational notes on common forms of online abuse—including impersonation, doxxing, and coordinated harassment—and why keeping dated personal records can help.',
  },
  {
    section: 'Community',
    title: 'Community Care and Survivor-Centered Support',
    summary:
      'General guidance on leaning on trusted community members, pacing your decisions without pressure, and reviewing local support listings at your own speed.',
    actionLabel: 'Browse support directory',
    actionTo: '/support',
  },
  {
    section: 'Digital Life',
    title: 'Everyday Account Hygiene and Local Copies',
    summary:
      'Practical tips for securing messaging apps, enabling two-factor authentication, and keeping original screenshots on your own device.',
  },
  {
    section: 'Rights & Resources',
    title: 'Knowing Your Options Before Sharing',
    summary:
      'Informational overview of preparing documentation, removing sensitive personal details before sharing, and checking whether a directory contact is verified.',
    actionLabel: 'View support resources',
    actionTo: '/support',
  },
  {
    section: 'Voices',
    title: 'Documentation at Your Own Pace',
    summary:
      'Educational reflections emphasizing that recording an incident is for your own clarity first—nothing is shared unless you explicitly review and confirm it.',
  },
  {
    section: 'Editorial',
    title: 'How This Portal Handles Your Data',
    summary:
      'We collect only a username or email and password, keep evidence image files inside your browser, and avoid analytics or tracking scripts.',
    actionLabel: 'Read privacy note',
    actionTo: '/privacy',
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <Masthead />

      <main className="mx-auto max-w-5xl px-4 py-6">
        <div
          role="note"
          className="mb-6 border border-stone-300 bg-stone-100 px-4 py-3 font-sans text-xs text-stone-700"
        >
          <strong className="uppercase tracking-wide text-stone-900">Informational Notice:</strong>{' '}
          All sections below provide general educational information only and are not news reporting or legal advice.
        </div>

        <section aria-label="Informational sections" className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {SECTIONS.map((item) => (
            <ArticleCard
              key={item.section}
              section={item.section}
              title={item.title}
              summary={item.summary}
              actionLabel={item.actionLabel}
              actionTo={item.actionTo}
            />
          ))}
        </section>
      </main>

      <footer className="mx-auto mt-8 max-w-5xl border-t border-stone-300 px-4 py-6 font-sans text-xs text-stone-600">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span>Miskir — Informational Portal</span>
          <div className="flex flex-wrap gap-4">
            <Link to="/support" className="inline-flex min-h-11 items-center underline">
              Support Directory
            </Link>
            <Link to="/privacy" className="inline-flex min-h-11 items-center underline">
              Privacy Note
            </Link>
            <Link to="/account" className="inline-flex min-h-11 items-center underline">
              Account
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
