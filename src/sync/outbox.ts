/**
 * FE-304 / FE-309 — File d'attente locale (outbox) persistée.
 *
 * Chaque action terrain hors-ligne crée une entrée avec un `client_mutation_id`
 * stable (idempotence). L'outbox survit au redémarrage (persistée via le KV) et
 * est rejouée par `push.ts`. Aucune entrée n'est perdue tant qu'elle n'est pas
 * confirmée `synced` par le serveur.
 */
import { readJson, writeJson } from '@/db';

const KEY = 'sync.outbox.v1';

export type OutboxOp =
  | 'course.start'
  | 'course.complete'
  | 'course.position'
  | 'course.incident'
  | 'prestation.create'
  | 'payment.create';

export interface OutboxEntry {
  /** identifiant de mutation stable côté client → idempotence serveur. */
  clientMutationId: string;
  op: OutboxOp;
  /** chemin + payload de la requête à rejouer. */
  endpoint: string;
  payload: unknown;
  /** id de l'enregistrement domaine impacté (course/prestation). */
  recordId?: string;
  createdAt: number;
  attempts: number;
}

let queue: OutboxEntry[] = [];
let loaded = false;
const listeners = new Set<(count: number) => void>();

function uuid(): string {
  return 'mut_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
}

async function ensureLoaded() {
  if (loaded) return;
  queue = await readJson<OutboxEntry[]>(KEY, []);
  loaded = true;
}

async function persist() {
  await writeJson(KEY, queue);
  listeners.forEach((l) => l(queue.length));
}

export const outbox = {
  async init(): Promise<number> {
    await ensureLoaded();
    listeners.forEach((l) => l(queue.length));
    return queue.length;
  },

  /** Ajoute une mutation à la file. Renvoie le client_mutation_id. */
  async enqueue(entry: Omit<OutboxEntry, 'clientMutationId' | 'createdAt' | 'attempts'>): Promise<string> {
    await ensureLoaded();
    const clientMutationId = uuid();
    queue.push({ ...entry, clientMutationId, createdAt: Date.now(), attempts: 0 });
    await persist();
    return clientMutationId;
  },

  async all(): Promise<OutboxEntry[]> {
    await ensureLoaded();
    return [...queue];
  },

  async count(): Promise<number> {
    await ensureLoaded();
    return queue.length;
  },

  /** Retire les entrées confirmées (acceptées par le serveur). */
  async remove(ids: string[]): Promise<void> {
    await ensureLoaded();
    const set = new Set(ids);
    queue = queue.filter((e) => !set.has(e.clientMutationId));
    await persist();
  },

  async bumpAttempt(id: string): Promise<void> {
    await ensureLoaded();
    const e = queue.find((x) => x.clientMutationId === id);
    if (e) {
      e.attempts += 1;
      await persist();
    }
  },

  /** S'abonne aux changements de taille de file (indicateurs de synchro). */
  subscribe(cb: (count: number) => void): () => void {
    listeners.add(cb);
    return () => listeners.delete(cb);
  },
};
