// node tools/paquete.mjs 210 "2.1" carpeta destino   arma los archivos que van dentro del .apk
import fs from 'fs';import path from 'path';import {createRequire} from 'module';import {fileURLToPath} from 'url';
const T=path.dirname(fileURLToPath(import.meta.url)),[v,n,d,o]=process.argv.slice(2),m={exports:{}};new Function('module','self','require',fs.readFileSync(T+'/nacl.js','utf8'))(m,undefined,createRequire(import.meta.url));
const h={};fs.mkdirSync(o,{recursive:true});for(const k of['index.html','cubicador.js','fotos.js','jspdf.js','nacl.js']){const t=fs.readFileSync(path.join(d,k));h[k]=Buffer.from(m.exports.hash(new Uint8Array(t))).toString('hex');if(k!=='index.html')fs.writeFileSync(path.join(o,k),t)}
fs.writeFileSync(path.join(o,'base.js'),'window.AHB='+JSON.stringify({v:+v,n,h,html:fs.readFileSync(path.join(d,'index.html'),'utf8')}).replace(/\u2028|\u2029/g,' ')+';');fs.copyFileSync(T+'/inicio.html',path.join(o,'index.html'));
