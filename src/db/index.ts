/**
 * FE-301 — Base locale (scaffold).
 *
 * Couche clé-valeur persistante, miroir simplifié du domaine synchronisable.
 * Adossée à **expo-sqlite** si le module natif est présent (dev build), sinon
 * repli **AsyncStorage**, sinon mémoire — l'app reste fonctionnelle dans tous
 * les cas. En production, remplacer par un vrai schéma relationnel (tables
 * prestations/courses/outbox) ou WatermelonDB sans changer l'API publique.
 */

interface Kv {
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<void>;
  remove(key: string): Promise<void>;
}

function memoryKv(): Kv {
  const m = new Map<string, string>();
  return {
    get: async (k) => m.get(k) ?? null,
    set: async (k, v) => void m.set(k, v),
    remove: async (k) => void m.delete(k),
  };
}

function sqliteKv(): Kv | null {
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const SQLite = require('expo-sqlite');
    if (!SQLite?.openDatabaseSync) return null;
    const db = SQLite.openDatabaseSync('immocongo.db');
    db.execSync('CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT NOT NULL);');
    return {
      get: async (k) => {
        const row = db.getFirstSync('SELECT v FROM kv WHERE k = ?', [k]) as { v: string } | null;
        return row?.v ?? null;
      },
      set: async (k, v) => {
        db.runSync('INSERT OR REPLACE INTO kv (k, v) VALUES (?, ?)', [k, v]);
      },
      remove: async (k) => {
        db.runSync('DELETE FROM kv WHERE k = ?', [k]);
      },
    };
  } catch {
    return null;
  }
}

function asyncStorageKv(): Kv | null {
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const AsyncStorage = require('@react-native-async-storage/async-storage').default;
    if (!AsyncStorage) return null;
    return {
      get: (k) => AsyncStorage.getItem(k),
      set: (k, v) => AsyncStorage.setItem(k, v),
      remove: (k) => AsyncStorage.removeItem(k),
    };
  } catch {
    return null;
  }
}

export const kv: Kv = sqliteKv() ?? asyncStorageKv() ?? memoryKv();

/** Helpers JSON typés autour du KV. */
export async function readJson<T>(key: string, fallback: T): Promise<T> {
  const raw = await kv.get(key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}
export async function writeJson<T>(key: string, value: T): Promise<void> {
  await kv.set(key, JSON.stringify(value));
}
