import { create } from 'zustand';
import { prestations as seed } from '@/data/mock';
import { Density } from '@/theme/tokens';
import { Prestation, Role } from '@/types';
import { loadSession } from '@/auth/session';
import { authService } from '@/auth/authService';
import { outbox, type OutboxOp } from '@/sync/outbox';

/**
 * État global de l'application.
 *
 * Le point névralgique ici est le couple online / pending / syncing :
 * chaque mutation terrain (démarrer/clôturer une course, signaler un incident,
 * encaisser) est appliquée localement immédiatement et marquée `synced: false`.
 * Une file d'actions en attente (`pending`) est rejouée vers le serveur dès que
 * la connexion revient. C'est le squelette du moteur de synchronisation —
 * en production il s'adosse à SQLite + une vraie outbox (voir README).
 */
interface AppState {
  // auth + rôle
  authed: boolean;
  role: Role;
  /** true tant que la session n'est pas résolue au démarrage (splash). */
  booting: boolean;
  /** FE-003 — amorçage : hydrate la session depuis le stockage chiffré. */
  bootstrap: () => Promise<void>;
  /** FE-104 — ouvre la session après login réussi (rôle dérivé de la session). */
  openSession: (role: Role) => void;
  login: () => void;
  logout: () => Promise<void>;
  setRole: (r: Role) => void;

  // réseau / synchro
  online: boolean;
  pending: number;
  syncing: boolean;
  setOnline: (v: boolean) => void;
  enqueue: () => void;
  sync: () => void;

  // données
  courses: Prestation[];
  updateCourse: (id: string, patch: Partial<Prestation>) => void;
  /** remplace la liste locale (alimentée par les repositories / le pull). */
  setCourses: (list: Prestation[]) => void;
  /** FE-205 — crée une prestation (optimiste + outbox, marche hors-ligne). */
  addPrestation: (p: Prestation, endpoint: string) => Promise<void>;
  /**
   * FE-308 — mutation optimiste : applique le patch localement immédiatement,
   * enfile la mutation dans l'outbox et tente une synchro si en ligne.
   */
  mutateCourse: (
    id: string,
    patch: Partial<Prestation>,
    mutation: { op: OutboxOp; endpoint: string; payload: unknown },
  ) => Promise<void>;

  // préférences UI (tweaks)
  dark: boolean;
  density: Density;
  setDark: (v: boolean) => void;
  setDensity: (d: Density) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  authed: false,
  role: 'driver',
  booting: true,
  bootstrap: async () => {
    try {
      const s = await loadSession();
      if (s) set({ authed: true, role: s.role });
    } finally {
      set({ booting: false });
    }
  },
  openSession: (role) => set({ authed: true, role }),
  login: () => set({ authed: true }),
  logout: async () => {
    await authService.logout();
    set({ authed: false, pending: 0 });
  },
  setRole: (role) => set({ role }),

  online: true,
  pending: 0,
  syncing: false,
  setOnline: (online) => {
    set({ online });
    // auto-synchro au retour de connexion (FE-307)
    if (online && get().pending > 0) setTimeout(() => get().sync(), 900);
  },
  // remplacé par le vrai moteur via initSync() (FE-306). Fallback no-op.
  enqueue: () => set((s) => ({ pending: s.pending + 1 })),
  sync: () => {},

  courses: seed.map((c) => ({ ...c })),
  setCourses: (list) => set({ courses: list }),
  addPrestation: async (p, endpoint) => {
    set((s) => ({ courses: [{ ...p, synced: false }, ...s.courses] }));
    await outbox.enqueue({ op: 'prestation.create', endpoint, payload: p, recordId: p.id });
    if (get().online) get().sync();
  },
  updateCourse: (id, patch) =>
    set((s) => ({
      courses: s.courses.map((c) =>
        c.id === id ? { ...c, ...patch, synced: s.online } : c,
      ),
    })),
  mutateCourse: async (id, patch, mutation) => {
    // 1) optimiste : l'UI réagit tout de suite, marquée non-synchronisée.
    set((s) => ({
      courses: s.courses.map((c) => (c.id === id ? { ...c, ...patch, synced: false } : c)),
    }));
    // 2) outbox : persistée, idempotente, rejouable après redémarrage.
    await outbox.enqueue({ op: mutation.op, endpoint: mutation.endpoint, payload: mutation.payload, recordId: id });
    // 3) tentative de flush immédiate si en ligne.
    if (get().online) get().sync();
  },

  dark: false,
  density: 'regular',
  setDark: (dark) => set({ dark }),
  setDensity: (density) => set({ density }),
}));
