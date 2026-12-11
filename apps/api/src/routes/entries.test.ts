import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../app.js';

describe('entrées du journal', () => {
  let app: Awaited<ReturnType<typeof buildApp>>;

  beforeEach(async () => {
    app = await buildApp();
  });

  afterEach(async () => {
    await app.close();
  });

  const save = (date: string, payload: object) =>
    app.inject({ method: 'PUT', url: `/api/entries/${date}`, payload });

  it('renvoie une page vide pour un jour sans écriture', async () => {
    const response = await app.inject({ method: 'GET', url: '/api/entries/2026-12-10' });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ date: '2026-12-10', text: '', moods: [], updatedAt: null });
  });

  it('enregistre le texte et les humeurs du jour', async () => {
    const response = await save('2026-12-10', { text: 'Belle journée !', moods: ['😊', '🌞'] });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({ text: 'Belle journée !', moods: ['😊', '🌞'] });

    const reloaded = await app.inject({ method: 'GET', url: '/api/entries/2026-12-10' });
    expect(reloaded.json()).toMatchObject({ text: 'Belle journée !', moods: ['😊', '🌞'] });
    expect(reloaded.json().updatedAt).toEqual(expect.any(String));
  });

  it('met à jour seulement les champs envoyés', async () => {
    await save('2026-12-10', { text: 'Matin', moods: ['😴'] });

    const response = await save('2026-12-10', { text: 'Matin puis soir' });

    expect(response.json()).toMatchObject({ text: 'Matin puis soir', moods: ['😴'] });
  });

  it('retire les emojis en double', async () => {
    const response = await save('2026-12-10', { moods: ['😊', '😊', '🥰'] });

    expect(response.json().moods).toEqual(['😊', '🥰']);
  });

  it('supprime une page redevenue vide', async () => {
    await save('2026-12-10', { text: 'Oups', moods: ['🙈'] });

    const response = await save('2026-12-10', { text: '   ', moods: [] });

    expect(response.json().updatedAt).toBeNull();
    const list = await app.inject({
      method: 'GET',
      url: '/api/entries?from=2026-12-01&to=2026-12-31',
    });
    expect(list.json()).toEqual([]);
  });

  it('liste les entrées d’une période dans l’ordre chronologique', async () => {
    await save('2026-12-12', { moods: ['🎉'] });
    await save('2026-12-01', { moods: ['☁️'] });
    await save('2027-01-02', { moods: ['❄️'] });

    const response = await app.inject({
      method: 'GET',
      url: '/api/entries?from=2026-12-01&to=2026-12-31',
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().map((entry: { date: string }) => entry.date)).toEqual([
      '2026-12-01',
      '2026-12-12',
    ]);
  });

  describe('validation', () => {
    it.each(['2026-13-01', '2026-02-30', '10-12-2026', 'demain'])(
      'refuse la date « %s »',
      async (date) => {
        const response = await app.inject({ method: 'GET', url: `/api/entries/${date}` });

        expect(response.statusCode).toBe(400);
        expect(response.json().message).toBe('Données invalides');
      },
    );

    it('refuse plus de 5 emojis', async () => {
      const response = await save('2026-12-10', { moods: ['1', '2', '3', '4', '5', '6'] });

      expect(response.statusCode).toBe(400);
      expect(response.json().details[0]).toMatchObject({ path: 'moods' });
    });

    it('refuse une période inversée', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/entries?from=2026-12-31&to=2026-12-01',
      });

      expect(response.statusCode).toBe(400);
    });

    it('refuse une période incomplète', async () => {
      const response = await app.inject({ method: 'GET', url: '/api/entries?from=2026-12-01' });

      expect(response.statusCode).toBe(400);
      expect(response.json().details[0]).toMatchObject({ path: 'to' });
    });
  });
});
