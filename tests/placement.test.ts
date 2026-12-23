import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readPlacement,DEFAULT_PLACEMENT,toPixels,fromPixels} from '../src/placement.ts';
const viewport={width:1000,height:800},card={width:240,height:300};
test('default placement is bottom right within margin',()=>assert.deepEqual(toPixels(DEFAULT_PLACEMENT,viewport,card),{x:752,y:492}));
test('drag clamps to visible area',()=>assert.deepEqual(fromPixels(-100,3000,DEFAULT_PLACEMENT,viewport,card),{x:0,y:1,minimized:false}));
test('position restores proportionally at different viewport sizes',()=>{const p=fromPixels(380,250,DEFAULT_PLACEMENT,viewport,card);assert.deepEqual(toPixels(p,viewport,card),{x:380,y:250});assert.deepEqual(toPixels(p,{width:500,height:400},card),{x:130,y:50});});
test('minimization preserves position and flags',()=>{const p={x:1,y:1,minimized:true};assert.deepEqual(toPixels(p,viewport,{width:90,height:90}),{x:902,y:702});assert.deepEqual(readPlacement(p),p);});
test('corrupt values and extreme sizes are safe',()=>{assert.deepEqual(readPlacement({x:NaN,y:7,minimized:'yes'}),DEFAULT_PLACEMENT);assert.deepEqual(toPixels(DEFAULT_PLACEMENT,{width:50,height:50},card),{x:0,y:0});});
