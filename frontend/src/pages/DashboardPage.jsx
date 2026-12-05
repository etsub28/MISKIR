import { useEffect, useState } from 'react';
import { Link, useNavigate, useOutletContext } from 'react-router-dom';
import Masthead from '../components/Masthead.jsx';
import { api } from '../api/client.js';

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user } = useOutletContext() || {};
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

  async function handleSignOut() {
    try {
      await api.post('/api/auth/logout');
    } finally {
      navigate('/', { replace: true });
    }
  }

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <Masthead />

      <main className="mx-auto max-w-4xl px-4 py-8 font-sans">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-300 pb-4">
          <div>
            <h2 className="font-serif text-2xl font-bold text-stone-900">Workspace Dashboard</h2>
            <p className="mt-1 text-sm text-stone-600">
              Signed in as {user?.identifier || 'account holder'}.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              to="/settings"
              className="inline-flex min-h-11 items-center border border-stone-400 bg-white px-4 py-2 text-sm font-medium text-stone-800 hover:bg-stone-100"
            >
              Settings
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="min-h-11 border border-stone-400 bg-white px-4 py-2 text-sm font-medium text-stone-800 hover:bg-stone-100"
            >
              Sign Out
            </button>
          </div>
        </div>

        <section aria-label="Workspace actions" className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            to="/incidents/new"
            className="flex min-h-11 flex-col justify-center border border-stone-900 bg-stone-900 p-4 text-white hover:bg-stone-800"
          >
            <span className="font-serif text-base font-bold">New Incident</span>
            <span className="mt-1 text-xs text-stone-200">Record an incident draft</span>
          </Link>

          <Link
            to="/evidence"
            className="flex min-h-11 flex-col justify-center border border-stone-300 bg-white p-4 hover:border-stone-900"
          >
            <span className="font-serif text-base font-bold text-stone-900">Evidence Vault</span>
            <span className="mt-1 text-xs text-stone-600">Local files &amp; redaction</span>
          </Link>

          <Link
            to="/reports"
            className="flex min-h-11 flex-col justify-center border border-stone-300 bg-white p-4 hover:border-stone-900"
          >
            <span className="font-serif text-base font-bold text-stone-900">Reports &amp; Review</span>
            <span className="mt-1 text-xs text-stone-600">Build PDF &amp; confirm share</span>
          </Link>

          <Link
            to="/support"
            className="flex min-h-11 flex-col justify-center border border-stone-300 bg-white p-4 hover:border-stone-900"
          >
            <span className="font-serif text-base font-bold text-stone-900">Support Directory</span>
            <span className="mt-1 text-xs text-stone-600">View listed contacts</span>
          </Link>
        </section>

        <section aria-label="Saved incidents" className="mt-8">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-xl font-bold text-stone-900">Your Incidents</h3>
            <Link to="/incidents" className="text-sm underline">
              View all
            </Link>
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
            <div className="mt-4 border border-stone-300 bg-white p-6 text-sm text-stone-700">
              No incidents recorded yet. Use <strong>New Incident</strong> whenever you are ready.
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              {incidents.map((item) => (
                <li key={item.id}>
                  <Link
                    to={`/incidents/${item.id}`}
                    className="flex min-h-11 flex-wrap items-center justify-between gap-2 border border-stone-300 bg-white p-4 hover:border-stone-900"
                  >
                    <div>
                      <p className="font-serif text-base font-bold text-stone-900">
                        {item.title || 'Untitled draft'}
                      </p>
                      <p className="mt-1 text-xs text-stone-600">
                        {item.incident_type || 'other'}
                        {item.platform ? ` • ${item.platform}` : ''}
                      </p>
                    </div>
                    <span className="text-xs text-stone-600">
                      {item.occurred_at
                        ? new Date(item.occurred_at).toLocaleDateString()
                        : new Date(item.created_at).toLocaleDateString()}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
