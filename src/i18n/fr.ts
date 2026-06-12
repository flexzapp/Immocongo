/** FR — langue par défaut. Étendre avec ln (Lingala) / en sans changer les clés. */
export const fr = {
  common: {
    retry: 'Réessayer',
    loading: 'Chargement…',
    empty: 'Rien à afficher',
    cancel: 'Annuler',
    save: 'Enregistrer',
    next: 'Continuer',
    back: 'Retour',
  },
  sync: {
    synced: 'Tout est synchronisé',
    offline: 'Mode hors-ligne',
    syncing: 'Synchronisation…',
    pending_one: '{{count}} action à synchroniser',
    pending_other: '{{count}} actions à synchroniser',
    action: 'Synchroniser',
  },
  auth: {
    phoneLabel: 'Numéro de téléphone',
    pinLabel: 'Code PIN',
    signIn: 'Se connecter',
    sendCode: 'Recevoir le code',
    otpTitle: 'Code de vérification',
    otpHint: 'Saisissez le code à 4 chiffres reçu par SMS.',
    resend: 'Renvoyer le code',
    setPinTitle: 'Créez votre code PIN',
    confirmPin: 'Confirmez le code',
    invalidPhone: 'Numéro invalide (9 chiffres attendus).',
    wrongCode: 'Code incorrect.',
    trivialPin: 'PIN trop simple. Évitez 1234, 0000, etc.',
    offlineHint: 'Vos données restent disponibles hors-ligne',
  },
  driver: {
    home: 'Accueil',
    prestations: 'Prestations',
    history: 'Historique',
    account: 'Compte',
  },
} as const;

export type Resources = typeof fr;
