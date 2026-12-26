import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: true,
    hmr: false,
    ws: false,
    watch: {
      ignored: [
        '**/public/assets/aistudio/**',
        '**/docs/**',
        '**/.aistudio/**',
        '**/.playwright-cli/**',
        '**/.git/**',
      ],
    },
    fs: {
      deny: [
        '.env',
        '.env.*',
        '*.{crt,pem}',
        '**/.git/**',
        '**/server.ts',
        '**/package.json',
        '**/package-lock.json',
        '**/tsconfig.json',
      ],
    },
  },
});
