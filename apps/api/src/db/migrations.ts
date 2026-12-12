export interface Migration {
  version: number;
  name: string;
  sql: string;
}

/**
 * Migrations du schéma, appliquées dans l'ordre et une seule fois.
 * Ne jamais modifier une migration déjà publiée : en ajouter une nouvelle.
 */
export const migrations: Migration[] = [
  {
    version: 1,
    name: 'creation_des_entrees',
    sql: `
      CREATE TABLE entries (
        date       TEXT PRIMARY KEY CHECK (date GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
        text       TEXT NOT NULL DEFAULT '',
        moods      TEXT NOT NULL DEFAULT '[]',
        updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
      );
    `,
  },
  {
    version: 2,
    name: 'sections_cases_et_coches',
    sql: `
      CREATE TABLE sections (
        id         INTEGER PRIMARY KEY AUTOINCREMENT,
        name       TEXT NOT NULL,
        color      TEXT NOT NULL CHECK (color GLOB '#[0-9a-fA-F][0-9a-fA-F][0-9a-fA-F][0-9a-fA-F][0-9a-fA-F][0-9a-fA-F]'),
        emoji      TEXT NOT NULL DEFAULT '',
        position   INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
      );

      CREATE TABLE habits (
        id         INTEGER PRIMARY KEY AUTOINCREMENT,
        section_id INTEGER NOT NULL REFERENCES sections (id) ON DELETE CASCADE,
        label      TEXT NOT NULL,
        position   INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
      );
      CREATE INDEX habits_section ON habits (section_id, position);

      CREATE TABLE checks (
        date     TEXT NOT NULL,
        habit_id INTEGER NOT NULL REFERENCES habits (id) ON DELETE CASCADE,
        PRIMARY KEY (date, habit_id)
      );
      CREATE INDEX checks_habit ON checks (habit_id, date);

      -- Quelques exemples pour bien démarrer, modifiables à volonté.
      INSERT INTO sections (id, name, color, emoji, position) VALUES
        (1, 'Sport', '#8ee3c8', '🏃', 0),
        (2, 'Boire', '#9fd3ff', '💧', 1),
        (3, 'Études', '#c8b8ff', '📚', 2);
      INSERT INTO habits (section_id, label, position) VALUES
        (1, 'Faire du sport', 0),
        (2, 'Boire 2 L d''eau', 0),
        (3, 'Étudier', 0);
    `,
  },
];
