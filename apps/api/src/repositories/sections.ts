import type { Database } from '../db/index.js';

export interface Habit {
  id: number;
  sectionId: number;
  label: string;
  position: number;
}

export interface Section {
  id: number;
  name: string;
  color: string;
  emoji: string;
  position: number;
  habits: Habit[];
}

export type Direction = 'up' | 'down';

interface SectionRow {
  id: number;
  name: string;
  color: string;
  emoji: string;
  position: number;
}

interface HabitRow {
  id: number;
  section_id: number;
  label: string;
  position: number;
}

const toSection = (row: SectionRow, habits: Habit[]): Section => ({
  id: row.id,
  name: row.name,
  color: row.color,
  emoji: row.emoji,
  position: row.position,
  habits,
});

const toHabit = (row: HabitRow): Habit => ({
  id: row.id,
  sectionId: row.section_id,
  label: row.label,
  position: row.position,
});

export class NotFoundError extends Error {
  readonly statusCode = 404;
}

export function createSectionsRepository(db: Database) {
  const statements = {
    allSections: db.prepare('SELECT * FROM sections ORDER BY position, id'),
    allHabits: db.prepare('SELECT * FROM habits ORDER BY position, id'),
    section: db.prepare('SELECT * FROM sections WHERE id = ?'),
    habit: db.prepare('SELECT * FROM habits WHERE id = ?'),
    habitsOf: db.prepare('SELECT * FROM habits WHERE section_id = ? ORDER BY position, id'),
    nextSectionPosition: db.prepare('SELECT COALESCE(MAX(position) + 1, 0) AS next FROM sections'),
    nextHabitPosition: db.prepare(
      'SELECT COALESCE(MAX(position) + 1, 0) AS next FROM habits WHERE section_id = ?',
    ),
    insertSection: db.prepare(
      'INSERT INTO sections (name, color, emoji, position) VALUES (?, ?, ?, ?)',
    ),
    updateSection: db.prepare(
      'UPDATE sections SET name = :name, color = :color, emoji = :emoji WHERE id = :id',
    ),
    deleteSection: db.prepare('DELETE FROM sections WHERE id = ?'),
    setSectionPosition: db.prepare('UPDATE sections SET position = ? WHERE id = ?'),
    insertHabit: db.prepare('INSERT INTO habits (section_id, label, position) VALUES (?, ?, ?)'),
    updateHabit: db.prepare('UPDATE habits SET label = ? WHERE id = ?'),
    deleteHabit: db.prepare('DELETE FROM habits WHERE id = ?'),
    setHabitPosition: db.prepare('UPDATE habits SET position = ? WHERE id = ?'),
  };

  const findSection = (id: number): Section => {
    const row = statements.section.get(id) as SectionRow | undefined;
    if (!row) throw new NotFoundError(`Section ${id} introuvable`);
    const habits = (statements.habitsOf.all(id) as unknown as HabitRow[]).map(toHabit);
    return toSection(row, habits);
  };

  const findHabit = (id: number): Habit => {
    const row = statements.habit.get(id) as HabitRow | undefined;
    if (!row) throw new NotFoundError(`Case ${id} introuvable`);
    return toHabit(row);
  };

  /** Échange la position d'un élément avec son voisin dans une liste ordonnée. */
  const move = <T extends { id: number }>(
    items: T[],
    id: number,
    direction: Direction,
    setPosition: (position: number, id: number) => void,
  ) => {
    const index = items.findIndex((item) => item.id === id);
    const target = direction === 'up' ? index - 1 : index + 1;
    if (index === -1 || target < 0 || target >= items.length) return;

    const reordered = [...items];
    [reordered[index], reordered[target]] = [reordered[target]!, reordered[index]!];
    db.exec('BEGIN');
    try {
      reordered.forEach((item, position) => setPosition(position, item.id));
      db.exec('COMMIT');
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  };

  return {
    list(): Section[] {
      const habits = (statements.allHabits.all() as unknown as HabitRow[]).map(toHabit);
      return (statements.allSections.all() as unknown as SectionRow[]).map((section) =>
        toSection(
          section,
          habits.filter((habit) => habit.sectionId === section.id),
        ),
      );
    },

    getSection: findSection,

    createSection(input: { name: string; color: string; emoji?: string | undefined }): Section {
      const { next } = statements.nextSectionPosition.get() as { next: number };
      const { lastInsertRowid } = statements.insertSection.run(
        input.name,
        input.color,
        input.emoji ?? '',
        next,
      );
      return findSection(Number(lastInsertRowid));
    },

    updateSection(
      id: number,
      changes: {
        name?: string | undefined;
        color?: string | undefined;
        emoji?: string | undefined;
      },
    ): Section {
      const current = findSection(id);
      statements.updateSection.run({
        id,
        name: changes.name ?? current.name,
        color: changes.color ?? current.color,
        emoji: changes.emoji ?? current.emoji,
      });
      return findSection(id);
    },

    deleteSection(id: number): void {
      findSection(id);
      statements.deleteSection.run(id);
    },

    moveSection(id: number, direction: Direction): Section[] {
      findSection(id);
      move(this.list(), id, direction, (position, sectionId) =>
        statements.setSectionPosition.run(position, sectionId),
      );
      return this.list();
    },

    createHabit(sectionId: number, label: string): Habit {
      findSection(sectionId);
      const { next } = statements.nextHabitPosition.get(sectionId) as { next: number };
      const { lastInsertRowid } = statements.insertHabit.run(sectionId, label, next);
      return findHabit(Number(lastInsertRowid));
    },

    updateHabit(id: number, label: string): Habit {
      findHabit(id);
      statements.updateHabit.run(label, id);
      return findHabit(id);
    },

    deleteHabit(id: number): void {
      findHabit(id);
      statements.deleteHabit.run(id);
    },

    moveHabit(id: number, direction: Direction): Section {
      const habit = findHabit(id);
      const siblings = findSection(habit.sectionId).habits;
      move(siblings, id, direction, (position, habitId) =>
        statements.setHabitPosition.run(position, habitId),
      );
      return findSection(habit.sectionId);
    },

    habitExists(id: number): boolean {
      return statements.habit.get(id) !== undefined;
    },
  };
}

export type SectionsRepository = ReturnType<typeof createSectionsRepository>;
