import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Masthead from '../components/Masthead.jsx';
import { api } from '../api/client.js';

export default function AccountPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .get('/api/me')
      .then((data) => {
        if (active) setCurrentUser(data.user);
      })
      .catch(() => {
        if (active) setCurrentUser(null);
      })
      .finally(() => {
        if (active) setCheckingSession(false);
      });

    return () => {
      active = false;
    };
  }, []);

  function switchMode(nextMode) {
    setMode(nextMode);
    setError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (mode === 'register' && password.length < 10) {
      setError('Could not create account');
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      await api.post(endpoint, { identifier, password });
      navigate('/dashboard', { replace: true });
    } catch {
      setError(mode === 'login' ? 'Invalid credentials' : 'Could not create account');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLogout() {
    setError('');
    try {
      await api.post('/api/auth/logout');
      setCurrentUser(null);
    } catch {
      setError('Could not sign out');
    }
  }

  async function handleDeleteAccount() {
    if (!window.confirm('Delete your account and all saved records permanently?')) {
      return;
    }
    setError('');
    try {
      await api.delete('/api/me');
      setCurrentUser(null);
      navigate('/', { replace: true });
    } catch {
      setError('Could not delete account');
    }
  }

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1C1917]">
      <Masthead />

      <main className="mx-auto max-w-md px-4 py-10">
        <div className="rounded-lg border border-[#E5DDD0] bg-white p-6 shadow-xs sm:p-7">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#73223A]">
            Private Workspace Access
          </p>
          <h1 className="mt-1 font-serif text-2xl font-bold text-[#1C1917]">
            {currentUser ? 'Your Account' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </h1>

          {checkingSession ? (
            <p className="mt-4 text-sm text-[#6E675F]" role="status">
              Checking session...
            </p>
          ) : currentUser ? (
            <div className="mt-4 space-y-4">
              <p className="text-sm text-[#5C554E]">
                Signed in as <strong className="text-[#1C1917]">{currentUser.identifier}</strong>.
              </p>

              <div className="flex flex-col gap-3">
                <Link
                  to="/dashboard"
                  className="inline-flex min-h-11 w-full items-center justify-center rounded-md bg-[#73223A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#5B192D]"
                >
                  Open Private Workspace →
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="min-h-11 w-full rounded-md border border-[#D8CFC0] bg-white px-4 py-2 text-sm font-medium text-[#1C1917] hover:bg-[#F4EFE6]"
                >
                  Sign Out
                </button>
                <button
                  type="button"
                  onClick={handleDeleteAccount}
                  className="min-h-11 w-full rounded-md border border-[#E2B4BE] px-4 py-2 text-sm font-medium text-[#73223A] hover:bg-[#F3E6EA]"
                >
                  Delete Account Permanently
                </button>
              </div>
            </div>
          ) : (
            <>
              <div
                role="tablist"
                aria-label="Account mode"
                className="mt-4 grid grid-cols-2 rounded-md border border-[#E5DDD0] bg-[#F4EFE6] p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'login'}
                  onClick={() => switchMode('login')}
                  className={`min-h-11 rounded px-3 py-2 text-sm font-semibold transition-colors ${
                    mode === 'login'
                      ? 'bg-[#73223A] text-white'
                      : 'text-[#5C554E] hover:text-[#1C1917]'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'register'}
                  onClick={() => switchMode('register')}
                  className={`min-h-11 rounded px-3 py-2 text-sm font-semibold transition-colors ${
                    mode === 'register'
                      ? 'bg-[#73223A] text-white'
                      : 'text-[#5C554E] hover:text-[#1C1917]'
                  }`}
                >
                  Create Account
                </button>
              </div>

              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="identifier"
                    className="block text-sm font-medium text-[#1C1917]"
                  >
                    Username or email
                  </label>
                  <input
                    id="identifier"
                    name="identifier"
                    type="text"
                    required
                    autoComplete="username"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    className="mt-1 min-h-11 w-full rounded-md border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm text-[#1C1917] focus:border-[#73223A] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="password"
                    className="block text-sm font-medium text-[#1C1917]"
                  >
                    Password {mode === 'register' ? '(min 10 characters)' : ''}
                  </label>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    required
                    minLength={mode === 'register' ? 10 : 1}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="mt-1 min-h-11 w-full rounded-md border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm text-[#1C1917] focus:border-[#73223A] focus:bg-white focus:outline-none"
                  />
                </div>

                {error ? (
                  <p role="alert" className="rounded-md border border-[#E2B4BE] bg-[#F3E6EA] px-3 py-2 text-sm text-[#73223A]">
                    {error}
                  </p>
                ) : null}

                <button
                  type="submit"
                  disabled={submitting}
                  className="min-h-11 w-full rounded-md bg-[#73223A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#5B192D] disabled:opacity-60"
                >
                  {submitting
                    ? 'Please wait...'
                    : mode === 'login'
                      ? 'Sign In'
                      : 'Create Account'}
                </button>
              </form>
            </>
          )}

          <p className="mt-5 border-t border-[#EFEAE2] pt-4 text-xs leading-relaxed text-[#6E675F]">
            Privacy note: Accounts collect only a username or email and password—never your name,
            phone, or location. Evidence image files stay in your browser.{' '}
            <Link to="/privacy" className="font-semibold text-[#73223A] underline">
              Read full privacy details
            </Link>
            .
          </p>
        </div>
      </main>
    </div>
  );
}
