import react from '@vitejs/plugin-react'
import type {UserConfig} from 'vite';
import {defineConfig} from 'vite'
import pluginChecker from 'vite-plugin-checker';
import reduxHmr from 'vite-plugin-redux-hmr';

export const baseViteConfig: UserConfig = {
  css: {
    modules: {
      localsConvention: 'camelCaseOnly'
    }
  },
  plugins: [
    react(),
    pluginChecker({typescript: {
      tsconfigPath: './tsconfig.app.json'
    }}),
    reduxHmr({
      storeIndexFilePath: 'src/redux/buildClientStore.ts',
      storeReducersFilePath: 'src/redux/clientReducer.ts'
    })
  ],
  server: {
    open: true,
    port: 3000
  },
  assetsInclude: ['**/*.txt']
};

// https://vite.dev/config/
export default defineConfig(baseViteConfig);
