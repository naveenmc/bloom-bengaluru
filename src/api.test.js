import {test} from 'node:test';
import assert from 'node:assert/strict';
import {requestJson,validRegistration} from './api.js';
for (const [label,body,status,expected] of [
  ['empty successful response','',200,/incomplete response/],
  ['HTML fallback','<html>App shell</html>',200,/incomplete response/],
  ['empty proxy error','',502,/502/],
  ['API validation error','{"error":"Choose an avatar"}',400,/Choose an avatar/]
]) test(label, async t=>{t.mock.method(globalThis,'fetch',async()=>new Response(body,{status}));await assert.rejects(requestJson('/api/register'),expected);});
test('registration returns validated JSON',async t=>{const data={token:'test-token',profile:{name:'Explorer',collected:[],seeds:0}};t.mock.method(globalThis,'fetch',async()=>Response.json(data));assert.ok(validRegistration(await requestJson('/api/register')));assert.equal(validRegistration({}),false);});
