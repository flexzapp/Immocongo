/**
 * FE-101 → FE-106 — Service d'authentification.
 *
 * Orchestration du flux OTP → PIN → session. Appelle l'API réelle ; en
 * repli mock (pas de backend), simule des réponses crédibles pour que le
 * parcours soit démontrable de bout en bout dans Expo Go.
 */
import { api } from '@/api/client';
import { endpoints } from '@/api/endpoints';
import { env } from '@/config/env';
import type { Role } from '@/types';
import {
  Session,
  clearSession,
  getRefreshToken,
  rememberPhone,
  saveSession,
} from './session';

function normalizePhone(raw: string): string {
  const digits = raw.replace(/[^\d]/g, '').replace(/^0/, '');
  return `+243${digits}`;
}

function isValidPhone(raw: string): boolean {
  const digits = raw.replace(/[^\d]/g, '').replace(/^0/, '');
  return digits.length === 9; // numéro RDC sans indicatif
}

function isTrivialPin(pin: string): boolean {
  if (!/^\d{4}$/.test(pin)) return true;
  if (/^(\d)\1{3}$/.test(pin)) return true; // 0000, 1111…
  if ('0123456789'.includes(pin) || '9876543210'.includes(pin)) return true; // séquences
  return false;
}

async function mockOr<T>(call: () => Promise<T>, fallback: () => T): Promise<T> {
  try {
    return await call();
  } catch (e) {
    if (env.useMockFallback) return fallback();
    throw e;
  }
}

export const authService = {
  isValidPhone,
  isTrivialPin,
  normalizePhone,

  /** FE-101 — demande un OTP pour le numéro saisi. */
  async requestOtp(rawPhone: string): Promise<{ phone: string }> {
    if (!isValidPhone(rawPhone)) throw new Error('Numéro invalide (9 chiffres attendus).');
    const phone = normalizePhone(rawPhone);
    await mockOr(
      () => api.post(endpoints.auth.otpRequest, { phone }, { auth: false }),
      () => ({ ok: true }),
    );
    await rememberPhone(rawPhone);
    return { phone };
  },

  /**
   * FE-102 — vérifie l'OTP. Renvoie si l'utilisateur doit poser un PIN.
   * En mock, le code « 0000 » est accepté.
   */
  async verifyOtp(phone: string, code: string): Promise<{ needPin: boolean; role: Role }> {
    return mockOr(
      () => api.post<{ needPin: boolean; role: Role }>(endpoints.auth.otpVerify, { phone, code }, { auth: false }),
      () => {
        if (code !== '0000') throw new Error('Code incorrect.');
        return { needPin: true, role: 'driver' };
      },
    );
  },

  /** FE-103 — pose le PIN et ouvre la session. */
  async setPin(phone: string, pin: string, confirm: string): Promise<Session> {
    if (pin !== confirm) throw new Error('Les codes ne correspondent pas.');
    if (isTrivialPin(pin)) throw new Error('PIN trop simple. Évitez 1234, 0000, etc.');
    const s = await mockOr(
      () => api.post<Session>(endpoints.auth.pinSet, { phone, pin }, { auth: false }),
      () => ({ accessToken: 'mock.access', refreshToken: 'mock.refresh', role: 'driver' as Role }),
    );
    await saveSession(s);
    return s;
  },

  /** FE-104 — reconnexion par PIN (utilisateur connu). */
  async loginPin(rawPhone: string, pin: string): Promise<Session> {
    const phone = normalizePhone(rawPhone);
    const s = await mockOr(
      () => api.post<Session>(endpoints.auth.login, { phone, pin }, { auth: false }),
      () => {
        if (isTrivialPin(pin) && pin !== '1234') throw new Error('PIN incorrect.');
        return { accessToken: 'mock.access', refreshToken: 'mock.refresh', role: 'driver' as Role };
      },
    );
    await saveSession(s);
    await rememberPhone(rawPhone);
    return s;
  },

  /** FE-106 — déconnexion : purge serveur + locale. */
  async logout(): Promise<void> {
    const refreshToken = getRefreshToken();
    try {
      await api.post(endpoints.auth.logout, { refreshToken });
    } catch {
      // best-effort : on purge localement quoi qu'il arrive.
    }
    await clearSession();
  },
};
