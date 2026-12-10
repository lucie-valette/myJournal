import { describe, expect, it } from 'vitest';
import { openDatabase, runMigrations } from './index.js';
import { migrations } from './migrations.js';

describe('migrations', () => {
  it('applique toutes les migrations sur une base vide', () => {
    const db = openDatabase(':memory:');

    const applied = runMigrations(db);

    expect(applied).toEqual(migrations.map((migration) => migration.version));
    db.close();
  });

  it("n'applique pas deux fois la même migration", () => {
    const db = openDatabase(':memory:');
    runMigrations(db);

    expect(runMigrations(db)).toEqual([]);
    db.close();
  });

  it('annule une migration en erreur sans rien enregistrer', () => {
    const db = openDatabase(':memory:');

    expect(() =>
      runMigrations(db, [{ version: 1, name: 'cassee', sql: 'CREATE TABLE ;' }]),
    ).toThrow(/Échec de la migration 1/);

    const rows = db.prepare('SELECT COUNT(*) AS total FROM schema_migrations').get();
    expect(rows?.total).toBe(0);
    db.close();
  });

  it('refuse une date mal formée dans les entrées', () => {
    const db = openDatabase(':memory:');
    runMigrations(db);

    expect(() => db.prepare('INSERT INTO entries (date) VALUES (?)').run('10/12/2026')).toThrow();
    db.close();
  });
});
