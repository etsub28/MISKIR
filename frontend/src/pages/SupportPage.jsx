import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Masthead from '../components/Masthead.jsx';
import { api } from '../api/client.js';

export default function SupportPage() {
  const [referrals, setReferrals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api
      .get('/api/referrals')
      .then((res) => {
        if (active) setReferrals(res.referrals || []);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Could not load support directory');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1C1917]">
      <Masthead />

      <main className="mx-auto max-w-4xl px-4 py-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-serif text-3xl font-bold text-[#1C1917]">Support Directory</h1>
          <Link
            to="/dashboard"
            className="inline-flex min-h-11 items-center rounded-md border border-[#D8CFC0] bg-white px-4 py-2 text-xs font-semibold text-[#73223A] hover:bg-[#F4EFE6]"
          >
            Private Workspace →
          </Link>
        </div>

        <p
          role="note"
          className="mt-3 rounded-lg border border-[#E6D4B8] bg-[#FAF3E6] px-4 py-3 text-sm text-[#5E4720]"
        >
          <strong>Important notice:</strong> Service availability can change. Entries marked as
          placeholders have not yet been verified and must be checked before use.
        </p>

        {loading ? (
          <p className="mt-6 text-sm text-[#6E675F]" role="status">
            Loading directory...
          </p>
        ) : error ? (
          <p role="alert" className="mt-6 rounded-lg border border-[#E2B4BE] bg-[#F3E6EA] px-4 py-3 text-sm text-[#73223A]">
            {error}
          </p>
        ) : referrals.length === 0 ? (
          <p className="mt-6 rounded-lg border border-[#E5DDD0] bg-white p-5 text-sm text-[#5C554E]">
            No support entries available yet.
          </p>
        ) : (
          <ul className="mt-6 space-y-4">
            {referrals.map((item) => {
              const verifiedLabel = item.verified_at
                ? new Date(item.verified_at).toLocaleDateString()
                : 'Not yet verified (placeholder)';
              const isTel = item.contact_method === 'tel' || item.contact_method === 'phone';
              const isEmail = item.contact_method === 'email' || item.is_demo;

              return (
                <li key={item.id} className="rounded-lg border border-[#E5DDD0] bg-white p-5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h2 className="font-serif text-xl font-bold text-[#1C1917]">{item.name}</h2>
                      <p className="mt-0.5 text-xs font-semibold uppercase tracking-wider text-[#8A8177]">
                        Category: {item.category}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                        item.is_demo
                          ? 'bg-[#F3E6EA] text-[#73223A]'
                          : item.verified_at
                            ? 'bg-[#E4ECE6] text-[#2F5A3D]'
                            : 'bg-[#F2EAD8] text-[#6E562A]'
                      }`}
                    >
                      {item.is_demo
                        ? 'Demo/Mock recipient'
                        : item.verified_at
                          ? 'Verified'
                          : 'Unverified Placeholder'}
                    </span>
                  </div>

                  {item.description ? (
                    <p className="mt-3 text-sm leading-relaxed text-[#5C554E]">
                      {item.description}
                    </p>
                  ) : null}

                  <div className="mt-3 space-y-1 text-xs text-[#6E675F]">
                    <p>
                      <strong>Last verified:</strong> {verifiedLabel}
                    </p>
                    {item.languages?.length ? (
                      <p>
                        <strong>Languages:</strong> {item.languages.join(', ')}
                      </p>
                    ) : null}
                  </div>

                  <div className="mt-4">
                    {isTel && item.contact_value ? (
                      <a
                        href={`tel:${item.contact_value.replace(/[^+\d]/g, '')}`}
                        className="inline-flex min-h-11 items-center rounded-md border border-[#73223A] px-4 py-2 text-sm font-semibold text-[#73223A] hover:bg-[#F3E6EA]"
                      >
                        Call {item.contact_value}
                      </a>
                    ) : isEmail && item.contact_value ? (
                      <a
                        href={`mailto:${item.contact_value}`}
                        className="inline-flex min-h-11 items-center rounded-md border border-[#73223A] px-4 py-2 text-sm font-semibold text-[#73223A] hover:bg-[#F3E6EA]"
                      >
                        Email {item.contact_value}
                      </a>
                    ) : (
                      <p className="rounded-md border border-[#E5DDD0] bg-[#FAF7F2] px-3 py-2 text-xs text-[#5C554E]">
                        {item.contact_value || 'No verified contact channel configured yet.'}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </main>
    </div>
  );
}
