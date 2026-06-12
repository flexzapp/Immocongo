/**
 * FE-108 — Enregistrement du token de notification.
 *
 * Demande la permission, récupère le token Expo et l'envoie au serveur. Le
 * refus est géré sans bloquer. Le module natif est chargé dynamiquement : en
 * son absence (Expo Go SDK 53+, web), la fonction se contente d'un no-op.
 */
import { api } from '@/api/client';
import { endpoints } from '@/api/endpoints';
import { env } from '@/config/env';

export async function registerPush(): Promise<string | null> {
  let Notifications: any;
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    Notifications = require('expo-notifications');
  } catch {
    return null; // module absent → on n'enregistre rien.
  }

  try {
    const settings = await Notifications.getPermissionsAsync();
    let status = settings.status;
    if (status !== 'granted') {
      const req = await Notifications.requestPermissionsAsync();
      status = req.status;
    }
    if (status !== 'granted') return null; // refus → on continue sans push.

    const tokenResponse = await Notifications.getExpoPushTokenAsync();
    const token = tokenResponse?.data as string | undefined;
    if (!token) return null;

    try {
      await api.post(endpoints.pushTokens, { token, platform: 'expo' });
    } catch {
      if (!env.useMockFallback) throw new Error("Échec de l'enregistrement du token");
    }
    return token;
  } catch {
    return null; // jamais bloquant.
  }
}
