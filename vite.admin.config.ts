import {defineConfig} from 'vite';
import {resolve} from 'node:path';
export default defineConfig({base:'./',define:{__GAMEPET_AVATAR_DIRECTORY__:JSON.stringify('../gamepet-avatars/')},build:{outDir:'dist/admin',emptyOutDir:true,rollupOptions:{input:{index:resolve('index.html'),exemple:resolve('exemple.html')}}}});
