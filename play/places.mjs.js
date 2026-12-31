import {kilns} from './art/foundry.mjs.js'
import {weatherVane} from './art/airflow.mjs.js'
import {anchorSnow52} from './art/snow52-plots.mjs.js'
import {naturalMaterial} from './sculpt.mjs.js'
import {horizons} from './horizons.mjs.js'
// Landmarks, in metres. One static vertex-colour batch per settlement, plus moving parts.
// Local +Z is the facade. Heights are measured from the same ground as the castle.
import {lowerMills} from './dune/village-plan.mjs.js'
export function places(T,scene,height,block,noise,grow) {
 const {sin,cos,PI,hypot,max,min,ceil,abs}=Math, TAU=PI*2;
 const socks=weatherVane(scene),main=naturalMaterial(noise,'town');
 const shade=new T.MeshBasicMaterial({color:0x251e1a,vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-1,side:T.DoubleSide});
 const batch=()=>({pos:[],col:[]}), shadow=batch(), moving=[], cache=new Map();
 let mesh=batch(), X=0,Z=0,A=0,C=1,S=0,seed=7709;
 function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 function finish(b,name,mat=main){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(b.pos,3));
   g.setAttribute('color',new T.Float32BufferAttribute(b.col,b===shadow?4:3));
   if(b!==shadow)g.computeVertexNormals();
   g.computeBoundingSphere();
   const m=new T.Mesh(g,mat);m.name=name;if(mat===main){m.receiveShadow=true;m.castShadow=true}scene.add(m);return m;
 }
 function to(x,z){return [X+C*x+S*z,Z-S*x+C*z]}
 function at(x,z,a,fn){
   const old=[X,Z,A,C,S]; [X,Z]=to(x,z);A+=a;C=cos(A);S=sin(A);
   fn(height(X,Z));
   [X,Z,A,C,S]=old;
 }
 function site(name,x,z,fn){
   at(x,z,0,fn);finish(mesh,name);mesh=batch();
 }
 const ground=(x,z)=>height(...to(x,z));
 function hit(x,z,r,h,y=ground(x,z)-1){block(...to(x,z),r,y,h)}
 function face(color,pts,light=1){
   if(!cache.has(color))cache.set(color,new T.Color(color));
   const {r,g,b}=cache.get(color);
   const v=([x,y,z])=>{mesh.pos.push(X+C*x+S*z,y,Z-S*x+C*z);mesh.col.push(r*light,g*light,b*light)};
   for(let i=1;i<pts.length-1;i++){v(pts[0]);v(pts[i]);v(pts[i+1])}
 }
 function box(x,y,z,w,h,d,c){
   let u=x-w/2,v=x+w/2,s=z-d/2,t=z+d/2,j=y+h;
   face(c,[[u,j,t],[v,j,t],[v,j,s],[u,j,s]]);
   face(c,[[u,y,s],[v,y,s],[v,y,t],[u,y,t]],.64);
   face(c,[[u,y,t],[v,y,t],[v,j,t],[u,j,t]],.96);
   face(c,[[v,y,s],[u,y,s],[u,j,s],[v,j,s]],.84);
   face(c,[[v,y,t],[v,y,s],[v,j,s],[v,j,t]],.88);
   face(c,[[u,y,s],[u,y,t],[u,j,t],[u,j,s]],.92);
 }
 function cone(x,y,z,r,q,h,c,n=9,stretch=1,cap=true){
   const point=(a,t)=>[x+t*cos(a),y,z+t*sin(a)*stretch];
   for(let i=0;i<n;i++){
     const a=i*TAU/n,b=(i+1)*TAU/n,l=point(a,r),m=point(b,r),p=point(a,q),w=point(b,q);
     p[1]=w[1]=y+h;l[1]=m[1]=y;
     face(c,q===0?[l,p,m]:r===0?[l,p,w]:[l,p,w,m],1-((i*3)%7)*.025);
     if(cap&&q)face(c,[p,[x,y+h,z],w]);
   }
 }
 function blob(x,y,z,w,h,d,c,n=7){
   cone(x,y-h*.5,z,0,w,h*.41,c,n,d/w,false);
   cone(x,y-h*.09,z,w,w*.76,h*.35,c,n,d/w,false);
   cone(x,y+h*.26,z,w*.76,0,h*.24,c,n,d/w,false);
 }
 function beam(a,b,w,c){
   const p=new T.Vector3(...a),q=new T.Vector3(...b),u=q.clone().sub(p).normalize(),v=new T.Vector3(abs(u.y)>.95?1:0,abs(u.y)>.95?0:1,0).cross(u).normalize().multiplyScalar(w/2),j=u.clone().cross(v);
   let pt=(o,i)=>o.clone().addScaledVector(v,i===0||i===3?-1:1).addScaledVector(j,i<2?-1:1).toArray();
   for(let i=0;i<4;i++)face(c,[pt(p,i),pt(p,(i+1)%4),pt(q,(i+1)%4),pt(q,i)]);
 }
 // Grounded contact shadows with a fading edge. No high-cost shadow maps.
 function ao(x,z,w,d,alpha=.31){
   const p=(ang,k)=>{
     let [u,v]=to(x+w*k*cos(ang),z+d*k*sin(ang));return [u,height(u,v)+.1,v];
   };
   function vert(a,b){shadow.pos.push(...a);shadow.col.push(1,1,1,b)}
   const o=p(0,0);
   for(let i=0;i<12;i++){
     const a=i*TAU/12,b=(i+1)*TAU/12,m=p(a,.63),n=p(b,.63),s=p(a,1),t=p(b,1);
     vert(o,alpha);vert(n,alpha*.77);vert(m,alpha*.77);
     vert(m,alpha*.77);vert(n,alpha*.77);vert(t,0);
     vert(t,0);vert(s,0);vert(m,alpha*.77)
   }
 }
 function drape(x,z,w,d,c,h=.038){
   const a=ceil(w/3.8),b=ceil(d/3.8);
   const p=(i,k)=>{const u=x+(i/a-.5)*w,v=z+(k/b-.5)*d;return [u,ground(u,v)+h,v]};
   for(let i=0;i<a;i++)for(let k=0;k<b;k++)face(c,[p(i,k),p(i,k+1),p(i+1,k+1),p(i+1,k)],.68+.164*sin(i*3.24+k+x));
 }
 const wood=0x70462d, dark=0x413334,white=0xffefce, brick=0xa74a31, red=0xcd4931, ochre=0xe1a445, stone=0xa8a391, teal=0x44827a,blue=0x566982, black=0x243643, glass=0x2b4a59;
 function base(y,w,d){
   const hh=max(y,ground(-w/2,-d/2),ground(w/2,-d/2),ground(w/2,d/2),ground(-w/2,d/2))+.35;
   const ll=min(y,ground(-w/2,-d/2),ground(w/2,-d/2),ground(w/2,d/2),ground(-w/2,d/2))-1;
   box(0,ll,0,w+.25,hh-ll,d+.25,0x827364);
   ao(0,0,w*.98,d*1.02);return hh;
 }
 function roof(x,y,z,w,d,h,c,wall){
   const L=x-w/2,R=x+w/2,B=z-d/2,F=z+d/2;
   face(c,[[L,y,F],[R,y,F],[R,y+h,z],[L,y+h,z]]);
   face(c,[[R,y,B],[L,y,B],[L,y+h,z],[R,y+h,z]],.85);
   face(wall,[[L,y,B],[L,y,F],[L,y+h,z]]);
   face(wall,[[R,y,F],[R,y,B],[R,y+h,z]]);
   box(x,y+h-.12,z,w+.1,.26,.33,c);
   for(let k of [F,B]){
    box(x,y-.26,k,w,.32,.29,wood);
    const n=ceil(w/.98)
    for(let i=0;i<=n;i++){
     const u=L+i*w/n
     beam([u,y+.05,k],[u,y+h+.056,z],.088,i%5?c:dark)
     if(i%2===0)beam([u,y-.16,k],[u,y+.41,k+.14*(z-k)],.11,wood)
    }
    for(let j=1;j<=6;j++){
     const l=j/7;box(x,y+h*l-.029,k+(z-k)*l,w,.103,.073,c)
    }
   }
 }
 function house(x,z,w,d,levels=2,a=0,tile=brick,wall=white,detail=true){
   at(x,z,a,y=>{
     if(y<.15)return;
     const h=levels*3.6,r=d*.38,u=base(y,w,d),v=u+h,front=d/2+.06;
     box(0,u,0,w,h,d,wall);roof(0,v,0,w+1.2,d+1.1,r,tile,wall);
     box(w*.26,v-.4,-d*.18,1.14,r+1.4,1.14,0x98553b);
     box(w*.26,v+r+.68,-d*.18,1.33,.5,1.33,dark);
     hit(0,0,hypot(w,d)*.5,v+r+1,u-4);
     let n=Math.max(3,Math.floor(w/3.8));
     for(let j=0;j<levels;j++){
       let low=u+3.6*j;
       if(j)box(0,low-.18,0,w+.25,.23,d+.22,wood);
       for(let i=0;i<n;i++){
         let p=(i+.5-n/2)*w/n;
         if(i===n>>1&&!j){box(p,low,front,1.9,2.85,.23,wood);box(p,low+1.52,front+.14,1.45,1,.15,glass);continue}
         for(let side of [-1,1]){
           let z0=front*side;
           face(rnd()<.16?0xf2be65:glass,[[p-.72,low+1,z0],[p+.72,low+1,z0],[p+.72,low+2.86,z0],[p-.72,low+2.86,z0]]);
         }
         for(let side of [-1,1]){
          const v=(front+.112)*side
          for(let k of [-1,1]){
           box(p+.811*k,low+.912,v,.156,2.02,.231,wood)
           box(p,low+1.881+k*.98,v,1.71,.117,.233,wood)
           if((i+j)%2===0&&w<32)box(p+1.137*k,low+1.035,v,.49,1.85,.132,tile)
          }
          box(p,low+1,v,.061,1.78,.147,white);box(p,low+1.99,v,1.44,.086,.168,white)
         }
         if(detail){box(p,low+.88,front+.12,1.84,.17,.37,wood);box(p,low+.95,front+.04,.12,2,.14,white)}
       }
       for(let s of [-1,1])for(let t of [-1,1]){
         const l=t*d*.23,k=s*(w/2+.04);
         face(glass,[[k,low+1,l-.7],[k,low+2.76,l-.7],[k,low+2.76,l+.7],[k,low+1,l+.7]]);
       }
     }
     if(!detail)return;
     let shadeColor=rnd()>.5?teal:red;
     for(let j=-2;j<=2;j++){
       let i=j*.81;
       face(j%2===0?shadeColor:white,[[i-.41,u+2.65,front+1.8],[i+.41,u+2.65,front+1.8],[i+.41,u+3.16,front],[i-.41,u+3.16,front]]);
     }
     for(let j of [-1,1])box(j*(w/2-.2),u,front,.32,h,.3,wood)
   });
 }
 function spin(x,y,z,axis,fn,speed){
   const [u,v]=to(x,z),prev=mesh,old=[X,Z,A,C,S];mesh=batch();X=Z=A=0;C=1;S=0;
   fn();const obj=finish(mesh,'kinetic'); [X,Z,A,C,S]=old;mesh=prev;
   obj.position.set(u,y,v);obj.rotation.order='YXZ';obj.rotation.y=A;
   moving.push(t=>{obj.rotation[axis]=speed*t});
 }
 function mill(x,z,k,a,sand=false){
   at(x,z,a,y=>{
     const h=y+18*k,r=11*k,n=sand?6:4;
     cone(0,y-5,0,6.4*k,3.5*k,22*k+5,sand?0xe2b273:white,12);
     cone(0,h+4*k,0,4.6*k,0,5.3*k,sand?teal:brick,12);
     cone(0,h-6*k,0,5*k,5*k,.6*k,wood,12);
     box(0,y,5.55*k,2.4*k,3.5*k,.8*k,dark);
     for(let j=0;j<6;j++)at(0,0,j*PI/3,()=>box(0,h-4.8*k,4.48*k,k,2*k,.4*k,black));
     box(0,h-k,4.5*k,2*k,2*k,7*k,wood);
     spin(0,h,7*k,'z',()=>{
       for(let i=0;i<n;i++){
         const a=i*TAU/n,p=(b,d,z=0)=>[k*(cos(a)*b+sin(a)*d),k*(-sin(a)*b+cos(a)*d),z];
         beam(p(0,0),p(0,11),k*.38,wood);
         const col=sand?0xf8ebc3:0xfff7d6;
         const arc=(t,u)=>p(2.1*u,1.91+9.09*t+u*(1.39-1.98*t),k*(.086+.27*t)*sin(PI*u))
         for(let v=0;v<9;v++){
          const u=v/9,U=u+1/9
          beam(arc(u,0),arc(u,1),k*.051,wood)
          for(let n=0;n<4;n++){
           const L=n/4,H=L+.25
           face(v===7?(sand?teal:brick):col,[arc(u,L),arc(u,H),arc(U,H),arc(U,L)],.99-.064*n)
          }
         }
         beam(p(2.1,3.3),p(2.1,10.4),k*.15,wood);
       }
       box(0,-.74*k,.52*k,1.5*k,1.45*k,1.25*k,ochre)
     },sand?-.31-.039*cos(x*.092+z):-.54);
     ao(0,0,k*10,k*10);hit(0,0,k*6.3,h+9*k,y-5);hit(0,7*k,r,h+r,h-r);
   })
 }
 function hedge(x,z,len,a,k=1){
   at(x,z,a,()=>{
     const n=ceil(len/4);
     let last;
     for(let i=0;i<=n;i++){
       const u=(i/n-.5)*len,v=ground(u,0);
       box(u,v-.28,0,.34*k,1.9*k,.34*k,0xb49566);
       if(last)for(let h of [.51,1.32])beam([last[0],last[1]+h*k,0],[u,v+h*k,0],.23*k,0xe0c18a);
       if(i%2===0)hit(u,0,3.5,v+1.6*k,v-1);
       last=[u,v];
     }
   })
 }
 function sapling(x,z,r,h,phase){
   const [u,v]=to(x,z)
   grow(u,height(u,v)-.27,v,r*1.46,h+r*.89,false,phase)
 }
 function fir(x,z,h){
   const y=ground(x,z),[u,v]=to(x,z);grow(u,y-.31,v,h*.264,h*1.09,true,.5+.48*sin(x+z))
   hit(x,z,h*.16,y+h,y-1);ao(x,z,h*.23,h*.23)
 }
 function flag(x,z,h,c,sock=false){
   const y=ground(x,z);box(x,y-.6,z,.26,h+.6,.26,dark);
   if(sock){
    const [u,v]=to(x,z)
    socks.add(u,y+h,v,c)
   }
   else {
     face(c,[[x,y+h,z],[x+5.2,y+h-.6,z+.4],[x,y+h-2.3,z]]);
     face(white,[[x,y+h-2.6,z],[x+3.9,y+h-3.2,z-.34],[x,y+h-4.2,z]]);
   }
   hit(x,z,.44,y+h,y-1);
 }
 function sail(x,z,a,k,c){
   at(x,z,a,y=>{
     if(y>=0)return;
     cone(0,-.55,0,1.24*k,2*k,2*k,wood,9,2.83);
     box(0,.8*k,0,.23*k,k*14,.23*k,dark);
     for(let s of [-1,1]){
       let sailColor=s<0?c:white;
       face(sailColor,[[0,k*2.5,s*k*.26],[k*.89,k*2.5,s*k*4.9],[0,(s<0?14:11)*k,s*k*.26]]);
     }
     hit(0,0,4*k,k*15,-1)
   })
 }
 function giant(x,z,k,mystic=false){
   const y=ground(x,z),bark=mystic?0x4f4a3f:0x654833;
   cone(x,y-6,z,k*.18,k*.064,k*.6+6,bark,11);
   ao(x,z,k*.51,k*.49,.43);
   for(let i=0;i<10;i++)at(x,z,i*TAU/10,()=>{
     let len=(.18+rnd()*.22)*k;
     beam([0,y+k*.27,0],[len,ground(len,0),0],k*.064,bark);
     for(let f of [.84,1])blob(f*len,ground(f*len,0),0,k*.07,k*.08,k*.062,mystic?0x476348:0x778036,5);
     beam([0,y+k*.35,0],[len,y+k*(.69+i%2*.1),0],.06*k,bark);
     const shade=mystic?[0x235346,0x386347,0x3c7757]:[0x709b3f,0x427840,0x5d8c35];
     blob(len,y+k*(.71+i%2*.1),0,k*.24,k*.42,k*.24,shade[i%3]);
     if(mystic) for(let j=0;j<3;j++){
       let u=len+k*(rnd()-.5)*.22,v=k*(rnd()-.5)*.38;
       beam([u,y+k*.68,v],[u+.15,y+k*(.2+rnd()*.34),v],.23,0x547043)
     }
   });
   blob(x,y+k*.98,z,k*.4,k*.44,k*.37,mystic?0x497a48:0x80a952,9);
   hit(x,z,k*.18,y+k*.65,y-2);hit(x,z,k*.48,y+k*1.15,y+k*.54);
 }
 function stack(x,z,h){
   const y=ground(x,z);cone(x,y-5,z,3.65,2.4,h+5,0x894938,10);
   for(let q of [.13,.62,.89,.96])cone(x,y+h*q,z,4-q,4-q,.86,dark,10);
   hit(x,z,3.55,y+h,y-5);ao(x,z,6,6)
 }
 function clock(x,z){
   at(x,z,0,y=>{
     const b=base(y,15,15);
     box(0,b,0,15,35,15,0xf2d49f);
     for(let j of [3,20,34,37])box(0,b+j,0,16.4,1.18,16.4,0x944934);
     box(0,b+35,0,12,10,12,0x643e34);
     cone(0,b+45,0,11,4.3,8,teal,8);cone(0,b+53,0,4,3.1,4,teal,8);cone(0,b+57,0,4.5,0,10,0x416c63,8);
     for(let j=0;j<4;j++)at(0,0,j*PI/2,()=>{
       for(let k of [-1,1]){
         box(k*6.77,b,7.73,1.56,34,.9,white);
         box(k*2.56,b+38,6.23,2.18,5,.5,black);
         box(k*2.4,b+9,7.55,1.46,6,.15,glass);
       }
       let p=(r,a,v=7.58)=>[sin(a)*r,b+27+cos(a)*r,v];
       for(let i=0;i<24;i++){
         let a=i*PI/12,d=a+PI/12;
         face(white,[p(0,0),p(4.8,d),p(4.8,a)]);
         beam(p(4.8,a),p(4.8,d),.4,dark);
         if(!(i%2))beam(p(3.72,a,7.76),p(4.27,a,7.76),.25,black)
       }
       for(let [a,r] of [[.87,3.78],[-1.3,2.9]])beam(p(0,0,7.9),p(r,a,7.9),.36,black);
     })
     hit(0,0,10.3,b+67,y-3)
   })
 }
 function frame(x,z,h,w,a){
   at(x,z,a,y=>{
     const u=y+h;
     for(let s of [-1,1])for(let t of [-1,1]){
       const i=w/2*s,j=w/2*t;
       beam([i,ground(i,j)-1,j],[i*.64,u,j*.64],.75,dark);
       for(let r=0;r<4;r++){
         const q=1-r*.09,f=q-.09;
         beam([q*i,y+r*h/4,q*j],[f*i,y+(r+1)*h/4,-f*j],.44,wood);
         beam([q*i,y+r*h/4,q*j],[-f*i,y+(r+1)*h/4,f*j],.44,wood)
       }
     }
     box(0,u,0,w+1,1,w+1,dark);
     hit(0,0,w*.7,u+2,y-6)
   })
 }
 // The first approach is unobstructed from both the footpath and the air.
 site('草原與湖畔',1500,6530,()=>{
   mill(103,56,1.23,-1.91);
   // Three generic houses (9+15+5 seeded choices) retired. Stable
   // downstream silhouettes, including windows in the other districts.
   for(let i=0;i<29;i++)rnd()
   hedge(39,41.8,28,.11);hedge(94,38,18,.11);hedge(56,-64,53,.29);hedge(252,-149,64,.14);
   for(let [x,z] of [[37,49],[57,51],[123,44],[129,45],[163,-104],[155,-121],[-57,-41],[-80,-26]])fir(x,z,9+8*rnd());
   for(let [x,z] of [[206,-145],[231,-162],[255,-165],[284,-142]])house(x,z,16,10,1,rnd(),brick,white);
   for(let i=0;i<32;i++)rnd() // stacks now follow the real slope
 });
 site('風起飛行場',1980,6400,()=>{
   // Local X points north-east along the axis, local Z toward the hangars.
   at(0,0,PI/3,()=>{
     // Whitewash and ochre are weathered into the turf material.
     flag(92,36,13,red,true);flag(-148,32,12,red,true);
   })
 });
 site('雪山礦城',3190,2420,datum=>{
   // Keep the derrick uphill of the west loading gallery. Its lower
   // timber previously occupied two houses and the lane between them.
   frame(-35.25,-49.1,48,14,0);frame(0,-44,38,12,0);stack(-22,-41,40);stack(19,-41,50);
   anchorSnow52(2,ground,at,ao,rnd)
   // The bridge, approaches and their collision are in art/coalroad.
 });
 // Preserve the palette sequence downstream of the four old ports.
 for(let i=0;i<47;i++)rnd();
 site('崖頂',8250,4140,()=>{
   // The original D8 cottage is mounted by cape.mjs. Preserve the nine
   // seeded window/awning choices of the retired generic house.
   for(let i=0;i<9;i++)rnd()
   // The small harbour light and its footprint now belong to saltroad.
   sail(78,272,-.8,1.38,red)
 });
 at(5480,1550,0,()=>{
   // The orchard owns the five mill bodies and their blade sweeps.
   for(const [x,z,k] of lowerMills)at(x,z,.1,()=>ao(0,0,k*10,k*10))
   // The true courtyard, foundations and stores now share a site plan.
   // Keep every later attraction on the original deterministic sequence.
   for(let i=0;i<17;i++){
    const x=(i%8-4)*21
    if(x>11&&x<93)continue
    rnd();rnd()
   }
 });
 site('高山站',3820,3130,y=>{
   anchorSnow52(10,ground,at,ao,rnd)
   // The west legs flank the broad snow road to the left of the
   // funicular. Its landing and roof both need their full width.
   frame(-32,-36,26,10,0);frame(24,-36,26,10,0);
   for(let i=0;i<2;i++)beam([-32,y+27,-36+i*2],[24,y+27,-36+i*2],.27,black);
   for(let x=-30;x<24;x+=5)hit(x,-35,3,y+28,y+18);

   for(let i=0;i<18;i++)rnd()
 });
 site('東灣燈塔',9580,2810,()=>{
   // The walk-in lighthouse and its signal now share the same survey.
   // Windows and awnings of the previous two generic cottages consumed
   // 23 + 5 samples. The keeper's houses now belong to the measured lane.
   for(let i=0;i<28;i++)rnd()
   for(const [x,z,h] of [[-42,-57,11],[-19,-47,12.8],[29,-57,14.7]])flag(x,z,h,red,true)
 });
 for(let i=0;i<14;i++)rnd();
 for(let i=0;i<10;i++)rnd();
 // The real tidal house walls and the open spiral live in west52.
 // Keep the old random sequence for the following districts.
 for(let i=0;i<58;i++)rnd()
 // The two former houses used 6+1 and 18+1 window/tile draws.
 // Preserve the later foundry and coast when switching to the dye farms.
 for(let i=0;i<26;i++)rnd()
 for(let i=0;i<30;i++)rnd();
 site('溪谷鐵村',5530,3630,y=>{
   // Quarter52 owns the stilted timber yards. Preserve the seeded
   // windows and shutters of every downstream settlement.
   for(let i=0;i<110;i++)rnd()
   for(const [x,z,h] of kilns)if(h)stack(x,z,h)
   // The shaft, wheel and supporting frame now follow the stream axis.
 });

 horizons({site,at,ground,sapling,hit,face,box,beam,cone,blob,ao,house,fir,flag,mill,sail,giant,frame,hedge})
 // FINALIZE
 finish(shadow,'接地',shade);
 return (dt,t,x,z)=>{for(const f of moving)f(t);socks.update(t,x,z)}
}
