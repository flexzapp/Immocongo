/**
 * FE-605 / FE-503 — Réception des notifications & navigation profonde.
 *
 * Quand l'utilisateur touche une notif (« nouvelle affectation », « paiement
 * confirmé »), on ouvre l'écran concerné. À brancher sur le NavigationContainer
 * via une `navigationRef`. No-op si expo-notifications est absent.
 */
import type { NavigationContainerRef } from '@react-navigation/native';
import type { RootStackParamList } from '@/navigation/types';

type PushData = {
  type?: 'assignment' | 'payment' | 'incident';
  prestationId?: string;
};

export function routeFromNotification(
  nav: NavigationContainerRef<RootStackParamList>,
  data: PushData,
) {
  if (!data?.prestationId) return;
  switch (data.type) {
    case 'payment':
    case 'assignment':
    case 'incident':
    default:
      nav.navigate('PrestationDetail', { id: data.prestationId });
  }
}

/** Branche les handlers premier-plan/arrière-plan. Renvoie un cleanup. */
export function attachNotificationHandlers(
  nav: NavigationContainerRef<RootStackParamList>,
): () => void {
  let Notifications: any;
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    Notifications = require('expo-notifications');
  } catch {
    return () => void 0;
  }

  const sub = Notifications.addNotificationResponseReceivedListener((response: any) => {
    const data = response?.notification?.request?.content?.data as PushData;
    routeFromNotification(nav, data ?? {});
  });
  return () => sub?.remove?.();
}
