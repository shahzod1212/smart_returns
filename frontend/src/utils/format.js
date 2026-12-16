export function formatDate(value) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatDateTime(value) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatMoney(value) {
  if (value === null || value === undefined) return '-';
  return `${new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(Number(value))} KZT`;
}

export function formatPercent(value) {
  if (value === null || value === undefined) return '-';
  return `${Number(value).toFixed(1)}%`;
}

export function formatHours(value) {
  if (value === null || value === undefined) return '-';
  return `${Number(value).toFixed(1)} h`;
}
