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
];
