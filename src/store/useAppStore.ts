import { create } from 'zustand';
import { prestations as seed } from '@/data/mock';
import { Density } from '@/theme/tokens';
import { Prestation, Role } from '@/types';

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
  login: () => void;
  logout: () => void;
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

  // préférences UI (tweaks)
  dark: boolean;
  density: Density;
  setDark: (v: boolean) => void;
  setDensity: (d: Density) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  authed: false,
  role: 'driver',
  login: () => set({ authed: true }),
  logout: () => set({ authed: false }),
  setRole: (role) => set({ role }),

  online: true,
  pending: 2,
  syncing: false,
  setOnline: (online) => {
    set({ online });
    // auto-synchro au retour de connexion
    if (online && get().pending > 0) setTimeout(() => get().sync(), 900);
  },
  enqueue: () => set((s) => ({ pending: s.pending + 1 })),
  sync: () => {
    const { syncing, pending } = get();
    if (syncing || pending === 0) return;
    set({ syncing: true });
    // simulation du flush de l'outbox vers l'API
    setTimeout(() => {
      set((s) => ({
        syncing: false,
        pending: 0,
        courses: s.courses.map((c) => ({ ...c, synced: true })),
      }));
    }, 1600);
  },

  courses: seed.map((c) => ({ ...c })),
  updateCourse: (id, patch) =>
    set((s) => ({
      courses: s.courses.map((c) =>
        c.id === id ? { ...c, ...patch, synced: s.online } : c,
      ),
      pending: s.online ? s.pending : s.pending + 1,
    })),

  dark: false,
  density: 'regular',
  setDark: (dark) => set({ dark }),
  setDensity: (density) => set({ density }),
}));
