import {stockLayouts} from './stock-envelope.mjs.js';
// Assembly space is in metres in the parked hull's frame. This measured
// envelope bounds the W1 transform sweep of 214 stock pieces (including
// the telescoping workshop), not a berth-centred 29 m square.
const hull=[
 [-14.78,-8.55],[-2.78,-13.48],[2.85,-13.48],[16.15,-5.72],[16.53,-5.26],
 [16.53,2.45],[6.25,7.19],[4.96,7.19],[-6.38,6.04],[-11.52,2.36],
 [-14.78,-2.31]
];
const UNIT=1.5,ROUGH=.115,MAX_SLOPE=.31,MAX_RISE=5.2;
const {abs,max,min,hypot}=Math;
export const stockReach=44;
const dry=p=>p!=null&&!(p.water!=null&&p.y<p.water-.005);
const mix=(a,b,t)=>a+(b-a)*t;
const key=(x,z)=>x+','+z;
function inside(x,z){return hull.every(([u,v],i)=>{
 const [U,V]=hull[(i+1)%hull.length];return (U-u)*(z-v)-(V-v)*(x-u)>=-1e-5;
})}
const sampling=[];
for(const [i,[a,b]] of hull.entries()){
 const [x,z]=hull[(i+1)%hull.length],n=Math.ceil(hypot(x-a,z-b)/1.05);
 for(let i=0;i<n;i++)sampling.push([mix(a,x,i/n),mix(b,z,i/n)]);
}
for(let x=-15;x<17;x+=UNIT)for(let z=-13.5;z<7.2;z+=UNIT)
 if(inside(x,z))sampling.push([x,z]);

// A continuous ground field under the real release fan. A small slope is
// not a missing floor. Conversely, a floor at the centre cannot replace
// the ground beneath the outermost beam or a wall cutting across the fan.
export function locateStock({ground,solid,full,u=0,v=0}){
 if(!full(u,v))return {why:'ground'};
 const cache=new Map();
 function h(x,z){
   const k=key(x,z);
   if(cache.has(k))return cache.get(k);
   const p=ground(x,z);
   const n=dry(p)&&abs(p.localY)<=MAX_RISE?p.localY:NaN;
   cache.set(k,n);return n;
 }
 const centre=h(u,v);
 if(!Number.isFinite(centre))return {why:'ground'};
 function sheet(x,z){
   const i=Math.floor(x/UNIT)*UNIT,j=Math.floor(z/UNIT)*UNIT,a=(x-i)/UNIT,b=(z-j)/UNIT;
   const Y=[h(i,j),h(i+UNIT,j),h(i,j+UNIT),h(i+UNIT,j+UNIT)];
   if(!Y.every(Number.isFinite))return null;
   const [A,B,C,D]=Y;
   return {y:mix(mix(A,B,a),mix(C,D,a),b),dx:mix(B-A,D-C,b)/UNIT,dz:mix(C-A,D-B,a)/UNIT};
 }
 function plan({cells,stroke}){
   let incline=false;
   for(const [x,z] of sampling){
     // The shorter workshop guide has a verified smaller rear sweep.
     if(z< -13.48+stroke)continue;
     const U=x+u,V=z+v,Y=h(U,V);
     if(!Number.isFinite(Y))return {why:'edge'};
     const s=sheet(U,V);
     // At the fall fan's edge use an inward tangent rather than extending
     // the coarse floor grid into a void where no stock can land.
     const d=.42,blend=s??{
       y:Y,dx:(Y-h(U-Math.sign(x)*d,V))/((Math.sign(x)||1)*d),
       dz:(Y-h(U,V-Math.sign(z)*d))/((Math.sign(z)||1)*d)
     };
     if(!Number.isFinite(blend.dx)||!Number.isFinite(blend.dz))return {why:'edge'};
     if(abs(blend.y-Y)>ROUGH||hypot(blend.dx,blend.dz)>MAX_SLOPE)return {why:'rough'};
     incline ||= abs(Y-centre)>.095;
   }
   for(const [x,z,lo,hi,g] of cells){
     const U=x+u,V=z+v,p=ground(U,V),edge=.43*g;
     if(!dry(p)||![-edge,edge].every(a=>[-edge,edge].every(b=>Number.isFinite(h(U+a,V+b)))))
       return {why:'edge'};
     const bottom=incline?max(0,lo-.82):max(0,lo-.12);
     const top=hi+(incline?1.05:.22),radius=g*.73+(incline?.39:.04);
     if(solid({...p,y:p.y+bottom},radius,max(.15,top-bottom)))return {why:'wall'};
   }
   return {why:'',incline,stroke};
 }
 const nominal=plan(stockLayouts[0]);
 const selected=nominal.why==='edge'||nominal.why==='wall'?plan(stockLayouts[1]):nominal;
 if(selected.why)return nominal;
 // Validate the ordinary compact chassis's first steps. It retains the
 // usual drive, hatch protection and player controls after it clears the
 // heap. Failure really is a wall/drop; a compass direction is never a
 // separate condition.
 const plane=(x,z)=>{
   const r=sheet(x,z);
   if(r)return r;
   const Y=h(x,z);
   if(!Number.isFinite(Y))return {y:centre,dx:0,dz:0};
   const d=.3,k=h(x-d,z),l=h(x+d,z),m=h(x,z-d),n=h(x,z+d);
   const dx=Number.isFinite(k+l)?(l-k)/(2*d):Number.isFinite(l)?(l-Y)/d:Number.isFinite(k)?(Y-k)/d:0;
   const dz=Number.isFinite(m+n)?(n-m)/(2*d):Number.isFinite(n)?(n-Y)/d:Number.isFinite(m)?(Y-m)/d:0;
   return {y:Y,dx,dz};
 };
 return {...selected,plane:selected.incline?plane:null};
}

const cross=([a,b],[c,d],[x,z])=>(c-a)*(z-b)-(d-b)*(x-a);
function cloud(points){
 const edge=list=>{
   const out=[];
   for(const p of list){
     while(out.length>1&&cross(out.at(-2),out.at(-1),p)<=0)out.pop();
     out.push(p);
   }
   return out.slice(0,-1);
 };
 points.sort(([x,z],[u,v])=>x-u||z-v);
 return [...edge(points),...edge(points.reverse())];
}
// The broad-phase of the magnetic transit. The Hermite/polar guides can
// swing a roof around the chassis, so a single ray to the driver is not
// enough. Reserve the fan from the stock envelope through the receiver's
// lateral sockets. It can cross a narrow creek in the air but not a wall.
export function pullCorridor(u,v,{ground,solid,reference,anchorY,sky}){
 const len=hypot(u,v),slices=Math.ceil(len/2);
 // The 44 m sensor limits initiation. While parts follow, permit more
 // movement on the same continuous stratum without drawing across zones.
 if(len>96)return false;
 if(slices===0)return true;
 let prev=reference,low=prev,high=prev;
 for(let j=slices;j>=0;j--){
   const a=j/slices,p=ground(u*a,v*a,prev);
   if(!dry(p)||abs(p.y-prev)>1.2)return false;
   if(j>2&&j<slices-2&&solid(p,1.56,15.10))return false;
   prev=p.y;low=min(low,prev);high=max(high,prev);
 }
 // Short sky capture stays in the small physical deck already tested by
 // the stock and full support probes. The raw city clearance still owns
 // longer flights; the path cannot cross the interior threshold.
 if(len<16)return true;
 const rad=min(14.8,7.3+.16*max(0,len-17));
 const goal=Array.from({length:16},(_,i)=>[u+rad*Math.sin(i*Math.PI/8),v+rad*Math.cos(i*Math.PI/8)]);
 const rim=cloud([...hull,...goal]);
 const X=Math.min(...rim.map(([x])=>x)),Y=Math.min(...rim.map(([,z])=>z));
 const A=Math.max(...rim.map(([x])=>x)),B=Math.max(...rim.map(([,z])=>z));
 const stride=2.35;
 for(let x=Math.floor(X/stride)*stride;x<=A+stride*.5;x+=stride)
  for(let z=Math.floor(Y/stride)*stride;z<=B+stride*.5;z+=stride){
   if(!rim.every((p,i)=>cross(p,rim[(i+1)%rim.length],[x,z])>=-1.57*hypot(p[0]-rim[(i+1)%rim.length][0],p[1]-rim[(i+1)%rim.length][1])))continue;
   // Source and target tests are stricter at the ground contact. For a
   // travelling part only the airspace between them remains relevant.
   const d=hypot(u-x,v-z),near=inside(x,z)||d<5.1;
   const ref=ground(x,z,anchorY+(reference-anchorY)*min(1,hypot(x,z)/len));
   if(!ref)continue;
   const at={...ref,y:max(ref.y,low)+(near?.13:1.05)};
   if(solid(at,2.04,14.2+high-max(ref.y,low)))return false;
  }
 return true;
}

// The game's regular HUD can use the same specific interlock reasons in
// Japanese and Chinese without teaching a second control scheme.
const jaAssembly={
 '小堡展開會卡到旁邊的障礙。把大堡移到附近空地，停穩再按 E。':'障害物が近く、小さな城を広げられません。大きな城を近くの開けた場所へ移し、停まってから E を押してください。',
 '這裡有小堡的足場，但沒有大堡的淨空。回到散件旁的開闊處，再拼回大堡。':'小さな城の足場はありますが、大きな城には狭すぎます。部品のそばの開けた場所で組み直してください。',
 '請讓小堡回到地面，再按 E 拼回。':'地面に戻ってから、E で組み直してください。',
 '這裡的池沿或障礙物會卡住小堡。可先起飛，降到旁邊的開闊處再拆。':'池の縁や障害物で小さな城が動けません。離陸して近くの開けた場所に降りてから分解してください。',
 '找不到穩固的落腳處。換到平坦空地，再拆小堡。':'安定した足場がありません。広い平地へ移動してから分解してください。',
 '先駛上岸，停穩後再拆小堡。':'岸に上がって停まってから、小さな城に分けてください。',
 '先降落停穩，再拆小堡。':'着陸して停まってから、小さな城に分けてください。',
 '堡身旁有障礙，零件展不開。請退到空地再拆。':'城のそばに障害物があり、部品を広げられません。開けた場所へ戻ってください。',
 '請停在能支撐大堡的乾地再拆堡。':'大きな城を支えられる乾いた地面で、分解してください。',
 '散件會越過岸邊或斷崖。往較寬的地面移動再拆堡。':'部品が水辺や崖に落ちます。広い地面に移動してから分解してください。',
 '地面有落差，散件無法穩定落地。請換到平緩處。':'段差があり、部品を安全に置けません。緩やかな場所へ移動してください。',
 '散件會撞到牆或樹。移到旁邊的空地再拆堡。':'部品が壁や木に当たります。近くの空き地へ移動してから分解してください。',
 '先停穩大堡，再按 E 拆開。':'大きな城を停めてから、E で分解してください。',
 '大堡需要完整的乾地支撐。往開闊處移動，再按 E。':'大きな城を支えられる広い乾いた場所へ移動して、E を押してください。',
 '回收路線被地形擋住了。繞到散件同一側，再按 E。':'部品との間に障害物があります。部品と同じ側へ回り込んでから、E を押してください。',
 '靠近散件後，按 E 拼回。':'部品に近づいて、E で組み直してください。',
 '那一側沒有重組淨空，請換個方向。':'その側には組み直す空間がありません。別の方向へ進んでください。',
 '目前不能拼回大堡':'今は大きな城に戻せません。',
 '城堡尚未停穩':'城がまだ止まっていません。',
 '城堡還無法分離':'まだ城を分解できません。',
 '嘴邊沒有安全落腳處。轉向旁邊的乾地再下堡':'口の先に安全な足場がありません。近くの乾いた地面に向きを変えてください。',
 '先駛回乾地再下堡':'乾いた地面に戻ってから降りてください。',
 '等四腳踩穩再下堡':'四本の脚が止まってから降りてください。',
 '先把小堡停回可承重的區域':'小さな城を支えられる場所に停めてください。',
 '斜坡太陡，請先找平地':'斜面が急です。平らな場所を探してください。',
 '踏腳處不是乾燥平地':'はしごの先が濡れているか、足場がありません。',
 '左側艙門打不開，請讓開牆或散件':'左の扉が障害物に当たります。壁や部品から離れてください。',
 '末階與地面高低差過大，請換個方向':'最後の踏み板と地面に段差があります。向きを変えてください。',
 '落腳點不夠平坦':'はしごの先が平らではありません。',
 '旁邊有水或地面擋住踏梯':'水か地面がはしごの進路をふさいでいます。',
 '踏梯遇到機腳，請換位置':'はしごが城の脚に当たります。場所を変えてください。',
 '左側踏梯會碰到牆、地形或物件，請轉向再試':'左側のはしごが障害物に当たります。向きを変えてください。',
 '落腳路線被散件擋住':'足元を部品がふさいでいます。',
 '鐵梯掃到地形':'はしごが地面に当たります。',
 '鐵梯掃到機件':'はしごが城の部品に当たります。',
 '鐵梯掃到機腳或散件':'はしごが城の脚か散らばった部品に当たります。',
 '折疊踏板會碰到地面':'折りたたみ踏み板が地面に当たります。',
 '折疊踏板會碰到機腳、牆或散件':'折りたたみ踏み板が障害物に当たります。',
 '側梯前有障礙或落差。請繞到踏板前再登堡。':'はしごの前に障害物か段差があります。踏み板の正面に回ってください。'
};
export function miniAssemblyHint(text,lang){
 if(!text)return '';
 if(lang!=='ja')return text;
 const range=/^再靠近散件約 (\d+) 公尺，按 E 拼回。$/.exec(text);
 return range?'部品にあと約 '+range[1]+' m 近づき、E で組み直してください。':jaAssembly[text]??text;
}
