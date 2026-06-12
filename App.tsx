import React, { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  useFonts,
  Sora_400Regular,
  Sora_600SemiBold,
  Sora_700Bold,
  Sora_800ExtraBold,
} from '@expo-google-fonts/sora';
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
} from '@expo-google-fonts/plus-jakarta-sans';
import { ThemeProvider } from '@/theme';
import { useNetwork } from '@/hooks/useNetwork';
import { useAppStore } from '@/store/useAppStore';
import { RootNavigator } from '@/navigation/RootNavigator';
import { palette } from '@/theme/tokens';
import { setOnUnauthorized } from '@/api/client';
import { initSync } from '@/sync';
import '@/i18n';

function AppInner() {
  // branche l'état réseau réel sur le store (bannière de synchro)
  useNetwork();
  const dark = useAppStore((s) => s.dark);
  const booting = useAppStore((s) => s.booting);
  const bootstrap = useAppStore((s) => s.bootstrap);
  const logout = useAppStore((s) => s.logout);

  // FE-003 — amorçage de session ; FE-105 — retour Login propre sur 401 définitif.
  useEffect(() => {
    bootstrap();
    setOnUnauthorized(() => useAppStore.setState({ authed: false }));
    initSync();
    return () => setOnUnauthorized(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (booting) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: palette.brandDeep }}>
        <ActivityIndicator color="#fff" />
      </View>
    );
  }

  return (
    <>
      <StatusBar style={dark ? 'light' : 'dark'} />
      <RootNavigator />
    </>
  );
}

export default function App() {
  const [loaded] = useFonts({
    // une famille par graisse (FE-005) — mappées sur les clefs des tokens.
    Sora_400: Sora_400Regular,
    Sora_600: Sora_600SemiBold,
    Sora: Sora_700Bold,
    Sora_800: Sora_800ExtraBold,
    PlusJakartaSans: PlusJakartaSans_400Regular,
    PlusJakartaSans_500: PlusJakartaSans_500Medium,
    PlusJakartaSans_600: PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700: PlusJakartaSans_700Bold,
  });

  if (!loaded) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: palette.brandDeep }}>
        <ActivityIndicator color="#fff" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AppInner />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
