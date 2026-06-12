/**
 * FE-701 — Internationalisation (i18next + expo-localization).
 *
 * FR par défaut, prêt pour Lingala/EN. Importé une fois (App.tsx) pour init.
 * Les nouveaux écrans utilisent `t('clé')` ; la passe d'extraction des chaînes
 * existantes se fait progressivement sans changer cette infra.
 */
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { fr } from './fr';

function deviceLanguage(): string {
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const Localization = require('expo-localization');
    return Localization.getLocales?.()[0]?.languageCode ?? 'fr';
  } catch {
    return 'fr';
  }
}

if (!i18n.isInitialized) {
  i18n.use(initReactI18next).init({
    resources: { fr: { translation: fr } },
    lng: deviceLanguage() === 'fr' ? 'fr' : 'fr', // FR forcé tant que ln/en absents
    fallbackLng: 'fr',
    interpolation: { escapeValue: false },
    returnNull: false,
  });
}

export default i18n;
