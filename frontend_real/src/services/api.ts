const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:3000/api';

function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('sci_token');
}

async function request(path: string, opts: RequestInit = {}): Promise<any> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json', ...(opts.headers as Record<string, string> || {}) };
  const token = getToken();
  if (token) headers.Authorization = 'Bearer ' + token;

  const res = await fetch(API_BASE + path, { ...opts, headers });

  if (res.status === 401) {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('sci_token');
      localStorage.removeItem('sci_user');
      window.location.href = '/auth/login';
    }
    throw new Error('Sesión expirada');
  }

  const text = await res.text();
  let data: any = null;
  try { data = JSON.parse(text); } catch (_) { data = text; }

  if (!res.ok) {
    throw new Error((data && data.error) ? data.error : `Error ${res.status}`);
  }
  return data;
}

export const sciApi = {
  get: (path: string) => request(path),
  post: (path: string, body: any) => request(path, { method: 'POST', body: JSON.stringify(body) }),
  put: (path: string, body: any) => request(path, { method: 'PUT', body: JSON.stringify(body) }),
  patch: (path: string, body: any) => request(path, { method: 'PATCH', body: JSON.stringify(body) }),
  del: (path: string) => request(path, { method: 'DELETE' }),
};
