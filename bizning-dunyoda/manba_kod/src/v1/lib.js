import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export { THREE };

/* ---------- matematika ---------- */
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const lerp=(a,b,k)=>a+(b-a)*k;
export const seg=(t,a,b)=>clamp((t-a)/(b-a));
export const eo=x=>1-Math.pow(1-clamp(x),3);
export const ei=x=>Math.pow(clamp(x),3);
export const eio=x=>{x=clamp(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2};
export const back=x=>{x=clamp(x);const c=1.9;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
export const bounce=x=>{x=clamp(x);const n=7.5625,d=2.75;if(x<1/d)return n*x*x;if(x<2/d)return n*(x-=1.5/d)*x+.75;if(x<2.5/d)return n*(x-=2.25/d)*x+.9375;return n*(x-=2.625/d)*x+.984375};
export const pulse=(t,a,b)=>Math.sin(Math.PI*seg(t,a,b));
export function rng(s){let a=s*2654435761>>>0||1;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const noise=(t,s=0)=>Math.sin(t*1.7+s*3.1)*.5+Math.sin(t*2.9+s*7.7)*.3+Math.sin(t*5.3+s*1.3)*.2;
export const V=(x,y,z)=>new THREE.Vector3(x,y,z);

/* ---------- material / geometriya keshi ---------- */
const mats={},geos={};
export function mat(color,o={}){const k=color+JSON.stringify(o);if(!mats[k]){mats[k]=new THREE.MeshStandardMaterial({color,roughness:o.rough??.62,metalness:o.metal??0,emissive:o.glow?(o.glowColor??color):0,emissiveIntensity:o.glow??0,transparent:!!o.alpha,opacity:o.alpha??1,side:o.double?2:0})}return mats[k]}
export function rgeo(w,h,d,r){r=Math.min(r,w/2.01,h/2.01,d/2.01);const k=[w,h,d,r].map(x=>x.toFixed(3)).join();return geos[k]??=new RoundedBoxGeometry(w,h,d,3,r)}
export function box(w,h,d,color,o={}){const m=new THREE.Mesh(rgeo(w,h,d,o.r??Math.min(w,h,d)*.14),typeof color==='object'?color:mat(color,o));m.castShadow=o.cast!==false;m.receiveShadow=true;if(o.at)m.position.set(...o.at);if(o.rot)m.rotation.set(...o.rot);return m}
export function grp(parent,x=0,y=0,z=0){const g=new THREE.Group();g.position.set(x,y,z);parent?.add(g);return g}
function cv(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function tex(c){const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}

/* ---------- yuzlar ---------- */
const faceMats={};
export function faceMat(kind,eye='#17181a'){const k=kind+eye;if(faceMats[k])return faceMats[k];const c=cv(256,256),g=c.getContext('2d');g.lineCap='round';g.lineJoin='round';
 const E=(x,y,rx,ry,col=eye)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill()};
 const L=(pts,w=11,col='#17181a')=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(...pts[0]);if(pts.length==3)g.quadraticCurveTo(...pts[1],...pts[2]);else for(const p of pts.slice(1))g.lineTo(...p);g.stroke()};
 const eyes=(ry=26,rx=17,y=112)=>{for(const x of[78,178]){E(x,y,rx,ry);E(x+5,y-ry*.4,6,7,'#fff');E(x-5,y+ry*.35,3,4,'rgba(255,255,255,.7)')}};
 const mouthOpen=(y,w,h,teeth=1)=>{g.fillStyle='#4a1512';g.beginPath();g.moveTo(128-w,y);g.quadraticCurveTo(128,y-6,128+w,y);g.quadraticCurveTo(128+w*.9,y+h*1.5,128,y+h*1.5);g.quadraticCurveTo(128-w*.9,y+h*1.5,128-w,y);g.fill();if(teeth){g.save();g.clip();g.fillStyle='#fff';g.fillRect(128-w,y-8,2*w,h*.42+4);g.fillStyle='#c4472f';g.beginPath();g.ellipse(128,y+h*1.45,w*.6,h*.55,0,0,7);g.fill();g.restore()}};
 if(kind==='happy'){eyes();L([[58,70],[78,58],[98,68]]);L([[158,68],[178,58],[198,70]]);mouthOpen(158,38,26)}
 if(kind==='smile'){eyes();L([[60,72],[78,64],[97,70]]);L([[159,70],[178,64],[196,72]]);L([[92,164],[128,196],[164,164]])}
 if(kind==='blink'){L([[60,114],[78,126],[96,114]]);L([[160,114],[178,126],[196,114]]);L([[92,164],[128,196],[164,164]])}
 if(kind==='sad'){eyes(24);L([[56,84],[78,72],[98,60]]);L([[158,60],[178,72],[200,84]]);L([[96,190],[128,160],[160,190]])}
 if(kind==='cry'){L([[60,110],[78,122],[96,110]]);L([[160,110],[178,122],[196,110]]);L([[56,84],[78,72],[98,60]]);L([[158,60],[178,72],[200,84]]);mouthOpen(168,28,22,0);g.fillStyle='#63c8ff';for(const x of[66,190]){g.beginPath();g.ellipse(x,158,10,22,0,0,7);g.fill()}}
 if(kind==='shock'){for(const x of[78,178]){E(x,108,31,36,'#fff');g.strokeStyle='#17181a';g.lineWidth=7;g.stroke();E(x,110,10,12)}L([[50,52],[78,40],[100,50]]);L([[156,50],[178,40],[206,52]]);g.fillStyle='#4a1512';g.beginPath();g.ellipse(128,194,22,30,0,0,7);g.fill()}
 if(kind==='angry'){eyes(22);L([[50,70],[104,96]],14);L([[206,70],[152,96]],14);g.fillStyle='#fff';g.strokeStyle='#17181a';g.lineWidth=8;g.beginPath();g.roundRect(90,162,76,30,10);g.fill();g.stroke();L([[115,164],[115,190]],5);L([[141,164],[141,190]],5)}
 if(kind==='smirk'){eyes(18);L([[52,74],[100,88]],13);L([[158,72],[178,62],[200,72]],12);L([[96,176],[140,190],[172,156]])}
 if(kind==='evil'){eyes(20);L([[50,68],[104,92]],14);L([[206,68],[152,92]],14);mouthOpen(156,46,28)}
 if(kind==='brave'){eyes(24);L([[54,74],[100,86]],13);L([[202,74],[156,86]],13);L([[100,176],[128,172],[156,176]],12)}
 if(kind==='effort'){L([[60,100],[92,114],[60,126]]);L([[196,100],[164,114],[196,126]]);L([[52,76],[100,88]],12);L([[204,76],[156,88]],12);g.fillStyle='#fff';g.strokeStyle='#17181a';g.lineWidth=8;g.beginPath();g.roundRect(92,160,72,28,8);g.fill();g.stroke();for(const x of[110,128,146])L([[x,162],[x,186]],4)}
 if(kind==='laugh'){L([[58,122],[78,100],[98,122]],13);L([[158,122],[178,100],[198,122]],13);mouthOpen(150,48,34)}
 return faceMats[k]=new THREE.MeshStandardMaterial({map:tex(c),transparent:true,roughness:.6,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})}
const decals={};
function decal(key,draw){if(decals[key])return decals[key];const c=cv(256,256);draw(c.getContext('2d'));return decals[key]=new THREE.MeshStandardMaterial({map:tex(c),transparent:true,roughness:.7,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})}
const plane=(w,h,m)=>{const p=new THREE.Mesh(geos['p'+w+h]??=new THREE.PlaneGeometry(w,h),m);p.receiveShadow=true;return p};

/* ---------- PERSONAJ ---------- */
export class Guy{
 constructor(o={}){
  o={skin:0xf2c08a,shirt:0x1dbf3a,sleeve:null,pants:0x2b4a86,shoe:0x25262b,hair:0x3a2416,style:'messy',s:1,...o};this.o=o;this.eye='#17181a';
  const R=this.root=new THREE.Group();const S=this.sc=grp(R);S.scale.setScalar(o.s);
  this.hip=grp(S,0,2.05,0);this.tor=grp(this.hip);
  this.tor.add(box(2,1.95,1.02,o.shirt,{at:[0,1,0],r:.16}));
  this.tor.add(box(2.04,.26,1.06,o.belt??0x1b1c20,{at:[0,.12,0],r:.08}));
  this.neck=grp(this.tor,0,2.02,0);
  this.neck.add(box(1.34,1.24,1.24,o.skin,{at:[0,.64,0],r:.34}));
  this.face=plane(1.16,1.16,faceMat('smile'));this.face.position.set(0,.62,.632);this.neck.add(this.face);
  this.hairG=grp(this.neck);this.hairStyle(o.style,o.hair);
  this.arm=[-1,1].map(s=>{const sh=grp(this.tor,s*1.47,1.72,0);sh.add(box(.88,1.2,.94,o.sleeve??o.shirt,{at:[0,-.34,0],r:.2}));const el=grp(sh,0,-.86,0);el.add(box(.82,1.05,.86,o.skin,{at:[0,-.42,0],r:.2}));return{sh,el,s}});
  this.leg=[-1,1].map(s=>{const h=grp(this.hip,s*.51,0,0);h.add(box(.95,1.15,.98,o.pants,{at:[0,-.5,0],r:.14}));const k=grp(h,0,-1,0);k.add(box(.9,.85,.92,o.pants,{at:[0,-.32,0],r:.14}));k.add(box(.98,.42,1.2,o.shoe,{at:[0,-.84,.1],r:.14}));return{h,k,s}});
  if(o.chest)this.chest(o.chest);
  if(o.pack){this.tor.add(box(1.5,1.5,.6,o.pack,{at:[0,1.05,-.8],r:.2}));this.tor.add(box(1.1,.6,.3,0xffd640,{at:[0,.75,-1.15],r:.1}))}
  if(o.chain){for(let i=0;i<7;i++){const a=(i-3)*.32;this.tor.add(box(.2,.2,.14,0xffc928,{at:[Math.sin(a)*.72,1.95-Math.cos(a)*.62,.56],metal:.4,rough:.3}))}this.tor.add(box(.42,.42,.16,0xffc928,{at:[0,1.18,.6],metal:.4,rough:.3,rot:[0,0,.785]}))}
  this.extra=grp(this.tor);this.hx=grp(this.neck);this.extra.visible=this.hx.visible=false;
 }
 chest(k){const m=decal('c'+k,g=>{g.lineCap='round';g.lineJoin='round';
   if(k==='paw'){g.fillStyle='#fff';g.beginPath();g.ellipse(128,160,46,38,0,0,7);g.fill();for(const[x,y]of[[70,104],[108,76],[150,76],[188,104]]){g.beginPath();g.ellipse(x,y,18,24,0,0,7);g.fill()}}
   if(k==='patch'){g.fillStyle='#0e7a2a';g.fillRect(24,140,72,66);g.strokeStyle='#d9f7df';g.setLineDash([12,10]);g.lineWidth=6;g.strokeRect(24,140,72,66);g.setLineDash([]);g.fillStyle='#ffd640';g.beginPath();g.moveTo(160,60);g.lineTo(128,130);g.lineTo(158,126);g.lineTo(140,196);g.lineTo(206,104);g.lineTo(170,108);g.lineTo(196,60);g.fill()}
   if(k==='flame'){g.fillStyle='#ff6f3c';g.beginPath();g.moveTo(128,30);g.bezierCurveTo(220,120,214,220,128,226);g.bezierCurveTo(40,220,46,140,92,104);g.bezierCurveTo(96,140,116,140,128,30);g.fill();g.fillStyle='#ffd640';g.beginPath();g.moveTo(130,120);g.bezierCurveTo(176,170,166,212,128,214);g.bezierCurveTo(88,210,92,170,130,120);g.fill()}
   if(k==='star'){g.fillStyle='#ffd640';g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?40:92;g.lineTo(128+Math.cos(a)*r,132+Math.sin(a)*r)}g.fill()}
   if(k==='stripe'){g.fillStyle='rgba(255,255,255,.9)';g.fillRect(0,96,256,28);g.fillRect(0,140,256,28)}});
  const p=plane(1.7,1.6,m);p.position.set(0,1.08,.522);this.tor.add(p)}
 hairStyle(k,c){const G=this.hairG,a=(w,h,d,x,y,z,rz=0,rx=0)=>G.add(box(w,h,d,c,{at:[x,y,z],r:.12,rot:[rx,0,rz]}));
  if(k==='messy'){a(1.5,.5,1.44,0,1.3,-.05);a(1.5,.95,.4,0,.9,-.6);a(.24,.6,1.1,-.7,1,-.15);a(.24,.6,1.1,.7,1,-.15);a(.5,.36,.4,-.42,1.12,.58,.25);a(.52,.42,.4,.05,1.14,.62,-.2);a(.46,.32,.4,.48,1.16,.56,.3);a(.5,.5,.5,-.2,1.62,0,.5);a(.42,.42,.42,.32,1.6,-.2,-.5)}
  if(k==='spiky'){a(1.46,.42,1.4,0,1.26,-.06);a(1.46,.9,.36,0,.95,-.6);for(let i=0;i<5;i++)a(.34,.8,.42,-.56+i*.28,1.6+(i==2?.14:0),.36-.05*Math.abs(i-2),(2-i)*.2,-.15);for(let i=0;i<4;i++)a(.36,.6,.42,-.45+i*.3,1.5,-.3,(1.5-i)*.25,.3)}
  if(k==='cap'){a(1.48,.55,1.44,0,1.22,-.02);G.add(box(1.3,.14,.8,c,{at:[0,1.02,.95],r:.06}));G.add(box(.3,.14,.3,0xffffff,{at:[0,1.52,0]}));G.add(box(1.46,.6,.3,0x2a1a10,{at:[0,.75,-.55]}))}
  if(k==='bob'){a(1.52,.5,1.46,0,1.28,-.04);a(1.52,1.3,.4,0,.62,-.6);a(.26,1.15,1,-.72,.7,-.2);a(.26,1.15,1,.72,.7,-.2);a(1.3,.34,.26,0,1.14,.6)}
  if(k==='flat'){a(1.46,.36,1.36,0,1.3,-.04);a(1.46,.6,.3,0,1,-.58);a(1.2,.24,.3,0,1.2,.58)}}
 /* mahluq uslubiga aylanish */
 armor(kind){const P={dragon:[0x7a1414,0x1a1416,0xff6f3c],wolf:[0x9fdcff,0x3c78b8,0x7fe9ff],bull:[0x8d8478,0x4d463f,0xffb347],eagle:[0xffc928,0x6b4a16,0xffef8a],king:[0x1dbf3a,0xffd640,0x9dff5a]}[kind];const[A,B,C]=P;const E=this.extra,H=this.hx;E.clear();H.clear();
  E.add(box(2.12,1.5,1.16,A,{at:[0,1.2,0],r:.2,rough:.4}));E.add(box(1.1,.9,.2,B,{at:[0,1.25,.6],r:.1,rough:.4}));E.add(box(.44,.44,.2,C,{at:[0,1.3,.7],r:.08,rot:[0,0,.785],glow:1.6}));
  for(const s of[-1,1]){E.add(box(1.15,.5,1.16,B,{at:[s*1.5,2.02,0],r:.16,rough:.4}));E.add(box(.34,.8,.34,C,{at:[s*1.75,2.5,0],r:.1,rot:[0,0,-s*.4],glow:.5}))}
  const cape=grp(E,0,1.9,-.62);this.cape=cape;cape.add(box(2,3.1,.12,A,{at:[0,-1.5,-.05],r:.05}));cape.add(box(2,.24,.14,C,{at:[0,-3,-.05],r:.05,glow:.6}));
  if(kind==='dragon')for(const s of[-1,1]){H.add(box(.34,.6,.34,B,{at:[s*.55,1.65,-.1],rot:[0,0,-s*.4],r:.1}));H.add(box(.24,.6,.24,C,{at:[s*.8,2.1,-.15],rot:[0,0,-s*.2],r:.1,glow:.7}))}
  if(kind==='wolf')for(const s of[-1,1])H.add(box(.42,.75,.24,A,{at:[s*.48,1.75,0],rot:[0,0,-s*.2],r:.08}));
  if(kind==='bull')for(const s of[-1,1]){H.add(box(.8,.3,.3,0xf2e8d0,{at:[s*.95,1.3,0],r:.1}));H.add(box(.28,.6,.28,0xf2e8d0,{at:[s*1.3,1.6,0],r:.1}))}
  if(kind==='eagle')for(let i=0;i<3;i++)H.add(box(.22,.9,.4,C,{at:[(i-1)*.3,1.8,-.2],rot:[-.4,0,0],r:.08,glow:.3}));
  if(kind==='king'){H.add(box(1.5,.3,1.5,0xffc928,{at:[0,1.5,0],r:.08,metal:.3,rough:.3}));for(let i=0;i<4;i++)for(const z of[-.6,.6])H.add(box(.24,.5,.24,0xffc928,{at:[-.6+i*.4,1.8,z],r:.06,metal:.3,rough:.3}));H.add(box(.26,.26,.2,0x1dbf3a,{at:[0,1.52,.76],glow:1.5}))}
  this.eye={dragon:'#d8260f',wolf:'#1b8fe0',bull:'#7a4a10',eagle:'#c48a00',king:'#0e9a30'}[kind]}
 power(on){this.extra.visible=this.hx.visible=on;this._p=on}
 look(f,t){let k=f;if(f==='smile'&&t!==undefined&&(t%2.7)<.13)k='blink';this.face.material=faceMat(k,this._p?this.eye:'#17181a')}
 reset(){for(const g of[this.hip,this.tor,this.neck])g.rotation.set(0,0,0);this.hip.position.set(0,2.05,0);this.tor.position.set(0,0,0);for(const a of this.arm){a.sh.rotation.set(0,0,0);a.el.rotation.set(0,0,0)}for(const l of this.leg){l.h.rotation.set(0,0,0);l.k.rotation.set(0,0,0)}if(this.cape)this.cape.rotation.x=.12;return this}
 at(x,y,z,ry){this.root.position.set(x,y,z);if(ry!==undefined)this.root.rotation.y=ry;return this}
 idle(t,p=0){this.reset();const b=Math.sin(t*2.6+p);this.tor.position.y=b*.03;this.neck.rotation.x=b*.03;this.neck.rotation.y=Math.sin(t*.9+p)*.12;this.arm.forEach(a=>{a.sh.rotation.z=a.s*(.1+b*.025);a.el.rotation.x=-.18});if(this.cape)this.cape.rotation.x=.14+.06*Math.sin(t*3);return this}
 run(ph,am=1){this.reset();const s=Math.sin(ph),c=Math.cos(ph);this.hip.position.y=2.02+Math.abs(c)*.28*am;this.tor.rotation.x=.22*am;this.neck.rotation.x=-.18*am;this.hip.rotation.y=s*.12*am;this.arm.forEach((a,i)=>{const q=i?s:-s;a.sh.rotation.x=q*1.05*am;a.sh.rotation.z=a.s*.12;a.el.rotation.x=-1.25*am});this.leg.forEach((l,i)=>{const q=i?-s:s,cq=i?-c:c;l.h.rotation.x=q*.95*am-.15*am;l.k.rotation.x=(.35+.8*clamp(cq*.8+.3))*am});if(this.cape)this.cape.rotation.x=.9+.2*Math.sin(ph*2);return this}
 /* k:0 tepada .. 1 pastda; oyoqlar -z, bosh +z tomonda */
 pushup(k){this.reset();const a=lerp(.12,1.12,k),hs=2*Math.cos(a)*.93+.12,fy=.55,sin=clamp((hs-fy)/3.75,-.1,.9),phi=Math.asin(sin),br=Math.PI/2-phi;this.hip.position.set(0,fy+2*sin,-.0);this.hip.rotation.x=br;this.neck.rotation.x=-.75+.25*k;this.arm.forEach(m=>{m.sh.rotation.x=-br+a;m.el.rotation.x=-2*a;m.sh.rotation.z=m.s*.12*k});this.leg.forEach(l=>{l.h.rotation.z=l.s*.05});if(this.cape)this.cape.rotation.x=.03;return this}
 /* yiqilish: k 0 tik .. 1 yerda yuztuban */
 fall(k){this.reset();const e=clamp(k);this.hip.rotation.x=e*1.5;this.hip.position.y=lerp(2.05,.62,ei(e)*.6+e*.4);this.arm.forEach(a=>{a.sh.rotation.x=-2.6*Math.sin(Math.min(1,e*1.4)*Math.PI/2);a.sh.rotation.z=a.s*.35;a.el.rotation.x=-.2});this.leg.forEach((l,i)=>{l.h.rotation.x=(i?.35:-.5)*(1-e);l.k.rotation.x=(i?1:.5)*Math.sin(e*Math.PI)+.15});this.neck.rotation.x=-.5*e;return this}
 reach(k,i=1){const a=this.arm[i];a.sh.rotation.x=lerp(a.sh.rotation.x,-1.5,k);a.sh.rotation.z=lerp(a.sh.rotation.z,-a.s*.15,k);a.el.rotation.x=lerp(a.el.rotation.x,-.05,k);return this}
 cheer(t){this.idle(t);this.arm.forEach(a=>{a.sh.rotation.x=-2.7+Math.sin(t*9+a.s)*.2;a.sh.rotation.z=a.s*.35;a.el.rotation.x=-.3});this.hip.position.y=2.05+Math.abs(Math.sin(t*7))*.35;return this}
 laugh(t){this.idle(t);const q=Math.sin(t*15);this.tor.rotation.x=.18+q*.07;this.neck.rotation.x=-.1+q*.08;this.arm[0].sh.rotation.x=-.75;this.arm[0].sh.rotation.z=.45;this.arm[0].el.rotation.x=-1.5;const a=this.arm[1];a.sh.rotation.x=-1.45;a.sh.rotation.z=-.1;a.el.rotation.x=-.05+q*.05;return this}
 bow(k,t=0){this.idle(t);this.hip.position.y=lerp(2.05,1.3,k);this.leg[0].h.rotation.x=-1.45*k;this.leg[0].k.rotation.x=1.5*k;this.leg[1].h.rotation.x=.1*k;this.leg[1].k.rotation.x=1.5*k;this.tor.rotation.x=.45*k;this.neck.rotation.x=.45*k;return this}
}
export const HERO=o=>new Guy({shirt:0x1dbf3a,pants:0x34517f,hair:0x4a2c18,style:'messy',chest:'patch',shoe:0xf0ede2,...o});
export const JASUR=o=>{const g=new Guy({shirt:0x26272d,sleeve:0xc8321f,pants:0x17181c,hair:0x121215,style:'spiky',chain:1,shoe:0xc8321f,skin:0xeeb681,...o});g.armor('dragon');return g};
export const ALI=o=>{const g=new Guy({shirt:0xffd640,pants:0x7a4a26,hair:0x2f74d0,style:'cap',chest:'paw',s:.74,shoe:0xffffff,...o});g.armor('wolf');return g};
export function KID(i,o={}){const r=rng(i+11);const sh=[0xff6f3c,0x2f8fe0,0xffd640,0x8a5bd6,0x15a59a,0xe04a32,0xf0ede2][i%7];return new Guy({shirt:sh,pants:[0x2b4a86,0x3a3b42,0x6a4a2a][i%3],hair:[0x1b1512,0x6b3d1c,0xd9a441,0x2f2a28][i%4],style:['flat','bob','spiky','messy','cap'][i%5],skin:[0xf2c08a,0xd99a63,0xb87645,0xf6d0a0][i%4],chest:['stripe','star',null,'paw'][i%4],...o})}

/* ---------- MAHLUQLAR ---------- */
function eyeBox(p,x,y,z,s,col,glow=1.4,ry=0){const e=box(s*.5,s,s*.9,col,{at:[x,y,z],r:s*.16,glow,rot:[0,ry,0]});p.add(e);return e}
class Beast{
 constructor(){this.root=new THREE.Group();this.sc=grp(this.root);this.body=grp(this.sc);this.legs=[];this.tail=[];this.neckS=[]}
 at(x,y,z,ry){this.root.position.set(x,y,z);if(ry!==undefined)this.root.rotation.y=ry;return this}
 scale(s){this.sc.scale.setScalar(s);return this}
 reset(){this.body.position.set(0,this.h,0);this.body.rotation.set(0,0,0);this.legs.forEach(l=>{l.h.rotation.set(l.r0??0,0,0);l.k.rotation.set(l.k0??0,0,0)});this.neckS.forEach((n,i)=>n.rotation.set(this.n0[i]??0,0,0));this.head.rotation.set(this.hd0??0,0,0);if(this.jaw)this.jaw.rotation.x=.04;this.tail.forEach((n,i)=>n.rotation.set(this.t0[i]??0,0,0));return this}
 idle(t,p=0){this.reset();const b=Math.sin(t*2+p);this.body.position.y+=b*.04*this.h/3;this.neckS.forEach((n,i)=>{n.rotation.x+=b*.03;n.rotation.y=Math.sin(t*.8+p-i*.3)*.06});this.tail.forEach((n,i)=>{n.rotation.y=Math.sin(t*2.2+p-i*.55)*.18});if(this.wing)this.fold(.92+.02*b);return this}
 walk(ph,am=1){this.idle(ph*.5);this.legs.forEach((l,i)=>{const q=Math.sin(ph+((i==0||i==3)?0:Math.PI)),c=Math.cos(ph+((i==0||i==3)?0:Math.PI));l.h.rotation.x+=q*.6*am;l.k.rotation.x+=clamp(c)*.7*am*(i<2?-1:1)*(this.kd??1)});this.body.position.y+=Math.abs(Math.sin(ph))*.12*am*this.h/3;return this}
 roar(k){this.neckS.forEach((n,i)=>n.rotation.x-=.13*k);this.head.rotation.x-=.25*k;if(this.jaw)this.jaw.rotation.x=.75*k;return this}
 bow(k){const h=this.h;this.body.rotation.x=.3*k;this.body.position.y=lerp(this.body.position.y,h*.66,k);this.legs.forEach((l,i)=>{if(i<2){l.h.rotation.x=lerp(l.h.rotation.x,-1.45,k);l.k.rotation.x=lerp(l.k.rotation.x,2.5,k)}else{l.h.rotation.x-=.28*k;l.k.rotation.x+=.0*k}});const n=this.neckS.length;this.neckS.forEach((g,i)=>{g.rotation.x=lerp(g.rotation.x,this.nb[i],k)});this.head.rotation.x=lerp(this.head.rotation.x,this.hb,k);if(this.jaw)this.jaw.rotation.x*=1-k;return this}
 leg(x,z,w,l1,l2,c,c2,o={}){const h=grp(this.body,x,o.y??0,z);h.add(box(w,l1+w*.4,w*1.1,c,{at:[0,-l1/2,0]}));const k=grp(h,0,-l1,0);k.add(box(w*.86,l2+w*.2,w*.92,c,{at:[0,-l2/2,0]}));k.add(box(w*1.06,w*.42,w*1.35,c2,{at:[0,-l2+w*.1,w*.16]}));const L={h,k,...o};this.legs.push(L);return L}
}
export class Bull extends Beast{constructor(){super();this.h=2.9;const A=0x8b8175,B=0x6a6157,C=0x4e473f,b=this.body;
  b.add(box(2.7,2.4,3,A,{at:[0,.5,.9],r:.35}));b.add(box(2.3,2,2.4,B,{at:[0,.25,-1.3],r:.3}));b.add(box(1.9,.8,2,C,{at:[0,1.8,1],r:.2}));for(let i=0;i<3;i++)b.add(box(.7,.5,.6,0x6fae4a,{at:[(i-1)*.8,2.15,.5+i*.4],r:.12}));
  b.add(box(.18,.18,2.6,0xffb347,{at:[1.33,.6,.6],glow:1.3}));b.add(box(.18,.18,2.6,0xffb347,{at:[-1.33,.6,.6],glow:1.3}));
  const n=grp(b,0,.9,2.2);this.neckS=[n];n.add(box(1.7,1.6,1.2,B,{at:[0,0,.2],r:.25}));this.head=grp(n,0,.1,.7);this.head.add(box(1.6,1.5,1.5,A,{at:[0,0,.6],r:.26}));this.head.add(box(1.2,.8,.7,C,{at:[0,-.4,1.45],r:.18}));this.head.add(box(.7,.2,.12,0xffc928,{at:[0,-.72,1.84],metal:.4,rough:.3}));
  for(const s of[-1,1]){this.head.add(box(1.1,.46,.46,0xf2e8d0,{at:[s*1.2,.55,.6]}));this.head.add(box(.42,1,.42,0xf2e8d0,{at:[s*1.66,1,.75],rot:[.25,0,0]}));this.head.add(box(.34,.7,.34,0xffffff,{at:[s*1.62,1.6,1],rot:[.4,0,0]}));eyeBox(this.head,s*.72,.2,1.1,.36,0xffb347);this.head.add(box(.6,.18,.3,C,{at:[s*.62,.5,1.25],rot:[0,0,s*.3]}))}
  for(const[x,z]of[[-.9,1.7],[.9,1.7],[-.8,-1.9],[.8,-1.9]])this.leg(x,z,.9,1.4,1.4,B,0x2f2b27);
  let p=grp(b,0,1,-2.5);this.tail=[p];p.add(box(.3,1.6,.3,B,{at:[0,-.7,0]}));p.add(box(.5,.6,.5,C,{at:[0,-1.6,0]}));this.t0=[.3];this.n0=[0];this.nb=[.75];this.hb=.35;this.reset()}}
export class Wolf extends Beast{constructor(){super();this.h=2.7;const A=0xe6f4ff,B=0x9fd2f2,C=0x4b8fc9,b=this.body;
  b.add(box(1.8,1.8,2.4,A,{at:[0,.4,.8],r:.3}));b.add(box(2.1,1.9,1.5,B,{at:[0,.55,1.4],r:.35}));b.add(box(1.5,1.45,2.1,B,{at:[0,.35,-1.2],r:.28}));for(let i=0;i<5;i++)b.add(box(.36,.9,.36,0x7fe9ff,{at:[0,1.55-.04*i,1.5-i*.8],rot:[-.5,0,0],glow:.7,r:.1}));
  const n=grp(b,0,1,1.9);this.neckS=[n];n.add(box(1.4,1.4,1.3,A,{at:[0,.2,.2],r:.3}));this.head=grp(n,0,.75,.6);const H=this.head;H.add(box(1.4,1.2,1.3,A,{at:[0,.1,.4],r:.26}));H.add(box(.8,.55,1,B,{at:[0,0,1.35],r:.16}));H.add(box(.34,.24,.2,0x16222e,{at:[0,.2,1.86]}));this.jaw=grp(H,0,-.3,.8);this.jaw.add(box(.68,.26,.95,C,{at:[0,-.05,.45],r:.1}));for(const s of[-1,1])this.jaw.add(box(.12,.26,.12,0xffffff,{at:[s*.24,.14,.82]}));
  for(const s of[-1,1]){H.add(box(.44,.9,.28,B,{at:[s*.46,1,.1],rot:[0,0,-s*.12],r:.1}));H.add(box(.22,.5,.12,C,{at:[s*.46,.98,.24]}));eyeBox(H,s*.42,.28,1.04,.3,0x29b8ff,1.6);H.add(box(.4,.5,.6,A,{at:[s*.75,-.15,.3],rot:[0,0,s*.3]}))}
  for(const[x,z]of[[-.62,1.5],[.62,1.5],[-.58,-1.7],[.58,-1.7]])this.leg(x,z,.62,1.35,1.35,B,A);
  let p=grp(b,0,.8,-2.1);this.tail=[p];p.add(box(.7,.7,1.2,A,{at:[0,0,-.5],r:.22}));const q=grp(p,0,0,-1);this.tail.push(q);q.add(box(.8,.8,1.3,B,{at:[0,0,-.5],r:.26}));this.t0=[.5,.35];this.n0=[-.1];this.nb=[.7];this.hb=.4;this.reset()}}
export class Eagle extends Beast{constructor(){super();this.h=2.6;const A=0xffc928,B=0xd98e12,C=0x7a4a14,b=this.body;
  b.add(box(1.8,1.9,2.4,B,{at:[0,.5,.1],rot:[-.35,0,0],r:.35}));b.add(box(1.5,1.4,1,0xfff1c4,{at:[0,.6,.95],rot:[-.3,0,0],r:.3}));const n=grp(b,0,1.4,.9);this.neckS=[n];n.add(box(1.2,1,1.1,0xfff1c4,{at:[0,.1,0],r:.28}));this.head=grp(n,0,.6,.1);const H=this.head;H.add(box(1.3,1.15,1.3,0xffffff,{at:[0,.35,.15],r:.28}));H.add(box(.55,.5,.8,0xff9a1f,{at:[0,.2,1.05],r:.14}));H.add(box(.5,.5,.3,0xe07a10,{at:[0,-.02,1.4],r:.1}));this.jaw=grp(H,0,-.1,.8);this.jaw.add(box(.44,.18,.6,0xe07a10,{at:[0,-.02,.25]}));
  for(const s of[-1,1]){eyeBox(H,s*.5,.5,.72,.3,0xffe14d,1.2);H.add(box(.55,.16,.3,C,{at:[s*.42,.74,.72],rot:[0,0,s*.35]}))}for(let i=0;i<3;i++)H.add(box(.3,.8,.3,A,{at:[(i-1)*.3,1,-.4],rot:[-.7,0,0],glow:.3}));
  for(const s of[-1,1])this.leg(s*.55,0,.5,1.2,1.3,B,0xff9a1f,{y:-.1});this.legs.push(...[]);
  let p=grp(b,0,.2,-1);this.tail=[p];for(let i=-1;i<2;i++)p.add(box(.6,.2,2,i?B:A,{at:[i*.55,0,-.9],rot:[.2,i*-.16,0]}));this.t0=[.1];
  this.wing=[-1,1].map(s=>{const w1=grp(b,s*.85,1.1,.3);w1.add(box(2.2,.35,1.5,B,{at:[s*1,0,0],r:.12}));for(let i=0;i<3;i++)w1.add(box(.62,.16,1.7,i%2?A:C,{at:[s*(.4+i*.66),-.05,-1.3]}));const w2=grp(w1,s*2.1,0,0);w2.add(box(2.2,.3,1.2,A,{at:[s*1,0,.1],r:.12}));for(let i=0;i<4;i++)w2.add(box(.56,.14,2-i*.2,i%2?0xfff1c4:B,{at:[s*(.3+i*.6),-.05,-1.2]}));return{w1,w2,s}});
  this.n0=[0];this.nb=[.8];this.hb=.5;this.reset()}
 fold(k){this.wing.forEach(w=>{w.w1.rotation.set(0,w.s*1.1*k,-w.s*.95*k);w.w2.rotation.set(0,w.s*.9*k,0)});return this}
 flap(ph,a=.7){const q=Math.sin(ph);this.wing.forEach(w=>{w.w1.rotation.set(0,0,w.s*q*a);w.w2.rotation.set(0,0,w.s*Math.sin(ph-.8)*a*.8)});return this}
 bow(k){this.body.rotation.x=.7*k;this.body.position.y=lerp(this.body.position.y,2,k);this.legs.forEach(l=>{l.h.rotation.x=-1*k;l.k.rotation.x=.8*k});this.neckS[0].rotation.x=.3*k;this.head.rotation.x=.25*k;this.wing.forEach(w=>{w.w1.rotation.set(0,lerp(w.s*1.1,.25*w.s,k),lerp(-w.s*.95,-w.s*.35,k))});return this}}
export class Dragon extends Beast{constructor(){super();this.h=4.6;const A=0x9c1c14,B=0x5e0f0e,C=0x1c1315,G=0xff7a24,b=this.body;
  b.add(box(3.2,3,4,A,{at:[0,.4,1],r:.45}));b.add(box(2.7,2.6,3.2,B,{at:[0,.2,-1.9],r:.4}));b.add(box(2.4,1,4.6,0xd9772e,{at:[0,-1,.6],r:.3}));for(let i=0;i<6;i++)b.add(box(.4,1.3-.1*Math.abs(i-2),.7,C,{at:[0,2.2-.06*i,2.4-i*1.05],rot:[-.45,0,0],r:.1}));
  for(const s of[-1,1])for(let i=0;i<3;i++)b.add(box(.14,.3,1,G,{at:[s*1.6,.3-.25*i,1.8-i*1.1],glow:1.8,rot:[.3,0,0]}));
  let p=grp(b,0,1,2.6);this.neckS=[];for(let i=0;i<5;i++){const w=2-.18*i;p.add(box(w,w,1.35,i%2?B:A,{at:[0,0,.45],r:.3}));p.add(box(.3,.8,.5,C,{at:[0,w/2+.25,.3],rot:[-.5,0,0],r:.08}));this.neckS.push(p);p=grp(p,0,0,1.02)}
  this.head=p;const H=p;H.add(box(2,1.5,1.9,A,{at:[0,.25,.7],r:.34}));H.add(box(1.5,.85,1.9,A,{at:[0,.15,2.1],r:.26}));H.add(box(1.3,.36,.5,C,{at:[0,.55,2.8],r:.12}));for(const s of[-1,1]){H.add(box(.18,.18,.2,G,{at:[s*.4,.5,3.05],glow:2}));H.add(box(.5,.5,1.5,C,{at:[s*.75,1.15,-.2],rot:[.55,s*.2,0],r:.12}));H.add(box(.34,.34,1.3,0xe8d9b8,{at:[s*1,1.9,-1.2],rot:[.8,s*.2,0],r:.1}));eyeBox(H,s*.92,.5,1.15,.46,0xffd640,2);H.add(box(.3,.2,1,C,{at:[s*.95,.85,1.1],rot:[.25,0,0]}));H.add(box(.2,.7,.9,B,{at:[s*1.1,-.1,-.1],rot:[0,s*.5,0]}));for(let i=0;i<3;i++)H.add(box(.18,.34,.18,0xffffff,{at:[s*.6,-.34,1.6+i*.55],r:.05}))}
  this.jaw=grp(H,0,-.35,.7);this.jaw.add(box(1.35,.45,2.1,B,{at:[0,-.12,1.15],r:.16}));this.jaw.add(box(.9,.14,1.6,0xff5a1f,{at:[0,.12,1.1],glow:1}));for(const s of[-1,1])for(let i=0;i<2;i++)this.jaw.add(box(.16,.36,.16,0xffffff,{at:[s*.5,.2,1.3+i*.65],r:.05}));
  for(const[x,z]of[[-1.5,2],[1.5,2],[-1.35,-2.4],[1.35,-2.4]])this.leg(x,z,1.25,2.2,2.2,A,C);
  p=grp(b,0,.4,-3.2);this.tail=[];for(let i=0;i<7;i++){const w=1.8-.21*i;p.add(box(w,w,1.6,i%2?A:B,{at:[0,0,-.6],r:.24}));if(i<6)p.add(box(.26,.6,.4,C,{at:[0,w/2+.2,-.5],rot:[-.5,0,0],r:.08}));this.tail.push(p);p=grp(p,0,0,-1.3)}p.add(box(1.6,.3,1.2,C,{at:[0,0,-.3],r:.1,rot:[0,.785,0]}));
  this.wing=[-1,1].map(s=>{const w1=grp(b,s*1.3,1.7,1.4);w1.add(box(4.2,.5,.5,C,{at:[s*2.1,0,0],r:.16}));w1.add(box(3.9,.12,3.6,0xb8391f,{at:[s*2,-.05,-1.9],r:.05}));w1.add(box(.2,.2,3.8,C,{at:[s*2.1,.05,-1.9]}));const w2=grp(w1,s*4.1,0,0);w2.add(box(5,.4,.4,C,{at:[s*2.4,0,0],r:.12}));w2.add(box(2.3,.12,3.3,0xc8451f,{at:[s*1.15,-.05,-1.7],r:.05}));w2.add(box(2.2,.12,2.2,0xb8391f,{at:[s*3.3,-.05,-1.1],r:.05}));w2.add(box(.2,.2,3.4,C,{at:[s*2.3,.05,-1.7]}));w2.add(box(.3,.9,.3,0xe8d9b8,{at:[0,.5,.1]}));return{w1,w2,s}});
  this.t0=[.18,.05,0,-.05,-.08,-.1,-.1];this.n0=[-.75,-.2,.05,.3,.32];this.hd0=.3;this.nb=[.45,.25,.05,-.25,-.35];this.hb=-.18;this.kd=.7;this.reset()}
 fold(k){this.wing.forEach(w=>{w.w1.rotation.set(-.2*k,w.s*.75*k,w.s*(1.05*k));w.w2.rotation.set(0,w.s*.5*k,-w.s*2.3*k)});return this}
 flap(ph,a=.6){const q=Math.sin(ph);this.wing.forEach(w=>{w.w1.rotation.set(0,0,w.s*(q*a+.15));w.w2.rotation.set(0,0,w.s*(Math.sin(ph-.9)*a*.9-.15))});return this}
 spread(k){this.wing.forEach(w=>{w.w1.rotation.set(-.2,w.s*.15,w.s*lerp(1.05,.55,k));w.w2.rotation.set(0,w.s*.1,-w.s*lerp(2.3,.5,k))});return this}
 fly(ph){this.reset();this.flap(ph);this.body.rotation.x=.1;this.legs.forEach((l,i)=>{l.h.rotation.x=i<2?.9:1.2;l.k.rotation.x=.5});this.n0.forEach((_,i)=>this.neckS[i].rotation.x=[-.15,-.05,0,.05,.05][i]);this.head.rotation.x=.1;this.tail.forEach((n,i)=>n.rotation.x=Math.sin(ph-i*.5)*.1);return this}
 pushup(k){this.idle(0);const y=lerp(4.6,2.7,k);this.body.position.y=y;const a=Math.acos(clamp((y-.35)/4.4));this.legs.forEach((l,i)=>{const s=i<2?1:-1;l.h.rotation.x=a*s;l.k.rotation.x=-2*a*s});this.neckS.forEach((n,i)=>n.rotation.x=[-.5,-.1,.1,.2,.2][i]);this.fold(.9);return this}}
Wolf.prototype.roar=function(k){this.neckS[0].rotation.x-=.28*k;this.head.rotation.x-=.12*k;this.jaw.rotation.x=.75*k;return this};
Dragon.prototype.roar=function(k){[-.12,.02,.12,.12,.1].forEach((v,i)=>this.neckS[i].rotation.x+=v*k);this.head.rotation.x-=.12*k;this.jaw.rotation.x=.75*k;return this};
/* MITTI — kaltakesak */
export class Lizard extends Beast{constructor(){super();this.h=.62;const A=0x1dbf3a,B=0x0e8a2c,C=0xd8f27a,G=0xffc928,b=this.body;
  b.add(box(1,.72,1.9,A,{at:[0,.05,0],r:.26}));b.add(box(.8,.4,1.7,C,{at:[0,-.2,.04],r:.16}));for(let i=0;i<4;i++)b.add(box(.2,.36,.26,G,{at:[0,.5,.6-i*.42],rot:[-.4,0,0],r:.07,glow:.25}));for(const s of[-1,1])for(let i=0;i<2;i++)b.add(box(.1,.18,.3,B,{at:[s*.48,.12,.3-i*.65],r:.04}));
  const n=grp(b,0,.18,.85);this.neckS=[n];this.head=grp(n,0,.12,.1);const H=this.head;H.add(box(1.26,.95,1.15,A,{at:[0,.2,.42],r:.34}));H.add(box(1.02,.5,.5,A,{at:[0,.02,1],r:.2}));this.jaw=grp(H,0,-.2,.4);this.jaw.add(box(1,.22,.95,C,{at:[0,-.05,.38],r:.1}));
  for(const s of[-1,1]){H.add(box(.36,.5,.5,0xffffff,{at:[s*.5,.5,.62],r:.16}));const p=box(.2,.34,.3,0x101214,{at:[s*.6,.5,.77],r:.09,rough:.2});H.add(p);H.add(box(.1,.1,.08,0xffffff,{at:[s*.62,.6,.93],r:.03,glow:1}));H.add(box(.09,.07,.06,B,{at:[s*.17,.16,1.25],r:.02}))}
  this.crest=grp(H);for(let i=0;i<3;i++)this.crest.add(box(.2,.42+(i==1?.18:0),.2,G,{at:[(i-1)*.26,.86,.2],r:.06,glow:.35,rot:[-.25,0,(1-i)*.2]}));
  this.lids=[-1,1].map(s=>{const l=box(.42,.54,.54,B,{at:[s*.5,.5,.63],r:.16});H.add(l);l.visible=false;return l});
  for(const[x,z]of[[-1,.58],[1,.58],[-1,-.6],[1,-.6]]){const h=grp(b,x*.42,-.05,z);h.add(box(.56,.26,.3,A,{at:[x*.24,0,0],r:.1}));const k=grp(h,x*.48,0,0);k.add(box(.24,.58,.26,B,{at:[0,-.25,0],r:.09}));k.add(box(.4,.14,.44,C,{at:[x*.04,-.52,.06],r:.05}));this.legs.push({h,k,s:x})}
  let p=grp(b,0,0,-.85);for(let i=0;i<5;i++){const w=.62-.1*i;p.add(box(w,w*.9,.62,i%2?B:A,{at:[0,0,-.24],r:.12}));this.tail.push(p);p=grp(p,0,0,-.48)}this.t0=[.1,-.12,-.18,-.2,-.2];this.n0=[-.12];this.nb=[.4];this.hb=.2;this.reset()}
 blink(on){this.lids.forEach(l=>l.visible=on);return this}
 idle(t,p=0){super.idle(t,p);this.head.rotation.z=Math.sin(t*1.4+p)*.12;this.blink((t+p)%2.3<.12);return this}
 walk(ph){this.idle(ph*.12);this.legs.forEach((l,i)=>{const q=Math.sin(ph+((i==0||i==3)?0:Math.PI));l.h.rotation.y=q*.5*l.s*-1;l.h.rotation.z=clamp(Math.cos(ph+((i==0||i==3)?0:Math.PI)))*.4*l.s});this.body.rotation.y=Math.sin(ph)*.12;return this}
 pushup(k){this.idle(1);this.blink(false);const d=lerp(.34,-.22,k);this.body.position.y=this.h+d;this.body.rotation.x=lerp(-.2,.05,k);this.legs.forEach((l,i)=>{const kk=i<2?1:.55;l.h.rotation.z=-l.s*d*1.5*kk;l.k.rotation.z=l.s*d*1.5*kk});this.neckS[0].rotation.x=-.3+.2*k;return this}}

/* ---------- MUHIT ---------- */
const skyC={};
export function sky(scene,top,mid,bot,o={}){const k=top+mid+bot+JSON.stringify(o);if(!skyC[k]){const c=cv(540,960),g=c.getContext('2d'),q=g.createLinearGradient(0,0,0,960);q.addColorStop(0,top);q.addColorStop(.55,mid);q.addColorStop(1,bot);g.fillStyle=q;g.fillRect(0,0,540,960);const r=rng(o.seed??3);if(o.stars)for(let i=0;i<170;i++){g.fillStyle=`rgba(255,255,255,${.25+r()*.75})`;const s=r()<.15?4:2;g.fillRect(r()*540,r()*640,s,s)}if(o.moon){g.fillStyle='rgba(255,245,200,.12)';g.fillRect(350,90,150,150);g.fillStyle='#fff3c9';g.fillRect(375,115,100,100);g.fillStyle='#e8d9a0';g.fillRect(395,135,22,22);g.fillRect(435,170,26,26)}if(o.sun){const[x,y,R]=o.sun;const s=g.createRadialGradient(x,y,0,x,y,R*4);s.addColorStop(0,'rgba(255,240,190,.9)');s.addColorStop(1,'rgba(255,220,140,0)');g.fillStyle=s;g.fillRect(0,0,540,960);g.fillStyle='#fff6d8';g.fillRect(x-R/2,y-R/2,R,R)}skyC[k]=tex(c)}scene.background=skyC[k]}
export function lights(scene,o={}){const h=new THREE.HemisphereLight(o.sky??0xdff1ff,o.gnd??0x8a7a5a,o.amb??1.25);scene.add(h);const s=new THREE.DirectionalLight(o.col??0xfff0d0,o.sun??2.9);const p=o.pos??[14,24,12];s.position.set(...p);s.castShadow=true;s.shadow.mapSize.set(2048,2048);const R=o.range??26;Object.assign(s.shadow.camera,{left:-R,right:R,top:R,bottom:-R,near:1,far:o.far??110});s.shadow.bias=-.0006;s.shadow.normalBias=.05;s.shadow.radius=3;s.userData.off=V(...p);scene.add(s,s.target);if(o.rim){const r=new THREE.DirectionalLight(o.rim,o.rimI??1.6);r.position.set(-10,9,-16);scene.add(r)}return{h,s,follow(x,y,z){s.target.position.set(x,y,z);s.position.copy(s.userData.off).add(s.target.position)}}}
const gt={};
export function studTex(c1){return gt[c1]??=(()=>{const c=cv(128,128),g=c.getContext('2d');g.fillStyle=c1;g.fillRect(0,0,128,128);g.fillStyle='rgba(0,0,0,.05)';g.fillRect(0,0,128,3);g.fillRect(0,0,3,128);for(const[x,y]of[[32,32],[96,32],[32,96],[96,96]]){g.fillStyle='rgba(0,0,0,.17)';g.beginPath();g.arc(x+3,y+4,18,0,7);g.fill();g.fillStyle='rgba(255,255,255,.16)';g.beginPath();g.arc(x-1,y-1,18,0,7);g.fill();g.fillStyle=c1;g.beginPath();g.arc(x,y,16,0,7);g.fill();g.fillStyle='rgba(255,255,255,.07)';g.beginPath();g.arc(x,y,16,0,7);g.fill()}const t=tex(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t})()}
export function ground(scene,c,size=160,y=0,rep=2.4){const t=studTex(c).clone();t.repeat.set(size/rep,size/rep);t.needsUpdate=true;const m=new THREE.Mesh(new THREE.PlaneGeometry(size,size),new THREE.MeshStandardMaterial({map:t,roughness:.8}));m.rotation.x=-Math.PI/2;m.position.y=y;m.receiveShadow=true;scene.add(m);return m}
export function tree(p,x,z,s=1,k=0,y=0){const g=grp(p,x,y,z);g.scale.setScalar(s);g.rotation.y=(x*3.7+z)%6;g.add(box(.9,3,.9,0x7a4c28,{at:[0,1.5,0]}));const c=[[0x2fa84a,0x3cc25a],[0x0f8f3a,0x23a94c],[0xf0a52a,0xffbe45]][k];g.add(box(3.8,1.7,3.8,c[0],{at:[0,3.6,0],r:.3}));g.add(box(2.8,1.5,2.8,c[1],{at:[.2,5,0],r:.3}));g.add(box(1.6,1.2,1.6,c[0],{at:[0,6.2,0],r:.25}));return g}
export function house(p,x,z,ry,wall,roof,s=1){const g=grp(p,x,0,z);g.rotation.y=ry;g.scale.setScalar(s);g.add(box(8,6,7,wall,{at:[0,3,0],r:.15}));for(let i=0;i<4;i++)g.add(box(9.2-i*2.2,1,8.2,roof,{at:[0,6.4+i,0],r:.12}));g.add(box(1.8,3.4,.3,0x6a4326,{at:[0,1.7,3.55]}));g.add(box(.25,.25,.2,0xffc928,{at:[.55,1.7,3.75]}));for(const s of[-1,1]){g.add(box(1.7,1.7,.2,0xffffff,{at:[s*2.6,3.4,3.5]}));g.add(box(1.35,1.35,.24,0x8fdcff,{at:[s*2.6,3.4,3.53],glow:.25}))}g.add(box(1,2.4,1,0x8a5a44,{at:[2.4,9,-1]}));return g}
export function cloud(p,x,y,z,s=1,op=1){const g=grp(p,x,y,z);g.scale.setScalar(s);const o={cast:false,r:.8,glow:.28,rough:1};g.add(box(9,2.4,4,0xffffff,o));g.add(box(5,3.4,3.6,0xffffff,{...o,at:[-1,1.4,0]}));g.add(box(3.6,2.4,3.6,0xffffff,{...o,at:[3,.8,.3]}));return g}
/* TOG' = uxlab yotgan ona kaltakesak */
export function mountain(scene,o={}){const G=grp(scene),r=rng(5),N=46,geo=new THREE.BoxGeometry(1,1,1),pts=[];
  const H=(x,z)=>{const d=Math.hypot(x/19,(z+4)/21);let h=Math.max(0,1-d)*34;h+=Math.max(0,1-Math.hypot((x)/7,(z+6)/8))*13;h=Math.floor(h/2.2)*2.2;return h};
  for(let i=-N/2;i<N/2;i++)for(let j=-N/2;j<N/2;j++){const x=i*1,z=j*1-2;const h=H(x,z)+(r()<.18?.6:0);if(h<=.3)continue;pts.push([x,z,h])}
  const im=new THREE.InstancedMesh(geo,new THREE.MeshStandardMaterial({roughness:.85}),pts.length),M=new THREE.Matrix4(),c=new THREE.Color();pts.forEach(([x,z,h],i)=>{M.makeScale(1.02,h,1.02).setPosition(x,h/2,z);im.setMatrixAt(i,M);const v=.92+r()*.12;c.set(h>37?0xffffff:h>29?0xb9c2c9:h>20?0x8c857b:h>11?0x6d9a55:0x3fae55).multiplyScalar(v);im.setColorAt(i,c)});im.castShadow=im.receiveShadow=true;G.add(im);
  /* umurtqa tikanlari (kelajakdagi ishora) */
  for(let i=0;i<8;i++){const z=-6-i*2.6,h=H(0,z);if(h<2)continue;G.add(box(1.6,5-i*.3,2,0x6f7a52,{at:[0,h+1.2,z],rot:[-.4,0,0],r:.2}))}
  for(const s of[-1,1])for(let i=0;i<3;i++){const z=-1-i*4,x=s*(5+i*2);G.add(box(1.4,4,1.8,0x6a6f58,{at:[x,H(Math.round(x),z)+1,z],rot:[-.3,0,-s*.4],r:.2}))}
  /* bosh */
  const hd=G.userData.head=grp(G,0,2.4,14);const rock=(w,h,d,x,y,z,c,o={})=>{const b=box(w,h,d,c,{at:[x,y,z],r:.5,...o});hd.add(b);return b};
  rock(15,8,11,0,2,1,0x5f8a52);rock(12.4,5.2,8,0,.6,8.6,0x6a975a);const jw=G.userData.jaw=grp(hd,0,-1.2,2);jw.add(box(13,2,10.4,0x4a6b40,{at:[0,-.8,5.4],r:.5}));for(const q of[-1,1])for(let i=0;i<3;i++)jw.add(box(.9,1.5,.9,0xf2e8d0,{at:[q*(2+i*1.8),.5,9.6],r:.2}));rock(9,1,6,0,3.5,8.5,0x4fae58);rock(11,1.2,8,0,6.3,0,0x4fae58);G.userData.nose=[-1,1].map(s=>rock(1,.8,.6,s*2.2,2.4,12.6,0x25301f));
  for(let i=0;i<3;i++)rock(1.8,4.4+(i==1?1.6:0),1.8,(i-1)*3,8.4,-1,0x9a8b4a,{rot:[-.3,0,(1-i)*.18]});
  G.userData.eyes=[-1,1].map(s=>{const e=grp(hd,s*5.6,5.8,5.4);e.rotation.y=s*.22;e.add(box(3.6,3.4,3,0xffd640,{r:.9,glow:1.5,glowColor:0xa8e010}));e.add(box(1.1,3.1,.5,0x0b140c,{at:[0,0,1.45],r:.24}));e.add(box(.5,.5,.3,0xffffff,{at:[.75,.8,1.6],r:.1,glow:2}));const up=box(4.4,2.4,3.8,0x557d49,{at:[0,1,0],r:.6}),lo=box(4.4,2.4,3.8,0x4c7142,{at:[0,-1,0],r:.6});e.add(up,lo);return{e,up,lo}});
  if(o.trees!==false)for(const[x,z,s]of[[-19,9,1.2],[18,11,1.1],[-23,2,1.4],[23,1,1.3],[-14,20,1],[15,21,1.1],[-26,16,1.3],[27,15,1.4]])tree(G,x,z,s,1);
  G.userData.open=k=>G.userData.eyes.forEach(e=>{e.up.position.y=lerp(1,3,k);e.lo.position.y=lerp(-1,-2.6,k)});G.userData.open(0);G.userData.H=H;return G}

/* ---------- zarralar (faqat t ga bog'liq) ---------- */
export class Burst{constructor(p,n,cols,o={}){this.o={sp:9,g:16,life:1.3,size:.35,up:.5,...o};this.n=n;const r=rng(o.seed??7);this.m=new THREE.InstancedMesh(rgeo(1,1,1,.12),o.glow?new THREE.MeshBasicMaterial({toneMapped:false}):new THREE.MeshStandardMaterial({roughness:.7}),n);this.m.frustumCulled=false;this.m.castShadow=!o.glow;this.d=[];const c=new THREE.Color();for(let i=0;i<n;i++){const a=r()*6.283,e=(r()*2-1)*(1-this.o.up)+this.o.up*r();const q=Math.sqrt(Math.max(0,1-e*e));this.d.push([Math.cos(a)*q,e,Math.sin(a)*q,.45+r()*.75,.5+r()*.9,r()*9]);c.set(cols[i%cols.length]);this.m.setColorAt(i,c)}p.add(this.m);this.upd(-1)}
 upd(t,x=0,y=0,z=0){const o=this.o,M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),P=V(0,0,0),S=V(0,0,0);this.m.visible=t>0&&t<o.life*1.4;if(!this.m.visible)return;this.d.forEach((d,i)=>{const L=o.life*d[4],k=clamp(t/L);const dr=o.drag?(1-Math.exp(-t*o.drag))/o.drag:t;P.set(x+d[0]*o.sp*d[3]*dr,Math.max(o.floor??-99,y+d[1]*o.sp*d[3]*dr-.5*o.g*t*t),z+d[2]*o.sp*d[3]*dr);const s=k>=1?0:o.size*d[3]*(1-k*k);S.setScalar(s);E.set(t*d[5],t*d[5]*.7,0);Q.setFromEuler(E);M.compose(P,Q,S);this.m.setMatrixAt(i,M)});this.m.instanceMatrix.needsUpdate=true}}
export class Ring{constructor(p,col,flat=true){this.m=new THREE.Mesh(new THREE.RingGeometry(.82,1,40),new THREE.MeshBasicMaterial({color:col,transparent:true,side:2,toneMapped:false,depthWrite:false}));if(flat)this.m.rotation.x=-Math.PI/2;p.add(this.m);this.m.visible=false}
 upd(k,x,y,z,R){this.m.visible=k>0&&k<1;this.m.position.set(x,y,z);this.m.scale.setScalar(Math.max(.01,eo(k)*R));this.m.material.opacity=(1-k)*.95}}
/* suzib yuruvchi uchqunlar */
export class Motes{constructor(p,n,cols,o={}){this.o={box:[20,12,20],sp:1.5,size:.16,...o};const r=rng(o.seed??21);this.n=n;this.m=new THREE.InstancedMesh(rgeo(1,1,1,.1),new THREE.MeshBasicMaterial({toneMapped:false}),n);this.m.frustumCulled=false;const c=new THREE.Color();this.d=[...Array(n)].map((_,i)=>{c.set(cols[i%cols.length]);this.m.setColorAt(i,c);return[r(),r(),r(),.5+r(),r()*6]});p.add(this.m)}
 upd(t,x=0,y=0,z=0){const o=this.o,M=new THREE.Matrix4();this.d.forEach((d,i)=>{const h=((d[1]*o.box[1]+t*o.sp*d[3])%o.box[1]+o.box[1])%o.box[1],k=Math.sin(h/o.box[1]*Math.PI);const s=Math.max(.001,o.size*d[3]*k);M.makeScale(s,s,s).setPosition(x+(d[0]-.5)*o.box[0]+Math.sin(t+d[4])*.5,y+h,z+(d[2]-.5)*o.box[2]);this.m.setMatrixAt(i,M)});this.m.instanceMatrix.needsUpdate=true}}
/* olov oqimi */
export class Fire{constructor(p,n=130){const r=rng(9);this.g=grp(p);this.m=new THREE.InstancedMesh(rgeo(1,1,1,.14),new THREE.MeshBasicMaterial({toneMapped:false}),n);this.m.frustumCulled=false;this.d=[...Array(n)].map(()=>[r(),r()*2-1,r()*2-1,r()*6]);this.g.add(this.m);this.c=new THREE.Color();for(let i=0;i<n;i++)this.m.setColorAt(i,this.c)}
 upd(t,k,len=10,w=2){this.g.visible=k>.01;if(k<=.01)return;const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),A=[new THREE.Color(1,.95,.55),new THREE.Color(1,.55,.1),new THREE.Color(.75,.12,.03)];this.d.forEach((d,i)=>{const u=(d[0]+t*1.9)%1,sp=w*u;const s=(.3+u*1.3)*(1-Math.pow(u,5))*Math.min(1,k*1.3);E.set(d[3]+t*5,d[3],0);Q.setFromEuler(E);M.compose(V(d[1]*sp,d[2]*sp*.8,u*len*k),Q,V(s,s,s));this.m.setMatrixAt(i,M);this.c.copy(u<.4?A[0].clone().lerp(A[1],u/.4):A[1].clone().lerp(A[2],(u-.4)/.6));this.m.setColorAt(i,this.c)});this.m.instanceMatrix.needsUpdate=true;this.m.instanceColor.needsUpdate=true}}
export function coins(p,n,R,h,seed=2){const im=new THREE.InstancedMesh(new THREE.CylinderGeometry(.42,.42,.14,10),mat(0xffc928,{metal:.35,rough:.3,glow:.18}),n),r=rng(seed),M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler();for(let i=0;i<n;i++){const a=r()*6.283,q=Math.sqrt(r()),y=(1-q)*h*r()**.3;E.set(r()*.8-.4,r()*3,r()*.8-.4);Q.setFromEuler(E);M.compose(V(Math.cos(a)*q*R,y+.1,Math.sin(a)*q*R),Q,V(1,1,1));im.setMatrixAt(i,M)}im.castShadow=im.receiveShadow=true;p.add(im);return im}
export function sign(p,lines,w,h,o={}){const c=cv(512,Math.round(512*h/w)),g=c.getContext('2d');g.fillStyle=o.bg??'#5a3a1e';g.fillRect(0,0,c.width,c.height);g.strokeStyle=o.bd??'#ffc928';g.lineWidth=18;g.strokeRect(9,9,c.width-18,c.height-18);g.textAlign='center';g.textBaseline='middle';g.fillStyle=o.fg??'#ffd640';lines.forEach((s,i)=>{let z=c.height/(lines.length+.7);g.font=`${z}px "Lilita One"`;while(g.measureText(s).width>c.width-60){z*=.94;g.font=`${z}px "Lilita One"`}g.fillText(s,c.width/2,c.height*(i+.55)/(lines.length+.1))});const G=grp(p);G.add(box(w+.3,h+.3,.3,0x3c2613,{at:[0,0,-.18]}));const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:tex(c),roughness:.7}));G.add(m);return G}
export function cage(p,w,h,d,step=1.3){const G=grp(p),o={metal:.5,rough:.35};G.add(box(w+.6,.6,d+.6,0x3a3f47,{at:[0,h,0],...o}));G.add(box(w+.4,.4,d+.4,0x3a3f47,{at:[0,.2,0],...o}));const bar=(x,z)=>G.add(box(.24,h,.24,0x6c7480,{at:[x,h/2,z],...o}));for(let x=-w/2;x<=w/2+.01;x+=step){bar(x,d/2);bar(x,-d/2)}for(let z=-d/2+step;z<d/2-.01;z+=step){bar(-w/2,z);bar(w/2,z)}return G}
