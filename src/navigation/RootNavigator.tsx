import React from 'react';
import { DefaultTheme, NavigationContainer, Theme as NavTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAppStore } from '@/store/useAppStore';
import { useTheme } from '@/theme';
import { RootStackParamList } from './types';
import { DriverTabs } from './DriverTabs';
import { SupervisorTabs } from './SupervisorTabs';
import { LoginScreen } from '@/screens/auth/LoginScreen';
import { OtpScreen } from '@/screens/auth/OtpScreen';
import { SetPinScreen } from '@/screens/auth/SetPinScreen';
import { PrestationDetailScreen } from '@/screens/driver/PrestationDetailScreen';
import { CourseTrackingScreen } from '@/screens/driver/CourseTrackingScreen';
import { PaymentScreen } from '@/screens/driver/PaymentScreen';
import { ReceiptScreen } from '@/screens/driver/ReceiptScreen';
import { NewDemandeScreen } from '@/screens/supervisor/NewDemandeScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const authed = useAppStore((s) => s.authed);
  const role = useAppStore((s) => s.role);
  const { colors } = useTheme();

  const navTheme: NavTheme = {
    ...DefaultTheme,
    colors: { ...DefaultTheme.colors, background: colors.bg, card: colors.surface, text: colors.ink, border: colors.line, primary: colors.brand },
  };

  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
        {!authed ? (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Otp" component={OtpScreen} />
            <Stack.Screen name="SetPin" component={SetPinScreen} />
          </>
        ) : (
          <>
            {role === 'driver' ? (
              <Stack.Screen name="DriverMain" component={DriverTabs} />
            ) : (
              <Stack.Screen name="SupervisorMain" component={SupervisorTabs} />
            )}
            {/* Détails poussés au-dessus des tabs → la barre du bas disparaît, comme dans la maquette */}
            <Stack.Screen name="PrestationDetail" component={PrestationDetailScreen} />
            <Stack.Screen name="CourseTracking" component={CourseTrackingScreen} />
            <Stack.Screen name="Payment" component={PaymentScreen} />
            <Stack.Screen name="Receipt" component={ReceiptScreen} />
            <Stack.Screen name="NewDemande" component={NewDemandeScreen} options={{ presentation: 'modal' }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
