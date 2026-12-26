import * as THREE from 'three';
export {THREE};
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,k)=>a+(b-a)*k,seg=(t,a,b)=>clamp((t-a)/(b-a));
export const eo=x=>1-Math.pow(1-clamp(x),3),ei=x=>Math.pow(clamp(x),3),eio=x=>{x=clamp(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2};
export const back=x=>{x=clamp(x);const c=1.9;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
export const bounce=x=>{x=clamp(x);const n=7.5625,d=2.75;if(x<1/d)return n*x*x;if(x<2/d)return n*(x-=1.5/d)*x+.75;if(x<2.5/d)return n*(x-=2.25/d)*x+.9375;return n*(x-=2.625/d)*x+.984375};
export const pulse=(t,a,b)=>Math.sin(Math.PI*seg(t,a,b));
export function rng(s){let a=s*2654435761>>>0||1;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const noise=(t,s=0)=>Math.sin(t*1.7+s*3.1)*.5+Math.sin(t*2.9+s*7.7)*.3+Math.sin(t*5.3+s*1.3)*.2;
export const V=(x,y,z)=>new THREE.Vector3(x,y,z);
export function grp(p,x=0,y=0,z=0){const g=new THREE.Group();g.position.set(x,y,z);p?.add(g);return g}
export function cv(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
export function ctex(c,srgb=1){const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
/* ---- umumiy shovqin teksturasi: R fbm, G voronoi markaz, B voronoi chok, A mayda shovqin (takrorlanuvchi) ---- */
let NT;const NS=512;export const ND={};
export function noiseTex(){if(NT)return NT;const N=NS,d=new Uint8Array(N*N*4),r=rng(77);
 const lat=(p,s)=>{const q=rng(s),a=new Float32Array(p*p);for(let i=0;i<p*p;i++)a[i]=q();return(x,y)=>{x*=p;y*=p;const xi=Math.floor(x),yi=Math.floor(y);let fx=x-xi,fy=y-yi;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);const g=(i,j)=>a[((j%p+p)%p)*p+(i%p+p)%p];return lerp(lerp(g(xi,yi),g(xi+1,yi),fx),lerp(g(xi,yi+1),g(xi+1,yi+1),fx),fy)}};
 const L=[4,8,16,32,64,128].map((p,i)=>lat(p,i+3)),F=[lat(64,31),lat(128,32),lat(256,33)];const C=20,px=[],py=[];for(let i=0;i<C*C;i++){px.push(.12+r()*.76);py.push(.12+r()*.76)}
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N,v=y/N;let f=0,a=.5;for(const l of L){f+=a*l(u,v);a*=.5}const cx=u*C,cy=v*C,ix=Math.floor(cx),iy=Math.floor(cy);let d1=9,d2=9;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const k=((iy+j+C)%C)*C+(ix+i+C)%C,q=Math.hypot(ix+i+px[k]-cx,iy+j+py[k]-cy);if(q<d1){d2=d1;d1=q}else if(q<d2)d2=q}
  const o=(y*N+x)*4;d[o]=clamp((f-.5)*1.6+.5)*255;d[o+1]=clamp(d1)*255;d[o+2]=clamp((d2-d1)*1.6)*255;d[o+3]=clamp(F[0](u,v)*.4+F[1](u,v)*.35+F[2](u,v)*.25)*255}
 NT=new THREE.DataTexture(d,N,N);NT.wrapS=NT.wrapT=THREE.RepeatWrapping;NT.minFilter=THREE.LinearMipmapLinearFilter;NT.magFilter=THREE.LinearFilter;NT.generateMipmaps=true;NT.anisotropy=4;NT.needsUpdate=true;ND.d=d;return NT}
/* CPU tomonda fbm (relyef uchun) */
export function fbm(x,y){noiseTex();const s=(u,v)=>{u=(u%1+1)%1*NS;v=(v%1+1)%1*NS;const x0=u|0,y0=v|0,fx=u-x0,fy=v-y0,g=(i,j)=>ND.d[((j%NS)*NS+i%NS)*4]/255;return lerp(lerp(g(x0,y0),g(x0+1,y0),fx),lerp(g(x0,y0+1),g(x0+1,y0+1),fx),fy)};return s(x,y)}
/* ---- MATERIAL: MeshStandard + proseduraviy sirt ---- */
export const U={time:{value:0},wind:{value:1}};
const KIND={
 plain:`float hgt(vec3 p,vec3 n,inout vec3 c,inout float r,inout vec3 e){vec4 a=tri(p*.35,n);c*=.93+.14*a.r;return a.a*.006;}`,
 skin:`float hgt(vec3 p,vec3 n,inout vec3 c,inout float r,inout vec3 e){vec4 a=tri(p*.5,n);c*=.95+.1*a.r;return a.a*.004;}`,
 hair:`float hgt(vec3 p,vec3 n,inout vec3 c,inout float r,inout vec3 e){vec4 a=tri(p*vec3(1.6,.16,1.6),n);float s=a.r*.6+a.a*.4;c*=.55+.95*s;r=mix(.32,.6,s);return s*.05;}`,
 scale:`float hgt(vec3 p,vec3 n,inout vec3 c,inout float r,inout vec3 e){vec4 a=tri(p*uS,n),b=tri(p*uS*.23,n);float ed=smoothstep(.0,.42,a.b);float dome=1.-a.g;c*=mix(.34,1.,ed)*(.72+.5*b.r)*(.8+.35*dome);r=mix(.75,.36,ed);return (ed*.55+dome*.6)*uB;}`,
 fur:`float hgt(vec3 p,vec3 n,inout vec3 c,inout float r,inout vec3 e){vec4 a=tri(p*vec3(1.5,1.5,.32),n);float s=a.a*.6+a.r*.4;c*=.62+.68*s;r=.85;return s*.07;}`,
 rock:`float hgt(vec3 p,vec3 n,inout vec3 c,inout float r,inout vec3 e){vec4 a=tri(p*uS,n),b=tri(p*uS*3.1,n);float hc=step(.001,uG.x);float cr=mix(smoothstep(-.05,.45,a.b),smoothstep(.0,.16,a.b+.18*(b.r-.5)),hc);float s=a.r*.6+b.r*.4;c*=(.5+.85*s)*mix(mix(.86,.35,hc),1.,cr);c=mix(c,vec3(.12,.24,.05)*(0.6+b.r),uM*smoothstep(.35,.8,vWN.y)*smoothstep(.38,.6,a.r+.25*b.r));e+=uG*pow(1.-cr,1.5)*(.55+.45*sin(time*2.+p.x*2.+p.z));r=.88;return (s*.75+cr*mix(.12,.4,hc))*uB;}`,
 knit:`float hgt(vec3 p,vec3 n,inout vec3 c,inout float r,inout vec3 e){float f=26.,q=abs(n.x)>.7?p.z:p.x;float w=fwidth(p.y*f)+fwidth(q*f);float k=1.-smoothstep(.5,1.6,w);float row=sin(q*f*3.14)*.5+.5,z=abs(fract(p.y*f*.5+abs(fract(q*f*.5)-.5))-.5)*2.;vec4 a=tri(p*.4,n);float s=mix(.5,row*.55+z*.45,k);c*=(.82+.3*a.r)*(.82+.3*s);r=.92;return s*.022*k+a.r*.05;}`,
 denim:`float hgt(vec3 p,vec3 n,inout vec3 c,inout float r,inout vec3 e){float q=abs(n.x)>.7?p.z:p.x,f=34.,w=fwidth((p.y+q)*f);float k=1.-smoothstep(.5,1.6,w);float s=mix(.5,abs(fract((p.y+q)*f)-.5)*2.,k);vec4 a=tri(p*.45,n);c*=(.72+.55*a.r)*(.8+.35*s);r=.9;return s*.012*k+a.r*.05;}`,
 leather:`float hgt(vec3 p,vec3 n,inout vec3 c,inout float r,inout vec3 e){vec4 a=tri(p*.9,n),b=tri(p*.25,n);c*=.75+.45*b.r;r=mix(.42,.62,b.r);return smoothstep(0.,.3,a.b)*.015;}`,
 wood:`float hgt(vec3 p,vec3 n,inout vec3 c,inout float r,inout vec3 e){vec4 a=tri(p*uS*vec3(1.,.09,1.),n),b=tri(p*.3,n);float s=a.r;c*=(.5+.9*s)*(.75+.5*b.r);r=.82;return s*.09;}`,
 plank:`float hgt(vec3 p,vec3 n,inout vec3 c,inout float r,inout vec3 e){float y=p.y*uS,id=floor(y);vec4 a=tri(vec3(p.x*.12,p.y*1.4+id*.37,p.z*.12),n);float g=smoothstep(0.,.08,abs(fract(y)-.5)*-1.+.5);c*=(.55+.8*a.r)*mix(.3,1.,g)*(.82+.36*fract(sin(id*12.9)*43758.5));r=.85;return a.r*.05+g*.05;}`,
 metal:`float hgt(vec3 p,vec3 n,inout vec3 c,inout float r,inout vec3 e){vec4 a=tri(p*vec3(.5,.5,.5),n);r=clamp(r+.35*(a.r-.45),.12,1.);c*=.82+.3*a.r;return a.a*.006;}`,
 grass:`float hgt(vec3 p,vec3 n,inout vec3 c,inout float r,inout vec3 e){vec4 a=texture2D(tN,p.xz*.021),b=texture2D(tN,p.xz*.16);float s=b.r;c*=.55+.75*s;c=mix(c,c*vec3(1.5,1.25,.55),smoothstep(.45,.75,a.r));r=.95;return s*.14;}`,
 sand:`float hgt(vec3 p,vec3 n,inout vec3 c,inout float r,inout vec3 e){vec4 a=texture2D(tN,p.xz*.03),b=texture2D(tN,p.xz*vec2(.09,.28)),d=texture2D(tN,p.xz*.7);c*=.72+.35*a.r+.22*b.r;r=.97;return b.r*.16+d.a*.03;}`,
 tile:`float hgt(vec3 p,vec3 n,inout vec3 c,inout float r,inout vec3 e){vec2 q=p.xz*uS;q.x+=.5*mod(floor(q.y),2.);vec2 id=floor(q),f=abs(fract(q)-.5);vec4 a=texture2D(tN,p.xz*.11),b=texture2D(tN,p.xz*.5);float w=fwidth(q.x)+fwidth(q.y);float ed=1.-smoothstep(.43-.02,.49,max(f.x,f.y)+.05*(b.r-.5));float h1=fract(sin(dot(id,vec2(12.9,78.2)))*43758.5);c*=(.66+.4*h1)*(.68+.6*a.r)*mix(.38,1.,ed)*(.85+.3*b.r);r=mix(.95,.62+.25*b.r,ed);return ed*.09+b.r*.05+h1*.03*ed;}`,
 brick:`float hgt(vec3 p,vec3 n,inout vec3 c,inout float r,inout vec3 e){float u=abs(n.x)>.6?p.z:p.x;vec2 q=vec2(u,abs(n.y)>.6?p.z:p.y)*vec2(uS*.55,uS);q.x+=.5*mod(floor(q.y),2.);vec2 id=floor(q),f=abs(fract(q)-.5);vec4 a=tri(p*.22,n),b=tri(p*.8,n);float ed=1.-smoothstep(.4,.49,max(f.x*1.02,f.y)+.06*(b.r-.5));float h1=fract(sin(dot(id,vec2(12.9,78.2)))*43758.5);c*=(.62+.5*h1)*(.6+.75*a.r)*mix(.36,1.,ed);c=mix(c,vec3(.1,.2,.05)*(.6+b.r),uM*smoothstep(.55,.72,a.r));r=.9;return ed*.08+b.r*.06;}`,
 leaf:`float hgt(vec3 p,vec3 n,inout vec3 c,inout float r,inout vec3 e){r=.75;return 0.;}`,
 lava:`float hgt(vec3 p,vec3 n,inout vec3 c,inout float r,inout vec3 e){vec2 q=p.xz*.07;vec4 w=texture2D(tN,q*.6+time*.006);vec4 a=texture2D(tN,q+w.rg*.16+vec2(time*.012,time*.02));float k=smoothstep(.62,.05,a.b*.75+.45*(w.r-.35));e+=mix(vec3(.10,.008,.0),mix(vec3(2.6,.42,.03),vec3(4.2,1.9,.35),k),smoothstep(.12,.75,k));c*=.12;r=.8;return a.b*.2;}`};
const TRI=`uniform sampler2D tN;uniform float uS,uB,uM,uRim,time;uniform vec3 uG;varying vec3 vR,vRN,vWN;
vec4 tri(vec3 p,vec3 n){vec3 w=pow(abs(n),vec3(5.));w/=w.x+w.y+w.z+1e-5;return texture2D(tN,p.yz)*w.x+texture2D(tN,p.xz)*w.y+texture2D(tN,p.xy)*w.z;}
vec3 bmp(vec3 P,vec3 N,float h,float fd){vec3 dx=dFdx(P),dy=dFdy(P),r1=cross(dy,N),r2=cross(N,dx);float det=dot(dx,r1)*fd;vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(det)*N-g+1e-9);}`;
const MC={};
export function mat(color=0xffffff,o={}){const key=color+JSON.stringify(o);if(MC[key])return MC[key];const phys=o.coat||o.sheen;const m=new(phys?THREE.MeshPhysicalMaterial:THREE.MeshStandardMaterial)({color,roughness:o.rough??.6,metalness:o.metal??0,emissive:o.glow?(o.glowColor??color):0,emissiveIntensity:o.glow??0,vertexColors:!!o.vc,side:o.double?2:0,transparent:o.alpha!==undefined,opacity:o.alpha??1,envMapIntensity:o.env??1,flatShading:!!o.flat});if(o.coat){m.clearcoat=o.coat;m.clearcoatRoughness=.18}if(o.alpha!==undefined)m.depthWrite=false;
 patch(m,o);return MC[key]=m}
export function patch(m,o={}){const kind=o.k??'plain',g=new THREE.Color(o.crack??0).multiplyScalar(o.crackI??1);
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{tN:{value:noiseTex()},uS:{value:o.s??1},uB:{value:o.b??.1},uM:{value:o.moss??0},uRim:{value:o.rim??.35},uG:{value:new THREE.Vector3(g.r,g.g,g.b)},time:U.time,wind:U.wind});
  s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>\nvarying vec3 vR,vRN,vWN;uniform float time,wind,uM;${o.ref?'attribute vec3 aR,aN;':''}`).replace('#include <begin_vertex>',`#include <begin_vertex>\nvR=position;vRN=normal;
#ifdef USE_INSTANCING
vR+=instanceMatrix[3].xyz*.731;
#endif
${o.wpos?`vR=(modelMatrix*vec4(position,1.)).xyz;vRN=mat3(modelMatrix)*normal;`:''}${o.ref?`vR=aR;vRN=aN;`:''}${o.vert??''}`).replace('#include <defaultnormal_vertex>',`#include <defaultnormal_vertex>\nvWN=inverseTransformDirection(transformedNormal,viewMatrix);`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+TRI+'\n'+KIND[kind]).replace('#include <color_fragment>',`#include <color_fragment>\nfloat rgh=roughness;vec3 eAdd=vec3(0.);float H_=hgt(vR,normalize(vRN),diffuseColor.rgb,rgh,eAdd);`).replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(rgh,.05,1.);').replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>\nnormal=bmp(-vViewPosition,normal,H_,faceDirection);`).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>\nfloat fr_=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);totalEmissiveRadiance+=eAdd+uRim*fr_*(diffuseColor.rgb*.7+.06)*(.35+.65*clamp(vWN.y*.5+.5,0.,1.));${o.frag??''}`)};
 m.customProgramCacheKey=()=>kind+(o.wpos?'w':'')+(o.ref?'r':'')+(o.vert??'')+(o.frag??'');return m}
