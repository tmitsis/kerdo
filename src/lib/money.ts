/** 642000 → "€6.420" ,  24860 → "€248,60" */
export function money(cents: number, opts: { sign?: boolean } = {}): string {
  const neg = cents < 0;
  const abs = Math.abs(cents) / 100;
  const hasDecimals = Math.round(abs * 100) % 100 !== 0;
  const [int, dec] = abs.toFixed(hasDecimals ? 2 : 0).split('.');
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const body = dec ? `${grouped},${dec}` : grouped;
  const sign = neg ? '−' : opts.sign ? '+' : '';
  return `${sign}€${body}`;
}

/** What the user types → cents. "248,60" → 24860, "8.000" → 800000, "abc" → null */
export function parseMoney(text: string): number | null {
  let t = text.replace(/[€\s]/g, '');
  if (!t) return null;
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
  const n = Number(t);
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) : null;
}

/** Today as "YYYY-MM-DD", in the phone's local time */
export function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}