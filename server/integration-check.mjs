import assert from 'node:assert/strict';import {io} from 'socket.io-client';
import {spawn} from 'node:child_process';import {mkdtempSync,rmSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';
let child,temp;if(!process.env.TEST_URL){temp=mkdtempSync(join(tmpdir(),'bloom-check-'));child=spawn(process.execPath,['server/index.js'],{env:{...process.env,PORT:'32123',NODE_ENV:'production',DATA_DIR:temp},stdio:['ignore','pipe','inherit']});await new Promise((resolve,reject)=>{child.stdout.on('data',data=>{if(String(data).includes('Bloom ready'))resolve()});child.on('error',reject);child.on('exit',code=>{if(code)reject(Error('Test server exited '+code))})})}
const base=process.env.TEST_URL||'http://127.0.0.1:32123';
try{ 
let invalid=await fetch(base+'/api/register',{method:'POST',headers:{'Content-Type':'application/json'},body:'{'});assert.equal(invalid.status,400);assert.ok((await invalid.json()).error);let missing=await fetch(base+'/api/missing');assert.equal(missing.status,404);assert.ok((await missing.json()).error);
async function reg(name){let r=await fetch(base+'/api/register',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,age:25,avatar:'sage'})});assert.equal(r.status,200);return r.json()}
function event(s,e,predicate=()=>true){return new Promise((res,rej)=>{const done=x=>{if(!predicate(x))return;clearTimeout(t);s.off(e,done);res(x)};const t=setTimeout(()=>{s.off(e,done);rej(Error('Timeout: '+e))},15000);s.on(e,done)})}
function start(d){let s=io(base,{auth:{token:d.token},autoConnect:false});let p=event(s,'joined');s.on('connect',()=>s.emit('join',{token:d.token}));s.connect();return[s,p]}
let a=await reg('QA wanderer'),b=await reg('QA stargazer'),[sa,pa]=start(a);await pa;let both=event(sa,'players',list=>list.some(p=>p.name==='QA stargazer')),[sb,pb]=start(b);await pb;let live=await both;assert.ok(live.some(p=>p.name==='QA stargazer'));assert.ok(live.every(p=>!('age'in p)));
let fail=event(sa,'problem');sa.emit('collect','sun');assert.match(await fail,/50 m/);
let got=event(sa,'collected');sa.emit('move',{x:0,z:0});sa.emit('collect','fern');let result=await got;assert.equal(result.seeds,20);assert.deepEqual(result.collected,['fern']);
let response=await fetch(base+'/api/profile',{headers:{Authorization:'Bearer '+a.token}});let profile=await response.json();assert.equal(profile.seeds,20);assert.equal(profile.age,undefined);
sa.disconnect();sb.disconnect();console.log('PASS: two-player presence, private age, proximity rejection, collection award and saved profile.');

}finally{child?.kill();if(temp)rmSync(temp,{recursive:true,force:true})}
