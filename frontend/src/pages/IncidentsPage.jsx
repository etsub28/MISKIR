import { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import WorkspaceLayout from '../components/WorkspaceLayout.jsx';
import { api } from '../api/client.js';

export default function IncidentsPage() {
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

  return (
    <WorkspaceLayout user={user}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#1C1917]">My Incidents</h1>
          <p className="mt-1 text-sm text-[#6E675F]">
            Saved drafts and incident records in your private workspace.
          </p>
        </div>
        <Link
          to="/incidents/new"
          className="inline-flex min-h-11 items-center rounded-md bg-[#73223A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#5B192D]"
        >
          + Report an Incident
        </Link>
      </div>

      {loading ? (
        <div className="mt-6 space-y-3" role="status">
          {[1, 2].map((n) => (
            <div key={n} className="h-20 animate-pulse rounded-lg border border-[#E5DDD0] bg-white" />
          ))}
        </div>
      ) : error ? (
        <p role="alert" className="mt-6 rounded-lg border border-[#E2B4BE] bg-[#F3E6EA] px-4 py-3 text-sm text-[#73223A]">
          {error}
        </p>
      ) : incidents.length === 0 ? (
        <div className="mt-6 rounded-lg border border-[#E5DDD0] bg-white p-6">
          <h2 className="font-serif text-xl font-bold text-[#1C1917]">
            Your space is ready when you are.
          </h2>
          <p className="mt-1 text-sm text-[#6E675F]">No incidents saved yet.</p>
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {incidents.map((item) => (
            <li key={item.id}>
              <Link
                to={`/incidents/${item.id}`}
                className="flex min-h-11 flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E5DDD0] bg-white p-4 transition-colors hover:border-[#73223A]"
              >
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8A8177]">
                    {(item.incident_type || 'other').replace(/_/g, ' ')}
                    {item.platform ? ` • ${item.platform}` : ''}
                  </p>
                  <p className="mt-0.5 font-serif text-lg font-bold text-[#1C1917]">
                    {item.title || 'Untitled draft'}
                  </p>
                </div>
                <span className="text-xs font-semibold text-[#73223A]">Open →</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </WorkspaceLayout>
  );
}
