import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Masthead from '../components/Masthead.jsx';
import ConsentReview from '../components/ConsentReview.jsx';
import { api } from '../api/client.js';
import { formatBytes } from '../utils/hash.js';
import { generateReportPdf } from '../utils/pdf.js';

const FIELD_OPTIONS = [
  { key: 'title', label: 'Incident label' },
  { key: 'incident_type', label: 'Category' },
  { key: 'occurred_at', label: 'Date & time' },
  { key: 'platform', label: 'Platform' },
  { key: 'perpetrator_handle', label: 'Account handle / links' },
  { key: 'description', label: 'Narrative' },
  { key: 'impact_notes', label: 'Impact notes' },
];

const SHARE_STATUS_OPTIONS = [
  { value: 'prepared', label: 'Prepared' },
  { value: 'contact_opened', label: 'Contact channel opened' },
  { value: 'sent', label: 'Sent' },
  { value: 'officially_received', label: 'Officially received' },
];

export default function ReportsPage() {
  const [searchParams] = useSearchParams();
  const initialIncidentId = searchParams.get('incidentId') || '';

  const [incidents, setIncidents] = useState([]);
  const [selectedIncidentId, setSelectedIncidentId] = useState(initialIncidentId);
  const [evidence, setEvidence] = useState([]);
  const [referrals, setReferrals] = useState([]);
  const [shares, setShares] = useState([]);

  const [reportTitle, setReportTitle] = useState('Personal Incident Summary');
  const [summary, setSummary] = useState('');
  const [selectedFields, setSelectedFields] = useState({
    title: true,
    incident_type: true,
    occurred_at: true,
    platform: true,
    perpetrator_handle: true,
    description: true,
    impact_notes: false,
  });
  const [selectedEvidenceIds, setSelectedEvidenceIds] = useState([]);
  const [ackDownloadWarning, setAckDownloadWarning] = useState(false);

  const [savedReport, setSavedReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get('/api/incidents'),
      api.get('/api/referrals'),
      api.get('/api/shares'),
    ])
      .then(([incRes, refRes, shareRes]) => {
        if (!active) return;
        const incList = incRes.incidents || [];
        setIncidents(incList);
        setReferrals(refRes.referrals || []);
        setShares(shareRes.shares || []);
        if (!initialIncidentId && incList.length > 0) {
          setSelectedIncidentId(incList[0].id);
        }
      })
      .catch((err) => {
        if (active) setErrorMsg(err.message || 'Could not load report workspace');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [initialIncidentId]);

  useEffect(() => {
    if (!selectedIncidentId) {
      setEvidence([]);
      setSelectedEvidenceIds([]);
      return undefined;
    }
    let active = true;
    api
      .get(`/api/evidence?incident_id=${encodeURIComponent(selectedIncidentId)}`)
      .then((res) => {
        if (!active) return;
        const list = res.evidence || [];
        setEvidence(list);
        setSelectedEvidenceIds(list.map((e) => e.id));
      })
      .catch(() => {
        if (active) setEvidence([]);
      });
    return () => {
      active = false;
    };
  }, [selectedIncidentId]);

  const currentIncident = incidents.find((i) => i.id === selectedIncidentId) || null;
  const selectedEvidence = evidence.filter((ev) => selectedEvidenceIds.includes(ev.id));

  function toggleField(key) {
    setSelectedFields((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  function toggleEvidence(id) {
    setSelectedEvidenceIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  async function handleSaveReportSelection() {
    if (!selectedIncidentId) return;
    setSaving(true);
    setStatusMsg('');
    setErrorMsg('');

    try {
      const res = await api.post('/api/reports', {
        incident_id: selectedIncidentId,
        title: reportTitle.trim() || 'Personal Incident Summary',
        summary: summary.trim(),
        included_evidence_ids: selectedEvidenceIds,
        redacted_only: true,
      });
      setSavedReport(res.report);
      setStatusMsg('Report selection saved. You may now review and confirm a recipient handoff below.');
    } catch (err) {
      setErrorMsg(err.message || 'Could not save report selection');
    } finally {
      setSaving(false);
    }
  }

  async function handleDownloadPdf() {
    if (!ackDownloadWarning || !currentIncident) return;
    setErrorMsg('');
    setStatusMsg('');

    try {
      const { filename, reportHash } = await generateReportPdf({
        reportTitle,
        incident: currentIncident,
        selectedFields,
        selectedEvidence,
        summary,
      });

      const res = await api.post('/api/reports', {
        incident_id: selectedIncidentId,
        title: reportTitle.trim() || 'Personal Incident Summary',
        summary: summary.trim(),
        included_evidence_ids: selectedEvidenceIds,
        redacted_only: true,
        report_hash: reportHash,
      });
      setSavedReport(res.report);
      setStatusMsg(`Downloaded ${filename} and saved report selection.`);
    } catch (err) {
      setErrorMsg(err.message || 'Could not generate PDF');
    }
  }

  async function handleUpdateShareStatus(shareId, nextStatus) {
    try {
      const res = await api.patch(`/api/shares/${shareId}`, {
        delivery_status: nextStatus,
      });
      setShares((prev) =>
        prev.map((s) => (s.id === shareId ? { ...s, delivery_status: res.share.delivery_status } : s))
      );
    } catch (err) {
      setErrorMsg(err.message || 'Could not update share status');
    }
  }

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <Masthead />

      <main className="mx-auto max-w-4xl px-4 py-8 font-sans space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif text-2xl font-bold">Reports &amp; Review</h2>
          <Link
            to="/dashboard"
            className="inline-flex min-h-11 items-center border border-stone-400 bg-white px-4 py-2 text-sm font-medium"
          >
            Back to Dashboard
          </Link>
        </div>

        {loading ? (
          <p className="text-sm text-stone-600" role="status">
            Loading report builder...
          </p>
        ) : incidents.length === 0 ? (
          <div className="border border-stone-300 bg-white p-5 text-sm text-stone-700">
            Create an incident draft first before building a report.{' '}
            <Link to="/incidents/new" className="font-medium underline">
              Create incident
            </Link>
          </div>
        ) : (
          <>
            <section className="space-y-4 border border-stone-300 bg-white p-5">
              <div>
                <label htmlFor="report-incident" className="block text-sm font-medium">
                  Incident to summarize
                </label>
                <select
                  id="report-incident"
                  value={selectedIncidentId}
                  onChange={(e) => {
                    setSelectedIncidentId(e.target.value);
                    setSavedReport(null);
                  }}
                  className="mt-1 min-h-11 w-full border border-stone-400 bg-white px-3 py-2 text-sm"
                >
                  {incidents.map((inc) => (
                    <option key={inc.id} value={inc.id}>
                      {inc.title || 'Untitled draft'}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="report-title" className="block text-sm font-medium">
                  Report title
                </label>
                <input
                  id="report-title"
                  type="text"
                  value={reportTitle}
                  onChange={(e) => setReportTitle(e.target.value)}
                  className="mt-1 min-h-11 w-full border border-stone-400 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <p className="text-sm font-medium text-stone-800">Select incident fields to include</p>
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {FIELD_OPTIONS.map((opt) => (
                    <label
                      key={opt.key}
                      className="flex min-h-11 cursor-pointer items-center gap-2 border border-stone-200 bg-stone-50 px-3 py-2 text-sm"
                    >
                      <input
                        type="checkbox"
                        checked={Boolean(selectedFields[opt.key])}
                        onChange={() => toggleField(opt.key)}
                        className="h-4 w-4 accent-stone-900"
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-sm font-medium text-stone-800">
                  Select evidence metadata to include ({selectedEvidenceIds.length}/{evidence.length})
                </p>
                {evidence.length === 0 ? (
                  <p className="mt-1 text-xs text-stone-600">
                    No evidence metadata recorded for this incident.
                  </p>
                ) : (
                  <div className="mt-2 space-y-2">
                    {evidence.map((ev) => (
                      <label
                        key={ev.id}
                        className="flex min-h-11 cursor-pointer items-start gap-3 border border-stone-200 bg-stone-50 p-3 text-xs"
                      >
                        <input
                          type="checkbox"
                          checked={selectedEvidenceIds.includes(ev.id)}
                          onChange={() => toggleEvidence(ev.id)}
                          className="mt-0.5 h-4 w-4 shrink-0 accent-stone-900"
                        />
                        <span className="break-all">
                          <strong>{ev.file_name}</strong> ({formatBytes(Number(ev.byte_size))}) —
                          File integrity fingerprint:{' '}
                          <code className="font-mono text-[11px]">
                            {ev.sha256_redacted || ev.sha256_original}
                          </code>
                        </span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label htmlFor="report-summary" className="block text-sm font-medium">
                  Additional summary note (optional)
                </label>
                <textarea
                  id="report-summary"
                  rows={3}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  className="mt-1 w-full border border-stone-400 px-3 py-2 text-sm"
                />
              </div>
            </section>

            <section aria-label="On-screen report review" className="space-y-4 border border-stone-300 bg-white p-5">
              <h3 className="font-serif text-lg font-bold text-stone-900">On-Screen Review</h3>

              <div className="border border-stone-200 bg-stone-50 p-4 text-xs space-y-2 text-stone-800">
                <p>
                  <strong>Title:</strong> {reportTitle}
                </p>
                {selectedFields.title && currentIncident?.title ? (
                  <p>
                    <strong>Incident Label:</strong> {currentIncident.title}
                  </p>
                ) : null}
                {selectedFields.incident_type && currentIncident?.incident_type ? (
                  <p>
                    <strong>Category:</strong> {currentIncident.incident_type}
                  </p>
                ) : null}
                {selectedFields.occurred_at && currentIncident?.occurred_at ? (
                  <p>
                    <strong>Date &amp; Time:</strong>{' '}
                    {new Date(currentIncident.occurred_at).toLocaleString()}
                  </p>
                ) : null}
                {selectedFields.platform && currentIncident?.platform ? (
                  <p>
                    <strong>Platform:</strong> {currentIncident.platform}
                  </p>
                ) : null}
                {selectedFields.perpetrator_handle && currentIncident?.perpetrator_handle ? (
                  <p>
                    <strong>Account / Links:</strong> {currentIncident.perpetrator_handle}
                  </p>
                ) : null}
                {selectedFields.description && currentIncident?.description ? (
                  <p>
                    <strong>Narrative:</strong> {currentIncident.description}
                  </p>
                ) : null}
                {selectedFields.impact_notes && currentIncident?.impact_notes ? (
                  <p>
                    <strong>Impact Notes:</strong> {currentIncident.impact_notes}
                  </p>
                ) : null}
                {summary ? (
                  <p>
                    <strong>Additional Summary:</strong> {summary}
                  </p>
                ) : null}
              </div>

              <div role="note" className="border border-stone-300 bg-stone-100 p-3 text-xs text-stone-700">
                <strong>Limitations note:</strong> This summary reflects your selected fields and
                metadata. SHA-256 values are <em>file integrity fingerprints</em> (they check
                whether file bytes changed, not who created them or whether content is authentic).
              </div>

              <div className="border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950 space-y-2">
                <p>
                  <strong>Warning before download:</strong> Downloading a PDF places a readable copy
                  on your device. Only download if you trust this device and its storage location.
                </p>
                <label className="flex min-h-11 cursor-pointer items-center gap-2 font-medium">
                  <input
                    type="checkbox"
                    checked={ackDownloadWarning}
                    onChange={(e) => setAckDownloadWarning(e.target.checked)}
                    className="h-4 w-4 accent-stone-900"
                  />
                  <span>I understand the device storage warning and want to download the PDF.</span>
                </label>
              </div>

              {statusMsg ? (
                <p role="status" className="border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm text-emerald-900">
                  {statusMsg}
                </p>
              ) : null}
              {errorMsg ? (
                <p role="alert" className="border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800">
                  {errorMsg}
                </p>
              ) : null}

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleSaveReportSelection}
                  disabled={saving}
                  className="min-h-11 border border-stone-900 bg-white px-4 py-2 text-sm font-medium text-stone-900 hover:bg-stone-100 disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Report Selection'}
                </button>

                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  disabled={!ackDownloadWarning}
                  className="min-h-11 bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Download PDF Summary
                </button>
              </div>
            </section>

            {savedReport ? (
              <ConsentReview
                report={savedReport}
                incident={currentIncident}
                selectedEvidence={selectedEvidence}
                referrals={referrals}
                onShared={(share, referral) => {
                  setShares((prev) => [
                    {
                      ...share,
                      report_title: savedReport.title,
                      referral_name: referral?.name || 'Recipient',
                    },
                    ...prev,
                  ]);
                }}
              />
            ) : null}

            <section aria-label="Share history" className="border border-stone-300 bg-white p-5">
              <h3 className="font-serif text-lg font-bold text-stone-900">
                Handoff Log ({shares.length})
              </h3>
              {shares.length === 0 ? (
                <p className="mt-2 text-xs text-stone-600">No recipient channels opened yet.</p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {shares.map((s) => (
                    <li
                      key={s.id}
                      className="flex flex-wrap items-center justify-between gap-2 border border-stone-200 bg-stone-50 p-3 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-stone-900">
                          {s.referral_name || 'Recipient'} — {s.report_title || 'Report'}
                        </p>
                        <p className="text-stone-600">
                          {new Date(s.created_at).toLocaleString()}
                          {s.notes ? ` • ${s.notes}` : ''}
                        </p>
                      </div>

                      <select
                        aria-label="Handoff delivery status"
                        value={s.delivery_status}
                        onChange={(e) => handleUpdateShareStatus(s.id, e.target.value)}
                        className="min-h-11 border border-stone-400 bg-white px-2 py-1 text-xs"
                      >
                        {SHARE_STATUS_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}
