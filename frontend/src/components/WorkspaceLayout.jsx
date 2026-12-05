import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';

const WORKSPACE_NAV = [
  { to: '/dashboard', label: 'Overview', icon: 'grid' },
  { to: '/incidents', label: 'My Incidents', icon: 'list' },
  { to: '/incidents/new', label: 'Report an Incident', icon: 'plus' },
  { to: '/evidence', label: 'Evidence', icon: 'shield' },
  { to: '/reports', label: 'My Reports', icon: 'doc' },
  { to: '/support', label: 'Find Support', icon: 'heart' },
];

function NavIcon({ name }) {
  switch (name) {
    case 'grid':
      return (
        <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4 shrink-0" aria-hidden="true">
          <rect x="3" y="3" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.6" />
          <rect x="11" y="3" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.6" />
          <rect x="3" y="11" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.6" />
          <rect x="11" y="11" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      );
    case 'list':
      return (
        <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4 shrink-0" aria-hidden="true">
          <path d="M4 6h12M4 10h12M4 14h8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'plus':
      return (
        <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4 shrink-0" aria-hidden="true">
          <path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'shield':
      return (
        <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4 shrink-0" aria-hidden="true">
          <path
            d="M10 2.5L4 5v4.8c0 3.7 2.5 6.8 6 7.7 3.5-.9 6-4 6-7.7V5l-6-2.5z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'doc':
      return (
        <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4 shrink-0" aria-hidden="true">
          <path
            d="M6 3h6l3 3v11H6V3z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M8.5 9.5h4M8.5 12.5h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'heart':
      return (
        <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4 shrink-0" aria-hidden="true">
          <path
            d="M10 16.5s-5.5-3.6-5.5-7.7A3.2 3.2 0 0 1 10 6.5a3.2 3.2 0 0 1 5.5 2.3c0 4.1-5.5 7.7-5.5 7.7z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      );
    default:
      return null;
  }
}

export default function WorkspaceLayout({ user, children }) {
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const initial = (user?.identifier || 'M').trim().charAt(0).toUpperCase();

  async function handleSignOut() {
    try {
      await api.post('/api/auth/logout');
    } finally {
      navigate('/', { replace: true });
    }
  }

  function renderNavLinks(onClickItem) {
    return (
      <div className="space-y-1">
        {WORKSPACE_NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/incidents'}
            onClick={onClickItem}
            className={({ isActive }) =>
              `flex min-h-11 items-center gap-3 rounded-r-lg px-3 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? 'border-l-3 border-[#73223A] bg-[#EFE3E7] text-[#73223A]'
                  : 'text-[#4F4942] hover:bg-[#EAE3D7] hover:text-[#1C1917]'
              }`
            }
          >
            <NavIcon name={item.icon} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1C1917] md:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:shrink-0 md:flex-col md:justify-between md:border-r md:border-[#E5DDD0] md:bg-[#F4EFE6] md:p-5">
        <div>
          <div className="border-b border-[#E5DDD0] pb-4">
            <Link to="/" className="font-serif text-2xl font-bold tracking-tight text-[#1C1917] hover:text-[#73223A]">
              Miskir
            </Link>
            <p className="mt-0.5 text-[11px] font-medium uppercase tracking-widest text-[#6E675F]">
              Private Space
            </p>
          </div>

          <div className="mt-6">
            <p className="px-3 text-[11px] font-semibold uppercase tracking-widest text-[#8A8177]">
              Your Workspace
            </p>
            <nav aria-label="Workspace navigation" className="mt-2">
              {renderNavLinks()}
            </nav>
          </div>
        </div>

        <div className="space-y-1 border-t border-[#E5DDD0] pt-4 text-sm">
          <Link
            to="/settings"
            className="flex min-h-11 items-center gap-2 rounded-lg px-3 py-2 text-[#4F4942] hover:bg-[#EAE3D7] hover:text-[#1C1917]"
          >
            Account &amp; Privacy
          </Link>
          <Link
            to="/privacy"
            className="flex min-h-11 items-center gap-2 rounded-lg px-3 py-2 text-[#4F4942] hover:bg-[#EAE3D7] hover:text-[#1C1917]"
          >
            Help &amp; Privacy
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[#4F4942] hover:bg-[#EAE3D7] hover:text-[#73223A]"
          >
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Top Bar + Drawer */}
      <div className="border-b border-[#E5DDD0] bg-[#F4EFE6] md:hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <Link to="/dashboard" className="font-serif text-2xl font-bold text-[#1C1917]">
            Miskir
          </Link>
          <button
            type="button"
            aria-expanded={mobileOpen}
            aria-label="Toggle workspace menu"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-[#D8CFC0] bg-white px-3 text-[#1C1917]"
          >
            <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {mobileOpen ? (
          <nav aria-label="Mobile workspace navigation" className="border-t border-[#E5DDD0] bg-[#F4EFE6] px-4 py-3 space-y-3">
            {renderNavLinks(() => setMobileOpen(false))}
            <div className="flex flex-wrap gap-2 border-t border-[#E5DDD0] pt-3 text-xs">
              <Link
                to="/settings"
                onClick={() => setMobileOpen(false)}
                className="inline-flex min-h-11 items-center rounded-lg border border-[#D8CFC0] bg-white px-3 py-2 text-[#4F4942]"
              >
                Account &amp; Privacy
              </Link>
              <Link
                to="/privacy"
                onClick={() => setMobileOpen(false)}
                className="inline-flex min-h-11 items-center rounded-lg border border-[#D8CFC0] bg-white px-3 py-2 text-[#4F4942]"
              >
                Help
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex min-h-11 items-center rounded-lg border border-[#D8CFC0] bg-white px-3 py-2 text-[#73223A]"
              >
                Sign Out
              </button>
            </div>
          </nav>
        ) : null}
      </div>

      {/* Main Content */}
      <div className="flex-1">
        <div className="mx-auto max-w-5xl px-4 py-6 sm:px-8 sm:py-8">
          <div className="mb-4 flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-widest text-[#8A8177]">
              Your Private Workspace
            </span>
            <Link
              to="/settings"
              title="Account settings"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E5DDD0] bg-[#F4EFE6] text-xs font-semibold text-[#1C1917] hover:border-[#73223A]"
            >
              {initial}
            </Link>
          </div>

          {children}
        </div>
      </div>
    </div>
  );
}
