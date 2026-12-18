import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const businessTarget = env.VITE_BUSINESS_PROXY_TARGET || 'http://127.0.0.1:8080';
  const aiTarget = env.VITE_AI_PROXY_TARGET || 'http://127.0.0.1:8000';
  const proxy = {
    '/api': { target: businessTarget, changeOrigin: true },
    '/ai-api': {
      target: aiTarget,
      changeOrigin: true,
      rewrite: (path: string) => path.replace(/^\/ai-api/, ''),
    },
  };
  return {
    plugins: [react()],
    server: { port: 5173, proxy },
    preview: { port: 4173, proxy },
  };
});
