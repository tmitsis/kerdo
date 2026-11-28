import type { SQLiteDatabase } from 'expo-sqlite';

export type Worker = { id: number; name: string; role: string; rate_cents: number };

export const listWorkers = (db: SQLiteDatabase) =>
  db.getAllAsync<Worker>('SELECT id, name, role, rate_cents FROM workers WHERE active = 1 ORDER BY name');

export const addWorker = (db: SQLiteDatabase, name: string, role: string, rateCents: number) =>
  db.runAsync('INSERT INTO workers (name, role, rate_cents) VALUES (?, ?, ?)', [name, role, rateCents]);

/** Who is recorded where on a given day: worker id → job id */
export async function attendanceOn(db: SQLiteDatabase, date: string) {
  const rows = await db.getAllAsync<{ worker_id: number; job_id: number }>(
    'SELECT worker_id, job_id FROM attendance WHERE date = ?',
    [date],
  );
  return new Map(rows.map((r) => [r.worker_id, r.job_id]));
}

/** Saves one site's attendance for the day. Replaces whatever was there. */
export async function saveAttendance(db: SQLiteDatabase, date: string, jobId: number, workers: Worker[]) {
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM attendance WHERE date = ? AND job_id = ?', [date, jobId]);
    for (const w of workers) {
      // If he was recorded at another site today, he moves here.
      await db.runAsync(
        `INSERT INTO attendance (date, job_id, worker_id, rate_cents) VALUES (?, ?, ?, ?)
         ON CONFLICT(date, worker_id) DO UPDATE SET job_id = excluded.job_id, rate_cents = excluded.rate_cents`,
        [date, jobId, w.id, w.rate_cents],
      );
    }
  });
}