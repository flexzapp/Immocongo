/** ImmoCongo — modèle de domaine (assainissement / vidange). */

export type Role = 'driver' | 'supervisor';

export type CourseStatus = 'planifie' | 'en_cours' | 'termine' | 'incident';
export type PayStatus = 'a_encaisser' | 'en_attente' | 'paye';
export type ClientType = 'Particulier' | 'Entreprise';
export type TruckState = 'dispo' | 'en_course' | 'maintenance';

/** Une prestation = une demande client, souvent décomposée en plusieurs courses. */
export interface Prestation {
  id: string;
  client: string;
  contact: string;
  phone: string;
  type: ClientType;
  zone: string;
  address: string;
  desc: string;
  coursesTotal: number;
  coursesDone: number;
  capacity: string;
  usd: number;
  status: CourseStatus;
  pay: PayStatus;
  time: string;
  /** false = mutation locale non encore poussée au serveur (file d'attente). */
  synced: boolean;
  incident?: string;
}

export interface Truck {
  id: string;
  cap: string;
  driver: string;
  zone: string;
  state: TruckState;
  fuel: number;
  next: number;
  courses: number;
}

export interface Driver {
  name: string;
  short: string;
  truck: string;
  cap: string;
  zone: string;
}

export interface BadgeMeta {
  label: string;
  /** clef de ton sémantique → couleur via le thème. */
  tone: 'info' | 'warn' | 'ok' | 'danger' | 'neutral';
}
