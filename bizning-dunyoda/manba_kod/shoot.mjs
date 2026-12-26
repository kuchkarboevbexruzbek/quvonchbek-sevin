// node shoot.mjs scale out.jpg id:u id:u ...   -> kontakt varaq
import {createRequire} from 'module';const {chromium}=createRequire(import.meta.url)('playwright');import fs from 'fs';import {execSync} from 'child_process';
const [,,sc,out,...ids]=process.argv;const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage();p.on('console',m=>['error','warning'].includes(m.type())&&!/GPU stall|swiftshader/i.test(m.text())&&console.log(m.text()));p.on('pageerror',e=>console.log('ERR',e.message));
await p.setContent('<body></body>');await p.addScriptTag({path:'dist/main.js'});console.log('frames',await p.evaluate(s=>boot(s),+sc));
fs.rmSync('out/t',{recursive:true,force:true});fs.mkdirSync('out/t',{recursive:true});let i=0;for(const x of ids){const[id,u]=x.split(':');const t=Date.now();try{const d=await p.evaluate(([i,u])=>shot(i,u),[id,+u]);fs.writeFileSync(`out/t/${String(i++).padStart(3,'0')}.jpg`,Buffer.from(d.split(',')[1],'base64'))}catch(e){console.log(id,e.message.slice(0,300))}if(process.env.V)console.log(id,u,Date.now()-t,'ms')}
await b.close();const cols=Math.min(+(process.env.C||6),i),rows=Math.ceil(i/cols);execSync(`ffmpeg -y -loglevel error -framerate 1 -i out/t/%03d.jpg -vf "scale=${process.env.TW||360}:-2,tile=${cols}x${rows}:padding=6" -frames:v 1 -q:v 3 ${out}`);
