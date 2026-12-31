
import { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const tabs = [
  { path: '/', label: 'Home', end: true },
  { path: '/certificates', label: 'Certificates' },
  { path: '/add', label: 'Add' },
  { path: '/dashboard', label: 'Dashboard' },
];

export default function Navbar({ counts }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const linkClass = ({ isActive }) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition ${
      isActive
        ? 'bg-teal-50 text-teal-700'
        : 'text-slate-600 hover:bg-slate-100 hover:text-teal-700'
    }`;

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = async () => {
    try {
      await logout();
      closeMenu();
      navigate('/');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white shadow-sm">
      <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">

        {/* Logo */}
        <Link
          to="/"
          onClick={closeMenu}
          className="shrink-0 text-2xl font-bold tracking-tight text-teal-700"
        >
          CertVault
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden flex-1 items-center justify-center gap-1 md:flex">
          {tabs
            .filter((tab) =>
              user ? true : tab.path === '/'
            )
            .map((tab) => (
              <NavLink
                key={tab.path}
                to={tab.path}
                end={tab.end}
                className={linkClass}
              >
                {tab.label}

                {tab.path === '/certificates' &&
                  counts &&
                  counts.soon + counts.expired > 0 && (
                    <span className="ml-1.5 rounded-full bg-red-100 px-1.5 py-0.5 text-xs text-red-700">
                      {counts.soon + counts.expired}
                    </span>
                  )}
              </NavLink>
            ))}
        </nav>

        {/* Desktop authentication */}
        <div className="hidden shrink-0 items-center gap-3 md:flex">
          {user ? (
            <>
              <span className="text-sm font-medium text-slate-600">
                Hi, {user.name}
              </span>

              <button
                onClick={handleLogout}
                className="rounded-lg bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-100"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink
                to="/login"
                className={linkClass}
              >
                Login
              </NavLink>

              <NavLink
                to="/register"
                className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-800"
              >
                Register
              </NavLink>
            </>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          className="rounded-lg border border-slate-200 px-3 py-2 text-slate-700 md:hidden"
        >
          {menuOpen ? '✕' : '☰'}
        </button>
      </div>

      {/* Mobile navigation */}
      {menuOpen && (
        <nav className="flex flex-col gap-2 border-t border-slate-200 bg-white p-4 md:hidden">

          {tabs
            .filter((tab) =>
              user ? true : tab.path === '/'
            )
            .map((tab) => (
              <NavLink
                key={tab.path}
                to={tab.path}
                end={tab.end}
                onClick={closeMenu}
                className={linkClass}
              >
                {tab.label}
              </NavLink>
            ))}

          <div className="flex flex-col gap-3 border-t border-slate-100 pt-3">
            {user ? (
              <>
                <span className="text-sm font-medium text-slate-600">
                  Logged in as {user.name}
                </span>

                <button
                  onClick={handleLogout}
                  className="rounded-lg bg-red-50 px-4 py-2 text-sm font-semibold text-red-600"
                >
                  Logout
                </button>
              </>
            ) : (
              <div className="flex gap-2">
                <Link
                  to="/login"
                  onClick={closeMenu}
                  className="flex-1 rounded-lg border border-teal-700 px-4 py-2 text-center text-sm font-semibold text-teal-700"
                >
                  Login
                </Link>

                <Link
                  to="/register"
                  onClick={closeMenu}
                  className="flex-1 rounded-lg bg-teal-700 px-4 py-2 text-center text-sm font-semibold text-white"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
