
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function Home() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();

  const [counts, setCounts] = useState({
    total: 0,
    valid: 0,
    soon: 0,
    expired: 0,
  });

  useEffect(() => {
    if (!user || authLoading) return;

    const fetchStats = async () => {
      try {
        const response = await api.get('/certificates/stats');
        const stats = response.data.stats || response.data;

        setCounts({
          total: stats.total || 0,
          valid: stats.valid || 0,
          soon: stats.soon || 0,
          expired: stats.expired || 0,
        });
      } catch (error) {
        console.error('Failed to load certificate statistics:', error);
      }
    };

    fetchStats();
  }, [user, authLoading]);

  const stats = [
    {
      label: 'Total Certificates',
      value: counts.total,
      description: 'All your certificates',
      icon: '▤',
      color: 'border-teal-100 bg-teal-50/70 text-teal-700',
      filter: 'all',
    },
    {
      label: 'Valid',
      value: counts.valid,
      description: 'Currently active',
      icon: '✓',
      color: 'border-emerald-100 bg-emerald-50/70 text-emerald-700',
      filter: 'valid',
    },
    {
      label: 'Expiring Soon',
      value: counts.soon,
      description: 'Within 30 days',
      icon: '◷',
      color: 'border-amber-100 bg-amber-50/70 text-amber-700',
      filter: 'soon',
    },
    {
      label: 'Expired',
      value: counts.expired,
      description: 'Needs your attention',
      icon: '!',
      color: 'border-red-100 bg-red-50/70 text-red-700',
      filter: 'expired',
    },
  ];

  const shortcuts = [
    {
      title: 'View All Certificates',
      description: 'Browse and manage your certificates',
      icon: '▤',
      path: '/certificates',
    },
    {
      title: 'Add New Certificate',
      description: 'Save a new certificate',
      icon: '+',
      path: '/add',
    },
    {
      title: 'Dashboard',
      description: 'View insights and statistics',
      icon: '▦',
      path: '/dashboard',
    },
  ];

  return (
    <div className="space-y-10 pb-8">

      {/* Hero */}
      <section className="grid items-center gap-8 overflow-hidden rounded-3xl border border-teal-100 bg-gradient-to-br from-white via-teal-50 to-cyan-50 p-6 sm:p-10 lg:grid-cols-2 lg:p-12">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-teal-100 bg-white px-4 py-2 text-sm font-semibold text-teal-700 shadow-sm">
            <span>✓</span>
            Your Certificates, Always Safe
          </span>

          <h1 className="mt-6 text-4xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl">
            Manage Your
            <span className="block text-teal-600">
              Certificates
            </span>
            with Confidence
          </h1>

          <p className="mt-5 max-w-lg text-base leading-7 text-slate-600 sm:text-lg">
            Keep your certificates organized in one place.
            Track expiry dates, find important documents quickly,
            and stay up to date.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <button
              onClick={() => navigate(user ? '/certificates' : '/login')}
              className="rounded-xl bg-teal-700 px-6 py-3 font-semibold text-white shadow-md shadow-teal-700/20 transition hover:-translate-y-0.5 hover:bg-teal-800"
            >
              View Certificates →
            </button>

            <button
              onClick={() => navigate(user ? '/add' : '/register')}
              className="rounded-xl border border-teal-200 bg-white px-6 py-3 font-semibold text-teal-700 transition hover:bg-teal-50"
            >
              + Add Certificate
            </button>
          </div>
        </div>

        {/* Visual panel */}
        <div className="relative flex min-h-64 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-teal-100/70 to-cyan-100/50 p-6 sm:min-h-80">
          <div className="absolute right-8 top-6 h-32 w-32 rounded-full bg-white/40 blur-2xl" />
          <div className="absolute bottom-4 left-4 h-28 w-28 rounded-full bg-teal-300/20 blur-xl" />

          <div className="relative w-full max-w-sm rotate-[-2deg] rounded-2xl border border-white bg-white p-6 shadow-xl sm:p-8">
            <div className="flex items-center justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-100 text-2xl text-teal-700">
                ▤
              </div>
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
                VERIFIED
              </span>
            </div>

            <div className="mt-6 space-y-3">
              <div className="h-3 w-3/4 rounded-full bg-slate-200" />
              <div className="h-2.5 w-full rounded-full bg-slate-100" />
              <div className="h-2.5 w-5/6 rounded-full bg-slate-100" />
              <div className="h-2.5 w-2/3 rounded-full bg-slate-100" />
            </div>

            <div className="mt-6 flex items-center gap-3 border-t border-slate-100 pt-5">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-teal-600 text-2xl font-bold text-white">
                ✓
              </span>
              <div>
                <p className="font-bold text-slate-800">
                  Certificate secured
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Organized and easy to access
                </p>
              </div>
            </div>
          </div>

          <div className="absolute bottom-5 right-5 rounded-xl border border-white bg-white/90 px-4 py-3 shadow-lg">
            <p className="text-xs text-slate-500">Your certificate vault</p>
            <p className="mt-1 font-bold text-teal-700">
              {counts.total} documents
            </p>
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section>
        <div className="mb-5">
          <h2 className="text-2xl font-bold text-slate-900">
            Your Overview
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Keep track of your certificate status at a glance.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <button
              key={stat.label}
              onClick={() =>
                navigate('/certificates', {
                  state: { filter: stat.filter },
                })
              }
              className={`rounded-2xl border p-5 text-left transition hover:-translate-y-1 hover:shadow-lg ${stat.color}`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold">
                  {stat.label}
                </span>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/80 text-xl font-bold shadow-sm">
                  {stat.icon}
                </span>
              </div>

              <p className="mt-5 text-3xl font-extrabold text-slate-900">
                {stat.value}
              </p>

              <p className="mt-1 text-sm text-slate-600">
                {stat.description}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Quick access */}
      <section>
        <div className="mb-5">
          <h2 className="text-2xl font-bold text-slate-900">
            Quick Access
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            What would you like to do today?
          </p>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          {shortcuts.map((item) => (
            <button
              key={item.path}
              onClick={() => navigate(user ? item.path : '/login')}
              className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-1 hover:border-teal-200 hover:shadow-lg"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-2xl font-bold text-teal-700 transition group-hover:bg-teal-700 group-hover:text-white">
                {item.icon}
              </span>

              <span className="min-w-0 flex-1">
                <span className="block font-bold text-slate-800">
                  {item.title}
                </span>
                <span className="mt-1 block text-sm leading-5 text-slate-500">
                  {item.description}
                </span>
              </span>

              <span className="text-xl text-slate-400 transition group-hover:translate-x-1 group-hover:text-teal-700">
                →
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="flex flex-col justify-between gap-2 border-t border-slate-200 pt-5 text-sm text-slate-500 sm:flex-row">
        <p>© {new Date().getFullYear()} CertVault. Keep your world certified.</p>
        <p>Secure · Simple · Reliable</p>
      </footer>
    </div>
  );
}
