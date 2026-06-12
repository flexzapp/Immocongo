/**
 * FE-201 — Repositories : source unique de données pour les écrans.
 *
 * Chaque méthode appelle l'API réelle (via `api`) et, si `env.useMockFallback`
 * est actif, retombe sur les données mock en cas d'échec réseau/HTTP. Ainsi
 * l'app tourne immédiatement (Expo Go, pas de backend) et basculera
 * automatiquement sur le serveur dès qu'il répondra.
 *
 * En FE-302, la lecture passera « local-first » via la base SQLite (src/db).
 */
import { api } from '@/api/client';
import { endpoints } from '@/api/endpoints';
import { env } from '@/config/env';
import {
  prestations as mockPrestations,
  trucks as mockTrucks,
  zones as mockZones,
  kpi as mockKpi,
  revByDay as mockRevByDay,
  revByZone as mockRevByZone,
} from '@/data/mock';
import type { Prestation, Truck } from '@/types';

/** Exécute `call`, retombe sur `fallback()` si l'API échoue et le mock est actif. */
async function withFallback<T>(call: () => Promise<T>, fallback: () => T): Promise<T> {
  try {
    return await call();
  } catch (e) {
    if (env.useMockFallback) {
      if (__DEV__) console.warn('[repo] API indisponible, repli mock :', (e as Error)?.message);
      return fallback();
    }
    throw e;
  }
}

export interface PrestationFilter {
  scope?: 'mine' | 'all';
  status?: Prestation['status'];
}

export const prestationsRepo = {
  list: (filter: PrestationFilter = {}) =>
    withFallback(
      () => {
        const qs = new URLSearchParams();
        if (filter.scope) qs.set('scope', filter.scope);
        if (filter.status) qs.set('status', filter.status);
        const q = qs.toString();
        return api.get<Prestation[]>(`${endpoints.prestations}${q ? `?${q}` : ''}`);
      },
      () => mockPrestations.filter((p) => (filter.status ? p.status === filter.status : true)),
    ),

  byId: (id: string) =>
    withFallback(
      () => api.get<Prestation>(endpoints.prestation(id)),
      () => {
        const found = mockPrestations.find((p) => p.id === id);
        if (!found) throw new Error('Prestation introuvable');
        return found;
      },
    ),

  create: (input: Partial<Prestation>) =>
    // Pas de repli mock en écriture : géré en offline par l'outbox (FE-304).
    api.post<Prestation>(endpoints.prestations, input),
};

export const trucksRepo = {
  list: () => withFallback(() => api.get<Truck[]>(endpoints.trucks), () => mockTrucks),
};

// ---- Référentiel (zones) avec cache léger (FE-207) --------------------------
let zonesCache: string[] | null = null;
export const referenceRepo = {
  zones: async () => {
    if (zonesCache) return zonesCache;
    zonesCache = await withFallback(
      () => api.get<string[]>(endpoints.reference.zones),
      () => mockZones,
    );
    return zonesCache;
  },
};

// ---- Reports / KPI (FE-601/602) --------------------------------------------
export interface Kpi {
  caJour: number;
  caSem: number;
  courses: number;
  coursesDone: number;
  trucksActive: number;
  trucksTotal: number;
  incidents: number;
  pending: number;
}
export interface RevenueReport {
  byDay: number[];
  byZone: { zone: string; usd: number }[];
}

export const reportsRepo = {
  kpi: () => withFallback(() => api.get<Kpi>(endpoints.reports.kpi), () => mockKpi),
  revenue: (period: 'day' | 'week' | 'month' = 'week') =>
    withFallback(
      () => api.get<RevenueReport>(`${endpoints.reports.revenue}?period=${period}`),
      () => ({ byDay: mockRevByDay, byZone: mockRevByZone }),
    ),
};

export const clientsRepo = {
  create: (input: { name: string; phone: string; type: string }) =>
    api.post<{ id: string; name: string }>(endpoints.clients, input),
};

// ---- Affectations (FE-603) -------------------------------------------------
export interface Assignment {
  id: string;
  prestationId: string;
  truckId: string;
  slot: string;
}
export const assignmentsRepo = {
  create: (input: { prestationId: string; truckId: string; slot: string }) =>
    withFallback(
      () => api.post<Assignment>(endpoints.assignments, input),
      () => ({ id: 'ASG-' + Math.floor(Math.random() * 9999), ...input }),
    ),
};

// ---- Paiements Flexpaie (FE-501/502/504) -----------------------------------
export interface Payment {
  id: string;
  link: string;
  ussd?: string;
  status: 'en_attente' | 'paye' | 'echoue';
}
export interface Receipt {
  url: string;
  number: string;
}

export const paymentsRepo = {
  /** FE-501 — génère un lien/USSD. Idempotent côté serveur (pas de doublon). */
  create: (prestationId: string, usd: number) =>
    withFallback(
      () => api.post<Payment>(endpoints.payments, { prestationId, amountUsd: usd }),
      () => ({
        id: 'PAY-' + prestationId,
        link: `https://pay.flexpaie.example/${prestationId}`,
        ussd: '*144*1*' + Math.floor(usd) + '#',
        status: 'en_attente' as const,
      }),
    ),

  /** FE-502 — déclenche l'envoi serveur (SMS/WhatsApp). */
  send: (paymentId: string, channel: 'sms' | 'whatsapp') =>
    withFallback(
      () => api.post<{ ok: boolean }>(endpoints.paymentSend(paymentId), { channel }),
      () => ({ ok: true }),
    ),

  /** FE-505 — URL signée du reçu PDF. */
  receipt: (paymentId: string) =>
    withFallback(
      () => api.get<Receipt>(endpoints.receipt(paymentId)),
      () => ({ url: `https://files.immocongo.example/receipts/${paymentId}.pdf`, number: paymentId.replace('PAY-', 'REC-') }),
    ),

  receiptSend: (paymentId: string, channel: 'sms' | 'whatsapp') =>
    withFallback(
      () => api.post<{ ok: boolean }>(endpoints.receiptSend(paymentId), { channel }),
      () => ({ ok: true }),
    ),
};
