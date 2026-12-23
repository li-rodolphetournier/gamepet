import {defineConfig} from 'vite';
export default defineConfig({build:{lib:{entry:'src/widget.ts',formats:['es'],fileName:()=> 'gamepet.js'},target:'es2022'}});
