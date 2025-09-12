export type Status = 'available' | 'rented';
export interface Book {
  id: string;
  title: string;
  status: Status;
  renterName?: string | null;
}

async function http<T>(input: RequestInfo, init?: RequestInit): Promise<T> {
  const res = await fetch(input, {
    headers: { 'content-type': 'application/json', ...(init?.headers || {}) },
    ...init,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`${res.status} ${res.statusText}: ${text}`);
  }
  if (res.status === 204) return undefined as unknown as T;
  return (await res.json()) as T;
}

export const api = {
  listBooks: () => http<Book[]>('/api/books'),
  createBook: (title: string) => http<Book>('/api/books', { method: 'POST', body: JSON.stringify({ title }) }),
  updateBook: (id: string, title: string) => http<Book>(`/api/books/${id}`, { method: 'PUT', body: JSON.stringify({ title }) }),
  deleteBook: (id: string) => http<void>(`/api/books/${id}`, { method: 'DELETE' }),
  rentBook: (id: string, name: string) => http<Book>(`/api/books/${id}/rent`, { method: 'POST', body: JSON.stringify({ name }) }),
  returnBook: (id: string) => http<Book>(`/api/books/${id}/return`, { method: 'POST' }),
};


