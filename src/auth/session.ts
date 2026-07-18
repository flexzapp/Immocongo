/**
 * FE-003 / FE-005 — Stockage sécurisé & amorçage de session.
 *
 * Tokens (access/refresh), numéro mémorisé et rôle sont persistés en stockage
 * chiffré via expo-secure-store. Si le module n'est pas disponible (environnement
 * de test / web), on retombe sur un stockage mémoire afin que l'app reste
 * fonctionnelle (jamais de token en clair sur disque).
 */
import type { Role } from '@/types';

// ---- Couche de stockage (secure-store avec repli mémoire) -------------------
type Store = {
  getItemAsync: (k: string) => Promise<string | null>;
  setItemAsync: (k: string, v: string) => Promise<void>;
  deleteItemAsync: (k: string) => Promise<void>;
};

const memoryStore = (() => {
  const m = new Map<string, string>();
  return {
    getItemAsync: async (k: string) => m.get(k) ?? null,
    setItemAsync: async (k: string, v: string) => void m.set(k, v),
    deleteItemAsync: async (k: string) => void m.delete(k),
  } satisfies Store;
})();

let store: Store = memoryStore;
try {
  // require dynamique : si le module natif manque, on garde le repli mémoire.
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const SecureStore = require('expo-secure-store') as Partial<Store> | undefined;
  if (SecureStore?.getItemAsync) store = SecureStore as Store;
} catch {
  // expo-secure-store absent → repli mémoire (déjà en place).
}

// ---- Clés -------------------------------------------------------------------
const K = {
  access: 'ic.access',
  refresh: 'ic.refresh',
  phone: 'ic.phone',
  role: 'ic.role',
} as const;

export interface Session {
  accessToken: string;
  refreshToken: string;
  role: Role;
}

let cached: Session | null = null;

/** Persiste une session complète (après login/refresh). */
export async function saveSession(s: Session): Promise<void> {
  cached = s;
  await Promise.all([
    store.setItemAsync(K.access, s.accessToken),
    store.setItemAsync(K.refresh, s.refreshToken),
    store.setItemAsync(K.role, s.role),
  ]);
}

/** Met à jour uniquement les tokens (refresh transparent). */
export async function saveTokens(accessToken: string, refreshToken: string): Promise<void> {
  if (cached) cached = { ...cached, accessToken, refreshToken };
  await Promise.all([
    store.setItemAsync(K.access, accessToken),
    store.setItemAsync(K.refresh, refreshToken),
  ]);
}

/** Charge la session au démarrage (bootstrap). Renvoie null si non connecté. */
export async function loadSession(): Promise<Session | null> {
  if (cached) return cached;
  const [accessToken, refreshToken, role] = await Promise.all([
    store.getItemAsync(K.access),
    store.getItemAsync(K.refresh),
    store.getItemAsync(K.role),
  ]);
  if (!accessToken || !refreshToken) return null;
  cached = { accessToken, refreshToken, role: (role as Role) || 'driver' };
  return cached;
}

export function getAccessToken(): string | null {
  return cached?.accessToken ?? null;
}
export function getRefreshToken(): string | null {
  return cached?.refreshToken ?? null;
}

/** Mémorise le numéro pour proposer la reconnexion par PIN (FE-104). */
export async function rememberPhone(phone: string): Promise<void> {
  await store.setItemAsync(K.phone, phone);
}
export async function getRememberedPhone(): Promise<string | null> {
  return store.getItemAsync(K.phone);
}

/** Purge complète (déconnexion / refresh invalide). */
export async function clearSession(): Promise<void> {
  cached = null;
  await Promise.all([
    store.deleteItemAsync(K.access),
    store.deleteItemAsync(K.refresh),
    store.deleteItemAsync(K.role),
  ]);
}
