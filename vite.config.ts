import {defineConfig} from 'vite';
export default defineConfig(({command})=>({define:{__GAMEPET_AVATAR_DIRECTORY__:JSON.stringify(command==='serve'?'/gamepet-avatars/':'./gamepet-avatars/')},build:{lib:{entry:'src/widget.ts',formats:['es'],fileName:()=> 'gamepet.js'},target:'es2022'}}));
