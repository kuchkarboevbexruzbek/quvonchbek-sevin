import {THREE,clamp,lerp,seg,eo,ei,back,eio,noise,rng} from './core.js';
import {Post} from './post.js';
import {SHOTS,buildSet} from './scenes.js';
import VO from './voice.json';
import lilita from '@fontsource/lilita-one/files/lilita-one-latin-400-normal.woff2';
import lilitaX from '@fontsource/lilita-one/files/lilita-one-latin-ext-400-normal.woff2';
const W=1080,H=1920,FPS=30;let R,P,cam,out,g,S=1;
window.boot=async(scale=1)=>{S=scale;for(const u of[lilita,lilitaX]){const f=new FontFace('Lilita One',`url(${u})`);await f.load();document.fonts.add(f)}
 R=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});R.setSize(W*S,H*S,false);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.toneMapping=THREE.NoToneMapping;P=new Post(R,Math.round(W*S),Math.round(H*S));
 cam=new THREE.PerspectiveCamera(45,W/H,.2,500);out=document.createElement('canvas');out.width=W*S;out.height=H*S;g=out.getContext('2d');
 let f=0;for(const s of SHOTS){s.f0=f;s.n=Math.max(4,Math.round(s.d*FPS/7))*7;f+=s.n}return f};
window.timeline=()=>{return SHOTS.map(s=>({id:s.id,start:s.f0/FPS,dur:s.n/FPS,text:s.text||'',sfx:(s.sfx||[]).map(([k,n,v])=>[k<=1&&!s.abs?k*s.n/FPS:k,n,v??1]),mood:s.mood}))};
function text(s,x,y,size,fill,{stroke='#121413',sw=.2,rot=0,sx=1,sy=1,alpha=1,shadow=1,align='center'}={}){g.save();g.globalAlpha=alpha;g.translate(x,y);g.rotate(rot);g.scale(sx,sy);g.font=`${size}px "Lilita One"`;g.textAlign=align;g.textBaseline='middle';g.lineJoin='round';g.lineWidth=size*sw;g.strokeStyle=stroke;if(shadow){g.save();g.translate(0,size*.07);g.strokeText(s,0,0);g.restore()}g.strokeText(s,0,0);g.fillStyle=fill;g.fillText(s,0,0);g.restore()}
const api={text,g:()=>g,W,H};
/* subtitr: so'zlar birma-bir chiqadi. *so'z* — urg'u */
function captions(s,t,words_only){if(!s.text)return;const words=s.text.split(' ').map(w=>({hot:w.startsWith('*')||w.includes('*'),w:w.replaceAll('*','')}));
 const a=s.ta??.12,b=(s.tb??(s.n/FPS-.55));const tot=words.reduce((q,w)=>q+w.w.length+1.5,0);let c=0;for(const w of words){w.t=a+(b-a)*c/tot;c+=w.w.length+1.5}if(words_only)return words.map(w=>w.t);const vo=VO[s.id];if(vo)words.forEach((w,i)=>w.t=vo[i]);
 /* bo'laklarga bo'lish */const chunks=[];let cur=[],len=0;for(const w of words){if(cur.length&&(len+w.w.length>17||cur.length>=4)){chunks.push(cur);cur=[];len=0}cur.push(w);len+=w.w.length+1;if(/[.!?:…]$/.test(w.w)&&len>7){chunks.push(cur);cur=[];len=0}}if(cur.length)chunks.push(cur);
 let i=0;for(let k=0;k<chunks.length;k++)if(t>=chunks[k][0].t)i=k;if(t<chunks[0][0].t)return;const ch=chunks[i];const y=s.cy??1390;
 let size=92;g.font=`${size}px "Lilita One"`;const gap=()=>size*.26;const width=()=>ch.reduce((q,w)=>q+g.measureText(w.w).width*(w.hot?1.12:1)+gap(),-gap());while(width()>930){size*=.95;g.font=`${size}px "Lilita One"`}
 let x=W/2-width()/2;for(const w of ch){g.font=`${size}px "Lilita One"`;const m=w.hot?1.12:1,ww=g.measureText(w.w).width*m;const p=seg(t,w.t,w.t+.16);if(p>0){const k=back(p);text(w.w,x+ww/2,y,size*m,w.hot?'#FFD640':'#FFFFFF',{sx:lerp(.4,1,k),sy:lerp(.4,1,k),alpha:clamp(p*3),rot:w.hot?-.02:0})}x+=ww+gap()}}
/* HUS! yozuvi */
let pushNo=0;
export function pushFx(t,t0,label='HUS!',n,i=0,last=1){const p=seg(t,t0,t0+.14);if(p<=0)return;const o=1-seg(t,t0+(last?.62:.5),t0+(last?.8:.6));const cx=W/2+(i?95:-110)*(last&&!i?0:1),cy=i?505:410;
 g.save();g.globalAlpha=.5*o*(1-seg(t,t0,t0+.6)*.7);g.translate(cx,900);for(let i=0;i<34;i++){const a=i/34*6.283+Math.sin(i*7)*.05;const r0=640+((i*137)%160),w=.018+.012*((i*31)%5)/5;g.fillStyle=i%3?'#fff':'#FFD640';g.beginPath();g.moveTo(Math.cos(a)*r0,Math.sin(a)*r0);g.lineTo(Math.cos(a-w)*1500,Math.sin(a-w)*1500);g.lineTo(Math.cos(a+w)*1500,Math.sin(a+w)*1500);g.fill()}g.restore();
 const k=lerp(2.2,1,back(p))*ei(o),sh=(1-seg(t,t0+.1,t0+.4))*16;text(label,cx+Math.sin(t*90)*sh,cy+Math.cos(t*77)*sh,330,i?'#FFD640':'#3BE35A',{rot:i?.08:-.08,sx:k,sy:k,alpha:o>0?clamp(p*2.5):0,sw:.17});
 if(n){const q=back(seg(t,t0+.12,t0+.3));if(q>0)text('#'+n,cx+(i?-300:310),cy+168,104,'#FFFFFF',{rot:.06,sx:q*ei(o),sy:q*ei(o),alpha:o>0?1:0})}}
const cache={};let order=[];
function setOf(name){if(!cache[name]){if(order.length>3){const old=order.shift();cache[old].scene.traverse(o=>{if(o.isInstancedMesh)o.dispose()});delete cache[old]}cache[name]=buildSet(name,R);order.push(name)}return cache[name]}
const MD={arena:'day',town:'day',mt:'day',kings:'stone',slope:'day',summit:'dusk',plaza:'day',home:'night'};
let CAP=1;function draw(s,t){const st=setOf(s.set);const D=s.n/FPS,u=t/D;cam.fov=s.fov??51;cam.up.set(0,1,0);cam.position.set(0,5,20);const look=new THREE.Vector3(0,4,0);const c={cam,look,shake:0,roll:0,pos:(x,y,z)=>cam.position.set(x,y,z),to:(x,y,z)=>look.set(x,y,z),grade:null,flash:0,flashCol:'#fff',dark:0};
 st.begin();st.all.forEach(o=>o.visible=false);st.show=(...a)=>a.forEach(o=>(o.root??o).visible=true);st.L.set(MD[s.set]);st.tick(s.f0/FPS+t);
 s.run(st,t,u,c,D);st.end();cam.position.x+=noise(t*.9,1)*.06;cam.position.y+=noise(t*.8,2)*.05;if(c.shake){cam.position.x+=noise(t*22,1)*c.shake;cam.position.y+=noise(t*25,2)*c.shake;look.x+=noise(t*19,5)*c.shake*.6}cam.lookAt(look);cam.rotation.z+=c.roll+noise(t*24,9)*c.shake*.02;cam.updateProjectionMatrix();cam.updateMatrixWorld();
 const M=st.L.m,dist=c.focus??cam.position.distanceTo(look);P.render(st.scene,cam,st.L,{focus:dist,ap:c.ap??.5,mx:15*S,rays:M.rays,bloom:.62*(c.bloom?c.bloom/.42:1),exp:M.exp*(c.exp??1),sat:M.sat,con:M.con,vig:(c.vig??.42)*.8,lift:M.lift,gain:M.gain,time:t+s.f0,ca:.0016+Math.min(.006,(c.shake||0)*.008)});
 g.setTransform(S,0,0,S,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.filter=c.grade??'none';g.drawImage(R.domElement,0,0,W,H);g.filter='none';
 if(c.dark){g.fillStyle=`rgba(5,8,7,${c.dark})`;g.fillRect(0,0,W,H)}
 s.over?.(api,t,u,D);if(c.flash>0){g.globalAlpha=clamp(c.flash);g.fillStyle=c.flashCol;g.fillRect(0,0,W,H);g.globalAlpha=1}
 if(s.push){const q=[].concat(s.push);q.forEach((p,i)=>pushFx(t,p,s.pushLabel,i===q.length-1?s.pushN:0,i,i===q.length-1))}if(CAP&&(!s.tend||t<s.tend))captions(s,t)}
window.frame=(f,q=.93)=>{let s=SHOTS[0];for(const x of SHOTS)if(f>=x.f0)s=x;draw(s,(f-s.f0)/FPS);return out.toDataURL('image/jpeg',q)};
window.base=(f,q)=>{CAP=0;const r=window.frame(f,q);CAP=1;return r};
/* faqat subtitr qatlami (shaffof PNG) */
window.caps=f=>{let s=SHOTS[0];for(const x of SHOTS)if(f>=x.f0)s=x;const t=(f-s.f0)/FPS;if(!s.text||(s.tend&&t>=s.tend))return null;g.setTransform(S,0,0,S,0,0);g.globalAlpha=1;g.clearRect(0,0,W,H);captions(s,t);return out.toDataURL('image/png')};
window.capopt=()=>Object.fromEntries(SHOTS.filter(s=>s.text).map(s=>[s.id,captions(s,0,1)]));
window.shot=(id,u)=>{const s=SHOTS.find(x=>x.id===id);return window.frame(s.f0+Math.min(s.n-1,Math.round(u*s.n)))};
