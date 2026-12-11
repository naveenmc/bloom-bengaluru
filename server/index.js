import express from 'express';
import {createServer} from 'node:http';
import {Server} from 'socket.io';
import {randomUUID} from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {spirits,validateProfile,canCollect} from './game.js';
const app=express(),server=createServer(app),io=new Server(server,{maxHttpBufferSize:10000});
const players=new Map(), sessions=new Map();
const store=process.env.DATA_DIR||'/tmp/bloom-data';fs.mkdirSync(store,{recursive:true});
const file=path.join(store,'profiles.json');let profiles={};try{profiles=JSON.parse(fs.readFileSync(file,'utf8'))}catch{}
const save=()=>fs.writeFileSync(file,JSON.stringify(profiles));
app.use(express.json({limit:'10kb'}));
app.get('/api/health',(_,r)=>r.json({ok:true,players:players.size}));
app.get('/api/world',(_,r)=>r.json({spirits}));
app.post('/api/register',(req,res)=>{if(!validateProfile(req.body))return res.status(400).json({error:'Use a name of 2–24 characters, age 13–100, and select an avatar.'});const token=randomUUID();const p={id:randomUUID(),name:req.body.name.trim(),avatar:req.body.avatar,age:Number(req.body.age),collected:[],seeds:0};profiles[token]=p;save();res.json({token,profile:{...p,age:undefined}})});
app.get('/api/profile',(req,res)=>{let p=profiles[req.headers.authorization?.replace('Bearer ','')];if(!p)return res.status(401).json({error:'Please register to begin.'});res.json({...p,age:undefined})});
const publicPlayers=()=>[...players.values()].map(({id,name,avatar,x,z})=>({id,name,avatar,x,z}));
io.on('connection',socket=>{let me=null;socket.on('join',({token})=>{let p=token===socket.handshake.auth.token?profiles[token]:null;if(!p)return socket.emit('problem','Your session expired. Please register again.');if(sessions.has(p.id))io.sockets.sockets.get(sessions.get(p.id))?.disconnect();me={...p,x:0,z:0};sessions.set(p.id,socket.id);players.set(socket.id,me);socket.emit('joined',{profile:{...p,age:undefined},spirits});io.emit('players',publicPlayers())});socket.on('move',pos=>{if(!me||!Number.isFinite(pos?.x)||!Number.isFinite(pos?.z)||Math.hypot(pos.x,pos.z)>2500)return;me.x=pos.x;me.z=pos.z;io.emit('players',publicPlayers())});socket.on('collect',id=>{if(!me)return;const s=spirits.find(s=>s.id===id);if(!s||!canCollect(me,s))return socket.emit('problem','Move within 50 m to befriend this spirit.');if(me.collected.includes(id))return;me.collected.push(id);me.seeds+=s.seed;let p=profiles[socket.handshake.auth.token];if(p){p.collected=me.collected;p.seeds=me.seeds;save()}socket.emit('collected',{id,seeds:me.seeds,collected:me.collected});io.emit('activity',{name:me.name,spirit:s.name});});socket.on('disconnect',()=>{players.delete(socket.id);if(me&&sessions.get(me.id)===socket.id)sessions.delete(me.id);io.emit('players',publicPlayers())})});
app.use('/api',(_,res)=>res.status(404).json({error:'API endpoint not found.'}));
app.use((err,req,res,next)=>{if(res.headersSent)return next(err);const status=err.status>=400&&err.status<500?err.status:500;console.error('Request failed:',err.message);res.status(status).json({error:status===500?'The game server could not save your explorer. Please try again.':'Invalid request. Please check your details.'});});
if(process.env.NODE_ENV==='production') {app.use(express.static('dist'));app.get('/{*path}',(_,res)=>res.sendFile(path.resolve('dist/index.html')))}else{const {createServer}=await import('vite');const vite=await createServer({server:{middlewareMode:true},appType:'spa'});app.use(vite.middlewares)}
server.listen(process.env.PORT||3000,'0.0.0.0',()=>console.log('Bloom ready on port '+(process.env.PORT||3000)));
