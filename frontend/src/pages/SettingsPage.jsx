import { useEffect, useState } from 'react';
import { Link, useNavigate, useOutletContext } from 'react-router-dom';
import WorkspaceLayout from '../components/WorkspaceLayout.jsx';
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
    <WorkspaceLayout user={user}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-serif text-3xl font-bold text-[#1C1917]">Account &amp; Privacy</h1>
            <p className="mt-1 text-sm text-[#6E675F]">
              Signed in as {user?.identifier || 'account holder'}.
            </p>
          </div>
          <Link
            to="/dashboard"
            className="inline-flex min-h-11 items-center rounded-md border border-[#D8CFC0] bg-white px-4 py-2 text-sm font-medium text-[#1C1917] hover:bg-[#F4EFE6]"
          >
            Back to Overview
          </Link>
        </div>

        {statusMsg ? (
          <p role="status" className="rounded-md border border-[#C3D9C8] bg-[#E4ECE6] px-3 py-2 text-sm text-[#2F5A3D]">
            {statusMsg}
          </p>
        ) : null}

        {errorMsg ? (
          <p role="alert" className="rounded-md border border-[#E2B4BE] bg-[#F3E6EA] px-3 py-2 text-sm text-[#73223A]">
            {errorMsg}
          </p>
        ) : null}

        <section className="space-y-3 rounded-lg border border-[#E5DDD0] bg-white p-6">
          <h2 className="font-serif text-xl font-bold text-[#1C1917]">Session</h2>
          <p className="text-sm text-[#6E675F]">
            End your current session on this browser when you finish.
          </p>
          <button
            type="button"
            onClick={handleSignOut}
            className="min-h-11 rounded-md border border-[#73223A] bg-white px-4 py-2 text-sm font-semibold text-[#73223A] hover:bg-[#F3E6EA]"
          >
            Sign Out
          </button>
        </section>

        <section className="space-y-3 rounded-lg border border-[#E5DDD0] bg-white p-6">
          <h2 className="font-serif text-xl font-bold text-[#1C1917]">Delete Individual Incidents</h2>
          {loading ? (
            <p className="text-sm text-[#6E675F]" role="status">
              Loading incidents...
            </p>
          ) : incidents.length === 0 ? (
            <p className="text-sm text-[#6E675F]">No saved incidents.</p>
          ) : (
            <ul className="space-y-2">
              {incidents.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#E5DDD0] bg-[#FAF7F2] p-3 text-sm"
                >
                  <div>
                    <p className="font-medium text-[#1C1917]">{item.title || 'Untitled draft'}</p>
                    <p className="text-xs text-[#6E675F]">
                      {item.incident_type || 'other'}
                      {item.platform ? ` • ${item.platform}` : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteIncident(item.id)}
                    className="min-h-11 rounded-md border border-[#E2B4BE] bg-white px-3 py-2 text-xs font-semibold text-[#73223A] hover:bg-[#F3E6EA]"
                  >
                    Delete Incident
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="space-y-3 rounded-lg border border-[#E2B4BE] bg-white p-6">
          <h2 className="font-serif text-xl font-bold text-[#73223A]">Delete Account</h2>
          <p className="text-sm text-[#5C554E]">
            Deleting your account permanently removes your login, incidents, evidence metadata,
            reports, and handoff logs from the server. This cannot be undone.
          </p>

          <label className="flex min-h-11 cursor-pointer items-start gap-2 rounded-md border border-[#E2B4BE] bg-[#F3E6EA] p-3 text-sm text-[#4F1627]">
            <input
              type="checkbox"
              checked={confirmDeleteAccount}
              onChange={(e) => setConfirmDeleteAccount(e.target.checked)}
              className="mt-1 h-4 w-4 shrink-0 accent-[#73223A]"
            />
            <span>I understand this will permanently delete my account and all saved records.</span>
          </label>

          <button
            type="button"
            disabled={!confirmDeleteAccount || busy}
            onClick={handleDeleteAccount}
            className="min-h-11 rounded-md bg-[#73223A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#5B192D] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy ? 'Deleting...' : 'Delete Account Permanently'}
          </button>
        </section>
      </div>
    </WorkspaceLayout>
  );
}
