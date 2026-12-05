import { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import WorkspaceLayout from '../components/WorkspaceLayout.jsx';
import RedactionCanvas from '../components/RedactionCanvas.jsx';
import { api } from '../api/client.js';

export default function EvidencePage() {
  const { user } = useOutletContext() || {};
  const [incidents, setIncidents] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [loading, setLoading] = useState(true);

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

            {selectedId ? <RedactionCanvas incidentId={selectedId} /> : null}
          </>
        )}
      </div>
    </WorkspaceLayout>
  );
}
