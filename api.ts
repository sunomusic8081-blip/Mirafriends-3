import { io, Socket } from 'socket.io-client';

// URL padrão do servidor MiraFriends 1.0. Pode ser substituída no build
// usando VITE_API_URL, sem precisar editar o código novamente.
const DEFAULT_SERVER_URL = 'https://server-1-ef73.onrender.com';
const configuredServerUrl = (import.meta.env.VITE_API_URL || DEFAULT_SERVER_URL).trim();
export const API_URL = configuredServerUrl.replace(/\/+$/, '');

const TOKEN_KEY = 'mf_session_v1';
export const getToken = () => localStorage.getItem(TOKEN_KEY) || '';
export const setToken = (v: string | null) => v ? localStorage.setItem(TOKEN_KEY, v) : localStorage.removeItem(TOKEN_KEY);

function apiEndpoint(path: string) {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${API_URL}/api${normalizedPath}`;
}

function connectionError(cause: unknown) {
  const detail = cause instanceof Error && cause.message ? ` (${cause.message})` : '';
  return new Error(
    `Não foi possível acessar o servidor MiraFriends em ${API_URL}. ` +
    'Confira se o serviço do Render está ativo e se CORS_ORIGINS contém o endereço exato do site publicado.' + detail
  );
}

export async function checkServerHealth() {
  let response: Response;
  try {
    response = await fetch(apiEndpoint('/health'), {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cache: 'no-store'
    });
  } catch (cause) {
    throw connectionError(cause);
  }

  const text = await response.text();
  let data: any = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = null; }
  if (!response.ok) {
    throw new Error(data?.error || `O servidor respondeu com HTTP ${response.status}.`);
  }
  if (!data || data.status !== 'ok') {
    throw new Error('O servidor respondeu, mas a verificação de saúde não confirmou o funcionamento completo.');
  }
  return data;
}

export async function api<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers || {});
  const hasBody = options.body !== undefined && options.body !== null;
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
  if (hasBody && !isFormData && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  headers.set('Accept', 'application/json');

  const token = getToken();
  if (token) headers.set('Authorization', `Bearer ${token}`);

  let response: Response;
  try {
    response = await fetch(apiEndpoint(path), { ...options, headers });
  } catch (cause) {
    throw connectionError(cause);
  }

  const text = await response.text();
  let data: any = null;
  if (text) {
    try { data = JSON.parse(text); }
    catch { data = { error: text.slice(0, 240) || 'Resposta inválida do servidor.' }; }
  }
  if (!response.ok) {
    throw new Error(data?.error || `Erro HTTP ${response.status}`);
  }
  return data as T;
}

export const post = <T = any>(path: string, body: any = {}): Promise<T> => api<T>(path, { method: 'POST', body: JSON.stringify(body) });
export const patch = <T = any>(path: string, body: any = {}): Promise<T> => api<T>(path, { method: 'PATCH', body: JSON.stringify(body) });
export const put = <T = any>(path: string, body: any = {}): Promise<T> => api<T>(path, { method: 'PUT', body: JSON.stringify(body) });
export const remove = (path: string) => api(path, { method: 'DELETE' });

export function connectSocket(): Socket {
  return io(API_URL, {
    transports: ['websocket', 'polling'],
    auth: { token: getToken() },
    reconnection: true,
    reconnectionAttempts: Infinity,
    timeout: 20000
  });
}

export async function uploadMedia(file: File) {
  const form = new FormData();
  form.append('file', file);
  return api('/media/upload', { method: 'POST', body: form });
}
