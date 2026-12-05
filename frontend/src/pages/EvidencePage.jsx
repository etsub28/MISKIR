import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Masthead from '../components/Masthead.jsx';
import RedactionCanvas from '../components/RedactionCanvas.jsx';
import { api } from '../api/client.js';

export default function EvidencePage() {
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
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <Masthead />

      <main className="mx-auto max-w-3xl px-4 py-8 font-sans space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif text-2xl font-bold">Evidence Vault</h2>
          <Link
            to="/dashboard"
            className="inline-flex min-h-11 items-center border border-stone-400 bg-white px-4 py-2 text-sm font-medium"
          >
            Back to Dashboard
          </Link>
        </div>

        {loading ? (
          <p className="text-sm text-stone-600" role="status">
            Loading incidents...
          </p>
        ) : incidents.length === 0 ? (
          <div className="border border-stone-300 bg-white p-5 text-sm text-stone-700">
            Create an incident draft first to attach evidence metadata.{' '}
            <Link to="/incidents/new" className="font-medium underline">
              Create incident
            </Link>
          </div>
        ) : (
          <>
            <div className="border border-stone-300 bg-white p-4">
              <label htmlFor="evidence-incident-select" className="block text-sm font-medium">
                Select incident
              </label>
              <select
                id="evidence-incident-select"
                value={selectedId}
                onChange={(e) => setSelectedId(e.target.value)}
                className="mt-1 min-h-11 w-full border border-stone-400 bg-white px-3 py-2 text-sm"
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
      </main>
    </div>
  );
}
