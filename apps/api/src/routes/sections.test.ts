import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../app.js';

describe('sections et cases', () => {
  let app: Awaited<ReturnType<typeof buildApp>>;

  beforeEach(async () => {
    app = await buildApp();
  });

  afterEach(async () => {
    await app.close();
  });

  const list = async () => (await app.inject({ method: 'GET', url: '/api/sections' })).json();

  const createSection = (payload: object) =>
    app.inject({ method: 'POST', url: '/api/sections', payload });

  it('propose quelques sections pour bien démarrer', async () => {
    const sections = await list();

    expect(sections.map((section: { name: string }) => section.name)).toEqual([
      'Sport',
      'Boire',
      'Études',
    ]);
    expect(sections[1].habits[0]).toMatchObject({ label: "Boire 2 L d'eau" });
  });

  it('crée une section avec sa couleur, à la fin de la liste', async () => {
    const response = await createSection({ name: 'Sommeil', color: '#FFD86B', emoji: '😴' });

    expect(response.statusCode).toBe(201);
    expect(response.json()).toMatchObject({
      name: 'Sommeil',
      color: '#FFD86B',
      emoji: '😴',
      position: 3,
      habits: [],
    });
  });

  it('refuse une couleur invalide', async () => {
    const response = await createSection({ name: 'Lecture', color: 'rose' });

    expect(response.statusCode).toBe(400);
    expect(response.json().details[0]).toMatchObject({ path: 'color' });
  });

  it('refuse un nom vide', async () => {
    const response = await createSection({ name: '   ', color: '#ffffff' });

    expect(response.statusCode).toBe(400);
  });

  it('modifie le nom et la couleur d’une section', async () => {
    const response = await app.inject({
      method: 'PATCH',
      url: '/api/sections/1',
      payload: { name: 'Bouger', color: '#ff6fa3' },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({ id: 1, name: 'Bouger', color: '#ff6fa3', emoji: '🏃' });
  });

  it('renvoie une 404 pour une section inconnue', async () => {
    const response = await app.inject({
      method: 'PATCH',
      url: '/api/sections/999',
      payload: { name: 'Fantôme' },
    });

    expect(response.statusCode).toBe(404);
    expect(response.json().message).toBe('Section 999 introuvable');
  });

  it('ajoute, renomme et supprime une case', async () => {
    const created = await app.inject({
      method: 'POST',
      url: '/api/sections/1/habits',
      payload: { label: '10 000 pas' },
    });
    expect(created.statusCode).toBe(201);
    const habit = created.json();
    expect(habit).toMatchObject({ sectionId: 1, label: '10 000 pas', position: 1 });

    const renamed = await app.inject({
      method: 'PATCH',
      url: `/api/habits/${habit.id}`,
      payload: { label: '8 000 pas' },
    });
    expect(renamed.json().label).toBe('8 000 pas');

    const removed = await app.inject({ method: 'DELETE', url: `/api/habits/${habit.id}` });
    expect(removed.statusCode).toBe(204);
    expect((await list())[0].habits).toHaveLength(1);
  });

  it('réordonne les sections', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/sections/3/move',
      payload: { direction: 'up' },
    });

    expect(response.json().map((section: { id: number }) => section.id)).toEqual([1, 3, 2]);
  });

  it('ne bouge pas la première section vers le haut', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/sections/1/move',
      payload: { direction: 'up' },
    });

    expect(response.json().map((section: { id: number }) => section.id)).toEqual([1, 2, 3]);
  });

  it('réordonne les cases d’une section', async () => {
    await app.inject({ method: 'POST', url: '/api/sections/1/habits', payload: { label: 'Yoga' } });

    const response = await app.inject({
      method: 'POST',
      url: '/api/habits/1/move',
      payload: { direction: 'down' },
    });

    expect(response.json().habits.map((habit: { label: string }) => habit.label)).toEqual([
      'Yoga',
      'Faire du sport',
    ]);
  });

  it('supprime une section avec ses cases et ses coches', async () => {
    await app.inject({
      method: 'PUT',
      url: '/api/checks/2026-12-12/1',
      payload: { checked: true },
    });

    const response = await app.inject({ method: 'DELETE', url: '/api/sections/1' });

    expect(response.statusCode).toBe(204);
    expect(await list()).toHaveLength(2);
    const checks = await app.inject({
      method: 'GET',
      url: '/api/checks?from=2026-12-01&to=2026-12-31',
    });
    expect(checks.json()).toEqual([]);
  });
});
