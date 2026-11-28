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