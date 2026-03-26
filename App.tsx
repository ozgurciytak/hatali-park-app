import { GestureHandlerRootView } from 'react-native-gesture-handler';
import React, { useCallback, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts, Outfit_400Regular, Outfit_600SemiBold, Outfit_700Bold } from '@expo-google-fonts/outfit';
import { AppNavigator } from './src/AppNavigator';

import { AuthService } from './src/services/AuthService';

// Add for Build #26: Auto Create Bilhiz Admin
// SplashScreen.preventAutoHideAsync();

export default function App() {
  const [fontsLoaded] = useFonts({
    'Outfit-Regular': Outfit_400Regular,
    'Outfit-SemiBold': Outfit_600SemiBold,
    'Outfit-Bold': Outfit_700Bold,
  });

  useEffect(() => {
    // Attempt to create the bilhiz admin account secretly on launch
    const setupAdmin = async () => {
      try {
        await AuthService.signUp(
          'admin@bilhiz.com',
          'admin123',
          'Bilhiz Yönetici',
          '05001112233',
          '10000000000',
          'Bilhiz Office',
          'user'
        );
      } catch (e) {
        // Assume already exists or failed silently
      }
    };
    setupAdmin();

    const timeout = setTimeout(() => {
      SplashScreen.hideAsync().catch(() => {});
    }, 5000);
    return () => clearTimeout(timeout);
  }, []);

  const onLayoutRootView = useCallback(async () => {
    if (fontsLoaded) {
      await SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontsLoaded]);

  // Removed "if (!fontsLoaded) return null" to prevent blank screen

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider onLayout={onLayoutRootView}>
        <AppNavigator />
        <StatusBar style="auto" />
        <Toast />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
