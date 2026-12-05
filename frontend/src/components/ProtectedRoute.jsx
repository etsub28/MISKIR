import { useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { api } from '../api/client.js';

export default function ProtectedRoute({ children }) {
  const location = useLocation();
  const [state, setState] = useState({ loading: true, user: null });

  useEffect(() => {
    let active = true;
    api
      .get('/api/me')
      .then((data) => {
        if (active) setState({ loading: false, user: data.user });
      })
      .catch(() => {
        if (active) setState({ loading: false, user: null });
      });

    return () => {
      active = false;
    };
  }, []);

  if (state.loading) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12 font-sans text-sm text-stone-600" role="status">
        Checking session...
      </main>
    );
  }

  if (!state.user) {
    return <Navigate to="/account" replace state={{ from: location.pathname }} />;
  }

  return children || <Outlet context={{ user: state.user }} />;
}
