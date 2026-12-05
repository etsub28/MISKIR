import { useEffect, useState } from 'react';
import { Link, useNavigate, useOutletContext } from 'react-router-dom';
import Masthead from '../components/Masthead.jsx';
import { api } from '../api/client.js';

export default function SettingsPage() {
  const navigate = useNavigate();
  const { user } = useOutletContext() || {};

  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [confirmDeleteAccount, setConfirmDeleteAccount] = useState(false);
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    let active = true;
    api
      .get('/api/incidents')
      .then((res) => {
        if (active) setIncidents(res.incidents || []);
      })
      .catch((err) => {
        if (active) setErrorMsg(err.message || 'Could not load incidents');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleSignOut() {
    setErrorMsg('');
    try {
      await api.post('/api/auth/logout');
    } finally {
      navigate('/', { replace: true });
    }
  }

  async function handleDeleteIncident(incidentId) {
    if (!window.confirm('Delete this incident and its saved metadata permanently?')) {
      return;
    }
    setErrorMsg('');
    setStatusMsg('');
    try {
      await api.delete(`/api/incidents/${incidentId}`);
      setIncidents((prev) => prev.filter((item) => item.id !== incidentId));
      setStatusMsg('Incident deleted.');
    } catch (err) {
      setErrorMsg(err.message || 'Could not delete incident');
    }
  }

  async function handleDeleteAccount() {
    if (!confirmDeleteAccount) return;
    setBusy(true);
    setErrorMsg('');
    try {
      await api.delete('/api/me');
      navigate('/', { replace: true });
    } catch (err) {
      setErrorMsg(err.message || 'Could not delete account');
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <Masthead />

      <main className="mx-auto max-w-3xl px-4 py-8 font-sans space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl font-bold text-stone-900">Account Settings</h2>
            <p className="mt-1 text-sm text-stone-600">
              Signed in as {user?.identifier || 'account holder'}.
            </p>
          </div>
          <Link
            to="/dashboard"
            className="inline-flex min-h-11 items-center border border-stone-400 bg-white px-4 py-2 text-sm font-medium"
          >
            Back to Dashboard
          </Link>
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

        <section className="border border-stone-300 bg-white p-5 space-y-3">
          <h3 className="font-serif text-lg font-bold text-stone-900">Session</h3>
          <p className="text-sm text-stone-600">
            End your current session on this browser when you finish.
          </p>
          <button
            type="button"
            onClick={handleSignOut}
            className="min-h-11 border border-stone-900 bg-white px-4 py-2 text-sm font-medium text-stone-900 hover:bg-stone-100"
          >
            Sign Out
          </button>
        </section>

        <section className="border border-stone-300 bg-white p-5 space-y-3">
          <h3 className="font-serif text-lg font-bold text-stone-900">Delete Individual Incidents</h3>
          {loading ? (
            <p className="text-sm text-stone-600" role="status">
              Loading incidents...
            </p>
          ) : incidents.length === 0 ? (
            <p className="text-sm text-stone-600">No saved incidents.</p>
          ) : (
            <ul className="space-y-2">
              {incidents.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-2 border border-stone-200 bg-stone-50 p-3 text-sm"
                >
                  <div>
                    <p className="font-medium text-stone-900">{item.title || 'Untitled draft'}</p>
                    <p className="text-xs text-stone-600">
                      {item.incident_type || 'other'}
                      {item.platform ? ` • ${item.platform}` : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteIncident(item.id)}
                    className="min-h-11 border border-red-300 bg-white px-3 py-2 text-xs font-medium text-red-800 hover:bg-red-50"
                  >
                    Delete Incident
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="border border-red-300 bg-white p-5 space-y-3">
          <h3 className="font-serif text-lg font-bold text-red-900">Delete Account</h3>
          <p className="text-sm text-stone-700">
            Deleting your account permanently removes your login, incidents, evidence metadata,
            reports, and handoff logs from the server. This cannot be undone.
          </p>

          <label className="flex min-h-11 cursor-pointer items-start gap-2 border border-red-200 bg-red-50 p-3 text-sm text-red-950">
            <input
              type="checkbox"
              checked={confirmDeleteAccount}
              onChange={(e) => setConfirmDeleteAccount(e.target.checked)}
              className="mt-1 h-4 w-4 shrink-0 accent-red-800"
            />
            <span>I understand this will permanently delete my account and all saved records.</span>
          </label>

          <button
            type="button"
            disabled={!confirmDeleteAccount || busy}
            onClick={handleDeleteAccount}
            className="min-h-11 bg-red-800 px-4 py-2 text-sm font-medium text-white hover:bg-red-900 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy ? 'Deleting...' : 'Delete Account Permanently'}
          </button>
        </section>
      </main>
    </div>
  );
}
