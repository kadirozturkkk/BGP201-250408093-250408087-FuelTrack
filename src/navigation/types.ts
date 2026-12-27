import type { NavigatorScreenParams } from '@react-navigation/native';

// Alt sekmeler (Tab)
export type TabParamList = {
  Home: undefined;
  History: undefined;
  Vehicles: undefined;
  Stats: undefined;
  Profile: undefined;
};

// Ana yığın (Stack). Parametresi olan ekranlar burada tiplenir.
export type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  MainTabs: NavigatorScreenParams<TabParamList>;
  FillForm: { fillId?: string } | undefined; // fillId varsa düzenleme
  VehicleForm: { vehicleId?: string } | undefined;
  Compare: undefined;
  FillMap: undefined;
};
