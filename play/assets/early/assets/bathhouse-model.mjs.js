// Independent mountain inn reconstruction study. No film image, external model, actor or game dependency.
// Reference family: lacquer bridge, lantern shoji, deep eaves. The site, paths and construction are original.
// 1 unit = 1 m; +Z faces the village. A clear entrance threshold is not a teleport or a painted door.
export function createModel(T,{operatorPresent=false,westPier=null}={}) {
 const group=new T.Group();group.name="山峡の湯宿";
 const {sin,cos,PI,sqrt,abs,pow,max,min,round,ceil}=Math, tau=PI*2;
 let seed=330194;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296),pick=a=>a[~~(random()*a.length)];
 const v=(...p)=>new T.Vector3(...p), up=v(0,1,0),Q=new T.Quaternion(),tmp=v(),col=new Map();
 const components=new Map();let part='ridge', primitiveCount=0;
 const geomBox=new T.BoxGeometry(), cyl=new T.CylinderGeometry(1,1,1,10), globe=new T.SphereGeometry(1,10,6), leaf=new T.IcosahedronGeometry(1,0);
 const glows=new Map([[0xffca65,.55],[0xffe099,.8],[0xf6b34c,.5],[0xe88340,.4],[0xf79540,.35],[0xcf6032,.25],[0xcd7343,.18],[0xffefba,.78],[0xffd578,.6],[0xffb552,.44]]);
 function batch(c){
  const key=part+' | '+(glows.has(c)?c.toString(16):'structure');
  if(!components.has(key))components.set(key,{key,pos:[],idx:[],norm:[],colors:[],source:c,lit:glows.has(c)});return components.get(key);
 }
 function rgb(c){if(!col.has(c))col.set(c,new T.Color(c));return col.get(c)}
 function shape(g,c,x,y,z,w,h,d,q){
  const b=batch(c),offset=b.pos.length/3,p=g.attributes.position,n=g.attributes.normal,cl=rgb(c);
  for(let i=0;i<p.count;i++){
   tmp.fromBufferAttribute(p,i);tmp.x*=w;tmp.y*=h;tmp.z*=d;if(q)tmp.applyQuaternion(q);
   b.pos.push(tmp.x+x,tmp.y+y,tmp.z+z);tmp.fromBufferAttribute(n,i);tmp.x/=w;tmp.y/=h;tmp.z/=d;tmp.normalize();if(q)tmp.applyQuaternion(q);
   b.norm.push(tmp.x,tmp.y,tmp.z);b.colors.push(cl.r,cl.g,cl.b);
  }
  if(g.index){for(const i of g.index.array)b.idx.push(offset+i)}else for(let i=0;i<p.count;i++)b.idx.push(offset+i);
  primitiveCount++;
 }
 function box(c,x,y,z,w,h,d,q){shape(geomBox,c,x,y,z,w,h,d,q)}
 function post(c,x,y,z,r,h){shape(cyl,c,x,y,z,r,h,r)}
 function ball(c,x,y,z,r,ry=r,rz=r){shape(globe,c,x,y,z,r,ry,rz)}
 function bead(c,x,y,z,r,ry=r,rz=r){shape(leaf,c,x,y,z,r,ry,rz)}
 function line(c,a,b,w=.1,d=w,round=false){
  const dir=v(...b).sub(v(...a)),h=dir.length();if(h<1e-5)return;
  Q.setFromUnitVectors(up,dir.normalize());shape(round?cyl:geomBox,c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,w,h,d,Q);
 }
 function surface(c,cols,rows,fn){
  const verts=[],idx=[];for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){verts.push(...fn(j/cols,i/rows));if(j<cols&&i<rows){const a=i*(cols+1)+j;idx.push(a,a+1,a+cols+1,a+cols+1,a+1,a+cols+2)}}
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setIndex(idx);g.computeVertexNormals();shape(g,c,0,0,0,1,1,1);
 }
 function quad(c,a,b,d,e){surface(c,1,1,(u,t)=>t?(u?d:e):(u?b:a))}
 const black=0x191720,wood=0x442332,wood2=0x553139,mud=0x59263b,mid=0x793044,red=0x9b3033,lacquer=0xc33c2e,hi=0xe25131,
 gold=0xb88343,trim=0xe3af5f,amber=0xffca65,hot=0xffe099,warm=0xf6b34c,ochre=0xe88340,rose=0xcf6032,dim=0x85422d,
 roof=0x1e4148,cap=0x315353,rim=0x4a7066,green=0x273c42,art=0x5f8170,stone=0x484958,brick=0x353444,edge=0x666270;
 // A flat board with cardinal working axes. On side walls u flows along Z and v points outward.
 function axis(x,z,side,dir=1){
  const p=(u,y,v=0)=>side?[x+dir*v,y,z+u]:[x+u,y,z+dir*v];
  return {p,b:(c,u,y,v,w,h,d)=>box(c,...p(u,y,v),side?d:w,h,side?w:d),
    l:(c,a,b,w,d,r)=>line(c,p(...a),p(...b),w,d,r)};
 }
 function lamp(x,y,z,r=.32,h=.78){
  post(wood,x,y+h*.86,z,.026,h*.78);post(gold,x,y+h*.51,z,r*.75,.10);
  ball(0xffd578,x,y,z,r,h*.57,r);for(const f of [-.32,.32])post(0xcd7343,x,y+h*f,z,r*.85,.026);
  post(wood,x,y-h*.485,z,r*.62,.09);post(gold,x,y-h*.58,z,.031,.16);
 }
 // Mullions stand forward from the paper, and room luminance varies independently by bay.
 function shoji(a,y,w,h,count,side=0,bare=false){
  const {b}=a,step=w/count;b(wood,0,y,0,w+.16,h+.25,.22);
  for(let k=0;k<count;k++){
   const u=-w/2+(k+.5)*step, power=side?pick([dim,0xcd7343,rose,ochre,warm]):pick([rose,ochre,warm,warm,amber,hot,amber,0xffb552]);
   b(power,u,y,.127,step-.07,h,.06);
   if(!bare)for(let n=1;n<4;n++)b(wood2,u+step*(n/4-.5),y,.177,.049,h,.045);
  }
  for(let k=0;k<=count;k++)b(wood,-w/2+k*step,y,.22,.108,h+.25,.18);
  for(let k=0;k<=(bare?2:4);k++)b(k===0||k===(bare?2:4)?wood:wood2,0,y+h*(k/(bare?2:4)-.5),.222,w+.14,.071,.12);
  b(0x94503a,0,y-h*.5-.13,.175,w+.29,.15,.55);
 }
 function rail(a,y,w,ht=1.05,sep=.39,sp=red){
  const n=ceil(w/sep);for(let i=0;i<=n;i++)a.b(i%5?sp:lacquer,(i/n-.5)*w,y+ht*.47,.0,.078,ht*.89,.09);
  for(const t of [.16,.91])a.b(lacquer,0,y+t*ht,0,w+.09,.115,.12);
  a.b(gold,0,y+ht,0,w+.14,.053,.15);
 }
 function brackets(a,y,w,n,over=1.4){
  for(let i=0;i<=n;i++){
   const u=(i/n-.5)*w;
   a.l(wood,[u,y-1.22,0],[u,y,over],.24,.27);
   a.b(wood2,u,y-.25,over*.47,.28,.21,over+.2);
   a.b(gold,u,y-.155,over-.07,.22,.12,.16);
  }
 }
 // Half-hipped roof: every corner flares up, rafters visibly project out from the core.
 function irimoya(x,y,z,w,d,r,detail=1){
  const ridge=w*.5-min(w*.32,d*.34);
  const curve=(s,t)=>y+r*pow(1-t,1.46)+(.025*w+.08)*pow(t,3)*pow(abs(s),4);
  for(const sign of [-1,1]){
   const front=(u,t)=>[x+(2*u-1)*(ridge+(w*.5-ridge)*t),curve(2*u-1,t),z+sign*t*d*.5];
   const wing=(u,t)=>[x+sign*(ridge+(w*.5-ridge)*t),curve(2*u-1,t),z+(2*u-1)*t*d*.5];
   for(const [fn,len] of [[front,w],[wing,d]]){
    surface(roof,22,8,fn);
    const trimY=(u,t,oy)=>{const f=fn(u,t);f[1]+=oy;return f};
    for(let i=0;i<16;i++){
     const a=i/16,b=(i+1)/16;
     line(cap,fn(a,1),fn(b,1),.24,.28);
     line(gold,trimY(a,1,-.205),trimY(b,1,-.205),.088,.10);
     line(wood,trimY(a,1,-.34),trimY(b,1,-.34),.20,.29);
     quad(wood2,trimY(a,1,-.44),trimY(b,1,-.44),trimY(b,.64,-.95),trimY(a,.64,-.95));
    }
    const n=ceil(len*detail);for(let i=0;i<=n;i++){
     const u=i/n;
     // Parallel tile runs, broken colour at the eaves to keep the rim from looking printed.
     for(let j=0;j<4;j++){
      const t=.07+j*.2325,s=t+.2325,du=.036/len;
      quad(i%4?cap:rim,trimY(u-du,t,.045),trimY(u+du,t,.045),trimY(u+du,s,.045),trimY(u-du,s,.045));
     }
     if(i%2===0)line(0x88412f,trimY(u,.8,-.7),trimY(u,1,-.42),.102,.113);
    }
   }
   for(const u of [0,1]){
    for(let n=0;n<10;n++)line(rim,front(u,n/10),front(u,(n+1)/10),.29,.33);
    const p=front(u,1);line(trim,p,[p[0]+(u?1:-1)*.4,p[1]+.65,p[2]+sign*.32],.139);bead(gold,...p,.32,.32,.37);
   }
  }
  box(cap,x,y+r+.06,z,ridge*2+.6,.38,.44);box(rim,x,y+r+.26,z,ridge*2+.85,.088,.43);
  for(const s of [-1,1])line(gold,[x+s*ridge,y+r,z],[x+s*(ridge+.36),y+r+.89,z],.17);
 }
 // Curved gable, including the roof's deep soﬃt, cantilevered tip caps and repeating ribs.
 function gable(x,y,z,w,d,r){
  const h=(u,t)=>y+r*Math.exp(-pow(abs(2*u-1)*2.25,2.15))+.32*pow(abs(2*u-1),8)-.22*t;
  const p=(u,t,dy=0)=>[x+(u-.5)*w,h(u,t)+dy,z+d*t];
  surface(roof,42,3,(u,t)=>p(u,t,.09));surface(0x8d4f36,42,3,(u,t)=>p(u,t,-.39));
  for(let i=0;i<40;i++){
   const a=i/40,b=(i+1)/40;line(i%3===0?rim:cap,p(a,0,.13),p(a,1,.13),.12);
   line(cap,p(a,1,.1),p(b,1,.1),.22,.32);line(wood,p(a,1,-.18),p(b,1,-.18),.39,.36);
   line(trim,p(a,1,-.39),p(b,1,-.39),.08,.4);if(i%2===0)line(gold,p(a,0,-.42),p(a,1,-.42),.075,.09);
  }
  for(let s=0;s<=1;s++)line(gold,p(s,1),[x+(s-.5)*(w+1.12),y+.52,z+d+.49],.16);
  post(gold,x,h(.5,1)+.23,z+d,.17,.61);bead(trim,x,h(.5,1)+.76,z+d,.17,.32,.17);
 }
 // Raised false bays and their support brackets break the lower masonry wall.
 function bay(x,z,y,w,side=false,dir=1){
  const a=axis(x,z,side,dir);a.b(wood,0,y,0,w,2.55,1.65);
  shoji(axis(...(side?[x+dir*.88,z]:[x,z+dir*.88]),side,dir),y,w-.2,2.06,ceil(w/1.72));
  a.b(roof,0,y+1.51,0,w+.98,.35,2.46);a.b(gold,0,y+1.28,0,w+.86,.083,2.51);brackets(a,y-1.28,w-.3,ceil(w/2.5),1);
 }
 // Platform over the cold gorge. Switchback mechanical gallery is on the east side only.
 part='gorge / water';
 const X=4;
 box(0x244553,0,-25.86,5,200,.44,220);
 for(let k=0;k<220;k++){
  const z=-26+random()*76,x=(random()<.5?-1:1)*(13+random()*28);
  box(pick([0x3e6574,0x68828b,0x2b5862,0x938273]),x,-25.601+random()*.005,z,.5+random()*4.4,.018,.04+random()*.23);
 }
 part='plinth / piers';
 box(brick,0,-16.12,0,41.5,18.96,30.5);
 box(brick,-14.95,-3.36,0,11.6,6.52,30.5);
 for(const s of [-1,1])box(brick,5.8,-3.36,12.65*s,29.9,6.52,5.2);
 box(brick,15.6,-3.36,-5.185,10.3,6.52,9.73);
 box(brick,15.6,-3.36,6.115,10.3,6.52,7.87);
 box(brick,15.6,-1.66,.9,10.3,3.12,2.60);
 
 for(let side=0;side<2;side++)for(const s of [-1,1]){
  const a=side?axis(s*20.8,0,true,s):axis(0,s*15.2,false,s),w=side?30.2:41,
   n=side?7:9;
  for(let i=0;i<=n;i++){
   const u=w*(i/n-.5);if(side&&s>0&&u>2&&u<2.3){
    a.b(stone,u,-1.59,1.08,1.65,3.18,2.35);a.b(stone,u,-15.90,1.08,1.65,18.6,2.35);
   }else a.b(stone,u,-12.6,1.08,1.65,25.2,2.35);
   if(!(side&&s>0&&u>2&&u<2.3))a.b(edge,u,-5.2,1.23,2.08,.81,2.68);
   a.b(0x474754,u,-21.2,1.67,2.08,9.1,3.66);
   if(i<n){
    const m=u+w/(n*2);
    for(const y of [-4.2,-10.1,-16.33]){
     const saved=part;
     if(side&&s>0&&abs(m)<.1&&y===-4.2)part='removed-cassette';
     a.b(black,m,y,0,3,3.58,.5);
     if(random()>.22)shoji(axis(side?s*21.1:m,side?m:s*15.53,!!side,s),y,2.53,1.87,2,1,true);
     for(const k of [-1,1])a.l(stone,[m+k*1.7,y+.32,.65],[m+k*.6,y+2.05,.65],.72,.84);part=saved;
    }
   }
  }
  for(const y of [-.92,-6.3,-12.56,-19.12]){
    if(side&&s>0&&y===-6.3){a.b(0x35323e,-8.28,y,.75,15.94,.43,2.22);a.b(0x35323e,9.22,y,.75,14.06,.43,2.22)}
    else a.b(0x35323e,0,y,.75,w+2.3,.43,2.22)
  }
  brackets(a,-1.08,w,10,3.7);
 }
 box(stone,0,-.52,0,48,.94,37.4);box(edge,0,-.17,0,48.5,.32,38);
 // central passage and veranda: openings are genuine negative space
 part='main / lower';
 // Hollow serviceable shell. Front and back face positions are unchanged.
 function jacket(c,x,y,z,w,h,d){
  for(const side of [-1,1]){
   box(c,x,y,z+side*(d-.39)/2,w,h,.39);
   box(c,x+side*(w-.4)/2,y,z,.4,h,d-.78)
  }
 }
 for(const side of [-1,1]){
  const x=side<0?-13:17.2;
  box(mud,x,5.77,side*0+15.24,side<0?17:9,11.62,.92);
  box(mud,x,5.77,-15.24,side<0?17:9,11.62,.92);
  box(mud,side<0?-18.1:20.1,5.77,0,side<0?6.8:3.2,11.62,29.56);
 }
 box(wood2,4.1,5.8,-15.24,17.4,11.6,.92);
 for(const s of [-1,1]){
  const x=X+s*6.39;
  box(mid,x,3.35,15.12,6.85,6.7,1.23);
  bay(x+s*1.73,16.38,4.22,5.83);
  box(wood,x,7.9,15.05,8.9,.37,1.7);
 }
 jacket(mud,0,9.18,0,43.48,5.06,31.42);
 for(let k=-10;k<=10;k++){
  const x=k*2;box(wood,x,9.18,15.78,.69,1.03,.2);
  box(k%4===0?rose:dim,x,9.22,15.93,.36,.72,.15);
 }
 for(const s of [-1,1]){
  for(let i=-1;i<=1;i++)bay(s*22.1,i*9.89,6.41,5.69,true,s);
  for(let j=0;j<8;j++)box(wood2,s*21.77,5.46,-14+j*4,.33,10.98,.27);
 }
 for(let i=0;i<4;i++){
  const x=25.68+i*.83,z=-9.3-i*.93;
  post(i%2?0x91503a:0x553f48,x,5.08,z,.36,21.1-i*1.73);
  for(const y of [-2,3,9])post(edge,x,y,z,.43,.27);
  line(wood2,[x,-5.3,z],[21.38,-6.41,z],.35,.35,true);
 }
 // Composite roof stages and a stepped lantern house
 part='main / glass';
 function tier(x,z,w,d,y,h,veranda){
  if(y===11.85){
    jacket(red,x,y+h/2,z,w,h,d);jacket(wood,x,y-.19,z,w+1.36,.36,d+1.32);
    box(red,x,y+h-.081,z,w,.162,d)
  }else{box(red,x,y+h/2,z,w,h,d);box(wood,x,y-.19,z,w+1.36,.36,d+1.32);}
  for(let s of [-1,1]){
   for(let side=0;side<2;side++){
    const len=side?d:w, face=side?axis(x+s*w/2,z,true,s):axis(x,z+s*d/2,false,s);
    shoji(face,y+h*.49,len-.34,h*.658,round(len/2.41),side||s<0);
    face.b(wood,0,y+h*.89,.12,len+.26,.19,.33);
    if(veranda){
     face.b(wood2,0,y+.05,.76,len+3.37,.29,1.95);
     const r=side?axis(x+s*(w/2+1.61),z,true,s):axis(x,z+s*(d/2+1.61),false,s);
     rail(r,y+.19,len+3.24,1.05,.45);
     const n=round(len/2.8);
     for(let j=0;j<=n;j++){
      const u=(j/n-.5)*(len+3.1);r.b(red,u,y+h*.52,0,.165,h*1.03,.165);r.b(gold,u,y+h*.86,0,.31,.21,.29);
     }
    }
    brackets(face,y-.28,len-.52,ceil(len/3.4),1.49);
   }
  }
 }
 tier(-.7,-.46,48.41,34.92,11.85,4.33,false);
 irimoya(-.7,16.19,-.46,51.8,38.25,2.19,1.13);
 tier(-1.96,-1.27,44.93,32.13,17.69,5.45,true);
 irimoya(-1.96,23.13,-1.27,55.31,40.36,7.47,1.33);
 tier(-5.11,-2.93,26.11,17.37,28.71,3.85,true);
 irimoya(-5.11,32.58,-2.93,31.38,22.54,6.28,1.2);
 tier(6.15,-5.42,9.41,9.1,27.43,3.05,false);
 irimoya(6.15,30.5,-5.42,11.91,11.81,3.37,.84);
 // western corner drum and eastern steam chimney have distinct rooflines, not duplicated blocks
 part='belvedere';
 const dx=-19.92,dz=-8.14;
 post(wood,dx,26.35,dz,3.24,11.52);post(cap,dx,32.16,dz,3.74,.53);post(warm,dx,34.11,dz,2.94,3.48);
 for(let i=0;i<14;i++){
  const a=i*tau/14;post(wood2,dx+2.94*cos(a),34.57,dz+2.94*sin(a),.16,4.35);
 }
 for(const y of [33.26,34.94,35.81])post(wood2,dx,y,dz,3.07,.17);
 surface(cap,24,6,(a,t)=>[dx+3.84*(1-t)*cos(tau*a),35.99+5.25*t*t,dz+3.84*(1-t)*sin(tau*a)]);
 post(trim,dx,41.7,dz,.083,2.7);bead(gold,dx,42.89,dz,.28);
 const stack=(x,z,r,h)=>{
  post(0x714046,x,h*.5,z,r,h);for(let i=1;i<=5;i++)post(i===5?edge:wood,x,i*h/5,z,r+.13,i===5?.72:.22);
  post(black,x,h+.39,z,r*.92,.08);
 };
 stack(21.84,-13.05,1.67,37.14);stack(24.66,-17.35,1.17,29.5);

 // Main foyer. Symmetric two-story ritual drums and a warm rising stair; the return corridors remain unmodeled.
 part='main / lobby';
 box(0x612f38,4,.004,3.1,16.76,.022,24.8);box(0x74312f,X,.022,6,3.61,.014,19.7);
 for(let j=0;j<=6;j++)for(const s of [-1,1]){
  const x=X+s*3.9,z=14.05-j*3.52;post(red,x,3.27,z,.34,6.53);
  post(gold,x,.38,z,.408,.39);post(gold,x,5.36,z,.45,.31);box(trim,x,5.82,z,1.11,.29,1.02);
  line(gold,[x,5.01,z],[x-s*1.03,6.02,z],.19);
  box(0xda9451,X+s*1.93,.036,z,.074,.018,3.53);
  if(j<6){lamp(x-s*.61,4.71,z,.245,.74);shoji(axis(X+s*8.08,z-1.57,true,-s),3.05,3.04,4.8,2)}
 }
 for(let j=0;j<=6;j++){
  const z=14.05-j*3.52;box(wood,X,6.09,z,16.37,.49,.53);
  if(j%2===0){post(gold,X,5.43,z,.038,1.03);lamp(X,4.49,z,.63,1.08);}
 }
 for(let i=0;i<15;i++){
  const z=.7-i*.52;box(0x803535,X,.1*i,z,6.07,.17,.61);box(gold,X,.1*i+.08,z+.28,6.1,.035,.076);
 }
 shoji(axis(X,-9.44,false),3.78,14.95,4.5,7);
 for(let s of [-1,1]){line(red,[X+s*3,.88,1],[X+s*3,2.32,-6.77],.13);for(let j=0;j<9;j++)post(lacquer,X+s*3,.43+j*.18,1-.968*j,.065,.89);}
 // Elevated reception gallery and flower-shaped moon screen, set back from the bridge's ridge.
 part='main / gallery';
 box(wood,X,9.19,17.94,11.2,6.02,5.8);box(0xbd7445,X,12.63,18.68,10.92,4.25,5.37);
 box(wood,X,10.58,19.71,13.25,.43,8.17);
 for(const s of [-1,1]){
  line(wood2,[X+s*5.22,7.71,15.51],[X+s*5.22,10.47,23.29],.39);
  shoji(axis(X+s*5.49,18.78,true,s),12.88,4.44,2.71,3);
  rail(axis(X+s*6.43,19.75,true,s),10.79,7.99,1.04,.54);
 }
 for(let i=0;i<3;i++)ball(i===1?hot:amber,X+(i-1)*1.48,12.78,21.46,1.52,i===1?1.65:1.31,.13);
 for(let i=0;i<9;i++){const t=i-4;box(red,X+t*.59,12.76,21.61,.08,abs(t)>3?1.85:2.37,.09);}
 for(const y of [12.1,12.78,13.46])box(red,X,y,21.64,5.3,.07,.1);
 for(const s of [-1,1]){post(wood,X+s*5.32,12.66,21.54,.16,4.8);lamp(X+s*4.35,13.31,21.96,.31,.88)}
 rail(axis(X,23.64,false),10.78,12.88,1,.53);
 irimoya(X,15.15,18.56,13.8,9.51,2.87,1.59);
 gable(X,15.55,19.61,8.22,4.28,2.05);
 for(let i=-7;i<=7;i++){const h=1.91*Math.exp(-Math.pow(i/4.7,2));box(i%2?amber:wood2,X+i*.387,15.44+h*.5,23.41,.38,h,.13);}
 // Deep entry canopy, pendant lamps and wave curtains. Sightline is open at 1.56 m.
 part='main / gate';
 box(wood,X,-.44,22.42,13.12,.86,8.96);box(gold,X,-.23,26.97,13.15,.14,.12);
 for(let i=0;i<26;i++)box(pick([0x9e5435,0x965337,0xaa6846]),X,.013,16.06+.423*i,12.84,.026,.416);
 for(let s of [-1,1]){
  // The east service gate opens onto the solid timber ledge. Hold the
  // bridge-side endpoint fixed and set back only its inboard return.
  // The west railing and all posts / stair guards remain in place.
  rail(axis(X+s*6.25,s>0?23.25:22.5,true,s),.025,s>0?7.25:8.75,1.1,.45);
  rail(axis(X+s*4.89,26.68,false),.025,2.91,1.1,.46);
  for(let z of [16.68,20.94,25.63]){
   let x=X+s*4.91;
   post(0x462939,x,3.11,z,.36,6.22);post(black,x,.34,z,.54,.66);post(gold,x,.62,z,.5,.21);
   post(gold,x,5.4,z,.45,.18);post(wood,x,5.63,z,.48,.26);box(0x8b5033,x,5.96,z,1.42,.31,1.1);
   for(let k of [-1,1])line(0xa86137,[x,5.21,z],[x+1.05*k,6.09,z],.15);
   lamp(x-s*.74,4.35,z,.42,1.12);
  }
  line(wood,[X+s*4.88,-.41,26.1],[X+s*4.88,-7.37,16.3],.69);
  line(gold,[X+s*4.58,-.62,26.1],[X+s*4.58,-7.49,16.3],.18);
  // The side drape forms a hanging scallop while leaving a four-metre walking opening.
  surface(0x602850,11,7,(a,t)=>[X+s*(1.76+a*3.04),5.79-t*(2.22-.63*a+.41*sin(PI*a)),20.82+.16*sin(PI*6*a)+.28*t*sin(PI*a)]);
  for(let i=0;i<13;i++){
   const q=a=>[X+s*(1.76+a*3.04),3.57+.63*a-.41*sin(PI*a),20.82+.16*sin(PI*6*a)+.28*sin(PI*a)];
   line(trim,q(i/13),q((i+1)/13),.035);
  }
  box(wood,X+s*4.86,6.07,20.69,.52,.62,11.53);
 }
 gable(X,6.75,15.49,14.62,11.93,3.57);
 for(let j=0;j<5;j++){
  const z=16.46+j*2.39;
  box(wood,X,6.21,z,10.72,.39,.43);box(trim,X,6.026,z+.14,10.39,.072,.22);
  for(let s of [-1,1])line(0x8d5036,[X+s*4.87,6.47,z],[X,9.39,z],.22);
 }
 // Inlaid crest pattern is a local five-petal camellia, not a reproduction of a film sign.
 for(let k=0;k<5;k++){
  const a=tau*k/5;bead(trim,X+.4*sin(a),8.69+.4*cos(a),27.42,.29,.34,.16);
 }
 ball(gold,X,8.69,27.47,.28);
 // A gently parabolic bridge with separate rails, deck seams and pegged metal fittings.
 part='bridge / lacquer';
 function deck(z){const t=min(1,max(0,(z-26.86)/39.14));return .02+1.83*4*t*(1-t)}
 const br=3.51;
 for(let i=0;i<90;i++){
  const z=26.86+(i+.5)*39.14/90,y=deck(z);
  const c=(z<31?pick([0xbd6f3d,0xa65936,0xaf6540]):pick([0x87533d,0x744638,0x754133,0x784637]));
  const slope=-(deck(z+.17)-deck(z-.17))/.34;Q.setFromAxisAngle(v(1,0,0),Math.atan(slope));
  box(c,X,y-.09,z,br*2+.2,.19,.435,Q);
 }
 for(let s of [-1,1]){
  const x=X+s*br;
  for(let i=0;i<=24;i++){
   const z=26.86+i*39.14/24,y=deck(z),prev=z-39.14/24;
   const opening=westPier&&s<0&&(i===11||i===12);
   if(i%4===0){
    post(red,x,y+.72,z,.187,1.48);post(wood,x,y+1.43,z,.23,.19);
    post(gold,x,y+1.58,z,.21,.14);ball(0x946039,x,y+1.78,z,.24,.22,.24);
    post(trim,x,y+1.99,z,.049,.24);
   }else if(!opening)box(lacquer,x,y+.55,z,.161,1.11,.16);
   if(i===0)continue;
   for(const [h,c,w,d] of [[1.14,lacquer,.19,.23],[1.25,hi,.16,.039],[.59,red,.125,.12],[.14,lacquer,.132,.17],[-.18,wood,.31,.29],[-.51,red,.38,.44]]){
    if(opening&&h>0)continue;
    line(c,[x,deck(prev)+h,prev],[x,y+h,z],w,d);
   }
   if(!opening)for(let k=1;k<=2;k++){const u=prev+(z-prev)*k/3;box(red,x,deck(u)+.563,u,.057,1.07,.085);}
   if(i%3===0){
    box(wood,X,y-.74,z,7.94,.31,.39);
    for(const t of [-1,1])line(wood2,[X+t*2.6,y-.37,z],[X+t*3.81,y-.67,z],.23);
   }
  }
  for(let k=0;k<22;k++){
   const z=26.86+k*39.14/22, zn=z+39.14/22;
   const arch=z=>-11.6+11.9*Math.pow(max(0,Math.sin(PI*(z-26.86)/39.14)),.75);
   line(wood,[X+s*2.61,arch(z),z],[X+s*2.61,arch(zn),zn],.59,.72);
   if(k%2===0)box(wood2,X+s*2.61,(arch(z)+deck(z)-.53)/2,z,.41,abs(arch(z)-deck(z)+.53)+.1,.41);
  }
 }
 part='forecourt / trees';
 box(stone,X,-12.1,82,68,24.1,32.08);box(edge,X,-.16,78.2,18,.31,24.5);
 // The lane to the service entrance actually starts behind the canopy, not in front of a dead end.
 // Carry the service paving all the way to its rail, including the
 // short return into the canopy. The timber bell landing begins at 23.8.
 for(let k=0;k<11;k++){
  const end=k===10?18.39:18.89;
  box(k%2?stone:edge,10.03+k*1.56,-.046,(16.03+end)/2,1.55,.12,end-16.03)
 }
 rail(axis(17.38,18.89,false),0,13.52,1.13,.65);
 rail(axis(10.43,18.89,false),0,.38,1.13,.45);
 rail(axis(10.25,19.26,true,1),.025,.74,1.1,.45);
 // Narrow valley walls and groups of sculpted cloud pines, with exposed roots
 function pine(x,y,z,r){
  const tilt=(random()-.5)*r*.42;
  let stem=[x,y,z];
  for(let i=0;i<4;i++){
   const tip=[x+tilt*(i+1)*.24,y+r*(i+1)*.21,z+sin(i)*.13*r];
   line(0x312632,stem,tip,r*(.058-i*.011),r*(.058-i*.011),true);
   for(let s of [-1,1]){
    const u=r*(.85-.16*i)*(.32+random()*.17),b=[tip[0]+s*u,tip[1]+.07*r,tip[2]+(random()-.5)*.29*r];
    line(wood,stem,b,r*.018);
    bead(pick([0x153f3e,0x214744,0x284f47]),...b,r*.28,r*.111,r*.26);
    bead(pick([0x446344,0x394e42,0x3a5f49]),b[0]-.023*r,b[1]+.053*r,b[2],.22*r,.106*r,.241*r);
   }
   stem=tip;
  }
  bead(0x356348,stem[0],stem[1]+r*.13,stem[2],r*.22,r*.155,r*.22);
 }
 for(let s of [-1,1]){
  for(let j=0;j<15;j++){
   const z=-52+7.2*j,x=s*(35+random()*9),h=2+random()*14;
   bead(pick([0x36374b,0x343344,0x383847]),x,-16,z,9.52,20+h,10.83);
   // Each stand has a continuous substrate. Neither the canopy nor the roots float at aerial angles.
   const k=x+s*8;
   for(let i=-1;i<=1;i++){
    const centre=k+s*i*6.66;
    bead(0x2c3344,centre,-14.5,z,10.86,23.41+h,12.88);
   }
   pine(x,-3+h*.75,z,7+random()*11.1);
   if(j%2===0)pine(k,.16+h,z+4,7+random()*12.4);
  }
  for(let j=0;j<11;j++)bead(0x353b52,s*(3.51+j*7.3),-19,-46-random()*26,24,28+random()*23,21);
  pine(X+s*11,-.05,69.4,12.23);pine(X+s*14,-.05,68.5,7.79);
 }
 pine(-18.8,0,17.47,7.1);pine(22.38,0,12.09,5.74);
 for(const k of components.keys())if(k.startsWith('removed-cassette'))components.delete(k);
 for(const b of components.values())if(b.key.startsWith('forecourt / trees'))for(let j=0;j<b.pos.length;j+=3){
   const x=b.pos[j],y=b.pos[j+1],z=b.pos[j+2];
   if(x>25.61&&z<30.1&&z>-45&&y<2){
     b.pos[j]+=min(1,(2-y)/8)*min(1,(30.1-z)/7)*min(1,(z+45)/7)*10.74
   }
 }
 // Add hand-carved frame relief, hardware, staggered masonry and subdivided walking surfaces.
 part='detail / floor';
 for(let j=0;j<30;j++){
  const z=1.03+.49*j;box(j%2?0x6e3c38:0x683738,X,.019,z,16.3,.018,.484);
  for(let i=-4;i<=4;i++){
   const r=abs(i),light=max(0,1-abs(j%14-7)/7);
   const shade=new T.Color(r===4?0x5c2533:0x8d3131).lerp(new T.Color(r===4?0x963e31:0xb54b31),light*(1-r/8)).getHex();
   box(shade,X+i*.395,.036,z,.4,.01,.494);
  }
  for(let s of [-1,1]){
   box(0xdf9a52,X+s*1.71,.048,z,.051,.009,.492);
   if(j%2===0)bead(0xe4a858,X+s*1.54,.047,z,.092,.004,.156);
  }
 }
 for(let j=0;j<5;j++){
  const z=2.18+j*3.03;
  for(let i=0;i<8;i++){
   const a=tau*i/8;bead(0xbb653b,X+.42*sin(a),.045,z+.42*cos(a),.135,.006,.13);
   line(gold,[X+.51*sin(a),.049,z+.51*cos(a)],[X+.51*sin(a+PI/4),.049,z+.51*cos(a+PI/4)],.025);
  }
  post(0xda9044,X,.044,z,.124,.007);
 }
 // Twin brass lantern stands at the inner threshold, grooved timber and door-edge bosses
 part='detail / portal';
 for(const s of [-1,1]){
  const x=X+s*2.92;
  box(wood,x,3.02,15.83,.31,6.04,.37);
  box(trim,x+s*.22,2.99,15.82,.083,5.93,.16);
  for(let j=0;j<8;j++){bead(gold,x,.43+j*.72,16.05,.056,.055,.048);box(wood,x+s*1.83,.31+j*.71,15.77,3.21,.053,.14);}
  box(wood,X+s*4.68,.46,15.84,3.19,.86,.2);
  let px=X+s*3.65,z=17.06;
  box(black,px,.23,z,.79,.41,.79);box(gold,px,.47,z,.74,.07,.74);post(wood,px,.98,z,.17,1.04);
  post(gold,px,1.48,z,.37,.09);box(0xffb552,px,1.89,z,.54,.83,.54);box(wood,px,2.31,z,.78,.11,.78);
  for(let k of [-1,1])for(let t of [-1,1])box(wood,px+.27*t,1.89,z+.27*k,.046,.85,.046);
  bead(trim,px,2.51,z,.13,.22,.13);
  for(let i=0;i<21;i++){
   const u=1.76+i*.145;
   box(i%4===0?gold:wood2,X+s*u,5.99,21.02,.061,.5,.31);
  }
  // not scene lettering; a handmade ellipse crest sewn into the curtains
  const cx=X+s*2.91;
  for(let i=0;i<20;i++){
   const f=k=>[cx+.45*cos(k*PI/10),4.77+.45*sin(k*PI/10),21.31];
   line(0xcca060,f(i),f(i+1),.035,.035);
  }
  for(let k=0;k<5;k++)bead(0xc99263,cx+.22*cos(k*tau/5),4.77+.22*sin(k*tau/5),21.31,.084,.122,.027);
 }
 // Tall lacquer columns on ebonised feet and an inlaid coffered ceiling
 part='detail / ceiling';
 for(let j=0;j<=6;j++)for(let s of [-1,1]){
  const x=X+s*3.9,z=14.05-j*3.52;
  post(black,x,.156,z,.53,.26);post(0x943a2e,x,.71,z,.383,.19);
  for(let i=0;i<3;i++)post(gold,x,.88+i*.081,z,.359,.034);
  post(wood,x,5.65,z,.46,.18);
  box(black,x,5.73,z,1.16,.11,1.14);
  box(0xd48c47,x,5.36,z+.42,.34,.53,.081);bead(mud,x,5.37,z+.48,.105,.147,.049);
 }
 for(let j=0;j<6;j++)for(let i=-2;i<=2;i++){
  const x=X+3.08*i,z=12.29-j*3.52;
  box(0x343143,x,6.28,z,3.06,.18,3.21);box(wood2,x,6.18,z,2.75,.101,2.95);
  for(let s of [-1,1]){
   box(0xc98047,x+s*1.25,6.095,z,.052,.05,2.62);
   box(0xc98047,x,6.095,z+s*1.29,2.54,.05,.061);
   box(wood,x+s*1.5,6.04,z,.12,.21,3.39);
  }
  post(0xa7462e,x,6.051,z,.84,.16);post(gold,x,5.954,z,.39,.057);
 }
 // Back wall with a round skylight in an original landscape relief
 part='detail / screen';
 box(wood,X,3.85,-8.84,7.8,4.74,.24);box(0x455058,X,3.82,-8.67,7.39,4.4,.11);
 for(let k=0;k<=20;k++){
  let x=X+(k-10)*.35;const h=1.21+.34*cos(k*.53)+.38*cos(k*.71);
  box(0x223543,x,1.69+h*.5,-8.42,.37,h,.11);
 }
 ball(0xffd578,X+.68,4.34,-8.54,1.52,1.52,.17);
 for(let i=0;i<28;i++){
  const rim=k=>[X+.68+1.52*cos(k*tau/28),4.34+1.52*sin(k*tau/28),-8.31];
  line(trim,rim(i),rim(i+1),.075);
 }
 const branch=[[X-3.51,2.06,-8.17],[X-2.38,2.93,-8.17],[X-2.57,3.61,-8.17],[X-1.72,4.37,-8.17],[X-.36,4.61,-8.17],[X+.32,5.33,-8.17]];
 for(let i=1;i<branch.length;i++){
  line(black,branch[i-1],branch[i],.27-i*.039);
  const [x,y,z]=branch[i];
  for(let j=0;j<3;j++){
   const u=x+.43*(j-1),v=y+.39*random();
   line(black,branch[i],[u,v,z],.039);
   bead(j===0?0x88412d:0xdd8c43,u,v,z+.04,.38,.162,.09);
  }
 }
 // Additional side-wall brackets, hanging lanterns, golden joints and pressure-service pipework
 part='detail / valley';
 for(const s of [-1,1]){
  for(let j=0;j<9;j++){
   const x=-20.1+j*5.02;
   if(abs(x-X)<6)continue;
   box(wood2,x,5.46,15.77,.24,10.93,.39);box(wood,x,.67,15.87,.44,1.32,.45);
   box(gold,x,1.3,15.85,.48,.14,.46);
   line(0x85513b,[x,9.54,16.06],[x,10.89,17.47],.28);
  }
  for(let j=0;j<10;j++)lamp(s*25.63,13.69,-15.21+j*3.23,.18,.59);
  for(let j=0;j<7;j++){
   const z=13.06-j*4.35;
   if(!(s===1&&j===3))box(0x693548,s*21.84,-11.98,z,.2,23.91,.41);box(0x2f3643,s*22.69,-21.51,z,.4,8.18,.78);
  }
 }
 // Arch feet return into paired abutments; a full-depth bridge must not spring from air.
 part='detail / abutment';
 for(const s of [-1,1]){
  const x=X+s*2.61;
  box(brick,x,-14.39,21.49,1.77,5.78,10.77);
  box(stone,x,-8.19,26.42,2.06,8.28,1.89);
  for(let j=0;j<4;j++){
   const p=17.22+j*2.61;
   box(edge,x,-10.91-1.21*j,p,2.21,2.29,3.41);
  }
  line(stone,[x,-18.74,16.4],[x,-11.98,26.55],1.31,1.47);
  box(stone,x,-10.88,65.69,1.61,5.33,2.48);
 }
 // Relief panels between the guest and service wings
 for(const u of [-14.95,14.99]){
  // Set the service-side sill back into the wall. Its low supports used
  // to extend into the newly walkable inner half of the passage.
  const a=axis(u,u>0?15.68:16.22,false);
  shoji(a,3.64,5.93,2.41,3,1);
  a.b(wood,0,2,0,6.22,.29,1.21);a.b(roof,0,5.26,0,6.9,.27,1.64);
  a.b(red,0,5.09,.43,6.66,.113,.86);
  brackets(a,1.94,5.63,3,.74);
 }
 for(let k=-1;k<=1;k++){
  const x=-11.7+k*3.69;
  box(wood,x,7.03,15.85,.31,3.58,.46);
  post(gold,x,6.87,16.23,.091,1.14);lamp(x,6.14,16.35,.24,.62);
 }
 // Internal portal shadow and structural crossbrace, visible when looking up from the doorway.
 for(let j=0;j<15;j++){
  const x=(j-7)*.583,h=2.61*(1-abs((j-7)/7))+.19;
  box(j%2?0xb66e38:0xc6843e,X+x,6.39+h*.5,25.43,.565,h,.18);
 }
 for(const s of [-1,1])line(0x9d6036,[X+s*4.02,6.37,25.76],[X,9.09,25.76],.195);
 // Sparse stars are four-sided rosettes. Keep contrasting rails readable against the tree line.
 // The upper sky is real geometry, not a reference photo or a plate. Kept outside the viewing path.
 part='sky / indigo';
 const colors=[0x544c6d,0xb47266,0x846177,0x514366,0x373155,0x242542,0x212240,0x181b32];
 const radius=135;
 for(let j=0;j<115;j++){
  const f=min(colors.length-1.001,j/12),idx=~~f;
  const c=new T.Color(colors[idx]).lerp(new T.Color(colors[idx+1]),f-idx).getHex();
  const y0=-27+j*1.44;surface(c,24,1,(u,t)=>[radius*sin(tau*u),y0+t*1.44,radius*cos(tau*u)]);
 }
 surface(0x11152a,24,6,(u,t)=>[radius*sin(tau*u)*(1-t),138.6+25*t,radius*cos(tau*u)*(1-t)]);
 for(let i=0;i<125;i++){
  const a=random()*tau,r=111;const sx=r*sin(a),sz=r*cos(a),sy=48+random()*68,d=.042+random()*.119;
  quad(0xffe099,[sx-d*cos(a),sy,sz+d*sin(a)],[sx,sy+d,sz],[sx+d*cos(a),sy,sz-d*sin(a)],[sx,sy-d,sz]);
 }
 // Horizon highlights and thin ribbons of hot spring mist
 for(let i=0;i<36;i++){
  let x=(random()-.5)*131,y=6+random()*33,z=-65-random()*17;
  bead(y>25?0x5b4d68:0x875d70,x,y,z,6+random()*17,.43+random()*1.57,5);
 }
 // Independent scenery. Coordinates below the side door are measured from the stoke floor.
 const drop=6.48, Y=height=>height-drop, B=(c,x,y,z,...args)=>box(c,x,Y(y),z,...args),
  P=(c,x,y,z,...args)=>post(c,x,Y(y),z,...args), S=(c,x,y,z,...args)=>bead(c,x,Y(y),z,...args),
  J=(c,x,y,z,...args)=>ball(c,x,Y(y),z,...args), low=([x,y,z])=>[x,Y(y),z],
  L=(c,a,b,...args)=>line(c,low(a),low(b),...args), qA=(a,b,c)=>new T.Quaternion().setFromEuler(new T.Euler(a,b,c)),
  plate=0x423339,steel=0x4b5050,iron=0x24232a,verd=0x517671,brass=0xb88752,bronze=0x925036,
  russet=0x894232,sable=0x241b23,bone=0xffedc3,night=0x192131,light=0xffdc8a,flame=0xffb954;
 function hose(c,pts,r,fillet=.29){
  let a=pts[0];
  for(let j=1;j<pts.length;j++){
   const b=pts[j],n=pts[j+1];
   if(!n){L(c,a,b,r,r,true);continue}
   const v1=v(...a).sub(v(...b)),v2=v(...n).sub(v(...b)),dr=min(fillet,v1.length()*.49,v2.length()*.45);
   const m=v(...b).addScaledVector(v1.normalize(),dr),k=v(...b).addScaledVector(v2.normalize(),dr);
   L(c,a,m.toArray(),r,r,true);const curve=new T.QuadraticBezierCurve3(m,v(...b),k);
   for(let step=0;step<7;step++){
    const u=curve.getPoint(step/7),w=curve.getPoint((step+1)/7);
    L(c,u.toArray(),w.toArray(),r,r,true);if(step%2===0)J(c,...u.toArray(),r*.997)
   }
   a=k.toArray()
  }
 }
 const fwd=[1,0,0],toward=[0,0,1];
 function flange(x,y,z,r,d,axis=0,c=steel,bolts=8){
   const vector=(delta,u=0,w=0)=>axis===0?[x+delta,y+u,z+w]:axis===1?[x+w,y+delta,z+u]:[x+w,y+u,z+delta];
   L(c,vector(-d*.5),vector(d*.5),r,r,true);
   if(bolts>0){for(let i=0;i<bolts;i++){
    const a=tau*i/bolts;S(brass,...vector(.52*d,.82*r*cos(a),.82*r*sin(a)),min(.035,.15*r))
   }}
 }
 function rim3(x,y,z,r,t,c,axis=0,n=26,start=0,end=tau){
   const pt=a=>axis===0?[x,y+r*sin(a),z+r*cos(a)]:axis===2?[x+r*cos(a),y+r*sin(a),z]:[x+r*cos(a),y,z+r*sin(a)];
   for(let i=0;i<n;i++)L(c,pt(start+(end-start)*i/n),pt(start+(end-start)*(i+1)/n),t,t,true);
 }
 function wheel(x,y,z,r,axis=0,c=0xb73a23){
   flange(x,y,z,r*.23,.13,axis,brass,0);
   for(let i=0;i<6;i++){
     const a=tau*i/6;
     L(c,[x,y,z],[axis===2?x+r*cos(a):x,y+r*sin(a),axis===0?z+r*cos(a):z],.029,.029,true)
   }
   rim3(x,y,z,r,.036,c,axis,30)
 }
 function bulb(x,top,z,length,r=.215){
  const y=top-length;P(iron,x,top-length/2,z,.014,length);
  P(verd,x,y+.065,z,.072,.17);J(verd,x,y-.035,z,r,.12,r);P(iron,x,y-.081,z,r*1.12,.049);
  P(light,x,y-.116,z,r*1.04,.026);J(bone,x,y-.172,z,.093,.112,.093);
  if(r>.28){for(let i=0;i<6;i++)P(iron,x+.14*cos(i*PI/3),y-.226,z+.14*sin(i*PI/3),.012,.275);
   rim3(x,y-.359,z,.147,.01,brass,1,12)}
 }
 // New service path in one world. Height coordinates here are relative to the boiler level.
 const stairX=26.2, stride=.31, rise=.18, zTop=14.83,zMid=9.25,zResume=7.89,zEnd=2.31;
 function timber(x,y,z,w,d,n,az=false){
   B(0x31262e,x,y-.18,z,w,.235,d);
   for(let k=0;k<n;k++){
    const k0=(k+.5)/n-.5;
    B([0xa37553,0x9b6041,0x955e43,0x90583f][k%4],x+(az?w*k0:0),y-.041,z+(az?0:d*k0),az?w/n-.01:w,.082,az?d:d/n-.01)
   }
 }
 function hand(a,b,n,low=.86,clr=0x78644f){
  const lift=(p,h)=>[p[0],p[1]+h,p[2]];
  for(let k=0;k<=n;k++){
   const e=a.map((v,j)=>v+(b[j]-v)*k/n);
   L(steel,lift(e,-.117),lift(e,low),.032,.032,true);
   P(bronze,e[0],e[1]+.103,e[2],.065,.17);P(brass,e[0],e[1]+low,e[2],.049,.10);
  }
  L(clr,lift(a,low),lift(b,low),.038,.038,true);
  L(0x777982,lift(a,low*.53),lift(b,low*.53),.014,.014,true);
 }
 part='stoke:balcony';
 timber(25.875,drop,16.915,4.15,4.17,17);
 hand([27.75,drop,18.8],[27.75,drop,14.85],4,1);
 hand([24.17,drop,18.81],[27.75,drop,18.81],4,1);
 for(let z of [15.11,18.78]){
   L(iron,[21.86,drop-3.47,z],[27.51,drop-.31,z],.286,.29);
   B(steel,24.83,drop-.39,z,5.72,.21,.22)
 }
 // A weathered maintenance portal with a working bell, open to the air beyond.
 for(let s of [-1,1]){
  const x=stairX+s*1.12;
  B(0x784337,x,drop+1.38,15.25,.195,2.77,.226);
  for(let h of [.145,2.25,2.46])B(h===2.25?brass:steel,x,drop+h,15.25,.217,.13,.24)
 }
 B(wood,stairX,drop+2.45,15.25,2.78,.25,.31);
 B(verd,stairX,drop+2.68,15.16,3.211,.205,1.11);
 for(let i=0;i<11;i++)B(0x23353a,stairX-1.47+i*.294,drop+2.814,15.16,.05,.08,1.16);
 B(0x684137,25.11,drop+2.23,15.5,.73,.112,.41);
 P(iron,25.116,drop+2.141,15.67,.029,.176);
 J(0xce9543,25.116,drop+1.971,15.67,.127,.176,.127);
 P(0xd59d48,25.116,drop+1.899,15.67,.158,.054);
 part='stoke:act:bell';
 P(0x9b4931,25.116,drop+1.661,15.67,.017,.399);
 J(0xe38c45,25.116,drop+1.411,15.67,.062,.098,.062);
 part='stoke:openStair';
 timber(stairX,3.24,8.57,2.48,1.36,6);
 for(let s of [-1,1])hand([stairX+s*1.012,3.24,zMid],[stairX+s*1.012,3.24,zResume],1);
 for(let [top,h] of [[zTop,drop],[zResume,3.24]]){
  const end=top-5.58;
  for(let s of [-1,1]){
   const x=stairX+s*1.012;
   L(0x30313d,[x,h-.295,top+.087],[x,h-3.555,end-.054],.201,.266);
   hand([x,h-.025,top],[x,h-3.265,end],6,.882,0x926343);
   for(let i=0;i<18;i++){
    const z=top-stride*(i+.5),y=h-rise*(i+1);
    if(s<0){
     B([0xb97a52,0x966349,0xac6848][i%3],stairX,y-.052,z,2.23,.104,.313);
     B(0x4d3640,stairX,y-.148,z-.119,2.17,.126,.063);
     B(0xd49b63,stairX,y+.002,z-.132,2.2,.01,.034);
    }
    S(iron,x-.135*s,y+.009,z,.026,.013,.025);
    if(s<0&&i%6===1){
     P(iron,x-.043,y+.584,z,.083,.225);P(0xffd480,x-.043,y+.649,z,.072,.088);
     B(0xdea965,x+.031,y+.641,z,.018,.095,.104)
    }
   }
  }
  for(let j=0;j<=3;j++){
    const z=top-.25-j*1.752,y=h-.36-j*1.016;
    B(0x342938,24.255,y-.29,z,6.284,.218,.227);
    L(0x4b4249,[21.51,y-3.66,z],[27.111,y-.35,z],.211,.254);
    for(let k=0;k<3;k++)B(steel,22.02+k*1.283,y-.32,z,.081,.34,.284);
  }
 }
 // Stone engine apron and lighting at the lower level. Landing and hatch are outside, not an elevator.
 part='stoke:apron';
 timber(24.065,0,.885,6.63,2.85,23,true);
 for(let z of [-.451,2.192]){
  B(iron,24.19,-.329,z,6.84,.233,.2);
  L(0x3c3f47,[21.32,-3.09,z],[27.23,-.401,z],.21,.21)
 }
 hand([27.21,0,2.31],[27.21,0,-.426],3);hand([27.21,0,-.426],[22.82,0,-.426],4);
 hand([24.97,0,2.229],[22.82,0,2.229],2);
 // A shallow diagonal canopy and split copper door open into the pipe run. No text in-world.
 for(let s of [-1,1]){
   const z=.9+s*.895;
   B(0x493340,22.25,1.265,z,1.84,2.56,.321);
   B(verd,23.218,1.23,z,.125,2.416,.246);
   for(let a of [.2,.682,1.63,2.08])B(0xa67639,23.307,a,z,.093,.072,.222);
   for(let j=0;j<6;j++){
    B(j%2?0x426055:0x314e50,22.278+(j-3)*.249,1.143,.9+s*.834,.241,2.267,.156)
   }
   B(0x916044,22.52,.223,.90+s*.75,1.32,.049,.057)
 }
 B(0x644338,22.667,2.404,.9,1.439,.294,2.318);
 B(iron,22.685,2.642,.9,2.236,.212,2.687);
 B(verd,23.886,2.617,.9,.227,.135,2.835);
 for(let z of [-.251,2.047])L(0x906043,[22.04,1.621,z],[23.747,2.52,z],.098,.141);
 B(0xe5ad62,23.42,2.162,.9,.039,.115,1.59);
 P(steel,23.674,2.49,.9,.043,.306);J(0xffd787,23.674,2.269,.9,.136,.209,.136);
 P(0x67462c,23.674,2.454,.9,.259,.061);
 // A local heating supply curls down beside the landing and ties the apron into the stone pier.
 for(let j=0;j<3;j++){
  const z=-.847-.517*j,x=23.292+.423*j;
  hose(j===0?bronze:steel,[[x,5.295,z],[x,-.984,z],[x,-1.78,z],[20.83,-1.78,z]],.163,.456);
  for(let h of [-.593,.84,2.234,3.631])flange(x,h,z,.221,.116,1,0x474454,6)
 }
 // Rail traffic is an original suggestion of scale: stationary ore carts high above the river.
 part='stoke:valley';
 const track=32.26,bed=-11.62;
 B(0x333746,track,bed-.314,-4,2.42,.43,63);
 for(let i=0;i<103;i++)B(i%2?0x573d33:0x59413a,track,bed-.082,27-i*.603,2.224,.14,.205);
 for(let x of [track-.688,track+.688])B(0x8e8e82,x,bed+.051,-4,.098,.144,63);
 for(let i=-4;i<=3;i++){
  const z=i*7.64;
  for(let s of [-1,1])P(0x4d4856,track+s*.849,bed-4.313,z,.227,8.615);
  B(0x292737,track,bed-.611,z,3.037,.28,.37);
  L(0x625968,[track-.846,bed-6.7,z],[track+.84,bed-.69,z],.143)
 }
 for(let i=0;i<4;i++){
  const z=-1-i*4.21;
  B(0x954839,track,bed+1.21,z,2.131,1.547,4.095);
  B(0x2d3841,track,bed+2.054,z,2.205,.272,4.171);
  for(let k=0;k<5;k++){
   B(k%3===0?0xdb7a41:0xffce79,track-1.08,bed+1.511,z+(k-2)*.731,.054,.611,.554)
  }
  for(let s of [-1,1])for(let t of [-1,1])flange(track+.86*s,bed+.332,z+t*1.472,.228,.181,0,iron,0);
 }
 for(let i=0;i<13;i++){
   const z=24-i*4.15;
   B(0x393f50,track+1.423,bed+1.78,z,.069,3.811,.069);
   B(0x424758,track+1.11,bed+3.598,z,.812,.082,.11);
   P(0xffd48b,track+.888,bed+3.51,z,.124,.16);
 }
 // A receding mineral wall beyond the river. Gauges of scale: a maintenance walk, sill lights, chain downpipes.
 part='stoke:retaining';
 for(let j=0;j<13;j++){
   const z=26.4-j*4.35,x=36.83+1.05*sin(j*2.63),h=1.91+1.73*cos(j*1.27);
   B(j%2?0x475968:0x455063,x,-9+h,z,2.29,20+2*h,4.49);
   for(let r=0;r<7;r++){
     B((j+r)%3?0x526277:0x516479,x-1.23,-16.52+r*2.28,z,.394,2.16,4.249)
   }
   B(0x5b6871,x-1.36,-8.008,z+1.81,.91,18.18,1.108);
   if((j+1)%3)continue;
   B(0x243144,x-1.57,-6.453,z-.28,.55,3.24,2.47);
   for(let r=0;r<4;r++)for(let f=0;f<2;f++){
    B((j+r)%3===0?0xffb452:0xca8146,x-1.87,-6.27+.61*f,z-.998+.481*r,.067,.483,.392);
   }
   B(0x283d52,x-1.838,-5.044,z-.212,1.13,.15,2.478);
   for(let y of [-5.15,-6.35,-7.55])B(steel,x-1.888,y,z-.253,.137,.084,2.44)
 }
 // Flowing spring reflections drawn as sparse wedge-shaped dashes fixed in the ravine. No water shader needed.
 for(let r=0;r<73;r++){
   const x=28.85+1.94*sin(r*.857),z=17-38*r/73;
   B(r%7?0x89babc:0xffb56b,x,-19.041,z,1.76+.65*sin(1.21*r),.035,.125)
 }
 part='stoke:outerPlumbing';
 for(let j=0;j<9;j++){
   const z=13.99-j*1.43;
   const y=6.11-(13.99-z)*.46;
   B(0x553d3e,24.136,y+.09,z,.394,3.697,1.408);
   for(let k=0;k<5;k++){
     B(k%2===0?0x6e4b3c:0x604445,24.358,y-1.389+k*.692,z,.112,.673,1.4)
   }
   B(0x735544,24.165,y-1.844,z,.673,.177,1.454);
 }
 for(let k=0;k<2;k++){
   const x=24.551+.229*k;
   L(k?steel:bronze,[x,7.63+.3*k,14.56],[x,2.223+.3*k,2.521],.105,.105,true);
   for(let i=0;i<7;i++){
    const z=14.06-1.805*i,y=7.63+.3*k-(14.56-z)*.449;
    L(0xbd8050,[x,y+.04,z+.089],[x,y-.04,z-.089],.143,.143,true)
   }
 }


 // A clear run between apron and cooler room: ribbed brick, hanging pipes, beam pockets, progressive warm draw.
 part='stoke:pipepass';
 B(0x332e35,15.64,-.111,.9,10.256,.216,2.4);
 for(let k=0;k<24;k++){
  const x=20.61-.441*k;
  B(k%3?0x67443d:0x644239,x,.003,.9,.429,.025,2.11);
  for(let s of [-1,1])B(0x303038,x,.01,.9+s*.845,.409,.033,.221);
  for(let j=0;j<5;j++)for(let s of [-1,1]){
   B(j%2?0x633b33:0x643f37,x,.29+j*.599,.9+s*1.113,.437,.582,.119)
  }
 }
 B(iron,15.821,2.836,.9,11.478,.236,2.218);
 for(let k=0;k<5;k++){
  const x=20.768-2.357*k;
  for(let s of [-1,1])B(steel,x,1.41,.9+s*.981,.126,2.789,.137);
  B(steel,x,2.537,.9,.132,.177,2.042);
  B(bronze,x,2.465,.9,.146,.052,2.065);
 }
 for(let j=0;j<6;j++){
  const s=j%2?1:-1,dh=[2.304,2.206,1.685,1.29,.656,.491][j];
  const z=.9+s*(.691+.062*(j%3)),r=[.109,.088,.104,.086,.067,.075][j];
  L([bronze,steel,verd][j%3],[20.957,dh,z],[10.851,dh,z],r,r,true);
  for(let k=0;k<5;k++)flange(20.427-2.169*k,dh,z,r+.048,.085,0,k%2?brass:steel,0)
 }
 for(let x of [19.55,14.82]){
   B(steel,x,2.644,.9,.336,.228,.264);
   B(0xf8aa53,x,2.524,.9,.26,.031,.129);
 }
 for(let s of [-1,1]){
   B(0x8b4930,10.60,1.505,.9+s*.971,.71,2.971,.276);
   B(0xffac56,10.958,1.459,.9+s*.851,.033,2.861,.042);
 }
 B(0x914c30,10.6,3.038,.9,.688,.336,2.361);
 B(0xffc276,10.948,2.847,.9,.043,.095,1.738);


 // Interim chamber dimensions: 19 × 17 m; separate coal and pharmacy bays.
 part='stoke:stone';
 B(0x2d2026,1,-.119,.7,19.4,.225,18.1);
 B(0x33262b,1,5.36,.7,19.4,.194,18.1);
 for(let i=0;i<31;i++)for(let j=0;j<32;j++){
   let x=-8.66+(i+.5)*.622+(j%2)*.311,z=-8.08+(j+.5)*.551;
   B(pick([0x765241,0x734d40,0x785446,0x855a47,0x775340]),x,-.041+random()*.004,z,.615,.083,.543)
 }
 // East-lintel opening: from 9.8 to 10.7 is the last section of the second flight.
 for(const s of [-1,1]){
  B(0x362128,10.45,2.59,.9+s*4.91,.37,5.44,7.52);
  B(0x472d2a,10.306,1.63,.9+s*1.20,.36,3.25,.18);
 }
 B(0x4c2926,10.45,4.31,.9,.37,2.19,2.46);
 B(0x372931,-8.67,2.5,.9,.37,5.7,18.41);B(0x462f31,.9,2.5,-7.98,19.48,5.59,.31);
 B(0x522f31,.9,2.5,9.27,19.48,5.72,.31);
 const mortar=[0x875038,0x8c5042,0x844432,0x834336,0x894234];
 for(let j=0;j<18;j++){
   for(let s of [-1,1])for(let i=0;i<10;i++)B(pick(mortar),10.24,.15+.291*j,.9+s*(1.555+i*.742+.18*(j%2)),.045,.273,.728);
   for(let i=0;i<25;i++)B(pick(mortar),-8.64+.74*i+.37*(j%2),.15+.291*j,9.097,.718,.275,.057);
   for(let i=0;i<23;i++)B(pick(mortar),-8.46,.15+.291*j,-7.81+.74*i+.37*(j%2),.05,.275,.718);
 }
 for(let i=0;i<8;i++){
  const x=-7.86+2.49*i;
  B(0x302126,x,5.132,.66,.27,.32,17.76);
  for(const s of [-1,1]){
   const z=s>0?8.88:-7.57;
   B(0x472229,x,2.55,z,.234,5.11,.28);B(iron,x,.38,z,.294,.74,.325);B(bronze,x,.735,z,.32,.082,.36);
   L(0x583536,[x,4.07,z],[x,5,z-s*.92],.146,.18)
  }
 }
 // High transoms look into an original, cool enclosed lightwell. No image planes.
 for(let i=0;i<4;i++){
  const x=-4.12+i*3.78;
  B(0x221d27,x,3.09,8.885,3.04,3.04,.29);
  for(let a=0;a<5;a++)for(let j=0;j<5;j++)B([0x597d83,0x6a939a,0x91b0af,0xaac5b8,0xaccabe][j],x+(a-2)*.548,2.037+j*.518,8.707,.512,.489,.026);
  B(0x795333,x,1.67,8.73,3.2,.172,.633);
  for(let s of [-1,1])L(bronze,[x+s*1.175,1.29,8.99],[x+s*1.175,1.59,8.44],.082);
  B(0x573234,x,3.06,8.673,.116,2.78,.045);B(0x583d32,x,3.34,8.667,2.8,.124,.084)
 }
 for(const z of [-6.65,-2.77,4.44,7.52]){
   B(steel,1.03,4.91,z,18.25,.29,.232);B(0x443135,1.03,4.81,z,18.25,.075,.33)
 }
 for(const x of [-4.37,5.37])for(const z of [-5.31,6.81]){
  P(iron,x,2.45,z,.168,4.93);P(steel,x,.31,z,.251,.62);P(brass,x,.55,z,.265,.088);
  for(let s of [-1,1])L(bronze,[x,3.79,z],[x+s*1.1,4.89,z],.118)
 }
 // Gravity-fed grate and chimney drum. The reveal is inset between separate steel jambs.
 part='stoke:drum';
 const zf=1.85, xf=-6.72;
 P(iron,xf,.154,zf,2.14,.313);P(plate,xf,2.68,zf,1.975,4.76);
 for(const [y,r,h,c] of [[.32,2.11,.16,steel],[.66,2.054,.127,bronze],[2.67,2.021,.21,0x784637],[3.03,2.063,.12,0x5b4844],[4.27,2.017,.168,steel],[4.69,2.086,.23,bronze]]){
   P(c,xf,y,zf,r,h);
   for(let i=0;i<18;i++){const a=(i-8.5)*.177;S(brass,xf+r*cos(a),y,zf+r*sin(a),.042,.042,.042)}
 }
 for(let i=-5;i<6;i++){
  const a=i*.293;
  L(0x654139,[xf+1.988*cos(a),.39,zf+1.988*sin(a)],[xf+1.988*cos(a),4.59,zf+1.988*sin(a)],.043,.043,true);
  for(let j=0;j<14;j++)S(0xb0734f,xf+2.039*cos(a),.473+.308*j,zf+2.039*sin(a),.035)
 }
 B(0x55302e,-4.755,1.103,zf,1.042,2.158,3.353);
 B(iron,-4.195,1.187,zf,.139,2.2,3.215);
 // Separate jambs, ring voussoirs, deep mouth. The grate is not a rectangular decal.
 function wedge(c,x0,x1,y,r,R,i,n){
   const a=PI*(i+.015)/n,b=PI*(i+.985)/n;
   const point=(x,t,rad)=>[x,Y(y+rad*sin(t)),zf+rad*cos(t)];
   for(const x of [x0,x1])quad(c,point(x,a,r),point(x,b,r),point(x,b,R),point(x,a,R));
   for(const t of [a,b])quad(c,point(x0,t,r),point(x0,t,R),point(x1,t,R),point(x1,t,r));
   for(const d of [r,R])quad(c,point(x0,a,d),point(x0,b,d),point(x1,b,d),point(x1,a,d))
 }
 for(let i=0;i<16;i++){
  const a=(i+.5)*PI/16;
  wedge([0x79372d,0x743529,0x733630,0x834234][i%4],-4.777,-3.852,1.236,1.303,1.68,i,16)
 }
 for(let s of [-1,1]){
  for(let j=0;j<5;j++)B(pick([0x9f523a,0x8d4938,0x853a33]),-4.079,.145+j*.265,zf+1.51*s,.422,.25,.439);
  B(plate,-3.778,.846,zf+1.288*s,.235,1.079,.255);
  B(brass,-3.718,1.27,zf+1.32*s,.503,.166,.391)
 }
 for(let i=0;i<22;i++){
  const a=PI*(i+.5)/22;
  wedge(steel,-4.416,-3.655,1.244,1.034,1.286,i,22)
  S(brass,-3.637,1.244+1.165*sin(a),zf+1.165*cos(a),.054)
 }
 rim3(-3.665,1.244,zf,1.033,.051,bronze,0,32,0,PI);
 B(0x281418,-4.055,1.062,zf,.139,1.386,2.33);B(0x280e11,-4.066,1.85,zf,.133,1.034,1.72);
 // Preserve the study geometry for the stand-alone room. The live hall uses a separate combustion volume over the same embers.
 if(operatorPresent)part='stoke:flames';
 for(let i=0;i<28;i++){
  const dz=(i-13.5)*.077,h=.738+.23*random()+.529*sqrt(1-(dz/1.087)**2);
  S(pick([0xe6360b,0xff5606,0xed3507]),-3.962,.543+h*.311,zf+dz,.082,.478*h,.138);
  S(pick([0xffb528,0xff8206,0xffc445]),-3.908,.768+h*.163,zf+dz,.097,.11+h*(.21+random()*.29),.121);
  S(0xffed95,-3.798,.79,zf+dz,.042,.145+random()*.342,.088)
 }
 for(let k=0;k<14;k++){
   const dz=(k-6.5)*.144,
    ht=(.57+.79*random())*sqrt(1-(dz/1.039)**2),a=6*random(),w=.10+.082*random();
   for(let j=0;j<3;j++)surface([0xff4c07,0xff9a0e,0xfff6ae][j],3,9,(u,t)=>[
    -3.831+j*.043+.017*sin(2*PI*u+a+t*3),Y(.58+ht*t*(1-.202*j)),
    zf+dz+(u-.5)*w*(1-t*t)*1.9*(1-j*.213)+.068*t*sin(4*t+a)])
 }
 part='stoke:drum';
 for(let i=0;i<52;i++){
   const z=zf+(random()-.5)*2.139;
   S(pick([0xffba36,0xff690b,0x672523,0xf34107,0x6f2f26]),-3.667-random()*.19,.47+random()*.239,z,.126,.106,.149)
 }
 B(iron,-3.83,.214,zf,.65,.426,2.847);B(0x803727,-3.45,.392,zf,.339,.141,3.301);
 for(let i=-7;i<=7;i++){
   B(0xfa650f,-3.498,.224,zf+.173*i,.031,.141,.082);
   
 }
 part='stoke:act:feed';
 for(let i=-4;i<=4;i++)B(plate,-3.621,1.377,zf+.21*i,.067,1.087,.064);
 for(let y of [.863,1.919])L(plate,[-3.577,y,zf-1.14],[-3.577,y,zf+1.14],.049,.049,true);
 part='stoke:drum';
 for(let s of [-1,1]){
   const z=zf+s*1.55;
   for(let p of [.398,1.28]){P(steel,-4.57,.466,z+s*p,.077,.931);P(brass,-4.57,.892,z+s*p,.109,.066)}
   for(let k=0;k<3;k++){
     L(steel,[-4.57,k*.265+.257,z+s*.391],[-4.57,k*.265+.257,z+s*1.28],.057,.057,true)
   }
 }
 // Twin ashbox shutters pivoted clear; flat iron toe-plate extends into the room.
 for(let j=0;j<4;j++)B(j%2?0x53413f:0x4f4242,-3.118,.017,zf+(j-1.5)*.76,1.09,.053,.741);
 for(let j=0;j<10;j++)B(bronze,-2.689,.047,zf+(j-4.5)*.281,.033,.014,.179);
 // Gauge with individual ticks. Separate radial bolts and cast spokes.
 function dial(x,y,z,r,a){
   flange(x-.07,y,z,r+.067,.136,0,iron,10);flange(x+.003,y,z,r,.062,0,0xe4cfad,0);
   rim3(x+.035,y,z,r,.023,brass);
   for(let j=0;j<19;j++){const b=(j-2)*PI/14;L(j<3?0xc7332c:iron,[x+.046,y+r*.77*sin(b),z+r*.77*cos(b)],[x+.046,y+r*.92*sin(b),z+r*.92*cos(b)],.015)}
   L(0xb22d27,[x+.058,y,z],[x+.058,y+r*.754*sin(a),z+r*.754*cos(a)],.034);S(iron,x+.065,y,z,.044);
 }
 dial(-4.54,3.584,zf,.382,1.184);
 for(let s of [-1,1]){
   const z=zf+2.255*s;
   hose(0x775049,[[-6.37,4.03,zf+1.55*s],[-6.37,4.03,z],[-6.37,1.7,z],[-4.249,1.7,z]],.185,.36);
   flange(-4.128,1.7,z,.232,.23,0,bronze);wheel(-3.96,1.7,z,.371)
 }
 for(let i=0;i<3;i++){
   const z=-.82-i*.527,h=4.527-i*.125;
   hose([0x734938,0x527774,0x765249][i],[[-6.93,.06,z],[-6.93,h,z],[-5.02-i*.38,h,z],[-5.02-i*.38,h,-3.074+i*.50],[-4.222,h,-3.074+i*.50]],.162-i*.007,.506);
   flange(-6.93,1.26+.181*i,z,.224,.12,1,bronze);
   flange(-5.361,h,z,.217,.102,0,steel)
 }
 for(let i=0;i<3;i++){
   const y=4.39-.317*i,z=3.56+.378*i,r=[.221,.145,.108][i];
   hose([0x865a42,0x547374,0x754733][i],[[-6.6,y,zf],[-6.6,y,z],[8.71,y,z],[8.71,.18,z]],r,.516);
   for(let x of [-5.184,-1.379,2.708,6.247])flange(x,y,z,r*1.279,.112,0,0x67443e);
   for(let y of [.7,2.78])flange(8.71,y,z,r*1.259,.124,1,steel)
 }
 // Apothecary wall and its empty seat. Brass pulls, sunken label holders and three drawers left ajar.
 part='stoke:desk';
 B(sable,.14,2.377,-7.473,10.29,4.642,.79);
 for(let i=0;i<17;i++)for(let j=0;j<10;j++){
   const x=.14+(i-8)*.585,y=.379+j*.443,z=-7.079+((i===5&&j===5)||(i===12&&j===3)||(i===14&&j===7)?.292:random()*.041);
   B(pick([0x7e4230,0x82472e,0x914d33,0x9f523a,0x854934,0x7a3e30]),x,y,z-.17,.549,.407,.442);
   B(0x49261e,x,y+.091,z+.06,.239,.088,.029);
   B(pick([0xc39864,0xb18a61,0x977b5c,0xb58756]),x,y+.091,z+.083,.19,.066,.017);
   B(plate,x,y-.045,z+.097,.198,.063,.051);
   B(brass,x,y-.063,z+.152,.142,.041,.038)
 }
 for(let i of [-8.5,-4.5,-.5,3.5,8.5])B(0x482524,.14+i*.585,2.444,-6.974,.068,4.58,.118);
 for(let i=0;i<3;i++)B(i===1?brass:sable,.14,4.65+.093*i,-7.23,10.43,.092,1.038);
 part='stoke:bench';
 // Raised wood platform, open cushion pad reserved for a future separate actor.
 B(plate,.14,.163,-5.043,7.76,.326,3.89);
 for(let j=0;j<14;j++)B(j%2?0x754034:0x834635,.14,.335,-6.836+.278*j,7.801,.064,.273);
 B(0x502326,.14,.161,-3.073,7.85,.352,.108);B(brass,.14,.329,-3.029,7.87,.043,.09);
 for(let i=0;i<3;i++)B(i===1?0xa67248:0x513241,.14,.389+i*.077,-5.43,1.48,.094,1.12);
 for(let x of [-2.47,.14,2.75])for(let z of [-3.459,-4.312]){
   P(0x573024,x,.676,z,.106,.758);P(brass,x,.445,z,.129,.105)
 }
 B(0x552826,.14,1.017,-3.864,5.816,.211,1.29);B(0xb57041,.14,1.146,-3.864,5.872,.053,1.334);
 for(let s of [-1,1])B(0x7f4933,.14+s*1.549,.692,-3.287,2.411,.559,.14);
 if(!operatorPresent)B(0x1e1920,.14,.692,-3.749,.706,.539,.169);
 else{
  // A real slot in the backing board for the drawer piston. The dimensions
  // are local to the bench before its authored (px,py,pz) translation.
  const bar=(l,r,d,u)=>B(0x1e1920,(l+r)*.5,(u+d)*.5,-3.749,r-l,u-d,.169)
  bar(-.213,-.181,.4225,.9615);bar(-.127,.493,.4225,.9615)
  bar(-.181,-.127,.4225,.616);bar(-.181,-.127,.670,.9615)
 }
 for(let i=-3;i<4;i++){
  part=i===0?'stoke:act:desk':'stoke:bench';
  if(i===0){
   B(0x3e2624,.14,.517,-3.427,.692,.056,.472);
   for(const x of [-.166,.446])B(0x774332,x,.653,-3.427,.063,.341,.474)
  }
  B(0x552a23,.14+i*.766,.689,-3.192,.713,.422,.076);B(brass,.14+i*.766,.677,-3.133,.094,.081,.111)
 }
 // Mortar, pestle, printed-free folios, lacquered seal case, jars and scales.
 for(let k=0;k<4;k++)B(k%2?0xddd1ad:0xe1bc8d,-1.628,1.181+.032*k,-3.721,.811,.036,.56,qA(0,.16*k,0));
 for(let k=0;k<2;k++)B(0x864836,-1.537,1.317,-3.551+.23*k,.315,.042,.076,qA(0,.28,0));
 // The occupied room has a separate grinding bowl at the centre.
 // Keep the spare and weighing pans clear of the actual wrist paths.
 const side=operatorPresent?.323:0;
 J(steel,-.524-side,1.251,-3.66,.281,.171,.281);P(iron,-.524-side,1.36,-3.66,.25,.046);
 L(0xab683f,[-.505-side,1.38,-3.696],[-.276-side,1.772,-3.932],.067,.067,true);
 for(let i=0;i<5;i++){
  const x=1.437+(operatorPresent?.148:0)+.277*i,y=1.292,z=-3.927+.129*(i%2);
  J(i%2?0x538076:0xaa7a46,x,y,z,.149,.183,.139);P(0x623626,x,y+.145,z,.077,.144);P(brass,x,y+.229,z,.098,.057)
 }
 const sx=.707+side;P(steel,sx,1.214,-3.882,.189,.086);P(brass,sx,1.621,-3.882,.029,.813);
 S(brass,sx,2.079,-3.882,.068);L(brass,[sx-.388,2.056,-3.882],[sx+.388,1.974,-3.882],.025);
 for(let s of [-1,1]){
   const x=sx+.351*s,y=1.643-.036*s;
   J(bronze,x,y,-3.882,.167,.066,.159);P(brass,x,y+.052,-3.882,.167,.025);
   for(let i=0;i<3;i++)L(iron,[x,y+.369,-3.882],[x+.158*sin(tau*i/3),y+.067,-3.882+.158*cos(tau*i/3)],.008)
 }
 part='stoke:rack';
 // Raised pipe rack and a hand crank to the right of the register.
 for(let i=0;i<3;i++){
   const x=5.612+.641*i;
   hose([0x5d7974,0x9c6136,0x734738][i],[[x,.014,-6.347],[x,4.527-i*.125,-6.347],[x,4.527-i*.125,-3.074+i*.50],[-4.222,4.527-i*.125,-3.074+i*.50]],.172,.48);
   for(let y of [.76,2.493,3.704])flange(x,y,-6.347,.215,.164,1,steel)
 }
 wheel(6.251,1.683,-6.052,.342,2);
 part='stoke:lamps';for(let x of [-3.079,1.463])bulb(x,4.977,-2.362,1.829,.308);
 for(let x of [-3.21,3.79,8.11])bulb(x,4.96,6.55,1.105);
 for(let z of [-3.296,2.17])bulb(7.924,4.91,z,1.731,.291);
 bulb(-3.16,5.02,-1.18,1.765,.331)

 // A tall riveted accumulator, its paired bypass rounds and ash shovels balance the firelight.
 part='stoke:tanks';
 for(let s of [-1,1]){
   const z=1.85+s*4.733,x=-7.342;
   P(plate,x,2.091,z,.868,3.957);J(0x744033,x,4.023,z,.866,.461,.866);
   P(iron,x,.194,z,.989,.389);
   for(let y of [.493,1.954,3.774]){
     P(y<1?steel:bronze,x,y,z,.932,.136);
     for(let j=-6;j<=6;j++)S(brass,x+.94*cos(j*.259),y,z+.94*sin(j*.259),.033)
   }
   for(let j=0;j<2;j++)hose(j?0x84634a:verd,[[x,4.047,z+s*j*.352],[x,4.817,z+s*j*.352],[x+1.127+j*.375,4.817,z+s*j*.352],[x+1.127+j*.375,.036,z+s*j*.352]],.117,.244);
   dial(-6.367,2.683,z,.196,1.78);
 }
 part='stoke:act:desk';
 for(let j=0;j<5;j++){
   const x=-.15+.143*j;
   B(j%2?bronze:iron,x,.566,-3.434,.092,.049,.226);
 }
 // Coal bin and service traces. No pellets are assumed to be living actors.
 part='stoke:coal';
 for(let x of [-3.13,-1.81]){
  B(iron,x,.02,5.913,.112,.063,4.059);B(0x946043,x,.053,5.913,.063,.022,4.059);
  for(let z of [5.802,7.127]){flange(x,.281,z,.28,.166,0,iron);flange(x+.103,.281,z,.111,.108,0,bronze,0)}
 }
 B(plate,-2.47,.524,6.532,1.72,.181,2.09);
 for(let j=0;j<4;j++){
   for(let s of [-1,1]){B(j%2?0x75462a:0x804c32,-2.47+s*.833,.67+.182*j,6.54,.093,.17,2.13);
    B(j%2?0x744431:0x895335,-2.47,.67+.182*j,6.54+s*1.033,1.688,.17,.092)}
 }
 for(let s of [-1,1])for(let t of [-1,1])B(iron,-2.47+s*.812,.903,6.54+t, .182,.879,.182);
 for(let i=0;i<152;i++){
   const dx=(random()-.5)*1.39,dz=(random()-.5)*1.755,r=.109+random()*.123;
   S(pick([0x28232b,0x302734,0x383543,0x39313a]),-2.47+dx,1.50-.29*abs(dx)-.137*abs(dz)+random()*.086,6.54+dz,r,r*.86,r*1.09)
 }
 L(bronze,[-1.636,.653,5.41],[-1.493,1.961,6.03],.031,.031,true);
 B(steel,-1.571,.493,5.363,.268,.38,.082,qA(.474,0,0));
 for(let i=0;i<121;i++){
   const z=2.91+random()*2.26,x=-3.509+random()*.94,r=.014+random()*.067;
   S(pick([0x30202a,0x42323b,0x523a2c]),x,.035,z,r,r*.75,r*.86)
 }
 // Interior extension: one timber land at the threshold, a lowered dirty bay, and a short staff-only platform.
 const px=-1.02,pz=1.47,py=.50;
 for(const b of components.values())if(b.key.startsWith('stoke:bench')||b.key.startsWith('stoke:act:desk')){
   for(let j=0;j<b.pos.length;j+=3){b.pos[j]+=px;b.pos[j+1]+=py;b.pos[j+2]+=pz}
 }
 part='stoke:gallery';
 B(0x694030,.14+px,.247,-5.043+pz,7.756,.496,3.881);
 for(let i=0;i<18;i++)B(i%2?0x784432:0x68372b,-4.514+.427*i,.24,-1.56,.418,.465,.074);
 for(let j=0;j<3;j++){
  B(0x653e30,4.008-j*.403,.113+j*.134,-2.19,.436,.223+j*.268,1.194);
  B(0xbc8752,4.008-j*.403,.237+j*.268,-2.19,.427,.055,1.209)
 }
 B(0x432f29,-.889,.436,-6.337,7.764,.846,1.641);
 for(let k=0;k<10;k++)B(0x78503d,-.889,.873,-7.036+.156*k,7.762,.037,.154);
 // Plank floor with two 15 cm edges. The working bay and trolley remain at the old datum.
 for(let [x0,x1,z0,z1,y]of [[4.56,10.091,-4.306,2.741,.300],[4.19,10.434,-4.678,3.117,.15]]){
   B(0x62402d,(x0+x1)*.5,y-.082,(z0+z1)*.5,x1-x0,.118,z1-z0);
   const n=round((z1-z0)/.213);
   for(let i=0;i<n;i++)B([0x966640,0x966348,0x8f5940,0xa46b4b][i%4],(x0+x1)*.5,y-.013,z0+(z1-z0)*(i+.5)/n,x1-x0,.026,(z1-z0)/n-.007);
   B(0xbb8854,x0+.036,y+.003,(z0+z1)*.5,.064,.007,z1-z0);
   for(let z of [z0+.044,z1-.044])B(0xbc8852,(x0+x1)*.5,y+.001,z,x1-x0,.007,.076);
 }
 // Distinct young wood edge at the coal run; small tie-ins lend the furnace and bench a common silhouette.
 for(let k=0;k<25;k++)B(0x815e41,-2.921+.275*k,.013,-1.462,.269,.019,.068);
 for(let z of [-1.088,-.689]){
   hose(z<-.9?steel:bronze,[[-5.73,3.191,z],[-4.249,3.191,z],[-4.249,3.191,-3.492],[-4.249,1.229,-3.492]],.086,.211);
 }


 // Future anchors remain empty. They are metadata, not invisible colliders or baked characters.
 const sockets={operator:{position:[.14+px,Y(.59+py),-5.43+pz],facing:[0,0,1],freeRadius:.612},
 carriers:{polyline:[[-2.47,Y(.08),5.277],[-2.17,Y(.06),3.673],[-2.351,Y(.06),1.97],[-3.28,Y(.08),1.83]],radius:.167}};
 for(let i=0;i<64;i++){const x=-7.47+random()*15.9,z=-6.88+random()*14.77;
  if(z>-.12&&z<2.1)continue;
  S(0x533a35,x,.008,z,.025+random()*.094,.002,.015+random()*.025)
 }
 // A baked, spatially continuous warm/cool light field, shared by the CPU depth renderer and GPU.
 // No lighting changes to the existing guest route.
 const glowField=[[ -3.12,1.05,1.85,8.14,2.11,.44,1.29],[-3.14,2.61,1.86,2.54,1.25,.63,.48],
   [-4.18,3.84,-.93,1.56,.74,.38,.55],[-3.079,2.99,-2.362,2.53,1.61,.73,.49],
   [1.463,2.99,-2.362,2.55,1.63,.69,.51],[0,3.079,-5.881,1.65,.85,.45,.39],
   [7.92,3.01,2.18,1.61,.91,.39,.53],[7.92,3.01,-3.29,1.51,.91,.46,.43],
   [0,3,8.23,.17,1.29,2.39,.088],[-5,2.34,7.7,.13,.93,1.36,.198],[6.7,2.27,7.61,.13,.88,1.53,.193],
   [2.04,3.38,1.21,.812,.513,.31,.126],[-6.81,2.12,-5.61,.79,.46,.28,.28],
   [25.68,8.33,16.07,2.95,1.96,.84,.68],[27.283,6.46,13.328,.32,.69,1.37,.124],
   [25.507,5.38,8.65,1.234,.771,.53,.32],[27.88,3.807,5.966,.32,.69,1.37,.121],
   [23.791,2.221,.9,5.231,2.449,.816,.57],[26.27,2.341,.486,1.452,1.284,1.216,.411],
   [19.55,2.346,.9,.823,.531,.295,.89],[14.82,2.346,.9,.651,.394,.188,.94],
   [10.039,1.934,.9,4.119,1.864,.61,.51],[9.043,1.909,.934,2.322,1.342,.539,.56],
   [4.83,2.82,-.98,1.774,.964,.465,.372]];
 for(const b of components.values()){
  if(!b.key.startsWith('stoke:'))continue;
  b.lit=false;
  for(let i=0;i<b.pos.length;i+=3){
    const x=b.pos[i],y=b.pos[i+1]+drop,z=b.pos[i+2],
       nx=b.norm[i],ny=b.norm[i+1],nz=b.norm[i+2];
    const warmcore=b.colors[i]>.96||b.colors[i+2]>.225&&z>8.68&&z<8.727;
    if(warmcore)continue;
    let R=.202+ny*.064,G=.201+ny*.067,A=.235+ny*.074;
    for(const [a,h,k,r,g,blue,fall] of glowField){
      const dx=a-x,dy=h-y,dz=k-z,dd=dx*dx+dy*dy+dz*dz;
      if(dd>300)continue;
      const v=(.27+.83*max(0,(nx*dx+ny*dy+nz*dz)/sqrt(dd+.00001)))/(1+fall*dd);
      R+=v*r;G+=v*g;A+=v*blue
    }
    let oc=1;
    if(x>24.11){R+=.108;G+=.175;A+=.283;}
    if(b.key.startsWith('stoke:pipepass')&&x>11.05&&x<21.12){R*=.659;G*=.668;A*=.79;}
    if(y<.112){
      const dx=x+3.283,dz=z-1.84,rr=1/(1+.516*(dx*dx+dz*dz));
      R+=5.11*rr;G+=1.126*rr;A+=.16*rr;
      if(x>-2.348&&x<7.7&&z<1.99)oc*=.758+.246*Math.max(0,Math.cos(x*.689));

     for(const [a,k,r,d]of [[.14,-5.338,4.29,2.41],[-6.47,1.85,3.04,2.25],[-2.47,6.54,1.112,1.35],[6.23,-6.347,1.71,.76]]){
        const dx=(x-a)/r,dz=(z-k)/d;oc*=1-.77*Math.exp(-.93*(dx**4+dz**4))
     }
     // Catch the window lattice on a few cobbles, not as a floating plane.
     if(z>3.7&&z<8.4&&abs(x)<7.96){
       const bar=abs(sin((x+.19*z)*2.491))*abs(sin((z-.912)*3.019));
       A+=.43*bar;G+=.215*bar
     }
    }
    b.colors[i]*=R*oc;b.colors[i+1]*=G*oc;b.colors[i+2]*=A*oc
  }
 }


 for(const k of components.keys())if(/^(main \/ lobby|detail \/ (floor|ceiling|screen)) [|]/.test(k))components.delete(k);
 // An original, hollow, connected public atrium. All work is in the old bridge's metre coordinates.
 // Gate centre X=4; left/right of that axis are written as offsets. No scenery card or switched room.
 {
 const x0=X,zEnd=-13.91,zFront=10.85,wing=11.91;
 const c={ebony:0x1e1b24,plum:0x552139,coal:0x2e222c,cof:0x433544,oak:0x733a32,
   verm:0xba392b,sc:0xde4931,ox:0x7b1e27,mul:0x823146,deep:0x271e29,pool:0x286461,
   moss:0x45705e,leaf:0x719458,jade:0x438377,br:0xb78041,brL:0xe8ad53,shine:0xffdd88,
   amber:0xe59340,light:0xffdd9a,paper:0xf3d098,darkpaper:0xb07a63};
 const blk=(cc,u,y,z,w,h,d)=>box(cc,x0+u,y,z,w,h,d);
 const dot=(cc,u,y,z,r,ry=r,rz=r)=>ball(cc,x0+u,y,z,r,ry,rz);
 const rod=(cc,u,y,z,r,h)=>post(cc,x0+u,y,z,r,h);
 const wire=(cc,a,b,r=.04,round=false)=>line(cc,[x0+a[0],a[1],a[2]],[x0+b[0],b[1],b[2]],r,r,round);
 const tint=(a,b,n)=>new T.Color(a).lerp(new T.Color(b),min(1,max(0,n))).getHex();
 function bloom(x,y,z,r=.28,clr=0xffde91){
  rod(c.coal,x,y+.59*r,z,.054*r,r*1.19);rod(c.brL,x,y+.81*r,z,.44*r,.25*r);
  dot(clr,x,y,z,r,r*.87,r);rod(0xffbf57,x,y-.83*r,z,.32*r,.09*r)
 }
 function chime(x,y,z,top,r,petals){
  rod(c.coal,x,(top+y)/2,z,.039,top-y);
  for(let [k,h] of [[.23,.15],[.34,.45],[.29,.8]])rod(c.br,x,y+h*r,z,r*k,.11);
  dot(c.shine,x,y-r*.54,z,r*.364);
  for(let i=0;i<petals;i++){
   let a=i*tau/petals+.25,px=x+sin(a)*r*.74,pz=z+cos(a)*r*.74;
   wire(c.br,[x,y+r*.32,z],[px,y+.11*r,pz],.071);bloom(px,y,pz,r*.31,0xffefbf);
  }
  rod(c.shine,x,y-r*.84,z,.049,r*.42);dot(c.amber,x,y-r*1.09,z,r*.097)
 }
 function pine(a,u,b,h,scale=1){
  const brown=0x733f34;
  for(let k=0;k<4;k++){
    const xx=u+sin(k*2.45)*.56*scale,cy=b+h*(.33+k*.18);
    a.l(brown,[u+sin((k-1)*1.09)*.18*scale,b+h*(.02+.221*k),.135],[u+sin(k*1.09)*.18*scale,b+h*(.241+.221*k),.135],(.09-.012*k)*scale,.06);
    a.l(brown,[u+sin(k*1.09)*.18*scale,b+h*(.241+.221*k),.15],[xx,cy,.15],.048*scale,.043);
    for(let j=-1;j<=1;j++){
     const d=xx+j*.33*scale,yy=cy+(.055+.062*(j===0))*scale;
     const p=a.p(d,yy,.17),q=a.p(d,yy+.035,.192);
     const side=abs(a.p(1,0)[2]-a.p(0,0)[2])>.1;
     bead(0x345a4b,...p,side?.019:.484*scale,.167*scale,side?.484*scale:.019);
     bead(0x73955f,...q,side?.019:.421*scale,.104*scale,side?.421*scale:.019)
    }
  }
 }
 part='hall:floor';
 blk(0x3c232a,0,-.098,-1,24.35,.206,26.51);
 // Grain and lantern bounce vary across the long boards. The two thresholds are a few mm above the floor.
 for(let j=0;j<78;j++){
  const z=10.71-j*.297;
  for(let i=-4;i<=4;i++){
   const x=i*2.664;
   const gl=.38+.21*cos(x*.932+z*.137)+.16*sin(z*1.27)+.125*sin(z*37+x*11)+.06*cos(z*3.1);
   const base=tint(0x6e3430,0xcf7e43,gl);
   blk(base,x,.017,z,2.658,.035,.289);
   if((i+j)%4===0)blk(tint(base,0xe6ab5d,.19),x+.58,.035,z-.067,1.312,.002,.008)
  }
 }
 for(const side of [-1,1]){
  for(let k=0;k<3;k++)blk([c.deep,c.brL,c.plum][k],side*(1.84+.056*k),.036,4.186,.043,.004,14.56);
  for(let j=0;j<15;j++){
   const z=10.4-j*.88;dot(c.brL,side*1.89,.039,z,.078,.006,.104);
  }
 }
 // Camellia inlay on the axis. The same blossom is already present on the outer eave.
 for(let [z,r]of [[3.255,1.11],[8.39,.484],[-1.882,.484]]){
  for(let i=0;i<32;i++){
    const point=k=>[r*cos(k*tau/32),.0421,z+r*sin(k*tau/32)];
    wire(i%2===0?c.brL:c.ox,point(i),point(i+1),.024)
  }
  for(let j=0;j<8;j++){
   let a=j*PI/4;
   dot(j%2===0?0xe5a459:0x72333a,.596*r*sin(a),.0415,z+.596*r*cos(a),.211*r,.006,.211*r)
  }
  dot(c.br,0,.041,z,r*.319,.009,r*.319);
 }
 part='hall:porch';
 // Low, thick vestibule to separate the view of the red bridge from the luminous vertical room.
 for(let s of [-1,1]){
  blk(c.deep,s*3.50,2.966,13.32,1.303,6.001,5.12);
  blk(c.oak,s*2.798,.581,13.32,.14,1.105,5.13);
  for(let j=0;j<4;j++){
   const z=11.412+j*1.232;
   blk(0xdd963e,s*2.789,2.076,z,.087,1.872,1.158);
   for(let k=0;k<4;k++)blk(c.coal,s*2.728,2.076,z+(k-1.5)*.277,.055,1.89,.033);
   blk(0x1e1824,s*2.696,2.006,z+.597,.125,3.886,.124);
   for(let y of [1.101,1.651,2.523,3.032])blk(c.coal,s*2.722,y,z,.091,.055,1.204)
  }
  for(let z of [10.95,15.602]){
    rod(c.verm,s*2.537,2.068,z,.168,4.148);
    for(const y of [.145,.381,3.08,3.278])rod(c.br,s*2.537,y,z,.209,.118)
  }
 }
 blk(c.deep,0,4.71,13.376,6.03,2.02,5.21);
 for(let k=0;k<8;k++)blk(k===0||k===7?c.br:c.ox,0,3.663,10.955+.662*k,5.654,.132,.118);
 for(let j=-2;j<=2;j++)blk(c.oak,j*.899,3.681,13.214,.086,.151,5.15);
 for(let j=0;j<19;j++)blk(j%2?0x87492f:0x995339,0,.02,10.964+j*.277,5.91,.034,.271);
 for(let z of [11.05,15.794])for(let d of [-.089,.089])blk(c.brL,0,.043,z+d,5.19,.012,.053);
 for(let s of [-1,1]){
   bloom(s*1.71,3.048,12.666,.245);rod(c.br,s*1.71,3.433,12.666,.018,.59);
   blk(c.ox,s*7.819,5.322,10.947,10.185,10.70,.378);
   blk(c.plum,s*2.194,3.624,10.829,.965,1.12,.125);
   blk(c.br,s*2.194,3.095,10.79,.965,.048,.125)
 }
 blk(c.ox,0,9.358,10.958,24.39,11.041,.35);
 part='hall:walls';
 for(let side of [-1,1])blk(c.plum,side*12.047,7.665,-1.382,.427,15.374,25.143);
 blk(c.ox,0,7.691,-13.511,24.397,15.357,.394);
 function filigree(a,u,y,z,size,phase){
   const side=abs(a.p(1,0)[2]-a.p(0,0)[2])>.1;
   function med(col,p,r,h){bead(col,...p,side?.032:r,h,side?r:.032)}
   med(c.ox,a.p(u,y,z),size*.471,size*.471);med(c.paper,a.p(u,y,z+.026),size*.399,size*.399);
   for(let j=0;j<5;j++){
    const t=j*tau/5+phase;
    med(j%2?0xa83b34:0x488271,a.p(u+sin(t)*.186*size,y+cos(t)*.186*size,z+.043),size*.144,size*.151)
   }
   med(c.brL,a.p(u,y,z+.058),.114*size,.114*size)
 }
 // The window backs, rails and floors all use the same axes, including
 // the cut-outs for the west service stair and passenger lift.
 const screens=[];let wall=0;
 if(operatorPresent)group.userData.screens92=screens
 function panel(a,w,front=false,rear=false){
  const row=wall++,west=row===0;
  const n=6,b=w/n;
  for(let j=0;j<n;j++){
   const u=(j-2.5)*b;
   if(!(front&&abs(u)<2.85)){
    a.b(0xb97742,u,1.99,.021,b-.093,3.822,.076);
    a.b(0xd2a562,u,1.86,.075,b-.182,3.315,.053);
    if(!operatorPresent)pine(a,u,.172,3.013,1.116);
    else {
     const h=b*.5-.092;
     screens.push({row,j,corners:[a.p(u-h,.388,.109),a.p(u+h,.388,.109),a.p(u+h,3.517,.109),a.p(u-h,3.517,.109)]});
     for(const d of [-1,1]){
      const edge=u+d*(h-.047);
      a.b(c.oak,edge,1.954,.121,.063,3.116,.039);
      a.b(c.br,edge-.032*d,1.954,.125,.014,3.116,.016);
      for(const s of [-1,1]){
       const y=1.952+1.46*s;
       a.b(c.br,edge,y,.151,.098,.149,.026);
       a.b(c.br,edge-.073*d,y+.047*s,.151,.132,.055,.026);
       a.b(c.brL,edge-.091*d,y+.055*s,.166,.042,.025,.019);
      }
      a.b(c.oak,u,1.952+1.522*d,.123,b-.209,.072,.048)
     }
    }
    a.b(c.deep,u,3.771,.167,b,.161,.163);
    a.b(c.ox,u,.216,.117,b,.256,.208);
    a.b(c.br,u,.382,.118,b,.033,.19)
   }
   for(let tier=0;tier<3;tier++){
    const floor=4.29+tier*3.52;
    const shade=[0xd08b58,0x9a5350,0x55434c][tier];
    a.b(tint(shade,0xffd683,(j+2*tier)%3*.109),u,floor+1.461,.08,b-.053,2.779,.13);
    for(let k=0;k<=8;k++)a.b(k%4?c.oak:c.deep,u+(k/8-.5)*b,floor+1.461,.172,k%4?.027:.063,2.856,.03);
    for(let k=0;k<6;k++)a.b(c.coal,u,floor+.093+k*.536,.172,b,.037,.033);
    a.b(c.ox,u,floor+3.188,.116,b,.536,.306)
   }
  }
  for(let i=-3;i<=3;i++)if(!front||i)a.b(c.coal,i*b,7.482,.18,.2,14.94,.22);
  for(const y of [4.29,7.81,11.33]){
   const out=rear?2.469:front?2.103:5.42;
   if(rear&&y<10){
     for(let d of [-1,1]){
      const v=d*(w*.25+1.81),l=w*.5-3.62;
      a.b(c.deep,v,y-.238,out*.5,l,.47,out);
      a.b(c.ox,v,y-.268,out,l,.342,.131);
      for(const h of [-.44,-.118,.121,.953,1.042])a.b(h<0||h>1?c.br:c.coal,v,y+h,out+.07,l,.076,.093);
      for(let j=-9;j<=9;j++)a.b(c.coal,v+j*l/18,y+.486,out,.07,.967,.074)
     }
     continue
   }
   if(west&&operatorPresent&&y>5){
    // Side axis runs from z=-13.178 to z=10.73. Keep the landing
    // on both ends, no transparent decal masking a collidable slab.
    const l=-9.82+1.224,r=-5.58+1.224,cut=2.584;
    a.b(c.deep,0,y-.238,(out+cut)/2,w,.47,out-cut);
    a.b(c.deep,(l-w/2)/2,y-.238,cut/2,l+w/2,.47,cut);
    a.b(c.deep,(r+w/2)/2,y-.238,cut/2,w/2-r,.47,cut)
   }else if(front&&operatorPresent){
    a.b(c.deep,0,y-.238,out/2,12.735,.47,out)
   }else a.b(c.deep,0,y-.238,out/2,w,.47,out);
   a.b(y===4.29?0xad4431:0x5a2a39,0,y-.278,out,w,.438,.147);
   for(let h of [-.488,-.087])a.b(c.br,0,y+h,out+.074,w,.054,.087);
   const tint=y>11?c.verm:c.coal;
   const runs=!operatorPresent||rear?[[-w/2,w/2]]:front?[[-6.37,6.37]]:west?[[-w/2,5.754+1.224-.99],[5.754+1.224+.99,9.846]]:[[-w/2,9.846]];
   for(const [lo,hi] of runs){
    const n=ceil((hi-lo)/.488);
    for(let j=0;j<=n;j++)a.b(j%5===0?c.ox:tint,lo+(hi-lo)*j/n,y+.459,out,.065,.939,.071);
    for(let d of [.152,.911,1.05])a.b(d>1?c.brL:tint,(lo+hi)/2,y+d,out,hi-lo,d>1?.053:.109,d>1?.126:.1)
   }
   if(y===11.33&&(!operatorPresent||rear||front)){
    a.b(0xdca156,0,y-.676,out+.072,w,1.038,.11);
    for(let j=-8;j<=8;j++)filigree(a,j*w/17,y-.668,out+.181,.91,j*1.07);
    for(let d of [-.102,-1.198])a.b(c.coal,0,y+d,out+.147,w,.111,.103)
   }
   if(!rear&& !front){
    for(let j=0;j<5;j++){
     const u=7.137-4.45*j;
     if(operatorPresent&&west&&y>5&&u-2.224<-4.356&&u+2.224>-8.596)continue;
     a.b(0x7d4437,u,y-.499,out*.5,.179,.193,out);
     for(let n=0;n<7;n++)a.b(n===5?c.br:0x442933,u,y-.489,(n+.5)*out/7,4.446,.103,.069);
     a.b(c.br,u,y-.662,out-.769,.154,.382,1.82);
     a.b(c.ox,u,y-.796,out-.782,.13,.079,1.962);
     const p=a.p(u,y-.931,out-.217);bloom(p[0]-X,p[1],p[2],.146)
    }
   }
  }
 }
 for(let s of [-1,1])panel(axis(X+s*11.791,-1.224,true,-s),23.908);
 panel(axis(X,10.725,false,-1),23.793,true);
 panel(axis(X,-13.232,false),23.793,false,true);
 part='hall:colonnade';
 for(let s of [-1,1])for(let z of [8,3.55,-.9,-5.35,-9.8]){
  const x=6.31*s;
  rod(c.coal,x,.274,z,.556,.496);rod(c.br,x,.461,z,.578,.107);rod(c.verm,x,7.89,z,.381,14.94);
  for(let y of [.583,1.243,4.37,7.89,11.41,14.811])rod(c.brL,x,y,z,.403,.081);
  for(let y of [3.765,7.286,10.814,14.542]){
   rod(c.ox,x,y-.29,z,.476,.231);rod(c.br,x,y-.389,z,.493,.066);
   blk(c.deep,x,y-.065,z,1.02,.181,1.057);blk(c.br,x,y+.035,z,.991,.045,.978);
   for(let d of [-1,1]){
    wire(c.verm,[x,y-.48,z],[x,y+.004,z+d*1.061],.164);
    wire(c.br,[x-s*.069,y-.448,z],[x-s*.069,y+.03,z+d*.901],.084);
   }
  }
 }
 // Three-dimensional coffered lantern ceiling, all suspended from actual crosspieces.
 part='hall:ceiling';
 blk(c.deep,0,15.4,-1.17,24.122,.322,24.444);
 for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++){
  const x=i*1.854,z=j*1.854-1.201;
  blk((i+j)%2?0x512d36:0x63353c,x,15.217,z,1.776,.102,1.776);
  rod((i+j)%2?0xb47538:0x976435,x,15.159,z,.65,.057);
  rod(c.ox,x,15.119,z,.503,.031);rod(c.br,x,15.081,z,.128,.043);
  dot(c.shine,x+.89,15.051,z+.89,.044)
 }
 for(let k=-6;k<=6;k++){
  blk(c.coal,k*1.854+.919,15.007,-1.17,.127,.287,24.154);
  blk(c.coal,0,15.007,k*1.854-.278,24.15,.287,.128)
 }
 for(let s of [-1,1])for(let z of [-6.73,.65,6.218])chime(operatorPresent&&s<0&&z>6?-1.62:s*3.7,12.605,z,15.089,.991,6);
 chime(0,11.369,.691,15.048,1.661,8);
 // Public stair set back from the view shaft, not a scale change or a door trigger.
 part='hall:ascent';
 const base=.038,h=.164,step=.36;
 for(let i=0;i<12;i++){
  const z=-3.86-i*step,y=base+h*(i+1);
  blk(i%2?0x8e392f:0xa34330,0,(y+.016)*.5,z,6.024,y-.016,.362);
  blk(c.oak,0,y-.083,z+.18,6.034,.159,.04);
  blk(0xba5743,0,y-.015,z,5.776,.038,.362);
  for(let s of [-1,1])blk(c.brL,s*2.283,y+.002,z,.059,.011,.355);
  blk(c.brL,0,y-.012,z+.186,6.086,.032,.054);
 }
 blk(c.deep,0,.958,-10.94,12.33,1.907,5.903);
 for(let i=0;i<19;i++)blk(i%3?0xa44934:0x9e3c32,0,1.952,-8.178-.293*i,12.346,.108,.287);
 for(let s of [-1,1]){
  for(let j=0;j<=6;j++){
   const z=-3.63-.728*j,y=base+.328*j;
   rod(c.ox,s*2.915,y+.49,z,.086,.993);
   for(let d of [.199,.843])rod(c.br,s*2.915,y+d,z,.101,.062);
   if(j%3===0){
    dot(c.brL,s*2.915,y+1.084,z,.143,.166,.143);
    rod(c.coal,s*2.915,y+1.189,z,.031,.189)
   }
  }
  for(let d of [.33,.921,1.005]){
   wire(d>.99?c.brL:c.ox,[s*2.915,d,-3.63],[s*2.915,d+1.968,-7.998],d>.99?.072:.123)
  }
  blk(c.ox,s*4.424,1.05,-8.115,3.019,1.86,.198);
  blk(c.br,s*4.424,2.026,-8.115,3.019,.13,.244);
  rail(axis(X+s*4.446,-8.13,false),2.031,2.922,1.05,.44);
  rail(axis(X+s*5.692,-10.324,true,s),2.031,4.36,1.055,.386);
  // A pair of sunken spring gardens beside the through-stair; not open baths.
  blk(c.deep,s*9.487,.278,-5.819,4.821,.51,4.141);
  blk(c.pool,s*9.487,.515,-5.819,4.713,.123,4.037);
  for(let side of [-1,1]){
    blk(0xc99156,s*9.487,.507,-5.819+side*2.007,4.929,.334,.254);
    blk(0xa56844,s*9.487+side*2.367,.507,-5.819,.29,.334,3.793)
  }
  for(let j=0;j<27;j++){
   const t=sin(j*46.3),u=cos(1.91*j);
   blk(j%3?0x44877d:0xaec59b,s*9.487+t*1.492,.583,-5.82+u*1.692,.39+.363*t,.011,.035)
  }
  for(let i=0;i<6;i++){
    const x=s*(7.16+.84*i), z=-3.648;
    rod(c.ox,x,.435,z,.101,.87);
    rod(c.br,x,.818,z,.123,.073)
  }
  blk(c.coal,s*9.252,.929,-3.648,4.44,.142,.162);
  for(let j=0;j<4;j++){
    const z=-1.86+j*3.62;
    chime(s*9.116,3.226,z,3.906,.379,4);
  }
 }
 // Twin celadon canopies support an original flower-shaped medicine lantern and six stored spice caddies.
 // The face, roof curve, proportions, side shelves and rose motifs are our own.
 part='hall:apothecary';
 blk(c.coal,0,5.251,-12.478,6.726,6.52,1.822);
 blk(c.ox,0,5.539,-11.497,5.912,6.05,.24);
 for(let s of [-1,1]){
  blk(c.deep,1.293*s,6.259,-11.324,2.567,3.37,.144);
  blk(0x992627,1.293*s,6.01,-11.163,2.461,2.959,.18);
  for(let j=0;j<8;j++){
    blk(j%2?0x842523:0x902426,s*(.146+j*.294),6.009,-11.062,.27,2.949,.021)
  }
  for(let i of [-1,1])blk(c.br,s*(1.293+i*1.17),6.259,-11.041,.048,3.012,.034);
  for(let i of [-1,1])blk(c.br,s*1.293,6.259+i*1.491,-11.041,2.404,.048,.034);
  rod(c.deep,3.108*s,5.356,-11.05,.231,6.797);
  for(let y of [2.276,3.948,4.205,7.911,8.066])rod(c.brL,3.108*s,y,-11.05,.26,.113);
  rod(c.verm,2.148*s,10.403,-11.534,.171,4.907);
  for(let y of [9.505,11.293,12.745])rod(c.br,2.148*s,y,-11.534,.201,.17);
  for(let j=0;j<3;j++){
   const u=s*(2.24+.682*j);
   blk(c.ox,u,3.107,-11.33,.573,1.719,.239);
   for(let k=0;k<4;k++){
    blk(c.oak,u,2.537+k*.381,-11.181,.491,.299,.111);
    blk(c.br,u,2.564+k*.381,-11.104,.193,.026,.069);
   }
  }
  // An original split silk valance and tapering brass tiebacks.
  surface(0x72304e,14,5,(u,t)=>[X+s*(.02+2.899*u),4.43-(.612+sin(PI*u)*.354)*t+.42*(1-u)*t,-10.901+sin(PI*u*7)*.055]);
 }
 blk(c.deep,0,4.398,-11.257,7.204,.369,1.032);
 blk(c.brL,0,4.514,-10.679,7.334,.075,.174);
 blk(c.light,0,3.096,-11.18,3.513,2.018,.157);
 for(let j=-7;j<=7;j++)blk(c.deep,j*.251,3.086,-11.053,j%3?.032:.053,2.101,.035);
 for(let j=0;j<6;j++)blk(c.oak,0,2.16+j*.358,-11.049,3.577,.044,.04);
 for(let j=-1;j<=1;j++){
  const y=6.131+j*.853;
  blk(c.br,0,y,-11.011,1.196,.09,.081);
  for(let k=0;k<8;k++)dot(c.brL,.207*sin(k*tau/8),y+.207*cos(k*tau/8),-10.952,.096,.093,.049);
  dot(c.deep,0,y,-10.889,.106,.106,.054);
 }
 for(let i=0;i<2;i++){
  const lift=i?11.964:8.076,w=i?3.065:4.144;
  const ridge=(f,t,d=0)=>[X+w*f*(.925+.09*t),lift+(i?1.06:1.59)*Math.exp(-3.94*f*f)+.317*f**6-.371*t+d,-13.044+3.523*t];
  surface(i?0x37685e:0x255a4a,40,5,(f,t)=>ridge(2*f-1,t));
  for(let j=-16;j<=16;j++){
   const f=j/16;
   line(c.jade,ridge(f,0,.044),ridge(f,1,.044),.059,.059,true);
   line(c.br,ridge(f,.84,-.298),ridge(f,1,-.199),.083);
   if(j<16)for(const d of [-.366,-.263,-.14,.02]){
    line(d===-.14?c.deep:d===.02?c.moss:c.br,ridge(f,1,d),ridge(f+.0625,1,d),d===-.14?.175:.094)
   }
  }
  if(i)blk(c.ox,0,11.106,-12.044,4.556,1.419,1.22);
  else{surface(c.deep,28,2,(f,t)=>ridge(2*f-1,t,-.427));
     for(let j=-12;j<12;j++){
       const u=j/12,v=(j+1)/12;
       const z=-9.642,h=f=>ridge(f,1,-.331)[1];
       quad(j%2===0?0x74472d:0x623526,[X+w*u,7.524,z],[X+w*v,7.524,z],[X+w*v,h(v),z],[X+w*u,h(u),z])
     }
     blk(c.deep,0,7.56,-11.492,6.641,.265,3.766);blk(c.br,0,8.097,-10.242,6.621,.066,.211)}
 }
 chime(0,6.891,-10.018,7.612,.53,5);
 for(let d of [-1,1]){
  rod(c.verm,d*3.459,6.051,-10.227,.113,3.232);
  for(let h of [4.545,7.314])rod(c.brL,d*3.459,h,-10.227,.135,.18);
  wire(c.br,[d*3.459,7.297,-10.227],[d*3.108,6.627,-11.05],.11)
 }
 for(let i=-8;i<=8;i++){
  if(abs(i)<6)continue;
  rod(c.deep,i*.416,4.885,-10.794,.041,.715)
 }
 for(const d of [-1,1])blk(c.br,d*2.891,5.227,-10.794,1.103,.061,.079);
 // Sealed moon crest, entirely formed from relief.
 for(let k=0;k<8;k++){
  const a=k*PI/4;
  dot(c.brL,.263*cos(a),8.407+.263*sin(a),-9.587,.154,.154,.065)
 }
 dot(0x1e5147,0,8.407,-9.522,.193,.192,.069);
 // Rim and pin lights are shaded per architectural element; no texture/image dependency.
 for(const b of components.values())if(b.key.startsWith('hall:')){
  const floor=b.key.startsWith('hall:floor'),high=b.key.startsWith('hall:ceiling');
  for(let i=0;i<b.pos.length;i+=3){
   const x=b.pos[i]-X,y=b.pos[i+1],z=b.pos[i+2],n=b.norm[i+1],nx=b.norm[i],nz=b.norm[i+2];
   const luminance=1.08/(1+.102*x*x+.084*(y-3.35)**2+.085*(z+10.32)**2)+.743/(1+.06*x*x+.056*(y-5.07)**2+.055*(z-6.4)**2);
   const v=.588+.122*(nx+nz)+.184*n+.082*cos(.85*z)+.219*luminance;
   const emission=b.colors[i]>.935&&b.colors[i+1]>.395;
   let q=emission?1.231:floor?.74+.113*cos(.96*x)+.43*luminance:high?.897:v;
   b.colors[i]*=max(.23,q*1.073);
   b.colors[i+1]*=max(.22,q*(.937+.124*luminance));
   b.colors[i+2]*=max(.21,q*(.955+.053*n));
  }
 }
 }

 // Renderer consumes only normal meshes. Batch by construction and emission: still inspectable and CPU-compatible.
 for(const b of components.values()){
  // Broad falloff and colour bounce are baked at vertices. WebGL and CPU see the same palette.
  if(!b.lit&&!b.key.startsWith('sky')){
   const facade=b.key.startsWith('main / lower'),arcade=b.key.startsWith('main / glass'),
    deck=b.key.startsWith('bridge'),valley=b.key.startsWith('plinth'),beams=b.key.startsWith('main / gate'),
    green=b.key.startsWith('forecourt'),lobby=b.key.startsWith('main / lobby');
   for(let i=0;i<b.pos.length;i+=3){
    const x=b.pos[i],y=b.pos[i+1],z=b.pos[i+2],ny=b.norm[i+1];
    let light=1,glow=0;
    if(green)light=.49+min(.36,max(0,.016*y));
    if(valley)light=.37+max(0,.67+.027*y);
    if(arcade){light=.86+.19*max(0,ny);if(ny<-.4)light*=.73}
    if(facade){light=.57+.2*max(0,ny);glow=1.35/(1+.09*(x-X)**2+.032*(y-4.7)**2+.13*(z-17)**2)}
    if(beams||lobby){light=.68+.21*(ny+1)*.5;glow=.83/(1+.35*(y-4.2)**2+.31*(abs(x-X)-3.6)**2)}
    if(deck){light=.72+.23*max(0,ny);glow=.44*max(0,1-abs(27-z)*.096)}
    b.colors[i]*=light+glow*1.06;b.colors[i+1]*=light+glow*.52;b.colors[i+2]*=light+glow*.18;
   }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(b.norm,3));g.setAttribute('color',new T.Float32BufferAttribute(b.colors,3));g.setIndex(b.idx);
  const options={color:0xffffff,vertexColors:true,roughness:.86,side:T.DoubleSide};
  if(b.lit){options.emissive=b.source;options.emissiveIntensity=glows.get(b.source);}
  const mat=(b.key.startsWith('stoke:')||b.key.startsWith('hall:'))?new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}):new T.MeshStandardMaterial(options),m=new T.Mesh(g,mat);m.name=b.key;group.add(m);
 }
 group.updateMatrixWorld(true);
 const img='https://www.ghibli.jp/gallery/',sources=[
  {label:'美術館｜原畫集書目・內頁種類',url:'https://www.ghibli-museum-shop.jp/i/9784198100063'},
  {label:'吉卜力｜立體建造物展',url:'https://www.ghibli.jp/event/kenzo/'},
  {label:'FAZ 刊載｜仰角、挑空與格天井',url:'https://media0.faz.net/image/140709cbd4a5/w1854h1390x0y232/202102/1.7211228/festlich-erleuchtet-blick-in.webp'},
  {label:'METALOCUS 刊載｜浴區構想圖（非平面圖）',url:'https://www.metalocus.es/sites/default/files/metalocus_el-viaje-de-chihiro_21_0.jpg'},
  {label:'吉卜力 033｜花繪隔扇（不是正門大堂）',url:'https://www.ghibli.jp/gallery/chihiro033.jpg'},

  {label:'吉卜力 011｜暮色、簷下尺度與暖窗',url:img+'chihiro011.jpg'},
  {label:'吉卜力 020｜紅漆橋欄與橋板',url:img+'chihiro020.jpg'},
  {label:'013｜管線與筒體',url:img+'chihiro013.jpg'},
  {label:'014｜作業面與散礫',url:img+'chihiro014.jpg'},
  {label:'Sageder 論文圖 73｜後勤區與臨谷標高',url:'https://phaidra.ustp.at/api/object/o%3A3969/download#page=98'},
  {label:'CNC 教案 p.12–13｜工作空間、煤路與木地面',url:'https://www.normandieimages.fr/images/lyceensaucinema/20202021/DossierEnseignantLeVoyagedeChihirodeHayaoMiyazaki.pdf#page=14'},
  {label:'吉卜力｜《神隱少女》劇照集',url:'https://www.ghibli.jp/works/chihiro/'}
 ];
 // Separate abstract camera paths for a shot-by-shot visual and geometric check. No teleport from door to hall.
 function sample(t){
  t=max(0,min(1,t));const z=65.21-60.2*t,x=X-.77*cos(t*PI),y=deck(z)+1.56;
  const pitch=.065+.395*(1/(1+Math.exp(-(z-31)*.31)));
  return {t,position:[x,y,z],target:[x+(X-x)*.54,y+9*Math.tan(pitch),z-9],fov:67,near:.045,far:265};
 }
 function inspectService(t){
  const pts=[[4,17.94],[10.1,17.94],[20,17.94],[26.59,17.94],[26.59,1],[23.15,1]];
  t=max(0,min(1,t));const idx=min(pts.length-2,Math.floor(t*(pts.length-1))),a=pts[idx],b=pts[idx+1],f=t*(pts.length-1)-idx;
  const position=[a[0]+(b[0]-a[0])*f,1.56,a[1]+(b[1]-a[1])*f];
  if(idx===pts.length-2){
   // Pause and turn to the open side door, rather than ending with a close wall.
   const u=max(0,min(1,(f-.55)/.45)), blend=u*u*(3-2*u), angle=PI*(1-blend);
   return {position,target:[position[0]+3*cos(angle),1.49,position[2]-3*sin(angle)],fov:61,near:.045,far:265};
  }
  return {position,target:[b[0]+(b[0]-a[0])*.12,1.56,b[1]+(b[1]-a[1])*.12],fov:63,near:.045,far:265};
 }
 const cameras=[
  {id:'bridge',label:'橋畔仰望',position:[2.67,2.61,59.72],target:[0,16.34,11.73],fov:54,reference:sources[0].url},
  {id:'gate',label:'走近門廊',position:[3.34,3.11,38.68],target:[4,6.95,24],fov:65,reference:sources[0].url},
  {id:'front',label:'玄關・挑簷下',position:[1.67,1.71,29.72],target:[4,4.02,16.66],fov:58},
  {id:'hall',label:'暖色大廳',position:[4.46,1.58,16.23],target:[3.99,3.11,1],fov:60},
  {id:'ravine',label:'谷壁與基座',position:[-26.11,1.84,58.3],target:[-1.75,6.19,6.13],fov:65,reference:sources[1].url},
  {id:'aerial',label:'檐脊與後翼',position:[34.82,43.59,65.33],target:[-2.71,15.37,1.12],fov:52},
  {id:'service',label:'迴廊與側門',position:[27.91,1.62,3.35],target:[24.09,1.57,.76],fov:70},
 ];
 const depthAt=z=>rise*(max(0,min(18,(zTop-z)/stride+.46))+max(0,min(18,(zResume-z)/stride+.46)));
 const inRect=(x,z,x0,x1,z0,z1)=>x>=x0&&x<=x1&&z>=z0&&z<=z1;
 const clamp01=x=>max(0,min(1,x));
 function ground(x,z,zone='service'){
  if(zone==='guest'||z>26.86)return deck(z);
  if(z>=15)return 0;
  if(x>=24.76)return -depthAt(z);
  let y=-drop;
  if(x>4&&x<10.62){
   for(const [a,b,c,d] of [[4.56,10.091,-4.306,2.741],[4.19,10.434,-4.678,3.117]]){
    y+=.15*clamp01(.5+min(x-a,b-x,z-c,d-z)/.34);
   }
  }
  return y
 }
 function walkable(x,z){
  if(westPier?.walkable(x,z))return true;
  // The eastern porch, paved gallery and bell apron overlap. Use the
  // actual edges and fixtures rather than a strip along the guided path.
  if(inRect(x,z,5.58,9.86,17.35,26.25)||inRect(x,z,9.6,27.32,16.58,18.41)){
   if(x<10){
    // Brass lantern plinth and the three turned column bases.
    if(x>8.91&&z>25.63)return false; // isolated pocket behind the end post
    if(max(0,abs(x-7.65)-.395)**2+max(0,abs(z-17.06)-.395)**2<.312**2)return false;
    for(const post of [16.68,20.94,25.63])if((x-8.91)**2+(z-post)**2<.96**2)return false
   }
   if(x>11.39&&x<18.52&&z<16.83)return false; // projecting sill
   return true
  }
  if(inRect(x,z,2.18,5.73,17.3,27.49)||inRect(x,z,1.44,6.55,27.21,65.41))return true;
  if(inRect(x,z,25.52,26.88,1.50,17.89)||inRect(x,z,25.48,26.9,15.998,18.24))return true;
  if(inRect(x,z,24.19,26.855,.092,1.557))return true;
  if(inRect(x,z,9.4,24.71,.604,1.196))return true;
  if(!inRect(x,z,-3.12,9.49,-6.667,8.01))return false;
  if(inRect(x,z,-1.58,-.168,-2,-.866))return false; // open drawer sweep, including pull and the eye radius
  if(inRect(x,z,-5,4.51,-8.01,-1.183)||inRect(x,z,-4.3,-1.027,4.97,8.667))return false;
  if(inRect(x,z,4.968,7.867,-8.569,-5.368)||inRect(x,z,7.99,9.409,2.97,5.149))return false;
  for(const zc of [-5.31,6.81])if((x-5.37)**2+(z-zc)**2<.648**2)return false;
  return true
 }
 const stops=[
  {id:'bell',label:'迴廊銅鈴',action:'拉鈴',x:26.2,z:17.14,tx:25.96,tz:15.11,pitch:-.194,
   caption:'離開大堂前的迴廊，沿臨谷梯下行。暖燈標出低處入口。',radius:1.85},
  {id:'treads',label:'臨谷外梯',action:'走到爐間',x:26.2,z:13.80,tx:25.66,tz:4.2,pitch:-.591,
   caption:'梯間能俯瞰運料車與水道。低門後的管廊通往鍋爐。',radius:3.56},
  {id:'feed',label:'投煤口',action:'抬爐閘',x:-.537,z:2.072,tx:-3.65,tz:1.826,pitch:.005,
   caption:'木踏臺下方留出搬煤的走道；抬起爐閘，可以看見爐膛。',radius:2.29},
  {id:'desk',label:'工作臺',action:'開抽屜',x:-.86,z:.39,tx:-.88,tz:-2.82,pitch:.145,
   caption:operatorPresent?'藥櫃前正忙著搗藥。拉繩一落，左邊的推桿就會推出藥格。':'木臺上是座墊與藥櫃。',radius:1.65}
 ];
 const startZ=59.8;
 const knots=[
  [4,startZ,0,-1,.38],[4,31.4,0,-1,.245],[4,22.55,0,-1,.043],[4,17.758,1,-.03,.015],
  [12,17.758,1,0,.026],[22.76,17.758,1,-.111,-.05],[26.2,17.758,.03,-1,-.132],
  [26.2,17.14,-.128,-1,-.171],[26.2,15.44,-.047,-1,-.467],[26.2,13.80,-.074,-1,-.591],
  [26.33,11.25,.094,-1,-.599],[26.61,9.39,.291,-1,-.723],[26.82,8.57,.568,-1,-.922],
  [26.53,7.70,.029,-1,-.715],[26.2,4.18,-.41,-1,-.515],[26.2,2.42,-.838,-1,-.367],
  [26.2,.90,-1,-.06,-.134],[24.06,.90,-1,0,-.041],[22.21,.90,-1,0,-.052],
  [19.87,.9,-1,0,-.038],[15.51,.9,-1,0,-.014],[12.32,.9,-1,0,.014],
  [9.12,.92,-1,-.166,.023],[6.449,.94,-1,-.172,.042],[4.43,1.08,-1,-.146,.049],
  [3.12,1.41,-1,-.356,.06],[1.31,1.868,-1,0,.044],[-.537,2.072,-3.11,-.246,.005],
  [-.691,1.405,-1,-.84,.026],[-.657,.784,-.22,-1,.09],[-.86,.39,-.02,-2.91,.143]
 ];

 const cumulative=[0];for(let i=1;i<knots.length;i++){
  const [x,z]=knots[i],[x0,z0]=knots[i-1];cumulative.push(cumulative.at(-1)+Math.hypot(x-x0,z-z0,ground(x,z)-ground(x0,z0)))
 }
 const total=cumulative.at(-1),entry=cumulative[7];
 for(let i=0;i<stops.length;i++)stops[i].at=cumulative[[7,9,27,30][i]];
 function at(d){
  d=max(0,min(d,total));
  let k=cumulative.findIndex(q=>q>=d);k=max(1,k);
  const t=(d-cumulative[k-1])/(cumulative[k]-cumulative[k-1]),u=t*t*(3-2*t);
  const [x0,z0,dx,dz,w]=knots[k-1],[x1,z1,dX,dZ,W]=knots[k];
  const a=Math.atan2(dx,-dz),b=Math.atan2(dX,-dZ),da=Math.atan2(sin(b-a),cos(b-a));
  const x=x0+(x1-x0)*t,z=z0+(z1-z0)*t;
  return {x,z,y:ground(x,z)+1.56,yaw:a+u*da,pitch:w+(W-w)*u,d}
 }
 function viewpoint(p){return {position:[p.x,p.y,p.z],target:[p.x+sin(p.yaw),p.y+Math.tan(p.pitch),p.z-cos(p.yaw)],fov:68}}
 const frames=stops.map(s=>({id:s.id,label:s.label,...viewpoint(at(s.at))}));
 for(const [id,label,j]of [['landing','谷底水道',12],['apron','低處外門',16],['tunnel','暗管廊',19],['warm','木踏臺',21],['stoking','室內全景',23],['cross','工作區',25]])frames.push({id,label,...viewpoint(at(cumulative[j]))});
 frames.push({id:'window',label:'窗與煤車',position:[1.8,Y(1.56),2.57],target:[-2.5,Y(2.1),6.27],fov:68},
  {id:'upper',label:'回望外梯',position:[26.16,Y(1.56),.9],target:[26.2,Y(3.44),5.95],fov:64},
  {id:'counterside',label:'藥櫃側',position:[5.8,Y(1.86),-2.322],target:[-.82,Y(1.76),-3.8],fov:68});
 // If there is a reachable gap just alongside an obstruction, allow a gentle shoulder slide.
 // Only for travel at the service portal, balcony and the two small lower thresholds.
 // No wall or rail is removed. Never shift backwards through a barrier, nor exceed the step budget.
 function shoulder(p,ax,delta,maxOffset){
  const side=ax==='x'?'z':'x',test=(u,v)=>ax==='x'?walkable(u,v):walkable(v,u);
  const here=p[ax],q=p[side],n=here+delta;
  const speed=Math.abs(delta);
  if(speed<1e-9)return false;
  let less=true,more=true;
  for(let i=1;i<=Math.ceil(maxOffset/.012);i++){
   const step=Math.min(maxOffset,i*.012);
   for(const d of [-1,1]){
    if(d<0?!less:!more)continue;
    const v=q+d*step;
    if(!test(here,v)){if(d<0)less=false;else more=false;continue}
    if(!test(n,v))continue;
    const to=q+d*Math.min(speed,step);
    if(test(here,to)){p[side]=to;return true}
   }
   if(!less&&!more)break
  }
  return false
 }
 function move(p,dx,dz){
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.042)),hx=dx/n,hz=dz/n;
  for(let i=0;i<n;i++){
   const xx=p.x+hx,zz=p.z+hz;
   const nearGate=p.z>17.23&&p.z<19.01&&p.x>=5.4&&p.x<=10.91;
   const lowDoor=p.z>-.01&&p.z<2.16&&(p.x>23.73&&p.x<25.64||p.x>8.9&&p.x<9.97);
   const turning=p.x>24.82&&p.x<27.45&&(p.z<1.9||p.z>14.43);
   if(Math.abs(hx)>Math.abs(hz)&&(nearGate||lowDoor)&&!walkable(xx,p.z)&&shoulder(p,'x',hx,.639))continue;
   if(Math.abs(hz)>Math.abs(hx)&&turning&&!walkable(p.x,zz)&&shoulder(p,'z',hz,.696))continue;
   if(walkable(xx,p.z))p.x=xx;
   if(walkable(p.x,zz))p.z=zz;
  }
  p.y=1.56+ground(p.x,p.z);
  return p
 }
 const motions={};
 for(const o of group.children)if(o.name.startsWith('stoke:act:')){
  const key=o.name.split(' |')[0].slice(10),p=o.geometry.attributes.position;
  (motions[key]??=[]).push([p,p.array.slice(),o])
 }
 function apply(key,t){
  for(const [p,base,o] of motions[key]||[]){
   for(let i=0;i<base.length;i+=3){
    if(key==='desk')p.array[i+2]=base[i+2]+.394*t;
    if(key==='feed')p.array[i+1]=base[i+1]+1.185*t;
    if(key==='bell')p.array[i+1]=base[i+1]-.136*t;
   }
   p.needsUpdate=true;o.geometry.boundingSphere=null
  }
 }
 return {group,title:'山峽湯屋・迴燈廳',sources,cameras:[...frames,...cameras],deck,sample,inspectService,
  primitiveCount,sockets,stops,move,walkable,at,total,entry,knots,cumulative,ground,viewpoint,apply,motions};


}
