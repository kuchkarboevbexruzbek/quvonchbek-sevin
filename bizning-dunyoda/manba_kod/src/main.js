import {THREE,clamp,lerp,seg,eo,back,eio,noise,rng} from './lib.js';
import * as L from './lib.js';
import {SHOTS,buildSet} from './scenes.js';
import lilita from '@fontsource/lilita-one/files/lilita-one-latin-400-normal.woff2';
import lilitaX from '@fontsource/lilita-one/files/lilita-one-latin-ext-400-normal.woff2';
const W=1080,H=1920,FPS=30;let R,cam,out,g,small,sg,S=1;
window.boot=async(scale=1)=>{S=scale;for(const u of[lilita,lilitaX]){const f=new FontFace('Lilita One',`url(${u})`);await f.load();document.fonts.add(f)}
 R=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(W*S,H*S,false);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.12;
 cam=new THREE.PerspectiveCamera(45,W/H,.1,400);out=document.createElement('canvas');out.width=W*S;out.height=H*S;g=out.getContext('2d');small=document.createElement('canvas');small.width=W/6;small.height=H/6;sg=small.getContext('2d');
 let f=0;for(const s of SHOTS){s.f0=f;s.n=Math.max(4,Math.round(s.d*FPS/7))*7;f+=s.n}return f};
window.timeline=()=>{return SHOTS.map(s=>({id:s.id,start:s.f0/FPS,dur:s.n/FPS,text:s.text||'',sfx:(s.sfx||[]).map(([k,n,v])=>[k<=1&&!s.abs?k*s.n/FPS:k,n,v??1]),mood:s.mood}))};
function text(s,x,y,size,fill,{stroke='#121413',sw=.2,rot=0,sx=1,sy=1,alpha=1,shadow=1,align='center'}={}){g.save();g.globalAlpha=alpha;g.translate(x,y);g.rotate(rot);g.scale(sx,sy);g.font=`${size}px "Lilita One"`;g.textAlign=align;g.textBaseline='middle';g.lineJoin='round';g.lineWidth=size*sw;g.strokeStyle=stroke;if(shadow){g.save();g.translate(0,size*.07);g.strokeText(s,0,0);g.restore()}g.strokeText(s,0,0);g.fillStyle=fill;g.fillText(s,0,0);g.restore()}
const api={text,g:()=>g,W,H};
/* subtitr: so'zlar birma-bir chiqadi. *so'z* — urg'u */
function captions(s,t){if(!s.text)return;const words=s.text.split(' ').map(w=>({hot:w.startsWith('*')||w.includes('*'),w:w.replaceAll('*','')}));
 const a=s.ta??.12,b=(s.tb??(s.n/FPS-.55));const tot=words.reduce((q,w)=>q+w.w.length+1.5,0);let c=0;for(const w of words){w.t=a+(b-a)*c/tot;c+=w.w.length+1.5}
 /* bo'laklarga bo'lish */const chunks=[];let cur=[],len=0;for(const w of words){if(cur.length&&(len+w.w.length>17||cur.length>=4)){chunks.push(cur);cur=[];len=0}cur.push(w);len+=w.w.length+1;if(/[.!?:…]$/.test(w.w)&&len>7){chunks.push(cur);cur=[];len=0}}if(cur.length)chunks.push(cur);
 let i=0;for(let k=0;k<chunks.length;k++)if(t>=chunks[k][0].t)i=k;if(t<chunks[0][0].t)return;const ch=chunks[i];const y=s.cy??1390;
 let size=92;g.font=`${size}px "Lilita One"`;const gap=()=>size*.26;const width=()=>ch.reduce((q,w)=>q+g.measureText(w.w).width*(w.hot?1.12:1)+gap(),-gap());while(width()>930){size*=.95;g.font=`${size}px "Lilita One"`}
 let x=W/2-width()/2;for(const w of ch){g.font=`${size}px "Lilita One"`;const m=w.hot?1.12:1,ww=g.measureText(w.w).width*m;const p=seg(t,w.t,w.t+.16);if(p>0){const k=back(p);text(w.w,x+ww/2,y,size*m,w.hot?'#FFD640':'#FFFFFF',{sx:lerp(.4,1,k),sy:lerp(.4,1,k),alpha:clamp(p*3),rot:w.hot?-.02:0})}x+=ww+gap()}}
/* PUSH! yozuvi */
let pushNo=0;
export function pushFx(t,t0,label='PUSH!',n){const p=seg(t,t0,t0+.14);if(p<=0)return;const o=1-seg(t,t0+.85,t0+1.05);const cx=W/2,cy=500;
 g.save();g.globalAlpha=.5*o*(1-seg(t,t0,t0+.6)*.7);g.translate(cx,900);for(let i=0;i<34;i++){const a=i/34*6.283+Math.sin(i*7)*.05;const r0=640+((i*137)%160),w=.018+.012*((i*31)%5)/5;g.fillStyle=i%3?'#fff':'#FFD640';g.beginPath();g.moveTo(Math.cos(a)*r0,Math.sin(a)*r0);g.lineTo(Math.cos(a-w)*1500,Math.sin(a-w)*1500);g.lineTo(Math.cos(a+w)*1500,Math.sin(a+w)*1500);g.fill()}g.restore();
 const k=lerp(2.6,1,back(p)),sh=(1-seg(t,t0+.1,t0+.4))*16;text(label,cx+Math.sin(t*90)*sh,cy+Math.cos(t*77)*sh,270,'#3BE35A',{rot:-.07,sx:k,sy:k,alpha:o*clamp(p*2),sw:.17});
 if(n){const q=back(seg(t,t0+.12,t0+.3));if(q>0)text('#'+n,cx+330,cy+165,120,'#FFD640',{rot:.09,sx:q,sy:q,alpha:o})}}
const cache={};let order=[];
function setOf(name){if(!cache[name]){if(order.length>3){const old=order.shift();cache[old].scene.traverse(o=>{if(o.isInstancedMesh)o.dispose()});delete cache[old]}cache[name]=buildSet(name);order.push(name)}return cache[name]}
function draw(s,t){const st=setOf(s.set);const D=s.n/FPS,u=t/D;cam.fov=51;cam.up.set(0,1,0);cam.position.set(0,5,20);const look=new THREE.Vector3(0,4,0);const c={cam,look,shake:0,roll:0,pos:(x,y,z)=>cam.position.set(x,y,z),to:(x,y,z)=>look.set(x,y,z),grade:null,flash:0,flashCol:'#fff',dark:0};
 st.all?.forEach(o=>o.visible=false);st.show=(...a)=>a.forEach(o=>(o.root??o).visible=true);
 s.run(st,t,u,c,D);cam.position.x+=noise(t*.9,1)*.06;cam.position.y+=noise(t*.8,2)*.05;if(c.shake){cam.position.x+=noise(t*22,1)*c.shake;cam.position.y+=noise(t*25,2)*c.shake;look.x+=noise(t*19,5)*c.shake*.6}cam.lookAt(look);cam.rotation.z+=c.roll+noise(t*24,9)*c.shake*.02;cam.updateProjectionMatrix();
 R.render(st.scene,cam);g.setTransform(S,0,0,S,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.filter=c.grade??'saturate(1.14) contrast(1.04)';g.drawImage(R.domElement,0,0,W,H);g.filter='none';
 /* bloom */sg.filter='brightness(.62) contrast(2.6) blur(7px)';sg.drawImage(R.domElement,0,0,small.width,small.height);sg.filter='none';g.globalCompositeOperation='screen';g.globalAlpha=c.bloom??.34;g.drawImage(small,0,0,W,H);g.globalAlpha=1;g.globalCompositeOperation='source-over';
 /* vinyetka */const v=g.createRadialGradient(W/2,H*.47,H*.3,W/2,H*.5,H*.66);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,`rgba(4,10,8,${c.vig??.42})`);g.fillStyle=v;g.fillRect(0,0,W,H);
 if(c.dark){g.fillStyle=`rgba(5,8,7,${c.dark})`;g.fillRect(0,0,W,H)}
 s.over?.(api,t,u,D);if(c.flash>0){g.globalAlpha=clamp(c.flash);g.fillStyle=c.flashCol;g.fillRect(0,0,W,H);g.globalAlpha=1}
 if(s.push)for(const p of[].concat(s.push))pushFx(t,p,s.pushLabel,s.pushN);if(!s.tend||t<s.tend)captions(s,t)}
window.frame=(f,q=.93)=>{let s=SHOTS[0];for(const x of SHOTS)if(f>=x.f0)s=x;draw(s,(f-s.f0)/FPS);return out.toDataURL('image/jpeg',q)};
window.shot=(id,u)=>{const s=SHOTS.find(x=>x.id===id);return window.frame(s.f0+Math.min(s.n-1,Math.round(u*s.n)))};
