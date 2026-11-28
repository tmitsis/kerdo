import type { SQLiteDatabase } from 'expo-sqlite';

export type JobSummary = {
  id: number;
  name: string;
  location: string;
  price_cents: number;
  status: 'active' | 'done';
  created_at: string;
  cost_cents: number; // daily wages + expenses
  paid_cents: number; // money received
};

export async function addJob(
  db: SQLiteDatabase,
  j: { name: string; client: string; location: string; priceCents: number; advanceCents: number; date: string },
) {
  let id = 0;
  // Transaction: either everything is saved, or nothing.
  await db.withTransactionAsync(async () => {
    const r = await db.runAsync(
      'INSERT INTO jobs (name, client, location, price_cents, created_at) VALUES (?, ?, ?, ?, ?)',
      [j.name, j.client, j.location, j.priceCents, j.date],
    );
    id = r.lastInsertRowId;
    if (j.advanceCents > 0) {
      await db.runAsync(
        'INSERT INTO payments (date, job_id, amount_cents, note) VALUES (?, ?, ?, ?)',
        [j.date, id, j.advanceCents, 'Προκαταβολή'],
      );
    }
  });
  return id;
}

export function listJobs(db: SQLiteDatabase, status: 'active' | 'done' | 'all') {
  const where = status === 'all' ? '' : 'WHERE j.status = ?';
  const params = status === 'all' ? [] : [status];
  return db.getAllAsync<JobSummary>(
    `SELECT j.id, j.name, j.location, j.price_cents, j.status, j.created_at,
       COALESCE((SELECT SUM(rate_cents)   FROM attendance a WHERE a.job_id = j.id), 0)
     + COALESCE((SELECT SUM(amount_cents) FROM expenses  e WHERE e.job_id = j.id), 0) AS cost_cents,
       COALESCE((SELECT SUM(amount_cents) FROM payments  p WHERE p.job_id = j.id), 0) AS paid_cents
     FROM jobs j ${where}
     ORDER BY j.created_at DESC, j.id DESC`,
    params,
  );
}
export const getJob = (db: SQLiteDatabase, id: number) =>
  db.getFirstAsync<JobSummary & { client: string }>(
    `SELECT j.*,
       COALESCE((SELECT SUM(rate_cents)   FROM attendance a WHERE a.job_id = j.id), 0)
     + COALESCE((SELECT SUM(amount_cents) FROM expenses  e WHERE e.job_id = j.id), 0) AS cost_cents,
       COALESCE((SELECT SUM(amount_cents) FROM payments  p WHERE p.job_id = j.id), 0) AS paid_cents
     FROM jobs j WHERE j.id = ?`,
    [id],
  );

/** Costs by category: daily wages + each expense category */
export async function jobBreakdown(db: SQLiteDatabase, id: number) {
  const labour = await db.getFirstAsync<{ cents: number; n: number }>(
    'SELECT COALESCE(SUM(rate_cents), 0) AS cents, COUNT(*) AS n FROM attendance WHERE job_id = ?',
    [id],
  );
  const cats = await db.getAllAsync<{ category: string; cents: number; n: number }>(
    'SELECT category, SUM(amount_cents) AS cents, COUNT(*) AS n FROM expenses WHERE job_id = ? GROUP BY category ORDER BY cents DESC',
    [id],
  );
  const parts = [
    { label: `Μεροκάματα · ${labour?.n ?? 0}`, cents: labour?.cents ?? 0 },
    ...cats.map((x) => ({ label: `${x.category} · ${x.n}`, cents: x.cents })),
  ];
  return parts.filter((p) => p.cents > 0);
}

export type Move = { id: string; date: string; title: string; detail: string; cents: number };

/** All the job's entries, newest first */
export function jobMoves(db: SQLiteDatabase, id: number) {
  return db.getAllAsync<Move>(
    `SELECT * FROM (
       SELECT 'e' || id AS id, date,
              CASE WHEN supplier <> '' THEN supplier ELSE category END AS title,
              category AS detail, -amount_cents AS cents
         FROM expenses WHERE job_id = ?1
       UNION ALL
       SELECT 'a' || date, date, 'Παρουσίες · ' || COUNT(*) || ' άτομα', 'Μεροκάματα', -SUM(rate_cents)
         FROM attendance WHERE job_id = ?1 GROUP BY date
       UNION ALL
       SELECT 'p' || id, date, CASE WHEN note <> '' THEN note ELSE 'Είσπραξη' END, 'Είσπραξη', amount_cents
         FROM payments WHERE job_id = ?1
     ) ORDER BY date DESC, id DESC`,
    [id],
  );
}

export const addPayment = (db: SQLiteDatabase, jobId: number, cents: number, note: string, date: string) =>
  db.runAsync('INSERT INTO payments (date, job_id, amount_cents, note) VALUES (?, ?, ?, ?)', [date, jobId, cents, note]);

export const setJobStatus = (db: SQLiteDatabase, id: number, status: 'active' | 'done') =>
  db.runAsync('UPDATE jobs SET status = ? WHERE id = ?', [status, id]);