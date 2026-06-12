/**
 * FE-303 — Application du pull (changements serveur → cache local).
 *
 * `GET /sync/pull?since=<lastPulledAt>` renvoie created/updated/deleted. On
 * applique de façon transactionnelle, on supprime les tombstones localement,
 * et on mémorise `lastPulledAt`. En repli mock (pas de backend), no-op.
 */
import { api } from '@/api/client';
import { endpoints } from '@/api/endpoints';
import { env } from '@/config/env';
import { readJson, writeJson } from '@/db';
import type { Prestation } from '@/types';

const LAST_PULLED = 'sync.lastPulledAt';
const CACHE_PRESTATIONS = 'cache.prestations.v1';

interface PullResponse {
  changes: {
    prestations?: { created?: Prestation[]; updated?: Prestation[]; deleted?: string[] };
  };
  serverTime: number;
}

export async function getLastPulledAt(): Promise<number> {
  return readJson<number>(LAST_PULLED, 0);
}

/** Lecture du cache local des prestations (FE-302 : local-first). */
export async function cachedPrestations(): Promise<Prestation[]> {
  return readJson<Prestation[]>(CACHE_PRESTATIONS, []);
}

export async function pull(): Promise<{ applied: number }> {
  const since = await getLastPulledAt();
  let res: PullResponse;
  try {
    res = await api.get<PullResponse>(`${endpoints.sync.pull}?since=${since}`);
  } catch (e) {
    if (env.useMockFallback) return { applied: 0 };
    throw e;
  }

  const p = res.changes.prestations ?? {};
  const current = await cachedPrestations();
  const byId = new Map(current.map((x) => [x.id, x] as const));

  (p.created ?? []).forEach((x) => byId.set(x.id, x));
  (p.updated ?? []).forEach((x) => byId.set(x.id, { ...byId.get(x.id), ...x }));
  (p.deleted ?? []).forEach((id) => byId.delete(id)); // tombstones supprimés localement

  await writeJson(CACHE_PRESTATIONS, [...byId.values()]);
  await writeJson(LAST_PULLED, res.serverTime);

  const applied = (p.created?.length ?? 0) + (p.updated?.length ?? 0) + (p.deleted?.length ?? 0);
  return { applied };
}
