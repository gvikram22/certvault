
import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';

import { getStatus, statusColor, formatDate } from '../utils.js';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const SERVER_URL = 'http://localhost:5000';

export default function Certificates() {
  const { accessToken } = useAuth();
  const location = useLocation();

  const [certs, setCerts] = useState([]);
  const [filter, setFilter] = useState(
    location.state?.filter || 'all'
  );
  const [search, setSearch] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Update filter when navigating from Dashboard
  useEffect(() => {
    if (location.state?.filter) {
      setFilter(location.state.filter);
    }
  }, [location.state]);

  // Fetch certificates
  useEffect(() => {
    const fetchCertificates = async () => {
      if (!accessToken) {
        setCerts([]);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError('');

        const response = await api.get('/certificates');

        const certificates =
          response.data.certificates || response.data;

        setCerts(
          Array.isArray(certificates) ? certificates : []
        );
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Failed to load certificates.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchCertificates();
  }, [accessToken]);

  // Delete certificate
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this certificate?'
    );

    if (!confirmed) return;

    try {
      await api.delete(`/certificates/${id}`);

      setCerts((prev) =>
        prev.filter((cert) => cert._id !== id)
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Failed to delete certificate.'
      );
    }
  };

  // Search and filter
  const shown = certs.filter((c) => {
    const status = getStatus(c).key;

    if (
      filter === 'attention'
        ? status === 'valid'
        : filter !== 'all' && status !== filter
    ) {
      return false;
    }

    const text = `${c.name} ${c.holder} ${c.issuer}`.toLowerCase();

    return text.includes(search.toLowerCase());
  });

  if (loading) {
    return (
      <p className="py-8 text-center text-slate-500">
        Loading certificates...
      </p>
    );
  }

  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">
        Certificates
      </h1>

      <div className="mb-4 flex gap-2">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, holder or issuer"
          className="flex-1 rounded-lg border bg-white px-3 py-2"
        />

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="rounded-lg border bg-white px-3 py-2"
        >
          <option value="all">All</option>
          <option value="valid">Valid</option>
          <option value="soon">Expiring soon</option>
          <option value="expired">Expired</option>
          <option value="attention">Needs attention</option>
        </select>
      </div>

      {error && (
        <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {shown.length === 0 && (
        <p className="py-8 text-center text-slate-500">
          No certificates found.
        </p>
      )}

      {shown.map((c) => {
        const status = getStatus(c);

        const fileUrl = c.fileUrl
          ? `${SERVER_URL}${c.fileUrl}`
          : '';

        return (
          <div
            key={c._id}
            className="mb-3 rounded-xl border bg-white p-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-semibold">{c.name}</h3>

                <p className="text-sm text-slate-500">
                  {c.holder}
                  {c.issuer && ` · ${c.issuer}`}
                </p>
              </div>

              <span
                className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusColor[status.key]}`}
              >
                {status.label}
              </span>
            </div>

            <p className="mt-1 text-sm text-slate-500">
              Issued {formatDate(c.issued)} · Expires {formatDate(c.expires)}
            </p>

            {fileUrl ? (
              <div className="mt-3 flex gap-4">
                <a
                  href={fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-medium text-teal-700 hover:underline"
                >
                  View Certificate
                </a>

                <a
                  href={fileUrl}
                  download
                  className="text-sm font-medium text-teal-700 hover:underline"
                >
                  Download Certificate
                </a>
              </div>
            ) : (
              <p className="mt-3 text-xs text-slate-400">
                No certificate file uploaded.
              </p>
            )}

            <button
              onClick={() => handleDelete(c._id)}
              className="mt-3 block text-sm font-medium text-red-600 hover:underline"
            >
              Delete
            </button>
          </div>
        );
      })}
    </>
  );
}
