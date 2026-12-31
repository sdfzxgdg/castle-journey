// A cape above the long tide. Isolated procedural study, metres, Y upward.
// Original game arrangement; no reproduced still, film asset, or character.
export function createModel(T,land,openPlan=false,garden=null) {
 // Atlas 03 adaptation. Keep only the original cottage, yard, fence, stair, garage, trees and flower group.
 const group=new T.Group();group.name='汐見岬・迎風的家';
 const {PI,sin,cos,sqrt,hypot,max,min,abs,pow,atan2,floor,exp}=Math,TAU=2*PI;
 const L=(x,y,t)=>x+(y-x)*t,cl=t=>min(1,max(0,t)),ss=t=>(t=cl(t),t*t*(3-2*t));
 let seed=625063;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const R=(a,b)=>L(a,b,rand()), V=(...v)=>new T.Vector3(...v), C=c=>new T.Color(c), mix=(c,d,t)=>C(c).lerp(C(d),cl(t));
 const layers=[];
 function layer(name,extra={}){const b={name,p:[],c:[],i:[],extra};layers.push(b);return b}
 const house=layer('黃牆主屋與門廊',{solid:true}),tiles=layer('捲邊山牆紅瓦與雨槽',{solid:true}),trim=layer('門窗、凸窗與欄板',{solid:true}),
  rail=layer('白木圍籬與階梯扶手',{solid:true}),garage=layer('側車道的拱棚',{solid:true}),stairs=layer('石階、玄關平台與腳踏石',{floor:true}),
  drive=layer('後山回頭彎與車道',{floor:true}),earth=layer('迎風坡與海蝕崖',{floor:true}),stone=layer('海岸褶皺與礁岩',{solid:true}),tank=layer('高地水槽與支線',{solid:true}),
  green=layer('庭木與海風林',{solid:true}),blooms=layer('野花、迎風草與地被'),
  water=layer('海面碎光',{basic:true}),froth=layer('海蝕線與遠岸碎浪',{basic:true,low:true}),glints=layer('高水・碎影與水紋',{basic:true,high:true}),
  ridge=layer('遠山與海霧',{basic:true}),sky=layer('晴空與雲',{basic:true});
 const vertex=(b,x,y,z,k)=>{b.p.push(x,y,z);const h=C(k);b.c.push(h.r,h.g,h.b);return b.p.length/3-1};
 const ring=(b,k,a,d,f,g)=>{const j=vertex(b,...a,k);vertex(b,...d,k);vertex(b,...f,k);b.i.push(j,j+1,j+2);if(g){vertex(b,...g,k);b.i.push(j,j+2,j+3)}};
 function box(b,col,x,y,z,w,h,d){
  const i=x-w*.5,j=x+w*.5,p=y-h*.5,q=y+h*.5,m=z-d*.5,n=z+d*.5;
  ring(b,col,[i,p,n],[j,p,n],[j,q,n],[i,q,n]);ring(b,col,[j,p,m],[i,p,m],[i,q,m],[j,q,m]);
  ring(b,col,[j,p,n],[j,p,m],[j,q,m],[j,q,n]);ring(b,col,[i,p,m],[i,p,n],[i,q,n],[i,q,m]);
  ring(b,col,[i,q,n],[j,q,n],[j,q,m],[i,q,m]);ring(b,col,[j,p,n],[i,p,n],[i,p,m],[j,p,m]);
 }
 function beam(b,col,a,d,r,e=r,n=6){
  const start=V(...a),end=V(...d),v=end.clone().sub(start).normalize(),k=abs(v.x)<.87?V(1,0,0):V(0,0,1);
  const z=k.clone().cross(v).normalize(),x=v.clone().cross(z).normalize();
  const q=b.p.length/3;
  for(let i=0;i<n;i++){
    const ax=i*TAU/n,dv=x.clone().multiplyScalar(sin(ax)).addScaledVector(z,cos(ax));
    vertex(b,...start.clone().addScaledVector(dv,r).toArray(),col);vertex(b,...end.clone().addScaledVector(dv,e).toArray(),col);
  }
  for(let i=0;i<n;i++){const l=q+2*i,h=q+2*((i+1)%n);b.i.push(l,h,l+1,h,h+1,l+1)}
  for(let i=1;i<n-1;i++)b.i.push(q,q+2*i+2,q+2*i,q+1,q+2*i+1,q+2*i+3);
 }
 function blob(b,col,x,y,z,w,h,d,rough=.07,n=8,m=4,upper=col){
  const off=R(0,TAU);let old;
  for(let j=0;j<=m;j++){
   const ct=j===0||j===m?1:n, row=[],t=j/m,sl=sin(t*PI),ht=-cos(t*PI);
   for(let i=0;i<ct;i++){
    const a=TAU*i/n, k=1+rough*sl*(sin(a*3+off+ht)+.36*cos(7*a+ht*1.7));
    row.push(vertex(b,x+w*sin(a)*sl*k,y+h*ht*(1+.24*(k-1)),z+d*cos(a)*sl*k,mix(col,upper,ss(t*1.4-.26)).multiplyScalar(.93+.07*k)));
   }
   if(old)for(let i=0;i<n;i++){
     const l=old[i%old.length],r=old[(i+1)%old.length],u=row[i%ct],v=row[(i+1)%ct];
     if(l!==r)b.i.push(l,r,u);if(u!==v)b.i.push(r,v,u);
   }old=row;
  }
 }
 function surface(b,n,m,sample){
  const first=b.p.length/3;
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
     const [p,k]=sample(i/n,j/m,i,j);const id=vertex(b,...p,k);
     if(i&&j)b.i.push(id-n-2,id-1,id,id-n-2,id,id-n-1);
  }
 }
 const quad=(b,c,s,t)=>ring(b,c,s[0],s[1],t[1],t[0]);
 const tube=(b,c,p,r,n=7)=>{for(let j=1;j<p.length;j++)beam(b,c,p[j-1],p[j],r,r,n)};
 const steps=(a,b,N,fn)=>Array.from({length:N+1},(_,i)=>fn(L(a,b,i/N),i));
 const arc=(x,y,z,rx,ry,a)=>[x+rx*cos(a),y+ry*sin(a),z];
 const ease=(a,b,x)=>ss((x-a)/(b-a));const hill=(x,z,u,v,a,b)=>exp(-(((x-u)/a)**2+((z-v)/b)**2));
 const H=28,high=H+.102,entryX=.94,roadH=H-2.36;
 const wall=0xf7d37a,cream=0xffeed0,honey=0xe5ae50,lime=0xebecd0,berry=0xb94438,tile=0xd95846,pine=0x55483a,win=0x417572;


 const shadeAt=(x,z)=>.92+.045*Math.sin(.8*x+.5*z);
 const baseX=.94,topStair=H+.14,nStair=15,dStair=.308,rise=(topStair-(roadH+.013))/nStair;
 box(stairs,0xaa9a7e,.76,H-.143,5.81,3.44,.566,3.073);
 for(let i=0;i<nStair;i++){
    const y=topStair-(nStair-1-i)*rise,z=11.947-(i+.5)*dStair;
    const floorY=min(y-.41,land(baseX,z)-.32);
    box(stairs,i%4?0xc3ad8c:0xccb896,baseX,(floorY+y)/2,z,2.17,y-floorY,dStair+.003);
    box(stairs,i%4?0xd9c9ab:0xd2c5aa,baseX,y-.019,z+.007,2.217,.054,dStair+.016);
    for(const s of [-1,1])if(i%3===0||i===nStair-1){
       const p=[baseX+1.114*s,y+.891,z];
       beam(rail,cream,[p[0],y-.14,z],p,.04,.035,7);blob(rail,cream,...p,.065,.065,.065,.03,6,3);
    }
 }
 for(const s of [-1,1]){
    const x=baseX+1.114*s;
    for(const h of [.475,.904])beam(rail,0xfff7df,[x,roadH+rise+.013+h,11.947-dStair*.5],[x,topStair+h,11.947-dStair*(nStair-.5)],.043,.04,7)
 }


 // An independent two-storey cottage. The perpendicular views reveal
 // different faces of ONE gable roof, not successive replacement facades.
 const H0=H+.016,facadeScale=y=>.969+.031*ss((y+.3)/5.6);
 const stout=(y,x,z)=>[x*facadeScale(y),H0+y,z*facadeScale(y)];
 function footprint(a,b,x,z,w,d,col){
   const P=(s,t,h)=>[x+s*w*facadeScale(h),H0+h,z+t*d*facadeScale(h)];
   for(let i=0;i<5;i++){
      const y=L(a,b,i/5),v=L(a,b,(i+1)/5);
      for(let s of [-1,1]){
          ring(house,s>0?col:0xe2ba60,P(-1,s,y),P(1,s,y),P(1,s,v),P(-1,s,v));
          ring(house,s<0?col:0xe6ba60,P(s,-1,y),P(s,1,y),P(s,1,v),P(s,-1,v))
      }
   }
 }
 // Keep the original upstairs taper. In the live house the lower
 // wall is a pierced, double-faced shell with a continuous floor.
 footprint(openPlan?2.855:-.41,5.72,0,0,3.63,3.81,wall);
 if(!openPlan)footprint(-.22,3.035,1.066,4.19,1.84,1.151,0xffdb89);
 box(house,0xa58f6e,0,H-(openPlan?.241:.084),0,7.104,.694,7.52);
 box(house,0xb69f77,.998,H+(openPlan?-.154:.074),4.27,3.649,.49,2.127);
 for(let a of [-1,1]){
   box(trim,0xe3b96a,a*3.628,H+3.036,0,.078,.126,7.61);
   box(trim,0xe3b96a,0,H+3.036,a*3.81,7.237,.126,.082)
 }
 function pitchRoof(cx,cz,width,depth,y,peak,thin,rows){
   const P=(s,t,j,drop=0)=>{
      const atEnd=Math.pow(abs(j),3.7),curve=(1-t)*.112*sin(t*PI)+.018*sin(t*4.5);
      return [cx+s*width*(1-t),H0+y+peak*(t+curve)+thin*(.47*atEnd-.58*(1-j*j))+.037*cos(t*PI*3)*thin-drop,cz+j*(depth-.061*t+.038*cos(t*2.77))];
   };
   for(let s of [-1,1]){
      for(let i=0;i<rows;i++){
         const a=i/rows,b=(i+1)/rows,n=2*floor(depth/.26);
         for(let j=0;j<n;j++){
            const q=-1+j*2/n,u=q+2/n;
            const shade=mix(0xb83934,0xe77356,.22+.18*cos(j*1.18+i*.77)+R(.03,.37));
            ring(tiles,shade,P(s,a,q),P(s,a,u),P(s,b,u),P(s,b,q));
            if(j%2===0)beam(tiles,0xd1634b,P(s,a,q,-.007),P(s,b,q,-.007),.014,.014,5)
         }
         tube(tiles,i?0xad443a:0x963c2c,steps(-1,1,14,j=>P(s,a,j)),i?.017:.089,6)
      }
      for(const dir of [-1,1]){
          const wallPt=(t,dy)=>{let p=P(s,t,dir,dy);p[2]-=dir*(width>3?.56:.268);return p};
          for(let k=0;k<13;k++){
             let a=k/13,b=(k+1)/13;
             ring(house,dir===1?wall:0xf2cb6c,wallPt(a,0),wallPt(b,0),[cx,H0+y-.21,cz+dir*(depth-(width>3?.61:.31))]);
             ring(tiles,0x975443,P(s,a,dir),P(s,b,dir),P(s,b,dir,.216),P(s,a,dir,.216));
             ring(tiles,0xffe3bc,P(s,a,dir,.198),P(s,b,dir,.198),P(s,b,dir,.309),P(s,a,dir,.309));
             ring(tiles,0x9e7958,P(s,a,dir,.308),P(s,b,dir,.308),wallPt(b,.308),wallPt(a,.308))
          }
      }
      for(let j=0;j<15;j++){
          let a=2*j/15-1,b=a+2/15;
          ring(tiles,0xedc295,P(s,0,a,.139),P(s,0,b,.139),P(s,.177,b,.65),P(s,.177,a,.65));
          ring(tiles,0xb84937,P(s,0,a),P(s,0,b),P(s,0,b,.145),P(s,0,a,.145))
      }
      tube(tiles,0xffe0af,steps(-1,1,22,j=>P(s,0,j,.14)),.052)
   }
   tube(tiles,0xb03b34,steps(-1,1,23,j=>P(1,1,j)),.103)
 }
 pitchRoof(.015,.02,4.256,4.35,5.763,2.638,.079,15);
 pitchRoof(1.066,4.74,2.121,.882,3.003,1.187,.053,8);
 // Face frame helpers use horizontal, vertical and normal units.
 const F=(side,u,h,d)=>side==='L'?[-d,H+h,u]:side==='R'?[d,H+h,u]:[u,H+h,side==='B'?-d:d];
 const plank=(side,k,u,y,d,w,h,s)=>box(trim,k,...F(side,u,y,d),...(['L','R'].includes(side)?[s,h,w]:[w,h,s]));
 function sash(face,u,y,d,v,h,cols=2,rows=2){
    const p=(k,x,z,t,a,b,c)=>plank(face,k,u+x,y+z,d+t,a,b,c);
    p(0x987451,0,0,-.08,v+.237,h+.236,.312);
    p(cream,0,0,.055,v+.148,h+.154,.059);
    p(0x497c7a,0,0,.105,v,h,.067);
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      const tint=mix(0x3a635f,0xafd5d2,.18+.53*j/rows+.117*sin(i*3+j*.12));
      p(tint,v*((i+.5)/cols-.5),h*((j+.5)/rows-.5),.146,v/cols-.058,h/rows-.052,.014)
    }
    for(let j=0;j<=cols;j++)p(0xf4f3d9,v*(j/cols-.5),0,.162,.059,h+.081,.07);
    for(let j=0;j<=rows;j++)p(0xf3ebcf,0,h*(j/rows-.5),.169,v+.108,.052,.073);
    p(cream,0,-h*.5-.109,.108,v+.274,.115,.336)
 }
 if(!openPlan)sash('F',-1.774,1.433,3.764,2.406,2.193,3,2);
 sash('F',-1.836,4.342,3.819,2.105,1.496,2,2);
 sash('L',-1.931,4.333,3.631,1.922,1.464);
 sash('L',1.483,4.408,3.631,1.99,1.146);
 sash('L',-1.827,1.712,3.604,1.94,1.4,2,2);
 sash('R',.69,4.311,3.648,2.09,1.376);sash('R',-.094,1.763,3.639,1.71,1.354);
 sash('B',1.991,4.293,3.841,1.131,1.297);sash('B',-.625,1.72,3.792,1.492,1.464);
 // White projecting mesh bay, horizontally divided cheeks and curved eaves.
 if(!openPlan){
 box(trim,0xe1bd71,-3.932,H+1.693,1.525,.815,1.988,2.238);
 sash('L',1.524,1.759,4.296,2.211,1.55,5,4);
 for(let s of [-1,1]){
   const z=1.524+s*1.152;
   box(trim,win,-4.018,H+1.746,z,.812,1.623,.064);
   for(let i=0;i<=4;i++)box(trim,cream,-4.042,H+.986+i*.388,z+s*.045,.847,.046,.058);
   for(let i=0;i<=2;i++)box(trim,cream,-3.649-i*.405,H+1.743,z+s*.052,.046,1.597,.064)
 }
 }
 for(let i=0;i<3;i++)box(trim,i===0?0xeacba7:cream,-3.98,H+.756-.095*i,1.54,.987-.085*i,.093,2.41-.07*i);
 surface(tiles,5,14,(s,t)=>[[-3.54-1.09*s,H+3.031-.36*s+.042*sin(s*PI),.204+t*2.663],iTone(t)]);
 function iTone(t){return mix(0xb84130,0xe16c46,.48+.27*sin(39*t))}
 for(let side of ['F','L']){
    const k=side==='F'?3.82:3.631,u=side==='F'?-1.861:-1.936;
    const q=(c,x,v,d,w,h,l)=>plank(side,c,x,v,k+d,w,h,l);
    q(0xbd814c,u,3.06,.487,2.831,.232,1.002);
    q(0xffcf73,u,3.447,1.011,2.747,.751,.176);
    q(cream,u,3.823,1.033,2.91,.105,.248);
    for(let s of [-1,1]){
      q(honey,u+s*1.312,3.45,.49,.179,.736,1.018);q(cream,u+s*1.312,3.82,.496,.235,.092,1.057);
      beam(trim,0x9d7c51,F(side,u+1.088*s,2.544,k-.087),F(side,u+1.088*s,3.048,k+.793),.064)
    }
    for(let i=-1;i<=1;i++)for(let j=0;j<2;j++)q(0x846c4d,u+.229*i,3.321+.244*j,1.101,.154,.153,.05)
 }
 function oct(u,y,d,r){
    const edge=(i,R)=>F('F',u+R*cos((i+.5)*PI/4),y+R*1.144*sin((i+.5)*PI/4),d);
    for(let i=0;i<8;i++){ring(trim,0x48685c,F('F',u,y,d-.004),edge(i,r),edge(i+1,r));beam(trim,cream,edge(i,r),edge(i+1,r),.054,.054,6)}
    for(let j=-2;j<=2;j++)plank('F',0xe7ebcf,u,y+r*.314*j,d+.039,r*(1.62-.166*abs(j)),.056,.071)
 }
 oct(.02,6.736,3.911,.435);oct(1.063,3.487,5.442,.233);
 function archWindow(u,y,d,r,h){
   const a=(i,R,z)=>arc(u,H+y+h,z,R,R,i*PI/18),k=0x61918c;
   plank('F',0xa57746,u,y+h/2,d-.068,2*r+.204,h+.14,.25);plank('F',k,u,y+h/2,d,2*r,h,.081);
   for(let i=0;i<18;i++){
      ring(trim,k,F('F',u,y+h,d),a(i,r,d),a(i+1,r,d));beam(trim,cream,a(i,r,d+.062),a(i+1,r,d+.062),.056,.056,6)
   }
   for(let s of [-1,1])beam(trim,cream,F('F',u+s*r,y,d+.078),F('F',u+s*r,y+h,d+.078),.054);
   plank('F',cream,u,y,d+.064,2*r+.136,.11,.093);plank('F',cream,u,y+h,d+.065,2*r,.049,.081)
 }
 archWindow(1.71,4.449,3.938,.449,.754);
 if(!openPlan)for(let s of [-1,1])archWindow(1.063+s*1.137,.859,5.411,.25,.989);
 const door=layer('迎風門扇');
 if(!openPlan){
 box(trim,0x78472a,1.061,H+1.438,5.384,1.427,2.596,.28);
 box(trim,0xb37b36,1.06,H+1.43,5.553,1.209,2.465,.083);
 archWindow(1.058,1.179,5.656,.455,.887);
 for(let i=0;i<2;i++)for(let j of [-1,1]){
    const a=F('F',1.054+j*.134,1.179,5.744);beam(trim,cream,a,F('F',1.054+j*.127,2.441,5.74),.022,.022);
    plank('F',cream,1.06,1.47+.21*i,5.745,.906,.037,.04)
 }
 for(let s of [-1,1])box(trim,0x865d31,1.058+s*.246,H+.695,5.606,.431,.642,.071);
 blob(trim,0xedc465,.576,H+1.131,5.663,.063,.061,.076,.02,8,5);


 }else{
  // The operable leaf, glass and handle share the hinge. Its barrel remains
  // the same world anchor when the kitchen builds the two-sided joinery.
  for(const h of [.38,1.32,2.23])beam(door,0x66462a,[0,H+h,0],[0,H+h+.191,0],.024,.024,12)
 }
 // Keep the pedestrian stair landing separate from the lower drive.
 const shelter=(a,z)=>[5.143+1.731*cos(a),roadH+2.241+.885*sin(a),z];
 const clearRoof=0x788c89;
 surface(garage,31,8,(u,v)=>[shelter(u*PI,5.77+6.286*v),mix(0x70847e,0xb1b7ac,.14+.64*u+.079*cos(17*v))]);
 for(let z of [5.77,7.867,9.963,12.056]){
    tube(garage,0x595954,steps(0,PI,22,a=>shelter(a,z)),.047);
    for(let k of [0,PI]){
       const p=shelter(k,z);
       beam(garage,0x757f78,[p[0],roadH-.29,z],p,.043);
       beam(garage,0x847c69,[p[0],roadH-.39,z],[p[0],roadH+.215,z],.11,.088)
    }
 }
 for(let k of [0,.52,1,1.55,2.02,2.6,PI])beam(garage,0x5a675e,shelter(k,5.77),shelter(k,12.056),.038);
 for(let i=0;i<2;i++){
   let x=4.99+.66*i;box(garage,0x795c43,x,roadH+.41,6.61,.731,.802,.741);
   for(let z of [6.229,6.98])for(let h of [.121,.65])box(garage,0xa0845f,x,roadH+h,z,.735,.108,.061)
 }
 function fence(xa,za,xb,zb,n){
   let last;for(let i=0;i<=n;i++){
      const x=L(xa,xb,i/n),z=L(za,zb,i/n),along=abs(xb-xa)>abs(zb-za),y=land(x,z),w=i%8?.089:.134,h=.887+R(-.031,.018);
      const p=[x,y+.287,z];
      box(rail,lime,x,y+.389,z,along?w:.064,h+.071,along?.062:w);
      beam(rail,cream,[x,y+h-.043,z],[x,y+h+.077,z],w*.62,.014,4);
      if(last)for(let j of [.024,.349])beam(rail,0xe6e8d0,[last[0],last[1]+j,last[2]],[x,p[1]+j,z],.044,.044,5);
      last=p;
   }
 }
 fence(-6.41,-3.4,-6.618,6.86,37);
 fence(-6.61,6.885,-.366,7.858,23);
 fence(-.332,8.104,-.336,11.99,14);
 fence(2.4,8.92,2.353,11.957,11);
 fence(-6.422,-6.321,-5.517,-13.672,24);
 box(rail,0xc04132,2.31,roadH+1.031,12.11,.476,.303,.261);
 box(rail,0x812b28,2.31,roadH+1.081,12.254,.303,.049,.054);
 box(rail,cream,2.31,roadH+.501,12.124,.154,1.04,.152);
 // Separate, unmarked white cylinder and a telegraph line.
 const tx=.83,tz=-17.96,ty=land(tx,tz);
 beam(tank,0xd9dfd2,[tx,ty-2.56,tz],[tx,ty+4.129,tz],4.053,3.99,34);
 for(let [j,c] of [[.42,0x979d8c],[3.856,0x9b9e8d],[4.118,0xeeeede]])beam(tank,c,[tx,ty+j,tz],[tx,ty+j+.14,tz],4.092,4.089,34);
 beam(tank,0x9ca595,[tx,ty+4.257,tz],[tx,ty+4.535,tz],4.046,2.298,34);
 function tree(x,z,h,d,k=1){
    const y=land(x,z)-.24,tone=k===1?0x356d43:0x3c804e,tint=k===1?0x8cb840:0x76ae4e;
    beam(green,0x7b623e,[x,y,z],[x+.21,y+h*.73,z-.185],d*.12,d*.067,8);
    for(let i=0;i<7;i++){
       const a=2.4*i+1.34,r=R(.35,.784)*d,e=x+sin(a)*r,k=z+cos(a)*r,h0=y+h*(.68+.21*i/8)+R(-.082,.049)*h;
       beam(green,0x7f6944,[x+.14,y+h*.295,z],[e,h0,k],d*.079,d*.025);
       blob(green,tone,e,h0,k,.65*d,h*.234,.6*d,.168,8,5,mix(tint,0xced74d,rand()*.25));
       for(let j=0;j<3;j++){const v=R(.24,.51)*d;
         blob(green,mix(tone,tint,.27),e+R(-.64,.64)*d,h0+R(-.124,.128)*h,k+R(-.45,.416)*d,v,v*R(.82,1.23),v,.148,7,4,mix(tint,0xb2cf50,rand()*.34))
       }
    }
 }
 tree(-.491,-7.861,8.053,3.06);
 tree(2.175,-8.893,6.88,2.075,2);
 tree(8.711,2.41,7.26,2.64);tree(10.645,9.533,4.11,1.74);
 for(let [x,z,r] of [[-4.61,4.52,.591],[-4.148,3.39,.682],[-3.15,5.321,.622],[-2.11,5.31,.591],[-1.55,5.262,.54],[-1.189,7.661,.617],
  [-.851,9.615,.77],[2.705,6.09,.524],[2.583,7.651,.52],[2.61,9.563,.573],[2.724,10.566,.657],[2.6,11.417,.413],[-6.792,-3.111,.474],[-4.143,-1.014,.317],
  [-5.1,-6.568,.551],[-6.712,3.081,.433],[3.672,-8.11,1.21],[7.355,7.715,1.067],[7.481,10.99,.987]]){
    const y=land(x,z);for(let i=0;i<9;i++){
      const t=R(.41,.92)*r,u=x+r*R(-.77,.783),h=y+r*R(.149,.679),v=z+r*R(-.662,.69),shade=rand()
      // The stand-alone model keeps its crowns. In game use the same
      // rotation draw as blob so the flowers and grasses stay in place.
      if(garden)garden(x,z,u,v,t,h-y,shade,R(0,TAU),i)
      else blob(blooms,0x477a48,u,h,v,t,t*.959,t,.161,7,4,mix(0x8eb534,0xc8cc68,shade*.51))
    }
 }
 const cover=(x,z)=>x>-.48&&z>7.2&&x<7.57||z>12||x>-5.951&&x<3.2&&z<7.12&&z>-5.137;
 for(let i=0;i<1180;i++){
   const x=R(-12,10),z=R(-13,14),y=land(x,z);if(y<4.9||cover(x,z)||z>12||x>8)continue;
   const r=R(.082,.271),d=shadeAt(x,z);
   for(let k=-1;k<=1;k++){
     const a=x+k*r*.22;ring(blooms,mix(0x87a92f,0xe1db54,rand()*.81).multiplyScalar(d),
       [a-r*.176,y-.095,z],[a+r*.172,y-.104,z+.046],[a+r*(k*.44-.268),y+r*R(.61,1.26),z+.101])
   }
   if(i%8===3)blob(blooms,i%3?0xfff1c6:0xf9c963,x-r*.26,y+r*.973,z+.1,.054,.063,.061,.075,5,3)
 }
 // The host scene supplies terrain, skydome and water.
 for(const b of [house,tiles,trim,rail,garage,stairs,tank,green,blooms,...(openPlan?[door]:[])]){
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('color',new T.Float32BufferAttribute(b.c,3));g.setIndex(b.i);
    g.computeVertexNormals();g.computeBoundingSphere();
    const opt={side:T.DoubleSide,vertexColors:true},mat=b.extra.basic?new T.MeshBasicMaterial(opt):new T.MeshStandardMaterial({...opt,roughness:.89});
    const mesh=new T.Mesh(g,mat);mesh.name=b.name;mesh.userData={...b.extra};group.add(mesh);b.mesh=mesh;
    if(b===door)mesh.position.set(1.775,0,5.384);
 }
 return group
}
