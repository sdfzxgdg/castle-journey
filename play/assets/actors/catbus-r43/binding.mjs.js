import {meshof} from './shape.mjs.js';
import {catFrame,catDuration} from './gait.mjs.js';
const {cos,floor,hypot,max,min,sin}=Math;
const ease=(a,b,x)=>{const t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
/* Bespoke deformation of the approved static geometry; the original is still selectable. */
export function catMotion(staticMesh){
 const motion={frame:catFrame,T:catDuration};
 const tracks=[], all=staticMesh.map(m=>({...m,verts:new Float32Array(m.verts),normal:new Float32Array(m.normal)}));
 for(let j=0;j<staticMesh.length;j++){
  const m=staticMesh[j];
  if(!m.footprint)continue;
  const lane=(m.name[0]==='R'?0:6)+parseInt(m.name[1],10)-1,s=lane<6?1:-1,n=lane%6;
  if(n<0||n>5||staticMesh.slice(j+1,j+7).some(x=>!['掌趾','短爪'].includes(x.name)))throw Error("Foot part anchors do not match the approved mesh");
  const [bx,bz,by]=m.footprint,origin=[2.005,1.131,.216,-.652,-1.488,-2.3][n];
  let minY=1e6,toeZ=-1e6;
  for(let k=j;k<=j+6;k++)for(let a=1;a<staticMesh[k].verts.length;a+=3)minY=min(minY,staticMesh[k].verts[a]);
  for(let k=j;k<=j+6;k++)for(let a=1;a<staticMesh[k].verts.length;a+=3)
   if(staticMesh[k].verts[a] <= minY+.036) toeZ=max(toeZ,staticMesh[k].verts[a+1]);
  tracks.push({lane,j,s,n,bx,bz,by,origin,minY,toeZ});
 }
 if(tracks.length!==12)throw Error("Expected 12 articulated paws");
 const base=motion.frame(0), local=(p,root)=>{
  const v=[p[0]-root.p[0],p[1],p[2]-root.p[2]];
  return [v[0]*Math.sin(-root.a)+v[2]*Math.cos(root.a),v[1],v[0]*Math.cos(root.a)+v[2]*Math.sin(root.a)];
 };
 const legIds=new Set(tracks.flatMap(tr=>Array.from({length:7},(_,i)=>tr.j+i)));
 const floorModels=[];
 const rows=13;
 for(let i=0;i<rows;i++){
  const m=meshof([-.86,0,-.09,.86,0,-.09,.86,0,.09,-.86,0,.09],[0,3,2,0,2,1],[],[]);
  m.rgb=Uint8Array.from(Array.from({length:4},()=>[77,84,100]).flat());m.ground=true;floorModels.push(m);
 }
 function twist(out,inV,inN,k,warp){
  const x=inV[k],y=inV[k+1]-1.15,z=inV[k+2],{cr,sr,cp,sp,heave}=warp;
  let X=x*cr-y*sr,Y=x*sr+y*cr;
  // Preserve the studio's zero default offsets, including signed-zero output.
  out.verts[k]=X+0;out.verts[k+1]=Y*cp-z*sp+1.15+heave+0;out.verts[k+2]=Y*sp+z*cp+0;
  const nX=inN[k],nY=inN[k+1],nZ=inN[k+2],nX1=nX*cr-nY*sr,nY1=nX*sr+nY*cr;
  out.normal[k]=nX1;out.normal[k+1]=nY1*cp-nZ*sp;out.normal[k+2]=nY1*sp+nZ*cp;
 }
 function footTarget(f,tr,foot){
  const S=.698;
  const a=foot.angle,dx=tr.bx-tr.s*.986*S,
    dz=tr.origin+.40-(2.5-tr.n)*1.26*S-.17*S;
  // This offset stays in the planted foot's heading, not the turning body's heading.
  const toe=[foot.toe[0]*S+cos(a)*dz-sin(a)*dx,foot.toe[1]*S,foot.toe[2]*S+sin(a)*dz+cos(a)*dx];
  return {toe,local:local(toe,{...f.root,p:f.root.p.map(v=>v*S)})};
 }
 function apply(t){
  const f=motion.frame(t),q=f.root;let minGround=1e6;const anchors=[];
  const warp={cr:cos(q.roll),sr:sin(q.roll),cp:cos(q.pitch),sp:sin(q.pitch),heave:(q.h-base.root.h)*.63};
  for(let j=0;j<all.length;j++){if(legIds.has(j))continue;
   const m=staticMesh[j],out=all[j];
   for(let k=0;k<m.verts.length;k+=3){
    twist(out,m.verts,m.normal,k,warp);
    if(m.name==='環紋尾'){const w=ease(.12,1.6,hypot(m.verts[k],m.verts[k+2]+2.60))*ease(0,4,f.speed);out.verts[k]+=.16*w*sin(t*4.6+m.verts[k+2]*.85);out.verts[k+1]+=.12*w*cos(t*4.6+m.verts[k+2]*.74);}
   }
  }
  for(const tr of tracks){
   const {lane,j,s,bx,bz,by,minY,toeZ}=tr,foot=f.feet[lane],tip=footTarget(f,tr,foot),
    [ax,ay,az]=tip.local,knee=local(foot.knee,q),k0=local(base.feet[lane].knee,base.root);
   const paw=foot.on?max(0,foot.theta*.78):foot.theta*.78,kz=(knee[2]-k0[2])*.58;
   const cy=cos(foot.angle-q.a),sy=sin(foot.angle-q.a),c=cos(paw),sp=sin(paw);
   let minPartY=Infinity;
   for(let m0=1;m0<=6;m0++){
    const v=staticMesh[j+m0].verts;
    for(let k=0;k<v.length;k+=3){
     const y=v[k+1]-minY,z=v[k+2]-toeZ;
     minPartY=min(minPartY,ay+y*c-z*sp);
    }
   }
   const groundOffset=foot.on?-minPartY:max(0,-minPartY);
   anchors.push({lane,on:foot.on,toe:tip.toe,interval:foot.ix,groundOffset,pawMinY:minPartY+groundOffset});
   for(let m0=0;m0<=6;m0++){
    const m=staticMesh[j+m0],out=all[j+m0],a=m.verts;
    for(let k=0;k<a.length;k+=3){
     const x=a[k],y=a[k+1],z=a[k+2],sm=m0>0?1:1-ease(by+.20,1.465,y),kW=ease(by+.21,by+.62,y)*(1-ease(.94,1.46,y));
     const xx=x-bx,yy=y-minY,zz=z-toeZ, y1=yy*c-zz*sp,z1=yy*sp+zz*c;
     const tx=ax+xx*cy+z1*sy,ty=ay+groundOffset+y1,tz=az-xx*sy+z1*cy;
     if(m0>0){
      out.verts[k]=tx;out.verts[k+1]=ty;out.verts[k+2]=tz;
      const nx=m.normal[k],ny=m.normal[k+1],nz=m.normal[k+2],z2=ny*sp+nz*c;
      out.normal[k]=nx*cy+z2*sy;out.normal[k+1]=ny*c-nz*sp;out.normal[k+2]=-nx*sy+z2*cy;
     }else{
      twist(out,a,m.normal,k,warp);
      out.verts[k]=mix0(out.verts[k],tx,sm);out.verts[k+1]=mix0(out.verts[k+1],ty,sm);
      out.verts[k+2]=mix0(out.verts[k+2],tz,sm)+kW*.20*kz;
     }
     if(m0>0||sm>.96)minGround=min(minGround,out.verts[k+1]);
    }
   }
   all[j].footprint=[ax,az-.22,max(0,ay)];
  }
  for(let i=0;i<rows;i++){
   const m=floorModels[i],dist=f.distance*.698, z=(i-floor(rows/2))*1.24-dist%1.24,side=((i+floor(dist/1.24))%3-1)*1.8,c=cos(q.a*.37),s=sin(q.a*.37);
   for(let j=0;j<4;j++){const u=(j===0||j===3?-.38:.38)+side,v=z+(j>=2?.055:-.055);m.verts[j*3]=u*c+v*s;m.verts[j*3+1]=.018;m.verts[j*3+2]=v*c-u*s;}
  }
  return {meshes:all.concat(floorModels),f,minGround,anchors};
 }
 return {apply,T:motion.T,tracks};
}
const mix0=(a,b,t)=>a+(b-a)*t;
