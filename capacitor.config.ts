import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.crkhomes.admin',
  appName: 'CRK Homes Admin',
  webDir: 'dist/crk-admin/browser',
  server: {
    androidScheme: 'https',
  },
};

export default config;
