import {
  BadgeMeta,
  CourseStatus,
  Driver,
  PayStatus,
  Prestation,
  Truck,
  TruckState,
} from '@/types';

export const USD_TO_CDF = 2800; // taux indicatif

export const prestations: Prestation[] = [
  {
    id: 'PR-2041',
    client: 'Résidence Lemba Terminus',
    contact: 'M. Kabongo Tshibola',
    phone: '+243 81 234 56 78',
    type: 'Entreprise',
    zone: 'Lemba',
    address: 'Av. by-pass 14, Lemba Terminus',
    desc: 'Fosse septique collective, ~12 m³',
    coursesTotal: 3,
    coursesDone: 1,
    capacity: '4 m³ / course',
    usd: 180,
    status: 'en_cours',
    pay: 'a_encaisser',
    time: '08:30',
    synced: true,
  },
  {
    id: 'PR-2042',
    client: 'École Saint-Joseph',
    contact: 'Sœur Marie-Claire',
    phone: '+243 99 887 66 55',
    type: 'Entreprise',
    zone: 'Gombe',
    address: 'Av. de la Justice 220, Gombe',
    desc: 'Vidange préventive, 2 fosses',
    coursesTotal: 2,
    coursesDone: 0,
    capacity: '4 m³ / course',
    usd: 130,
    status: 'planifie',
    pay: 'a_encaisser',
    time: '11:00',
    synced: true,
  },
  {
    id: 'PR-2039',
    client: 'M. Ilunga Patrick',
    contact: 'M. Ilunga Patrick',
    phone: '+243 82 110 22 33',
    type: 'Particulier',
    zone: 'Matete',
    address: 'Q. Tomba, Rue 7 n°45, Matete',
    desc: 'Fosse domestique ~4 m³',
    coursesTotal: 1,
    coursesDone: 1,
    capacity: '4 m³ / course',
    usd: 55,
    status: 'termine',
    pay: 'paye',
    time: '07:10',
    synced: true,
  },
  {
    id: 'PR-2044',
    client: 'Marché de Matete',
    contact: 'Administration du marché',
    phone: '+243 85 770 88 99',
    type: 'Entreprise',
    zone: 'Matete',
    address: 'Bloc sanitaire central, Marché Matete',
    desc: 'Bloc sanitaire public, ~16 m³',
    coursesTotal: 4,
    coursesDone: 0,
    capacity: '4 m³ / course',
    usd: 240,
    status: 'planifie',
    pay: 'a_encaisser',
    time: '14:30',
    synced: false,
  },
  {
    id: 'PR-2031',
    client: 'Hôtel Béatrice (annexe)',
    contact: 'Service technique',
    phone: '+243 81 909 11 22',
    type: 'Entreprise',
    zone: 'Gombe',
    address: 'Bd du 30 Juin, Gombe',
    desc: 'Incident — accès bloqué',
    coursesTotal: 2,
    coursesDone: 0,
    capacity: '4 m³ / course',
    usd: 150,
    status: 'incident',
    pay: 'a_encaisser',
    time: '09:50',
    synced: false,
    incident: 'Accès cour intérieure bloqué par travaux. Reporté en attente client.',
  },
];

export const trucks: Truck[] = [
  { id: 'KIN-4471', cap: '8 m³', driver: 'JP. Mukendi', zone: 'Lemba', state: 'en_course', fuel: 64, next: 1820, courses: 3 },
  { id: 'KIN-2208', cap: '12 m³', driver: 'A. Mbuyi', zone: 'Gombe', state: 'dispo', fuel: 88, next: 4200, courses: 1 },
  { id: 'KIN-1190', cap: '6 m³', driver: 'D. Kalala', zone: 'Masina', state: 'en_course', fuel: 41, next: 600, courses: 2 },
  { id: 'KIN-3356', cap: '8 m³', driver: '—', zone: 'Dépôt', state: 'maintenance', fuel: 20, next: 0, courses: 0 },
];

export const driver: Driver = {
  name: 'Jean-Pierre Mukendi',
  short: 'JP. Mukendi',
  truck: 'KIN-4471',
  cap: '8 m³',
  zone: 'Lemba',
};

export const zones = ['Gombe', 'Lemba', 'Matete', 'Masina', 'Ngaliema', 'Kalamu'];

export const kpi = {
  caJour: 610,
  caSem: 3940,
  courses: 18,
  coursesDone: 11,
  trucksActive: 3,
  trucksTotal: 4,
  incidents: 1,
  pending: 2,
};

export const revByDay = [320, 540, 410, 690, 480, 610, 250]; // L M M J V S D
export const revByZone = [
  { zone: 'Gombe', usd: 1320 },
  { zone: 'Lemba', usd: 980 },
  { zone: 'Matete', usd: 760 },
  { zone: 'Masina', usd: 540 },
  { zone: 'Ngaliema', usd: 340 },
];

/* ---------- Badge metadata ---------- */
export const statusMap: Record<CourseStatus, BadgeMeta> = {
  planifie: { label: 'Planifiée', tone: 'info' },
  en_cours: { label: 'En cours', tone: 'warn' },
  termine: { label: 'Terminée', tone: 'ok' },
  incident: { label: 'Incident', tone: 'danger' },
};
export const payMap: Record<PayStatus, BadgeMeta> = {
  a_encaisser: { label: 'À encaisser', tone: 'neutral' },
  en_attente: { label: 'Paiement en attente', tone: 'warn' },
  paye: { label: 'Payée', tone: 'ok' },
};
export const truckStateMap: Record<TruckState, BadgeMeta> = {
  dispo: { label: 'Disponible', tone: 'ok' },
  en_course: { label: 'En course', tone: 'warn' },
  maintenance: { label: 'Maintenance', tone: 'danger' },
};

/* ---------- Formatters ---------- */
export const fmtUSD = (n: number) => '$' + n.toLocaleString('fr-FR');
export const fmtCDF = (n: number) => (n * USD_TO_CDF).toLocaleString('fr-FR') + ' FC';

const avatarColors = ['#0d5bae', '#128a5c', '#c98a00', '#7a4fc0', '#b4453b', '#0a7d8c'];
export function initials(name: string) {
  const p = name.replace(/^(M\.|Mme|Sœur)\s*/, '').trim().split(/\s+/);
  return ((p[0]?.[0] || '') + (p[1]?.[0] || '')).toUpperCase();
}
export function colorFor(seed: string) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return avatarColors[h % avatarColors.length];
}
