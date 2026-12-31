import {jointSleeves} from './footfall.mjs.js'
import {createModel as exact} from './organism.mjs.js';
export const GEO_ASSET_SHA='cda7f6d50b6215315b4286483ee32e62d681cb7a34dd777135249f25e52b8ad0';
export function zeroTravel(m){const travel=m.group.getObjectByName('Travel'); if(travel){travel.position.x=travel.position.z=0;}}
export function deriveHerd(T){
 const m=exact(T);m.extraToggle.toggle(true);m.setPose(.83);zeroTravel(m);
 const sizes=[4.79,4.72,11.98];
 const optics=new Set(m.optics.map(x=>x.mesh)), cache=new Map();
 const shellMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.82,side:T.DoubleSide});
 const opticMat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const V=new T.Vector3(),C=new T.Color();
 function lodge(colour,tier){
   const key=colour+tier;if(cache.has(key))return cache.get(key);
   const counts={armor:0,eyes:0},S={p:[],q:[],i:[]},E={p:[],q:[],i:[]},F=[{p:[],q:[],i:[]},{p:[],q:[],i:[]}];
   m.setAlert(colour==='surface'?1:0);m.group.updateMatrixWorld(true);
   function add(out,mesh,k){
     V.fromBufferAttribute(mesh.geometry.attributes.position,k).applyMatrix4(mesh.matrixWorld);
     const col=mesh.geometry.attributes.color;
     const base=mesh.material.color??C.setHex(0xffffff);
     out.p.push(V.x/sizes[0],V.y/sizes[1],V.z/sizes[2]);
     out.q.push(base.r*(col?.getX(k)??1),base.g*(col?.getY(k)??1),base.b*(col?.getZ(k)??1));
     return out.p.length/3-1;
   }
   function grid(out,mesh,A,B,k){
     const rows=A.map(a=>B.map(b=>add(out,mesh,k(a,b))));
     for(let x=1;x<rows.length;x++)for(let y=1;y<rows[x].length;y++){
       let p=rows[x-1][y-1],q=rows[x-1][y],r=rows[x][y-1],s=rows[x][y];
       out.i.push(p,q,r,q,s,r);
     }
     return rows;
   }
   const cut=tier===0?[0,13,26,40,54,67,80]:tier===1?[0,7,14,20,27,34,40,46,53,60,66,73,80]:Array.from({length:21},(_,i)=>i*4);
   const ring=tier===0?[0,5,10,14,17,22,27,0]:tier===1?[0,2,4,6,8,10,12,14,15,17,19,21,23,26,27,0]:[0,2,4,6,7,8,9,11,12,13,14,15,16,17,18,19,21,23,25,27,0];
   for(const plate of m.plates){grid(S,plate.mesh,cut,ring,(i,j)=>i*plate.J+j);counts.armor++}
   // Keep the actual contour and soft underside, with an evenly reduced topology.
   const H=m.hull,n=168,end=H.geometry.attributes.position.count-1,station=(end-1)/n;
   const along=Array.from({length:tier===0?15:tier===1?25:35},(_,i)=>Math.round(i*(station-1)/(tier===0?14:tier===1?24:34)));
   const sides=Array.from({length:tier===0?11:tier===1?15:21},(_,i)=>Math.round(i*n/(tier===0?10:tier===1?14:20))%n);
   const out=grid(S,H,along,sides,(i,j)=>1+i*n+j),front=add(S,H,0),aft=add(S,H,end);
   for(let i=1;i<sides.length;i++){const last=out.length-1;S.i.push(front,out[0][i],out[0][i-1],aft,out[last][i-1],out[last][i]);}
   // All 14 original lens seats retained at every distance. Keep dark rings even in the cheapest model.
   for(const p of m.optics){
     const steps=tier===0?[0,4,7,10]:tier===1?[0,2,4,6,8,10]:[0,1,2,3,4,5,6,7,8,9,10];
     const n=tier===0?6:tier===1?9:14,rows=grid(E,p.mesh,steps,Array.from({length:n+1},(_,i)=>Math.round(i*40/n)%40),(x,y)=>40*x+y);
     const finish=add(E,p.mesh,440),a=rows.at(-1);for(let i=1;i<a.length;i++)E.i.push(a[i-1],a[i],finish);
     counts.eyes++;
   }
   // Simplify actual walking parts and facial appendages from the approved rig.
   // No replacement spheres: vertices/colours come from its hull, hinged fins and legs.
   if(tier>0){
    for(const {mesh} of [...m.fins,...m.leaves]){
     const n=mesh.geometry.attributes.position.count,start=S.p.length/3
     for(let i=0;i<n;i++)add(S,mesh,i)
     for(const k of mesh.geometry.index.array)S.i.push(k+start)
    }
   }
   jointSleeves(m,F,tier)
   const finish=(part,mat)=>{
     const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(part.p,3));g.setAttribute('color',new T.Float32BufferAttribute(part.q,3));g.setIndex(part.i);g.computeVertexNormals();g.computeBoundingSphere();
     return {geo:g,mat};
   };
   const object={parts:[finish(S,shellMat),finish(E,opticMat),finish(F[0],shellMat),finish(F[1],shellMat)],...counts,tri:(S.i.length+E.i.length+F[0].i.length+F[1].i.length)/3};cache.set(key,object);return object;
 }
 return {make:lodge,model:m};
}
