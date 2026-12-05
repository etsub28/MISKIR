import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Masthead from '../components/Masthead.jsx';
import { api } from '../api/client.js';

export default function IncidentsPage() {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api
      .get('/api/incidents')
      .then((data) => {
        if (active) setIncidents(data.incidents || []);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Could not load incidents');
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

      <main className="mx-auto max-w-3xl px-4 py-8 font-sans">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif text-2xl font-bold">Saved Incidents</h2>
          <div className="flex gap-2">
            <Link
              to="/dashboard"
              className="inline-flex min-h-11 items-center border border-stone-400 bg-white px-4 py-2 text-sm font-medium"
            >
              Back
            </Link>
            <Link
              to="/incidents/new"
              className="inline-flex min-h-11 items-center bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-800"
            >
              New Incident
            </Link>
          </div>
        </div>

        {loading ? (
          <p className="mt-4 text-sm text-stone-600" role="status">
            Loading incidents...
          </p>
        ) : error ? (
          <p role="alert" className="mt-4 border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800">
            {error}
          </p>
        ) : incidents.length === 0 ? (
          <p className="mt-4 border border-stone-300 bg-white p-5 text-sm text-stone-700">
            No incidents saved yet.
          </p>
        ) : (
          <ul className="mt-4 space-y-3">
            {incidents.map((item) => (
              <li key={item.id}>
                <Link
                  to={`/incidents/${item.id}`}
                  className="flex min-h-11 items-center justify-between border border-stone-300 bg-white p-4 hover:border-stone-900"
                >
                  <div>
                    <p className="font-serif font-bold text-stone-900">
                      {item.title || 'Untitled draft'}
                    </p>
                    <p className="text-xs text-stone-600">
                      {item.incident_type || 'other'}
                      {item.platform ? ` • ${item.platform}` : ''}
                    </p>
                  </div>
                  <span className="text-xs text-stone-600">Open</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
