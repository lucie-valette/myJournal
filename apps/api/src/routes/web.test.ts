import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildApp } from '../app.js';

describe('service du front', () => {
  let webDir: string;
  let app: Awaited<ReturnType<typeof buildApp>>;

  beforeAll(async () => {
    webDir = mkdtempSync(join(tmpdir(), 'myjournal-web-'));
    mkdirSync(join(webDir, 'assets'));
    writeFileSync(join(webDir, 'index.html'), '<!doctype html><title>myJournal</title>');
    writeFileSync(join(webDir, 'assets', 'app-123.js'), 'console.log("coucou")');
    app = await buildApp({ webDir });
  });

  afterAll(async () => {
    await app.close();
    rmSync(webDir, { recursive: true, force: true });
  });

  it("sert la page d'accueil", async () => {
    const response = await app.inject({ method: 'GET', url: '/' });

    expect(response.statusCode).toBe(200);
    expect(response.body).toContain('<title>myJournal</title>');
  });

  it('renvoie index.html pour les routes du front', async () => {
    const response = await app.inject({ method: 'GET', url: '/calendrier' });

    expect(response.statusCode).toBe(200);
    expect(response.headers['content-type']).toContain('text/html');
  });

  it('met les assets versionnés en cache longtemps', async () => {
    const response = await app.inject({ method: 'GET', url: '/assets/app-123.js' });

    expect(response.statusCode).toBe(200);
    expect(response.headers['cache-control']).toContain('immutable');
  });

  it("garde une 404 JSON pour les routes d'API inconnues", async () => {
    const response = await app.inject({ method: 'GET', url: '/api/nexiste-pas' });

    expect(response.statusCode).toBe(404);
    expect(response.json()).toEqual({ message: 'Ressource introuvable' });
  });

  it("démarre sans front si le dossier n'existe pas", async () => {
    const apiOnly = await buildApp({ webDir: join(webDir, 'absent') });

    const response = await apiOnly.inject({ method: 'GET', url: '/' });

    expect(response.statusCode).toBe(404);
    await apiOnly.close();
  });
});
