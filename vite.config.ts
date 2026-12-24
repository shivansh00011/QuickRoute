import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
export default defineConfig(({mode})=>({
 plugins:[tailwindcss()],
 define:mode==='firefox'?{chrome:'browser'}:{},
 build:{outDir:mode==='firefox'?'dist-firefox':'dist',rollupOptions:{input:{popup:'popup.html',options:'options.html',background:'src/background.ts'},output:{entryFileNames:'[name].js',chunkFileNames:'assets/[name]-[hash].js'}},target:'es2022'}
}));
