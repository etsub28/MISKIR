import { Link } from 'react-router-dom';
import Masthead from '../components/Masthead.jsx';

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1C1917]">
      <Masthead />

      <main className="mx-auto max-w-3xl px-4 py-8">
        <article className="space-y-6 rounded-lg border border-[#E5DDD0] bg-white p-6 sm:p-8">
          <header className="border-b border-[#EFEAE2] pb-4">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[#73223A]">
              Informational Disclosure
            </p>
            <h1 className="mt-1 font-serif text-3xl font-bold text-[#1C1917]">
              Privacy &amp; How Miskir Works
            </h1>
            <p className="mt-1 text-sm text-[#6E675F]">
              Plain-language description of what this portal stores, what stays in your browser,
              and what risks remain.
            </p>
          </header>

          <section className="space-y-2">
            <h2 className="font-serif text-xl font-bold text-[#1C1917]">
              1. What is stored on the server
            </h2>
            <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-[#5C554E]">
              <li>
                <strong>Account:</strong> Only your chosen username or email (lowercased) and an
                Argon2id password hash. We never ask for your real name, phone number, or location.
              </li>
              <li>
                <strong>Session cookie:</strong> An <code>HttpOnly</code>, <code>SameSite=Lax</code>{' '}
                session cookie stored in PostgreSQL (valid up to 12 hours) to keep you signed in.
              </li>
              <li>
                <strong>Incident drafts &amp; reports:</strong> Any incident fields, summaries,
                evidence metadata (file name, type, byte size, SHA-256 file integrity fingerprints,
                redaction count, notes), and handoff status logs you choose to save.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-xl font-bold text-[#1C1917]">
              2. What stays on your device
            </h2>
            <p className="text-sm leading-relaxed text-[#5C554E]">
              Your original image and screenshot files stay inside your browser and are never
              uploaded to the server. Black-box redactions and SHA-256 fingerprints are computed
              locally in browser memory, and temporary preview URLs are revoked when you switch
              files or leave the page.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-xl font-bold text-[#1C1917]">
              3. Who can access your records
            </h2>
            <p className="text-sm leading-relaxed text-[#5C554E]">
              Inside the application, every incident, evidence metadata item, report, and share log
              is restricted to the account that created it. No analytics or third-party tracking
              scripts are loaded. Note that text fields and metadata saved to the server database
              are readable by whoever operates or administers the hosting server and database.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-xl font-bold text-[#1C1917]">
              4. Retention and deletion
            </h2>
            <p className="text-sm leading-relaxed text-[#5C554E]">
              Saved records remain until you delete them. You can delete individual incidents or
              evidence metadata items anytime, or permanently delete your entire account from{' '}
              <Link to="/settings" className="font-semibold text-[#73223A] underline">
                Account &amp; Privacy Settings
              </Link>{' '}
              (or{' '}
              <Link to="/account" className="font-semibold text-[#73223A] underline">
                Account
              </Link>
              ), which cascades to remove your incidents, evidence metadata, reports, share logs,
              and active session from the database.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-xl font-bold text-[#1C1917]">
              5. Device traces &amp; private browsing
            </h2>
            <p className="text-sm leading-relaxed text-[#5C554E]">
              API responses include <code>Cache-Control: no-store</code>, and the app does not store
              incident details in browser <code>localStorage</code>. However, any redacted PNG or PDF
              you download is saved to your device&apos;s storage, and opening a <code>tel:</code> or{' '}
              <code>mailto:</code> link uses your phone or email app, which keeps its own history.
            </p>
            <p className="rounded-md border border-[#E5DDD0] bg-[#FAF7F2] p-3 text-xs leading-relaxed text-[#5C554E]">
              <strong>About private browsing:</strong> Using a private or incognito browser window
              can reduce local browser history and cookies left on your device after you close all
              private windows, but it does not make you invisible. Your internet provider, local
              network, shared device owner, or installed software may still observe activity or
              downloaded files.
            </p>
          </section>

          <div className="flex flex-wrap gap-4 border-t border-[#EFEAE2] pt-4 text-sm">
            <Link to="/" className="inline-flex min-h-11 items-center font-semibold text-[#73223A] underline">
              Back to Home
            </Link>
            <Link to="/account" className="inline-flex min-h-11 items-center font-semibold text-[#73223A] underline">
              Account
            </Link>
          </div>
        </article>
      </main>
    </div>
  );
}
