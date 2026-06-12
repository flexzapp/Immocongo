/**
 * FE-306 / FE-307 — Orchestration de la synchronisation.
 *
 * - `initSync` : charge l'outbox, branche les compteurs réels sur le store
 *   (bannière/pills), installe l'auto-sync au retour réseau (back-off + verrou
 *   anti-concurrence) et rejoue l'outbox au démarrage (FE-309).
 * - `runSync` : pull puis push, sous verrou ; expose l'état `syncing`.
 */
import { useAppStore } from '@/store/useAppStore';
import { pull } from './pull';
import { push } from './push';
import { outbox } from './outbox';

export { outbox } from './outbox';
export type { OutboxEntry, OutboxOp } from './outbox';
export { pull, cachedPrestations } from './pull';
export { push } from './push';

let running = false;
let backoff = 0;
let backoffTimer: ReturnType<typeof setTimeout> | null = null;

/** Synchronisation complète sous verrou (pas de tempête de requêtes). */
export async function runSync(): Promise<void> {
  if (running) return;
  if (!useAppStore.getState().online) return;
  running = true;
  useAppStore.setState({ syncing: true });
  try {
    await pull();
    await push();
    backoff = 0; // succès → reset du back-off
  } catch {
    // échec → back-off exponentiel plafonné (FE-307)
    backoff = Math.min(backoff ? backoff * 2 : 2000, 60000);
    if (backoffTimer) clearTimeout(backoffTimer);
    backoffTimer = setTimeout(() => void runSync(), backoff);
  } finally {
    running = false;
    const pending = await outbox.count();
    useAppStore.setState({ syncing: false, pending });
  }
}

let initialized = false;
export function initSync(): void {
  if (initialized) return;
  initialized = true;

  // compteur réel de la file → store (FE-306)
  outbox.subscribe((count) => useAppStore.setState({ pending: count }));

  // le bouton « Synchroniser » et l'auto-sync pointent vers le vrai moteur
  useAppStore.setState({ sync: () => void runSync() });

  // rejeu au démarrage si des actions sont en attente (FE-309)
  outbox.init().then((count) => {
    useAppStore.setState({ pending: count });
    if (count > 0 && useAppStore.getState().online) void runSync();
  });
}
