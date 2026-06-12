/**
 * FE-002 / FE-105 — Client HTTP unique.
 *
 * - Base URL via config d'environnement (`env.apiBaseUrl`).
 * - En-tête d'auth injecté automatiquement.
 * - Sur `401`, tentative de refresh transparent puis rejeu de la requête.
 *   Les requêtes concurrentes pendant un refresh sont mises en file et rejouées.
 * - Erreurs typées (`ApiError`) avec mapping réseau / HTTP / timeout.
 */
import { env } from '@/config/env';
import {
  clearSession,
  getAccessToken,
  getRefreshToken,
  saveTokens,
} from '@/auth/session';

export type ApiErrorKind = 'network' | 'timeout' | 'http' | 'auth' | 'conflict' | 'unknown';

export class ApiError extends Error {
  kind: ApiErrorKind;
  status?: number;
  body?: unknown;
  constructor(kind: ApiErrorKind, message: string, status?: number, body?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.kind = kind;
    this.status = status;
    this.body = body;
  }
}

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
  /** sauter l'en-tête d'auth (endpoints publics : OTP, login…). */
  auth?: boolean;
  /** sauter la logique de refresh (ex: l'appel /auth/refresh lui-même). */
  skipRefresh?: boolean;
  signal?: AbortSignal;
  headers?: Record<string, string>;
}

// ---- File d'attente pendant un refresh (FE-105) -----------------------------
let refreshing: Promise<boolean> | null = null;

/** Hook posé par session bootstrap pour réagir à une expulsion (retour Login). */
let onUnauthorized: (() => void) | null = null;
export function setOnUnauthorized(cb: (() => void) | null) {
  onUnauthorized = cb;
}

async function doRefresh(): Promise<boolean> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return false;
  try {
    const res = await rawFetch('/auth/refresh', {
      method: 'POST',
      body: { refreshToken },
      auth: false,
      skipRefresh: true,
    });
    const data = (await res.json()) as { accessToken: string; refreshToken: string };
    await saveTokens(data.accessToken, data.refreshToken);
    return true;
  } catch {
    return false;
  }
}

async function rawFetch(path: string, opts: RequestOptions): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), env.requestTimeoutMs);
  const signal = opts.signal ?? controller.signal;

  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...(opts.body ? { 'Content-Type': 'application/json' } : {}),
    ...opts.headers,
  };
  if (opts.auth !== false) {
    const token = getAccessToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  try {
    return await fetch(`${env.apiBaseUrl}${path}`, {
      method: opts.method ?? 'GET',
      headers,
      body: opts.body ? JSON.stringify(opts.body) : undefined,
      signal,
    });
  } catch (e: any) {
    if (e?.name === 'AbortError') throw new ApiError('timeout', 'Délai dépassé', undefined, e);
    throw new ApiError('network', 'Pas de connexion au serveur', undefined, e);
  } finally {
    clearTimeout(timer);
  }
}

/** Requête JSON typée avec gestion 401 → refresh → rejeu. */
export async function request<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  let res = await rawFetch(path, opts);

  if (res.status === 401 && opts.skipRefresh !== true && opts.auth !== false) {
    // un seul refresh à la fois ; les autres requêtes attendent son issue.
    refreshing = refreshing ?? doRefresh();
    const ok = await refreshing;
    refreshing = null;
    if (ok) {
      res = await rawFetch(path, opts);
    } else {
      await clearSession();
      onUnauthorized?.();
      throw new ApiError('auth', 'Session expirée', 401);
    }
  }

  if (res.status === 409) {
    throw new ApiError('conflict', 'Conflit de synchronisation', 409, await safeJson(res));
  }
  if (!res.ok) {
    throw new ApiError('http', `Erreur ${res.status}`, res.status, await safeJson(res));
  }
  if (res.status === 204) return undefined as T;
  return (await safeJson(res)) as T;
}

async function safeJson(res: Response): Promise<unknown> {
  try {
    return await res.json();
  } catch {
    return null;
  }
}

export const api = {
  get: <T>(path: string, opts?: RequestOptions) => request<T>(path, { ...opts, method: 'GET' }),
  post: <T>(path: string, body?: unknown, opts?: RequestOptions) =>
    request<T>(path, { ...opts, method: 'POST', body }),
  patch: <T>(path: string, body?: unknown, opts?: RequestOptions) =>
    request<T>(path, { ...opts, method: 'PATCH', body }),
  del: <T>(path: string, opts?: RequestOptions) => request<T>(path, { ...opts, method: 'DELETE' }),
};
