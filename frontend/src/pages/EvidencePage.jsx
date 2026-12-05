import { useCallback, useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import WorkspaceLayout from '../components/WorkspaceLayout.jsx';
import RedactionCanvas from '../components/RedactionCanvas.jsx';
import { api } from '../api/client.js';
import { formatBytes } from '../utils/hash.js';

export default function EvidencePage() {
  const { user } = useOutletContext() || {};
  const [incidents, setIncidents] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [evidenceList, setEvidenceList] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadEvidence = useCallback(async (incidentId) => {
    if (!incidentId) {
      setEvidenceList([]);
      return;
    }
    const res = await api.get(`/api/evidence?incident_id=${encodeURIComponent(incidentId)}`);
    setEvidenceList(res.evidence || []);
  }, []);

  useEffect(() => {
    let active = true;
    api
      .get('/api/incidents')
      .then((res) => {
        if (!active) return;
        const list = res.incidents || [];
        setIncidents(list);
        if (list.length > 0) setSelectedId(list[0].id);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    loadEvidence(selectedId)
      .catch(() => {
        if (active) setEvidenceList([]);
      });
    return () => {
      active = false;
    };
  }, [selectedId, loadEvidence]);

  async function handleDeleteEvidence(evidenceId) {
    if (!window.confirm('Remove this evidence metadata record?')) return;
    await api.delete(`/api/evidence/${evidenceId}`);
    await loadEvidence(selectedId);
  }

  return (
    <WorkspaceLayout user={user}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-serif text-3xl font-bold text-[#1C1917]">Evidence Vault</h1>
            <p className="mt-1 text-sm text-[#6E675F]">
              Redact local images with solid black rectangles and save only SHA-256 fingerprints.
            </p>
          </div>
          <Link
            to="/dashboard"
            className="inline-flex min-h-11 items-center rounded-md border border-[#D8CFC0] bg-white px-4 py-2 text-sm font-medium text-[#1C1917] hover:bg-[#F4EFE6]"
          >
            Back to Overview
          </Link>
        </div>

        {loading ? (
          <p className="text-sm text-[#6E675F]" role="status">
            Loading incidents...
          </p>
        ) : incidents.length === 0 ? (
          <div className="rounded-lg border border-[#E5DDD0] bg-white p-6 text-sm text-[#5C554E]">
            Create an incident draft first to attach evidence metadata.{' '}
            <Link to="/incidents/new" className="font-semibold text-[#73223A] underline">
              Report an incident
            </Link>
          </div>
        ) : (
          <>
            <div className="rounded-lg border border-[#E5DDD0] bg-white p-5">
              <label htmlFor="evidence-incident-select" className="block text-sm font-medium text-[#1C1917]">
                Select incident
              </label>
              <select
                id="evidence-incident-select"
                value={selectedId}
                onChange={(e) => setSelectedId(e.target.value)}
                className="mt-1 min-h-11 w-full rounded-md border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm text-[#1C1917]"
              >
                {incidents.map((inc) => (
                  <option key={inc.id} value={inc.id}>
                    {inc.title || 'Untitled draft'}
                  </option>
                ))}
              </select>
            </div>

            {selectedId ? (
              <RedactionCanvas
                incidentId={selectedId}
                onSaved={(saved) => setEvidenceList((prev) => [saved, ...prev])}
              />
            ) : null}

            <section
              aria-label="Saved evidence metadata"
              className="rounded-lg border border-[#E5DDD0] bg-white p-6"
            >
              <h2 className="font-serif text-xl font-bold text-[#1C1917]">
                Saved Evidence Metadata ({evidenceList.length})
              </h2>

              {evidenceList.length === 0 ? (
                <p className="mt-2 text-sm text-[#6E675F]">
                  No evidence metadata recorded for this incident yet.
                </p>
              ) : (
                <ul className="mt-3 space-y-3">
                  {evidenceList.map((ev) => (
                    <li
                      key={ev.id}
                      className="rounded-md border border-[#E5DDD0] bg-[#FAF7F2] p-4 text-xs"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="font-semibold text-[#1C1917]">
                            {ev.file_name} ({formatBytes(Number(ev.byte_size))})
                          </p>
                          <p className="mt-0.5 text-[#6E675F]">
                            Redaction boxes: {ev.redaction_count} • Redacted copy recorded:{' '}
                            {ev.has_redacted_copy ? 'Yes' : 'No'}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteEvidence(ev.id)}
                          className="min-h-11 rounded-md border border-[#E2B4BE] bg-white px-3 py-1 text-[#73223A] hover:bg-[#F3E6EA]"
                        >
                          Remove
                        </button>
                      </div>

                      <div className="mt-2 space-y-1 text-[11px] text-[#5C554E]">
                        <p className="break-all">
                          <strong>File integrity fingerprint (original):</strong>{' '}
                          <code className="font-mono">{ev.sha256_original}</code>
                        </p>
                        {ev.sha256_redacted ? (
                          <p className="break-all">
                            <strong>File integrity fingerprint (redacted):</strong>{' '}
                            <code className="font-mono">{ev.sha256_redacted}</code>
                          </p>
                        ) : null}
                        {ev.notes ? <p>Notes: {ev.notes}</p> : null}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </div>
    </WorkspaceLayout>
  );
}
