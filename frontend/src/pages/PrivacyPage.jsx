import { Link } from 'react-router-dom';
import Masthead from '../components/Masthead.jsx';

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <Masthead />

      <main className="mx-auto max-w-3xl px-4 py-8 font-sans">
        <article className="space-y-6 border border-stone-300 bg-white p-6">
          <header className="border-b border-stone-200 pb-4">
            <h2 className="font-serif text-2xl font-bold text-stone-900">
              Privacy &amp; How Miskir Works
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              Plain-language description of what this portal stores, what stays in your browser,
              and what risks remain.
            </p>
          </header>

          <section className="space-y-2">
            <h3 className="font-serif text-lg font-bold text-stone-900">
              1. What is stored on the server
            </h3>
            <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-stone-700">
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
            <h3 className="font-serif text-lg font-bold text-stone-900">
              2. What stays on your device
            </h3>
            <p className="text-sm leading-relaxed text-stone-700">
              Your original image and screenshot files stay inside your browser and are never
              uploaded to the server. Black-box redactions and SHA-256 fingerprints are computed
              locally in browser memory, and temporary preview URLs are revoked when you switch
              files or leave the page.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="font-serif text-lg font-bold text-stone-900">
              3. Who can access your records
            </h3>
            <p className="text-sm leading-relaxed text-stone-700">
              Inside the application, every incident, evidence metadata item, report, and share log
              is restricted to the account that created it. No analytics or third-party tracking
              scripts are loaded. Note that text fields and metadata saved to the server database
              are readable by whoever operates or administers the hosting server and database.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="font-serif text-lg font-bold text-stone-900">
              4. Retention and deletion
            </h3>
            <p className="text-sm leading-relaxed text-stone-700">
              Saved records remain until you delete them. You can delete individual incidents or
              evidence metadata items anytime, or permanently delete your entire account from{' '}
              <Link to="/settings" className="underline">
                Settings
              </Link>{' '}
              (or{' '}
              <Link to="/account" className="underline">
                Account
              </Link>
              ), which cascades to remove your incidents, evidence metadata, reports, share logs,
              and active session from the database.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="font-serif text-lg font-bold text-stone-900">
              5. Device traces &amp; private browsing
            </h3>
            <p className="text-sm leading-relaxed text-stone-700">
              API responses include <code>Cache-Control: no-store</code>, and the app does not store
              incident details in browser <code>localStorage</code>. However, any redacted PNG or PDF
              you download is saved to your device&apos;s storage, and opening a <code>tel:</code> or{' '}
              <code>mailto:</code> link uses your phone or email app, which keeps its own history.
            </p>
            <p className="border border-stone-300 bg-stone-50 p-3 text-xs leading-relaxed text-stone-700">
              <strong>About private browsing:</strong> Using a private or incognito browser window
              can reduce local browser history and cookies left on your device after you close all
              private windows, but it does not make you invisible. Your internet provider, local
              network, shared device owner, or installed software may still observe activity or
              downloaded files.
            </p>
          </section>

          <div className="flex flex-wrap gap-4 border-t border-stone-200 pt-4 text-sm">
            <Link to="/" className="inline-flex min-h-11 items-center underline">
              Back to Home
            </Link>
            <Link to="/account" className="inline-flex min-h-11 items-center underline">
              Account
            </Link>
          </div>
        </article>
      </main>
    </div>
  );
}
