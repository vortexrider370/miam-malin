import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

// index.html : page d'accueil publique (entrée du site, à la racine).
// app.html   : l'application Frigo Futé, ouverte depuis les boutons « Essayer gratuitement ».
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        landing: resolve(import.meta.dirname, 'index.html'),
        app: resolve(import.meta.dirname, 'app.html'),
        mentions: resolve(import.meta.dirname, 'mentions-legales.html'),
        confidentialite: resolve(import.meta.dirname, 'confidentialite.html'),
        cgu: resolve(import.meta.dirname, 'cgu.html'),
        cookies: resolve(import.meta.dirname, 'cookies.html'),
        contact: resolve(import.meta.dirname, 'contact.html'),
        tarifs: resolve(import.meta.dirname, 'tarifs.html'),
        cgv: resolve(import.meta.dirname, 'cgv.html'),
      },
    },
  },
});
