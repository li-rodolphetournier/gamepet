import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {ROUTES,screenForPath,adminScreen,PLAYER_MENU,ADMIN_MENU} from '../apps/web/app/routes.ts';
test('each player, administration and floating widget screen has its own Next route',()=>{
 for(const [screen,path] of Object.entries(ROUTES)){assert.equal(screenForPath(path),screen);assert.ok(existsSync('apps/web/app'+path+'/page.tsx'),path);}
 assert.equal(screenForPath('/'),'companion');assert.equal(screenForPath('/inconnue'),undefined);
 for(const [screen] of PLAYER_MENU)assert.equal(adminScreen(screen),false);
 for(const [screen] of ADMIN_MENU)assert.equal(adminScreen(screen),true);
});
