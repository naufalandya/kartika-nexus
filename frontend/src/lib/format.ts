export const timeWib = (iso: string) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '--:--:--';
  return d.toLocaleTimeString('id-ID', { hour12: false, timeZone: 'Asia/Jakarta' });
};

export const dateWib = (iso: string) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
};

export const pct = (n: number) => `${Math.round(n * 100)}%`;

export const matches = (needle: string, ...fields: (string | undefined)[]) => {
  const q = needle.toLowerCase().trim();
  if (!q) return true;
  return fields.some((f) => (f || '').toLowerCase().includes(q));
};
