import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  const beHost = env.VITE_BE_HOST || 'localhost';
  const bePort = env.VITE_BE_PORT || '3000';

  return {
    plugins: [react()],
    server: {
      host: env.APP_HOST || 'localhost',
      port: parseInt(env.APP_PORT) || 5173,
      https: {
        key:  fs.readFileSync(path.resolve(env.TLS_KEY_PATH)),
        cert: fs.readFileSync(path.resolve(env.TLS_CERT_PATH)),
      },
      proxy: {
        '/auth': {
          target: `https://${beHost}:${bePort}`,
          changeOrigin: true,
          secure: false,
        },
        '/users': {
          target: `https://${beHost}:${bePort}`,
          changeOrigin: true,
          secure: false,
        },
        '/permissions': {
          target: `https://${beHost}:${bePort}`,
          changeOrigin: true,
          secure: false,
        },
        '/tenants': {
          target: `https://${beHost}:${bePort}`,
          changeOrigin: true,
          secure: false,
        },
        '/uploads': {
          target: `https://${beHost}:${bePort}`,
          changeOrigin: true,
          secure: false,
        },
      },
    },
  };
});
