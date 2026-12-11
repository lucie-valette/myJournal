import type { Database } from '../db/index.js';

export interface Entry {
  date: string;
  text: string;
  moods: string[];
  updatedAt: string | null;
}

interface EntryRow {
  date: string;
  text: string;
  moods: string;
  updated_at: string;
}

function toEntry(row: EntryRow): Entry {
  return {
    date: row.date,
    text: row.text,
    moods: JSON.parse(row.moods) as string[],
    updatedAt: row.updated_at,
  };
}

export function emptyEntry(date: string): Entry {
  return { date, text: '', moods: [], updatedAt: null };
}

export function createEntriesRepository(db: Database) {
  const findOne = db.prepare('SELECT * FROM entries WHERE date = ?');
  const findRange = db.prepare(
    'SELECT * FROM entries WHERE date BETWEEN ? AND ? ORDER BY date ASC',
  );
  const upsert = db.prepare(`
    INSERT INTO entries (date, text, moods, updated_at)
    VALUES (:date, :text, :moods, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    ON CONFLICT (date) DO UPDATE SET
      text = excluded.text,
      moods = excluded.moods,
      updated_at = excluded.updated_at
  `);
  const remove = db.prepare('DELETE FROM entries WHERE date = ?');

  return {
    get(date: string): Entry {
      const row = findOne.get(date) as EntryRow | undefined;
      return row ? toEntry(row) : emptyEntry(date);
    },

    list(from: string, to: string): Entry[] {
      return (findRange.all(from, to) as unknown as EntryRow[]).map(toEntry);
    },

    save(
      date: string,
      changes: { text?: string | undefined; moods?: string[] | undefined },
    ): Entry {
      const current = this.get(date);
      const text = changes.text ?? current.text;
      const moods = changes.moods ?? current.moods;

      // Une page vide n'a pas besoin d'être conservée.
      if (text.trim() === '' && moods.length === 0) {
        remove.run(date);
        return emptyEntry(date);
      }

      upsert.run({ date, text, moods: JSON.stringify(moods) });
      return this.get(date);
    },
  };
}

export type EntriesRepository = ReturnType<typeof createEntriesRepository>;
