import { useEffect, useState } from 'react';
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
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <Masthead />

      <main className="mx-auto max-w-4xl px-4 py-8 font-sans">
        <h2 className="font-serif text-2xl font-bold text-stone-900">Support Directory</h2>
        <p
          role="note"
          className="mt-2 border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950"
        >
          <strong>Important notice:</strong> Service availability can change. Entries marked as
          placeholders have not yet been verified and must be checked before use.
        </p>

        {loading ? (
          <p className="mt-6 text-sm text-stone-600" role="status">
            Loading directory...
          </p>
        ) : error ? (
          <p role="alert" className="mt-6 border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800">
            {error}
          </p>
        ) : referrals.length === 0 ? (
          <p className="mt-6 border border-stone-300 bg-white p-5 text-sm text-stone-700">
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
                <li key={item.id} className="border border-stone-300 bg-white p-5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="font-serif text-lg font-bold text-stone-900">{item.name}</h3>
                      <p className="mt-0.5 text-xs uppercase tracking-wide text-stone-600">
                        Category: {item.category}
                      </p>
                    </div>
                    <span
                      className={`rounded px-2 py-1 text-xs font-medium ${
                        item.is_demo
                          ? 'bg-sky-100 text-sky-900'
                          : item.verified_at
                            ? 'bg-emerald-100 text-emerald-900'
                            : 'bg-amber-100 text-amber-900'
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
                    <p className="mt-3 text-sm leading-relaxed text-stone-700">
                      {item.description}
                    </p>
                  ) : null}

                  <div className="mt-3 space-y-1 text-xs text-stone-600">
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
                        className="inline-flex min-h-11 items-center border border-stone-900 px-4 py-2 text-sm font-medium text-stone-900 hover:bg-stone-100"
                      >
                        Call {item.contact_value}
                      </a>
                    ) : isEmail && item.contact_value ? (
                      <a
                        href={`mailto:${item.contact_value}`}
                        className="inline-flex min-h-11 items-center border border-stone-900 px-4 py-2 text-sm font-medium text-stone-900 hover:bg-stone-100"
                      >
                        Email {item.contact_value}
                      </a>
                    ) : (
                      <p className="border border-stone-200 bg-stone-50 px-3 py-2 text-xs text-stone-700">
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
