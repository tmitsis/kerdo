import type { SQLiteDatabase } from 'expo-sqlite';

export const CATEGORIES = ['Υλικά', 'Καύσιμα', 'Εργαλεία', 'Υπεργολάβος', 'Άλλο'];

export const addExpense = (
  db: SQLiteDatabase,
  e: { date: string; jobId: number | null; cents: number; category: string; supplier: string; photoUri: string | null },
) =>
  db.runAsync(
    'INSERT INTO expenses (date, job_id, amount_cents, category, supplier, photo_uri) VALUES (?, ?, ?, ?, ?, ?)',
    [e.date, e.jobId, e.cents, e.category, e.supplier, e.photoUri],
  );