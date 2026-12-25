// Publica en este repositorio. Las llaves van en una carpeta aparte (LLAVES=/ruta), nunca aquí.
// node tools/publicar.mjs llaves                         crea llaves.json nuevas en LLAVES
// node tools/publicar.mjs codigo 211 "2.1.1" carpeta     publica index.html, cubicador.js, fotos.js, jspdf.js y nacl.js
// node tools/publicar.mjs precios precios.json           cifra y publica los precios
import fs from 'fs';import path from 'path';import crypto from 'crypto';import {createRequire} from 'module';import {fileURLToPath} from 'url';
const T=path.dirname(fileURLToPath(import.meta.url)),R=path.dirname(T),K=process.env.LLAVES,m={exports:{}};
new Function('module','self','require',fs.readFileSync(T+'/nacl.js','utf8'))(m,undefined,createRequire(import.meta.url));const nacl=m.exports;nacl.setPRNG((x,n)=>x.set(crypto.randomBytes(n)));
const u=t=>new TextEncoder().encode(t),b=x=>Buffer.from(x).toString('base64'),[c,...a]=process.argv.slice(2);
if(!K)throw new Error('Falta LLAVES');
if(c==='llaves'){const f=K+'/llaves.json';if(fs.existsSync(f))throw new Error('Ya existen');const p=nacl.sign.keyPair(),L='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let k='';while(k.length<20)k+=L[crypto.randomInt(32)];fs.writeFileSync(f,JSON.stringify({firma:b(p.secretKey),publica:b(p.publicKey),clave:k.match(/.{4}/g).join('-')},null,1),{mode:0o600});console.log('llaves creadas');process.exit()}
const L=JSON.parse(fs.readFileSync(K+'/llaves.json','utf8')),firma=o=>{const d=JSON.stringify(o);return JSON.stringify({d,s:b(nacl.sign.detached(u(d),Buffer.from(L.firma,'base64')))})};
if(c==='codigo'){const[v,n,d]=a,f={};if(!(+v>0)||!n)throw new Error('versión');const y=R+'/app/version.json';if(fs.existsSync(y)&&JSON.parse(JSON.parse(fs.readFileSync(y)).d).v>=+v)throw new Error('La versión debe ser mayor');fs.rmSync(R+'/app/f',{recursive:true,force:true});fs.mkdirSync(R+'/app/f',{recursive:true});
 for(const k of['index.html','cubicador.js','fotos.js','jspdf.js','nacl.js']){const t=fs.readFileSync(path.join(d,k)),h=Buffer.from(nacl.hash(new Uint8Array(t))).toString('hex');f[k]=h;fs.writeFileSync(R+'/app/f/'+h.slice(0,24),t)}fs.writeFileSync(y,firma({v:+v,n,f}));console.log('código',v,n)}
else if(c==='precios'){const o=JSON.parse(fs.readFileSync(a[0],'utf8'));if(o.tipo!=='precios-at-home'||!o.precios?.prods?.length)throw new Error('archivo de precios');for(const k of Object.keys(o))if(!['tipo','v','precios','uf'].includes(k))throw new Error('campo no permitido '+k);for(const p of o.precios.prods)for(const k of['mat','mo','otr','gg','ut'])if(k in p)throw new Error('El archivo trae costos');
 const key=nacl.hash(u('athome:'+L.clave.replace(/[^A-Z0-9]/g,''))).slice(0,32),z=nacl.randomBytes(24),x=nacl.secretbox(u(JSON.stringify(o)),z,key);fs.writeFileSync(R+'/precios.json',firma({n:Date.now(),c:b(Buffer.concat([z,x]))}));console.log('precios publicados,',o.precios.prods.length,'servicios')}
else if(c==='publica')console.log(L.publica);else throw new Error('orden desconocida');
