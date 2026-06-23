export function formatNum(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return String(value ?? '—');
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

export function formatMoney(value) {
  return `${formatNum(value)} ₸`;
}

export function formatDateTime(value) {
  if (!value) return '—';
  return new Date(value).toLocaleString('ru-RU', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}
