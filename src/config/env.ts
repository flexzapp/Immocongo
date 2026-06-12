/**
 * FE-002 — Configuration d'environnement.
 *
 * Source unique pour les URLs/secrets d'exécution. Lit `expo.extra` (app.json)
 * via expo-constants, avec surcharge possible par variables `EXPO_PUBLIC_*`
 * (utile en CI / profils EAS). Aucune valeur en dur dans le reste du code.
 */
import Constants from 'expo-constants';

type Extra = {
  apiBaseUrl?: string;
  flexpaieBaseUrl?: string;
  /** quand true, les repositories retombent sur les données mock si l'API échoue. */
  useMockFallback?: boolean;
};

const extra = (Constants.expoConfig?.extra ?? {}) as Extra;

function pick(envValue: string | undefined, extraValue: string | undefined, fallback: string) {
  return envValue || extraValue || fallback;
}

export const env = {
  apiBaseUrl: pick(process.env.EXPO_PUBLIC_API_BASE_URL, extra.apiBaseUrl, 'https://api.immocongo.example'),
  flexpaieBaseUrl: pick(
    process.env.EXPO_PUBLIC_FLEXPAIE_BASE_URL,
    extra.flexpaieBaseUrl,
    'https://api.flexpaie.example',
  ),
  /**
   * Fallback mock activé par défaut tant qu'aucun backend n'est branché.
   * Désactiver via `EXPO_PUBLIC_USE_MOCK_FALLBACK=false` ou `extra.useMockFallback=false`.
   */
  useMockFallback:
    process.env.EXPO_PUBLIC_USE_MOCK_FALLBACK !== undefined
      ? process.env.EXPO_PUBLIC_USE_MOCK_FALLBACK !== 'false'
      : extra.useMockFallback !== false,
  /** timeout réseau par défaut (ms). */
  requestTimeoutMs: 15000,
} as const;

export type Env = typeof env;
