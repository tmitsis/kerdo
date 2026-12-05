import type { SQLiteDatabase } from 'expo-sqlite';

export const DB_NAME = 'kerdo.db';

export async function migrate(db: SQLiteDatabase) {
  // user_version is the database's "version" number. Starts at 0.
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const version = row?.user_version ?? 0;

  if (version < 1) {
    await db.execAsync(`
      PRAGMA journal_mode = WAL;

      CREATE TABLE IF NOT EXISTS jobs (
        id          INTEGER PRIMARY KEY AUTOINCREMENT,
        name        TEXT    NOT NULL,
        client      TEXT    NOT NULL DEFAULT '',
        location    TEXT    NOT NULL DEFAULT '',
        price_cents INTEGER NOT NULL DEFAULT 0,
        status      TEXT    NOT NULL DEFAULT 'active',  -- 'active' or 'done'
        created_at  TEXT    NOT NULL
      );

      CREATE TABLE IF NOT EXISTS workers (
        id         INTEGER PRIMARY KEY AUTOINCREMENT,
        name       TEXT    NOT NULL,
        role       TEXT    NOT NULL DEFAULT '',
        rate_cents INTEGER NOT NULL,                     -- daily wage
        active     INTEGER NOT NULL DEFAULT 1
      );

      CREATE TABLE IF NOT EXISTS attendance (
        id         INTEGER PRIMARY KEY AUTOINCREMENT,
        date       TEXT    NOT NULL,
        job_id     INTEGER NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
        worker_id  INTEGER NOT NULL REFERENCES workers(id) ON DELETE CASCADE,
        rate_cents INTEGER NOT NULL,                     -- the wage on that day
        UNIQUE (date, worker_id)                         -- one site per day per worker
      );

      CREATE TABLE IF NOT EXISTS expenses (
        id           INTEGER PRIMARY KEY AUTOINCREMENT,
        date         TEXT    NOT NULL,
        job_id       INTEGER REFERENCES jobs(id) ON DELETE SET NULL,  -- NULL = general expenses
        amount_cents INTEGER NOT NULL,
        category     TEXT    NOT NULL,
        supplier     TEXT    NOT NULL DEFAULT '',
        photo_uri    TEXT
      );

      CREATE TABLE IF NOT EXISTS payments (
        id           INTEGER PRIMARY KEY AUTOINCREMENT,
        date         TEXT    NOT NULL,
        job_id       INTEGER NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
        amount_cents INTEGER NOT NULL,
        note         TEXT    NOT NULL DEFAULT ''
      );

      PRAGMA user_version = 1;
    `);
  }

    if (version < 2) {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS settings (
        key   TEXT PRIMARY KEY NOT NULL,
        value TEXT NOT NULL
      );
      PRAGMA user_version = 2;
    `);
  }

  await db.execAsync('PRAGMA foreign_keys = ON');
}