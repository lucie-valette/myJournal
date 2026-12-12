import type { Database } from '../db/index.js';

export interface Check {
  date: string;
  habitId: number;
}

export function createChecksRepository(db: Database) {
  const range = db.prepare(
    'SELECT date, habit_id AS habitId FROM checks WHERE date BETWEEN ? AND ? ORDER BY date, habit_id',
  );
  const insert = db.prepare('INSERT OR IGNORE INTO checks (date, habit_id) VALUES (?, ?)');
  const remove = db.prepare('DELETE FROM checks WHERE date = ? AND habit_id = ?');

  return {
    list(from: string, to: string): Check[] {
      return range.all(from, to) as unknown as Check[];
    },

    set(date: string, habitId: number, checked: boolean): Check & { checked: boolean } {
      if (checked) {
        insert.run(date, habitId);
      } else {
        remove.run(date, habitId);
      }
      return { date, habitId, checked };
    },
  };
}
