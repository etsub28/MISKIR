import { useState } from 'react';
import { api } from '../api/client.js';

const STATUS_LABELS = {
  prepared: 'Prepared',
  contact_opened: 'Contact channel opened',
  sent: 'Sent by you',
  officially_received: 'Officially received',
};

export default function ConsentReview({
  report,
  incident,
  selectedEvidence = [],
  referrals = [],
  onShared,
}) {
  const [recipientId, setRecipientId] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const selectedReferral = referrals.find((r) => r.id === recipientId) || null;

  async function handleConfirmShare(e) {
    e.preventDefault();
    if (!report?.id || !recipientId || !confirmed) return;

    setSubmitting(true);
    setStatusMsg('');
    setErrorMsg('');

    try {
      const res = await api.post(`/api/reports/${report.id}/share`, {
        referral_id: recipientId,
        confirmed: true,
        notes: notes.trim(),
      });

      const ref = res.referral || selectedReferral;
      if (ref?.contact_method === 'tel' && ref.contact_value) {
        window.location.href = `tel:${ref.contact_value.replace(/[^+\d]/g, '')}`;
      } else if ((ref?.contact_method === 'email' || ref?.is_demo) && ref?.contact_value) {
        const subject = encodeURIComponent(report.title || 'Miskir Documentation Summary');
        const body = encodeURIComponent(
          `Report: ${report.title}\nSummary: ${report.summary || ''}\nIncluded evidence items: ${selectedEvidence.length}`
        );
        window.location.href = `mailto:${ref.contact_value}?subject=${subject}&body=${body}`;
      }

      setStatusMsg('Contact channel opened');
      setConfirmed(false);
      if (onShared) onShared(res.share, ref);
    } catch (err) {
      setErrorMsg(err.message || 'Could not record handoff confirmation');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      aria-label="Consent and review before sharing"
      className="space-y-4 border-2 border-stone-900 bg-white p-5 font-sans"
    >
      <div>
        <h3 className="font-serif text-xl font-bold text-stone-900">
          Review &amp; Explicit Confirmation Before Sharing
        </h3>
        <p className="mt-1 text-xs text-stone-600">
          Nothing is ever sent automatically. Review the exact contents below, pick a recipient, and
          check the confirmation box before opening a contact channel.
        </p>
      </div>

      <form onSubmit={handleConfirmShare} className="space-y-4">
        <div>
          <label htmlFor="consent-recipient" className="block text-sm font-medium text-stone-800">
            1. Choose recipient
          </label>
          <select
            id="consent-recipient"
            value={recipientId}
            onChange={(e) => {
              setRecipientId(e.target.value);
              setConfirmed(false);
              setStatusMsg('');
            }}
            className="mt-1 min-h-11 w-full border border-stone-400 bg-white px-3 py-2 text-sm text-stone-900"
          >
            <option value="">Select a recipient...</option>
            {referrals.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name} {r.is_demo ? '(Demo/Mock recipient)' : r.verified_at ? '(Verified)' : '(Placeholder - unverified)'}
              </option>
            ))}
          </select>
        </div>

        <div className="border border-stone-300 bg-stone-50 p-4 text-xs space-y-2">
          <p className="font-semibold uppercase tracking-wide text-stone-800">
            2. Exact contents prepared for your handoff
          </p>
          <p>
            <strong>Report Title:</strong> {report?.title}
          </p>
          <p>
            <strong>Incident:</strong> {incident?.title || 'Untitled draft'} (
            {incident?.incident_type || 'other'})
          </p>
          {report?.summary ? (
            <p>
              <strong>Summary:</strong> {report.summary}
            </p>
          ) : null}
          <p>
            <strong>Evidence metadata included ({selectedEvidence.length}):</strong>
          </p>
          {selectedEvidence.length === 0 ? (
            <p className="text-stone-600">None selected.</p>
          ) : (
            <ul className="list-disc pl-5 space-y-1">
              {selectedEvidence.map((ev) => (
                <li key={ev.id} className="break-all">
                  {ev.file_name} — File integrity fingerprint:{' '}
                  <code className="font-mono text-[11px]">
                    {ev.sha256_redacted || ev.sha256_original}
                  </code>
                </li>
              ))}
            </ul>
          )}
          <p className="text-[11px] text-stone-600">
            Local image files remain in your browser. If you attach an image manually in your email or
            messaging app, attach only your exported redacted copy.
          </p>
        </div>

        {selectedReferral ? (
          <div className="border border-stone-200 bg-stone-50 p-3 text-xs text-stone-700">
            <strong>Selected channel:</strong> {selectedReferral.name} —{' '}
            {selectedReferral.contact_value}
          </div>
        ) : null}

        <div>
          <label htmlFor="consent-notes" className="block text-sm font-medium text-stone-800">
            Handoff note (optional, saved in your log only)
          </label>
          <input
            id="consent-notes"
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g., Emailed redacted PDF copy"
            className="mt-1 min-h-11 w-full border border-stone-400 px-3 py-2 text-sm"
          />
        </div>

        <label className="flex min-h-11 cursor-pointer items-start gap-3 border border-stone-300 bg-stone-50 p-3 text-sm text-stone-900">
          <input
            type="checkbox"
            checked={confirmed}
            onChange={(e) => setConfirmed(e.target.checked)}
            className="mt-1 h-5 w-5 shrink-0 accent-stone-900"
          />
          <span>
            I have reviewed the exact contents above and explicitly confirm that I want to open the
            contact channel for the selected recipient.
          </span>
        </label>

        {statusMsg ? (
          <p
            role="status"
            className="border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-900"
          >
            {statusMsg} ({STATUS_LABELS.contact_opened})
          </p>
        ) : null}

        {errorMsg ? (
          <p role="alert" className="border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800">
            {errorMsg}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={!confirmed || !recipientId || submitting}
          className="min-h-11 w-full bg-stone-900 px-5 py-2 text-sm font-medium text-white hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          {submitting ? 'Recording...' : 'Confirm & Open Contact Channel'}
        </button>
      </form>
    </section>
  );
}
