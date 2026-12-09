import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
export default defineConfig({plugins:[tailwindcss()],build:{rollupOptions:{input:{popup:'popup.html',options:'options.html',background:'src/background.ts'},output:{entryFileNames:'[name].js',chunkFileNames:'assets/[name]-[hash].js'}},target:'es2022'}});
