import test from 'node:test';import assert from 'node:assert/strict';import {toGeo,toWorld,canCollect,validateProfile} from './game.js';
test('geospatial coordinates round trip',()=>{const p=toGeo(132,-71);const w=toWorld(p.lat,p.lng);assert.ok(Math.abs(w.x-132)<.001);assert.ok(Math.abs(w.z+71)<.001)});
test('collecting enforces a 50 m radius',()=>{assert.equal(canCollect({x:0,z:0},{x:30,z:40}),true);assert.equal(canCollect({x:0,z:0},{x:51,z:0}),false)});
test('registration validates name, age and avatar',()=>{assert.ok(validateProfile({name:'Naveen',age:32,avatar:'sage'}));for(const p of [{name:'N',age:32,avatar:'sage'},{name:'Naveen',age:12,avatar:'sage'},{name:'Naveen',age:'abc',avatar:'sage'},{name:'Naveen',age:32,avatar:'bad'}])assert.equal(Boolean(validateProfile(p)),false)});
