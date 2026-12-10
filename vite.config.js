import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// base './' permite publicar la carpeta dist en cualquier ruta o hosting.
// En desarrollo (npm run dev), las llamadas a ./api las responde el PHP de Laragon.
// Si tu Laragon usa otra dirección, ponla en un archivo .env:  API_PROXY=http://localhost/accexuri-landing
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react()],
    base: './',
    server: {
      proxy: {
        '/api': {
          target: env.API_PROXY || 'http://accexuri-landing.test',
          changeOrigin: true,
          rewrite: (p) => `/public${p}`,
        },
      },
    },
  };
});
