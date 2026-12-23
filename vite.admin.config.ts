import {defineConfig} from 'vite';
import {resolve} from 'node:path';
export default defineConfig({base:'./',build:{outDir:'dist/admin',emptyOutDir:true,rollupOptions:{input:{index:resolve('index.html'),exemple:resolve('exemple.html')}}}});
