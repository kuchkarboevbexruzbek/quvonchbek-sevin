import {THREE,V,mat} from './core.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
const G={};
export function rgeo(w,h,d,r=.1,s=2){r=Math.min(r,w/2.01,h/2.01,d/2.01);const k=[w,h,d,r,s].map(x=>x.toFixed(3)).join();return G[k]??=new RoundedBoxGeometry(w,h,d,s,r)}
const Z=[0,0,0],T=(at,rot,sc=1)=>new THREE.Matrix4().compose(V(...(at||Z)),new THREE.Quaternion().setFromEuler(new THREE.Euler(...(rot||Z))),Array.isArray(sc)?V(...sc):V(sc,sc,sc));
export {T};
/* [geo, matritsa, rang?] ro'yxatini bitta geometriyaga; aR/aN = mahalliy (tekstura uchun) koordinata */
export function merge(L){let n=0;for(const[g]of L)n+=g.index?g.index.count:g.attributes.position.count;const P=new Float32Array(n*3),N=new Float32Array(n*3),R=new Float32Array(n*3),Q=new Float32Array(n*3),C=new Float32Array(n*3);let o=0;const v=V(0,0,0),c=new THREE.Color(),nm=new THREE.Matrix3(),s=V(0,0,0);L.forEach(([g,m,col],q)=>{nm.getNormalMatrix(m);s.setFromMatrixScale(m);const p=g.attributes.position,nn=g.attributes.normal,cc=g.attributes.color,ix=g.index,k=ix?ix.count:p.count;c.set(col??0xffffff);const off=(q*7.31)%19;for(let i=0;i<k;i++){const j=ix?ix.getX(i):i;v.fromBufferAttribute(p,j);R[o]=v.x*s.x+off;R[o+1]=v.y*s.y+off*.7;R[o+2]=v.z*s.z+off*.3;v.applyMatrix4(m);P[o]=v.x;P[o+1]=v.y;P[o+2]=v.z;v.fromBufferAttribute(nn,j);Q[o]=v.x;Q[o+1]=v.y;Q[o+2]=v.z;v.applyMatrix3(nm).normalize();N[o]=v.x;N[o+1]=v.y;N[o+2]=v.z;const u=cc&&col===undefined;C[o]=u?cc.getX(j):c.r;C[o+1]=u?cc.getY(j):c.g;C[o+2]=u?cc.getZ(j):c.b;o+=3}});
 const g=new THREE.BufferGeometry();for(const[k,a]of Object.entries({position:P,normal:N,aR:R,aN:Q,color:C}))g.setAttribute(k,new THREE.BufferAttribute(a,3));return g}
/* bir xil materialli detallarni birlashtiruvchi quruvchi */
export class Batch{constructor(){this.m=new Map();this.S=[new THREE.Matrix4()]}
 push(at,rot,sc){this.S.push(this.S.at(-1).clone().multiply(T(at,rot,sc)));return this}pop(){this.S.pop();return this}
 add(g,o,at,rot,sc,col){const k=JSON.stringify(o);if(!this.m.has(k))this.m.set(k,{o,L:[]});this.m.get(k).L.push([g,this.S.at(-1).clone().multiply(T(at,rot,sc)),col??o.c??0xffffff]);return this}
 box(w,h,d,o,at,rot,col,r){return this.add(rgeo(w,h,d,r??Math.min(w,h,d)*.12),o,at,rot,1,col)}
 build(p){for(const{o,L}of this.m.values()){const{c,cast,...q}=o;const m=new THREE.Mesh(merge(L),mat(0xffffff,{...q,ref:1,vc:1}));m.castShadow=cast!==false;m.receiveShadow=true;p.add(m)}return p}}
