/**
 * FE-305 — Pousser l'outbox (push) + gestion du 409.
 *
 * Sérialise les mutations en attente et les envoie à `POST /sync/push`. Les
 * entrées acceptées sont retirées de l'outbox. Un `409` (conflit) déclenche un
 * pull puis un re-push (au plus N fois) afin d'adopter l'état serveur.
 */
import { api } from '@/api/client';
import { ApiError } from '@/api/client';
import { endpoints } from '@/api/endpoints';
import { env } from '@/config/env';
import { outbox } from './outbox';
import { pull } from './pull';

interface PushResponse {
  /** client_mutation_id acceptés (à retirer de l'outbox). */
  accepted: string[];
  /** conflits éventuels → l'app adoptera l'état serveur après pull. */
  conflicts?: string[];
}

const MAX_409_RETRIES = 2;

async function pushOnce(): Promise<{ accepted: number; conflict: boolean }> {
  const entries = await outbox.all();
  if (entries.length === 0) return { accepted: 0, conflict: false };

  const body = {
    mutations: entries.map((e) => ({
      clientMutationId: e.clientMutationId,
      op: e.op,
      endpoint: e.endpoint,
      payload: e.payload,
    })),
  };

  try {
    const res = await api.post<PushResponse>(endpoints.sync.push, body);
    if (res.accepted?.length) await outbox.remove(res.accepted);
    return { accepted: res.accepted?.length ?? 0, conflict: false };
  } catch (e) {
    if (e instanceof ApiError && e.kind === 'conflict') return { accepted: 0, conflict: true };
    // En repli mock : on considère les mutations « acceptées » pour vider la file.
    if (env.useMockFallback) {
      await outbox.remove(entries.map((x) => x.clientMutationId));
      return { accepted: entries.length, conflict: false };
    }
    throw e;
  }
}

/** Push complet avec résolution automatique des 409 (pull → re-push). */
export async function push(): Promise<{ accepted: number }> {
  let total = 0;
  for (let i = 0; i <= MAX_409_RETRIES; i++) {
    const { accepted, conflict } = await pushOnce();
    total += accepted;
    if (!conflict) break;
    await pull(); // adopter l'état serveur puis retenter
  }
  return { accepted: total };
}
