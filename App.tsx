import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts, Sora_700Bold, Sora_800ExtraBold } from '@expo-google-fonts/sora';
import { PlusJakartaSans_400Regular, PlusJakartaSans_600SemiBold } from '@expo-google-fonts/plus-jakarta-sans';
import { ThemeProvider } from '@/theme';
import { useNetwork } from '@/hooks/useNetwork';
import { useAppStore } from '@/store/useAppStore';
import { RootNavigator } from '@/navigation/RootNavigator';
import { palette } from '@/theme/tokens';

function AppInner() {
  // branche l'état réseau réel sur le store (bannière de synchro)
  useNetwork();
  const dark = useAppStore((s) => s.dark);
  return (
    <>
      <StatusBar style={dark ? 'light' : 'dark'} />
      <RootNavigator />
    </>
  );
}

export default function App() {
  const [loaded] = useFonts({
    // mappés sur les clefs utilisées dans les tokens (theme/tokens.ts → fonts)
    Sora: Sora_700Bold,
    Sora_800: Sora_800ExtraBold,
    PlusJakartaSans: PlusJakartaSans_400Regular,
    PlusJakartaSans_600: PlusJakartaSans_600SemiBold,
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
