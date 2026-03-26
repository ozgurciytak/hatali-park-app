import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.ozgur.hataliparkapp',
  appName: 'Hatali Park',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    allowNavigation: ['dsnsxdutntllcvcproki.supabase.co']
  },
  plugins: {
    CapacitorHttp: {
      enabled: true
    },
    CapacitorCookies: {
      enabled: true
    }
  }
};

export default config;
