import { useEffect } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { useAppStore } from '@/store/useAppStore';

/**
 * Branche l'état réseau réel (NetInfo) sur le store.
 * Pilote la bannière de synchro et déclenche l'auto-sync au retour en ligne.
 */
export function useNetwork() {
  const setOnline = useAppStore((s) => s.setOnline);
  useEffect(() => {
    const unsub = NetInfo.addEventListener((state) => {
      setOnline(Boolean(state.isConnected && state.isInternetReachable !== false));
    });
    return unsub;
  }, [setOnline]);
}
