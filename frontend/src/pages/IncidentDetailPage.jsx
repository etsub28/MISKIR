import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useOutletContext, useParams } from 'react-router-dom';
import WorkspaceLayout from '../components/WorkspaceLayout.jsx';
import IncidentForm from '../components/IncidentForm.jsx';
import RedactionCanvas from '../components/RedactionCanvas.jsx';
import { api } from '../api/client.js';
import { formatBytes, sha256Hex } from '../utils/hash.js';

export default function IncidentDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useOutletContext() || {};
  const isNew = !id;

  const [incident, setIncident] = useState(null);
  const [evidenceList, setEvidenceList] = useState([]);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadEvidence = useCallback(async (incidentId) => {
    const evRes = await api.get(`/api/evidence?incident_id=${encodeURIComponent(incidentId)}`);
    setEvidenceList(evRes.evidence || []);
  }, []);

  useEffect(() => {
    if (isNew) return undefined;
    let active = true;
    setLoading(true);
    setError('');

    Promise.all([
      api.get(`/api/incidents/${id}`),
      api.get(`/api/evidence?incident_id=${encodeURIComponent(id)}`),
    ])
      .then(([incRes, evRes]) => {
        if (!active) return;
        setIncident(incRes.incident);
        setEvidenceList(evRes.evidence || []);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Incident not found');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, isNew]);

  async function handleSave(payload, screenshotFile) {
    setSaving(true);
    try {
      let incidentId = id;
      if (isNew) {
        const res = await api.post('/api/incidents', payload);
        setIncident(res.incident);
        incidentId = res.incident.id;
        navigate(`/incidents/${res.incident.id}`, { replace: true });
      } else {
        const res = await api.patch(`/api/incidents/${id}`, payload);
        setIncident(res.incident);
      }

      if (screenshotFile && incidentId) {
        const digest = await sha256Hex(screenshotFile);
        const evRes = await api.post('/api/evidence', {
          incident_id: incidentId,
          file_name: screenshotFile.name,
          mime_type: screenshotFile.type || 'application/octet-stream',
          byte_size: screenshotFile.size,
          sha256_original: digest,
          sha256_redacted: null,
          has_redacted_copy: false,
          redaction_count: 0,
          notes: 'Screenshot attached when reporting the incident',
        });
        setEvidenceList((prev) => [evRes.evidence, ...prev]);
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!id || !window.confirm('Delete this incident record permanently?')) return;
    await api.delete(`/api/incidents/${id}`);
    navigate('/dashboard', { replace: true });
  }

  async function handleDeleteEvidence(evidenceId) {
    if (!window.confirm('Remove this evidence metadata record?')) return;
    await api.delete(`/api/evidence/${evidenceId}`);
    await loadEvidence(id);
  }

  return (
    <WorkspaceLayout user={user}>
      <h1 className="mb-4 font-serif text-3xl font-bold text-[#1C1917]">
        {isNew ? 'Report an Incident' : 'Incident Record'}
      </h1>

      {loading ? (
        <p className="text-sm text-[#6E675F]" role="status">
          Loading incident...
        </p>
      ) : error ? (
        <div className="space-y-4">
          <p role="alert" className="rounded-lg border border-[#E2B4BE] bg-[#F3E6EA] px-4 py-3 text-sm text-[#73223A]">
            {error}
          </p>
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="min-h-11 rounded-md border border-[#D8CFC0] bg-white px-4 py-2 text-sm font-medium"
          >
            Back to Overview
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          <IncidentForm
            key={incident?.id || 'new'}
            initialValues={incident || {}}
            onSave={handleSave}
            onBack={() => navigate('/dashboard')}
            saving={saving}
          />

          {!isNew && incident ? (
            <>
              <RedactionCanvas
                incidentId={incident.id}
                onSaved={(saved) => setEvidenceList((prev) => [saved, ...prev])}
              />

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

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E5DDD0] bg-white p-4">
                <Link
                  to={`/reports?incidentId=${incident.id}`}
                  className="inline-flex min-h-11 items-center rounded-md border border-[#73223A] px-4 py-2 text-sm font-semibold text-[#73223A] hover:bg-[#F3E6EA]"
                >
                  Prepare Report →
                </Link>

                <button
                  type="button"
                  onClick={handleDelete}
                  className="min-h-11 rounded-md border border-[#E2B4BE] px-4 py-2 text-sm font-medium text-[#73223A] hover:bg-[#F3E6EA]"
                >
                  Delete Incident
                </button>
              </div>
            </>
          ) : null}
        </div>
      )}
    </WorkspaceLayout>
  );
}
