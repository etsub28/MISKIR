import { useState } from 'react';
import EmergencyBanner from './EmergencyBanner.jsx';

export const INCIDENT_CATEGORIES = [
  { value: 'harassment', label: 'Harassment or targeted abuse' },
  { value: 'non_consensual_imagery', label: 'Non-consensual intimate images or threats' },
  { value: 'impersonation', label: 'Impersonation or fake accounts' },
  { value: 'doxxing', label: 'Doxxing or sharing private information' },
  { value: 'threats', label: 'Threats of violence, blackmail, or extortion' },
  { value: 'stalking', label: 'Online stalking or persistent unwanted contact' },
  { value: 'other', label: 'Other online abuse' },
];

function toDatetimeLocalValue(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function IncidentForm({ initialValues = {}, onSave, onBack, saving = false }) {
  const [title, setTitle] = useState(initialValues.title || '');
  const [incidentType, setIncidentType] = useState(initialValues.incident_type || '');
  const [description, setDescription] = useState(initialValues.description || '');
  const [occurredAt, setOccurredAt] = useState(
    toDatetimeLocalValue(initialValues.occurred_at)
  );
  const [platform, setPlatform] = useState(initialValues.platform || '');
  const [perpetratorHandle, setPerpetratorHandle] = useState(
    initialValues.perpetrator_handle || ''
  );
  const [inDanger, setInDanger] = useState(false);
  const [screenshot, setScreenshot] = useState(null);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setStatusMsg('');
    setErrorMsg('');

    let isoOccurredAt = null;
    if (occurredAt) {
      const parsed = new Date(occurredAt);
      if (!Number.isNaN(parsed.getTime())) {
        isoOccurredAt = parsed.toISOString();
      }
    }

    const payload = {
      title: title.trim() || undefined,
      incident_type: incidentType || 'other',
      description: description.trim(),
      occurred_at: isoOccurredAt,
      platform: platform.trim(),
      perpetrator_handle: perpetratorHandle.trim(),
    };

    try {
      await onSave(payload, screenshot);
      setStatusMsg('Draft saved');
    } catch (err) {
      setErrorMsg(err.message || 'Could not save draft');
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-11 items-center rounded-md border border-[#D8CFC0] bg-white px-4 py-2 text-sm font-medium text-[#1C1917] hover:bg-[#F4EFE6]"
        >
          Back
        </button>

        <button
          type="button"
          onClick={() => setInDanger((prev) => !prev)}
          aria-expanded={inDanger}
          className="inline-flex min-h-11 items-center rounded-md border border-[#C89AA8] bg-[#F3E6EA] px-4 py-2 text-sm font-semibold text-[#73223A] hover:bg-[#EAD4DB]"
        >
          I&apos;m in immediate danger
        </button>
      </div>

      {inDanger ? <EmergencyBanner onDismiss={() => setInDanger(false)} /> : null}

      <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border border-[#E5DDD0] bg-white p-6">
        <p className="text-xs text-[#6E675F]">
          Every field is optional. Record only what you feel comfortable saving right now.
        </p>

        <div>
          <label htmlFor="incident-title" className="block text-sm font-medium text-[#1C1917]">
            Short label (optional)
          </label>
          <input
            id="incident-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., March Telegram messages"
            className="mt-1 min-h-11 w-full rounded-md border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm text-[#1C1917] focus:border-[#73223A] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="incident-category" className="block text-sm font-medium text-[#1C1917]">
            Category (optional)
          </label>
          <select
            id="incident-category"
            value={incidentType}
            onChange={(e) => setIncidentType(e.target.value)}
            className="mt-1 min-h-11 w-full rounded-md border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm text-[#1C1917] focus:border-[#73223A] focus:bg-white focus:outline-none"
          >
            <option value="">Select a category (optional)</option>
            {INCIDENT_CATEGORIES.map((cat) => (
              <option key={cat.value} value={cat.value}>
                {cat.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="incident-narrative" className="block text-sm font-medium text-[#1C1917]">
            What happened (narrative, optional)
          </label>
          <textarea
            id="incident-narrative"
            rows={5}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe what happened in your own words..."
            className="mt-1 w-full rounded-md border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm text-[#1C1917] focus:border-[#73223A] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="incident-datetime" className="block text-sm font-medium text-[#1C1917]">
              Date &amp; time (optional)
            </label>
            <input
              id="incident-datetime"
              type="datetime-local"
              value={occurredAt}
              onChange={(e) => setOccurredAt(e.target.value)}
              className="mt-1 min-h-11 w-full rounded-md border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm text-[#1C1917] focus:border-[#73223A] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="incident-platform" className="block text-sm font-medium text-[#1C1917]">
              Platform (optional)
            </label>
            <input
              id="incident-platform"
              type="text"
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              placeholder="e.g., Telegram, Facebook, TikTok, X"
              className="mt-1 min-h-11 w-full rounded-md border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm text-[#1C1917] focus:border-[#73223A] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="incident-accounts" className="block text-sm font-medium text-[#1C1917]">
            Account handle or links (optional)
          </label>
          <input
            id="incident-accounts"
            type="text"
            value={perpetratorHandle}
            onChange={(e) => setPerpetratorHandle(e.target.value)}
            placeholder="e.g., @username or profile URL"
            className="mt-1 min-h-11 w-full rounded-md border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm text-[#1C1917] focus:border-[#73223A] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="incident-screenshot" className="block text-sm font-medium text-[#1C1917]">
            Screenshot or image (optional)
          </label>
          <input
            id="incident-screenshot"
            type="file"
            accept="image/*"
            onChange={(e) => setScreenshot(e.target.files?.[0] || null)}
            className="mt-1 block w-full text-sm text-[#5C554E] file:mr-3 file:min-h-11 file:cursor-pointer file:rounded-md file:border-0 file:bg-[#73223A] file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-[#5B192D]"
          />
          <p className="mt-1 text-[11px] text-[#6E675F]">
            The image stays in your browser — only its name, size, and SHA-256 fingerprint are
            saved. You can redact it later in the Evidence Vault.
          </p>
          {screenshot ? (
            <p className="mt-1 text-xs text-[#1C1917]">
              Attached: <strong>{screenshot.name}</strong>
            </p>
          ) : null}
        </div>

        {statusMsg ? (
          <p
            role="status"
            className="rounded-md border border-[#C3D9C8] bg-[#E4ECE6] px-3 py-2 text-sm text-[#2F5A3D]"
          >
            {statusMsg}
          </p>
        ) : null}

        {errorMsg ? (
          <p
            role="alert"
            className="rounded-md border border-[#E2B4BE] bg-[#F3E6EA] px-3 py-2 text-sm text-[#73223A]"
          >
            {errorMsg}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={saving}
          className="min-h-11 w-full rounded-md bg-[#73223A] px-5 py-2 text-sm font-semibold text-white hover:bg-[#5B192D] disabled:opacity-60 sm:w-auto"
        >
          {saving ? 'Saving...' : 'Save Draft'}
        </button>
      </form>
    </div>
  );
}
