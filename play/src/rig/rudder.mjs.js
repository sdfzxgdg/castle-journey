// Original fan-rudder • fixed saddle, sealed spindle, fork and six laced stays.
// The two 07 fans are not part of this assembly. Body +Z forwards, +X port.
export function fitRudder(T,R){
 const V=(...p)=>new T.Vector3(...p),C=h=>new T.Color(h),G=(p,n,v=[0,0,0])=>{const o=new T.Group();o.name=n;o.position.set(...v);p.add(o);return o};
 const {sin,cos,PI}=Math,e=V(),f=V(),tmp=V(),bolt=0xb08b5b,wood=0x885636,iron=0x56413a,bronze=0x8e6248,umber=0x4e3128,felt=0x2f3532;
 const hull=R.model.getObjectByName('01 · Plated keel and prow'),root=G(R.model,'09 · Seal and rudder',[0,2.79,-3.135]);
 const yaw=G(root,'09 · Sealed steering stock'),rack=G(yaw,'09 · Folding rack',[0,0,-.296]);
 function builder(host,name){
   const P=[],I=[],K=[],UV=[];
   function dot(v,c,u,w,wear=.7){
     P.push(v.x,v.y,v.z);K.push(c.r,c.g,c.b);UV.push(u,w,wear);return P.length/3-1;
   }
   function tube(a,b,r,h,c,n=12,style=.76,open=0){
     a=V(...a);b=V(...b);let d=b.clone().sub(a).normalize(),off=P.length/3,dx=Math.abs(d.x)<.85?V(1,0,0):V(0,1,0);
     dx.addScaledVector(d,-dx.dot(d)).normalize();let dy=V().crossVectors(d,dx);
     for(let i=0;i<=n;i++){
       const q=i*2*PI/n,t=C(c).multiplyScalar(.92+.075*sin(q*3));
       e.copy(dx).multiplyScalar(cos(q)).addScaledVector(dy,sin(q));
       for(const j of [0,1])dot(f.copy(j?b:a).addScaledVector(e,j?h:r),t,i/n*.44,j*.86,style);
       if(i){let k=off+i*2;I.push(k-2,k,k-1,k-1,k,k+1)}
     }
     if(!open)for(let k=1;k<n-1;k++)I.push(off,off+2*k+2,off+2*k,off+1,off+2*k+1,off+2*k+3);
   }
   function plate(x,y,z,w,h,d,c){
     const i=P.length/3;
     for(let k=0;k<8;k++)dot(e.set(x+((k&1)?w:-w)/2,y+((k&2)?h:-h)/2,z+((k&4)?d:-d)/2),C(c),(k&1)*.42,(k&2)*.17,-1);
     for(let [a,b,l,r] of [[0,2,3,1],[5,7,6,4],[0,1,5,4],[2,6,7,3],[0,4,6,2],[1,3,7,5]])I.push(a+i,b+i,l+i,a+i,l+i,r+i)
   }
   function bake(){
     const g=new T.BufferGeometry();
     for(let [k,v] of [['position',P],['color',K],['patina',UV]])g.setAttribute(k,new T.Float32BufferAttribute(v,3));
     const S=[];for(let j=0;j<P.length;j+=3){
      const timber=UV[j+2]<0||name.startsWith('Weathered timber')&&K[j+2]<.36*K[j];
      S.push(UV[j],UV[j+1],timber?7:K[j]>.265?12:6,4);
    }
    g.setAttribute('surf',new T.Float32BufferAttribute(S,4));
    g.setIndex(I);g.wear=hull.geometry.wear;g.computeVertexNormals();g.computeBoundingSphere();
     const o=new T.Mesh(g,hull.material);o.name=name;host.add(o);return o;
   }
   return {tube,plate,bake};
 }
 const base=builder(root,'Sealed through-bolted transom socket');
 // Socket wets the exterior; no open shaft into the cabin.
 for(const [a,b,r,h,c]of [[.527,.458,.347,.341,felt],[.473,.415,.346,.337,bronze],[.42,.366,.287,.252,iron],[.373,.221,.229,.155,bronze]])
   base.tube([0,0,a],[0,0,b],r,h,c,22);
 for(let k=0;k<12;k++){
   const x=.298*cos(k*PI/6),y=.298*sin(k*PI/6);
   base.tube([x,y,.439],[x,y,.393],.029,.024,bolt,6);
 }
 for(let s of [-1,1]){
   base.tube([0,0,.327],[0,s*.308,.264],.095,.077,iron,10);
   base.tube([0,s*.307,.284],[0,s*.307,0],.071,.071,bronze,10);
   for(let [a,b,r,c]of [[.275,.347,.148,iron],[.235,.27,.14,bolt],[.219,.238,.126,felt],[.343,.374,.113,bolt],[.374,.402,.089,iron]])
      base.tube([0,s*a,0],[0,s*b,0],r,r,c,18);
 }
 base.tube([0,-.369,0],[0,.369,0],.059,.059,iron,16);
 const saddle=base.bake(),stem=builder(yaw,'Collar and slotted yoke');
 stem.tube([0,-.215,0],[0,.215,0],.119,.119,bronze,16,1,true);
 for(const s of [-1,1]){
   stem.tube([0,.176*s,0],[0,.212*s,0],.136,.135,bolt,16,1,true);
   stem.tube([0,.146*s,-.067],[0,.177*s,-.284],.049,.057,iron);
   stem.tube([-.106,.177*s,-.284],[.106,.177*s,-.284],.054,.054,bolt,12);
 }
 stem.plate(0,0,-.216,.157,.409,.164,wood);
 for(const s of [-1,1])stem.plate(.089*s,0,-.266,.027,.419,.132,iron);
 const yoke=stem.bake();
 const ribs=[],cloth=[],angles=[-.598,-.364,-.117,.131,.375,.66],lengths=[2.074,1.968,2.012,2.192,2.334,2.266];
 for(let k=0;k<6;k++){
   const g=G(rack,'stay '+k,[0,(k-2.5)*.069,0]),b=builder(g,'Weathered timber rib '+k),l=lengths[k];
   b.tube([-.119,0,0],[.119,0,0],.021,.021,bolt,8);
   b.tube([0,0,0],[0,0,-l],.022,.019,k%2?wood:0x785039,9,-1);
   for(let j=0;j<3;j++){
     const x=(j-1)*.018;
     b.tube([x,0,-.085],[x*.67,0,-l+.051],.019,.015,j===1?0x72523e:0x8a603d,7,-1);
   }
   for(let a of [.062,.093,.722,.951,.986]){
     const r=a<.2?.024:.035-.009*a;
     b.tube([0,0,-l*a+.019],[0,0,-l*a-.019],r,r,a<.9?bronze:bolt,10);
   }
   for(let s of [-1,1]){
     b.tube([.033*s,0,-l*.722],[.045*s,0,-l*.722],.015,.012,bolt,6);
     b.tube([.025*s,0,-l*.951],[.037*s,0,-l*.951],.014,.011,bolt,6);
   }
   ribs.push({g,mesh:b.bake(),l,a:angles[k],rest:.543+.043*(k-2.5),k});
 }
 // The sail has tapered scallops, batten hems, bias tapes, patches and mends.
 // It is regenerated from rib endpoints, including in the reefed land pose.
 const bands=[0x743e35,0x8e4c39,0x9a5944,0x955142,0xa45d48];
 for(let k=0;k<5;k++){
   const P=[],I=[],K=[],UV=[],key=[],mend=k===1?[.46,.24,.67,.68]:k===3?[.58,.14,.78,.52]:k===4?[.34,.52,.51,.85]:null;
   const strips=26,cross=10;
   for(let j=0;j<cross;j++)for(let i=0;i<strips;i++){
     const u=(i+.5)/strips,v=(j+.5)/cross,b=P.length/3;
     const edge=i===0||i===strips-1||!j||j===cross-1;
     const h=mend&&u>=mend[0]&&u<=mend[2]&&v>=mend[1]&&v<=mend[3];
     const c=C(h?(k===1?0xb9885c:k===4?0x9d7b55:0x716c54):edge?0x663a32:i===strips-2?0xb0825b:bands[k]);
     c.multiplyScalar(.964+.068*cos(14*u+k*2)+.036*sin(j*17+k*81+i*51));
     for(let [a,d]of [[i,j],[i+1,j],[i+1,j+1],[i,j+1]]){
       key.push(a/strips,d/cross);P.push(0,0,0);K.push(c.r,c.g,c.b);UV.push(a/strips,d/cross,.28);
     }
     I.push(b,b+1,b+2,b,b+2,b+3);
   }
   const g=new T.BufferGeometry(),p=new T.Float32BufferAttribute(P,3);p.setUsage(T.DynamicDrawUsage);g.setAttribute('position',p);
   g.setAttribute('color',new T.Float32BufferAttribute(K,3));g.setAttribute('patina',new T.Float32BufferAttribute(UV,3));const surf=[];for(let j=0;j<UV.length;j+=3)surf.push(.00045+UV[j]*.999,.00045+UV[j+1]*.999,11,4);g.setAttribute('surf',new T.Float32BufferAttribute(surf,4));g.setIndex(I);g.wear=hull.geometry.wear;
   const o=new T.Mesh(g,hull.material);o.name='Faded patched sail '+k;o.frustumCulled=false;rack.add(o);
   cloth.push({k,o,key,p});
 }
 function pose(st,flex=0){
   const wet=st.mode!=='air',u=wet?st.drop:st.stabilize;
   const air=st.mode==='air';
   yaw.rotation.y=st.rudder||0;
   st.rudderDeploy=u;
   for(const r of ribs){
     r.g.rotation.x=r.rest*(1-u)+(r.a+(air?.049:.016))*u+flex*(.68+.32*r.k/5);
   }
   for(const {k,o,key,p}of cloth){
     const a=ribs[k],b=ribs[k+1],aa=a.g.rotation.x,ab=b.g.rotation.x;
     const ha=sin(aa)*a.l,za=-cos(aa)*a.l,hb=sin(ab)*b.l,zb=-cos(ab)*b.l;
     const ya=a.g.position.y,yb=b.g.position.y;
     for(let j=0;j<p.count;j++){
       const g=key[2*j],v=key[2*j+1],l=.072+.924*g,d=sin(PI*v),c=sin(PI*l);
       const x=d*((1-u)*.064*(k%2?-1:1)*l+u*c*(.032+.098*yaw.rotation.y+.46*flex));
       const mix=l*(1-.044*d*l*l);
       p.setXYZ(j,x,(ya+ha*mix)*(1-v)+(yb+hb*mix)*v,(za*(1-v)+zb*v)*mix);
     }
     p.needsUpdate=true;o.geometry.computeVertexNormals();
   }
 }
 return R.rudder={root,yaw,rack,saddle,yoke,ribs,cloth,pose};
}


