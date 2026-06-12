import React from 'react';
import { Placeholder } from '@/screens/Placeholder';

export function NewDemandeScreen() {
  return (
    <Placeholder
      title="Nouvelle demande"
      subtitle="Créer une prestation"
      icon="plus"
      note="Formulaire client (particulier/entreprise), adresse + zone, volume estimé, nombre de courses, planification et tarif."
    />
  );
}
