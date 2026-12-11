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

  saveEntry: (date: string, changes: EntryChanges) =>
    request<Entry>(`/api/entries/${date}`, { method: 'PUT', body: JSON.stringify(changes) }),
};
