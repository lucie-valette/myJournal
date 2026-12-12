import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, api } from './api';

const respond = (status: number, body?: unknown) =>
  vi.fn().mockResolvedValue(
    new Response(body === undefined ? null : JSON.stringify(body), {
      status,
      headers: { 'Content-Type': 'application/json' },
    }),
  );

describe('client API', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('envoie les modifications du jour en JSON', async () => {
    const fetchMock = respond(200, {
      date: '2026-12-12',
      text: 'Coucou',
      moods: [],
      updatedAt: null,
    });
    vi.stubGlobal('fetch', fetchMock);

    const entry = await api.saveEntry('2026-12-12', { text: 'Coucou' });

    expect(entry.text).toBe('Coucou');
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe('/api/entries/2026-12-12');
    expect(init).toMatchObject({ method: 'PUT', body: JSON.stringify({ text: 'Coucou' }) });
    expect(init.headers['Content-Type']).toBe('application/json');
  });

  it('remonte le message d’erreur du serveur', async () => {
    vi.stubGlobal('fetch', respond(404, { message: 'Section 9 introuvable' }));

    const error = await api.deleteSection(9).catch((cause: unknown) => cause);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 404, message: 'Section 9 introuvable' });
  });

  it('gère les réponses sans contenu', async () => {
    vi.stubGlobal('fetch', respond(204));

    await expect(api.deleteHabit(3)).resolves.toBeUndefined();
  });
});
