import { View, Text } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import React, { useCallback, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts, Outfit_400Regular, Outfit_600SemiBold, Outfit_700Bold } from '@expo-google-fonts/outfit';
import { AppNavigator } from './src/AppNavigator';

// Removed for troubleshooting
// SplashScreen.preventAutoHideAsync();

export default function App() {
  const [fontsLoaded] = useFonts({
    'Outfit-Regular': Outfit_400Regular,
    'Outfit-SemiBold': Outfit_600SemiBold,
    'Outfit-Bold': Outfit_700Bold,
  });

  useEffect(() => {
    // Force hide splash screen after 5 seconds if fonts don't load
    const timer = setTimeout(async () => {
      await SplashScreen.hideAsync().catch(() => {});
    }, 5000);
    return () => clearTimeout(timer);
  }, []);

  const onLayoutRootView = useCallback(async () => {
    if (fontsLoaded) {
      await SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontsLoaded]);

  // Removed "if (!fontsLoaded) return null" to prevent blank screen

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <View style={{ position: 'absolute', top: 50, left: 10, zIndex: 999 }}>
        <Text style={{ backgroundColor: 'red', color: 'white', padding: 5 }}>DEBUG: APP RUNNING v14</Text>
      </View>
      <SafeAreaProvider onLayout={onLayoutRootView}>
        <AppNavigator />
        <StatusBar style="auto" />
        <Toast />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
