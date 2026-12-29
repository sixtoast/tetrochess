import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.sixtoast.tetrochess',
  appName: 'TetroChess',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
};

export default config;
