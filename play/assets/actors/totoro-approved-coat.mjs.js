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

// First studies, new rest shape. The section tables describe this sculpture,
// not a trace or a stencil. Y up, +Z nose. A single continuous coat surface.
const torso=[
 [.029,.001,.04,.041],[.043,.36,-.35,.438],[.073,.569,-.547,.629],[.157,.759,-.712,.791],[.34,.965,-.852,.941],[.63,1.087,-.972,1.052],[.978,1.124,-1.024,1.095],[1.281,1.113,-1.001,1.071],[1.557,1.061,-.949,1.001],[1.844,.984,-.864,.909],[2.04,.91,-.759,.838],[2.186,.851,-.677,.809],[2.37,.788,-.552,.801],[2.52,.738,-.463,.783],[2.674,.674,-.344,.746],[2.805,.57,-.201,.674],[2.898,.427,-.083,.555],[2.96,.24,.054,.402],[2.98,.026,.21,.244],[2.982,.001,.223,.224]
];
const arm=[
 [1.058,1.174,.413,.002,.004],[1.076,1.174,.408,.092,.142],[1.137,1.155,.389,.144,.229],[1.283,1.109,.333,.188,.302],[1.513,1.029,.264,.212,.328],[1.762,.917,.198,.229,.317],[1.948,.83,.092,.201,.27],[2.155,.672,.08,.158,.219],[2.336,.515,.076,.032,.065]
];
const ear=[
 [2.71,.339,.216,.095,.12],[2.834,.355,.208,.112,.11],[2.94,.373,.207,.066,.062],[3.01,.392,.203,.066,.057],[3.106,.406,.201,.129,.094],[3.21,.416,.189,.134,.101],[3.341,.432,.166,.092,.077],[3.449,.446,.158,.043,.047],[3.485,.451,.154,.021,.028],[3.49,.451,.154,.001,.002]
];
const tail=[
 [.57,.464,.014,.012],[.946,.41,.221,.229],[1.21,.386,.353,.306],[1.51,.383,.414,.341],[1.749,.451,.364,.286],[1.919,.577,.23,.202],[2.041,.676,.092,.126],[2.071,.705,.015,.013]
];
function span(ax,v){
 let i=0;while(i<ax.length-2&&v>ax[i+1][0])i++;
 const b=ax[i],c=ax[i+1],a=ax[max(0,i-1)],f=ax[min(ax.length-1,i+2)],w=c[0]-b[0],t=clip((v-b[0])/w);
 return b.map((v,j)=>{
   const r0=(c[j]-a[j])/(c[0]-a[0])*w,r1=(f[j]-b[j])/(f[0]-b[0])*w;
   return v+t*(r0+t*(3*(c[j]-v)-2*r0-r1+t*(2*(v-c[j])+r0+r1)))
 })
}
const blend=(a,b,w)=>{const t=max(0,w-abs(a-b));return min(a,b)-.25*t*t/w};
const muzzle=(x,y)=>.127*exp(-25*x*x-66*(y-2.337)**2)+.042*exp(-14*x*x-95*(y-2.196)**2);
function front(x,y){
 const [,r,a,b]=span(torso,y);
 return (a+b+(b-a)*sqrt(max(0,1-x*x/(r*r))))*.5+muzzle(x,y)
}
function coat(step=.019){
 const lo=[-1.41,-.07,-2.18],[nx,ny,nz]=[2.83,3.72,3.44].map(h=>ceil(h/step)+1);
 const N=nx*ny*nz,ofs=[1,nx,nx*ny],index=(x,y,z)=>x+nx*(y+ny*z);
 const field=new Float32Array(N).fill(1);
 const xs=Array.from({length:nx},(_,i)=>abs(lo[0]+i*step));
 const ts=Array.from({length:nz},(_,i)=>span(tail,-lo[2]-i*step));
 for(let j=0;j<ny;j++){
   const y=lo[1]+step*j,[,rx,back,nose]=span(torso,y),rz=(nose-back)*.5,oz=(nose+back)*.5;
   const [,ax,az,wr,dr]=span(arm,y),[,ex,ez,we,de]=span(ear,y);
   const bodyOK=y>.029&&y<2.982,ears=y>=2.71&&y<3.49,arms=y>1.058&&y<2.336;
   const morph=xs.map(x=>y>1.96&&y<2.75?muzzle(x,y):0);
   const shoulder=.031+.242*ease(1.325,2.017,y);
   for(let k=0;k<nz;k++){
    const z=lo[2]+step*k;
    const feet=y<.367&&z>-.312&&z<.93,isTail=z<-.57&&z>-2.071&&y<.982;
    const [_,ty,tw,td]=ts[k];
    const isArm=arms&&abs(z-az)<dr+.29;
    const isEar=ears&&abs(z-ez)<de+.12;
    const zb=z-oz,xx=1/(rx*rx),zz=1/(rz*rz);
    const feetY=((y-.092)/.131)**2+((z-.25)/.489)**2;
    if(!isArm&&!isEar&&!feet&&!isTail&&!bodyOK)continue;
    for(let i=0,u=index(0,j,k);i<nx;i++,u++){
      const x=xs[i];
      const zd=zb>0?zb-morph[i]:zb;
      let d=bodyOK?(sqrt(x*x*xx+zd*zd*zz)-1)*min(rx,rz):.6;
      if(isEar&&x>.135&&x<.71){
        const b=(sqrt(((x-ex)/we)**2+((z-ez)/de)**2)-1)*min(we,de);
        d=blend(d,b,.064)
      }
      if(isArm&&x>.31){
        const b=(sqrt(((x-ax)/wr)**2+((z-az)/dr)**2)-1)*min(wr,dr);
        d=blend(d,b,shoulder)
      }
      if(feet){
        const b=max((sqrt(((x-.572)/.277)**2+feetY)-1)*.161,-y);
        d=blend(d,b,.06)
      }
      if(isTail){
        const b=(sqrt((x/tw)**2+((y-ty)/td)**2)-1)*min(tw,td);
        d=blend(d,b,.154)
      }
      field[u]=d
    }
   }
 }
 // one crossing per grid cell, followed by a volume-preserving pass.
 const pts=[],tri=[],cross=new Int32Array(N).fill(-1);
 const cube=[0,1,nx,nx+1,nx*ny,nx*ny+1,nx*(ny+1),nx*(ny+1)+1],edges=[];
 for(let i=0;i<8;i++)for(let ax=0;ax<3;ax++)if(!(i&(1<<ax)))edges.push([i,i|(1<<ax),ax]);
 for(let z=0;z<nz-1;z++)for(let y=0;y<ny-1;y++)for(let x=0,u=index(0,y,z);x<nx-1;x++,u++){
   let mask=0;for(let i=0;i<8;i++)if(field[u+cube[i]]<0)mask|=1<<i;
   if(mask===0||mask===255)continue;
   let dx=0,dy=0,dz=0,n=0;
   for(const [i,j,ax] of edges){
    if(!(((mask>>i)^(mask>>j))&1))continue;
    const a=field[u+cube[i]],b=field[u+cube[j]],t=a/(a-b);
    dx+=(i&1)+(ax===0?t:0);dy+=((i>>1)&1)+(ax===1?t:0);dz+=((i>>2)&1)+(ax===2?t:0);n++;
   }
   const a=cross[u]=pts.length/3;
   pts.push(lo[0]+(x+dx/n)*step,lo[1]+(y+dy/n)*step,lo[2]+(z+dz/n)*step);
   for(let j=0;j<3;j++){
    if((field[u]<0)===(field[u+ofs[j]]<0))continue;
    const b=ofs[(j+1)%3],c=ofs[(j+2)%3],i=cross[u-b],k=cross[u-b-c],l=cross[u-c];
    if(min(i,k,l)<0)throw Error('open body');
    if(field[u]<0)tri.push(a,i,k,a,k,l);else tri.push(a,l,k,a,k,i);
   }
 }
 const sum=new Float32Array(pts.length),count=new Float32Array(pts.length/3);
 for(let k=0;k<tri.length;k++)count[tri[k]]++;
 for(const f of [.58,-.29,.49,-.21,.44,-.10]){
  sum.fill(0);
  for(let k=0;k<tri.length;k++){
   const a=3*tri[k],b=3*tri[k%3===2?k-2:k+1];
   sum[a]+=pts[b];sum[a+1]+=pts[b+1];sum[a+2]+=pts[b+2];
  }
  for(let i=0;i<pts.length;i++)pts[i]+=f*(sum[i]/count[floor(i/3)]-pts[i]);
 }

 const mesh=meshof(pts,tri,[],[]);mesh.body=true;mesh.name="coat";return mesh
}

function study(step=.019){
 const main=coat(step),all=[main];
 const slate=[38,46,51],dark=[25,29,34],licorice=[21,26,33];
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
 for(const s of [-1,1]){
   // Eyelids are shallow volumes bending around the brow plane, not beads.
   const ex=.404*s,ey=2.45;
   const whiteR=.095,whiteH=.101;
   const bulge=(x,y)=>.006+.019*sqrt(max(0,1-((x-ex)/whiteR)**2-((y-ey)/whiteH)**2));
   wrap('eye'+s,64,56,(a,v)=>{
      const r=sin(v*PI),x=ex+whiteR*cos(a)*r,y=ey+whiteH*sin(a)*r-.009*s*cos(a)*r;
      const z=front(x,y)+.002-.024*cos(v*PI);
      return [x,y,z,r>.976?[50,51,51]:[243,238,214]]
   });
   const px=ex-.009*s,py=ey-.0015;
   wrap('iris'+s,48,30,(a,v)=>{
     const r=sin(v*PI),x=px+.036*cos(a)*r,y=py+.041*sin(a)*r;
     return [x,y,front(x,y)+bulge(x,y)+.0018-.008*cos(v*PI)]
   },[24,29,35]);
   // Curved continuous whiskers. Each root starts inside the cheek.
   for(const [i,[x0,x1,y0,y1,bend]] of [
     [.512,1.228,2.343,2.507,.017],[.579,1.341,2.291,2.333,.029],[.638,1.24,2.232,2.173,.016]
   ].entries()){
     const z0=front(x0,y0);
     tube('whisker'+s+':'+i,t=>[s*(x0+(x1-x0)*t),y0+(y1-y0)*t+bend*sin(t*PI),z0-.008-.454*t-.097*t*t],
       t=>.0128*(.2+.8*(1-t)**.68),licorice,24)
   }
   const talon=[52,64,69];
   for(let j=-2;j<=2;j++){
     const x=1.169+.044*j+.016*cos(.59*j),y=1.119+.0085*j*j,z=.414-.069*j;
     tube('finger'+s+':'+j,t=>[s*(x+.081*t-.042*t*t),y-(.174-.009*j*j)*t,z+.052*t*t],
       t=>.0345*sqrt(max(0,1-t*t))*(1-.48*t*t),talon,11,12);
   }
   for(let j=-1;j<=1;j++){
     const x=.568+.109*j,y=.085,z=.624-.037*j*j;
     tube('toe'+s+':'+j,t=>[s*(x+t*.019*j),y-.081*t*t,z+.182*t-.027*t*t],
       t=>.038*sqrt(max(0,1-t*t)),talon,12,13)
   }
 }
 wrap('nose',72,43,(a,v)=>{
   const r=sin(PI*v),x=.133*cos(a)*r;
   const y=2.445+.038*sin(a)*r-.022*(x/.133)**2-.012*ease(.38,1,-sin(a)*r)*exp(-1211*x*x);
   const z=front(x,y)+.012-.047*cos(PI*v);
   return [x,y,z]
 },[40,47,54]);
 for(const s of [-1,1]){
   wrap('nostril'+s,32,16,(a,v)=>{
      const r=sin(PI*v),x=s*(.069+.022*cos(a)*r),y=2.423+.014*sin(a)*r-.002*cos(a)*r;
      const z=front(x,y)+.0445-(x*x-.069**2)*1.39-.009*cos(PI*v);
      return [x,y,z]
   },[14,18,20]);
   for(let i=0;i<4;i++){
    tube('bridge'+s+i,t=>{
      const x=s*(.017+.029*i+.017*t),y=2.509-.016*t-.018*(x/.124)**2;
      return [x,y,front(x,y)+.002];
    },t=>.0034*sin(PI*t),[70,68,67],8,6)
   }
 }
 tube('mouth',t=>{
   const x=(2*t-1)*.161,y=2.219+.001*(2*t-1)**2+.0012*sin(2*t*PI);
   return [x,y,front(x,y)+.001]
 },t=>.0071*(.31+.69*sin(PI*t)**.45),dark,44,9);
 // The leaf is an optional physical study, not part of the skull.
 const leaf=wrap('leaf',68,39,(a,v)=>{
    const w=sin(PI*v)**.79*(.319+.166*v),x=w*cos(a)-.013-.083*v;
    const z=-.021+.807*v-.19*x*x+.142*x;
    const y=3.004-.583*(z-.224)**2-.457*x*x-.087*v**7-.017*exp(-126*x*x-76*(z-.25)**2)+.015*sin(a)*sin(PI*v)+.095*abs(cos(a))*sin(PI*v)-.069*cos(a)*sin(PI*v)+.018*sin(v*PI*2)*sin(3*a+v*5);
    const crease=cos(a),upper=sin(a)>0;
    const shade=(upper?.94:.72)+.18*crease+.086*sin(12*v+13*abs(crease))+.22*ease(.09,0,abs(crease))+.085*ease(.82,1,abs(crease));
    return [x,y,z,[round(94*shade),round(136*shade),round(73*shade)]]
 });leaf.prop=true;
 const stalk=tube('stem',t=>[-.035+.063*t,2.973+.241*t-.06*t*t,.234-.073*t],
    t=>.012-.003*t,[117,139,73],13);stalk.prop=true;
 
 // Sparse ridges catch the contour; never a second shell or a fur image.
 const tuft=(s,y,theta,reach,slope)=>{
    const dir=[s*sin(theta),cos(theta)];
    const xf=(h,d)=>{
      const [,r,b,f]=span(torso,h);
      return [(r+d)*dir[0],h,(f+b)*.5+(.5*(f-b)+d)*dir[1]]
    };
    const root=xf(y,-.019),tip=xf(y+slope,reach);
    const i=all.length,mat=[133,130,127];
    const tuft=tube('coat-tuft',t=>{
      const f=1-(1-t)**1.137;
      return [root[0]+(tip[0]-root[0])*f,root[1]+(tip[1]-root[1])*t,root[2]+(tip[2]-root[2])*f]
    },t=>.022*(1-t*t)*(1-t*.68),mat,7,7)
    for(let j=0;j<tuft.normal.length;j+=3){
     const nx=tuft.normal[j]*.226+dir[0],ny=tuft.normal[j+1]*.21+(y>2.7?.82:.245),nz=tuft.normal[j+2]*.226+dir[1];
     const l=1/hypot(nx,ny,nz);
     tuft.normal[j]=nx*l;tuft.normal[j+1]=ny*l;tuft.normal[j+2]=nz*l
    }
 };
 for(const s of [-1,1]){
   for(const [y,a,r,h] of [[2.917,1.62,.053,-.014],[2.891,1.57,.04,-.018],[2.682,1.7,.028,-.053],[2.634,1.64,.019,-.047],[2.531,2.21,.021,-.045],[2.29,1.64,.022,-.042],[2.274,1.77,.018,-.052],[2.129,1.695,.023,-.052],[2.067,2.839,.016,-.046],[2.021,2.872,.025,-.073],[1.846,2.78,.025,-.048],[1.539,2.781,.036,-.069],[1.477,2.847,.028,-.042],[.889,1.569,.018,-.053],[.827,1.604,.018,-.057],[.807,1.627,.026,-.067],[.558,1.648,.022,-.068],[.495,1.654,.014,-.059],[.479,1.59,.017,-.048]]){
     tuft(s,y+(s===1?.016:0),a,r,h)
   }
 }
 return all
}


export {study as approvedTotoro};
