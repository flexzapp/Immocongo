# ImmoCongo

Application mobile de gestion des vidanges de fosses septiques en RDC
(Expo / React Native + TypeScript).

## Démarrage

```bash
npm install
npx expo start        # puis Expo Go (Android) ou un dev build
```

> **Node.js requis** (LTS 20/22). Tapez `a` pour Android, `w` pour le web.

L'app démarre **sans backend** : la couche données utilise un *mock-fallback*
(voir ci-dessous). Dès que `apiBaseUrl` répond, elle bascule automatiquement sur
le serveur.

## Configuration

`app.json → expo.extra` (surchargé par les variables `EXPO_PUBLIC_*` en CI/EAS) :

| Clé | Rôle |
|---|---|
| `apiBaseUrl` | base URL de l'API |
| `flexpaieBaseUrl` | base URL Flexpaie |
| `useMockFallback` | `true` = repli mock si l'API échoue (défaut) |

## Architecture (`src/`)

| Dossier | Rôle |
|---|---|
| `config/` | configuration d'environnement (`env`) |
| `api/` | client HTTP (auth, refresh 401, erreurs typées) + `endpoints` |
| `auth/` | session chiffrée (secure-store) + `authService` (OTP/PIN) |
| `data/repositories/` | accès données avec repli mock |
| `db/` | base locale clé-valeur (sqlite → async-storage → mémoire) |
| `sync/` | **offline** : `outbox`, `pull`, `push` (409→pull→push), auto-sync |
| `location/`, `media/`, `notifications/` | GPS, upload photo, push |
| `i18n/` | internationalisation (FR par défaut) |
| `components/`, `screens/`, `navigation/`, `theme/`, `store/` | UI |

### Synchronisation hors-ligne

Chaque action terrain est appliquée de façon **optimiste** (`mutateCourse`),
persistée dans l'**outbox** avec un `client_mutation_id` (idempotence), puis
poussée au serveur. Au retour réseau, la synchro se relance seule (back-off,
verrou anti-concurrence). L'outbox survit au redémarrage.

## Build (EAS)

`eas.json` définit trois profils — `development` (dev client, APK, mock on),
`preview` (staging, APK), `production` (AAB, auto-increment). Un **compte Expo**
et `eas-cli` sont requis :

```bash
npx eas build --profile preview --platform android
```

## Ce qui nécessite un dev build ou des comptes tiers

Ces fonctionnalités sont **codées et dégradent proprement** dans Expo Go, mais
ne sont pleinement actives qu'avec un dev build EAS et/ou un service externe :

- **SQLite natif** (offline) — repli AsyncStorage/mémoire sinon.
- **Carte temps réel** (`react-native-maps`) — placeholder dans Expo Go.
- **Notifications push** (`expo-notifications`) — nécessite un projet EAS.
- **Caméra / galerie** (`expo-image-picker`), **partage** (`expo-sharing`).
- **Flexpaie, SMS, WhatsApp, stockage S3/R2** — comptes et contrats tiers.

## Scripts

```bash
npm run typecheck   # tsc --noEmit
npm run lint        # eslint
```
