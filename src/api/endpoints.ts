/**
 * FE-002 — Catalogue centralisé des routes API (consommées par les backlogs US).
 * Une seule source pour les chemins → évite les chaînes dispersées dans le code.
 */
export const endpoints = {
  auth: {
    otpRequest: '/auth/otp/request', // US-101
    otpVerify: '/auth/otp/verify', // US-102
    pinSet: '/auth/pin/set', // US-103
    login: '/auth/login', // US-104
    refresh: '/auth/refresh', // US-105
    logout: '/auth/logout', // US-106
  },
  pushTokens: '/push-tokens', // US-108
  clients: '/clients', // US-201
  prestations: '/prestations', // US-202/205
  prestation: (id: string) => `/prestations/${id}`, // US-206
  trucks: '/trucks', // US-204
  reference: { zones: '/reference/zones' }, // US-209
  courses: {
    start: (id: string) => `/courses/${id}/start`, // US-401
    complete: (id: string) => `/courses/${id}/complete`, // US-402
    positions: (id: string) => `/courses/${id}/positions`, // US-403
    incidents: (id: string) => `/courses/${id}/incidents`, // US-405
  },
  uploads: { sign: '/uploads/sign' }, // US-406
  payments: '/payments', // US-501
  paymentSend: (id: string) => `/payments/${id}/send`, // US-502
  receipt: (id: string) => `/payments/${id}/receipt`, // US-505
  receiptSend: (id: string) => `/payments/${id}/receipt/send`, // US-506
  reports: {
    kpi: '/reports/kpi', // US-604
    revenue: '/reports/revenue', // US-605
    export: '/reports/export', // US-606
  },
  assignments: '/assignments', // US-601
  sync: { pull: '/sync/pull', push: '/sync/push' }, // US-302/303
} as const;
