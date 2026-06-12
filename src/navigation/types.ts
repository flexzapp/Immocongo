import { NavigatorScreenParams } from '@react-navigation/native';

export type DriverTabsParamList = {
  Accueil: undefined;
  Prestations: undefined;
  Historique: undefined;
  Compte: undefined;
};

export type SupervisorTabsParamList = {
  Tableau: undefined;
  Planning: undefined;
  Flotte: undefined;
  Rapports: undefined;
};

export type RootStackParamList = {
  Login: undefined;
  Otp: { phone: string };
  SetPin: { phone: string };
  DriverMain: NavigatorScreenParams<DriverTabsParamList>;
  SupervisorMain: NavigatorScreenParams<SupervisorTabsParamList>;
  PrestationDetail: { id: string };
  CourseTracking: { id: string };
  Payment: { id: string };
  Receipt: { id: string };
  NewDemande: undefined;
};
