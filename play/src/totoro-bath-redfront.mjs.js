// The short Bathhouse passage already sits in this grassy cut. Its outdoor
// screen echoes the old red forest gate without copying its room, role or
// scale. All meshes are dressed onto existing bank/field surfaces.
const {sin,cos,hypot,abs,min,max,PI}=Math;
const soft=(a,b,x)=>{const t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
export function bathMeadowGround(T) {
 const fine=new T.Color(),ochre=new T.Color(0x827d60),olive=new T.Color(0x69784c),
 moss=new T.Color(0x536d4f),mud=new T.Color(0x716847);
 return (x,y,z,rgb,j)=>{
  const u=2843.8-z,s=x+393.6;
  if(y<3||u<-68||u>73||s<-27||s>126)return;
  const margin=(1-soft(38,71,abs(u)))*soft(-27,-2,s)*(1-soft(99,126,s));
  const rough=.53+.27*sin(.095*s+.23*u)+.165*cos(.176*u-.12*s);
  const lead=1-soft(1.9,5.5,abs(u-.45*sin(s*.19)))*.93;
  const hill=soft(-2,18,s)*(1-soft(32,67,abs(u)));
  const radii=soft(2.9,10.5,hypot(s+18.4,u-1.8)-7.72);
  fine.copy(olive).lerp(moss,.13+.28*rough+.19*hill);
  fine.lerp(ochre,.33*(1-rough)*(1-hill*.44));
  fine.lerp(mud,.33*hill*(.40+.59*rough));
  const k=margin*lead*radii*(.22+.58*hill)*(.65+.35*rough);
  rgb[j]+=(fine.r-rgb[j])*k;rgb[j+1]+=(fine.g-rgb[j+1])*k;rgb[j+2]+=(fine.b-rgb[j+2])*k;
 };
}
export function mountedBathFront(T,group,ground,skin) {
 const p=[],col=[],idx=[],ink=new T.Color();
 const trunks=[],foliage=[];
 const shapeTone=[0xa15c46,0x9b5945,0x9b5844,0xab624b,0xa4604b,0x985743];
 const grit=[0x746b59,0x7d735d,0x877864,0x6a6354];
 const bark=[0x524d39,0x4a5038,0x505039,0x5d523d];
 const leaves=[0x4f704e,0x557450,0x5f7951,0x607d54,0x6a825b,0x627b4f];
 let seed=2963881;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const choose=a=>a[(rand()*a.length)|0];
 function face(h,w,...vs){const i=p.length/3;ink.setHex(h).multiplyScalar(w);
  for(const [x,y,z] of vs){p.push(x,y,z);col.push(ink.r,ink.g,ink.b);}
  for(let j=2;j<vs.length;j++)idx.push(i,i+j-1,i+j);
 }
 // Render the existing open curve: the front wall starts outside its old
 // shoulders and above original headroom, not inside the walking cylinder.
 const roofline=u=>2.76+.29*(1-soft(1.8,3.8,abs(u)))+.043*sin(u*2.91);
 const zf=-.248;
 function block(u,v,a,b,s,d,h,w=1){if(b<=a)return;
  face(h,w*.94,[u,a,s],[v,a,s],[v,b,s],[u,b,s]);
  face(h,w*1.10,[u,b,s],[v,b,s],[v,b,d],[u,b,d]);
  face(h,w*.74,[u,a,d],[u,a,s],[u,b,s],[u,b,d]);
  face(h,w*.83,[v,a,s],[v,a,d],[v,b,d],[v,b,s]);
 }
 for(const sign of [-1,1]){
  // Four roughly hewn footing courses follow the actual traverse grade.
  for(let i=0;i<5;i++){
   const a=1.53+i*.40+(i%2)*.02,b=a+.425,k=sign===1?a:-b,j=sign===1?b:-a;
   const g=ground(sign*(a+b)*.50,zf);
   for(let row=0;row<3;row++){
    const y=g-.046+row*.236;
    block(k,j,y,y+.224,zf-.01-row*.008,.36,choose(grit),1.02-.064*row);
   }
  }
  const lower=ground(sign*2.56,zf)+.627;
  const start=1.47,end=3.66;
  // Irregular horizontal courses with rounded flint corners: a continuous
  // retaining wall, not a second row of vertical stand-alone planks.
  for(let j=0;j<7;j++){
   let d=start;
   for(let i=0;i<9&&d<end;i++){
    const next=min(end,d+(i===0?.37+.14*(j%2):.48+.25*rand())),n=(d+next)*.5;
    const k=sign===1?d:-next,v=sign===1?next:-d;
    const y=lower+j*.318+.003*sin(j*13.1+i*.37);
    block(k,v+.002,y,min(y+.315,roofline(n)),zf+.023+rand()*.008,.62,choose(shapeTone),.94+.087*rand());
    d=next;
   }
  }
  const X=sign*2.58, base=lower+.30, spring=1.64, P=(a,r)=>[X+r*cos(a),spring+r*sin(a),zf-.022];
  const cavity=[ [X-.40,base,zf-.022],[X+.40,base,zf-.022], ...Array.from({length:9},(_,i)=>P(i*PI/8,.40)) ];
  // Paint and stone edging share the wall plane. A recess is not a false
  // opening: the solid brown shallow backing and sill remain visible.
  face(0x724d3b,.91,...cavity);
  for(let i=0;i<9;i++){
   const a=(i+.018)*PI/9,b=(i+.98)*PI/9,O=(q,r)=>[X+r*cos(q),spring+r*sin(q),zf-.057];
   face(choose([0xa57358,0xa87859,0x94664f]),.94+.15*rand(),O(a,.407),O(a,.472),O(b,.472),O(b,.407));
  }
  block(X-.475,X+.475,base-.08,base+.031,zf-.08,.18,0x937454,.91);
  for(const u of [X-.465,X+.407])block(u,u+.061,base,spring,zf-.056,.14,0x9e6d52,.90);
  // Water marks are subtle small irregular shapes in the washed clay.
  for(let i=0;i<21;i++){
   const u=sign*(1.62+1.91*rand()),y=lower+.16+rand()*1.68;
   if(abs(u-X)<.54&&y<spring+.52&&y>base-.16)continue;
   const w=.014+.041*rand(),h=.038+.135*rand();
   face(choose([0x9b6650,0xa36c54,0x936650]),.96+.072*rand(),[u-w,y,zf-.006],[u+w,y+.16*h,zf-.006],[u+w*.34,y+h,zf-.006],[u-w*.72,y+h*.60,zf-.006]);
  }
 }
 // A single sealed dark lintel closes the sky slivers on the C1-style
 // cap. The masonry arch and original foot opening remain untouched.
 block(-3.63,3.63,2.705,2.915,zf-.043,.68,0x645648,.95);
 const surround=x=>1.51+1.074*Math.sqrt(max(0,1-(x/1.274)**2));
 for(let j=0;j<28;j++){
  const a=-1.53+j*3.06/28,b=-1.53+(j+1)*3.06/28;
  face(0x895b48,.93+.079*sin(j*.85),[a,surround(a),-.157],[b,surround(b),-.157],[b,2.907,-.157],[a,2.907,-.157]);
 }
 for(let i=-12;i<12;i++){
  const a=i*.30,b=a+.305,t=roofline((a+b)*.50);
  const under=abs((a+b)*.50)<1.44?2.905:2.81;
  block(a,b,under,t-.05,zf+.013,.72,choose(shapeTone),.88+.17*rand());
  // Small dark tile courses set this apart from bright plaster. The roof
  // itself sinks into the low leafy earth cut, not a second building.
  for(let j=0;j<3;j++){
   const s=zf-.11+j*.46,y=t+.044+j*.055;
   block(a-.022,b+.018,y-.031,y+.070,s,s+.52,choose([0x52595b,0x59615d,0x585955,0x625f53]),.88+.18*rand());
  }
 }
 // Plant the three framing trunks inside the *existing* blocked apron
 // (1.35<abs(u)<3.30, .16<s<8.43) and really seat them in the turf banks.
 // No tall objects pretending to block movement on the open field.
 function lobe(x,z,y,w,h,colour,k) {
  foliage.push([x,y-h*.14,z,w,h*1.04,w*.92,colour,k]);
  // Keep the later trunk positions and collision exactly reproducible.
  for(let i=0;i<7;i++){rand();if(h>.85)rand();rand();}

 }
 for(const [u,s,H,R,dir] of [[2.78,3.3,7.2,.25,1],[-2.92,5.1,9.8,.28,-1],[-2.82,7.9,7.8,.19,1]]){
  const y=skin(u,s)-.052;
  const ring=(a,h,r)=>[u+cos(a)*r+dir*.56*(h/H)**1.18,y+h,s+sin(a)*r+.237*h/H];
  for(let i=0;i<7;i++){
   const a=i*2*PI/7,b=(i+1)*2*PI/7;
   face(choose(bark),.82+.24*rand(),ring(a,0,R),ring(a,H*.68,R*.57),ring(b,H*.68,R*.57),ring(b,0,R));
   face(choose(bark),.82+.24*rand(),ring(a,H*.68,R*.57),ring(a,H*.96,R*.11),ring(b,H*.96,R*.11),ring(b,H*.68,R*.57));
  }
  for(let i=0;i<10;i++){
   const a=i*2.39996,w=1.12+rand(),rad=.52+1.48*rand();
   lobe(u+cos(a)*rad+dir*.39,s+sin(a)*rad,y+H*(.57+i/25),w,1.19+rand()*.52,choose(leaves),a);
  }
 }
 // These later-succession trees belong spatially to the same open
 // meadow. They are outside the open landing/ladder/stone lane and each
 // reports the exact solid visible lower trunk, never a crown-sized wall.
 // Two offset groves leave walks between them and a widening wild edge.
 const groves=[
  [-11.8,22.3,7.2,.35],[-18.2,14.8,8.3,.45],[-20.7,31.4,10.8,.48],[-32.6,20.9,12.8,.52],
  [-44.3,32.1,11.3,.51],[-38.7,44.2,13.4,.61],[-52.5,43.1,9.2,.37],[-57.7,56.2,11.7,.46],
  [-31.3,59.4,12.4,.51],[-43.7,71.3,13.1,.56],[-62.2,79.7,11.6,.48],[-25.2,68.6,8.7,.35],
  [11.5,18.9,6.5,.30],[14.7,30.2,10.1,.43],[23.9,25.7,11.6,.55],[24.5,38.9,12.5,.58],
  [33.4,44.3,12.1,.46],[43.3,30.9,9.5,.39],[43.9,50.3,12.8,.56],[33.1,60.6,11.9,.49],
  [54.1,63.2,13.2,.57],[60.9,76.5,12.1,.47],[49.0,80.0,10.6,.42],[64.1,89.2,12.4,.58],
  [27.1,73.2,10.2,.43],[36.3,88.0,9.6,.39],[50.6,98.1,12.4,.53],
 ];
 for(const [u,s,H,R] of groves){
  const y=ground(u,s)-.063,rot=rand()*2*PI,Ax=cos(rot)*.54,Az=sin(rot)*.71;
  const ring=(a,t,r)=>[u+cos(a)*r+Ax*t*t,y+H*t,s+sin(a)*r+Az*t*t];
  const lower=.14,high=.78;
  trunks.push({u,s,y,H,r:R,Ax,Az});
  for(let i=0;i<8;i++){
   const a=i*PI/4+rot,b=(i+1)*PI/4+rot;
   face(choose(bark),.79+rand()*.21,ring(a,0,R),ring(a,lower,R*.79),ring(b,lower,R*.79),ring(b,0,R));
   face(choose(bark),.83+rand()*.24,ring(a,lower,R*.79),ring(a,high,R*.47),ring(b,high,R*.47),ring(b,lower,R*.79));
   // Only above the (solid) trunk collision does a thin branch cantilever.
   face(choose(bark),.83+rand()*.24,ring(a,high,R*.47),ring(a,.99,R*.08),ring(b,.99,R*.08),ring(b,high,R*.47));
   const rootH=ground(u+cos(a)*R*1.7,s+sin(a)*R*1.7);
   face(choose(bark),.87,ring(a,0,R),ring(a,.05,R*.67),[u+cos(a)*R*1.7,rootH+.028,s+sin(a)*R*1.7]);
  }
  for(let i=0;i<9;i++){
   const q=rot+i*2.39996,w=H*(.121+.083*rand()),D=H*(.032+.142*rand());
   const k=.53+i*.051;
   lobe(u+cos(q)*D+Ax*k,s+sin(q)*D+Az*k,y+H*k,w,.87+H*(.084+.022*rand()),choose(leaves),q);
  }
 }
 const trunkBlocked=(u,y,s,r=.30,h=1.74)=>{
  if(u< -64-r-.75||u>66+r+.75||s<14-r-.75||s>99+r+.75)return false;
  return trunks.some(t=>{
   if(hypot(u-t.u,s-t.s)>r+t.r+.56)return false;
   const A=max(0,(y-t.y)/t.H),B=min(.78,(y+h-t.y)/t.H);
   if(A>=B)return false;
   return [A,(A+B)*.5,B].some(k=>{
    const a=k<.14?0:.14,b=k<.14?.14:.78,q=(k-a)/(b-a);
    const bend=a*a+(b*b-a*a)*q;
    const tube=(k<.14?1-.21*q:.79-.32*q)*t.r*.9238796;
    return hypot(u-t.u-t.Ax*bend,s-t.s-t.Az*bend)<r+tube;
   });
  });
 };
 // Scattered coppice and ferns remain below knee height on real slopes.
 // Let their densities build in the lateral hillside, not form an
 // artificial repeated fence alongside the road.
 const hedgePockets=[
  [-7,  7, 4.8,8,24], [7.0, 6,4.8,9,23], [-12, 19,10,17,39], [14, 15,10,14,42],
  [-24,29,12,16,39], [25,31,14,23,48], [-36,47,19,27,53], [41,54,23,25,57],
  [-51,72,22,24,45], [50,81,22,24,42], [-61,93,23,27,32], [59,103,18,20,24]
 ];
 for(const [x,z,a,b,n] of hedgePockets)for(let i=0;i<n;i++){
  const q=rand()*2*PI,r=Math.sqrt(rand()),u=x+cos(q)*a*r,s=z+sin(q)*b*r;
  if(abs(u)<4.1||hypot(u-1.8,s+18.4)<8.85||s<.9)continue;
  const y=ground(u,s)-.014,h=.16+.29*rand();
  if(i%5!==0){
   const l=.27+rand()*.55;
   lobe(u,s,y+h*.20,l,h,choose(leaves),q);
  }else for(let j=0;j<3;j++){
   const k=q+j*2*PI/3,w=.20+.22*rand(),v=[cos(k)*w,sin(k)*w];
   face(choose(leaves),.93,[u,y,s],[u+v[0],y+h,s+v[1]],[u+v[0]*1.6,y+h*.45,s+v[1]*1.6]);
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();
 const object=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.94,flatShading:true,side:T.DoubleSide}));
 object.name='Meadow into faded gate / real rooted shoulder';object.castShadow=true;object.receiveShadow=true;
 group.add(object);
 return {object,trunkBlocked,foliage,trunks};
}
