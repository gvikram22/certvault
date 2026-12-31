
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const empty = {
  name: '',
  holder: '',
  issuer: '',
  issued: '',
  expires: '',
};

export default function AddCertificate() {
  const navigate = useNavigate();
  const { accessToken } = useAuth();

  const [form, setForm] = useState(empty);
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const change = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });

    setError('');
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.name.trim() || !form.holder.trim()) {
      setError('Name and holder are required.');
      return;
    }

    if (
      form.issued &&
      form.expires &&
      form.expires < form.issued
    ) {
      setError('Expiry must be after the issue date.');
      return;
    }

    if (file && file.size > 5 * 1024 * 1024) {
      setError('File size must not exceed 5 MB.');
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();

      formData.append('name', form.name);
      formData.append('holder', form.holder);
      formData.append('issuer', form.issuer);
      formData.append('issued', form.issued);
      formData.append('expires', form.expires);

      if (file) {
        formData.append('certificateFile', file);
      }

      await api.post('/certificates', formData, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      setForm(empty);
      setFile(null);

      navigate('/certificates');

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Failed to add certificate. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const input = 'w-full rounded-lg border px-3 py-2';
  const label = 'mb-1 block text-sm text-slate-600';

  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">
        Add a certificate
      </h1>

      <form
        onSubmit={submit}
        className="grid gap-4 rounded-xl border bg-white p-5 sm:grid-cols-2"
      >
        <div className="sm:col-span-2">
          <label className={label}>
            Certificate name *
          </label>

          <input
            name="name"
            value={form.name}
            onChange={change}
            className={input}
            required
          />
        </div>

        <div>
          <label className={label}>Holder *</label>

          <input
            name="holder"
            value={form.holder}
            onChange={change}
            className={input}
            required
          />
        </div>

        <div>
          <label className={label}>Issued by</label>

          <input
            name="issuer"
            value={form.issuer}
            onChange={change}
            className={input}
          />
        </div>

        <div>
          <label className={label}>Issue date</label>

          <input
            type="date"
            name="issued"
            value={form.issued}
            onChange={change}
            className={input}
          />
        </div>

        <div>
          <label className={label}>Expiry date</label>

          <input
            type="date"
            name="expires"
            value={form.expires}
            onChange={change}
            className={input}
          />
        </div>

        {/* Certificate file upload */}
        <div className="sm:col-span-2">
          <label className={label}>
            Certificate file (PDF or image)
          </label>

          <input
            type="file"
            accept=".pdf,.jpg,.jpeg,.png,.webp"
            onChange={(e) => {
              setFile(e.target.files[0] || null);
              setError('');
            }}
            className={input}
          />

          {file && (
            <p className="mt-2 text-sm text-green-600">
              Selected file: {file.name}
            </p>
          )}

          <p className="mt-1 text-xs text-slate-400">
            Supported formats: PDF, JPG, PNG, WEBP. Maximum size: 5 MB.
          </p>
        </div>

        {error && (
          <p className="text-sm text-red-600 sm:col-span-2">
            {error}
          </p>
        )}

        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-teal-700 px-5 py-2.5 font-semibold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Saving...' : 'Save certificate'}
          </button>
        </div>
      </form>
    </>
  );
}
