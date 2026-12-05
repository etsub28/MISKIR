import { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import WorkspaceLayout from '../components/WorkspaceLayout.jsx';
import { api } from '../api/client.js';

function getIncidentBadge(incident, reportIncidentIds) {
  if (reportIncidentIds.has(incident.id)) {
    return {
      label: 'Report Prepared',
      className: 'bg-[#E4ECE6] text-[#2F5A3D]',
      actionLabel: 'View →',
    };
  }
  if (incident.description || incident.platform || incident.perpetrator_handle) {
    return {
      label: 'In Progress',
      className: 'bg-[#F2EAD8] text-[#6E562A]',
      actionLabel: 'Continue →',
    };
  }
  return {
    label: 'Draft',
    className: 'bg-[#ECE8E1] text-[#5C554E]',
    actionLabel: 'View →',
  };
}

export default function DashboardPage() {
  const { user } = useOutletContext() || {};
  const [incidents, setIncidents] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([api.get('/api/incidents'), api.get('/api/reports')])
      .then(([incRes, repRes]) => {
        if (!active) return;
        setIncidents(incRes.incidents || []);
        setReports(repRes.reports || []);
      })
      .catch(() => {
        if (active) setError('We could not load this section.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const reportIncidentIds = new Set(reports.map((r) => r.incident_id));
  const recentIncidents = incidents.slice(0, 3);
  const recentReports = reports.slice(0, 2);

  return (
    <WorkspaceLayout user={user}>
      <header className="mb-6">
        <h1 className="font-serif text-3xl font-bold tracking-tight text-[#1C1917] sm:text-4xl">
          Welcome to your private space.
        </h1>
        <p className="mt-1 text-sm text-[#6E675F]">
          Document, organize, and explore support options at your own pace.
        </p>
      </header>

      {/* Hero action card (Image 2 & 4) */}
      <section className="rounded-lg border border-[#E5DDD0] border-l-4 border-l-[#73223A] bg-[#F6F2EA] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-xl space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[#73223A]">
              A Private Place to Begin
            </p>
            <h2 className="font-serif text-2xl font-bold text-[#1C1917]">
              Need to document an incident?
            </h2>
            <p className="text-sm text-[#6E675F]">
              Start with what happened. You can save your progress and return whenever you&apos;re
              ready.
            </p>
            <div className="pt-2">
              <Link
                to="/incidents/new"
                className="inline-flex min-h-11 items-center rounded-md bg-[#73223A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#5B192D]"
              >
                Report an Incident →
              </Link>
            </div>
          </div>

          <div className="hidden text-right sm:block" aria-hidden="true">
            <span className="block font-serif text-5xl font-bold leading-none text-[#73223A]">
              01
            </span>
            <span className="mt-1 block text-[11px] font-semibold uppercase tracking-widest text-[#8A8177]">
              Your Pace
            </span>
          </div>
        </div>
      </section>

      {/* 4 quick action buttons */}
      <section aria-label="Workspace actions" className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Link
          to="/incidents/new"
          className="flex min-h-11 items-center justify-between rounded-lg border border-[#E5DDD0] bg-white px-4 py-3 text-sm font-medium text-[#1C1917] hover:border-[#73223A]"
        >
          <span>New Incident</span>
          <span className="text-[#73223A]">→</span>
        </Link>
        <Link
          to="/evidence"
          className="flex min-h-11 items-center justify-between rounded-lg border border-[#E5DDD0] bg-white px-4 py-3 text-sm font-medium text-[#1C1917] hover:border-[#73223A]"
        >
          <span>Evidence Vault</span>
          <span className="text-[#73223A]">→</span>
        </Link>
        <Link
          to="/reports"
          className="flex min-h-11 items-center justify-between rounded-lg border border-[#E5DDD0] bg-white px-4 py-3 text-sm font-medium text-[#1C1917] hover:border-[#73223A]"
        >
          <span>Prepare Report</span>
          <span className="text-[#73223A]">→</span>
        </Link>
        <Link
          to="/support"
          className="flex min-h-11 items-center justify-between rounded-lg border border-[#E5DDD0] bg-white px-4 py-3 text-sm font-medium text-[#1C1917] hover:border-[#73223A]"
        >
          <span>Find Support</span>
          <span className="text-[#73223A]">→</span>
        </Link>
      </section>

      {/* Recent Incidents (Image 2 & 4 states) */}
      <section aria-label="Your recent incidents" className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-serif text-xl font-bold text-[#1C1917]">Your recent incidents</h2>
          <Link to="/incidents" className="text-xs font-semibold text-[#73223A] hover:underline">
            View all incidents →
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3" role="status" aria-label="Loading incidents">
            {[1, 2, 3].map((n) => (
              <div key={n} className="space-y-3 rounded-lg border border-[#E5DDD0] bg-white p-5">
                <div className="h-3 w-24 animate-pulse rounded bg-[#ECE6DC]" />
                <div className="h-5 w-40 animate-pulse rounded bg-[#ECE6DC]" />
                <div className="h-3 w-28 animate-pulse rounded bg-[#ECE6DC]" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div role="alert" className="rounded-lg border border-[#E2C2C9] bg-white p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#73223A]">
              Unable to load
            </p>
            <p className="mt-1 font-serif text-lg font-bold text-[#1C1917]">{error}</p>
            <p className="mt-1 text-xs text-[#6E675F]">Your saved information is not changed.</p>
          </div>
        ) : recentIncidents.length === 0 ? (
          <div className="rounded-lg border border-[#E5DDD0] bg-white p-6">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[#73223A]">
              Getting Started
            </p>
            <h3 className="mt-1 font-serif text-xl font-bold text-[#1C1917]">
              Your space is ready when you are.
            </h3>
            <p className="mt-1 text-sm text-[#6E675F]">
              You haven&apos;t added any incidents yet. You can begin whenever it feels right.
            </p>
            <Link
              to="/incidents/new"
              className="mt-4 inline-flex min-h-11 items-center rounded-md bg-[#73223A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#5B192D]"
            >
              Report an Incident
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {recentIncidents.map((item) => {
              const badge = getIncidentBadge(item, reportIncidentIds);
              const dateLabel = item.occurred_at
                ? new Date(item.occurred_at).toLocaleDateString('en-GB', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })
                : new Date(item.created_at).toLocaleDateString('en-GB', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  });

              return (
                <article
                  key={item.id}
                  className="flex flex-col justify-between rounded-lg border border-[#E5DDD0] bg-white p-5 transition-colors hover:border-[#C9BBAE]"
                >
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8A8177]">
                      {(item.incident_type || 'other').replace(/_/g, ' ')}
                    </p>
                    <h3 className="mt-1 font-serif text-lg font-bold text-[#1C1917]">
                      {item.title || 'Untitled draft'}
                    </h3>
                    <p className="mt-1 text-xs text-[#6E675F]">
                      {item.platform ? `${item.platform} • ` : ''}
                      {dateLabel}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-2">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${badge.className}`}>
                      {badge.label}
                    </span>
                    <Link
                      to={`/incidents/${item.id}`}
                      className="inline-flex min-h-11 items-center text-xs font-semibold text-[#73223A] hover:underline"
                    >
                      {badge.actionLabel}
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Bottom 2-col row (Image 3) */}
      <section className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="flex flex-col justify-between rounded-lg border border-[#E5DDD0] bg-[#F6F2EA] p-6">
          <div>
            <h2 className="font-serif text-xl font-bold text-[#1C1917]">
              You don&apos;t have to navigate this alone.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#6E675F]">
              Explore listed organizations and services for legal, emotional, and other support.
            </p>
          </div>
          <div className="mt-5">
            <Link
              to="/support"
              className="inline-flex min-h-11 items-center rounded-md border border-[#73223A] bg-white px-4 py-2 text-sm font-semibold text-[#73223A] hover:bg-[#F3E6EA]"
            >
              Find Support →
            </Link>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-lg border border-[#E5DDD0] bg-white p-6">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-bold text-[#1C1917]">Prepared reports</h2>
              <Link to="/reports" className="text-xs font-semibold text-[#73223A] hover:underline">
                Manage →
              </Link>
            </div>

            {recentReports.length === 0 ? (
              <p className="mt-3 text-sm text-[#6E675F]">No reports prepared yet.</p>
            ) : (
              <ul className="mt-3 divide-y divide-[#EFEAE2]">
                {recentReports.map((rep) => (
                  <li key={rep.id} className="py-2.5 first:pt-0 last:pb-0">
                    <p className="text-sm font-semibold text-[#1C1917]">{rep.title}</p>
                    <p className="text-xs text-[#6E675F]">
                      {new Date(rep.created_at).toLocaleDateString('en-GB', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <p className="mt-4 border-t border-[#EFEAE2] pt-3 text-xs text-[#73223A]">
            Preparing a report does not send it to an authority.
          </p>
        </div>
      </section>

      {/* Footer note (Image 3) */}
      <footer className="mt-8 border-t border-[#E5DDD0] pt-4 text-xs text-[#6E675F]">
        <p>
          Your information stays under your control. Nothing is shared unless you choose to share
          it.
        </p>
        <div className="mt-1 flex flex-wrap gap-4">
          <Link to="/privacy" className="font-medium text-[#73223A] hover:underline">
            Privacy reminder
          </Link>
          <Link to="/reports" className="hover:underline">
            Review what you include before exporting or sharing a report.
          </Link>
        </div>
      </footer>
    </WorkspaceLayout>
  );
}
