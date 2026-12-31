
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getStatus, statusColor } from '../utils.js';
import api from '../services/api';

function Card({ label, value, color, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-xl border-t-4 bg-white p-4 text-left shadow-sm hover:shadow ${color}`}
    >
      <p className="text-3xl font-bold">{value}</p>
      <p className="text-sm text-slate-500">{label}</p>
    </button>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();

  const [certs, setCerts] = useState([]);
  const [counts, setCounts] = useState({
    total: 0,
    valid: 0,
    soon: 0,
    expired: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const openList = (filter) => {
    navigate('/certificates', {
      state: { filter },
    });
  };

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        setError('');

        const [certificatesResponse, statsResponse] =
          await Promise.all([
            api.get('/certificates'),
            api.get('/certificates/stats'),
          ]);

        const certificates =
          certificatesResponse.data.certificates ||
          certificatesResponse.data;

        const stats =
          statsResponse.data.stats ||
          statsResponse.data;

        setCerts(
          Array.isArray(certificates) ? certificates : []
        );

        setCounts({
          total: stats.total || 0,
          valid: stats.valid || 0,
          soon: stats.soon || 0,
          expired: stats.expired || 0,
        });

      } catch (err) {
        console.error('Dashboard error:', err);

        setError(
          err.response?.data?.message ||
          'Failed to load dashboard data.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const needAttention = certs
    .filter((c) => getStatus(c).key !== 'valid')
    .sort((a, b) => {
      if (!a.expires) return 1;
      if (!b.expires) return -1;

      return new Date(a.expires) - new Date(b.expires);
    });

  if (loading) {
    return (
      <p className="py-10 text-center text-slate-500">
        Loading dashboard...
      </p>
    );
  }

  if (error) {
    return (
      <p className="rounded-lg bg-red-50 p-4 text-center text-red-700">
        {error}
      </p>
    );
  }

  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">
        Dashboard
      </h1>

      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Card
          label="Total"
          value={counts.total}
          color="border-teal-600"
          onClick={() => openList('all')}
        />

        <Card
          label="Valid"
          value={counts.valid}
          color="border-green-500"
          onClick={() => openList('valid')}
        />

        <Card
          label="Expiring soon"
          value={counts.soon}
          color="border-amber-500"
          onClick={() => openList('soon')}
        />

        <Card
          label="Expired"
          value={counts.expired}
          color="border-red-500"
          onClick={() => openList('expired')}
        />
      </div>

      <div className="rounded-xl border bg-white p-4">
        <h2 className="mb-3 font-semibold">
          Needs attention
        </h2>

        {needAttention.length === 0 && (
          <p className="text-sm text-slate-500">
            Nothing is expired or expiring soon.
          </p>
        )}

        {needAttention.map((c) => {
          const status = getStatus(c);

          return (
            <div
              key={c._id}
              className="flex items-center justify-between border-t py-2.5 first:border-t-0"
            >
              <div>
                <p className="font-medium">{c.name}</p>
                <p className="text-sm text-slate-500">
                  {c.holder}
                </p>
              </div>

              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusColor[status.key]}`}
              >
                {status.label}
              </span>
            </div>
          );
        })}
      </div>
    </>
  );
}
