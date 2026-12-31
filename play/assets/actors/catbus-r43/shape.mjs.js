const {hypot,min,max,sin,cos,sqrt,abs,pow,PI,asin,floor,round,ceil,exp}=Math;
const clip=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const ease=(a,b,x)=>{const t=clip((x-a)/(b-a));return t*t*(3-2*t)};
function meshof(pos,idx,ink,shade){
 const verts=Float32Array.from(pos),index=Uint32Array.from(idx),normal=new Float32Array(verts.length);
 let vol=0;
 for(let i=0;i<idx.length;i+=3){
  const a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3;
  vol+=verts[a]*(verts[b+1]*verts[c+2]-verts[b+2]*verts[c+1])+verts[a+1]*(verts[b+2]*verts[c]-verts[b]*verts[c+2])+verts[a+2]*(verts[b]*verts[c+1]-verts[b+1]*verts[c]);
 }
 if(vol<0)for(let i=0;i<index.length;i+=3)[index[i],index[i+2]]=[index[i+2],index[i]];
 for(let i=0;i<index.length;i+=3){
  const a=index[i]*3,b=index[i+1]*3,c=index[i+2]*3;
  const bx=verts[b]-verts[a],by=verts[b+1]-verts[a+1],bz=verts[b+2]-verts[a+2],
        cx=verts[c]-verts[a],cy=verts[c+1]-verts[a+1],cz=verts[c+2]-verts[a+2];
  const x=by*cz-bz*cy,y=bz*cx-bx*cz,z=bx*cy-by*cx;
  for(let j=i;j<i+3;j++){const k=index[j]*3;normal[k]+=x;normal[k+1]+=y;normal[k+2]+=z}
 }
 for(let k=0;k<normal.length;k+=3){
  const n=1/max(1e-12,hypot(normal[k],normal[k+1],normal[k+2]));normal[k]*=n;normal[k+1]*=n;normal[k+2]*=n;
 }
 return {verts,index,normal,ink:Float32Array.from(ink),shade:Float32Array.from(shade)};
}

function study(){
 const all=[];
 // Closed pole-to-pole shape with freely varying axis, radii, contour.
 function wrap(name,n,bands,fn,color){
   const pts=[],tri=[],albedo=[];let prev;
   for(let j=0;j<=bands;j++){
    const v=j/bands,cnt=(j===0||j===bands)?1:n,ring=[];
    for(let i=0;i<cnt;i++){
     const a=2*PI*i/n,[x,y,z,c]=fn(a,v);
     ring.push(pts.length/3);pts.push(x,y,z);
     albedo.push(...(c||color));
    }
    if(prev)for(let i=0;i<n;i++){
     const a=prev[i%prev.length],b=prev[(i+1)%prev.length],c=ring[i%cnt],d=ring[(i+1)%cnt];
     if(a!==b)tri.push(a,b,c);if(c!==d)tri.push(c,b,d)
    }
    prev=ring
   }
   const o=meshof(pts,tri,[],[]);o.name=name;o.rgb=Uint8Array.from(albedo);all.push(o);return o
 }
 const tube=(name,sample,radius,color,segments=16,sides=9)=>{
   const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
   const unit=a=>{const l=hypot(...a);return a.map(x=>x/l)};
   const p0=sample(0),p1=sample(1),helper=abs(p1[1]-p0[1])>abs(p1[0]-p0[0])?[1,0,0]:[0,1,0];
   const rows=Array.from({length:segments+1},(_,i)=>{
    const t=i/segments,p=sample(t),a=sample(max(0,t-.0001)),b=sample(min(1,t+.0001));
    const v=unit(b.map((x,j)=>x-a[j])),ex=unit(cross(v,helper)),ey=unit(cross(v,ex));
    return [p,ex,ey,radius(t)]
   });
   return wrap(name,sides,segments,(a,v)=>{
    const [p,x,y,r]=rows[round(v*segments)];return p.map((b,i)=>b+r*(cos(a)*x[i]+sin(a)*y[i]))
   },color)
 };

 const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t),dim=(c,t)=>c.map(x=>clip(round(x*t),0,255)),
       power=(x,n)=>Math.sign(x)*abs(x)**n,line=(a,b,t)=>a+(b-a)*t,
       ochre=[231,175,103],um=[123,80,59],umber=[110,69,49],dark=[51,35,30],cream=[255,244,213],
       salmon=[225,115,84],slate=[101,89,85],light=[255,222,114],char=[41,29,26];
 function spline(nodes,u){
  const k=clip(floor(u),0,nodes.length-2),f=clip(u-k),a=nodes[max(k-1,0)],b=nodes[k],c=nodes[k+1],d=nodes[min(k+2,nodes.length-1)];
  return a.map((x,i)=>b[i]+.5*f*(c[i]-x+f*(2*x-5*b[i]+4*c[i]-d[i]+f*(-x+3*b[i]-3*c[i]+d[i]))))
 }
 function oval(name,p,r,color,n=24,bands=14,e=1,tilt=0){
  return wrap(name,n,bands,(a,v)=>{
   const c=power(sin(v*PI),e),x=r[0]*c*power(sin(a),e),z=r[2]*c*power(cos(a),e),y=-r[1]*power(cos(v*PI),e);
   return [p[0]+x*cos(tilt)-y*sin(tilt),p[1]+y*cos(tilt)+x*sin(tilt),p[2]+z]
  },color)
 }
 // One welded, double-walled shell. Each of 18 openings has an actual rounded tunnel.
 {
  const plan=[[0,2.44],[1.059,2.184],[1.322,1.651],[1.412,.97],[1.443,.183],[1.441,-.651],[1.396,-1.427],[1.326,-2.149],[1.087,-2.735],[0,-3.097]];
  const ctrl=[[-plan[1][0],plan[1][1]],...plan,[-plan[8][0],plan[8][1]]];
  const pos=[],indices=[],rgb=[],map=new Map();
  const point=(p,f,d=0)=>{
   const ap=abs(p),[qx,qz]=spline(ctrl,ap+1),r=(f<.000001||f>.999999)?0:max(0,sin(PI*f))**.465;
   const arch=.077*cos((ap-4.63)*.89),l=.42,h=.81,
      base=.621+3.483*f+((.145-.254*f)*cos(.766*ap)+arch)*r**3,
      y=base+d*(.571*(1-ease(.001,l,f))-.169*ease(h,1,f)),z0=-.325;
   const x=(p<0?-qx:qx)*r**.717*(1.049-.043*f+.008*sin(f*PI*2)-.127*d),
         z=z0+(qz-z0)*r**.438*(1.065-.086*f-.064*d),
         edge=.004*sin(82*f+38*p)+.003*cos(96*p-17*f);
   let tone=mix(ochre,um,ease(.172,.193,f+edge)*ease(.371,.363,f+edge+.035*sin(ap*.85+.25)));
   const cap=ease(.875,.896,f+edge+.13*ease(1.745,.615,ap)+.16*ease(7.83,8.837,ap));
   if(ap<1.275)tone=mix(tone,um,ease(1.129,.953,ap+edge)*ease(.372,.431,f));
   if(ap>7.925)tone=mix(tone,um,ease(8.006,8.21,ap+edge)*ease(.3,.436,f));
   tone=mix(tone,um,cap);
   tone=mix(tone,[249,186,111],ease(.08,.82,d));
   tone=dim(tone,(.671+.322*ease(.196,.398,f))*(1-.24*sin(PI*d)-.1*d*ease(.5,.76,f))*(.983+.019*cos(41*p+22*f)));
   const id=[x,y,z].map(t=>round(t*1e5)).join('/');
   if(map.has(id))return map.get(id);
   const i=pos.length/3;map.set(id,i);pos.push(x,y,z);rgb.push(...tone);return i
  };
  const join=(a,b,d=0)=>{
   const tri=(u,v,w)=>{if(u!==v&&v!==w&&u!==w)d?indices.push(u,w,v):indices.push(u,v,w)};
   for(let i=0;i<a.length;i++){
    const j=(i+1)%a.length;tri(a[i],a[j],b[i]);tri(b[i],a[j],b[j])
   }
  };
  const lower=.42,upper=.81,N=14;
  for(const d of [0,1])for(let [start,end,m] of [[0,lower,30],[upper,1,19]]){
    let a;
    for(let j=0;j<=m;j++){
      const f=line(start,end,j/m),b=Array.from({length:N*18},(_,k)=>point(k/N-9,f,d));
      if(a)join(a,b,d);a=b
    }
  }
  for(let j=-9;j<9;j++){
    const id=floor(abs(j+.5)),windshield=id===0||id===8,left=j<0,
      dx=windshield?.857:id===1||id===7?.654:.738,dy=windshield?.79:.819;
    let last;
    for(const [d,ratio,bevel] of [[0,0,1.12],[0,.54,1.104],[0,1,1.067],[.055,1,1.015],[.204,1,.98],[.78,1,.98],[.939,1,1.011],[1,1,1.069],[1,.54,1.101],[1,0,1.12]]){
      const ring=[];
      for(let k=0;k<4*N;k++){
        const side=floor(k/N),a=(k%N)*2/N-1;
        const [u,v]=[[a,-1],[1,a],[-a,1],[-1,-a]][side];
        const q=1/(abs(u)**5+abs(v)**5)**.2,
          xc=u*q*dx*bevel*(1+.047*v),yc=v*q*dy*bevel,
          tilt=(windshield?.092*(left?-u:u):id===1?-.089*(left?-u:u):id===7?.128*(left?-u:u):.017*cos(2*j-1)*u);
        const s=line(u,xc,ratio),t=line(v,yc-.035-tilt*(.59+.37*v),ratio);
        ring.push(point(j+.5+.5*s,line(lower,upper,.5+.5*t),d))
      }
      if(last)join(last,ring);last=ring;
    }
  }
  const shell=meshof(pos,indices,[],[]);shell.name='穹頂與車身';shell.shell=true;shell.rgb=Uint8Array.from(rgb);all.push(shell);
 }
 // Recessed longitudinal cushions are sculpted independently of the hollow shell.
 oval('末端緩坡',[0,1.402,-2.278],[.952,.168,.412],[182,114,69],40,14,.758);
 oval('走道',[0,1.36,-.307],[1.099,.14,2.48],[174,110,69],54,16,.54);
 for(const s of [-1,1]){
   oval('絨座',[s*.816,1.542,-.286],[.345,.197,2.183],[246,186,104],60,20,.55);
   oval('靠背',[s*.987,1.813,-.264],[.164,.266,2.063],[228,154,78],54,20,.58,.124*s);
   for(let i=0;i<6;i++)oval('椅緣',[s*.85,1.688,1.354-i*.647],[.283,.074,.401],[255,195,111],32,12,.94)
 }

 // Rounded feline mask. The upper and lower edges of all facial marks follow its surface.
 const H=1.441,Z=2.651,rY=.983,w=u=>1.302*(1+.034*u+.085*exp(-((u+.206)**2)/.167)),
   depth=(x,y,r)=>Z+.951*r+.123*r*exp(-4.2*(y-1.237)**2-2.06*x*x),
   snout=(x,y)=>{const u=(y-H)/rY;return depth(x,y,sqrt(max(.0001,1-u*u-(x/w(u))**2)))};
 wrap('頭頰',144,87,(a,v)=>{
   const u=-cos(PI*v),r=sin(PI*v),x=w(u)*r*sin(a),y=H+rY*u,z=depth(x,y,r*cos(a));
   const q=abs(x),fuzz=.017*sin(167*x+31*y)+.009*sin(240*y+48*z);
   let tone=mix(ochre,[241,183,103],ease(1.17,.511,y));
   const split=ease(.272,.239,q-(.497*(y-1.39)+fuzz))*ease(1.348,1.452,y+fuzz);
   const zig=ease(.014,-.007,abs(y-1.812+.207*(q-1))-.453*(q-.952)-fuzz)
        +ease(.018,-.014,abs(y-1.437+.261*(q-1.126))-.536*(q-1.126)-fuzz);
   tone=mix(tone,um,max(split,ease(3.18,2.39,z+.18*(1-y)),clip(zig)));
   return [x,y,z,dim(tone,.899+.101*ease(.54,1.39,y))]
 },ochre);
 function lineOn(name,p,col,r,n=20,k=.017){
   return tube(name,t=>{const [x,y]=p(t);return [x,y,snout(x,y)+k]},t=>r*(.31+.69*sin(t*PI)**.436),col,n,7)
 }
 function disc(name,X,Y,rx,ry,angle,d0,h,col,n=50,m=18){
   return wrap(name,n,m,(a,v)=>{
    const q=sin(v*PI),i=rx*q*cos(a),j=ry*q*sin(a),x=X+i*cos(angle)-j*sin(angle),y=Y+i*sin(angle)+j*cos(angle);
    return [x,y,snout(x,y)+d0-h*cos(v*PI)]
   },col)
 }
 for(const s of [-1,1]){
   // Ear blade broadened at the root. Its inner field and rim share vertices.
   wrap('耳廓',64,39,(a,t)=>{
     const f=.897*t+.103*t*t, g=(1-ease(.0,.214,t)*.053)*(1-t)**.821*ease(0,.15,t)**.46,
       x=s*(.691+.724*f+.504*g*cos(a)),y=1.763+1.204*f-.116*g*cos(a),
       z=2.645-.128*f+.376*g*sin(a)+.079*g*cos(a);
     const ca=cos(a),sa=sin(a),gap=max(abs(ca+.119)-(.709-.18*t),.332-t,t-.942,.09-sa);
     return [x,y,z,mix(um,[245,192,126],ease(.028,-.018,gap))]
   },um);
   disc('眼眶',s*.646,1.564,.233,.253,s*.12,.016,.055,dark);
   disc('光眼',s*.646,1.561,.226,.243,s*.12,.024,.07,light).lamp=1;
   disc('瞳',s*.705,1.536,.021,.165,.096*s,.097,.012,[38,26,25],24,12);
   for(const m of [-1,1])disc('眼角',s*(.648+.23*m),1.562+m*.058,.034,.021,s*.697,.015,.013,[107,62,37],12,9);
   lineOn('眉',t=>[s*(.402+.302*t),1.664+.183*t+.073*sin(PI*t)],dark,.006,22);
   for(let j=0;j<3;j++){
     const x=s*[1.037,1.144,1.111][j],y=[1.495,1.368,1.251][j],z=snout(x,y)-.029;
     const ax=[.497,.763,.674][j],ay=[.506,.195,-.161][j],az=[-.146,-.121,-.161][j];
     tube('觸鬚',t=>[x+s*ax*t,y+ay*t+.021*sin(t*PI),z+az*t+.043*sin(t*PI)],t=>.0168*(1-.817*t*t),dark,21,9);
   }
   for(const [x,y] of [[.889,1.271],[.939,1.312],[.912,1.337]])disc('鬚點',s*x,y,.015,.011,-s*.26,.009,.008,dark,12,7);
   for(let i=0;i<6;i++)lineOn('額毛',t=>[s*(.023+i*.042+t*(.006+i*.014)),1.446+.003*i+t*(.044+.017*i+.04*cos(14*i))],[75,48,35],.0067,10,.009)
 }
 // The cheek boundary carries a small break in silhouette rather than a straight line.
 for(const s of [-1,1])for(let i=0;i<17;i++){
   const u=-.439+.054*i,j=.052*cos(i*43.17),a=1.167+j+.074*sin(i),rr=sqrt(1-u*u),y=H+rY*u,xx=w(u)*rr*sin(a),zz=depth(xx,y,rr*cos(a));
   const c=all.find(m=>m.name==='頭頰'),idx=3*(1+144*(round(Math.acos(-u)*87/PI)-1)+round(a/(2*PI)*144)),
     color=Array.from(c.rgb.slice(idx,idx+3));
   wrap('頰毛',8,7,(b,t)=>{
    const r=sin(PI*t)**.74*(1.248-t),span=.124+.057*sin(i*33);
    return [s*(xx-.051+t*span+.038*cos(b)*r),y+.051*cos(b)*r+.041*t*sin(25*i),zz-.032-t*(span*1.309+j)+.039*sin(b)*r]
   },color)
 }
 // Inverted russet nose with a dark lower notch and shaded bridge.
 wrap('鼻頭',58,25,(a,v)=>{
   const h=-cos(v*PI),r=sin(v*PI),x=.167*r*(1+.387*h)*sin(a),y=1.36+.084*h-.009*cos(x*26);
   return [x,y,snout(x,y)+.029+.094*r*cos(a),mix([152,65,39],[237,133,81],ease(-.766,.812,h))]
 },salmon);
 lineOn('鼻樑',t=>{const u=t*2-1;return [.203*u,1.475-.052*u*u]},[75,43,32],.014,24,.013);
 for(const s of [-1,1])oval('鼻孔',[s*.095,1.347,snout(s*.095,1.347)+ .104],[.03,.01,.008],dark,13,9,1,.49*s);
 const D=1.088,topy=u=>1.13+.136*u*u+.034*u**6,boty=u=>.733+.477*u*u+.09*u**6;
 wrap('牙弧',17,82,(a,v)=>{
   const u=sin((v-.5)*PI),x=D*u,k=power(sin(a),.561),y=line(boty(u),topy(u),.5+.5*k);
   return [x,y,snout(x,y)+.023+.036*(1-u*u)*power(cos(a),.643),cream]
 },cream);
 for(const yof of [topy,boty])lineOn('唇',t=>[D*(2*t-1),yof(2*t-1)],dark,.012,65,.031);
 for(const u of [-.725,-.377,.051,.453,.773]){
   const x=D*u;
   tube('齒縫',t=>{
    const y=line(boty(u),topy(u),t),xx=x+.033*t*(1-abs(u))-.019*sin(3.14*t);
    return [xx,y,snout(xx,y)+.028+.036*(1-u*u)*sqrt(max(0,1-abs(2*t-1)**3.565))**.64]
   },t=>.0059,[128,99,79],18,7)
 }
 for(let j=0;j<3;j++)lineOn('下頜',t=>[-.115+.072*j+t*.138,.635-.012*cos(3*t+j)],um,.006,12,.009);

 // One fixed offset stance. Left and right footprints are explicitly authored; no cycle.
 const prints=[
 [[.647,.058],[.415,.316],[.324,.068],[-.092,0],[-.313,.167],[-.738,.267]],
 [[.07,.0],[-.289,.135],[-.158,.302],[-.032,.113],[-.334,.0],[-.721,.086]]
 ];
 for(const s of [-1,1])for(let i=0;i<6;i++){
   const origin=[2.005,1.131,.216,-.652,-1.488,-2.3][i],
     [reach,lift]=prints[s===1?0:1][i],
     width=(i===0||i===5)?1.043:1,x1=[1.165,1.276,1.294,1.284,1.219,1.116][i],
     x2=x1+.109+.041*sin(i*2),z2=origin+reach,
     knee=origin+reach*.553+(i<3?-.079:.095),
     h=lift+.153;
   const sections=[
    [x2,h-.153,z2+.123,.001,.001],
    [x2,h-.128,z2+.12,.158,.199],
    [x2,h-.081,z2+.116,.225,.264],
    [x2,h,z2+.087,.253,.292],
    [x2-.004,h+.081,z2+.078,.236,.262],
    [x2-.012,h+.184,z2+.009,.202,.209],
    [x2-.021,h+.269,z2*.706+knee*.294,.2,.201],
    [x2-.051,(h+1.26)*.52,z2*.247+knee*.753-.017,.234,.238],
    [x1-.036,1.083,knee,.269,.322],
    [x1-.072,1.286,origin*.706+knee*.294,.323,.36],
    [x1-.12,1.529,origin,.309,.358],
    [x1-.219,1.654,origin,.201,.306],
    [x1-.228,1.671,origin,0,0]];
   const pfx=(s===1?'R':'L')+(i+1);
   wrap(pfx+' · 腿',34,46,(a,v)=>{
    const [x,y,z,rx,rz]=spline(sections,v*12);
    const u=y-h;
    const ear=.042*sin(2*a+i*5)+.028*cos(4*a+i)+.008*cos(13*a+i);
    const band=max(ease(.196,.241,u+ear)*ease(.633,.592,u+ear),ease(1.208,1.316,y+ear*.53));
    const hX=(x+width*rx*cos(a)),taper=ease(1.048,1.512,y),newX=line(hX,max(.984-.106*ease(1.67,2.52,abs(z)),hX),taper),newY=y-(i===5?.221:i===0?.126:.056)*taper;
    return [s*newX,newY,z+width*rz*sin(a),dim(mix(ochre,um,band),.99-.234*ease(.13,-.64,cos(a))-.019*ease(.941,1.591,y))]
   },ochre).footprint=[s*x2,z2+.083,lift];
   for(const j of [-1,0,1]){
    const l=.278-.044*j*j;
    oval('掌趾',[s*(x2+.143*j),h-.039,z2+l],[.111,.114,.138],ochre,14,10,.812);
    tube('短爪',t=>[s*(x2+.147*j+.014*j*t),h-.046-.062*t*t,z2+l+.092+.118*t],t=>.042*(1-t)**.708,[212,167,136],8,9)
   }
 }
 // The tail turns sideways at the root then hooks towards the viewer.
 const tail=[[0,1.235,-2.604,.112],[.064,1.16,-3.093,.376],[.608,.996,-3.646,.403],[1.656,.914,-3.981,.454],[2.513,.804,-3.629,.479],[2.907,.812,-2.911,.47],[2.887,.847,-2.274,.474],[2.821,.903,-1.944,.352],[2.762,.961,-1.79,0]];
 const tailAt=u=>{
   if(u<6)return spline(tail,u);
   const point=tail[6],w=(u-6)*PI*.25,d=point.slice(0,3).map((_,i)=>tail[7][i]-tail[5][i]),r=hypot(...d);
   return [...d.map((x,i)=>point[i]+.505*sin(w)*x/r),point[3]*max(0,cos(w))]
 };
 wrap('環紋尾',52,140,(a,t)=>{
   const u=8*t,p=tailAt(u),prev=tailAt(u-.0009),next=tailAt(min(u+.0009,8)),
     dx=next[0]-prev[0],dz=next[2]-prev[2],dy=next[1]-prev[1],
     ll=hypot(dx,dz),L=hypot(ll,dy),rad=p[3]*(1+.007*sin(21*a+t*20)+.005*cos(13*a)),
     x=p[0]+rad*(dz/ll*cos(a)-dx*dy/(ll*L)*sin(a)),y=p[1]+rad*ll/L*sin(a),z=p[2]+rad*(-dx/ll*cos(a)-dz*dy/(ll*L)*sin(a)),
     alt=u+.056*sin(4*a)+.047*sin(19*a-2*t)+.027*cos(3*a+7*t);
   const b=max(ease(5.983,6.048,alt),ease(.1,.19,cos(3.792*alt-.37))*ease(5.594,5.277,alt));
   return [x,y,z,mix(ochre,um,b)]
 },um);
 // Surface trace to seat each lamp and destination inscription on the curved envelope.
 const shellZ=(()=>{
   const {verts:v,index:t}=all[0],bins=new Map(),key=(a,b)=>a+1024*b;
   for(let j=0;j<t.length;j+=3){
    const i=t[j]*3,b=t[j+1]*3,c=t[j+2]*3;
    const x=v[i],y=v[i+1],z=v[i+2];
    if(abs(z)<.921||abs(x)>1.159)continue;
    const u=v[b]-x,s=v[b+1]-y,p=v[c]-x,h=v[c+1]-y;
    const det=u*h-p*s;if(abs(det)<1e-10)continue;
    const tri=[x,y,z,u,s,p,h,1/det,v[b+2]-z,v[c+2]-z];
    for(let a=floor(14*(x+min(0,u,p)));a<=floor(14*(x+max(0,u,p)));a++)
    for(let m=floor(14*(y+min(0,s,h)));m<=floor(14*(y+max(0,s,h)));m++){
      const k=key(a,m);if(!bins.has(k))bins.set(k,[]);bins.get(k).push(tri)
    }
   }
   return (x0,y0,dir=1)=>{
     const list=bins.get(key(floor(14*x0),floor(14*y0)))||[];
     let best=-1e9;
     for(const [x,y,z,u,s,p,h,inv,zz,zh] of list){
       const a=(x0-x)*h*inv-(y0-y)*p*inv,b=(y0-y)*u*inv-(x0-x)*s*inv;
       if(a>=-1e-7&&b>=-1e-7&&a+b<=1.000001)best=max(best,dir*(z+a*zz+b*zh))
     }
     if(best<0)throw new Error('No support at '+[x0,y0]);
     return dir*best
   }
 })();
 // Pink-lamped mouse scouts flanking the destination and at the tail root.
 for(const s of [-1,1])for(const aft of [false,true]){
   const initial=all.length,x=s*(aft?.763:.784),y=aft?1.626:3.551,k=aft?-1:1,z=shellZ(x,y,k)+k*.044,
    g=[141,116,116],p=[235,136,163];
   oval('鼠背',[x,y+.047,z-.057*k],[.104,.108,.23],g);
   oval('鼠頭',[x,y+.013,z+.146*k],[.096,.084,.113],p);
   oval('鼠尖鼻',[x,y-.032,z+.236*k],[.056,.051,.066],p,16,10);
   oval('鼻尖',[x,y-.042,z+.295*k],[.023,.024,.019],[155,77,56],14,9);
   for(const j of [-1,1]){
     oval('鼠耳',[x+j*.086,y+.107,z+.101*k],[.069,.087,.037],g,16,10,1,-j*.44);
     oval('內耳',[x+j*.088,y+.106,z+.123*k],[.044,.055,.021],[233,159,156],15,9,1,-j*.44);
     oval('鼠燈',[x+j*.055,y+.038,z+.23*k],[.023,.024,.023],[255,207,217],14,9).lamp=2;
     tube('鼠足',t=>[x+j*(.078+.061*t),y-.037-.065*t,z+k*(.068+.014*t)],t=>.024-.009*t,p,9,7)
   }
   tube('鼠尾',t=>[x+s*(.074*sin(4*t)+.086*t),y+.092+.061*sin(PI*t)+.044*t,z-k*(.187+.248*t)],t=>.016-.01*t,p,14,8)
   const angle=(aft?1.23:.621)*k,co=cos(angle),si=sin(angle);
   for(const o of all.slice(initial)){
     for(const a of [o.verts,o.normal])for(let i=0;i<a.length;i+=3){
      const p=a===o.verts?y:0,q=a===o.verts?z:0,dy=a[i+1]-p,dz=a[i+2]-q;
      a[i+1]=p+dy*co-dz*si;a[i+2]=q+dz*co+dy*si
     }
   }
 }
 { // Small raised painted plaque. 確認地名字形，手繪塚森，不調用系統字或圖像。
  const h=3.472;
  const plaqueZ=(x,y)=>shellZ(x,y)+.025;
  for(const border of [1.094,1])wrap('地名牌',56,16,(a,v)=>{
    const k=power(sin(PI*v),.744),x=.39*border*k*power(cos(a),.743),y=h+.124*border*k*power(sin(a),.754);
    return [x,y,plaqueZ(x,y)-.04*power(cos(PI*v),.671)-(border>1?.009:0)]
  },border>1?dark:salmon);
  const strokes=[
   [[0,4],[3.1,4]],[[1.57,1],[1.45,8.28]],[[.08,8.8],[3.38,7.65]],[[3.31,2.44],[3.64,.86],[11,.72],[10.44,2.17]],[[4.28,3.03],[10.51,2.96]],
   [[7,3.01],[5.9,4.02],[3.18,5.25]],[[5.96,4.24],[7.28,5.83],[7.65,8.85],[7.35,10.24],[5.49,9.67]],[[6.6,5.37],[3.65,7.23]],[[7.18,6.81],[3.64,9.48]],[[4.9,6.64],[5.75,7.8]],[[10.66,4.04],[8.39,6]],[[7.7,3.09],[8.74,6.48],[11.41,9.44]]
  ];
  function wood(x,y,r,b){
   strokes.push([[x-r,y],[x+r,y-.14]],[[x+.03,y-1.36],[x,y+b]],[[x,y],[x-r*1.07,y+b*.839]],[[x+.18,y],[x+r*1.09,y+b*.699]])}
  wood(19,1.95,4.21,2.97);wood(15.85,6.624,2.421,3.39);wood(21.73,6.48,2.327,3.398);
  for(const path of strokes)for(let i=1;i<path.length;i++)tube('筆畫',t=>{
    const [a,b]=mix(path[i-1],path[i],t),x=(a-12)*.0259,y=h+(5.27-b)*.0179;
    return [x,y,plaqueZ(x,y)+.043]
  },t=>.0068, dark,6,6)
 }
 for(const m of all)if(m.name.startsWith("鼠")||["筆畫","地名牌","內耳","鼻尖"].includes(m.name))m.omit=true;
 return all;
}


export {study as catbusShape,meshof};
