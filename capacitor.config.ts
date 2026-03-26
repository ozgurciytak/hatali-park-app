import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.ozgur.hataliparkapp',
  appName: 'Hatali Park',
  webDir: 'dist',
  server: {
    androidScheme: 'http'
  }
};

export default config;
