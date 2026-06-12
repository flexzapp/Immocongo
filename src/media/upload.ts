/**
 * FE-406 — Compression & upload de photo (URL signée).
 *
 * 1) choix/caméra (expo-image-picker), 2) compression (expo-image-manipulator),
 * 3) demande d'URL signée (`POST /uploads/sign`), 4) PUT direct. Tout est
 * tolérant à l'absence de module / backend afin de rester démontrable.
 */
import { api } from '@/api/client';
import { endpoints } from '@/api/endpoints';
import { env } from '@/config/env';

export interface LocalPhoto {
  uri: string;
  width?: number;
  height?: number;
}

/** Ouvre la galerie/caméra. Renvoie null si annulé/indisponible. */
export async function pickPhoto(fromCamera = false): Promise<LocalPhoto | null> {
  let ImagePicker: any;
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    ImagePicker = require('expo-image-picker');
  } catch {
    return null;
  }
  try {
    const perm = fromCamera
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (perm.status !== 'granted') return null;
    const res = fromCamera
      ? await ImagePicker.launchCameraAsync({ quality: 0.7 })
      : await ImagePicker.launchImageLibraryAsync({ quality: 0.7 });
    if (res.canceled || !res.assets?.length) return null;
    const a = res.assets[0];
    return { uri: a.uri, width: a.width, height: a.height };
  } catch {
    return null;
  }
}

async function compress(uri: string): Promise<string> {
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const Manip = require('expo-image-manipulator');
    const out = await Manip.manipulateAsync(uri, [{ resize: { width: 1280 } }], {
      compress: 0.6,
      format: Manip.SaveFormat.JPEG,
    });
    return out.uri;
  } catch {
    return uri; // pas de compression dispo → on envoie l'original.
  }
}

/**
 * Compresse puis upload via URL signée. Renvoie l'URL/clé serveur, ou l'URI
 * locale en repli (l'upload réel sera rejoué à la reconnexion via l'outbox).
 */
export async function compressAndUpload(photo: LocalPhoto): Promise<string> {
  const uri = await compress(photo.uri);
  try {
    const sign = await api.post<{ uploadUrl: string; fileUrl: string }>(endpoints.uploads.sign, {
      contentType: 'image/jpeg',
    });
    const blob = await (await fetch(uri)).blob();
    await fetch(sign.uploadUrl, { method: 'PUT', body: blob, headers: { 'Content-Type': 'image/jpeg' } });
    return sign.fileUrl;
  } catch (e) {
    if (env.useMockFallback) return uri; // repli : on garde l'URI locale.
    throw e;
  }
}
