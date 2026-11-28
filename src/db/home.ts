import type { SQLiteDatabase } from 'expo-sqlite';

/** Profit of a period = money received − (expenses + daily wages) */
export async function periodTotals(db: SQLiteDatabase, from: string, to: string) {
  const r = await db.getFirstAsync<{ income: number; expenses: number; labour: number }>(
    `SELECT
       COALESCE((SELECT SUM(amount_cents) FROM payments   WHERE date BETWEEN ?1 AND ?2), 0) AS income,
       COALESCE((SELECT SUM(amount_cents) FROM expenses   WHERE date BETWEEN ?1 AND ?2), 0) AS expenses,
       COALESCE((SELECT SUM(rate_cents)   FROM attendance WHERE date BETWEEN ?1 AND ?2), 0) AS labour`,
    [from, to],
  );
  const income = r?.income ?? 0;
  const out = (r?.expenses ?? 0) + (r?.labour ?? 0);
  return { income, out, profit: income - out };
}

/** Daily wages per day, for the 7 days we're given */
export async function labourByDay(db: SQLiteDatabase, days: string[]) {
  const rows = await db.getAllAsync<{ date: string; cents: number }>(
    'SELECT date, SUM(rate_cents) AS cents FROM attendance WHERE date BETWEEN ? AND ? GROUP BY date',
    [days[0], days[6]],
  );
  const map = new Map(rows.map((r) => [r.date, r.cents]));
  return days.map((d) => map.get(d) ?? 0);
}

export type Recent = { id: string; date: string; title: string; detail: string; cents: number };

/** The latest entries: expenses (−) and money received (+) */
export function recentMoves(db: SQLiteDatabase, limit = 5) {
  return db.getAllAsync<Recent>(
    `SELECT * FROM (
       SELECT 'e' || e.id AS id, e.date,
              CASE WHEN e.supplier <> '' THEN e.supplier ELSE e.category END AS title,
              COALESCE(j.name, 'Γενικά έξοδα') AS detail, -e.amount_cents AS cents
         FROM expenses e LEFT JOIN jobs j ON j.id = e.job_id
       UNION ALL
       SELECT 'p' || p.id, p.date,
              CASE WHEN p.note <> '' THEN p.note ELSE 'Είσπραξη' END,
              j.name, p.amount_cents
         FROM payments p JOIN jobs j ON j.id = p.job_id
     ) ORDER BY date DESC, id DESC LIMIT ?`,
    [limit],
  );
}