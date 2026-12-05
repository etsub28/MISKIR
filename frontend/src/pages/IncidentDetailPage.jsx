import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Masthead from '../components/Masthead.jsx';
import IncidentForm from '../components/IncidentForm.jsx';
import RedactionCanvas from '../components/RedactionCanvas.jsx';
import { api } from '../api/client.js';
import { formatBytes } from '../utils/hash.js';

export default function IncidentDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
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

  async function handleSave(payload) {
    setSaving(true);
    try {
      if (isNew) {
        const res = await api.post('/api/incidents', payload);
        setIncident(res.incident);
        navigate(`/incidents/${res.incident.id}`, { replace: true });
      } else {
        const res = await api.patch(`/api/incidents/${id}`, payload);
        setIncident(res.incident);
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
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <Masthead />

      <main className="mx-auto max-w-3xl px-4 py-8 font-sans">
        <h2 className="mb-4 font-serif text-2xl font-bold text-stone-900">
          {isNew ? 'Record New Incident' : 'Incident Record'}
        </h2>

        {loading ? (
          <p className="text-sm text-stone-600" role="status">
            Loading incident...
          </p>
        ) : error ? (
          <div className="space-y-4">
            <p role="alert" className="border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800">
              {error}
            </p>
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="min-h-11 border border-stone-400 bg-white px-4 py-2 text-sm font-medium"
            >
              Back to Dashboard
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

                <section aria-label="Saved evidence metadata" className="border border-stone-300 bg-white p-5">
                  <h3 className="font-serif text-lg font-bold text-stone-900">
                    Saved Evidence Metadata ({evidenceList.length})
                  </h3>

                  {evidenceList.length === 0 ? (
                    <p className="mt-2 text-sm text-stone-600">
                      No evidence metadata recorded for this incident yet.
                    </p>
                  ) : (
                    <ul className="mt-3 space-y-3">
                      {evidenceList.map((ev) => (
                        <li key={ev.id} className="border border-stone-200 bg-stone-50 p-3 text-xs">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <p className="font-semibold text-stone-900">
                                {ev.file_name} ({formatBytes(Number(ev.byte_size))})
                              </p>
                              <p className="mt-0.5 text-stone-600">
                                Redaction boxes: {ev.redaction_count} • Redacted copy recorded:{' '}
                                {ev.has_redacted_copy ? 'Yes' : 'No'}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleDeleteEvidence(ev.id)}
                              className="min-h-11 border border-red-300 bg-white px-3 py-1 text-red-800 hover:bg-red-50"
                            >
                              Remove
                            </button>
                          </div>

                          <div className="mt-2 space-y-1 text-[11px] text-stone-700">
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

                <div className="flex flex-wrap items-center justify-between gap-3 border border-stone-300 bg-white p-4">
                  <Link
                    to={`/reports?incidentId=${incident.id}`}
                    className="inline-flex min-h-11 items-center border border-stone-900 px-4 py-2 text-sm font-medium text-stone-900 hover:bg-stone-100"
                  >
                    Prepare Report
                  </Link>

                  <button
                    type="button"
                    onClick={handleDelete}
                    className="min-h-11 border border-red-300 px-4 py-2 text-sm font-medium text-red-800 hover:bg-red-50"
                  >
                    Delete Incident
                  </button>
                </div>
              </>
            ) : null}
          </div>
        )}
      </main>
    </div>
  );
}
