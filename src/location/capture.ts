/**
 * FE-401/402/403 — Capture de position (expo-location).
 *
 * `capturePosition` demande la permission au premier appel et renvoie une
 * position ponctuelle. Module chargé dynamiquement : si absent ou permission
 * refusée, renvoie `null` (l'action terrain reste possible, sans coordonnées).
 */
export interface GeoPoint {
  lat: number;
  lng: number;
  accuracy?: number;
  at: number;
}

export async function capturePosition(): Promise<GeoPoint | null> {
  let Location: any;
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    Location = require('expo-location');
  } catch {
    return null;
  }
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return null;
    const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
    return {
      lat: pos.coords.latitude,
      lng: pos.coords.longitude,
      accuracy: pos.coords.accuracy ?? undefined,
      at: pos.timestamp ?? Date.now(),
    };
  } catch {
    return null;
  }
}

/**
 * FE-403 — suivi de fond échantillonné (scaffold). Démarre un watcher
 * basse-fréquence et renvoie un cleanup. À compléter avec un envoi par lots
 * (outbox `course.position`) et une tâche de fond pour la maîtrise batterie.
 */
export async function watchPosition(onPoint: (p: GeoPoint) => void): Promise<() => void> {
  let Location: any;
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    Location = require('expo-location');
  } catch {
    return () => void 0;
  }
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return () => void 0;
    const sub = await Location.watchPositionAsync(
      { accuracy: Location.Accuracy.Balanced, timeInterval: 15000, distanceInterval: 50 },
      (pos: any) =>
        onPoint({ lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: pos.coords.accuracy, at: pos.timestamp ?? Date.now() }),
    );
    return () => sub?.remove?.();
  } catch {
    return () => void 0;
  }
}
