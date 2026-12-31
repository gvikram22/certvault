// Works out if a certificate is valid, expiring soon (30 days) or expired
export function getStatus(cert) {
  if (!cert.expires) return { key: 'valid', label: 'No expiry' };

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const days = Math.round((new Date(cert.expires + 'T00:00:00') - today) / 86400000);

  if (days < 0) return { key: 'expired', label: `Expired ${-days} days ago` };
  if (days <= 30) return { key: 'soon', label: `Expires in ${days} days` };
  return { key: 'valid', label: 'Valid' };
}

// Tailwind classes for each status
export const statusColor = {
  valid: 'bg-green-100 text-green-800',
  soon: 'bg-amber-100 text-amber-800',
  expired: 'bg-red-100 text-red-800',
};

export function formatDate(d) {
  if (!d) return '—';
  return new Date(d + 'T00:00:00').toLocaleDateString(undefined, {
    year: 'numeric', month: 'short', day: 'numeric',
  });
}
