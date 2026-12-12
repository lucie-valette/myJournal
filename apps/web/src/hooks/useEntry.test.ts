import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '../lib/api';
import { useEntry } from './useEntry';

const emptyEntry = { date: '2026-12-12', text: '', moods: [], updatedAt: null };

describe('useEntry', () => {
  beforeEach(() => {
    vi.spyOn(api, 'getEntry').mockResolvedValue(emptyEntry);
    vi.spyOn(api, 'saveEntry').mockImplementation(async (date, changes) => ({
      ...emptyEntry,
      date,
      ...changes,
      updatedAt: '2026-12-12T10:00:00Z',
    }));
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('charge la page du jour', async () => {
    const { result } = renderHook(() => useEntry('2026-12-12'));

    await waitFor(() => expect(result.current.entry).toEqual(emptyEntry));
    expect(api.getEntry).toHaveBeenCalledWith('2026-12-12');
  });

  it('attend une pause dans la frappe avant d’enregistrer le texte', async () => {
    const { result } = renderHook(() => useEntry('2026-12-12'));
    await waitFor(() => expect(result.current.entry).not.toBeNull());
    vi.useFakeTimers();

    act(() => result.current.update({ text: 'Bon' }));
    act(() => result.current.update({ text: 'Bonjour' }));
    expect(result.current.entry?.text).toBe('Bonjour');
    expect(result.current.status).toBe('saving');
    expect(api.saveEntry).not.toHaveBeenCalled();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(800);
    });

    expect(api.saveEntry).toHaveBeenCalledTimes(1);
    expect(api.saveEntry).toHaveBeenCalledWith('2026-12-12', { text: 'Bonjour' });
    expect(result.current.status).toBe('saved');
  });

  it('enregistre les humeurs immédiatement', async () => {
    const { result } = renderHook(() => useEntry('2026-12-12'));
    await waitFor(() => expect(result.current.entry).not.toBeNull());

    await act(async () => {
      result.current.update({ moods: ['😊'] }, { immediate: true });
    });

    expect(api.saveEntry).toHaveBeenCalledWith('2026-12-12', { moods: ['😊'] });
  });

  it('signale un échec d’enregistrement', async () => {
    vi.mocked(api.saveEntry).mockRejectedValueOnce(new Error('hors ligne'));
    const { result } = renderHook(() => useEntry('2026-12-12'));
    await waitFor(() => expect(result.current.entry).not.toBeNull());

    await act(async () => {
      result.current.update({ moods: ['😢'] }, { immediate: true });
    });

    await waitFor(() => expect(result.current.status).toBe('error'));
  });
});
