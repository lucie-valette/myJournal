export interface Entry {
  date: string;
  text: string;
  moods: string[];
  updatedAt: string | null;
}

export interface EntryChanges {
  text?: string;
  moods?: string[];
}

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

export interface SectionInput {
  name: string;
  color: string;
  emoji?: string;
}

export interface Check {
  date: string;
  habitId: number;
}

export interface HabitStats {
  habitId: number;
  sectionId: number;
  dates: string[];
  total: number;
  current: number;
  best: number;
}

export type Direction = 'up' | 'down';

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: {
      Accept: 'application/json',
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...init.headers,
    },
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { message?: string } | null;
    throw new ApiError(response.status, body?.message ?? `Erreur ${response.status}`);
  }

  if (response.status === 204) {
    return undefined as T;
  }
  return (await response.json()) as T;
}

export const api = {
  getEntry: (date: string) => request<Entry>(`/api/entries/${date}`),

  listEntries: (from: string, to: string) => request<Entry[]>(`/api/entries?from=${from}&to=${to}`),

  /** `keepalive` laisse partir la requête même si la page est en train de se fermer. */
  saveEntry: (date: string, changes: EntryChanges, options: { keepalive?: boolean } = {}) =>
    request<Entry>(`/api/entries/${date}`, {
      method: 'PUT',
      body: JSON.stringify(changes),
      keepalive: options.keepalive ?? false,
    }),

  listSections: () => request<Section[]>('/api/sections'),

  createSection: (input: SectionInput) =>
    request<Section>('/api/sections', { method: 'POST', body: JSON.stringify(input) }),

  updateSection: (id: number, changes: Partial<SectionInput>) =>
    request<Section>(`/api/sections/${id}`, { method: 'PATCH', body: JSON.stringify(changes) }),

  deleteSection: (id: number) => request<void>(`/api/sections/${id}`, { method: 'DELETE' }),

  moveSection: (id: number, direction: Direction) =>
    request<Section[]>(`/api/sections/${id}/move`, {
      method: 'POST',
      body: JSON.stringify({ direction }),
    }),

  createHabit: (sectionId: number, label: string) =>
    request<Habit>(`/api/sections/${sectionId}/habits`, {
      method: 'POST',
      body: JSON.stringify({ label }),
    }),

  updateHabit: (id: number, label: string) =>
    request<Habit>(`/api/habits/${id}`, { method: 'PATCH', body: JSON.stringify({ label }) }),

  deleteHabit: (id: number) => request<void>(`/api/habits/${id}`, { method: 'DELETE' }),

  moveHabit: (id: number, direction: Direction) =>
    request<Section>(`/api/habits/${id}/move`, {
      method: 'POST',
      body: JSON.stringify({ direction }),
    }),

  listChecks: (from: string, to: string) => request<Check[]>(`/api/checks?from=${from}&to=${to}`),

  habitStats: (from: string, to: string) =>
    request<HabitStats[]>(`/api/stats/habits?from=${from}&to=${to}`),

  setCheck: (date: string, habitId: number, checked: boolean) =>
    request<Check & { checked: boolean }>(`/api/checks/${date}/${habitId}`, {
      method: 'PUT',
      body: JSON.stringify({ checked }),
    }),
};
