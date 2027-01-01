const archivedCity=(()=>{
/**
 * Windwalking · Heliotrope / aerial arboretum.
 * Original openwork ring city design. No image, film character or imported model.
 * +Y up; all dimensions in model metres. Geometry materialized as indexed meshes.
 */
function* createModel(T){
 const {cos,sin,sqrt,max,min,abs,exp}=Math, PI=Math.PI,tau=2*PI;
 const V=(...a)=>new T.Vector3(...a);
 const cap=(x,l=0,h=1)=>max(l,min(h,x)), lrp=(a,b,u)=>a+(b-a)*u, smooth=(a,b,x)=>{let t=cap((x-a)/(b-a));return t*t*(3-2*t)};
 const bell=(x,z,ox,oz,rx,rz)=>exp(-(((x-ox)/rx)**2+((z-oz)/rz)**2));
 let randomState=298722;
 const R=()=>((randomState=(Math.imul(randomState,1664525)+1013904223)>>>0)/4294967296);
 const rand=(a,b)=>lrp(a,b,R()), pick=a=>a[Math.floor(R()*a.length)];
 const mix=(a,b,t)=>a.map((x,i)=>lrp(x,b[i],t));
 const colors=new Map();
 function color(c){if(typeof c!=='number')return c;if(!colors.has(c))colors.set(c,new T.Color(c));return colors.get(c)}
 const blend=(a,b,t)=>color(a).clone().lerp(color(b),cap(t));
 const group=new T.Group();group.name='HELIOTROPE · Crown of the winds';
 // Keep the measured architectural anchors with the mesh. The outer
 // district must share this exact layout and the same random sequence.
 const anchors52={galleries:[],drums:[],roofs:[],groves:[],borderTrees:[],borderCanopy:{14:[],18:[]},borderHedges:[],parapets:[],orchard:[]};
 // Centre-line chainage is paired with the four *original* top vertices.
 // This preserves the existing slopes, junction openings and collision mesh.
 const chainage52=[];
 const stone=0x95938a,ink=0x253c45,cream=0xffefd3,wood=0xa56f43,darkwood=0x543833,cedar=0xca9057,
    reed=0xcda05f,steel=0x546976,copper=0xe5b260,teal=0x237877, navy=0x244957;
 const lit=new T.MeshStandardMaterial({vertexColors:true,roughness:.88,metalness:.02,side:T.DoubleSide}),
       enamel=new T.MeshStandardMaterial({vertexColors:true,roughness:.43,metalness:.07,side:T.DoubleSide}),
       sea=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 lit.name='Cut stone, leaves and bark';enamel.name='Sunlit pools';sea.name='Atmosphere';
 let P=[],C=[],idx=[], frame=null;
 let meadowStart=0,meadowEnd=0;
 function space(pos,angle=0){const [x,y,z]=pos,ca=cos(angle),sa=sin(angle);return (u,w,v)=>[x+u*ca+v*sa,y+w,z+v*ca-u*sa];}
 function vertex(q,c,g=1){
   const a=frame?frame(...q):q,rgb=color(c);
   P.push(a[0],a[1],a[2]);C.push(rgb.r*g,rgb.g*g,rgb.b*g);return P.length/3-1;
 }
 function quad(a,b,c,d,flip=false){if(flip)idx.push(a,d,b,d,c,b);else idx.push(a,b,d,b,c,d);}
 function complete(name,material=lit){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));
   g.setIndex(idx);g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
   // Bake contact and direction into vertex colours for the no-shadow
   // review renderer. This stays tied to actual geometry, not a camera.
   const k=parseInt(name),p=g.attributes.position,cc=g.attributes.color;
   for(let j=0;j<p.count;j++){
      const x=p.getX(j),y=p.getY(j),z=p.getZ(j),a=Math.atan2(x,z);
      let d=1,cool=0;
      if(k===36&&y>244&&z>18){d=.58+.31*(1-smooth(244,251,y));cool=.25;}
      if(k>=3&&k<=6){
        const alt=[0,0,0,-17,43,115,10][k],a0=cap((y-alt)/84);
        d=(.664+.4*a0)*(.598+.52*(.5+.5*sin(a+.24)));
        cool=1-d;
        if(k===3&&y<2)d*=.72;
      }
      if(k===7){d=.75+.267*(.5+.5*sin(a+.24));cool=(1-d)*.76;}
      if(k===9){d=1.034+.144*sin(.093*x+.084*z)+.152*cap((y-320)/83);cool=.19}
      if(k===11||k===14){
        const band=.5+.5*sin(x*.44-y*.28+z*.2);
        d=1-.167*band-.178*cap((173-z)*.055)-.078*cos(x*.17+z*.15);
        for(let a of [-23,-12,-1,15,30]){
          d-=.264*bell(x,z,a-2.4,181,1.32,4.9);
        }
        for(let a of [1.7,7.6])d-=.315*bell(x,z,a,198,1.05,.77);
        cool=.42*(1-d);
      }
      cc.setXYZ(j,cc.getX(j)*d*(1-.231*cool),cc.getY(j)*d*(1+.091*cool),cc.getZ(j)*d*(1+.47*cool)+.033*cool);
   }
   // Carry the lawn identity through page culling, without reclassifying
   // worn pavers, mossy arches or columns by colour in the renderer.
   if(meadowEnd>meadowStart){
     const turf=new Uint8Array(p.count);turf.fill(1,meadowStart,meadowEnd);
     g.setAttribute('meadow118',new T.BufferAttribute(turf,1));
     meadowStart=meadowEnd=0;
   }
   if(chainage52.length){
    const UV=new Float32Array(p.count*3);
    for(const [i,w,a,b] of chainage52){
     UV.set([-w,a,w,-w,b,w,w,b,w,w,a,w],i*3);
     for(let j=i;j<i+4;j++){
      const q=cc.getX(j)*.48+cc.getY(j)*.52;
      cc.setXYZ(j,q*1.078,q*.923,q*.673);
     }
    }
    g.setAttribute('path52',new T.BufferAttribute(UV,3));
    chainage52.length=0;
   }
   const o=new T.Mesh(g,material);o.name=name;group.add(o);P=[];C=[];idx=[];frame=null;return o;
 }
 function grid(n,m,fn,flip=false){
   for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
     const a=vertex(...fn(i/n,j/m,i,j));
     if(i&&j)quad(a-n-2,a-n-1,a,a-1,flip);
   }
 }
 function tri(a,b,c,tone,gain=1){const i=vertex(a,tone,gain);vertex(b,tone,gain);vertex(c,tone,gain);idx.push(i,i+1,i+2);}
 function edge4(a,b,c,d,tone,gain=1){const i=vertex(a,tone,gain);vertex(b,tone,gain);vertex(c,tone,gain);vertex(d,tone,gain);quad(i,i+1,i+2,i+3);}
 function rod(a,b,r,c,s=r,n=8,closed=true){
  const A=V(...a),B=V(...b),D=B.clone().sub(A).normalize(),E=V(0,1,0);if(abs(D.y)>.88)E.set(1,0,0);
  const X=D.clone().cross(E).normalize(),Z=X.clone().cross(D).normalize();
  let first=P.length/3;
  for(let i=0;i<n;i++){
    const u=tau*i/n,l=X.clone().multiplyScalar(cos(u)).addScaledVector(Z,sin(u));
    vertex(A.clone().addScaledVector(l,r).toArray(),c);vertex(B.clone().addScaledVector(l,s).toArray(),c);
  }
  const iA=closed?vertex(a,c):-1,iB=closed?vertex(b,c):-1;
  for(let i=0;i<n;i++){
    const j=first+2*i,k=first+2*((i+1)%n);quad(j,j+1,k+1,k);
    if(closed)idx.push(j,k,iA,k+1,j+1,iB);
  }
 }
 function ell(x,y,z,rx,ry,rz,c,n=12,m=7,ragged=0,tilt=0){
   const p=P.length/3;
   for(let j=1;j<m;j++)for(let i=0;i<n;i++){
     const a=tau*i/n,b=PI*(j/m-.5),d=1+rand(-ragged,ragged),xx=rx*sin(a)*cos(b)*d,yy=ry*sin(b)*d;
     vertex([x+xx*cos(tilt)-yy*sin(tilt),y+xx*sin(tilt)+yy*cos(tilt),z+rz*cos(a)*cos(b)*d],c,.918+.115*sin(b)+rand(-ragged,ragged)*.24);
   }
   const bottom=vertex([x+ry*sin(tilt),y-ry*cos(tilt),z],c,.709),top=vertex([x-ry*sin(tilt),y+ry*cos(tilt),z],c,1.053);
   for(let i=0;i<n;i++){
     let u=p+i,v=p+(i+1)%n;idx.push(bottom,v,u);
     for(let j=1;j<m-1;j++){quad(u,v,v+n,u+n);u+=n;v+=n;}
     idx.push(u,v,top);
   }
 }
 function box(x,y,z,w,h,d,c,rx=0,ry=0,rz=0){
  const rot=new T.Euler(rx,ry,rz,'YXZ'),p=[];
  for(let i=0;i<8;i++)p.push(V(i&1?w/2:-w/2,i&2?h/2:-h/2,i&4?d/2:-d/2).applyEuler(rot).add(V(x,y,z)).toArray());
  for(const [a,b,e,f] of [[0,2,3,1],[4,5,7,6],[0,4,6,2],[1,3,7,5],[0,1,5,4],[2,6,7,3]])edge4(p[a],p[b],p[e],p[f],c);
 }
 function shadow(x,z,w,d,c,ground,u=0,off=.009){
  const pts=[],tone=color(c);
  for(let i=0;i<24;i++){let a=i*PI/12,X=cos(a)*w,Z=sin(a)*d,xx=x+X*cos(u)+Z*sin(u),zz=z-X*sin(u)+Z*cos(u);pts.push([xx,ground(xx,zz)+off,zz]);}
  for(let i=0;i<24;i++)tri([x,ground(x,z)+off,z],pts[(i+1)%24],pts[i],tone);
 }
 const radi=(a,r,y=0)=>[r*sin(a),y,r*cos(a)];
 const at=(a,r,y=0)=>{frame=space(radi(a,r,y),a)};
 const daylight=(a,g=1)=>.31+.69*(.5+.5*cos(a-1.28))*g;
 const mottle=[0x955d43,0xb58b6a,0xba9368,0xb68456,0xa27351,0xaa7751];
 const rock=0x435667,rock2=0x263a4c,ochre=0x9b785d,topstone=0xd8b68b,shadowtone=0x58453f,
   ivory=0xffedca,stucco=0xe5d4ae,smoke=0x455967,brass=0xe3aa53,clay=0xbc6846,
   leaf=0x477e57,deep=0x174d4b,sage=0x719448,meadow=0x78a85f, ivy=0x476c46;
 function cylinder(x,y,z,r,h,c,n=12,top=r){
   // Split end-cap normals. The outer turf connects to the terraces
   // with a separate stone lip rather than a broad, flat-shaded cone.
   const bottom=[x,y,z], summit=[x,y+h,z];
   const here=(j,t)=>[x+(t?top:r)*sin(j*tau/n),y+(t?h:0),z+(t?top:r)*cos(j*tau/n)];
   for(let i=0;i<n;i++){
     const a=here(i,0),b=here(i+1,0),d=here(i+1,1),e=here(i,1);
     edge4(a,b,d,e,c);if(top<=100)tri(summit,e,d,c);tri(bottom,b,a,c,.64);
   }
   if(top>100){
     // Short radial strips prevent huge cap triangles clipping when the eye
     // passes over an edge in the compatibility renderer.
     const m=10;
     const summit=c===meadow&&Math.abs(y+h-194)<.001;
     if(summit)meadowStart=P.length/3;
     grid(n,m,(u,v)=>[[x+top*v*sin(u*tau),y+h,z+top*v*cos(u*tau)],c,c===meadow?.929+.056*sin(11*u+7*v)+.041*cos(15*v-17*u):1]);
     if(summit)meadowEnd=P.length/3;
   }
 }
 // Follow tangent frames along a branching arc with tapered and fluted section.
 function vine(points,radii,tone,n=7,flute=.085){
   const pts=points.map(a=>V(...a));let u=V(1,0,0),offset=P.length/3;
   for(let i=0;i<pts.length;i++){
     const p=pts[i],d=pts[min(i+1,pts.length-1)].clone().sub(pts[max(0,i-1)]).normalize();
     if(abs(d.dot(u))>.95)u=V(0,0,1);
     const w=d.clone().cross(u).normalize();u=w.clone().cross(d).normalize();
     for(let j=0;j<n;j++){
       const a=tau*j/n,rad=radii[i]*(1+flute*cos(a*3+.25*i));
       vertex(p.clone().addScaledVector(u,cos(a)*rad).addScaledVector(w,sin(a)*rad).toArray(),tone,.83+.14*sin(a*3+.32*i)+.075*cos(a));
       if(i){let a0=offset+(i-1)*n+j,b0=offset+(i-1)*n+(j+1)%n;quad(a0,b0,b0+n,a0+n)}
     }
   }
 }
 function ring(a,b,r0,r1,y0,y1,c,n=24,scale=1){
    const pos=(j,r,y)=>radi(lrp(a,b,j/n),r,y);
    for(let j=0;j<n;j++){
      const q=pos(j,r0,y0),w=pos(j,r1,y0),e=pos(j,r1,y1),r=pos(j,r0,y1),
       t=pos(j+1,r0,y0),u=pos(j+1,r1,y0),i=pos(j+1,r1,y1),o=pos(j+1,r0,y1);
      const g=scale*(.872+rand(0,.15));
      edge4(w,u,i,e,c,g);edge4(t,q,r,o,c,g*.68);edge4(e,i,o,r,c,g*1.196);edge4(w,q,t,u,c,g*.36);
      if(j===0)edge4(q,w,e,r,c,g*.6);
      if(j===n-1)edge4(u,t,o,i,c,g*.58);
    }
 }
 const section=(x,z,r,y,curves,tones,n=16)=>{
   for(let j=0;j<curves.length-1;j++){
    const [a,b]=curves[j],[m,k]=curves[j+1];
    grid(n,1,(u,v)=>[[x+r*lrp(a,m,v)*sin(u*tau),y+r*lrp(b,k,v),z+r*lrp(a,m,v)*cos(u*tau)],
      tones[j%tones.length],(.90+.12*sin(u*tau+.32))*rand(.953,1.04)]);
   }
 };
 // Deep, scored volcanic shell. Facet bands wrap continuously around its belly.
 const coreR=(u,a)=>249*Math.pow(max(.00001,1-u**2.13),.53)*(1+.018*sin(5*a+u*1.1)+.009*cos(11*a+u));
 const coreY=u=>-5-253*u;
 grid(104,24,(s,t,i,j)=>{
   const u=sin(t*PI*.5),a=s*tau,r=coreR(u,a);
   return [radi(a,r,coreY(u)),blend(0x1e3448,0x5789a0,.37*u+.08*cos(13*a+u*3)),rand(.93,1)*(.655+.41*(.5+.5*sin(11*a+1.15*u)))];
 },true);
 cylinder(0,-5.5,0,248,91,0x354c53,80,258);
 for(let i=0;i<31;i++){
   const a=i/31*tau,r=rand(1.5,3.2),path=[],rad=[];
   let shift=0;
   for(let j=0;j<=14;j++){
      const u=sin(1.532*j/14); if(j%3===1)shift+=rand(-.056,.056);
      const ang=a+shift+.125*u;
      path.push(radi(ang,coreR(u,ang)+1.4,coreY(u)));rad.push(r*(1-.42*u));
   }vine(path,rad,i%4?0x324353:0x718990,5);
 }
 yield;
 complete('01 · 懸垂岩腹與放射石脊');
 for(let i=0;i<19;i++){
    const a=tau*i/19,pts=[],rr=[],length=rand(.63,1.01),radius=rand(3.6,8);
    for(let j=0;j<=12;j++){
      const k=j/12,u=min(.998,length*k),ang=a+.34*sin(k*3.6+.5*i)+k*.34;
      const q=radi(ang,coreR(u,ang)+radius*(.43+.7*sin(k*3.5))+5,coreY(u));
      pts.push(q);rr.push(radius*(1-.82*k));
    }
    const [x,y,z]=pts[pts.length-1];
    pts.push([x+6,y-11,z-8],[x-2,y-rand(17,51),z-4]);rr.push(1,.13);
    pts.unshift(radi(a+.102,240,22));rr.unshift(radius*1.26);
    vine(pts,rr,pick([0x584333,0x655345,0x394036,0x745945]),8);
    for(const j of [4,7]){
      const [x,y,z]=pts[j];
      vine([pts[j],[x+4,y-19,z+6],[x+1,y-35,z+2],[x-2,y-rand(38,72),z+4]],[rr[j]*.51,1.8,.65,.025],0x4d4732,5);
    }
 }
 yield;
 complete('02 · 裂隙間的盤根和垂鬚');
 // Projective gateway: vaulted upper stones and flanking piers leave an actual
 // opening. A second narrow archivolt gives depth to the internal passage.
 function vault(w,h,d,c,trim,y=0,z=0,thick=.093,n=10,back=false){
   const half=w*.5,opening=half-w*thick,arc=h*.46;
   const f=du=>h-arc*(1-Math.sqrt(max(0,1-(abs(du)/opening)**1.36)))-h*.113;
   for(let s of [-1,1]){
     box(s*(half+opening)/2,y+h*.5,z,w*thick,h,d,c);
     box(s*(opening+w*thick*.3),y+h*.213,z+d*.505,w*thick*.51,h*.428,d*.138,trim);
   }
   for(let j=0;j<n;j++){
     const u=opening*(j/n*2-1),v=opening*((j+1)/n*2-1),p=f(u),q=f(v);
     for(const s of [-1,1]){
       const Z=z+d*.5*s;
       const A=[u,y+p,Z],B=[v,y+q,Z],C=[v,y+h,Z],D=[u,y+h,Z];
       if(s>0)edge4(A,B,C,D,c,rand(.91,1.02));else edge4(B,A,D,C,c,.63);
       if(s>0)edge4([u,y+p,Z+.06],[v,y+q,Z+.06],[v,y+q+h*.045,Z+.06],[u,y+p+h*.045,Z+.06],trim,.84);
     }
     edge4([u,y+p,z-d*.5],[v,y+q,z-d*.5],[v,y+q,z+d*.5],[u,y+p,z+d*.5],shadowtone,.67);
     if(back)edge4([u,y,z-d*.455],[v,y,z-d*.455],[v,y+q,z-d*.455],[u,y+p,z-d*.455],blend(0x302e36,c,.612),.792);
   }
 }
 function bastion(r,h,stone,litColor,n=11){
    anchors52.drums.push([...frame(0,0,0),r,h,n]);
    cylinder(0,-r*.08,0,r*1.09,r*.55,stone,n,r*.98);
    cylinder(0,r*.445,0,r,h-r*.5,stone,n,r*.86);
    cylinder(0,h-r*.2,0,r*.936,r*.217,litColor,n);
    section(0,0,r,h,[[.882,0],[.795,.424],[.57,.77],[.184,1.008],[.008,1.045]],[stone,litColor,stone,litColor],n);
    for(let q of [h*.33,h*.667]){
       cylinder(0,q,0,r*(q<h*.45?1.002:.952),r*.106,litColor,n,r*(q<h*.45?.997:.943));
       const rad=r*(q<h*.45?.959:.912);
       for(const a of [-.71,0,.71]){
          box(rad*sin(a),q+r*.275,rad*cos(a),r*.126,r*.296,r*.089,0x31363b,0,a);
       }
    }
 }
 const storeys=[[417,-19,87,32,16],[325,43,96,25,15.5],[240,115,79,19,13.8]];
 yield;
 for(const [l,[r,y,h,n,Rt]] of storeys.entries()){
  yield;
   const arc=tau/n,start=[-.13,.137,-.045][l],gap=l===0?[6,7,18,25]:l===1?[2,12,17]:[11];
   if(l>0){
     cylinder(0,y-9,0,r-24,h+4,ochre,n*3,r-31);
     cylinder(0,y+h-10,0,r-32,9.01,0x797053,n*4,r-9);
     cylinder(0,y+h-1.01,0,r-9,1.01,meadow,n*4,r-9);
   }
   for(let i=0;i<n;i++){
     const angle=start+arc*i,b=angle+arc,mid=(angle+b)*.5;
     const t=daylight(mid),c=blend(0x443c3d,pick(mottle),t),rim=blend(0x635440,topstone,t);
     if(!gap.includes(i)){
       const h1=h*(i%13===3?.57:i%11===1?.791:rand(.916,1));
       at(mid,r*cos(arc*.5),y);
       const w=2*r*sin(arc*.5)-Rt*.45;
       anchors52.galleries.push([...frame(0,0,0),mid,w,h1,i%5!==4&&h1>h*.68,l]);
       vault(w,h1,15,c,rim,0,0,.105,10,true);
       // Aprons keep the piers and walls in one continuous load path.
       box(0,h1*.031,-.35,w+1,h1*.114,16.2,blend(c,shadowtone,.44));
       box(0,-h1*.027,1.7,w+.9,h1*.047,17.003,0x524846);
       box(0,h1*.121,.022,w+.71,h1*.043,16.24,c);
       for(const s of [-1,1]){
         const x=s*w*.194;
         box(x,h1*.291,-2.26,2.97,h1*.159,.537,0x26313c);
         box(x,h1*.217,-1.923,4.38,.86,.962,rim);
         box(x,h1*.548,-2.36,1.99,h1*.059,.61,shadowtone);
       }
       if(i%4===2){
         vine([[-.19*w,h1+2,8.33],[-.15*w,h1-12,8.8],[-.174*w,h1-26,9],[-.2*w,h1-39,9]],[1.87,1.52,1.02,.148],ivy,4);
       }
       if(i%5!==4&&h1>h*.68){
         // Smaller paired openings with a break in the central mullion.
         for(const s of [-1,1]){
           const prior=frame;frame=space(prior(s*w*.197,0,.32),mid);
           vault(.405*w,.579*h1,8.6,blend(c,shadowtone,.31),c,0,0,.078,6,l===1);
           frame=prior;
         }
       }
       for(let j=0;j<5;j++){
          const x=rand(-.412,.394)*w,l=rand(.057,.212)*h1;
          tri([x-2.04,h1,7.73],[x+1.68,h1,7.73],[x-.221,h1-l,7.83],pick([leaf,ivy,0x58663e]),.81);
       }
       frame=null;
       ring(angle,b,r-13,r+7,y+h1-.6,y+h1+1.52,rim,4);
       ring(angle,b,r-12,r+4,y+h1+1.46,y+h1+2.63,pick([meadow,leaf,ivy]),4);
     }
     if(gap.includes(i)&&gap.includes((i+n-1)%n))continue;
     at(angle,r+2,y);
     bastion(Rt*rand(.87,1.08),h*(gap.includes(i)?.84:rand(.956,1.044)),c,rim,10);
     frame=null;
     if(l===0){
       const a1=angle+arc*.34;
       const p=radi(angle,r,y+3),k=radi(a1,302,-4),q=radi(angle,238,-11);
       rod(p,k,4.32,rock2,7.24,6);rod(k,q,7.24,rock,5.24,6);
       rod(p,radi(angle-.081,280,31),3.81,rock2,4.98,5);
       if(i%3===1){
        const midPt=radi(angle,358,y);
        vine([p,midPt,[midPt[0]+3,y-17,midPt[2]-5],[midPt[0]+6,y-rand(25,56),midPt[2]+1]],[2.3,1.93,.75,.023],ivy,5);
       }
     }
   }
   complete(['03 · 外環透空拱廊與支臂','04 · 中環斷牆、穹頂塔','05 · 高城和頂部草坪'][l]);
 }
 // The gap between rings is structural. Only 9 high crossing bridges join them.
 yield;
 for(let j=0;j<9;j++){
    const a=.051+tau*j/9,from=radi(a,318,73),to=radi(a,413,63);
    at(a,365,68);
    box(0,0,0,10,3.4,98,0x917354,.1045);
    for(const s of [-1,1]){
      box(4.61*s,2.073,0,.71,1.86,99,0xc9a274,.1045);
      rod([s*4,-33,-44],[s*4,-6,32],1.42,shadowtone,1.07,5);
    }
    frame=null;
 }
 yield;
 complete('06 · 斷層間的九座連橋');
 // Reservoir canopy differs from the stone core. Circular rooflights and
 // shuttered houses are interleaved with open tree trunks and soil terraces.
 function conservatory(r,h,c,band,roof,n=15){
   if(frame&&frame(0,0,0)[1]>=194)anchors52.roofs.push([...frame(0,0,0),r,h,n]);
   cylinder(0,0,0,r,h,c,n,r*.964);
   cylinder(0,h*.092,0,r*1.04,r*.14,band,n,r*1.032);
   cylinder(0,h-.101*r,0,r*1.017,.123*r,band,n);
   section(0,0,r,h,[[1.012,0],[.921,.176],[.728,.311],[.335,.485],[.012,.502]],[roof,roof,blend(roof,ivory,.12),band],n);
   const count=max(4,Math.floor(r*.328));
   for(let j=0;j<count;j++){
     const a=j*tau/count+.196;
     for(let k=0;k<(h>31?3:2);k++){
       const y=h*(.72-.199*k),R=r*(1-.033*y/h);
       box(sin(a)*R,y,cos(a)*R,r*.078,r*.159,r*.036,smoke,0,a);
     }
   }
   for(let i=0;i<4;i++){
     const a=rand(0,tau),b=a+rand(.011,.134),y=h-rand(.18,.91)*r;
     tri(radi(a,r*1.021,h),radi(b,r*1.021,h),radi(a+.016,r*1.022,y),ivy);
   }
 }
 cylinder(0,193.95,0,141,14,0xb6ae90,54,139);
 cylinder(0,207.86,0,137,.76,0x79a660,56);
 for(let i=0;i<19;i++){
   const a=tau*i/19+.048,r=rand(13,23),p=rand(107,133),h=rand(30,62);
   at(a,p,194);
   conservatory(r,h,pick([0xe0dbb8,0xcdd4bc,0xede2c4]),0xc1ad86,pick([0x7e9884,0x729883,0x986855,0x9f6555]),14);
   frame=null;
 }
 for(let i=0;i<15;i++){
   const a=tau*(i+.37)/15,r=rand(13,24);at(a,rand(75,99),208);
   conservatory(r,rand(38,66),0xe4d4b3,0xb59e80,0x917965,11);frame=null;
 }
 for(let i of [2,4,7,9,10,11,14,15,17]){
   const a=tau*i/19,r=rand(12,19);at(a,rand(155,180),194);
   conservatory(r,rand(15,39),0xcecdb0,0x968975,0x866c57,10);frame=null;
 }
 yield;
 complete('07 · 樹下的白塔與錯層屋頂');
 const trunk=0x4d5040;
 vine([[-7,196,-9],[4,228,-5],[15,256,7],[9,287,10],[13,317,0],[-7,367,9]],[51,36,34,27,22,11],trunk,22,.175);
 for(let i=0;i<18;i++){
    const a=tau*i/18;
    const pts=[[6,240+i%3*6,6],radi(a,36,263+rand(-6,11)),radi(a+.11,74,301+rand(-19,19)),radi(a+.1,139,321+rand(-23,28)),radi(a-.09,rand(160,215),rand(313,357))];
    vine(pts,[16,13,12,7,1.21],pick([trunk,0x454237,0x665f41]),9);
    vine([pts[2],radi(a-.061,107,300),radi(a-.262,148,340),radi(a-.194,178,347)],[9,7,4,.26],0x3e4a38,6);
    vine([pts[0],radi(a,42,222),radi(a+.25,75,208),radi(a+.401,124,207)],[19,14,9,1.3],0x686047,7);
 }
 yield;
 complete('08 · 中央古樹和分叉主幹');
 // A continuous crown with lobed rims, shadow undercuts and leaf clusters.
 function foliage(x,y,z,r,sy,sz,base,n=11,m=6,k=1){
   const phase=rand(0,tau);
   grid(n,m,(u,v)=>{
     const a=tau*u,b=(v-.5)*PI,cb=cos(b),sb=sin(b);
     const wave=.105*sin(5*a+phase)+.067*cos(3*a+2.6*b)+.046*sin(8*a-1.2*b+phase);
     const h=1+k*wave*cb;
     const tone=blend(deep,base,.21+.547*v+.264*sb+.76*wave);
     return [[x+r*cb*sin(a)*h,y+sy*sb*(1+.13*wave)+sy*wave*cb*.48,z+sz*cb*cos(a)*h],tone, .709+.34*v+.094*cos(phase+3*a+4*b)];
   });
 }
 const greens=[0x327556,0x377c5a,0x3c825b,0x3c795c,0x518358,0x588f58,0x346e55];
 yield;
 foliage(8,349,-3,201,74,184,0x4b875e,49,15,.415);
 for(const [n,r,y,rad,ry] of [[19,153,312,64,36],[16,128,355,65,46],[11,88,385,59,39],[5,42,400,57,37]]){
   for(let i=0;i<n;i++){
     const a=(i+.38)*tau/n, [x,Y,z]=radi(a,r*rand(.88,1.004),y+rand(-11,10));
     foliage(x+4,Y,z,rad*rand(.9,1.2),ry,rad*rand(.91,1.19),pick(greens),14,7,1.12);
   }
 }
 for(let i=0;i<187;i++){
    const a=tau*R(),e=rand(.028,1.41),r=(207+13*sin(a*5)+6*cos(a*8))*cos(e),d=rand(9.6,26);
    const [x,y,z]=radi(a,r,317+110*sin(e));
    foliage(x+9,y+rand(-25,12),z,d*1.31,.789*d,d,pick(greens),8,4,1.13);
 }
 for(let i=0;i<100;i++){
   const a=tau*R(),[x,y,z]=radi(a,rand(156,203),rand(283,319)),r=rand(4.5,12);
   foliage(x,y,z,r*1.6,r,r*1.22,0x305f49,7,4);
   if(i%4===1)vine([[x,y,z],[x+1,y-8,z-1],[x-1,y-rand(11,24),z+3]],[.9,.63,.035],0x3a5e3c,5);
 }
 const canopy=complete('09 · 分層樹冠與垂葉');
 canopy.geometry.scale(1.095,1,1.095);canopy.geometry.computeBoundingBox();canopy.geometry.computeBoundingSphere();
 let orchard52=true,basinHedges=false;
 function bush(x,y,z,r,c,h=.82){
    if(basinHedges)anchors52.borderHedges.push([...frame(x,y,z),r,r*h]);
    if(orchard52)anchors52.groves.push([x,y,z,r,r*h,c]);
    foliage(x,y+r*h*.45,z,r,r*h,r*.848,c,7,4);
 }
 for(let j=0;j<103;j++){
    const a=rand(.457,tau-.455),[x,y,z]=radi(a,rand(148,195),194);
    const r=rand(3.2,10.8);bush(x,y,z,r,pick([0x558855,0x8bb75e,0x76a557]),rand(.63,1.81));
 }
 for(let j=0;j<60;j++){
    const turn=rand(0,tau),a=Math.abs(cos(turn))<.118?turn+.23:turn,[x,y,z]=radi(a,rand(250,257),139);
    bush(x,y,z,rand(4.3,13),pick([leaf,sage,deep]),rand(.64,1.51));
 }
 yield;
 complete('10 · 高城外緣的小樹林');
 orchard52=false;basinHedges=true;
 // The garden is part of the same model, not a second miniature. Its
 // 1.64 m eye and 0.49 m bench seat are independent scale references.
 const G=194, gz=187;
 frame=space([0,G,gz]);
 const lawn=(x,z)=>.084+.017*cos(x*.39+z*.23)+.012*sin(x*.59-z*.17);
 meadowStart=P.length/3;
 grid(50,34,(s,t)=>{
    const x=lrp(-57,57,s),z=lrp(-31,31,t);
    const g=.96+.107*cos(.243*x+.17*z)+.067*sin(.53*z+.664*x);
    const edge=min(57-abs(x),31-abs(z));
    return [[x,lawn(x,z)*smooth(0,3.5,edge),z],blend(0x4b915c,0x9bc86a,.467+rand(-.08,.1)+sin(.122*x-z*.06)*.26),g]
 },true);
 meadowEnd=P.length/3;
 function path(x,z,X,Z,w){
    const l=Math.hypot(X-x,Z-z),n=Math.ceil(l*.583);
    grid(n,2,(u,v,i)=>{
       const bend=(v-.5)*(w+.2*sin(i*57.82));
       const xx=x+u*(X-x)+bend*(Z-z)/l,zz=z+u*(Z-z)-bend*(X-x)/l;
       return [[xx,lawn(xx,zz)+.041,zz],blend(0xc7ad78,0xf3d890,.41+.24*cos(i*.481)),.9+.086*R()];
    });
 }
 path(-47,6,47,6,2.97);path(5,-29,5,28,2.4);path(-38,-14,37,-14,1.7);
 path(-37,19,28,19,1.41);path(25,19,25,-14,1.98);path(-34,18,-34,-17,1.61);
 for(let i=0;i<102;i++){
    const x=rand(-42,42),z=pick([5.5,6.4])+rand(-.9,.9);
    box(x,lawn(x,z)+.042,z,rand(.1,.37),.019,rand(.087,.22),0xd1c194,0,rand(0,2));
 }
 yield;
 complete('11 · 雙軸草庭和風化的石路');
 function column(x,z,h,r,broken=false){
   box(x,.27,z,r*3.4,.37,r*3.4,stucco);
   cylinder(x,.45,z,r*1.53,.224,0xc2b188,12);
   cylinder(x,.664,z,r*1.28,.226,ivory,12);
   cylinder(x,.89,z,r,h-.89,0xd6d1ac,18,r*.78);
   for(let i=0;i<10;i++){
     const a=tau*i/10;
     rod([x+.999*r*sin(a),.91,z+.999*r*cos(a)],[x+.78*r*sin(a),h-.01,z+.78*r*cos(a)],r*.118,ivory,r*.085,5,false);
   }
   if(broken)return;
   section(x,z,r,h,[[.775,0],[1,.164],[1,.286],[.814,.325],[1.14,.771],[1.23,.96],[1.39,1.086],[1.39,1.24],[.001,1.24]],[0x766f54,ivory,stucco],16);
   for(let j=0;j<4;j++){
      const q=j*halfPi;
      box(x+sin(q)*r*.89,h+.5*r,z+cos(q)*r*.89,r*.234,r*.45,r*.129,0xb9aa87,0,q);
   }
 }
 const halfPi=PI*.5;
 frame=space([0,G,gz]);
 for(const [x,z,h,r] of [[-23,-1,12,.82],[-12,-1,13,.84],[-1,-1,13,.82],[15,-1,2.75,.83],[30,-1,12,.81],[36,16,7.2,.591]]){
   column(x,z,h,r,h<4);
   shadow(x+2,z-4,1.6,5.6,0x568451,lawn,-.38,.016);
 }
 rod([14,.98,-2.91],[9,.98,-10.7],.87,stucco,.74,12);
 rod([9,.98,-10.71],[8.66,.992,-11.29],1.03,ivory,1.14,12);
 for(let i=0;i<8;i++)box(13+rand(-2,2),.36,rand(-3,-1),rand(.33,1.07),rand(.35,.924),rand(.22,.883),stucco,rand(-.28,.248),i);
 for(let j=0;j<7;j++){
   const x=16+j*2.2;box(x,.29,13,2.187,.42,.64,topstone);
   if(j<4)cylinder(x,.492,13,.202,rand(.64,1.22),ivory,9);
 }
 yield;
 complete('12 · 立柱、倒柱與殘牆');
 for(const [x,z,r] of [[-15,14,4.88],[18,-19,5.487]]){
   frame=space([x,G,gz+z]);
   ring(0,tau,r-.44,r+.22,.113,.465,0xc0b983,32);
   cylinder(0,.16,0,r-.44,.147,0x2d7982,40);
   for(let i=0;i<28;i++){
     const [u,_,v]=radi(rand(0,tau),r*rand(.16,.8));
     if(i%3===1)cylinder(u,.311,v,.175,.02,0x639454,7);
     else box(u,.313,v,rand(.069,.29),.016,.047,0xc5f1e1,0,.37);
   }
   if(z>0){
     for(let i=0;i<8;i++){
        const a=1.95+.3*i;const [u,_,v]=radi(a,r+.05);
        cylinder(u,.43,v,.131,3.006,ivory,9,.12);
     }
     ring(1.81,4.21,r-.21,r+.312,3.38,3.613,ivory,18);
   }
   frame=null;
 }
 yield;
 complete('13 · 雨水圓池與弧形花棚',enamel);
 frame=space([0,G,gz]);
 for(let j=0;j<100;j++){
   let x=rand(-47,46),z=rand(-24,26);
   if(Math.hypot(x-1.72,z-11)<3.23||Math.hypot(x-7.6,z-10.53)<3.38||Math.hypot(x-9.6,z-3.987)<2.56||Math.hypot(x+19,z-3.71)<2.48||abs(x-5)<3.4||abs(z-6)<2.97||abs(z-19)<2.28||abs(x-25)<2.2||abs(x+34)<2.2||abs(z+14)<1.93||Math.hypot(x+15,z-14)<6.5||Math.hypot(x-18,z+19)<7.6)continue;
   const r=rand(.61,2.22);
   bush(x,.1,z,r,pick([0x7daa57,0x54954d,0x58994f,0x5b994e]),rand(.59,1.22));
 }
 for(let i=0;i<14;i++){
    const x=-38+5.9*i,z=rand(-28,-24.9);
    if(abs(x-5)<4)continue;
    cylinder(x,.11,z,.25,3.64,wood,6,.176);
    anchors52.borderTrees.push([x,G+4.9,gz+z,1.62,4.11,1.77]);
    const begin=P.length/3;
    foliage(x,4.9,z,1.62,4.11,1.77,0x508850,9,5,.7);
    anchors52.borderCanopy[14].push([begin,P.length/3]);
 }
 for(let i=0;i<1040;i++){
   const x=rand(-22,22),z=rand(1,18);
   if(abs(x-5)<1.58||abs(z-6)<1.86||Math.hypot(x+15,z-14)<5.3)continue;
   const w=rand(.097,.265),h=rand(.116,.391),y=lawn(x,z);
   tri([x-w*.094,y,z],[x+w*.06,y,z],[x+.111,y+h,z],0x629346);
   tri([x-.08,y,z],[x-.032,y,z],[x-.11,y+h*.75,z+.032],sage);
   if(i%2===0){
     const c=pick([0xffefc2,0xffcd43,0xf3b096,0xf5e6e2]);
     edge4([x+.045,y+h-.02,z],[x+.142,y+h-.007,z-.042],[x+.16,y+h+.045,z],[x+.076,y+h+.057,z+.049],c);
   }
 }
 yield;
 complete('14 · 花草、綠籬與遠柏');
 // A caretaker's compact two-wheel seed wagon, two benches, pots, rain can:
 // ordinary human-scale objects rather than a replica of a movie character.
 frame=space([7.6,G+.1,gz+10.53],-.42);
 for(let j=0;j<4;j++)box(0,.452,(j-1.5)*.262,.704,.086,.254,wood);
 for(const s of [-1,1]){
   for(let i=0;i<3;i++)box(s*.349,.521+i*.115,0,.048,.102,1.065,i%2?wood:cedar);
   box(0,.691,s*.51,.681,.337,.044,cedar);
   for(let j=0;j<2;j++)box(s*.362,.636,j?.46:-.46,.058,.449,.061,steel);
   const e=s*.471;
   for(let i=0;i<16;i++){
     const wheel=a=>[e,.33+.325*sin(a),-.027+.325*cos(a)];
     const p=wheel(tau*i/16),q=wheel(tau*(i+1)/16);
     rod(p,q,.024,steel,.024,5,false);
     if(i%2===0)rod([e,.33,-.027],p,.015,wood,.015,5,false);
   }
   rod([s*.271,.41,.235],[s*.331,.92,1.591],.04,wood,.037,6);
 }
 rod([-.472,.33,-.027],[.472,.33,-.027],.065,steel,.065,7);
 for(let j=0;j<3;j++){
    const x=j%2?.084:-.101,z=.3*(j-1);
    cylinder(x,.511,z,.114,.395,0xb55b36,9,.168);
    cylinder(x,.852,z,.184,.069,clay,9);cylinder(x,.919,z,.147,.011,0x403736,9);
    for(let i=0;i<6;i++){
       const a=tau*i/6,d=rand(.088,.254);
       const here=[x,.931,z],bud=[x+d*sin(a),rand(1.056,1.319),z+d*cos(a)];
       rod(here,bud,.008,leaf,.006,4,false);ell(...bud,.067,.051,.058,pick([0xeea23a,0xfaeba7,0xf7c3a2]),6,4);
    }
 }
 cylinder(-.61,0,.74,.123,.341,0x56786d,10,.117);
 rod([-.61,.036,.77],[-.684,.33,1.041],.043,0x678679,.021,7);
 vine([[-.61,.246,.655],[-.61,.42,.572],[-.61,.498,.722],[-.61,.35,.83]],[.016,.016,.016,.016],brass,6);
 frame=null;
 for(const [x,z,a] of [[1.72,11,PI*.5],[-19,3.71,.1],[9.6,3.987,-.09]]){
    frame=space([x,G+.1,gz+z],a);
    for(const s of [-1,1]){
       box(s*.694,.202,0,.202,.424,.421,stucco);
       box(s*.694,.623,-.19,.096,.75,.077,wood);
    }
    for(let i=0;i<4;i++)box(0,.451,i*.119-.177,1.929,.071,.112,i%2?cedar:wood);
    for(let i=0;i<2;i++)box(0,.708+i*.147,-.198,1.942,.129,.055,cedar);
 }
 yield;
 complete('15 · 園丁小車、盆栽、長椅');
 // Gardening precinct. A gravity-fed cistern wraps the west lawn;
 // shadowed passage behind, small inset crossing and plants over its rim.
 frame=space([0,G,gz]);
 for(const [x,z,w,d] of [[-24,-19,19,4.61],[-29,-6,2.71,22],[32.2,9.97,5.8,8.64],[-1,-21,21,4.21]]){
   box(x,.152,z,w,.061,d,0x266175);
   for(const s of [-1,1]){
     box(x+s*(w*.5+.14),.269,z,.29,.34,d+.45,0xadad85);
     box(x,.269,z+s*(d*.5+.132),w+.44,.34,.276,0xbab38d);
   }
   for(let j=0;j<42;j++){
      const xx=x+rand(-.425,.425)*w,zz=z+rand(-.421,.421)*d;
      if(j%5===1)cylinder(xx,.196,zz,.224,.015,leaf,6);
      else box(xx,.191,zz,rand(.13,.57),.01,.033,0x8cb9c3,0,.45);
   }
 }
 box(-29,.5,-14,4.61,.203,1.91,topstone);
 for(let i=-1;i<=1;i++){
   const x=i*8-12.38;
   const base=frame;frame=space([x,G,gz-30]);
   vault(8.04,i===0?8.45:6.72,1.5,0xa59c7a,stucco,0,0,.127,10);
   frame=base;
 }
 // Back edge: mature shade trees layered against a true curved wall.
 for(let j=0;j<17;j++){
   const x=j*4.16-33.97,z=-30+rand(-3.27,.51),r=rand(2.3,5.31);
   if(j===8||j===9)continue;
   vine([[x,.01,z],[x+.088,2.3,z-.14],[x-.263,4.35,z+.073],[x+.73,6,z+.4]],[.437,.347,.242,.131],0x684e34,7);
   anchors52.borderTrees.push([x,G+5.65,gz+z,r,r*.91,r]);
   const begin=P.length/3;
   foliage(x,5.65,z,r,r*.91,r,pick([leaf,0x598b53,0x428848]),9,6,1.23);
   foliage(x+1.37,7.9,z+1.51,r*.818,r*.623,r*.793,pick([0x679b51,0x548c4e]),7,5,1.12);
   anchors52.borderCanopy[18].push([begin,P.length/3]);
 }
 for(let j=0;j<53;j++){
   const x=pick([-36,36])+rand(-5,4),z=rand(-22,18);
   if(abs(z-6)<3||abs(x+34)<1.77)continue;
   bush(x,.13,z,rand(.48,2.73),pick([0x527b3c,0x77a458,0x679349,0x648843]));
 }
 for(let j=0;j<7;j++){
   const x=rand(-18,-12),z=rand(.13,2.99);
   bush(x,.19,z,rand(.74,1.27),pick([0x54843d,0x78b061]));
 }
 // Human-scale cast shadows against the paths, not fake picture planes.
 shadow(7.84,10.32,.62,.92,0x446b40,lawn,-.31,.017);
 shadow(1.78,11,.44,1.093,0x467642,lawn,.06,.019);
 shadow(9.84,3.91,1.17,.36,0x43683b,lawn,.026,.017);
 basinHedges=false;
 yield;
 complete('18 · 蓄水園、引水渠和綠蔭拱廊');
 for(let i=-5;i<6;i++){
   const a=.105*i,h=9+2.3*cos(a*19);
   at(a,139.2,G);
   vault(14.64,h,3.91,0xab9a74,0xe4d19b,.12,.41,.077,8,true);
   box(0,h+1.47,0,14.78,2.79,4.81,0xb8ad89);
   box(0,h+2.96,0,14.81,.557,5.25,0xe1d5ac);
   for(let k=0;k<3;k++){
     const x=rand(-6.4,6.4),y=h+3.43;
     vine([[x,y,2.53],[x-.35,y-1.82,2.78],[x+.39,y-3.25,2.93],[x-.21,y-rand(4,7),2.74]],[.36,.29,.18,.027],0x41613f,4);
     bush(x,y-.35,1.84,rand(1.104,2.264),pick([leaf,sage,ivy]),.63);
   }
   frame=null;
 }
 for(let i=0;i<29;i++){
    const a=tau*(i+.12)/29;
    if(i%7===0)continue;
    const r=rand(171,196);
    if(abs(sin(a))*r<39&&cos(a)>0)continue;
    at(a,r,G);
    for(let j=0;j<3;j++){
      const x=rand(-5,6),z=rand(-3,4),R=rand(2,4.1);
      const H=rand(3,5);cylinder(x,0,z,R,H,0xdac099,9);cylinder(x,H-.01,z,R+.52,2.2,0x925d40,9,.27);
    }
    frame=null;
 }
 yield;
 complete('19 · 白塔底層的藤蔭迴廊與露臺村舍');
 // Intermediate settlement. The stepped main island is not an empty lawn:
 // a continuous cistern walk follows the old parapet and breaks at overlooks.
 for(let i=0;i<22;i++){
    const a=(i+.6)*tau/22;
    ring(a,a+tau/22-.011,283,288.2,139.11,139.65,0xbdaf77,8);
    const rr=r=>Math.abs(a+.13-r)<.193;ring(a,a+tau/22-.022,307,309,139.09,rr(.765)||rr(4.532)?139.325:140.83,0xb7a27c,7);
    at(Math.abs(cos(a))<.103?a+.212:a,259,139);
    if(i%5===1||i%5===3){
      conservatory(10.5,19.6,0xbd9f75,0xa8825e,0x805644,10);
      for(let j=0;j<3;j++){
        const x=rand(-6,4),q=rand(11,17);
        vine([[x,18,10],[x-.27,q*.91,10.4],[x+1.17,8,10.91],[x-.84,5,10.65]],[1.09,.82,.52,.04],0x456339,4);
      }
    }else{
      for(let j=0;j<3;j++){
        const x=-10+10*j;
        box(x,2.049,0,9.1,4.21,7.4,0xd2b388);
        for(let d of [-1,1])box(x+d*2.38,5.03,0,5.63,.41,8.9,0x985d43,0,0,-d*.399);
        box(x,1.39,3.71,1.47,2.7,.12,0x4d4d48);
      }
    }
    frame=null;
    for(let j=0;j<4;j++){
       const theta=a+rand(.02,.13),p=(Math.abs(theta-.765)<.053||Math.abs(theta-4.532)<.056)?theta+.126:theta,[x,Y,z]=radi(p,rand(304.7,306.8),139.02);
       bush(x,Y,z,rand(1.47,2.19),pick([sage,leaf,0x4e7650]),rand(.75,1.56));
    }
 }
 yield;
 complete('20 · 中層環城步道和沿街小屋');
 // True volumes in front of an unlit vertex-colour atmospheric sphere.
 // No background photographs, billboards or exported sky files.
 const sky=t=>blend(0x7bbdd8,0x328aba,smooth(-.41,.713,t));
 grid(37,82,(u,v)=>{const a=u*tau,b=(v-.5)*PI,y=sin(b),r=3570;return[[r*cos(b)*sin(a),r*y,r*cos(b)*cos(a)],sky(y),.96+.035*cos(a+1.1)]},true);
 yield;
 complete('16 · 天空漸層',sea);
 function cloud(x,y,z,r,sy,sz,n=10,m=5){
   const phase=rand(0,tau);
   grid(n,m,(u,v)=>{
      const a=tau*u,b=(v-.5)*PI,c=cos(b),w=1+.097*sin(5*a+phase)*c+.05*sin(11*a+3*b);
      const shade=clampSky(.38+.52*sin(b)+.134*sin(a+1)*c+.042*cos(6*a+3*b));
      return [[x+sin(a)*r*c*w,y+sy*sin(b),z+sz*c*cos(a)*w],blend(0x8bbcd7,0xfdf6dd,shade)];
   });
 }
 const clampSky=x=>cap(x,.03,1);
 for(let i=0;i<22;i++){
    const a=i*tau/22,[x,y,z]=radi(a,rand(1452,1961),rand(-185,25)),r=rand(224,416);
    for(let j=0;j<8;j++){
       const t=rand(-1,1);
       cloud(x+r*t*cos(a),y+rand(-94,123)*(1-abs(t)),z-r*t*sin(a),rand(.46,.94)*r,rand(.43,1.21)*r*(1-.5*abs(t)),r*.67);
    }
 }
 for(let i=0;i<51;i++){
   const a=i*tau/51,[x,y,z]=radi(a,rand(455,1154),rand(-576,-459)),r=rand(167,327);
   cloud(x,y,z,r,rand(76,152),r*.68);
 }
 for(let i=0;i<9;i++){
   const a=-.886+i*.483,[x,y,z]=radi(a,rand(456,741),rand(-349,-319));
   for(let j=0;j<4;j++){
      const r=rand(27,72);cloud(x+j*52,y+rand(-17,21),z+rand(-43,21),r*1.34,.47*r,r*.671,9,4);
   }
 }
 for(const [x,y,z,r] of [[-746,-71,456,132],[621,-127,176,143],[-1166,123,-531,172],[773,245,-1159,182]]){
    for(let i=0;i<12;i++){
      const k=rand(-1,1);cloud(x+k*1.3*r,y+(1-k*k)*r*.77+rand(-.4,.31)*r,z+rand(-.55,.19)*r,rand(.32,.93)*r,rand(.31,.64)*r,rand(.29,.86)*r);
    }
 }
 yield;
 complete('17 · 積雲、薄霧與下層雲海',sea);
 // All additions share the previous approved scene coordinates. Reuse its
 // skyline and garden verbatim; release only two portals and road clearances.
 const roads=[],places=[];
 const mod=(x,m=tau)=>(x%m+m)%m,adist=(a,b)=>abs(mod(a-b+PI)-PI);
 const interp=(a,b,k)=>a.map((q,i)=>q+(b[i]-q)*k);
 const xdist=(a,b)=>Math.hypot(a[0]-b[0],a[2]-b[2]);
 const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
 const centre=(p,q)=>interp(p,q,.5);
 const gapL=1.034,gapR=1.487,Y0=76,Y1=139.65,Y2=194.275;
 const bend=a=>smooth(.938,1.148,a)*(1-smooth(1.359,1.576,a));
 const outer=a=>radi(a,391-32*bend(mod(a)),Y0-4.72*smooth(.999,1.171,mod(a))*(1-smooth(1.34,1.515,mod(a))));
 const mid=a=>radi(a,285.65,Y1);
 const upper=a=>radi(a,218.9,Y2);
 const sweep=(from,to,n,f)=>Array.from({length:n+1},(_,i)=>f(lrp(from,to,i/n),i/n));
 const junctions=[];
 const remember=(id,label,path,width,style,closed=false)=>{
   // Stagger intersection pavements by only a kerb's height.
   let lift=id==='mid'?.041:id==='upper'?.056:id.startsWith('avenue')?.099:id==='atrium'?-.049:id==='court'||id==='lower'?.052:id.startsWith('echo')?.106:id.startsWith('break')?.042:0;
   if(lift)for(let k of path)k[1]+=lift;
   const road={id,label,path,width,style,closed};roads.push(road);
   if(!closed)junctions.push(path[0],path.at(-1));
   return road;
 };
 const smoothLine=(keys,segs=40)=>new T.CatmullRomCurve3(keys.map(v=>V(...v)),false,'centripetal').getPoints(segs).map(v=>v.toArray());
 const add=(a,b)=>a.concat(b.slice(1));
 const parkA=.0219;
 const S1=.001,F1=.765,S2=3.47,F2=4.532;
 const S3=2.527,F3=3.755,S4=5.002,F4=tau+.116;
 function contour(id,label,a,b,high){
    const start=high?mid:outer,end=high?upper:mid,H=high?Y2:Y1,L=high?Y1:Y0,rd=high?274.6:362;
    const H1=high?198.92:H;
    const keys=[start(a),radi(a,high?280.18:378,L),radi(a+.015,rd+.81,L+.34)];
    for(let i=0;i<=32;i++){
       const u=i/32;
       keys.push(radi(lrp(a+.048,b-.053,u),rd+(high?-.913:.9)*sin(u*PI*2),lrp(L+1.26,H1-1.185,u)));
    }
    keys.push(radi(b-.017,rd-1.66,H1-.24),radi(b,rd-8.68,H1));
    if(high)keys.push(radi(b,244,198.12),radi(b,232,196.71));else keys.push(radi(b,332,H),radi(b,303,H));
    keys.push(end(b));
    return remember(id,label,smoothLine(keys,106),7.8,'stair');
 }
 const lowerLoop=remember('outer','外環巡城道',sweep(0,tau,432,a=>outer(a)),10.4,'wall',true);
 const middleLoop=remember('mid','中環舊市集',sweep(0,tau,344,a=>mid(a)),7.28,'market',true);
 const topLoop=remember('upper','花園巡禮道',sweep(0,tau,294,a=>upper(a)),7.39,'upper',true);
 const ascent=contour('dawn','東側曙光長坡',S1,F1,false);
 const west=contour('dusk','西側晚霞長坡',S2,F2,false);
 const crownPass=contour('cedar','古杉坡道',S3,F3,true);
 const gardenPass=contour('sky','花園長坡',S4,F4,true);
 const GateX=285.65;
 const rootPath=remember('gate','東西穿城拱廊',sweep(-GateX,GateX,152,x=>[x,139.65,0]),9.71,'gate');
 // Four connected loops, not a chain of teleports.
 const heart=a=>radi(a,94.5,139.65);
 const innerLoop=remember('court','古根環庭',sweep(0,tau,124,a=>heart(a)),8.38,'heart',true);
 const courts=remember('atrium','貫庭水道',sweep(-169,169,92,z=>[0,139.65,z]),8.53,'gate');
 const lightLoop=remember('lower','石柱列廊',sweep(0,tau,201,a=>radi(a,169,139.65)),6.58,'heart',true);
 for(const a of [0,.5*PI,PI,1.5*PI])junctions.push(heart(a),radi(a,169,139.65));
 junctions.push([0,139.65,0]);
 for(const a of [.25*PI,.75*PI,1.25*PI,1.75*PI]){
   remember('echo'+roads.length,'遺跡通廊',sweep(94.5,169,22,r=>radi(a,r,139.65)),5.81,'gate');
 }
 // Two dead ends face each other across the missing wall. The unbroken
 // walking route curves inwards several metres lower than the closure signs.
 const deadA=remember('breakA','斷橋東端',sweep(.915,1.142,23,a=>radi(a,391,Y0)),8.405,'break');
 const deadB=remember('breakB','斷橋西端',sweep(1.594,1.365,23,a=>radi(a,391,Y0)),8.405,'break');
 const flowering=remember('garden','花園岔路',sweep(218.96,168,32,z=>[5,194.179,z]),2.219,'garden');
 // Some interconnections extend beyond the formal promenades.
 for(let i=0;i<4;i++){
   const a=i*PI*.5+.32;
   remember('avenue'+i,'舊城露臺步道',sweep(a,a+1.17,56,(q,u)=>radi(q,285.65+15.45*sin(PI*u),139.65)),4.29,'market');
 }
 // No cutting into the old skyline. Keep old windows and garden. Only move
 // vegetation that conflicts with an actual promenade, or a transverse portal.
 function xzNear(p,a,b,tol){
   const u=b[0]-a[0],v=b[2]-a[2],w=(u*u+v*v)||1;
   const t=cap(((p[0]-a[0])*u+(p[2]-a[2])*v)/w);
   return abs(p[1]-lrp(a[1],b[1],t))<tol+5&&Math.hypot(p[0]-a[0]-u*t,p[2]-a[2]-v*t)<tol;
 }
 const cached=group.children.slice();
 for(const o of cached){
   const id=parseInt(o.name);
   if(id!==5)continue;
   const g=o.geometry,attr=g.attributes.position,colors=g.attributes.color,ix=g.index.array;
   const pos=j=>[attr.getX(j),attr.getY(j),attr.getZ(j)],tint=j=>[colors.getX(j),colors.getY(j),colors.getZ(j)];
   let keep=[],cropped=[];
   const cutFace=(face,k,bound,sg)=>{
     const inside=[],outside=[];
     for(let i=0;i<face.length;i++){
       const p=face[i],q=face[(i+1)%face.length],A=sg*(p[k]-bound),B=sg*(q[k]-bound);
       (A>=0?inside:outside).push(p);
       if((A>=0)!==(B>=0)){const v=interp(p,q,A/(A-B));inside.push(v);outside.push(v)}
     }
     return [inside,outside];
   };
   for(let j=0;j<ix.length;j+=3){
      const indices=[ix[j],ix[j+1],ix[j+2]],v=indices.map(pos);
      const p=interp(centre(v[0],v[1]),v[2],1/3),r=Math.hypot(p[0],p[2]),a=mod(Math.atan2(p[0],p[2]));
      if(id===5){
         // Clip the two entrances, not entire facade triangles. Rebuild the
         // clipping boundary with stone tunnel walls and arch stones below.
         const ymin=min(...v.map(q=>q[1])), ymax=max(...v.map(q=>q[1])),
         zmin=min(...v.map(q=>q[2])), zmax=max(...v.map(q=>q[2]));
         if(ymax>138.99&&ymin<151.92&&zmin<7.42&&zmax>-7.42){
           let poly=indices.map(k=>[...pos(k),...tint(k)]);
           for(const [k,h,s] of [[2,-7.42,1],[2,7.42,-1],[1,138.99,1],[1,151.92,-1]]){
              const [next,part]=cutFace(poly,k,h,s);
              if(part.length>2)cropped.push(part);poly=next;if(!poly.length)break;
           }
           continue;
         }
      }
      keep.push(...indices);
   }
   g.setIndex(keep);g.computeBoundingBox();g.computeBoundingSphere();
   if(cropped.length){
     for(const part of cropped){
       const next=P.length/3;
       for(let p of part){P.push(...p.slice(0,3));C.push(...p.slice(3))}
       for(let j=1;j<part.length-1;j++)idx.push(next,next+j,next+j+1);
     }
     complete('21 · 東西門石牆收邊');
   }
 }
 // Road sections are the source for both rendering and collisions.
 // Corners share a cross-section rather than overlapping independent boxes.
 const railPairs=[],boardPairs=[],scalePosts=[];
 const roadTone={wall:0xb18a5b,stair:0xb58759,break:0x94734e,market:0xc49e75,
 upper:0xd4c295,gate:0xb6a683,heart:0xc49c6b,garden:0xcdb587};
 function rowAt(R,i){
    const q=R.path,p=q[i],A=q[i-1]??(R.closed?q[q.length-2]:p),B=q[i+1]??(R.closed?q[1]:p);
    const step=xdist(A,B),nx=-(B[2]-A[2])/step,nz=(B[0]-A[0])/step;
    return (x,h=0)=>[p[0]+x*nx,p[1]+h,p[2]+x*nz];
 }
 function span(u,v,x1,x2,y1,y2,c,extra=true){
    edge4(u(x1,y2),v(x1,y2),v(x2,y2),u(x2,y2),c,1.03);
    if(!extra)return;
    edge4(u(x1,y1),v(x1,y1),v(x1,y2),u(x1,y2),c,.64);
    edge4(u(x2,y2),v(x2,y2),v(x2,y1),u(x2,y1),c,.806);
    edge4(u(x1,y1),u(x2,y1),v(x2,y1),v(x1,y1),c,.53);
 }
 function post(p,w,h,shade,hat=0){
    box(p[0],p[1]+.5*h,p[2],w,h,w,shade);
    if(hat)box(p[0],p[1]+h+.055,p[2],w+.12,.11,w+.12,hat);
 }
 function banner(p,c,height=3.87){
   const [x,y,z]=p;
   post(p,.364,.79,0x705f47,brass);
   rod([x,y+.846,z],[x,y+height,z],.072,wood,.053,6);
   rod([x-.214,y+height-.188,z],[x+.83,y+height-.188,z],.049,steel,.049,5);
   const point=(k,u)=>[x+.106+.685*u+.083*sin(3*k),y+height-.214-k*1.414-.136*sin(u*PI)*k,z+.192*sin(6*k)];
   grid(2,5,(u,v)=>[point(v,u),u<.5?c:blend(c,ivory,.06)]);
   const q=point(.55,.45);box(...q,.264,.264,.036,0xfbe49e,0,0,.785);
   ell(x,y+height+.052,z,.105,.155,.105,brass,6,4);
 }
 const shades={wall:0xb4563a,market:0x307b6d,upper:0x745385,stair:0xaf7641,heart:0x326a77,gate:0x326a77};
 for(const [ri,road] of roads.entries()){
    const {id,path:q,width,style,closed}=road,w=width*.5;
    const rail=style==='wall'||style==='break'||style==='stair',deck=roadTone[style];
    // The landing-side ring is also a maintenance road. Widen the actual
    // masonry south bend, then blend back into the existing pedestrian ring.
    const drawRow=i=>{
       const at=rowAt(road,i);
       if(id!=='outer')return at;
       const a=adist(Math.atan2(q[i][0],q[i][2]),0);
       const scale=1+(1-smooth(.32,.53,a))*3.55/w;
       return (x,h=0)=>at(x*scale,h);
    };
    let length=0,incline=0;
    for(let i=0;i<q.length-1;i++){
       const a=q[i],b=q[i+1],j=centre(a,b),u=drawRow(i),v=drawRow(i+1);
       length+=distance(a,b);incline=max(incline,abs(b[1]-a[1])/xdist(a,b));
       if(style==='garden')continue;
       const thickness=rail?1.58:style==='heart'?.46:.612;
       chainage52.push([P.length/3,w,length-distance(a,b),length]);
       span(u,v,-w,w,-thickness,0,blend(deck,ivory,.014+.057*((i*7)%5)/5));
       for(const s of [-1,1]){
         const x=s*(w-.28);
         span(u,v,x-.117,x+.117,.013,.018,i%9===0?0x9d6544:0xe5d29f,false);
         if(!rail||style==='stair'&&Math.hypot(j[0],j[2])<307&&Math.hypot(j[0],j[2])>281.24)continue;
         // Uplands where paths meet have open parapets on the crossing side.
         const breakJ=junctions.some(p=>abs(p[1]-j[1])<4&&xdist(p,j)<11.24);
         const angle=mod(Math.atan2(j[0],j[2]));
         if((breakJ&&style!=='break')||(id==='outer'&&adist(angle,0)<(s>0?.045:.029))||(style==='break'&&(i<8))||
            (style==='wall'&&((angle>.85&&angle<1.053)||(angle>1.47&&angle<1.64))))continue;
         const f=x-.136,F=x+.136;
         span(u,v,f,F,0,.801,0x8d765b);
         span(u,v,f-.061,F+.061,.8,.96,0xd6b785);
         if(style==='stair'||style==='wall')anchors52.parapets.push({a:u(x),b:v(x),id,i,s});
         railPairs.push([u(x),v(x)]);if(i%3===0)post(u(x),.44,1.174,0x8d7659,0xdabc8a);
       }
       // The four inter-ring ascents already carry continuous masonry.
       // Omit their old 1 cm-high painted stripe, keeping the actual slab,
       // edge detail, climbing arrows and all route samples unchanged.
       if(i%2===0&&road!==ascent&&road!==west&&road!==crownPass&&road!==gardenPass){
          const dy=u(-w+.59,.01),ey=u(w-.59,.01),fy=v(w-.59,.01),gy=v(-w+.59,.01);
          edge4(dy,ey,interp(ey,fy,.012),interp(dy,gy,.012),0x836f53);
       }
       if(style==='stair'&&i%7===3){
         const q=u(0,.044),v1=v(0,.049),k=interp(q,v1,.185);
         for(let s of [-1,1]){
           const p=u(.65*s,.044),m=u(.43*s,.044);tri(p,m,k,0xf2dca5);
         }
       }
       if(Math.hypot(j[0],j[2])>54&&shades[style]&&i%(style==='stair'?28:21)===11){
         const p=u(w-.569);
         if(!junctions.some(j=>distance(j,p)<14))banner(p,shades[style],style==='gate'?3.75:4.468);
       }
       if(rail&&i%4===2){
         const rad=Math.hypot(j[0],j[2]),ang=Math.atan2(j[0],j[2]);
         if(style==='stair'){
           const bottom=rad>330?52:137.8;
           if(j[1]-bottom>3.73){
             cylinder(j[0],bottom,j[2],1.08,j[1]-bottom-1.13,0x7e6854,7,.871);
             rod([j[0],bottom+3,j[2]],radi(ang,rad>330?328:250,j[1]-6),.76,0x766451,.97,6);
           }
         }else{
           rod(radi(ang,rad,j[1]-1),radi(ang,rad+21,j[1]-23),.88,0x997555,1.32,6);
         }
       }
    }
    if(style==='break'){
       const u=rowAt(road,q.length-1);
       for(const x of [-3.85,-1.88,0,1.88,3.85])post(u(x),.311,1.65,wood,brass);
       for(let i=0;i<3;i++){
          const p=u(-4.13,.4+.45*i),r=u(4.13,.4+.45*i);
          rod(p,r,.147,i===1?0xad3f28:wood,.147,6);
       }
       for(let s of [-1,1]){
          rod(u(0,.34),u(3.85*s,1.53),.088,ivory,.087,5);
       }
       boardPairs.push([u(-4.1),u(4.1)]);
    }
    if(style==='break'){road.fence=q.at(-1);length-=distance(q.at(-2),q.at(-1));q.pop()}
    road.length=length;road.incline=incline;
    if([0,2,6,10,roads.length-1].includes(ri))complete('2'+([0,2,6,10,roads.length-1].indexOf(ri)+2)+' · '+['外環巡城道','中段與花園環道','四座跨層長坡','內城交叉廊道','遺跡支路、護欄與斷橋木柵'][[0,2,6,10,roads.length-1].indexOf(ri)]);
 }
 // Restore large openings as physically continuous barrel-vaulted galleries.
 const pale=0xd2b785, slate=0x53686a, amber=0xf5be5e, granite=0x877d69;
 for(let s of [-1,1]){
    const ya=s*PI*.5;
    for(let z of [-1,1]){
      box(s*224,145.65,z*7.55,66,12.65,.49,0x776555);
      box(s*225,140.12,z*6.93,69,1.31,.774,granite);
    }
    box(s*224,152.29,0,66,1.14,15.11,0xa99270);
    for(let i=0;i<7;i++){
       const x=195+i*10.45;
       frame=space([s*x,139.63,0],ya);
       vault(15.6,11.75,1.76,granite,pale,0,0,.117,10);
       for(let q of [-1,1]){
          box(q*5.944,.92,0,1.34,1.81,2.29,0xb7a071);
          box(5.88*q,4.33,.882,.41,.56,.63,amber);
          box(5.88*q,4.75,.882,.61,.13,.73,0x5d5346);
       }
       frame=null;
    }
    for(let j of [-1,1])banner([258*s,139.65,j*4.768],0x277679,5.4);
 }
 yield;
 complete('27 · 貫城雙門與有頂石隧道');
 // This is the actual lower chamber, in the unfilled volume below the old
 // crown. The 70×70 m reserve under the trunk remains free of objects.
 const H0=139.65;
 cylinder(0,139.025,0,200,.108,0x697966,112);
 box(0,139.369,0,76,.413,76,0x988971);
 for(let s of [-1,1]){
    for(let k of [-1,1]){
       const x=35.92*s,z=35.92*k;
       post([x,H0,z],.682,1.08,granite,amber);
       box(x-2*s,H0+.019,z,4.42,.035,.179,amber);
       box(x,H0+.019,z-2*k,.179,.035,4.42,amber);
    }
 }
 for(let j=0;j<8;j++){
   const a=tau*(j+.5)/8,off=(j%2?1:-1);
   // Sculptural roots outside the central clearance and corridor legs.
   const stem=[radi(a,51,184.9),radi(a+.082*off,54,173),radi(a-.084*off,62,163),radi(a,64,152),radi(a+.057*off,68,144),radi(a+.135*off,81,139.06)];
   vine(stem,[10.1,8.78,7.46,6.33,3.66,.49],pick([0x76603f,0x796551,0x715236]),11,.19);
   vine([stem[1],radi(a,68,162),radi(a-.112*off,75,147),radi(a-.172*off,80,139.28)],[3.258,3.66,2.05,.33],0x66523b,8);
   for(let q=0;q<9;q++){
     const [x,y,z]=radi(a+rand(-.157,.158),rand(59,79),139.144);
     const size=rand(.799,3.37);
     bush(x,y,z,size,pick([0x47805d,0x718751,0x549460]),.77);
     vine([[x,182,z],[x+.19,175,z-.315],[x+.508,rand(157,174),z+.4]],[.181,.131,.024],leaf,4);
   }
   at(a,122,H0);
   for(let s of [-1,1]){
      const x=s*6.75;
      box(x,1.057,0,2.387,2.62,2.47,0xc6b79c);
      cylinder(x,2.34,0,1.17,rand(11,24),0xb5b497,10,.771);
      box(x,4.35,0,2.71,.538,2.781,slate);
      box(x,5.1,.021,2.078,.376,2.03,0xd29d57);
   }
   frame=null;
   const [x,y,z]=radi(a,142,139.15);
   cylinder(x,y,z,10.5,.16,0x377876,24);
   frame=space([x,y,z]);ring(0,tau,10.03,10.83,.01,.855,0x96947a,28);
   for(let q=0;q<27;q++){
     const [u,w,v]=radi(rand(0,tau),rand(.45,9.5),.182);
     cylinder(u,w,v,.38,.023,pick([0x6b9750,0xa7bf71,0xb8c17e]),6);
   }
   frame=null;
 }
 yield;
 complete('28 · 古根交纏、儲雨池、中央空庭');
 // Vaulted aisles line the perimeter of the chamber and visibly support the
 // ceiling. Every fourth portico is breached to expose a ruin and mini grove.
 for(let j=0;j<44;j++){
   const a=tau*(j+.5)/44;
   if(abs(cos(a))<.128)continue;
   at(a,188,139.13);
   const h=j%5===1?rand(8,17):45.2;
   cylinder(0,0,0,2.322,h,0x867c69,9,1.31);
   box(0,1.4,0,5.91,2.81,5.85,0xb5a887);
   box(0,3.018,0,5.13,.491,5.08,0xc49057);
   if(h>40){
      box(0,43,0,6.995,3.141,7.043,0xa38e72);
      for(let s of [-1,1])rod([0,31,0],[s*11.83,43,0],.631,0x807466,.881,6);
   }else{
      rod([-2,2,-5],[11,2,-6],1.38,0x99977a,1.32,8);
      for(let q=0;q<4;q++)bush(rand(-7,7),0,rand(-7,-3),rand(1.56,3.07),leaf,.61);
   }
   frame=null;
 }
 for(let j=0;j<24;j++){
   const a=tau*(j+.5)/24;
   if(abs(sin(a))<.12||abs(cos(a))<.12)continue;
   at(a,94.5,H0);
   for(let s of [-1,1]){
     const z=s*5.898;
     cylinder(0,0,z,.678,rand(6.84,12.21),0xe3d5b3,8,.544);
     box(0,.579,z,1.928,1.158,1.931,slate);
     box(0,1.337,z,1.572,.364,1.592,brass);
     ell(0,2.461,z,.981,.411,.907,0x948563,7,4);
   }
   frame=null;
 }
 yield;
 complete('29 · 石柱大廳、倒塌石廊與內庭柱列');
 // A chain of different stops on the routes. No text or icon textures.
 for(let i=0;i<22;i++){
    const a=i*tau/22+.29;
    if(adist(a,PI*.5)<.102||adist(a,PI*1.5)<.101||adist(a,F1)<.087||adist(a,F2)<.087||adist(a,S3)<.09||adist(a,S4)<.09)continue;
    at(a,278.87,H0);
    const cloth=pick([0xa95236,0x3f7a77,0xa78041,0x6f617d]);
    box(0,.352,0,4.18,.867,2.05,wood);
    for(let x of [-2,2])for(let z of [-1,1])post([x,0,z],.127,2.784,wood);
    for(let j=0;j<7;j++){
      const x=(j-3)*.669;
      box(x,2.898,0,.687,.108,2.37,j%2?cloth:ivory,.159);
      box(x,2.595,1.139,.687,.262,.147,j%2?cloth:ivory);
      for(let k=0;k<2;k++)ell(x,.91,k*.56-.38,.194,.168,.204,pick([0xd6983d,0xb95229,0x719447]),6,4);
    }
    frame=null;
 }
 for(let i=0;i<48;i++){
    const a=i*tau/48;
    if(i>6&&i<13)continue;
    const p=radi(a,394.433+3.42*(1-smooth(.32,.53,adist(a,0))),Y0);
    if(junctions.some(q=>xdist(p,q)<18))continue;
    post(p,.595,.922,granite,pale);const [x,y,z]=p;
    cylinder(x,y+1,z,.097,1.861,wood,5);
    ell(x,y+3.012,z,.337,.454,.315,amber,6,4);
    cylinder(x,y+3.369,z,.541,.393,0x635844,7,.064);
 }
 yield;
 complete('30 · 市集彩棚與巡城燈');
 
 // Eight converging rain gutters under the roof. The suspended brass
 // orrery stays above the reserved volume and does not pierce the garden.
 for(const [r,w,y,c] of [[16,2.25,177.7,steel],[20,.43,177.35,copper],[33,1.6,179,0x806456],[50,2.5,179.5,wood],[79,3.6,179.46,steel],[81,.68,179.28,copper],[116,3.7,178.91,0x715749],[178,3,179.87,0x6f6853],[187,2.36,178.91,steel]]){
    ring(0,tau,r-w/2,r+w/2,y,184.37,c,Math.max(48,Math.round(r*.67)));
 }
 cylinder(0,178.3,0,15.01,5.85,teal,32);
 cylinder(0,177.93,0,9.1,.81,amber,32);
 for(let j=0;j<32;j++){
   const a=tau*j/32;
   rod(radi(a,16,179),radi(a,79,181.4),.3,copper,.51,5);
   rod(radi(a,79,182),radi(a,188,182),.88,0x716354,1.06,5);
   at(a,116,H0);
   const l=rand(4,13);rod([0,41,0],[0,41-l,0],.097,steel,.097,6);
   ell(0,41-l-.74,0,.579,1.07,.583,0xffcf74,6,5);
   cylinder(0,41-l-.159,0,.844,.519,0x756457,6,.428);
   frame=null;
 }
 // Double rows of vaults, clerestory panels and ivy on the chamber walls.
 for(let j=0;j<44;j++){
    const a=tau*j/44;
    if(abs(cos(a))<.093)continue;
    at(a,193.37,H0);
    vault(27.94,32,3.21,0x7e8271,0xd5bb91,0,0,.084,9);
    box(0,14.8,3.5,21,28,.54,0x32525b);
    for(let s of [-1,0,1]){
      box(s*6.324,13,3.04,5.07,19,.298,s?0x547b7d:0x5c9791);
      box(s*6.324,12.81,2.657,4.87,.257,.276,amber);
    }
    box(0,2,1.33,22,4.64,2.8,0x948470);
    cylinder(0,2.38,-2.32,2.53,1.3,slate,9,2.74);
    bush(0,4.41,-2.71,3.4,leaf,.68);
    if(j%3!==0)for(let i=0;i<6;i++){
      const x=rand(-10.2,10.2),h=rand(21.5,32.21);
      vine([[x,40,0],[x+.7,32,-1.07],[x-1,h,-2.51]],[1,.713,.112],pick([leaf,ivy]),5);
    }
    frame=null;
 }
 // Orchard clusters around the four cisterns. All spring from stone, not
 // from invisible pads. Keep a generous radial clearance for the spokes.
 for(let j=0;j<8;j++){
   const a=tau*(j+.5)/8;
   for(let s of [-1,1]){
      const t=a+s*.126;
      const [x,y,z]=radi(t,140,139.133);
      cylinder(x,y,z,5.704,.56,slate,14,5.81);
      cylinder(x,y+.56,z,5.52,.174,0x709049,14);
      const h=rand(4.9,8.77);
      rod([x,y,z],[x+s*1.07,y+h,z-.86],.56,darkwood,.31,8);
      for(let k=0;k<6;k++){
          const [dx,dy,dz]=radi(k*tau/6,rand(1.5,3.22),h+rand(-1.66,.8));
          rod([x+.64*s,y+h*.46,z-.43],[x+dx,y+dy,z+dz],.23,darkwood,.11,6);
          bush(x+dx,y+dy,z+dz,rand(2.26,3.21),pick([0x457444,0x6f954d,0x719639]),.74);
          bush(x+dx*.81,y+1,z+dz*.81,rand(.97,1.67),pick([0x678b4b,0x376c4b,0x87aa57]),.67);
      }
   }
 }
 yield;
 complete('31 · 星盤藻井、蓄水庭果樹與拱廊高窗');

// Independent addition: crown meadow, walk-up passages, service quay.
 const Crown=234, gold=0xefbe67, deck=0xac8454, border=0xcab286, litstone=0xf2e3bd;
 const polar=(r,a,y)=>radi(a,r,y);
 const geometryRows={
 South:[[5,194.131,193],[24,194.131,193],[43,194.23,193],[54,195.8,191],[61,198.4,180],[57,200.6,167],[47,202.4,160],[34,204.5,153],[21,207,150],[7,210,147],[-3,212,145],[-9.1,213.4,139.7],[-12.7,214.9,134.4],[-15.4,217,124],[-14.2,219.6,114.1],[-10.5,221,109.5],[-7.4,222.75,104.7],[-6.5,224,99.8],[-7.6,225.4,94.7],[-8.62,226.1,91.8],[-9.4,226.75,89.5],[-9.9,227.08,87.6],[-10.23,227.55,85.5],[-11.3,228,84],[-12.5,228.62,82],[-13.5,229.3,78.8],[-14.9,230.5,73.5],[-13.9,231.95,68.6],[-12.9,233,63.7],[-11.2,234,58.8],polar(54.3,-.196,234.15)],
 West:[polar(218.9,-1.46,194.35),[-208,194.75,18],[-199,196,7],[-193,198.4,-7],[-187,201,-21],[-172,204.6,-33],[-157,208.45,-36],[-141.2,212,-32.9],[-136.3,213.5,-31.8],[-131,214.8,-30.7],[-126,216,-29.5],[-121.7,217,-28.4],[-117.5,218.1,-24.5],[-113,219.2,-21.5],[-108.5,220.8,-18],[-104,222.15,-14.8],[-99,223.5,-14.1],[-94.1,224.9,-13.3],[-89.1,226.3,-12.6],[-84.3,227.7,-11.9],[-78.9,229.2,-13.1],[-73.6,230.6,-14.5],[-68.6,231.8,-13.9],[-63.7,233,-12.9],[-58.8,234,-11.9],polar(54.3, -1.767,234.15)]
 };
 const coastY=76.08;
 const apron=remember('berth','南泊台',sweep(404,390,8,z=>[0,coastY,z]),16.4,'landing');
 const petals=remember('crownpath','中央古樹花園',sweep(0,tau,200,a=>radi(a,54.3,234.105)),4.41,'trail',true);
 const centralBranch=remember('moon','月泉草徑',sweep(2.13,3.756,79,(a,t)=>radi(a,54.3+10.92*sin(t*PI),234.072)),2.64,'trail');
 const crownUp=remember('vinewalk','花圃登樹橋',smoothLine(geometryRows.South,186),4.12,'stair');
 const crownDown=remember('windwalk','西塔疊橋',smoothLine(geometryRows.West,143),5.95,'stair');
 const berth={center:[-1.8,coastY,417],main:{half:[10.7,9.5],height:32},mini:[10.81,coastY,402.79]};
 const stand={where:[20,234.03,-67],radius:2.4};
 const plaza=(a,r,y=234)=>radi(a,r,y);
 const petalEdge=a=>{
   const lock=(r,v,b)=>r*(1-smooth(b*.5,b,v));
   const q=67+3.93*sin(3*a+.6)+2.34*sin(6*a-1.2)+10.7*smooth(1.96,2.5,mod(a))*(1-smooth(3.78,4.264,mod(a)));
   const v=min(adist(a,-.196),adist(a,-1.767));
   return lrp(56.79,max(q,62.3),smooth(.052,.14,v));
 };
 const turf=(x,z)=>-.026+.017*sin(x*.38-z*.32)+.015*cos(z*.27+x*.39);
 const turfY=(x,z)=>234+turf(x,z);
 const wedge=(a,q)=>radi(a,lrp(21,petalEdge(a),q),0);
 frame=null;
 // Rim ledge locked into the flank of the existing trunk and tower bases.
 grid(228,16,(u,v)=>{const a=u*tau,p=wedge(a,v),x=p[0],z=p[2];p[1]=turfY(x,z);const t=.543+.15*sin(x*.45-z*.11)+.145*cos(x*.09+z*.38)+rand(-.074,.083);return [p,blend(0x205341,0xa1c45c,t),.95+.073*sin(4*a+v*8)]},true);
 for(let j=0;j<228;j++){
  const a=tau*j/228,b=tau*(j+1)/228,atEdge=(a,h=0,k=0)=>radi(a,petalEdge(a)+k,234+h),ea=atEdge(a),eb=atEdge(b);
  edge4(ea,eb,atEdge(b,-2),atEdge(a,-2),0x8e8259);
  edge4(atEdge(a,-2),atEdge(b,-2),atEdge(b,-7,-6),atEdge(a,-7,-6),0x735f48);
  edge4(atEdge(a,-7,-6),atEdge(b,-7,-6),radi(b,30,223),radi(a,30,223),0x51463b);
  const pp=(a+b)*.5;
  if(min(adist(pp,-.196),adist(pp,-1.767))<.071)continue;
  const A=atEdge(a,-.1,-.31),B=atEdge(b,-.1,-.31),d=xdist(A,B);
  rod([A[0],234.78,A[2]],[B[0],234.78,B[2]],.128,border,.128,6);
  rod([A[0],234.32,A[2]],[B[0],234.32,B[2]],.085,0x655949,.085,5);
  post(A,.27,.985,granite,brass);
  if(j%3===0)bush(A[0],234,A[2],rand(.41,1.09),pick([leaf,ivy,sage]),.8);
 }
 yield;
 complete('32 · 環樹高草甸與砌石懸臺');
 // Two different approaches; the narrow waist is a gap in the inherited towers.
 for(const r of [apron,petals,centralBranch,crownUp,crownDown]){
   const isCrown=r===petals||r===centralBranch,bank=r===apron,n=r.path.length-1;
   r.length=0;r.incline=0;
   const stations=r.path.map((p,j)=>{
     let size=r.width*.5;
     if(r===crownUp){size=1.94-.758*(1-smooth(0,16,Math.abs(p[2]-88)));if(j<24)size=1.27;}
     if(r===crownDown)size=2.76;
     const cross=rowAt(r,j);
     return {p,cross,size};
   });
   for(let j=0;j<n;j++){
    const {p:A,cross:u,size:a}=stations[j],{p:B,cross:v,size:b}=stations[j+1],L=xdist(A,B);
    r.length+=distance(A,B);r.incline=max(r.incline,abs(A[1]-B[1])/L);
    if(r===crownUp&&A[0]<43&&A[2]>187)continue;
    const thin=isCrown?.24:bank?.67:.47;
    const band=(l,r,h,t,c)=>{const p=u(l*a,h),q=u(r*a,h),s=v(l*b,h),z=v(r*b,h);
     edge4(p,s,z,q,c);
     if(!t)return;
     edge4(p,s,v(l*b,h-t),u(l*a,h-t),c,.72);edge4(q,z,v(r*b,h-t),u(r*a,h-t),c,.64);
     edge4(v(l*b,h-t),v(r*b,h-t),u(r*a,h-t),u(l*a,h-t),c,.54);
    };
    const tone=isCrown?blend(0x937947,0xe0c383,rand(.67,.94)):bank?0xb89558:blend(0x866442,0xc7a25d,rand(.34,.78));
    band(-1,1,0,thin,tone);
    if(isCrown){if(j%7===1)band(-.08,.08,.009,0,0xe1c284);continue;}
    if(bank)continue;
    for(const s of [-1,1]){
      const x=s*(a-.135),X=s*(b-.135);
      band(.932*s,s,.146,.19,border);
      const open=j<4||j>n-5;
      if(open)continue;
      rod(u(x,.959),v(X,.959),.077,0x714d34,.077,6);
      rod(u(x,.51),v(X,.51),.037,0xd2a967,.037,5);
      if(j%2===0)post(u(x),.143,1.01,0x594234,brass);
    }
    if(j%2===0){
     const k=u(0,.037);edge4(u(-a+.19,.015),u(a-.19,.015),interp(u(a-.19,.015),v(b-.19,.015),.075),interp(u(-a+.19,.015),v(-b+.19,.015),.075),0x785842);
     if(j%12===0)for(const s of [-1,1])tri(u(.46*s,.02),u(.28*s,.02),interp(u(0,.02),v(0,.02),.33),0xffdea0);
    }
    if(j%9===5&&A[1]>197&&j<n-7){
      const foot=Math.hypot(A[0],A[2])<136?208:193.95;
      const h=A[1]-foot;if(h>1.24){
       cylinder(A[0],foot,A[2],.58,h-.24,0x897353,8,.44);
       for(const s of [-1,1])rod([A[0],foot+h*.49,A[2]],u(s*(a-.28),-.39),.11,0x77523d,.17,6);
      }
    }
   }
 }
 yield;
 complete('33 · 花圃與西塔兩座登橋、根心環步道');
 // Tree-sheltered meadow. The small circular lawn is a place reservation, not a character.
 const flagstone=(x,z,r,h,broken=false)=>{frame=space([x,233.948,z]);column(0,0,h,r,broken);frame=null;};
 const sunken=(x,z,rx,rz,c,h=0)=>{
   const n=28;for(let j=0;j<n;j++){
    const p=a=>[x+rx*sin(a),234+h,z+rz*cos(a)];tri([x,234+h,z],p(j*tau/n),p((j+1)*tau/n),c);
   }
 };
 for(const [x,z,r,h] of [[29.32,-51.4,.58,7.7],[23.5,-54.5,.59,9.62],[-10,-59,.61,11.6],[-16,-56,.59,9.22],[-21.5,-62.25,.58,3.76],[-29,-57.95,.55,6.36],[-61,3,.57,6.75],[-60,11,.52,2.87],[-55,22,.53,10.6],[49,37,.69,8.7],[45,41,.65,2.52],[40,45,.56,5.7],[-33,49,.61,7.2],[-37,46,.53,2.92],[-28,52,.55,11.2]]){
   sunken(x+.72,z-.93,1.69,2.41,0x376344,.022);flagstone(x,z,r,h,h<4);
 }
 // Coral steps lead around the rainwell, not over water.
 for(const [x,z,r] of [[5.4,-58.9,1.47],[47,-45.11,2.46],[-61.28,-23.84,2.31],[-18.6,57.75,1.84]]){
   frame=space([x,234,z]);ring(0,tau,r,r+.343,0,.86,0xa29a76,28);ring(0,tau,r-.054,r+.417,.839,.952,litstone,28);
   cylinder(0,.03,0,r,.71,0x24726d,28);for(let j=0;j<18;j++){let [u,,v]=radi(rand(0,tau),r*rand(.16,.9));box(u,.753,v,rand(.06,.41),.009,.046,0xb6dad4,0,.354)}
   frame=null;
 }
 for(const [x,z,h] of [[34,-64,8.1],[-40,-48,7.4],[-1,-71,6.3],[-19.3,-71,8.88],[-64,9,7.91],[56,33,6.7],[-34,54,8.12]]){
    const c=0x766048;rod([x,233.74,z],[x+.44,234+h*.83,z-.28],.365,c,.247,8);
    for(let j=0;j<4;j++){
       const a=j*tau/4,xx=x+1.91*sin(a),zz=z+1.54*cos(a),y=234+h*.68+rand(-.18,.78);
       rod([x+.29,234+h*.455,z-.14],[xx,y,zz],.141,c,.065,6);
       // Retain the exact socket and seed order for the near orchard.
       const from=P.length/3,rx=rand(1.64,2.56),leaves=pick([0x627e39,0x49764a,0x4f8f43]);
       foliage(xx,y+.94,zz,rx,2.34,1.93,leaves,9,5,1);
       anchors52.orchard.push({x,z,h,a,tip:[xx,y,zz],rx,leaves,from,to:P.length/3});
    }
 }
 for(const [x,z,a] of [[-32.6,-55.1,-.98],[44.2,-50.44,2.6],[-63,6,.42],[49,39,.1]]){
   frame=space([x,234,z],a);
   for(let i of [-1,1])box(i*.81,.23,0,.21,.5,.426,0x72614c);
   box(0,.476,0,2.054,.107,.57,cedar);box(0,.808,-.219,2.041,.193,.119,cedar,-.1);frame=null;
 }
 for(let j=0;j<475;j++){
   const a=rand(0,tau),r=rand(42,petalEdge(a)-.31),[x,,z]=plaza(a,r);
   if((r>50.8&&r<57.9)||min(adist(a,-.196),adist(a,-1.767))<.117||Math.hypot(x-20,z+67)<3.27)continue;
   if(a>1.99&&a<3.9&&r>53)continue;
   const h=rand(.08,.39);
   if(j%4===0)bush(x,234,z,rand(.56,1.36),pick([0x4c7e38,leaf,sage,ivy]),.66);
   else for(let i=0;i<5;i++){const xx=x+rand(-.41,.48),zz=z+rand(-.5,.38),c=pick([0xffce72,0xfddbb5,0xedede0,0xf8a481]);
      tri([xx-.071,234,zz],[xx+.072,234,zz],[xx+.054,234+h,zz],leaf);
      tri([xx-.07,234+h,zz],[xx+.106,234+h,zz],[xx+.045,234+h+.111,zz+.08],c);
   }
 }

 // Keep the inner root skirt legible at human eye-height. Broken stones,
 // pink spires and low meadow pockets sit beside the path, not across it.
 for(let j=0;j<135;j++){
    const a=tau*(j+rand(-.38,.38))/135;
    if(min(adist(a,-.196),adist(a,-1.767))<.106)continue;
    const r=rand(44.4,47.6),[x,,z]=radi(a,r),wide=rand(.72,2.54);
    bush(x,233.96,z,wide,pick([0x376644,0x416f49,0x699143,0x83aa48,0x548255]),rand(.47,.84));
    if(j%4===2)ell(x*1.04,234.07,z*1.04,1.67,.46,.93,0x93936e,6,4);
 }
 for(const [x,z,a,dep] of [[-14.7,-48.38,1.255,4.28],[3.6,-48.03,1.58,6.9],[34.3,-55.27,2.82,2.34],[-8.5,-70.19,.91,3.75]]){
   const b=[x,234.414,z],t=[x+dep*sin(a),234.414,z+dep*cos(a)];
   rod(b,t,.531,0xceb78a,.469,10);
   rod(b,interp(b,t,.11),.66,litstone,.68,10);
   rod(interp(b,t,.92),t,.54,border,.57,10);
   for(let j=0;j<4;j++){
      const [u,,v]=interp(b,t,j/4);bush(u+.53,234,v+.42,.49,pick([sage,leaf,ivy]));
   }
 }
 const sprig=(x,z,n,span)=>{
   const tint=pick([0xef966d,0xf4b190,0xffdd66,0xfaeba3,0x94c3da,0xffdcf5]);
   for(let j=0;j<n;j++){
      const a=rand(0,tau),r=span*Math.sqrt(rand(0,1)),u=x+r*sin(a),v=z+.66*r*cos(a),h=rand(.17,.58),w=rand(.037,.095);
      const K=[u,234+h,v],q=(i,d,y=0)=>[u+d*sin(i),234+h+y,v+d*cos(i)];
      tri([u-.045,233.91,v],[u+.07,233.96,v],K,0x428041);
      tri([u,233.93,v-.062],[u,233.93,v+.055],K,0x437a38);
      for(let k=0;k<4;k++){
        const b=k*PI*.5;tri(K,q(b-.646,w,.072),q(b+.646,w,.064),tint);
      }
   }
 };
 for(const [x,z,d] of [[9,-59,1.83],[12.19,-58.29,1.44],[2.58,-59.96,1.17],[-1.39,-59.31,1.81],[-6.62,-59,1.66],[-11.9,-58.3,1.03],[-16.72,-67.41,1.81],[-12.38,-67,1.57],[17.16,-58.1,2.06],[24.56,-53.66,1.54],[23.11,-54.49,1.04],[27.27,-52.11,.97],[26.43,-68,1.27],[21.66,-71,1.75],[16.92,-71.19,2.32],[14.72,-69.21,1.45],[-21,-61.79,1.5],[14,-47.3,1.44],[12,-47,2.11],[6,-47,1.84],[2.4,-48.94,1.97],[-8,-47.1,2.15],[-15.4,-45,1.26],[-16,-46,1.49]]){
   sprig(x,z,33,d);
 }

 const markerIndexStart=idx.length;
 frame=space(stand.where);
 for(let i=0;i<20;i++){
   const a=tau*i/20;ring(a,a+.264,2.278,2.465,.002,.039,gold,4);
 }
 cylinder(0,.004,0,.565,.046,0x8aab64,18);
 for(let i=0;i<6;i++){
   const a=tau*i/6;tri(radi(a,.18,.057),radi(a-.37,.406,.057),radi(a+.37,.406,.057),ivory);
 }
 frame=null;
 yield;
 complete('34 · 環樹雨泉、光井、列柱與空花位');
 // Broad apron and a separate, striped low boarding zone: neither is a playable vehicle.
 const rimY=coastY;
 box(-1.25,74.954,412.18,38.51,2.19,32.95,0x715643);
 for(let i=0;i<47;i++){
  const z=396.18+.69*i;
  box(-1.25,76.036,z,38.41,.082,.683,blend(0x9d7046,0xd1a15d,rand(.07,.63)));
 }
 for(let i=0;i<13;i++){
   const x=-19+i*2.94;
   box(x,73.92,412.3,.43,1,33.15,0x503f37);
   rod([x,74.5,425],[x,62.74,408],.39,0x60483b,.52,6);
   rod([x,62.74,408],[x*.89,72,391],.56,0x534945,.73,8);
 }
 for(const [xx,zz,rx,rz] of [[-1.8,417,10.7,9.5],[10.81,402.79,3.24,2.81]]){
   for(let sign of [-1,1]){
      box(xx+sign*rx,76.096,zz,.173,.03,rz*2,gold);
      box(xx,76.096,zz+sign*rz,rx*2,.03,.173,gold);
      for(let s of [-1,1])box(xx+sign*(rx-.68),76.111,zz+s*(rz-.68),1.37,.042,.12,ivory,0,-s*sign*.785);
   }
   frame=space([xx,76.121,zz]);ring(0,tau,rz*.649,rz*.68,0,.014,0xd4ae6c,44);frame=null;
 }
 const fence=(A,B,n)=>{
   for(let j=0;j<=n;j++){
    const p=interp(A,B,j/n),[x,y,z]=p;
    post(p,.32,1.22,0x665143,brass);
    if(!j)continue;
    const q=interp(A,B,(j-1)/n);
    for(let h of [.46,.986])rod([x,y+h,z],[q[0],q[1]+h,q[2]],.058,h>.5?ivory:steel,.058,5);
   }
 };
 for(let s of [-1,1]){
   const x=s<0?-20.1:17.52;
   fence([x,rimY,396.43],[x,rimY,428.28],11);
   fence([x,rimY,396.43],[s*8.10,rimY,396.43],4);
   const X=s*9.29,Z=398.54;
   cylinder(X,rimY,Z,.415,5.83,wood,8,.219);cylinder(X,81.82,Z,.356,.215,brass,8);
   ell(X,82.528,Z,.462,.574,.455,0xffd375,8,6);
   rod([X,81.327,Z],[X+1.72*s,81.327,Z],.066,steel,.073,6);
   grid(3,8,(u,v)=>[[X+(.164+1.46*u)*s+.08*sin(v*4),81.26-3.83*v,Z+.146*sin(6*v+2*u)],u<.32?ivory:s>0?0x357c76:0x964933]);
   rod([X,81.17,Z],[x,76.73,397.13],.058,wood,.058,5);
   rod([X,81.17,Z],[X,76.16,405.9],.058,darkwood,.058,5);
 }
 fence([-20.1,rimY,428.28],[17.52,rimY,428.28],13);
 // Inlaid waymarks: straight from the wooden berth, then westward along
 // the higher/wider edge of the ring. Small and diegetic, no sign overlay.
 const arrowH=rimY+.034,arrowTone=0xd4b47a;
 for(const cz of [412,404,398])tri([-1.45,arrowH,cz+.65],[1.45,arrowH,cz+.65],[0,arrowH,cz-1.15],arrowTone);
 for(const X of [-9,-21,-38]){
   const Z=Math.sqrt(391*391-X*X);
   tri([X+.8,arrowH,Z-1.3],[X+.8,arrowH,Z+1.3],[X-1.36,arrowH,Z+.075],arrowTone);
 }
 yield;
 complete('35 · 大堡泊台、迷你泊位及纜繩');


 // The terrace is an optional appendage. Nothing above this line is moved, cut, or recoloured.
 const addedAt=group.children.length,Yg=252.10;
 const Scent=(x,z)=>Yg+.022*sin(x*.45+z*.24)+.013*cos(z*.47-x*.49)+.017*sin(x*.135+z*.22);
 const Upper=[[126.3,24.8],[126,19],[123,15],[119,12],[116.5,7.7],[117,4.5],[119.5,1.65],[125,-1.3],[131,-4.3],[135.2,-7.1],[137.5,-11.5],[135.8,-16.7],[130.8,-19.6],[125.1,-22.4],[120.2,-24.25],[116.4,-29.53]];
 const trails=[
    ['flightA','北坡・石門',[[49.2,234.14,-22.86],[52.7,235.01,-25.22],[55.1,236.08,-28.4],[57.45,237.46,-32.64],[61.5,239.33,-37.98],[66,241.01,-41.7],[71,242.51,-43.23],[76,243.96,-43.57],[81,245.32,-42.84],[85.5,246.57,-43.17],[90.5,247.81,-42.16],[95.5,248.99,-39.98],[100.5,250.07,-36.49],[105.5,251,-32.54],[111,251.8,-30.15],[113.37,252.119,-29.87],[116.4,252.147,-29.53]],98,5.12],
    ['flightB','南坡・樹影',[[50.94,234.12,18.82],[54,235,21.12],[57.1,236.1,23.6],[60.2,237.24,26.81],[62.89,237.94,29.43],[66.52,238.54,31.49],[72,239.38,32.91],[76,240.1,33.09],[80,240.81,33.19],[86,242,34.1],[91,243.1,35.24],[96,244.19,36.44],[101,245.28,37.86],[107,246.56,38.85],[113.1,247.95,38.37],[118.1,249.04,36.59],[122,250,33.86],[124.86,251.33,29.56],[125.83,252.138,26.71],[126.3,252.121,24.8]],110,5.12],
    ['terrace','上庭・水鏡花徑',Upper,100,3.28],
    ['westroot','盤根石廊',[Upper[6],[116,-4],[114,-11],[113,-16.8],[116,-21.7],Upper[14]],47,2.07],
    ['vista','雲門草徑',[Upper[7],[129,1.6],[135,5],[141,8.9],[145.5,9.9]],32,2.58],
    ['wind','遺柱迴徑',[Upper[9],[140,-2],[141.5,4],[141,8.9]],31,1.90]
 ].map(([id,label,path,n,width],i)=>{
   const way=i<2?smoothLine(path,n):smoothLine(path.map(([x,z])=>[x,Scent(x,z),z]),n);
   if(i>=2)way.forEach(p=>p[1]=Scent(p[0],p[2])+.043+(i-2)*.009);
   const data=remember(id,label,way,width,i<2?'stair':'terrace');data.length=0;data.incline=0;
   for(let j=1;j<=n;j++){
     const a=way[j-1],b=way[j];data.length+=distance(a,b);
     data.incline=max(data.incline,abs(a[1]-b[1])/xdist(a,b));
   }
   return data;
 });
 function bridgeWidth(i,t){
   const d=2.62-(i===0?.45*(1-smooth(.045,.156,abs(t-.515))):.73*(1-smooth(.087,.219,abs(t-.313))));
   return d-.21*(1-smooth(0,.086,t));
 }
 for(let i=0;i<2;i++){
    const way=trails[i],n=way.path.length-1;
    for(let j=0;j<n;j++){
       const u=rowAt(way,j),v=rowAt(way,j+1),p=way.path[j],q=way.path[j+1];
       const a=bridgeWidth(i,j/n),b=bridgeWidth(i,(j+1)/n);
       const stoneT=blend(0x92816b,0xcbb78a,.55+.137*sin(j*.19)+rand(-.075,.075));
       for(let s=-1;s<1;s++){
          edge4(u(a*s),v(b*s),v(b*(s+1)),u(a*(s+1)),stoneT,s===-1?1.06:.99);
       }
       edge4(u(-a,-.49),u(a,-.49),v(b,-.49),v(-b,-.49),0x78654b);
       if(j%3===0){
          for(let k=-1;k<2;k++)edge4(u(k*.69-.22,.005),u(k*.69+.17,.005),interp(u(k*.69+.17,.005),v(k*.69+.17,.005),.16),interp(u(k*.69-.22,.005),v(k*.69-.22,.005),.16),0xdecba0);
       }
       for(let s of [-1,1]){
          edge4(u(a*s),v(b*s),v(b*s,-.49),u(a*s,-.49),0x998866);
          // Splayed, entirely open junctions keep the pre-existing path clearance intact.
          if(j<7||j>n-7)continue;
          const d=s*(a-.16),e=s*(b-.16);
          edge4(u(d,.22),v(e,.22),v(b*s,.22),u(a*s,.22),border);
          edge4(u(d,-.14),v(e,-.14),v(e,.22),u(d,.22),0x817057);
          edge4(u(a*s,-.14),v(b*s,-.14),v(b*s,.22),u(a*s,.22),border);
          rod(u(d,1.037),v(e,1.037),.084,0xa59d76,.084,7);
          rod(u(d,.617),v(e,.617),.035,0x74654d,.035,5);
          if(j%3===1){post(u(d),.24,1.09,0xb4a080,stucco);if(j%15===1)ell(...u(d,1.17),.135,.18,.135,0x9a946b,7,4)}
       }
       if(j%10===5&&j>=21&&j<=n-7){
          const [x,y,z]=p,foot=208.13;
          cylinder(x,foot,z,.843,y-foot-.26,0x827861,9,.64);
          cylinder(x,y-1.37,z,.695,.975,0xb8a880,9,1.08);
          for(let s of [-1,1])rod([x,y-3.64,z],u(s*(a-.34),-.42),.267,0x927f58,.24,6);
       }
    }
 }
 yield;
 complete('36 · 左右塔隙之間的雙石橋');
 const lowZ=-38.1,highZ=26.27;
 const leftX=z=>99.6+15.4*(1-smooth(-31,-23.3,z))+9.35*(1-smooth(-38.1,-32,z))+6.84*smooth(15,26,z)+.74*cos(z*.17);
 const rightX=z=>149.85+3.48*cos(.077*z)-5.15*(1-smooth(-38,-26,z))-4.6*smooth(17.5,26.27,z)+1.29*sin(z*.28);
 const patchP=(a,b)=>{const z=lrp(lowZ,highZ,b),x=lrp(leftX(z),rightX(z),a);return [x,Scent(x,z),z]};
 const poolDef=[[125.2,-10.85,4.68],[126.4,7.25,2.14],[135.62,16.08,1.43]];
 const shafts=[[112.5,12,8.7,.84],[119.3,7.52,3.42,.71],[131.99,8.13,9.6,.77],[137.2,12.1,6.75,.66],[110.1,3.7,5.8,.68],[121.1,-5.94,2.05,.79],
    [117.42,-11.76,9.96,.89],[132.76,-11.14,1.91,.88],[118.66,-17.07,8.21,.78],[132.5,-16.38,7.77,.72],
    [141.6,-16.16,9.34,.87],[141.25,-9.17,10.5,.84],[137.9,1.82,4.43,.78],[145.2,-3.2,2.41,.83],[120.5,18.86,5.23,.73],
    [132.5,-24.85,7.2,.76],[113.3,-22.47,2.72,.77],[123.6,-30.67,4.44,.85]];
 const bake=(x,z)=>{
   let shade=.98+.17*cos(.231*x-.13*z)+.09*sin(.297*z+.156*x)+.065*sin(x*1.74-.81*z)*cos(z*1.22+x*.22);
   shade-=.435*bell(x,z,125,24,9.6,6.1)+.321*bell(x,z,121,14,7.43,5.53)+.26*bell(x,z,113,4,6,8)+.17*bell(x,z,145,10,8,14);
   shade-=.33*bell(x,z,107,-13,9,20)+.36*bell(x,z,114,21,12,11)+.49*bell(x,z,144,-26,14,15)+.13*bell(x,z,144,19,7,10);
   for(const [u,v,h,r] of shafts){
     const a=.651*(x-u)+.76*(z-v),b=-.76*(x-u)+.651*(z-v);
     if(abs(a)>4.2||abs(b)>h+4.2)continue;
     shade-=.44*bell(a,b,0,-h*.31,r*1.73,h*.56)+.24*bell(x,z,u,v,r*2.1,r*2.1);
   }
   for(const [u,v,r] of poolDef)if(abs(x-u)<8&&abs(z-v)<8)shade-=.34*bell(x,z,u+.2,v-.5,r*1.37,r*1.36);
   return cap(shade,.31,1.14);
 };
 frame=null;
 grid(108,118,(u,v)=>{
    const p=patchP(u,v),[x,y,z]=p;
    const s=bake(x,z),d=.43+.15*sin(.9*x-.33*z)+.085*cos(1.6*z-.06*x)+rand(-.101,.101);
    return [p,blend(0x549441,0xd3dc69,d+.6*(s-.81)),s];
 },true);
 // Stepped corbelled edge below the upper garden. Framing is local; the former wall geometry is untouched.
 const perim=[...sweep(0,1,46,x=>patchP(x,0)).slice(0,-1),...sweep(0,1,72,z=>patchP(1,z)).slice(0,-1),...sweep(1,0,59,x=>patchP(x,1)).slice(0,-1),...sweep(1,0,76,z=>patchP(0,z)).slice(0,-1)];
 for(let j=0;j<perim.length;j++){
    const a=perim[j],b=perim[(j+1)%perim.length],ta=(p,k,h)=>[lrp(p[0],125,k),p[1]+h,lrp(p[2],-3,k)];
    edge4(a,b,ta(b,0,-.64),ta(a,0,-.64),0x739048);
    edge4(ta(a,0,-.64),ta(b,0,-.64),ta(b,.024,-3.4),ta(a,.024,-3.4),0x9e977c);
    edge4(ta(a,.024,-3.4),ta(b,.024,-3.4),ta(b,.29,-7.24),ta(a,.29,-7.24),0x8c806a);
    tri(ta(a,.29,-7.24),ta(b,.29,-7.24),[121,242,-5],0x5b5346);
 }
 yield;
 complete('37 · 樹梢花庭的砌台與草坪');
 for(let i=2;i<trails.length;i++){
    const p=trails[i],n=p.path.length-1;
    grid(n,6,(u,v,j,k)=>{
      const q=rowAt(p,j),d=(v-.5)*(p.width+rand(-.13,.14)+.15*sin(11*u)),[x,,z]=q(d);
      const y=Scent(x,z)+.038+(i-2)*.009+.003*sin(x*1.6-z*.59);
      let c=blend(0xc6a779,0xf9df9e,.64+.24*sin(x*.38+z*.21)+rand(-.09,.09));
      if(k===0||k===6)c=blend(c,0x94b557,rand(.15,.69));
      return [[x,y,z],c,bake(x,z)*rand(.94,1.08)];
    });
 }
 yield;
 complete('38 · 草庭的分岔砂徑');


 // The sky terrace uses separate weathered stone drums, a low sill and
 // worn crowns. Fractured ends are chisel faces, not capped tubes.
 const paleStone=[0xb5b0a0,0xccbc97,0xd4c6a3,0xe1d4ad,0xd8cea9,0xc3b998];
 const patina=[0x737c54,0x577649,0x758652,0x89a54c];
 function drum(x,z,h,r,index){
   const y=Scent(x,z),n=15,leanX=pick([-.031,.056,.011,-.024,-.053]),leanZ=pick([.009,-.045,.08,-.022]),broken=h<6.2;
   const a0=rand(0,tau),tone=pick(paleStone),stoneTint=i=>blend(tone,pick(paleStone),.5+.13*cos(i*.87));
   const pt=(j,Y,k=1,lean=Y)=>{let a=a0+tau*j/n,L=r*k*(1.018+.044*sin(a*4+.8)+.018*sin(a*7+Y*.6));return [x+L*sin(a)+leanX*lean,y+Y,z+L*cos(a)+leanZ*lean];};
   frame=space([x,y-.051,z],rand(-.222,.168));
   box(0,.115,0,r*2.74,.261,r*2.6,0x9c9684,.01);
   box(0,.305,0,r*2.58,.161,r*2.61,0xc9c1a1,.007);
   cylinder(0,.37,0,r*1.21,.17,0xbcb299,12,1.11*r);
   cylinder(0,.53,0,r*1.18,.16,0xd9c9a5,15,1.02*r);
   frame=null;
   const top=j=>broken?h+.16*r*sin(j*4*tau/n)+.129*r*cos(j*6*tau/n)+.4*r*sin(j*tau/n):h;
   const levels=Math.ceil((h-.5)/1.58),courses=Array.from({length:levels+1},(_,i)=>Array.from({length:n},(_,j)=>
     i===levels?top(j):i===0?.612:.63+(h-.63)*i/levels+.033*sin(j*tau/n+i*.61)+rand(-.016,.016)));
   for(let k=0;k<levels;k++){
     const R=1-.119*k/levels,X=R-.119/levels;
     for(let j=0;j<n;j++){
       const J=(j+1)%n,L=courses[k],U=courses[k+1],fract=k===levels-1&&broken;
       const under=pt(j,L[j],R),near=pt(J,L[J],R),far=pt(J,U[J]-.013,X-.019),tip=pt(j,U[j]-.013,X-.019);
       const l=.79+.188*Math.cos(a0+j*tau/n+2.09)+.028*sin(j*2.66+k*.88);
       edge4(under,near,far,tip,stoneTint(j+k),l);
       edge4(tip,far,pt(J,U[J],X),pt(j,U[j],X),fract?0xb6aa92:0x837c67,.72);
       if(k===levels-1)tri([x+h*leanX,y+h-.135,z+h*leanZ],pt(j,U[j],X),pt(J,U[J],X),pick(paleStone),.69);
       if((k===0||k===levels-1||j%6===2)&&R>0){
         const d=rand(.015,.52),c=pick(patina);
         tri(pt(j,U[j]-.004,X*1.012),pt(j+.57,U[j]-.01,X*1.014),pt(j+.36,U[j]-d,X+.036),c,.862)
       }
     }
   }
   if(!broken){
     frame=space([x+leanX*h,y+h-.025,z+leanZ*h],a0*.07);
     section(0,0,r,0,[[.877,0],[.942,.099],[.941,.207],[1.214,.54],[1.264,.74],[1.28,.8]],[0xc6bb97,0xe0d8b6,0xbab697,0x9d997c,0xdecda7],n);
     box(0,.839*r,0,r*2.69,.205*r,r*2.57,pick(paleStone),.019,.06);
     box(0,.981*r,0,r*2.815,.123*r,r*2.78,0xc4ba96,.011);
     for(let t=0;t<5;t++)bush(rand(-r*.85,r*.85),r,rand(-r*.82,r*.82),r*rand(.39,.78),pick(patina),.32);
     frame=null;
   }
   // Rock fissures and vines catching light on the shaded side.
   if(index%3!==1)for(let j=0;j<2;j++){
     let knots=[],rr=[];const height=min(h-.05,h*rand(.61,1.025));
     for(let k=0;k<=8;k++){
       let f=k/8,t=height*(1-f*.59),u=j*5+.65*sin(4*f+index)+2.3*index+f*2.17;
       const p=pt(u,t,1.048-t*.082/h);knots.push(p);rr.push(.024+.032*(1-f));
       if(k%2===0)bush(p[0],p[1],p[2],rand(.11,.24),pick(patina),1.03);
     }
     vine(knots,rr,pick([ivy,0x755f44,0x5d5e3d]),5);
   }
 }
 shafts.forEach((q,i)=>drum(...q,i));
 const fallenRubble=[
   [[122.74,17.73],[118.64,21.54],.611],[[134.67,12.02],[139.05,17.69],.527],[[107.97,-10.04],[108.42,-15.87],.742],
   [[134.16,-24.89],[140.41,-22.36],.635],[[105.65,7.21],[108.66,3.67],.591],[[145.46,-2.13],[144.53,4.36],.618]];
 for(const [[x,z],[u,v],r] of fallenRubble){
   const a=[x,Scent(x,z)+r*.76,z],b=[u,Scent(u,v)+r*.62,v];
   for(let t=0;t<3;t++){
     let l=interp(a,b,t/3+.012),d=interp(a,b,(t+1)/3-.004);
     l[0]+=rand(-.131,.133);l[1]+=rand(-.03,.17);
     rod(l,d,r,pick(paleStone),r*.97,12);
     if(t===0)rod(l,interp(l,d,.19),r*1.195,0xb3a782,r*1.075,12);
     const o=interp(l,d,.52);bush(o[0]+r*.49,o[1]+r*.74,o[2],r*.68,pick(patina),.35);
   }
 }
 // A low eroded rim with a deliberately open view of the cloud bank.
 for(let j=0;j<perim.length;j+=2){
   const a=perim[j],b=perim[(j+2)%perim.length],p=interp(a,b,.5),[x,y,z]=p;
   if((z>25&&abs(x-126.3)<4.7)||(x<119&&abs(z+29.6)<4.25))continue;
   const angle=Math.atan2(b[0]-a[0],b[2]-a[2]),L=xdist(a,b),h=(x>147&&z>1&&z<18)?rand(.79,1.02):rand(.82,1.47);
   box(x,y+h*.46,z,.74,h+.18,L*.981,0x999875,.013,angle,.02);
   box(x,y+h,z,.877,.19,L*.988,pick(paleStone),.027,angle,.02);
   if(j%4)bush(x,y+h+.07,z,.8,pick(patina),.41)
 }
 yield;
 complete('39 · 風蝕柱鼓、倒柱和草縫殘牆');
 // A shallow lens of blue-green water, with cap stones and scattered floating leaves.
 const waterRanges=[];
 for(const [x,z,r] of poolDef){
    const y=Scent(x,z)-.017,n=Math.ceil(11*r)+12;
    const point=(j,R,H)=>[x+sin(j*tau/n)*R,y+H,z+cos(j*tau/n)*R];
    for(let j=0;j<n;j++){
      const a=j+.009,b=j+.99,h=.305+.025*sin(.47*j)+rand(-.014,.016);
      const outerR=r+.409+rand(-.012,.03);
      edge4(point(a,r,-.04),point(b,r,-.04),point(b,r,h),point(a,r,h),0x748679);
      edge4(point(a,outerR,-.06),point(b,outerR,-.06),point(b,outerR,h),point(a,outerR,h),0x8f8766);
      edge4(point(a,r,h),point(b,r,h),point(b,outerR,h),point(a,outerR,h),pick(paleStone),.92+rand(-.04,.152));
      if(j%5===3){let q=point(j,r+.52,.065);bush(...q,.299,pick(patina),.45)}
    }
    const startW=idx.length;
    grid(n,14,(u,v)=>{
       const q=point(u*n,r*v,.138);
       // A smooth field in world space avoids radial wedges at the disc centre.
       const X=q[0]-x,Z=q[2]-z,S=X+.10*sin(Z*6.22)+.066*sin(Z*2.12);
       const treeline=.17*cos(.84*S+.33*Z)+.11*sin(1.14*S-.63*Z)+.04*sin(2.06*S+.83*Z);
       const shade=.46+treeline+.11*sin(8*Z+.4*cos(S))+.054*sin(2*S+3*Z);
       const c=blend(0x17484f,0x5bb9b0,shade);
       return [q,c,1.04-.38*v*v+.072*cos(Z*6.36+1.41*S)];
    });
    waterRanges.push([startW,idx.length]);
    for(let j=0;j<r*15;j++){
       const a=rand(0,tau),v=r*rand(.13,.94),X=x+v*sin(a),Z=z+v*cos(a),w=rand(.053,.211),L=.015+rand(0,.027);
       edge4([X-w,y+.146,Z],[X+w,y+.143,Z],[X+w*.73,y+.146,Z+L],[X-w*.78,y+.145,Z+L],pick([0xa5d6c6,0x72b0ad,0xd9ead7]));
    }
    for(let j=0;j<r*7+.2;j++){
       let q=point(j*1.402+rand(-1.6,.9),r*rand(.72,.91),.155),d=rand(.083,.186);
       const shade=pick([0x87b85c,0x4a8b5d,0x77ac54,0x9fa74a]);
       for(let k=0;k<9;k++){
         const P=j=>[q[0]+d*sin(j*tau/10),q[1]+.012,q[2]+d*cos(j*tau/10)];
         tri(q,P(k),P(k+1),shade,.89+.043*cos(j+k));
       }
       if(j%5===1)for(let k=0;k<5;k++){
          let a=k*tau/5;
          ell(q[0]+.039*sin(a),q[1]+.04,q[2]+.039*cos(a),.05,.058,.032,0xfce7d6,5,3,.03);
       }
    }
 }
 yield;
 complete('40 · 水鏡與小蓮池',enamel);


 // Aerial roots share the older canopy; no rescale or remesh of the world tree.
 const uplandGreens=[0x246044,0x2d7248,0x3b8142,0x63974d,0x779d46,0x428854];
 const rootBark=[0x503e2d,0x62523a,0x4e4733,0x6a593e,0x5d4e3a];
 const twist=(ps,ws,k=9)=>vine(ps,ws,pick(rootBark),k,.137);
 const limb=[[87,294,-10],[93,285,-4],[99,273,1],[104,266,1],[106,261,-2],[105.9,256.8,-8.7],[104.1,253.8,-12.3],[104.6,251.5,-18.7]];
 twist(limb,[7.4,7.52,6.34,5.46,4.26,3.03,2.19,.96],16);
 for(let j=0;j<10;j++){
    const a=tau*j/10,ps=limb.slice(1).map(([x,y,z],k)=>[x+sin(a-.16*k)*[6.33,5.53,4.83,3.98,2.67,2.02,1.04][k],y+cos(a)*1.31,z+cos(a-.16*k)*[6.17,5.6,4.6,3.87,2.52,2,.92][k]]);
    twist(ps,[1.38,1.15,.94,.85,.66,.47,.255],7);
 }
 for(const [pts,widths] of [
  [[[103,264,-2],[105,260,2],[106,256,6],[109,253,10],[114,252.2,15],[116,251.9,15]],[2.54,2.07,1.47,1.1,.451,.036]],
  [[[106,258,-4],[108,256,-3],[109.4,253.9,-2],[111,252.3,-5],[112,251.8,-9]],[1.91,1.36,1.03,.633,.15]],
  [[[105.2,255,-9],[109,252.9,-13],[108.7,252.42,-18],[110.2,251.77,-20]],[1.58,.868,.528,.088]],
  [[[102,268,-1],[107,267,-8],[112,268.3,-15],[115,270.1,-22],[124,271.6,-25],[131,274,-24],[140,273,-20]],[3.33,2.07,1.63,1.43,.76,.53,.17]],
  [[[105.2,261,1],[109,263,6],[114,263.71,11],[118,265,19],[124,266,23],[127,269,21]],[2.44,1.88,1.1,.886,.416,.14]],
  [[[107,265,-9],[112,267,-14],[117,266,-21],[124,264.8,-25],[127,267,-28]],[1.38,1.014,.61,.38,.16]],
  [[[114,264,10],[118,263.4,13],[118,260,17],[115,256,18],[112,253,19.6],[111,251.79,22]],[.88,.637,.58,.47,.36,.188]]
 ])twist(pts,widths);
 for(let i=0;i<52;i++){
   const k=rand(0,limb.length-2.01),j=Math.floor(k),q=interp(limb[j],limb[j+1],k-j);
   const r=rand(1.04,3.04),a=rand(0,tau),d=lrp(7.74,2.41,k/6);
   bush(q[0]+sin(a)*d,q[1]+rand(-.6,1.2),q[2]+cos(a)*d,r,pick(patina),rand(.55,1.16));
 }
 function leafyTree(x,z,h,r,phase){
    const y=Scent(x,z),leanA=rand(-.98,1.37),leanB=rand(-1.2,1.26),X=x+leanA,Z=z+leanB;
    const woodC=pick(rootBark);
    vine([[x,y-.17,z],[x+leanA*.28,y+.23*h,z+leanB*.23],[X+.37,y+.46*h,Z],[X+.84,y+.673*h,Z-.41],[X+.4,y+.845*h,Z-.33]],[.146*r,.092*r,.079*r,.054*r,.018*r],woodC,8);
    for(let i=0;i<4;i++){
       const a=i*tau/4+phase,j=rand(.5,.94)*r,u=X+j*sin(a),v=Z+j*cos(a),c=y+h*rand(.61,.83);
       vine([[X,y+h*.365,Z],[X+.47*j*sin(a),c-h*.156,Z+.44*j*cos(a)],[u,c,v]],[r*.066,r*.044,r*.012],woodC,5);
       foliage(u,c,v,r*rand(.62,.97),r*rand(.62,.86),r*rand(.59,.97),pick(uplandGreens),8,4,.92);
       foliage(u+.57,c+r*.52,v+.82,r*.47,r*.356,r*.56,pick([0x6da441,0x97ae47,0x83a03b]),6,4,.9);
    }
    foliage(X+.32,y+h*.876,Z-.6,r*1.17,r*.799,r*1.06,pick(uplandGreens.slice(2)),9,5,1.17);
    for(let j=0;j<4;j++){
      const a=j*1.54+phase;
      twist([[x,y+r*.343,z],[x+.284*r*sin(a),y+.185,z+.28*r*cos(a)],[x+r*.532*sin(a),y-.14,z+r*.63*cos(a)]],[r*.1,r*.067,.043],5)
    }
 }
 for(let [x,z,h,r] of [[104.6,-22,11.58,4.67],[108,-22.7,7.16,3.59],[121.5,-35,9.86,4.54],[127.6,-33.9,14.67,5.66],[135,-32.4,11.4,5.4],[141.73,-27,12.61,5.42],[144.69,-20.6,7.34,3.16],[147.6,-14,11.76,4.86],[148.23,-7.2,9.29,3.64],[146,-11.9,5.7,2.35],[144.26,20.4,8.07,3.27],[136.2,22.1,7.68,3.54],[132.38,23.6,9.75,4.69],[115,23.6,10.04,4.43],[110.77,15.3,7.44,3.62],[102,7,6.91,3.51]]){
    leafyTree(x,z,h,r,rand(0,2))
 }
 for(let [x,z,h,r] of [[112,6,12.3,4.51],[116,9.83,11.94,4.51],[119,16,12.82,4.87],[121,21,12.81,4.69],[124,21,12.88,4.53],[108,-9,15,4.84],[112,-17,14.92,4.93],[118,-22.76,15.67,5.91],[122,-25.14,16,5.94],[130,-22,18.83,6.68],[139,-19.18,19.73,5.46]]){
   for(let j=0;j<4;j++){const a=j*1.5;
     foliage(x+sin(a)*r*.51,Yg+h+rand(-1.45,.72),z+cos(a)*.7*r,r*.809,r*.569,r*.82,pick(uplandGreens),9,5,1.13)
   }
 }
 // Several layers of greenery under the overhang. Leave two open views eastward.
 for(let j=0;j<perim.length;j++){
   const [x,y,z]=perim[j];
   if((z>24&&abs(x-126.3)<5.8)||(x<120&&abs(z+29.6)<5.17)||(x>147&&z>3.13&&z<15.56))continue;
   const u=lrp(x,125,.06),v=lrp(z,-4,.049);
   const r=rand(1.1,3.46);
   bush(u,y-.133,v,r,pick(uplandGreens),rand(.68,1.62));
   if(j%2===0)bush(lrp(x,125,.1),y,lrp(z,-4,.1),rand(.51,1.84),pick([0x669646,0x849e48,0x3f7c43,0x528a4b]),rand(.59,.99));
   if(j%4===1)bush(x,y-.819,z,r*.72,pick([0x729847,leaf,ivy]),1.14);
 }
 // Small patches of leaf shadow beneath the crown.
 for(let [x,z,r,h] of [[113.68,15.91,1.21,.63],[111,10.4,1.96,.75],[112,6,1.82,.62],[111.3,.1,2.44,.98],[115.75,19.7,1.74,.71],[109,-15,1.84,.57],[117.13,-16,1.43,.62],[133.57,-26,2.3,.83],[138.4,-20.6,1.69,.78],[143,-13.4,1.63,.72],[144.21,-3.89,1.33,.64],[132.67,13,2.16,.65],[131.56,17.8,1.6,.81],[121.75,20.91,1.65,.69],[132.5,6.88,1.14,.68]]){
    for(let k=0;k<3;k++){let a=k*2.1; bush(x+sin(a)*r*.51,Yg,z+cos(a)*r*.56,r*rand(.62,1),pick(uplandGreens),h);}
 }
 // Draping creepers, above head height.
 for(let [a,b,c,d] of [[110,8,9,4],[115,12,9.7,4.4],[119,18.62,10.5,4.53],[116,-19,14,5.7],[121,-24,14.2,6.5],[127,-23,16,4.63],[107,-13,13.4,7.1]]){
   for(let k=0;k<6;k++){
     let x=a+rand(-2.3,2.3),z=b+rand(-1.85,1.85),h=d*rand(.51,1.36),y=Yg+c+2.3;
     let end=[x+.15,y-h-1.4,z+.52];
     vine([[x,y,z],[x-.33,y-h*.51,z+.36],end],[.077,.055,.018],pick([ivy,0x557c31,0x466849]),5);
     for(let j=0;j<7;j++){
       let s=j/7,p=interp([x,y,z],end,s);
       bush(p[0]+rand(-.14,.12),p[1],p[2],rand(.13,.32),pick(patina),rand(.8,1.39))
     }
   }
 }
 yield;
 complete('41 · 樹冠支根、背光樹叢與雲窗');


 // Worn sediment seams, clumps of small meadow flowers and independent grass blades.
 function tuft(x,z,s,c,hint){
    const y=Scent(x,z)-.012,dx=rand(-.071,.084)*s,dz=rand(-.066,.079)*s,h=rand(.164,.428)*s,w=rand(.036,.061)*s;
    const X=x+dx,Z=z+dz,Y=y+h,d=bake(x,z),A=[X,Y,Z];
    tri([x-.016,y,z-.014],[x+.016,y,z+.013],A,hint,d*.94);
    tri([x,y,z-.013],[x,y,z+.017],A,hint,d);
    for(let j=0;j<2;j++){
      const a=rand(0,tau),r=rand(.039,.11)*s;
      tri([x-w*.41,y,z],[x+w*.32,y,z],[x+r*2.01*sin(a),y+h*.64,z+r*cos(a)],hint,d);
    }
    const b=rand(-.28,.28);
    for(let i=0;i<5;i++){
      const a=b+tau*i*.2;
      tri(A,[X+w*sin(a),Y+.32*w,Z+w*cos(a)],[X+1.23*w*sin(a+.86),Y+.66*w,Z+1.21*w*cos(a+.86)],c,d*1.64);
    }
    tri([X-w*.29,Y+.184*w,Z+w*.239],[X+w*.29,Y+.176*w,Z+w*.259],[X,Y+.563*w,Z-w*.286],0xe7aa4a,d*1.66)
 }
 const pathJoin=(x,z)=>{
    for(const path of trails.slice(2))for(let i=0;i<path.path.length;i+=2)if(xdist(path.path[i],[x,0,z])<path.width*.36+.16)return true;
    return false;
 }
 const isWater=(x,z)=>poolDef.some(([u,v,r])=>Math.hypot(x-u,z-v)<r+.544);
 for(const [x,z,sX,sZ,N,K] of [[129.2,20.4,1.3,2.59,48,1.36],[122.59,23.5,1.1,1.86,61,1.16],[123,7.44,1.67,2.16,83,1.34],[127.6,11.31,3.61,1.76,72,.93],[130.1,7.36,1.14,1.21,32,.85],[120.7,1.97,2.18,1.48,35,.88],[126.73,-4.64,2.42,1.41,84,1.14],[128.66,-6.56,1.73,.98,35,.72],[118.09,-3.28,1.4,2.01,53,1.13],[119.31,-7,1.8,1.98,43,.92],[118.71,-13.21,1.5,1.83,48,.7],[125.82,-17.52,2.3,1.92,48,1.01],[131.26,-10.4,1.48,1.31,28,1.11],[131.76,-13.65,1.24,1.71,38,.95],[136.89,-18.97,1.6,1.71,51,1.1],[138.63,-7.76,1.91,1.46,39,1.37],[132.18,-1.26,1.17,1.3,32,.84],[144,1.74,1.62,1.38,33,1.1],[141.36,12.71,1.65,1.79,38,.96],[134.55,18.5,2.43,.91,49,1.1],[125.3,-32.55,3.26,1.87,64,1.07],[114,-.86,1.14,2.2,28,1.13],[109.9,5.2,1.8,1.6,32,1.32],[108.5,-5.42,1.58,1.49,44,1.18],[110.4,-10.27,1.26,1.48,30,.88],[116.04,-21.68,2.13,2.07,51,.77]]){
   const tone=pick([0xfff4d9,0xffea8a,0xeab94f,0xf8d877,0xfff8ed,0xfffff0]);
   for(let i=0;i<N;i++){
     const r=Math.sqrt(rand(0,1)),a=rand(0,tau),u=x+r*sX*sin(a),v=z+r*sZ*cos(a);
     if(isWater(u,v)||pathJoin(u,v))continue;
     tuft(u,v,rand(.66,1.38)*K,(i%3)?tone:pick([0xfffcf6,0xfadf7d,0xffe3ad]),pick([0x5e832e,0x719747,0x7fac38,0x4c7638]));
   }
 }
 for(let i=0;i<2110;i++){
   const x=rand(102,148),z=rand(-34,25);
   if(x<leftX(z)+.4||x>rightX(z)-.6||isWater(x,z)||pathJoin(x,z))continue;
   const h=rand(.047,.354),d=bake(x,z),t=pick([0x789a38,0x8bb04d,0x759a3a,0x97a144,0x527d39]);
   for(let j=-1;j<=1;j++){
      let u=x+j*.063,v=z+rand(-.083,.083),y=Scent(u,v)-.011;
      tri([u-.02,y,v-.03],[u+.019,y,v+.036],[u+.139*j,y+h*rand(.52,1.24),v+.06],t,d);
   }
 }
 // Irregular paving fragments between strips of broken, grass-filled joints.
 for(const r of trails.slice(2)){
   for(let j=1;j<r.path.length-1;j++){
     const u=rowAt(r,j),v=rowAt(r,j+1),d=r.width*.405;
     if(j%7===3)continue;
     for(let k=0;k<4;k++){
       const e=rand(-.05,.09),a=lrp(-d,d,k/4)+.031+e,b=lrp(-d,d,(k+1)/4)-.05+e,
             make=(t,f)=>{const q=interp(u(t),v(t),f);q[1]=Scent(q[0],q[2])+.082+rand(-.007,.004);return q};
       const inShade=j%21<8;
       if(R()<(inShade?.79:.43)){
          const p=make(a,.052),q=make(b,.102),c=make(b-.033,.934),l=make(a+.06,rand(.72,.95));
          edge4(p,q,c,l,pick([0xf6da9c,0xd0ba89,0xe4ca9a,0xdac292,0xeddaa9]),bake(p[0],p[2])*.995);
          if(k===0||k===3)tri(p,interp(q,c,.45),interp(p,l,.57),0xb3b15f,bake(p[0],p[2])*.92);
       }
       if(k===0||k===3){
          const s=make(k===0?-d-.19:d+.19,.5),h=rand(.035,.124);
          for(let h0=-1;h0<2;h0++)tri([s[0]-.019,s[1]-.034,s[2]],[s[0]+.018,s[1]-.04,s[2]],[s[0]+h0*.08,s[1]+h,s[2]+.027],0x7c9842,bake(s[0],s[2]));
       }
     }
   }
 }
 yield;
 complete('42 · 草石接縫、白花和黃花');

 // Materials only. Existing object transforms, faces, fog, lamps & draw ranges are untouched.
 // A common linear reflectance atlas for the software depth renderer and WebGL2.
 // The per-vertex lookup lives on each cloned material, not on the original geometry.
 {
   const tile=256,tiles=8,atlas=new Uint8Array(tile*tile*4*tiles);
   const put=(j,t,r,g=r,b=r)=>{
     let i=(j+tile*tile*t)*4;
     atlas[i]=Math.round(cap(r*200,0,255));atlas[i+1]=Math.round(cap(g*200,0,255));atlas[i+2]=Math.round(cap(b*200,0,255));atlas[i+3]=255;
   };
   const hash=(i,k)=>{
      let x=Math.imul(i,1597334677)^Math.imul(k,3812015801);
      x=Math.imul(x^x>>>16,0x45d9f3b); x=Math.imul(x^x>>>16,0x45d9f3b);
      return ((x^x>>>16)>>>0)/4294967296;
   };
   const fade=x=>x*x*(3-2*x);
   // Continuous periodically tiled value noise. No change to the city's original random sequence.
   function field(u,v,n,m=n){
     let x=((u%1)+1)%1*n,y=((v%1)+1)%1*m,i=Math.floor(x),j=Math.floor(y),a=fade(x-i),b=fade(y-j);
     const X=(i+1)%n,Y=(j+1)%m;
     return lrp(lrp(hash(i,j),hash(X,j),a),lrp(hash(i,Y),hash(X,Y),a),b);
   }
   for(let y=0;y<tile;y++)for(let x=0;x<tile;x++){
      const u=(x+.5)/tile,v=(y+.5)/tile,i=x+tile*y;
      put(i,0,1);
      const grain=hash(x,y)-.5,flour=field(u,v,96)-.5,fine=field(u,v,37)-.5,
        coarse=field(u,v,9)-.5,broad=field(u,v,4)-.5;
      const sand=.09*grain+.14*flour+.16*fine+.12*coarse;
      const run=field(u,v,43,4)*.65+field(u,v,21,3)*.35;
      const wet=cap((.62*field(u,v,7,2)+.38*field(u,v,24,6)+.14*grain-.25)*1.27);
      // Limestone pores and very thin rain seams: V follows each real course's chips.
      const joint=Math.min(v,(1-v)*.74);
      const green=smooth(.63,.82,.64*run+.27*wet+.17*grain+.16*flour+.16*coarse+.25*(1-smooth(0,.22,joint)));
      const hair=1-smooth(.003,.026+.014*wet,joint);
      const trail=(1-smooth(0,.26+run*.37,1-v))*smooth(.32,.86,run)*(.22+wet*.33);
      let a=1.02+sand-.13*wet-.42*hair-trail-.17*(1-smooth(.006,.083,joint))+.075*broad;
      put(i,1,a*(1-.64*green),a*(1-.43*green)+.07*trail,a*(1-.77*green)+.05*trail);
      // A shared, very soft canopy field. Trails and turf share the same projection.
      const opening=smooth(.4,.71,.52+.55*broad+.35*coarse+.25*fine+.15*flour);
      const shadow=.89+opening*.21;
      const earth=shadow+.67*sand+.06*coarse,meadow=shadow+sand+.12*coarse+.06*fine;
      put(i,2,earth*(.935+.084*opening),earth,earth*(1.137-.133*opening));
      put(i,3,meadow*(.87+.158*opening),meadow,meadow*(1.27-.257*opening));
      // Grass between small paving blocks and a damp lip on the coping, not a drawn outline.
      const d=Math.min(u,1-u,v,1-v);
      const seam=1-smooth(.002,.03+.068*wet+.047*fine,d);
      const fleck=smooth(.51,.84,wet+.19*grain+.38*fine+.19*flour+.29*coarse)*(.3+.7*(1-smooth(0,.34,d)));
      a=1.035+sand+.105*broad-.19*wet-.27*seam;
      put(i,4,a*(1-.69*fleck),a*(1-.41*fleck),a*(1-.78*fleck));
      // Broken bands of light over a much softer, column-like reflection. Static, not a flowing surface.
      const drift=.016*fine+.027*coarse+.012*Math.sin(v*23*tau+.48*Math.sin(u*tau));
      const prism=field(u+drift,v,8,2)*.27+field(u+drift,v,17,3)*.19+.58;
      const glint=.26*smooth(.70,.91,field(u,v,17,91)+fine*.11);
      const ripple=.12*(field(u,v,8,85)-.5)+.067*(field(u,v,15,55)-.5);
      a=prism+ripple;
      put(i,5,a+glint*1.25,a+glint,a+.86*glint);
      const pale=1.015+sand+.137*broad-.205*wet;
      put(i,6,pale*(1-.22*green),pale*(1-.144*green),pale*(1-.22*green));
      const silt=smooth(.54,.88,wet+.13*grain+.14*flour+.48*coarse+.33*broad)*(.16+.81*(1-smooth(0,.48,d)));
      const wetRim=1.01+.64*sand+.113*coarse-.11*wet-.215*seam;
      put(i,7,wetRim*(1-.64*silt),wetRim*(1-.38*silt),wetRim*(1-.71*silt));
   }
   const picture=new T.DataTexture(atlas,tile,tile*tiles,T.RGBAFormat,T.UnsignedByteType);
   picture.magFilter=T.LinearFilter;picture.minFilter=T.LinearMipmapLinearFilter;picture.generateMipmaps=true;
   picture.needsUpdate=true;
   const addWash=(mesh,uv)=>{
     const m=mesh.material=mesh.material.clone();
     const addresses=new T.DataTexture(uv,256,uv.length/1024,T.RGBAFormat,T.FloatType);
     addresses.needsUpdate=true;
     m.courtWash={uv,atlas};
     m.customProgramCacheKey=()=>'upper-garden-stone-wash-1';
     m.onBeforeCompile=shader=>{
       shader.uniforms.courtGrid={value:addresses};
       shader.uniforms.courtTiles={value:picture};
       shader.vertexShader='uniform highp sampler2D courtGrid;\nvarying highp vec3 courtCoord;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n courtCoord = texelFetch(courtGrid,ivec2(gl_VertexID % 256,gl_VertexID / 256),0).xyz;');
       shader.fragmentShader='uniform highp sampler2D courtTiles;\nvarying highp vec3 courtCoord;\n'+shader.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n float band=floor(courtCoord.z+.5); vec2 courtDDX=dFdx(courtCoord.xy)*vec2(1.,.125); vec2 courtDDY=dFdy(courtCoord.xy)*vec2(1.,.125);\n if(band>.5){vec2 st=fract(courtCoord.xy)*(255./256.)+.5/256.; st.y=(st.y+band)/8.; diffuseColor.rgb*=textureGrad(courtTiles,st,courtDDX,courtDDY).rgb*(255./200.); }');
     };
   };
   const flowers=[0xfff5db,0xfff4eb,0xffefc0,0xffda7e,0xf9be60,0xe7c4a8,0xd5cede];
   for(let batch=37;batch<=42;batch++){
      const mesh=group.children.find(m=>parseInt(m.name)===batch),g=mesh.geometry,p=g.attributes.position,c=g.attributes.color;
      const uv=new Float32Array(1024*Math.ceil(p.count/256)),idx=g.index.array;
      function tex(j,t,u,v){uv[4*j]=u;uv[4*j+1]=v;uv[4*j+2]=t;}
      const water=new Uint8Array(p.count);
      if(batch===40)for(const [a,b] of waterRanges)for(let i=a;i<b;i++)water[idx[i]]=1;
      let endFlower=0;
      if(batch===42)for(let i=0;i+30<=p.count;i+=30){
         let j=i+12;if(![3,6,9,12].every(k=>p.getX(j+k)===p.getX(j)&&p.getY(j+k)===p.getY(j)&&p.getZ(j+k)===p.getZ(j)))break;
         endFlower=i+30;
         const x=p.getX(j),z=p.getZ(j),n=hash(Math.round(x*67),Math.round(z*71)),meadow=field(x/23,z/23,8);
         const style=n<.43?(n<.18?1:0):n<.67?(meadow>.43?3:2):n<.87?(meadow<.49?4:2):n<.963?5:6;
         const tone=color(flowers[style]),gain=(.76+Math.sqrt(bake(x,z))*.45)*(.91+.15*hash(i,919));
         for(let k=0;k<15;k++){
            let f=gain*(k%3===0?.84:1.07);
            c.setXYZ(j+k,tone.r*f,tone.g*f,tone.b*f);
         }
         for(let k=15;k<18;k++)c.setXYZ(j+k,.76*gain,.339*gain,.051*gain);
      }
      for(let j=0;j<p.count;j++){
        const x=p.getX(j),y=p.getY(j),z=p.getZ(j),r=c.getX(j),h=c.getY(j),b=c.getZ(j);
        const wind=.038*cos(.73*x+.32*z)+.046*cos(.59*z+1.3*y-.92*x);
        const u=.070*x+.024*z,v=.013*x-.077*z;
        if(batch===37){
          if(j>=109*119)break; // preserve the external side and underside exactly
          const l=smooth(.29,1.08,bake(x,z)),s=.95+wind;
          c.setXYZ(j,(.60*r+.16*h+.011)*s,(.762*h+.05*r+.029)*s,(.65*b+.142*h+.01)*s*(1.32-.34*l));tex(j,3,u,v);
        }else if(batch===38){
          const d=smooth(.2,.98,bake(x,z)),q=.86+.05*d;
          c.setXYZ(j,(.65*r+.23*h)*q,(.85*h+.08*r)*q,(.712*b+.318*h)*q*(1.16-.15*d));tex(j,2,u,v);
        }else if(batch===39){
          const Y=y-Scent(x,z),base=1-smooth(.07,.81,Y);
          if(r>=h*.975&&b>h*.405){
             const w=.94+.12*smooth(.28,.96,bake(x,z))+.10*cos(z*.74+x*.7+y*.48)+.045*sin(y*2.1+z*.84);
             c.setXYZ(j,(.61*r+.46*h+.019)*w*(1-.32*base),(.86*h+.22*r+.014)*w*(1-.23*base),(.55*b+.422*h+.183*r+.021)*w*(1-.29*base));
             tex(j,6,(x+.66*z)*.57,(y+.32*z-.23*x)*.48);
          }else if(h>=r&&h>b)c.setXYZ(j,.63*r+.045*h,.78*h,.83*b+.113*h);
        }else if(batch===40){
          if(water[j]){
            const reflect=.61+.21*cos(.43*x-.12*z)+.12*sin(1.22*x+.27*z)+.08*sin(2.3*x+.06*z);
            const aqua=.88+.37*reflect;
            c.setXYZ(j,(.66*r+.111*h+.008)*aqua,(.98*h+.019)*aqua,(.96*b+.188*h+.039)*aqua);
            tex(j,5,x/6.4,z/6.4);
          }else if(r>=h*.985&&b>.4*h&&h<.92){
            c.setXYZ(j,.58*r+.44*h,.88*h+.18*r,.56*b+.37*h+.17*r);
            tex(j,6,u*5+y*.3,v*5);
          }
        }else if(batch===41){
          if(y<266&&x>104&&h>r*1.01){
            const gain=.94+.045*sin(1.21*x+y*.41)+.041*cos(z*1.32-x*.2);
            c.setXYZ(j,(.74*r+.13*h+.003)*gain,(.83*h+.049*r+.008)*gain,(.82*b+.122*h+.009)*gain);
          }
        }else if(batch===42){
          if(j<endFlower&&(j%30)>=12)continue;
          if(r>=h*1.085)c.setXYZ(j,.56*r+.32*h,.83*h+.14*r,.59*b+.357*h+.102*r);
          else c.setXYZ(j,.66*r+.086*h,.84*h,.8*b+.125*h);
        }
      }
      // One areal sample per real face. Course boundary follows the top/bottom of each chipped drum.
      if(batch===39||batch===40||batch===42)for(let k=0;k<idx.length-5;k+=3){
        const a=idx[k];
        if(idx[k+1]!==a+1||idx[k+2]!==a+3||idx[k+3]!==a+1||idx[k+4]!==a+2||idx[k+5]!==a+3)continue;
        const y0=p.getY(a),y1=p.getY(a+1),y2=p.getY(a+2),y3=p.getY(a+3);
        if(batch===39&&min(y2-y1,y3-y0)>.5&&max(y2-y1,y3-y0)<1.96&&uv[4*a+2]===6){
          const o=hash(a,574),w=.147+.039*hash(a,971);
          tex(a,1,o,.001);tex(a+1,1,o+w,.001);tex(a+2,1,o+w,.999);tex(a+3,1,o,.999);
        }else if((batch===40&&!water[a]&&uv[4*a+2]===6&&max(y0,y1,y2,y3)-min(y0,y1,y2,y3)<.08)||batch===42){
          const m=hash(a,951)<.5?.999:.001,n=hash(a,474)<.5?.999:.001;
          const tile=hash(a,453)<.56?4:7,turn=hash(a,934)>.5;
          const Q=(k,x,z)=>tex(a+k,tile,turn?z:x,turn?x:z);
          Q(0,m,n);Q(1,1-m,n);Q(2,1-m,1-n);Q(3,m,1-n);
        }
        k+=3;
      }
      if(batch!==41)addWash(mesh,uv);
   }
 }



 const url=i=>'https://www.ghibli.jp/gallery/laputa'+String(i).padStart(3,'0')+'.jpg';
 const list=[
   ['rise','自雲下仰望',[-405,-159,1281],[0,66,0],36,36,'外環透空、主城疊高和下方深色圓腹；盤根與雲的位置另作設計。'],
   ['reverse','城背和斷環',[710,77,-1125],[0,78,0],36,36,'從背面檢查空隙與連橋。完整背面屬於空間推想。'],
   ['crown','高空俯看',[476,1090,742],[0,96,0],43,37,'整座城的鳥瞰佈局為推想，參考圖僅能確認局部俯視關係。'],
   ['rim','草坡俯看外環',[64,242,281],[271,54,225],55,37,'從內城上緣看圓塔、懸空拱圈和斷層。'],
   ['garden','花園鳥瞰',[27,237,218],[0,194,187],52,39,'用白柱、倒柱、交錯草徑及圓池核對園景尺度。'],
   ['cart','園丁花圃 · 人眼高',[5.07,195.779031,200.79],[7.94,195.07,197.74],54,39,'眼高 1.64 公尺；種苗小車、灑水壺與庭椅為原創生活細節。'],
   ['aisle','列柱間的步道',[5.15,195.779189,200.5],[-5,197.46,187],60,39,'柱高以草徑和長椅對照，原片無可核實的絕對公尺數。'],
   ['roots','懸根與透空拱腳',[-216,-158,483],[0,-57,177],64,36,'核對圓腹與環廊的負空間。岩紋、垂根屬合理補全。']
 ];
 const mark=(id,label,road,index,dir=1,pitch=0)=>{
   const n=roads.find(q=>q.id===road),j=index<0?n.path.length+index:index;
   const p=n.path[j],point=n.path[cap(j+dir,0,n.path.length-1)];
   const a=Math.atan2(point[0]-p[0],point[2]-p[2]),h=p[1]+1.64;
   const eye=[p[0],h,p[2]],focus=[p[0]+19*sin(a),h+19*Math.tan(pitch),p[2]+19*cos(a)];
   places.push({id,label,road,index:j,p:p.slice(),yaw:a,pitch});
   return [id,label,eye,focus,66,37,'實際行走觀察角度。環道、坡道、護欄和樹根廳屬遊戲補全。'];
 };
 list.push(mark('watch','外環巡城燈','outer',17,1,-.052),
   mark('breach','斷橋與繞路','breakA',14,1,-.12),
   mark('detour','木棧繞行','outer',80,1,-.034),
   mark('climb','曙光長坡','dawn',22,1,.164),
   mark('market','中城攤街','mid',18,1,-.05),
   mark('arch','東側穿城門','gate',148,-1,.045),
   mark('heart','古樹垂根庭','court',12,1,.11),
   mark('reserve','中央留白','gate',74,1,.08),
   mark('avenue','環柱遺跡','lower',66,1,.074),
   mark('walkway','花園高架長坡','sky',58,1,.142),
   mark('top','上環樹蔭路','upper',26,1,-.034),
   mark('flower','回到花園','garden',11,1,-.044));


 // One continuous survey from the south berth: no scene change at the trunk or lower loop.
 const itinerary=[],legs=[];
 function pathLeg(label,id,from=0,to=-1,reverse=false){
   const path=roads.find(q=>q.id===id).path;
   if(from<0)from+=path.length;if(to<0)to+=path.length;
   const leg={id,label,from,to,start:itinerary.length,metres:0};
   for(let i=from;reverse?i>=to:i<=to;i+=reverse?-1:1){
     const p=path[i],last=itinerary.at(-1);
     const n=last?xdist(last.p,p):0;
     if(last&&n<.01)continue;
     const metres=(last?.metres||0)+n;leg.metres+=n;
     itinerary.push({p,id,index:i,label,metres,part:legs.length});
   }
   leg.end=itinerary.length-1;legs.push(leg);
 }
 pathLeg('入城坡口','berth');
 pathLeg('東坡上中城','dawn');
 pathLeg('穿南市集','mid',42,0,true);
 pathLeg('往高架長坡','mid',344,274,true);
 pathLeg('上到舊花圃','sky');
 pathLeg('花圃入口','upper',5,1,true);
 pathLeg('花徑東側','garden',0,16);
 pathLeg('繞塔登橋','vinewalk');
 pathLeg('巨樹南側','crownpath',194);
 pathLeg('繞向北花園','crownpath',0,68);
 pathLeg('月泉花徑','moon');
 pathLeg('轉西塔橋','crownpath',120,144);
 pathLeg('西橋下高城','windwalk',-1,0,true);
 pathLeg('古杉長坡口','upper',226,176,true);
 pathLeg('下到塔街','cedar',-1,0,true);
 pathLeg('東市集','mid',138,42,true);
 pathLeg('原坡下外環','dawn',-1,0,true);
 pathLeg('巡下層環道','outer',0,-1);
 pathLeg('返回南泊台','berth',-1,0,true);
 const newSpots=[];
 function access(id,label,segment,index,focus,pitch,ref=37){
   const r=roads.find(t=>t.id===segment),p=r.path[index],q=focus||r.path[index+1];
   const yaw=Math.atan2(q[0]-p[0],q[2]-p[2]),h=p[1]+1.64;
   const routeIndex=itinerary.findIndex(t=>t.id===segment&&t.index===index);
   newSpots.push({id,label,road:segment,index,p:p.slice(),yaw,pitch,routeIndex});
   list.push([id,label,[p[0],h,p[2]],[p[0]+19*sin(yaw),h+19*Math.tan(pitch),p[2]+19*cos(yaw)],66,ref,
    '獨立行走場景；中央高草甸、連橋、站位和泊台是遊戲尺度試驗，不是參考圖原始鏡頭。']);
 }
 access('entry','01　南泊台入口','berth',0,null,.127);
 access('central','02　巨樹中央花園','moon',35,[-11,234,-45],.107,39);
 access('ring','03　下層環道','outer',17,null,-.056);
 access('return','04　回泊台','outer',431,[0,76,411],-.103);
 access('stand','05　園丁預留位','moon',29,stand.where,-.145,39);
 access('giant','06　古樹根部','moon',45,[0,234,0],.31,39);
 access('westgate','07　西塔疊橋','windwalk',92,[-120,218,-27],-.07);
 access('row','08　花圃登樹橋','vinewalk',71,null,.144);
 places.unshift(...newSpots);
 list.push(['harbour','泊位上空',[9,106,427],[-1,76,411],65,37,'金線只界定大堡與迷你堡的停靠範圍，未放入載具。']);
 list.push(['pool','林下花圃',[6,249,-67],[13,234,-58],68,39,'環樹步道和分層花圃為獨立原創地形。']);


 const upperItinerary=[],upperLegs=[],firstUpper=newSpots.length;
 function leg2(label,id,from=0,to=-1,reverse=false){
   const path=roads.find(q=>q.id===id).path;
   if(from<0)from+=path.length;if(to<0)to+=path.length;
   const leg={id,label,from,to,start:upperItinerary.length,metres:0};
   for(let i=from;reverse?i>=to:i<=to;i+=reverse?-1:1){
     const p=path[i],last=upperItinerary.at(-1);
     const n=last?xdist(last.p,p):0;
     if(last&&n<.01)continue;
     const metres=(last?.metres||0)+n;leg.metres+=n;
     upperItinerary.push({p,id,index:i,label,metres,part:upperLegs.length});
   }
   leg.end=upperItinerary.length-1;upperLegs.push(leg);
 }

 leg2('南坡入庭','flightB');leg2('穿上庭花徑','terrace');leg2('北坡下橋','flightA',-1,0,true);
 leg2('古樹回環','crownpath',64,39,true);leg2('回南坡入口','flightB',0,0);
 access('terrace','上庭　水鏡花徑','terrace',47,[125,252,-12],-.098,39);
 access('shade','上庭　從樹蔭入庭','terrace',12,[125.7,252,5.8],-.106,38);
 access('springs','上庭　白花石徑','terrace',43,[125,252,-12],-.053,39);
 access('branch','上庭　古樹支根','terrace',71,[105,252,-7],.185,41);
 access('spanB','上庭　南坡環遊起點','flightB',0,null,.145,37);
 access('spanA','上庭　北坡石門','flightA',67,roads.find(x=>x.id==='flightA').path[53],-.122,37);
 const upperSpots=newSpots.slice(firstUpper);
 for(const s of upperSpots)s.routeIndex=upperItinerary.findIndex(t=>t.id===s.road&&t.index===s.index);
 places.unshift(...upperSpots);
 // While touring only, look through the dappled opening before approaching the pools.
 // This never changes motion or manual facing; drag/steer still takes priority.
 function lookGarden(m,p,yaw,pitch){
   const cross=(a,b,c,d,X,Z,target,mix=1)=>{
     const q=smooth(a,b,m)*(1-smooth(c,d,m))*mix;if(q<=0)return;
     const aim=Math.atan2(X-p[0],Z-p[2]),delta=aim-yaw;
     yaw+=q*Math.atan2(Math.sin(delta),Math.cos(delta));pitch=lrp(pitch,target,q)
   };
   cross(84,94,98,106,126.4,7.25,-.111,.9);
   cross(102,115,124,137,125.2,-10.85,-.093,.89);
   cross(132,141,146,154,104.1,-9,.141,.74);
   return [yaw,pitch]
 }
 const routes=[
   {route:itinerary,legs,end:'南泊台',sightline:null},
   {route:upperItinerary,legs:upperLegs,end:'南坡入口',sightline:lookGarden}
 ];
 const upperDeck={itinerary:upperItinerary,legs:upperLegs,places:upperSpots,
   createGuide:w=>makePromenadeGuide(w,routes,1),addedAt,waterRanges,markerIndexStart};
 list.push(['oblique','上庭斜俯',[141,271.64,13],[123,252,-9],68,39,'低石緣水面、風化柱列與花徑，採遊戲自訂標高及平面。'],
   ['ripples','水邊低視角',[127,252.99,-5.15],[123,252.67,-14],57,39,'水鏡取色及植被參考；水深及流動狀態並非原作設定。']);

 const cameras=list.map(([id,label,position,target,fov,ref])=>({id,label,position,target,fov,reference:url(ref),near:.075,far:6400}));
 const comparison=list.map(([view,label,p,t,fov,i,note])=>({view,label,url:url(i),note}));
 const sources=[
    {label:'工作室 036 · 雲下仰視，深色圓腹與外環',url:url(36)},
    {label:'工作室 037 · 俯看草地、塔身與破環',url:url(37)},
    {label:'工作室 039 · 柱列、圓池和草徑鳥瞰',url:url(39)},
    {label:'工作室 038 · 草地上的細小花叢',url:url(38)},
    {label:'工作室 · 電影作品畫廊',url:'https://www.ghibli.jp/works/laputa/'}];
 const routeP=[[-405,-159,1281],[-631,-131,1160],[-819,73,923],[-694,303,693],[-345,435,573],[-83,366,415],[39,300,290],[27,237,218],[12,206,206],[5.07,195.779031,200.79]];
 const routeT=[[0,66,0],[0,68,0],[0,94,0],[0,101,0],[0,114,0],[0,157,68],[0,186,148],[0,194,187],[6,195,194],[7.94,195.07,197.74]];
 const curve=p=>new T.CatmullRomCurve3(p.map(v=>V(...v)),false,'centripetal');
 const C0=curve(routeP),C1=curve(routeT);
 function sample(t){
   t=cap(t);return {t,position:C0.getPoint(t).toArray(),target:C1.getPoint(t).toArray(),fov:36+18*smooth(.31,.82,t),near:.075,far:6400};
 }
 const dimensions={unit:'model metres, not film measurements',wallRadii:[417,325,240],gardenY:G,eyeHeight:1.64,benchSeat:.4865,seedWagonWidth:.946,innerCourt:{min:[-35,139.70,-35],max:[35,174.70,35]},reservationsOnly:true};

 group.updateMatrixWorld(true);
 const createWalk=()=>makeWalk(T,group,roads,places);
 return {group,anchors52,title:'樹冠環城｜花園與南泊台',cameras,comparison,sources,sample,dimensions,createWalk,roads,places,berth,stand,itinerary,legs,upper:upperDeck,createGuide:w=>makePromenadeGuide(w,routes,0),notes:[
 '南泊台出發，穿塔上中央花園，經西橋下探環道再回到原泊台。',
 '雲下輪廓、庭園與舊鏡位留在同一模型。跨層廊道、樹根中庭、街道和維修小徑由遊戲另作設計。',
 '步行測試只在獨立檢視器開放；泊台與園丁只標空位，無載具、角色或主圖互動。']};
}
// Narrow phase tests only rendered triangles. Floor and side collision both
// query a horizontal cell index; no radial confinement or guide-line snapping.
function makeWalk(T,group,roads,places){
  const V=(...q)=>new T.Vector3(...q);
  const cells=new Map(), records=[],span=10;
  const key=(u,v)=>u*2048+v,bin=x=>Math.floor(x/span);
  let count=0;
  group.traverse(o=>{
    const kind=parseInt(o.name);
    if(!o.isMesh||kind===16||kind===17||kind===9||kind===2||kind===1)return;
    const p=o.geometry.attributes.position.array,ix=o.geometry.index.array;
    const j=records.length;records.push({p,ix,name:o.name,kind});
    for(let i=0;i<ix.length;i+=3){
      const a=3*ix[i],b=3*ix[i+1],c=3*ix[i+2];
      const lo=Math.min(p[a+1],p[b+1],p[c+1]),hi=Math.max(p[a+1],p[b+1],p[c+1]);
      if(hi<66||lo>258)continue;
      const u0=bin(Math.min(p[a],p[b],p[c])-.39),u1=bin(Math.max(p[a],p[b],p[c])+.39);
      const v0=bin(Math.min(p[a+2],p[b+2],p[c+2])-.39),v1=bin(Math.max(p[a+2],p[b+2],p[c+2])+.39);
      count++;
      for(let u=u0;u<=u1;u++)for(let v=v0;v<=v1;v++){
        let arr=cells.get(key(u,v));if(!arr){arr=[];cells.set(key(u,v),arr)}
        arr.push(j,a,b,c,lo,hi);
      }
    }
  });
  const tri=new T.Triangle(),checkBox=new T.Box3(),near=(x,z)=>cells.get(key(bin(x),bin(z)))||[];
  function floor(x,z,y){
     let best=-Infinity;const arr=near(x,z);
     for(let i=0;i<arr.length;i+=6){
       if(arr[i+4]>y+.67||arr[i+5]<y-.85||arr[i+5]<best)continue;
       const {p,kind}=records[arr[i]];
       if(![4,5,11,22,23,24,25,26,28,32,33,35,36,37,38].includes(kind))continue;
       const a=arr[i+1],b=arr[i+2],c=arr[i+3];
       const ux=p[b]-p[a],uz=p[b+2]-p[a+2],vx=p[c]-p[a],vz=p[c+2]-p[a+2];
       const D=ux*vz-uz*vx;
       if(Math.abs(D)<1e-7)continue;
       const dx=x-p[a],dz=z-p[a+2],u=(dx*vz-dz*vx)/D,v=(dz*ux-dx*uz)/D;
       if(u<-.000001||v<-.000001||u+v>1.000001)continue;
       const uy=p[b+1]-p[a+1],vy=p[c+1]-p[a+1];
       const steep=Math.hypot(uy*vz-uz*vy,ux*vy-uy*vx)/Math.abs(D);
       if(steep>.761)continue;
       const h=p[a+1]+u*uy+v*vy;
       if(h<=y+.67&&h>best&&h>=y-.85)best=h;
     }
     return best;
  }
  function obstruction(x,z,y,r=.268,h=1.896){
     const arrays=r<=.39?[near(x,z)]:[];
     if(r>.39)for(let u=bin(x-r);u<=bin(x+r);u++)for(let v=bin(z-r);v<=bin(z+r);v++){
       const a=cells.get(key(u,v));if(a)arrays.push(a);
     }
     checkBox.min.set(x-r,y+.692,z-r);checkBox.max.set(x+r,y+h,z+r);
     for(const arr of arrays)for(let i=0;i<arr.length;i+=6){
       if(arr[i+4]>y+h||arr[i+5]<y+.055)continue;
       const {p,name,kind}=records[arr[i]];checkBox.min.y=y+(r>1?.18:kind===40?.055:kind===39?.296:.692);const a=arr[i+1],b=arr[i+2],c=arr[i+3];
       if(Math.max(p[a],p[b],p[c])<x-r||Math.min(p[a],p[b],p[c])>x+r||Math.max(p[a+2],p[b+2],p[c+2])<z-r||Math.min(p[a+2],p[b+2],p[c+2])>z+r)continue;
       tri.a.fromArray(p,a);tri.b.fromArray(p,b);tri.c.fromArray(p,c);
       if(checkBox.intersectsTriangle(tri))return name;
     }
     return '';
  }
  const walk={p:places[0].p.slice(),yaw:0,pitch:0,visits:0,total:0,blocked:'',contacts:0,roads,places,stats:{count,cells:cells.size},floor,obstruction};
  const step=(x,z)=>{
    const p=walk.p,fx=p[0]+x,fz=p[2]+z,y=floor(fx,fz,p[1]);
    if(!Number.isFinite(y)){walk.blocked='地面中斷';return false;}
    const hit=obstruction(fx,fz,y);if(hit){walk.blocked=hit;return false}
    walk.total+=Math.hypot(x,z);walk.p=[fx,y,fz];walk.blocked='';return true;
  };
  walk.move=(dx,dz,slide=true)=>{
    const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.21));
    let moved=false;
    for(let j=0;j<n;j++){
      const x=dx/n,z=dz/n;
      if(step(x,z)){moved=true;continue}
      walk.contacts++;
      if(!slide)break;
      if(Math.abs(x)>.0001&&step(x,0)){moved=true;continue}
      if(Math.abs(z)>.0001&&step(0,z)){moved=true;continue}
      break;
    }
    return moved;
  };
  walk.start=(id=0)=>{
    const spot=typeof id==='string'?places.find(x=>x.id===id):places[id];
    walk.p=spot.p.slice();walk.p[1]=floor(walk.p[0],walk.p[2],walk.p[1]);walk.yaw=spot.yaw;walk.pitch=spot.pitch;
    walk.visits++;walk.blocked='';return walk.p;
  };
  walk.camera=()=>{const [x,y,z]=walk.p,h=y+1.64,k=19*Math.cos(walk.pitch);
    return {position:[x,h,z],target:[x+k*Math.sin(walk.yaw),h+19*Math.sin(walk.pitch),z+k*Math.cos(walk.yaw)],fov:66,near:.063,far:6400}};
  walk.start();return walk;
}


// Optional itinerary driver. Uses the same walk.move as hand controls. No position or height assignment.
function makePromenadeGuide(walk,lanes,lane){
  const distance=(a,b)=>Math.hypot(a[0]-b[0],a[2]-b[2]),
        wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
  let next=1,active=false,status='',drift=0;
  // Only the user can change roads. Re-binding a passive guide swaps navigation
  // data, not the walker, camera or itinerary objects. Guided tours stay pinned.
  let {route,legs,end,sightline}=lanes[lane],last=route.length-1,adopted=false;
  function bind(to,k){
     lane=to;({route,legs,end,sightline}=lanes[lane]);last=route.length-1;
     next=k;adopted=true;
  }
  // Match in 3-D, not simply to whichever plan view happens to pass below us.
  // The last cursor breaks ties on repeated segments of the original long walk.
  function match(line,cursor){
     const [x,y,z]=walk.p;let score=Infinity,index=0,gap=Infinity,height=Infinity;
     for(let i=1;i<line.length;i++){
        const a=line[i-1].p,b=line[i].p;
        if(x<Math.min(a[0],b[0])-12||x>Math.max(a[0],b[0])+12||
           z<Math.min(a[2],b[2])-12||z>Math.max(a[2],b[2])+12)continue;
        const u=b[0]-a[0],v=b[2]-a[2],t=Math.max(0,Math.min(1,((x-a[0])*u+(z-a[2])*v)/(u*u+v*v||1)));
        const h=Math.abs(a[1]+t*(b[1]-a[1])-y),d=Math.hypot(a[0]+t*u-x,a[2]+t*v-z);
        const value=d+1.5*h+.014*Math.min(Math.abs(i-cursor),60);
        if(value<score){index=i;score=value;gap=d;height=h}
     }
     return {index,gap,height,error:gap+1.5*height};
  }
  function relocate(allowTransfer){
     let hit=match(route,next);
     if(allowTransfer){
        const other=1-lane,alt=match(lanes[other].route,1);
        // On the shared arc or a noisy bridge mouth retain the current tour.
        // The 2.4 m deadband must be crossed again in the opposite direction.
        const completedSideTrip=lane===1&&adopted&&hit.index===last&&distance(route[last].p,walk.p)<.12;
        if(alt.gap<=2.9&&alt.height<=1.05&&(alt.error+2.4<hit.error||completedSideTrip)){
           bind(other,alt.index);hit=alt;
        }
     }
     if(!hit.index||hit.gap>11||hit.height>3.5){
        status='離綠線較遠，請選步行起點';return;
     }
     next=hit.index+(distance(route[hit.index].p,walk.p)<.12?1:0);
     status=next>last?'已回到'+end:'';
  }
  const guide={
    get itinerary(){return route},get lane(){return lane},
    get active(){return active},get next(){return next},get status(){return status},
    get target(){return route[next]},get finished(){return next>last},
    get leg(){return legs[route[next]?.part]},
    get remaining(){return next>last?0:Math.max(0,route[last].metres-route[next].metres+distance(walk.p,route[next].p))},
    point(m=6){
       if(next>last)return null;
       let p=walk.p;
       for(let i=next;i<=last;i++){
         const q=route[i].p,d=distance(p,q);
         if(d>=m&&d>.0001)return p.map((x,j)=>x+(q[j]-x)*m/d);
         m-=d;p=q;
       }
       return route[last].p;
    },
    select(id){
       active=false;drift=0;status='';adopted=false;
       const k=walk.places.find(e=>e.id===id)?.routeIndex;
       if(k>=0){next=k+1;return}
       next=1;guide.localise(true)
    },
    localise(global=false){
       if(!active)relocate(!global)
    },
    pause(text=''){active=false;status=text},
    manual(){active=false;status='';drift++},
    start(){
       if(active)return;
       if(drift>0||status.startsWith('離'))guide.localise();
       drift=0;
       if(status.startsWith('離'))return;
       if(next>last){status='已抵達'+end+'，選入口重新踏查';return}
       if(distance(walk.p,route[next].p)>11||Math.abs(route[next].p[1]-walk.p[1])>3.5){
          status='離綠線較遠，請選步行起點';return
       }
       status='';active=true;
    },
    advance(m,seconds,face=true){
       if(!active)return;
       while(m>1e-8&&next<=last){
          const q=route[next].p,p=walk.p,d=distance(p,q);
          if(d<1e-6){next++;continue}
          const r=Math.min(1,m/d),contacts=walk.contacts;
          walk.move((q[0]-p[0])*r,(q[2]-p[2])*r,false);
          if(walk.contacts!==contacts||Math.abs(walk.p[1]-q[1])>3.9){
            guide.pause('前方有障礙，請手動繞開再循線');drift++;return;
          }
          if(r>=1)next++;
          m-=r*d;
       }
       if(next>last){guide.pause('已回到'+end);return}
       if(face){
         const k=guide.point(9),p=walk.p;let a=Math.atan2(k[0]-p[0],k[2]-p[2]);
         let pitch=.052+Math.atan2(k[1]-p[1],Math.max(1,distance(p,k)))*.69;
         if(sightline){const q=route[next];[a,pitch]=sightline(q.metres-distance(p,q.p),p,a,pitch)}
         if(distance(k,p)>.01)walk.yaw+=wrap(a-walk.yaw)*(1-Math.exp(-seconds*6.7));
         walk.pitch+=(pitch-walk.pitch)*(1-Math.exp(-seconds*3.18));
       }
    },
    bearing(){
       const p=walk.p,q=guide.point(6.2);
       return q?wrap(walk.yaw-Math.atan2(q[0]-p[0],q[2]-p[2])):0;
    }
  };
  return guide;
}

return createModel})();

const openedGallery=(()=>{
// Heliotrope / submerged gallery. A separate dry observation passage, metres, +Y up.
// Original environmental design. No film pixels, characters, story events or borrowed game art.
// Only the 200-triangle east arch segment is a direct extract of our archived v47 geometry.
function* createModel(T){
 const group=new T.Group();group.name='HELIOTROPE / submerged gallery • local test';
 const {PI,sin,cos,sqrt,hypot,max,min,abs,pow,atan2,floor,exp}=Math,TAU=2*PI;
 const L=(x,y,t)=>x+(y-x)*t,cl=t=>min(1,max(0,t)),ss=t=>(t=cl(t),t*t*(3-2*t));
 let seed=327056;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const R=(a,b)=>L(a,b,rand()), V=(...v)=>new T.Vector3(...v), C=c=>new T.Color(c), mix=(c,d,t)=>C(c).lerp(C(d),cl(t));
 const layers=[];
 function layer(name,extra={}){const b={name,p:[],c:[],i:[],extra};layers.push(b);return b}
 const arch=layer('01 | V47 • east arch 195',{solid:true}),
   stair=layer('02 | cut basalt flights',{floor:true}),bridge=layer('03 | dry inlaid passage',{floor:true}),
   shell=layer('04 | descending vault and exit tunnel',{solid:true}), ribs=layer('05 | structural arches and glass stops',{solid:true}),
   fence=layer('06 | limestone parapets',{solid:true}), inlay=layer('07 | edge tracery and reflected light',{basic:true}),
   surfaceSea=layer('08 | sustained water ceiling',{basic:true}),deep=layer('09 | gradient open water',{basic:true}),
   towers=layer('10 | submerged arcades and towers'),beams=layer('11 | trapped light',{basic:true}),
   chamber=layer('12 | terraced well'), tree=layer('13 | suspended roots',{solid:true}),canopy=layer('14 | crown and undergrowth'),
   daylight=layer('15 | daylight and shaft haze',{basic:true}),seam=layer('16 | closed boundary / return vestibule',{solid:true});
 const saved={"P":[-7.800000190734863,139.6300048828125,-0.8800048828125,-7.800000190734863,151.3800048828125,-0.8800048828125,-5.974800109863281,139.6300048828125,-0.8800048828125,-5.974800109863281,151.3800048828125,-0.8800048828125,-7.800000190734863,139.6300048828125,0.8800048828125,-5.974800109863281,139.6300048828125,0.8800048828125,-7.800000190734863,151.3800048828125,0.8800048828125,-5.974800109863281,151.3800048828125,0.8800048828125,-7.800000190734863,139.6300048828125,-0.8800048828125,-7.800000190734863,139.6300048828125,0.8800048828125,-7.800000190734863,151.3800048828125,-0.8800048828125,-7.800000190734863,151.3800048828125,0.8800048828125,-5.974800109863281,139.6300048828125,-0.8800048828125,-5.974800109863281,151.3800048828125,-0.8800048828125,-5.974800109863281,139.6300048828125,0.8800048828125,-5.974800109863281,151.3800048828125,0.8800048828125,-7.800000190734863,139.6300048828125,-0.8800048828125,-5.974800109863281,139.6300048828125,-0.8800048828125,-7.800000190734863,139.6300048828125,0.8800048828125,-5.974800109863281,139.6300048828125,0.8800048828125,-7.800000190734863,151.3800048828125,-0.8800048828125,-7.800000190734863,151.3800048828125,0.8800048828125,-5.974800109863281,151.3800048828125,-0.8800048828125,-5.974800109863281,151.3800048828125,0.8800048828125,-6.987785816192627,139.61825561523438,0.767364501953125,-6.987785816192627,144.64724731445312,0.767364501953125,-6.056933879852295,139.61825561523438,0.767364501953125,-6.056933879852295,144.64724731445312,0.767364501953125,-6.987785816192627,139.61825561523438,1.0102386474609375,-6.056933879852295,139.61825561523438,1.0102386474609375,-6.987785816192627,144.64724731445312,1.0102386474609375,-6.056933879852295,144.64724731445312,1.0102386474609375,-6.987785816192627,139.61825561523438,0.767364501953125,-6.987785816192627,139.61825561523438,1.0102386474609375,-6.987785816192627,144.64724731445312,0.767364501953125,-6.987785816192627,144.64724731445312,1.0102386474609375,-6.056933879852295,139.61825561523438,0.767364501953125,-6.056933879852295,144.64724731445312,0.767364501953125,-6.056933879852295,139.61825561523438,1.0102386474609375,-6.056933879852295,144.64724731445312,1.0102386474609375,-6.987785816192627,139.61825561523438,0.767364501953125,-6.056933879852295,139.61825561523438,0.767364501953125,-6.987785816192627,139.61825561523438,1.0102386474609375,-6.056933879852295,139.61825561523438,1.0102386474609375,-6.987785816192627,144.64724731445312,0.767364501953125,-6.987785816192627,144.64724731445312,1.0102386474609375,-6.056933879852295,144.64724731445312,0.767364501953125,-6.056933879852295,144.64724731445312,1.0102386474609375,5.974800109863281,139.6300048828125,-0.8800048828125,5.974800109863281,151.3800048828125,-0.8800048828125,7.800000190734863,139.6300048828125,-0.8800048828125,7.800000190734863,151.3800048828125,-0.8800048828125,5.974800109863281,139.6300048828125,0.8800048828125,7.800000190734863,139.6300048828125,0.8800048828125,5.974800109863281,151.3800048828125,0.8800048828125,7.800000190734863,151.3800048828125,0.8800048828125,5.974800109863281,139.6300048828125,-0.8800048828125,5.974800109863281,139.6300048828125,0.8800048828125,5.974800109863281,151.3800048828125,-0.8800048828125,5.974800109863281,151.3800048828125,0.8800048828125,7.800000190734863,139.6300048828125,-0.8800048828125,7.800000190734863,151.3800048828125,-0.8800048828125,7.800000190734863,139.6300048828125,0.8800048828125,7.800000190734863,151.3800048828125,0.8800048828125,5.974800109863281,139.6300048828125,-0.8800048828125,7.800000190734863,139.6300048828125,-0.8800048828125,5.974800109863281,139.6300048828125,0.8800048828125,7.800000190734863,139.6300048828125,0.8800048828125,5.974800109863281,151.3800048828125,-0.8800048828125,5.974800109863281,151.3800048828125,0.8800048828125,7.800000190734863,151.3800048828125,-0.8800048828125,7.800000190734863,151.3800048828125,0.8800048828125,6.056933879852295,139.61825561523438,0.767364501953125,6.056933879852295,144.64724731445312,0.767364501953125,6.987785816192627,139.61825561523438,0.767364501953125,6.987785816192627,144.64724731445312,0.767364501953125,6.056933879852295,139.61825561523438,1.0102386474609375,6.987785816192627,139.61825561523438,1.0102386474609375,6.056933879852295,144.64724731445312,1.0102386474609375,6.987785816192627,144.64724731445312,1.0102386474609375,6.056933879852295,139.61825561523438,0.767364501953125,6.056933879852295,139.61825561523438,1.0102386474609375,6.056933879852295,144.64724731445312,0.767364501953125,6.056933879852295,144.64724731445312,1.0102386474609375,6.987785816192627,139.61825561523438,0.767364501953125,6.987785816192627,144.64724731445312,0.767364501953125,6.987785816192627,139.61825561523438,1.0102386474609375,6.987785816192627,144.64724731445312,1.0102386474609375,6.056933879852295,139.61825561523438,0.767364501953125,6.987785816192627,139.61825561523438,0.767364501953125,6.056933879852295,139.61825561523438,1.0102386474609375,6.987785816192627,139.61825561523438,1.0102386474609375,6.056933879852295,144.64724731445312,0.767364501953125,6.056933879852295,144.64724731445312,1.0102386474609375,6.987785816192627,144.64724731445312,0.767364501953125,6.987785816192627,144.64724731445312,1.0102386474609375,-4.779839992523193,147.41253662109375,-0.8800048828125,-5.974800109863281,144.64724731445312,-0.8800048828125,-4.779839992523193,151.3800048828125,-0.8800048828125,-5.974800109863281,151.3800048828125,-0.8800048828125,-5.974800109863281,144.64724731445312,0.8800048828125,-4.779839992523193,147.41253662109375,0.8800048828125,-5.974800109863281,151.3800048828125,0.8800048828125,-4.779839992523193,151.3800048828125,0.8800048828125,-5.974800109863281,144.64724731445312,0.94000244140625,-4.779839992523193,147.41253662109375,0.94000244140625,-5.974800109863281,145.17599487304688,0.94000244140625,-4.779839992523193,147.9412841796875,0.94000244140625,-5.974800109863281,144.64724731445312,-0.8800048828125,-4.779839992523193,147.41253662109375,-0.8800048828125,-5.974800109863281,144.64724731445312,0.8800048828125,-4.779839992523193,147.41253662109375,0.8800048828125,-3.5848801136016846,148.47216796875,-0.8800048828125,-4.779839992523193,147.41253662109375,-0.8800048828125,-3.5848801136016846,151.3800048828125,-0.8800048828125,-4.779839992523193,151.3800048828125,-0.8800048828125,-4.779839992523193,147.41253662109375,0.8800048828125,-3.5848801136016846,148.47216796875,0.8800048828125,-4.779839992523193,151.3800048828125,0.8800048828125,-3.5848801136016846,151.3800048828125,0.8800048828125,-4.779839992523193,147.41253662109375,0.94000244140625,-3.5848801136016846,148.47216796875,0.94000244140625,-4.779839992523193,147.9412841796875,0.94000244140625,-3.5848801136016846,149.00091552734375,0.94000244140625,-4.779839992523193,147.41253662109375,-0.8800048828125,-3.5848801136016846,148.47216796875,-0.8800048828125,-4.779839992523193,147.41253662109375,0.8800048828125,-3.5848801136016846,148.47216796875,0.8800048828125,-2.3899199962615967,149.20924377441406,-0.8800048828125,-3.5848801136016846,148.47216796875,-0.8800048828125,-2.3899199962615967,151.3800048828125,-0.8800048828125,-3.5848801136016846,151.3800048828125,-0.8800048828125,-3.5848801136016846,148.47216796875,0.8800048828125,-2.3899199962615967,149.20924377441406,0.8800048828125,-3.5848801136016846,151.3800048828125,0.8800048828125,-2.3899199962615967,151.3800048828125,0.8800048828125,-3.5848801136016846,148.47216796875,0.94000244140625,-2.3899199962615967,149.20924377441406,0.94000244140625,-3.5848801136016846,149.00091552734375,0.94000244140625,-2.3899199962615967,149.7379913330078,0.94000244140625,-3.5848801136016846,148.47216796875,-0.8800048828125,-2.3899199962615967,149.20924377441406,-0.8800048828125,-3.5848801136016846,148.47216796875,0.8800048828125,-2.3899199962615967,149.20924377441406,0.8800048828125,-1.1949599981307983,149.74044799804688,-0.8800048828125,-2.3899199962615967,149.20924377441406,-0.8800048828125,-1.1949599981307983,151.3800048828125,-0.8800048828125,-2.3899199962615967,151.3800048828125,-0.8800048828125,-2.3899199962615967,149.20924377441406,0.8800048828125,-1.1949599981307983,149.74044799804688,0.8800048828125,-2.3899199962615967,151.3800048828125,0.8800048828125,-1.1949599981307983,151.3800048828125,0.8800048828125,-2.3899199962615967,149.20924377441406,0.94000244140625,-1.1949599981307983,149.74044799804688,0.94000244140625,-2.3899199962615967,149.7379913330078,0.94000244140625,-1.1949599981307983,150.26919555664062,0.94000244140625,-2.3899199962615967,149.20924377441406,-0.8800048828125,-1.1949599981307983,149.74044799804688,-0.8800048828125,-2.3899199962615967,149.20924377441406,0.8800048828125,-1.1949599981307983,149.74044799804688,0.8800048828125,5.3884457543280445e-17,150.05224609375,-0.8800048828125,-1.1949599981307983,149.74044799804688,-0.8800048828125,5.3884457543280445e-17,151.3800048828125,-0.8800048828125,-1.1949599981307983,151.3800048828125,-0.8800048828125,-1.1949599981307983,149.74044799804688,0.8800048828125,-5.3884457543280445e-17,150.05224609375,0.8800048828125,-1.1949599981307983,151.3800048828125,0.8800048828125,-5.3884457543280445e-17,151.3800048828125,0.8800048828125,-1.1949599981307983,149.74044799804688,0.94000244140625,-5.755839677754697e-17,150.05224609375,0.94000244140625,-1.1949599981307983,150.26919555664062,0.94000244140625,-5.755839677754697e-17,150.58099365234375,0.94000244140625,-1.1949599981307983,149.74044799804688,-0.8800048828125,5.3884457543280445e-17,150.05224609375,-0.8800048828125,-1.1949599981307983,149.74044799804688,0.8800048828125,-5.3884457543280445e-17,150.05224609375,0.8800048828125,1.1949599981307983,149.74044799804688,-0.8800048828125,5.3884457543280445e-17,150.05224609375,-0.8800048828125,1.1949599981307983,151.3800048828125,-0.8800048828125,5.3884457543280445e-17,151.3800048828125,-0.8800048828125,-5.3884457543280445e-17,150.05224609375,0.8800048828125,1.1949599981307983,149.74044799804688,0.8800048828125,-5.3884457543280445e-17,151.3800048828125,0.8800048828125,1.1949599981307983,151.3800048828125,0.8800048828125,-5.755839677754697e-17,150.05224609375,0.94000244140625,1.1949599981307983,149.74044799804688,0.94000244140625,-5.755839677754697e-17,150.58099365234375,0.94000244140625,1.1949599981307983,150.26919555664062,0.94000244140625,5.3884457543280445e-17,150.05224609375,-0.8800048828125,1.1949599981307983,149.74044799804688,-0.8800048828125,-5.3884457543280445e-17,150.05224609375,0.8800048828125,1.1949599981307983,149.74044799804688,0.8800048828125,2.3899199962615967,149.20924377441406,-0.8800048828125,1.1949599981307983,149.74044799804688,-0.8800048828125,2.3899199962615967,151.3800048828125,-0.8800048828125,1.1949599981307983,151.3800048828125,-0.8800048828125,1.1949599981307983,149.74044799804688,0.8800048828125,2.3899199962615967,149.20924377441406,0.8800048828125,1.1949599981307983,151.3800048828125,0.8800048828125,2.3899199962615967,151.3800048828125,0.8800048828125,1.1949599981307983,149.74044799804688,0.94000244140625,2.3899199962615967,149.20924377441406,0.94000244140625,1.1949599981307983,150.26919555664062,0.94000244140625,2.3899199962615967,149.7379913330078,0.94000244140625,1.1949599981307983,149.74044799804688,-0.8800048828125,2.3899199962615967,149.20924377441406,-0.8800048828125,1.1949599981307983,149.74044799804688,0.8800048828125,2.3899199962615967,149.20924377441406,0.8800048828125,3.5848801136016846,148.47216796875,-0.8800048828125,2.3899199962615967,149.20924377441406,-0.8800048828125,3.5848801136016846,151.3800048828125,-0.8800048828125,2.3899199962615967,151.3800048828125,-0.8800048828125,2.3899199962615967,149.20924377441406,0.8800048828125,3.5848801136016846,148.47216796875,0.8800048828125,2.3899199962615967,151.3800048828125,0.8800048828125,3.5848801136016846,151.3800048828125,0.8800048828125,2.3899199962615967,149.20924377441406,0.94000244140625,3.5848801136016846,148.47216796875,0.94000244140625,2.3899199962615967,149.7379913330078,0.94000244140625,3.5848801136016846,149.00091552734375,0.94000244140625,2.3899199962615967,149.20924377441406,-0.8800048828125,3.5848801136016846,148.47216796875,-0.8800048828125,2.3899199962615967,149.20924377441406,0.8800048828125,3.5848801136016846,148.47216796875,0.8800048828125,4.779839992523193,147.41253662109375,-0.8800048828125,3.5848801136016846,148.47216796875,-0.8800048828125,4.779839992523193,151.3800048828125,-0.8800048828125,3.5848801136016846,151.3800048828125,-0.8800048828125,3.5848801136016846,148.47216796875,0.8800048828125,4.779839992523193,147.41253662109375,0.8800048828125,3.5848801136016846,151.3800048828125,0.8800048828125,4.779839992523193,151.3800048828125,0.8800048828125,3.5848801136016846,148.47216796875,0.94000244140625,4.779839992523193,147.41253662109375,0.94000244140625,3.5848801136016846,149.00091552734375,0.94000244140625,4.779839992523193,147.9412841796875,0.94000244140625,3.5848801136016846,148.47216796875,-0.8800048828125,4.779839992523193,147.41253662109375,-0.8800048828125,3.5848801136016846,148.47216796875,0.8800048828125,4.779839992523193,147.41253662109375,0.8800048828125,5.974800109863281,144.64724731445312,-0.8800048828125,4.779839992523193,147.41253662109375,-0.8800048828125,5.974800109863281,151.3800048828125,-0.8800048828125,4.779839992523193,151.3800048828125,-0.8800048828125,4.779839992523193,147.41253662109375,0.8800048828125,5.974800109863281,144.64724731445312,0.8800048828125,4.779839992523193,151.3800048828125,0.8800048828125,5.974800109863281,151.3800048828125,0.8800048828125,4.779839992523193,147.41253662109375,0.94000244140625,5.974800109863281,144.64724731445312,0.94000244140625,4.779839992523193,147.9412841796875,0.94000244140625,5.974800109863281,145.17599487304688,0.94000244140625,4.779839992523193,147.41253662109375,-0.8800048828125,5.974800109863281,144.64724731445312,-0.8800048828125,4.779839992523193,147.41253662109375,0.8800048828125,5.974800109863281,144.64724731445312,0.8800048828125,-6.613999843597412,139.64500427246094,-1.1450042724609375,-6.613999843597412,141.4550018310547,-1.1450042724609375,-5.27400016784668,139.64500427246094,-1.1450042724609375,-5.27400016784668,141.4550018310547,-1.1450042724609375,-6.613999843597412,139.64500427246094,1.1450042724609375,-5.27400016784668,139.64500427246094,1.1450042724609375,-6.613999843597412,141.4550018310547,1.1450042724609375,-5.27400016784668,141.4550018310547,1.1450042724609375,-6.613999843597412,139.64500427246094,-1.1450042724609375,-6.613999843597412,139.64500427246094,1.1450042724609375,-6.613999843597412,141.4550018310547,-1.1450042724609375,-6.613999843597412,141.4550018310547,1.1450042724609375,-5.27400016784668,139.64500427246094,-1.1450042724609375,-5.27400016784668,141.4550018310547,-1.1450042724609375,-5.27400016784668,139.64500427246094,1.1450042724609375,-5.27400016784668,141.4550018310547,1.1450042724609375,-6.613999843597412,139.64500427246094,-1.1450042724609375,-5.27400016784668,139.64500427246094,-1.1450042724609375,-6.613999843597412,139.64500427246094,1.1450042724609375,-5.27400016784668,139.64500427246094,1.1450042724609375,-6.613999843597412,141.4550018310547,-1.1450042724609375,-6.613999843597412,141.4550018310547,1.1450042724609375,-5.27400016784668,141.4550018310547,-1.1450042724609375,-5.27400016784668,141.4550018310547,1.1450042724609375,-6.085000038146973,143.67999267578125,0.5670013427734375,-6.085000038146973,144.24000549316406,0.5670013427734375,-5.675000190734863,143.67999267578125,0.5670013427734375,-5.675000190734863,144.24000549316406,0.5670013427734375,-6.085000038146973,143.67999267578125,1.1970062255859375,-5.675000190734863,143.67999267578125,1.1970062255859375,-6.085000038146973,144.24000549316406,1.1970062255859375,-5.675000190734863,144.24000549316406,1.1970062255859375,-6.085000038146973,143.67999267578125,0.5670013427734375,-6.085000038146973,143.67999267578125,1.1970062255859375,-6.085000038146973,144.24000549316406,0.5670013427734375,-6.085000038146973,144.24000549316406,1.1970062255859375,-5.675000190734863,143.67999267578125,0.5670013427734375,-5.675000190734863,144.24000549316406,0.5670013427734375,-5.675000190734863,143.67999267578125,1.1970062255859375,-5.675000190734863,144.24000549316406,1.1970062255859375,-6.085000038146973,143.67999267578125,0.5670013427734375,-5.675000190734863,143.67999267578125,0.5670013427734375,-6.085000038146973,143.67999267578125,1.1970062255859375,-5.675000190734863,143.67999267578125,1.1970062255859375,-6.085000038146973,144.24000549316406,0.5670013427734375,-6.085000038146973,144.24000549316406,1.1970062255859375,-5.675000190734863,144.24000549316406,0.5670013427734375,-5.675000190734863,144.24000549316406,1.1970062255859375,-6.184999942779541,144.31500244140625,0.516998291015625,-6.184999942779541,144.44500732421875,0.516998291015625,-5.574999809265137,144.31500244140625,0.516998291015625,-5.574999809265137,144.44500732421875,0.516998291015625,-6.184999942779541,144.31500244140625,1.2469940185546875,-5.574999809265137,144.31500244140625,1.2469940185546875,-6.184999942779541,144.44500732421875,1.2469940185546875,-5.574999809265137,144.44500732421875,1.2469940185546875,-6.184999942779541,144.31500244140625,0.516998291015625,-6.184999942779541,144.31500244140625,1.2469940185546875,-6.184999942779541,144.44500732421875,0.516998291015625,-6.184999942779541,144.44500732421875,1.2469940185546875,-5.574999809265137,144.31500244140625,0.516998291015625,-5.574999809265137,144.44500732421875,0.516998291015625,-5.574999809265137,144.31500244140625,1.2469940185546875,-5.574999809265137,144.44500732421875,1.2469940185546875,-6.184999942779541,144.31500244140625,0.516998291015625,-5.574999809265137,144.31500244140625,0.516998291015625,-6.184999942779541,144.31500244140625,1.2469940185546875,-5.574999809265137,144.31500244140625,1.2469940185546875,-6.184999942779541,144.44500732421875,0.516998291015625,-6.184999942779541,144.44500732421875,1.2469940185546875,-5.574999809265137,144.44500732421875,0.516998291015625,-5.574999809265137,144.44500732421875,1.2469940185546875,5.27400016784668,139.64500427246094,-1.1450042724609375,5.27400016784668,141.4550018310547,-1.1450042724609375,6.613999843597412,139.64500427246094,-1.1450042724609375,6.613999843597412,141.4550018310547,-1.1450042724609375,5.27400016784668,139.64500427246094,1.1450042724609375,6.613999843597412,139.64500427246094,1.1450042724609375,5.27400016784668,141.4550018310547,1.1450042724609375,6.613999843597412,141.4550018310547,1.1450042724609375,5.27400016784668,139.64500427246094,-1.1450042724609375,5.27400016784668,139.64500427246094,1.1450042724609375,5.27400016784668,141.4550018310547,-1.1450042724609375,5.27400016784668,141.4550018310547,1.1450042724609375,6.613999843597412,139.64500427246094,-1.1450042724609375,6.613999843597412,141.4550018310547,-1.1450042724609375,6.613999843597412,139.64500427246094,1.1450042724609375,6.613999843597412,141.4550018310547,1.1450042724609375,5.27400016784668,139.64500427246094,-1.1450042724609375,6.613999843597412,139.64500427246094,-1.1450042724609375,5.27400016784668,139.64500427246094,1.1450042724609375,6.613999843597412,139.64500427246094,1.1450042724609375,5.27400016784668,141.4550018310547,-1.1450042724609375,5.27400016784668,141.4550018310547,1.1450042724609375,6.613999843597412,141.4550018310547,-1.1450042724609375,6.613999843597412,141.4550018310547,1.1450042724609375,5.675000190734863,143.67999267578125,0.5670013427734375,5.675000190734863,144.24000549316406,0.5670013427734375,6.085000038146973,143.67999267578125,0.5670013427734375,6.085000038146973,144.24000549316406,0.5670013427734375,5.675000190734863,143.67999267578125,1.1970062255859375,6.085000038146973,143.67999267578125,1.1970062255859375,5.675000190734863,144.24000549316406,1.1970062255859375,6.085000038146973,144.24000549316406,1.1970062255859375,5.675000190734863,143.67999267578125,0.5670013427734375,5.675000190734863,143.67999267578125,1.1970062255859375,5.675000190734863,144.24000549316406,0.5670013427734375,5.675000190734863,144.24000549316406,1.1970062255859375,6.085000038146973,143.67999267578125,0.5670013427734375,6.085000038146973,144.24000549316406,0.5670013427734375,6.085000038146973,143.67999267578125,1.1970062255859375,6.085000038146973,144.24000549316406,1.1970062255859375,5.675000190734863,143.67999267578125,0.5670013427734375,6.085000038146973,143.67999267578125,0.5670013427734375,5.675000190734863,143.67999267578125,1.1970062255859375,6.085000038146973,143.67999267578125,1.1970062255859375,5.675000190734863,144.24000549316406,0.5670013427734375,5.675000190734863,144.24000549316406,1.1970062255859375,6.085000038146973,144.24000549316406,0.5670013427734375,6.085000038146973,144.24000549316406,1.1970062255859375,5.574999809265137,144.31500244140625,0.516998291015625,5.574999809265137,144.44500732421875,0.516998291015625,6.184999942779541,144.31500244140625,0.516998291015625,6.184999942779541,144.44500732421875,0.516998291015625,5.574999809265137,144.31500244140625,1.2469940185546875,6.184999942779541,144.31500244140625,1.2469940185546875,5.574999809265137,144.44500732421875,1.2469940185546875,6.184999942779541,144.44500732421875,1.2469940185546875,5.574999809265137,144.31500244140625,0.516998291015625,5.574999809265137,144.31500244140625,1.2469940185546875,5.574999809265137,144.44500732421875,0.516998291015625,5.574999809265137,144.44500732421875,1.2469940185546875,6.184999942779541,144.31500244140625,0.516998291015625,6.184999942779541,144.44500732421875,0.516998291015625,6.184999942779541,144.31500244140625,1.2469940185546875,6.184999942779541,144.44500732421875,1.2469940185546875,5.574999809265137,144.31500244140625,0.516998291015625,6.184999942779541,144.31500244140625,0.516998291015625,5.574999809265137,144.31500244140625,1.2469940185546875,6.184999942779541,144.31500244140625,1.2469940185546875,5.574999809265137,144.44500732421875,0.516998291015625,5.574999809265137,144.44500732421875,1.2469940185546875,6.184999942779541,144.44500732421875,0.516998291015625,6.184999942779541,144.44500732421875,1.2469940185546875],"C":[0.24228112399578094,0.20507873594760895,0.14126329123973846,0.24228112399578094,0.20507873594760895,0.14126329123973846,0.24228112399578094,0.20507873594760895,0.14126329123973846,0.24228112399578094,0.20507873594760895,0.14126329123973846,0.24228112399578094,0.20507873594760895,0.14126329123973846,0.24228112399578094,0.20507873594760895,0.14126329123973846,0.24228112399578094,0.20507873594760895,0.14126329123973846,0.24228112399578094,0.20507873594760895,0.14126329123973846,0.24228112399578094,0.20507873594760895,0.14126329123973846,0.24228112399578094,0.20507873594760895,0.14126329123973846,0.24228112399578094,0.20507873594760895,0.14126329123973846,0.24228112399578094,0.20507873594760895,0.14126329123973846,0.24228112399578094,0.20507873594760895,0.14126329123973846,0.24228112399578094,0.20507873594760895,0.14126329123973846,0.24228112399578094,0.20507873594760895,0.14126329123973846,0.24228112399578094,0.20507873594760895,0.14126329123973846,0.24228112399578094,0.20507873594760895,0.14126329123973846,0.24228112399578094,0.20507873594760895,0.14126329123973846,0.24228112399578094,0.20507873594760895,0.14126329123973846,0.24228112399578094,0.20507873594760895,0.14126329123973846,0.24228112399578094,0.20507873594760895,0.14126329123973846,0.24228112399578094,0.20507873594760895,0.14126329123973846,0.24228112399578094,0.20507873594760895,0.14126329123973846,0.24228112399578094,0.20507873594760895,0.14126329123973846,0.6444796919822693,0.47353148460388184,0.2345505803823471,0.6444796919822693,0.47353148460388184,0.2345505803823471,0.6444796919822693,0.47353148460388184,0.2345505803823471,0.6444796919822693,0.47353148460388184,0.2345505803823471,0.6444796919822693,0.47353148460388184,0.2345505803823471,0.6444796919822693,0.47353148460388184,0.2345505803823471,0.6444796919822693,0.47353148460388184,0.2345505803823471,0.6444796919822693,0.47353148460388184,0.2345505803823471,0.6444796919822693,0.47353148460388184,0.2345505803823471,0.6444796919822693,0.47353148460388184,0.2345505803823471,0.6444796919822693,0.47353148460388184,0.2345505803823471,0.6444796919822693,0.47353148460388184,0.2345505803823471,0.6444796919822693,0.47353148460388184,0.2345505803823471,0.6444796919822693,0.47353148460388184,0.2345505803823471,0.6444796919822693,0.47353148460388184,0.2345505803823471,0.6444796919822693,0.47353148460388184,0.2345505803823471,0.6444796919822693,0.47353148460388184,0.2345505803823471,0.6444796919822693,0.47353148460388184,0.2345505803823471,0.6444796919822693,0.47353148460388184,0.2345505803823471,0.6444796919822693,0.47353148460388184,0.2345505803823471,0.6444796919822693,0.47353148460388184,0.2345505803823471,0.6444796919822693,0.47353148460388184,0.2345505803823471,0.6444796919822693,0.47353148460388184,0.2345505803823471,0.6444796919822693,0.47353148460388184,0.2345505803823471,0.24228112399578094,0.20507873594760895,0.14126329123973846,0.24228112399578094,0.20507873594760895,0.14126329123973846,0.24228112399578094,0.20507873594760895,0.14126329123973846,0.24228112399578094,0.20507873594760895,0.14126329123973846,0.24228112399578094,0.20507873594760895,0.14126329123973846,0.24228112399578094,0.20507873594760895,0.14126329123973846,0.24228112399578094,0.20507873594760895,0.14126329123973846,0.24228112399578094,0.20507873594760895,0.14126329123973846,0.24228112399578094,0.20507873594760895,0.14126329123973846,0.24228112399578094,0.20507873594760895,0.14126329123973846,0.24228112399578094,0.20507873594760895,0.14126329123973846,0.24228112399578094,0.20507873594760895,0.14126329123973846,0.24228112399578094,0.20507873594760895,0.14126329123973846,0.24228112399578094,0.20507873594760895,0.14126329123973846,0.24228112399578094,0.20507873594760895,0.14126329123973846,0.24228112399578094,0.20507873594760895,0.14126329123973846,0.24228112399578094,0.20507873594760895,0.14126329123973846,0.24228112399578094,0.20507873594760895,0.14126329123973846,0.24228112399578094,0.20507873594760895,0.14126329123973846,0.24228112399578094,0.20507873594760895,0.14126329123973846,0.24228112399578094,0.20507873594760895,0.14126329123973846,0.24228112399578094,0.20507873594760895,0.14126329123973846,0.24228112399578094,0.20507873594760895,0.14126329123973846,0.24228112399578094,0.20507873594760895,0.14126329123973846,0.6444796919822693,0.47353148460388184,0.2345505803823471,0.6444796919822693,0.47353148460388184,0.2345505803823471,0.6444796919822693,0.47353148460388184,0.2345505803823471,0.6444796919822693,0.47353148460388184,0.2345505803823471,0.6444796919822693,0.47353148460388184,0.2345505803823471,0.6444796919822693,0.47353148460388184,0.2345505803823471,0.6444796919822693,0.47353148460388184,0.2345505803823471,0.6444796919822693,0.47353148460388184,0.2345505803823471,0.6444796919822693,0.47353148460388184,0.2345505803823471,0.6444796919822693,0.47353148460388184,0.2345505803823471,0.6444796919822693,0.47353148460388184,0.2345505803823471,0.6444796919822693,0.47353148460388184,0.2345505803823471,0.6444796919822693,0.47353148460388184,0.2345505803823471,0.6444796919822693,0.47353148460388184,0.2345505803823471,0.6444796919822693,0.47353148460388184,0.2345505803823471,0.6444796919822693,0.47353148460388184,0.2345505803823471,0.6444796919822693,0.47353148460388184,0.2345505803823471,0.6444796919822693,0.47353148460388184,0.2345505803823471,0.6444796919822693,0.47353148460388184,0.2345505803823471,0.6444796919822693,0.47353148460388184,0.2345505803823471,0.6444796919822693,0.47353148460388184,0.2345505803823471,0.6444796919822693,0.47353148460388184,0.2345505803823471,0.6444796919822693,0.47353148460388184,0.2345505803823471,0.6444796919822693,0.47353148460388184,0.2345505803823471,0.15263710916042328,0.12919960916042328,0.08899587392807007,0.15263710916042328,0.12919960916042328,0.08899587392807007,0.15263710916042328,0.12919960916042328,0.08899587392807007,0.15263710916042328,0.12919960916042328,0.08899587392807007,0.2241092175245285,0.18969713151454926,0.1306680589914322,0.2241092175245285,0.18969713151454926,0.1306680589914322,0.2241092175245285,0.18969713151454926,0.1306680589914322,0.2241092175245285,0.18969713151454926,0.1306680589914322,0.5413629412651062,0.39776647090911865,0.1970224827528,0.5413629412651062,0.39776647090911865,0.1970224827528,0.5413629412651062,0.39776647090911865,0.1970224827528,0.5413629412651062,0.39776647090911865,0.1970224827528,0.06538352370262146,0.03987253084778786,0.0333033986389637,0.06538352370262146,0.03987253084778786,0.0333033986389637,0.06538352370262146,0.03987253084778786,0.0333033986389637,0.06538352370262146,0.03987253084778786,0.0333033986389637,0.15263710916042328,0.12919960916042328,0.08899587392807007,0.15263710916042328,0.12919960916042328,0.08899587392807007,0.15263710916042328,0.12919960916042328,0.08899587392807007,0.15263710916042328,0.12919960916042328,0.08899587392807007,0.23941823840141296,0.20265544950962067,0.13959406316280365,0.23941823840141296,0.20265544950962067,0.13959406316280365,0.23941823840141296,0.20265544950962067,0.13959406316280365,0.23941823840141296,0.20265544950962067,0.13959406316280365,0.5413629412651062,0.39776647090911865,0.1970224827528,0.5413629412651062,0.39776647090911865,0.1970224827528,0.5413629412651062,0.39776647090911865,0.1970224827528,0.5413629412651062,0.39776647090911865,0.1970224827528,0.06538352370262146,0.03987253084778786,0.0333033986389637,0.06538352370262146,0.03987253084778786,0.0333033986389637,0.06538352370262146,0.03987253084778786,0.0333033986389637,0.06538352370262146,0.03987253084778786,0.0333033986389637,0.15263710916042328,0.12919960916042328,0.08899587392807007,0.15263710916042328,0.12919960916042328,0.08899587392807007,0.15263710916042328,0.12919960916042328,0.08899587392807007,0.15263710916042328,0.12919960916042328,0.08899587392807007,0.2263980358839035,0.19163450598716736,0.1320025622844696,0.2263980358839035,0.19163450598716736,0.1320025622844696,0.2263980358839035,0.19163450598716736,0.1320025622844696,0.2263980358839035,0.19163450598716736,0.1320025622844696,0.5413629412651062,0.39776647090911865,0.1970224827528,0.5413629412651062,0.39776647090911865,0.1970224827528,0.5413629412651062,0.39776647090911865,0.1970224827528,0.5413629412651062,0.39776647090911865,0.1970224827528,0.06538352370262146,0.03987253084778786,0.0333033986389637,0.06538352370262146,0.03987253084778786,0.0333033986389637,0.06538352370262146,0.03987253084778786,0.0333033986389637,0.06538352370262146,0.03987253084778786,0.0333033986389637,0.15263710916042328,0.12919960916042328,0.08899587392807007,0.15263710916042328,0.12919960916042328,0.08899587392807007,0.15263710916042328,0.12919960916042328,0.08899587392807007,0.15263710916042328,0.12919960916042328,0.08899587392807007,0.24565887451171875,0.2079378366470337,0.14323270320892334,0.24565887451171875,0.2079378366470337,0.14323270320892334,0.24565887451171875,0.2079378366470337,0.14323270320892334,0.24565887451171875,0.2079378366470337,0.14323270320892334,0.5413629412651062,0.39776647090911865,0.1970224827528,0.5413629412651062,0.39776647090911865,0.1970224827528,0.5413629412651062,0.39776647090911865,0.1970224827528,0.5413629412651062,0.39776647090911865,0.1970224827528,0.06538352370262146,0.03987253084778786,0.0333033986389637,0.06538352370262146,0.03987253084778786,0.0333033986389637,0.06538352370262146,0.03987253084778786,0.0333033986389637,0.06538352370262146,0.03987253084778786,0.0333033986389637,0.15263710916042328,0.12919960916042328,0.08899587392807007,0.15263710916042328,0.12919960916042328,0.08899587392807007,0.15263710916042328,0.12919960916042328,0.08899587392807007,0.15263710916042328,0.12919960916042328,0.08899587392807007,0.2237100601196289,0.18935927748680115,0.13043533265590668,0.2237100601196289,0.18935927748680115,0.13043533265590668,0.2237100601196289,0.18935927748680115,0.13043533265590668,0.2237100601196289,0.18935927748680115,0.13043533265590668,0.5413629412651062,0.39776647090911865,0.1970224827528,0.5413629412651062,0.39776647090911865,0.1970224827528,0.5413629412651062,0.39776647090911865,0.1970224827528,0.5413629412651062,0.39776647090911865,0.1970224827528,0.06538352370262146,0.03987253084778786,0.0333033986389637,0.06538352370262146,0.03987253084778786,0.0333033986389637,0.06538352370262146,0.03987253084778786,0.0333033986389637,0.06538352370262146,0.03987253084778786,0.0333033986389637,0.15263710916042328,0.12919960916042328,0.08899587392807007,0.15263710916042328,0.12919960916042328,0.08899587392807007,0.15263710916042328,0.12919960916042328,0.08899587392807007,0.15263710916042328,0.12919960916042328,0.08899587392807007,0.24471400678157806,0.2071380466222763,0.1426817923784256,0.24471400678157806,0.2071380466222763,0.1426817923784256,0.24471400678157806,0.2071380466222763,0.1426817923784256,0.24471400678157806,0.2071380466222763,0.1426817923784256,0.5413629412651062,0.39776647090911865,0.1970224827528,0.5413629412651062,0.39776647090911865,0.1970224827528,0.5413629412651062,0.39776647090911865,0.1970224827528,0.5413629412651062,0.39776647090911865,0.1970224827528,0.06538352370262146,0.03987253084778786,0.0333033986389637,0.06538352370262146,0.03987253084778786,0.0333033986389637,0.06538352370262146,0.03987253084778786,0.0333033986389637,0.06538352370262146,0.03987253084778786,0.0333033986389637,0.15263710916042328,0.12919960916042328,0.08899587392807007,0.15263710916042328,0.12919960916042328,0.08899587392807007,0.15263710916042328,0.12919960916042328,0.08899587392807007,0.15263710916042328,0.12919960916042328,0.08899587392807007,0.23422016203403473,0.1982555389404297,0.13656330108642578,0.23422016203403473,0.1982555389404297,0.13656330108642578,0.23422016203403473,0.1982555389404297,0.13656330108642578,0.23422016203403473,0.1982555389404297,0.13656330108642578,0.5413629412651062,0.39776647090911865,0.1970224827528,0.5413629412651062,0.39776647090911865,0.1970224827528,0.5413629412651062,0.39776647090911865,0.1970224827528,0.5413629412651062,0.39776647090911865,0.1970224827528,0.06538352370262146,0.03987253084778786,0.0333033986389637,0.06538352370262146,0.03987253084778786,0.0333033986389637,0.06538352370262146,0.03987253084778786,0.0333033986389637,0.06538352370262146,0.03987253084778786,0.0333033986389637,0.15263710916042328,0.12919960916042328,0.08899587392807007,0.15263710916042328,0.12919960916042328,0.08899587392807007,0.15263710916042328,0.12919960916042328,0.08899587392807007,0.15263710916042328,0.12919960916042328,0.08899587392807007,0.2235826998949051,0.18925146758556366,0.13036108016967773,0.2235826998949051,0.18925146758556366,0.13036108016967773,0.2235826998949051,0.18925146758556366,0.13036108016967773,0.2235826998949051,0.18925146758556366,0.13036108016967773,0.5413629412651062,0.39776647090911865,0.1970224827528,0.5413629412651062,0.39776647090911865,0.1970224827528,0.5413629412651062,0.39776647090911865,0.1970224827528,0.5413629412651062,0.39776647090911865,0.1970224827528,0.06538352370262146,0.03987253084778786,0.0333033986389637,0.06538352370262146,0.03987253084778786,0.0333033986389637,0.06538352370262146,0.03987253084778786,0.0333033986389637,0.06538352370262146,0.03987253084778786,0.0333033986389637,0.15263710916042328,0.12919960916042328,0.08899587392807007,0.15263710916042328,0.12919960916042328,0.08899587392807007,0.15263710916042328,0.12919960916042328,0.08899587392807007,0.15263710916042328,0.12919960916042328,0.08899587392807007,0.23240068554878235,0.19671544432640076,0.13550244271755219,0.23240068554878235,0.19671544432640076,0.13550244271755219,0.23240068554878235,0.19671544432640076,0.13550244271755219,0.23240068554878235,0.19671544432640076,0.13550244271755219,0.5413629412651062,0.39776647090911865,0.1970224827528,0.5413629412651062,0.39776647090911865,0.1970224827528,0.5413629412651062,0.39776647090911865,0.1970224827528,0.5413629412651062,0.39776647090911865,0.1970224827528,0.06538352370262146,0.03987253084778786,0.0333033986389637,0.06538352370262146,0.03987253084778786,0.0333033986389637,0.06538352370262146,0.03987253084778786,0.0333033986389637,0.06538352370262146,0.03987253084778786,0.0333033986389637,0.15263710916042328,0.12919960916042328,0.08899587392807007,0.15263710916042328,0.12919960916042328,0.08899587392807007,0.15263710916042328,0.12919960916042328,0.08899587392807007,0.15263710916042328,0.12919960916042328,0.08899587392807007,0.24177905917167664,0.2046537548303604,0.14097055792808533,0.24177905917167664,0.2046537548303604,0.14097055792808533,0.24177905917167664,0.2046537548303604,0.14097055792808533,0.24177905917167664,0.2046537548303604,0.14097055792808533,0.5413629412651062,0.39776647090911865,0.1970224827528,0.5413629412651062,0.39776647090911865,0.1970224827528,0.5413629412651062,0.39776647090911865,0.1970224827528,0.5413629412651062,0.39776647090911865,0.1970224827528,0.06538352370262146,0.03987253084778786,0.0333033986389637,0.06538352370262146,0.03987253084778786,0.0333033986389637,0.06538352370262146,0.03987253084778786,0.0333033986389637,0.06538352370262146,0.03987253084778786,0.0333033986389637,0.47353148460388184,0.35153260827064514,0.16513219475746155,0.47353148460388184,0.35153260827064514,0.16513219475746155,0.47353148460388184,0.35153260827064514,0.16513219475746155,0.47353148460388184,0.35153260827064514,0.16513219475746155,0.47353148460388184,0.35153260827064514,0.16513219475746155,0.47353148460388184,0.35153260827064514,0.16513219475746155,0.47353148460388184,0.35153260827064514,0.16513219475746155,0.47353148460388184,0.35153260827064514,0.16513219475746155,0.47353148460388184,0.35153260827064514,0.16513219475746155,0.47353148460388184,0.35153260827064514,0.16513219475746155,0.47353148460388184,0.35153260827064514,0.16513219475746155,0.47353148460388184,0.35153260827064514,0.16513219475746155,0.47353148460388184,0.35153260827064514,0.16513219475746155,0.47353148460388184,0.35153260827064514,0.16513219475746155,0.47353148460388184,0.35153260827064514,0.16513219475746155,0.47353148460388184,0.35153260827064514,0.16513219475746155,0.47353148460388184,0.35153260827064514,0.16513219475746155,0.47353148460388184,0.35153260827064514,0.16513219475746155,0.47353148460388184,0.35153260827064514,0.16513219475746155,0.47353148460388184,0.35153260827064514,0.16513219475746155,0.47353148460388184,0.35153260827064514,0.16513219475746155,0.47353148460388184,0.35153260827064514,0.16513219475746155,0.47353148460388184,0.35153260827064514,0.16513219475746155,0.47353148460388184,0.35153260827064514,0.16513219475746155,0.9130986332893372,0.5149176716804504,0.1119324266910553,0.9130986332893372,0.5149176716804504,0.1119324266910553,0.9130986332893372,0.5149176716804504,0.1119324266910553,0.9130986332893372,0.5149176716804504,0.1119324266910553,0.9130986332893372,0.5149176716804504,0.1119324266910553,0.9130986332893372,0.5149176716804504,0.1119324266910553,0.9130986332893372,0.5149176716804504,0.1119324266910553,0.9130986332893372,0.5149176716804504,0.1119324266910553,0.9130986332893372,0.5149176716804504,0.1119324266910553,0.9130986332893372,0.5149176716804504,0.1119324266910553,0.9130986332893372,0.5149176716804504,0.1119324266910553,0.9130986332893372,0.5149176716804504,0.1119324266910553,0.9130986332893372,0.5149176716804504,0.1119324266910553,0.9130986332893372,0.5149176716804504,0.1119324266910553,0.9130986332893372,0.5149176716804504,0.1119324266910553,0.9130986332893372,0.5149176716804504,0.1119324266910553,0.9130986332893372,0.5149176716804504,0.1119324266910553,0.9130986332893372,0.5149176716804504,0.1119324266910553,0.9130986332893372,0.5149176716804504,0.1119324266910553,0.9130986332893372,0.5149176716804504,0.1119324266910553,0.9130986332893372,0.5149176716804504,0.1119324266910553,0.9130986332893372,0.5149176716804504,0.1119324266910553,0.9130986332893372,0.5149176716804504,0.1119324266910553,0.9130986332893372,0.5149176716804504,0.1119324266910553,0.109461709856987,0.08650045841932297,0.061246052384376526,0.109461709856987,0.08650045841932297,0.061246052384376526,0.109461709856987,0.08650045841932297,0.061246052384376526,0.109461709856987,0.08650045841932297,0.061246052384376526,0.109461709856987,0.08650045841932297,0.061246052384376526,0.109461709856987,0.08650045841932297,0.061246052384376526,0.109461709856987,0.08650045841932297,0.061246052384376526,0.109461709856987,0.08650045841932297,0.061246052384376526,0.109461709856987,0.08650045841932297,0.061246052384376526,0.109461709856987,0.08650045841932297,0.061246052384376526,0.109461709856987,0.08650045841932297,0.061246052384376526,0.109461709856987,0.08650045841932297,0.061246052384376526,0.109461709856987,0.08650045841932297,0.061246052384376526,0.109461709856987,0.08650045841932297,0.061246052384376526,0.109461709856987,0.08650045841932297,0.061246052384376526,0.109461709856987,0.08650045841932297,0.061246052384376526,0.109461709856987,0.08650045841932297,0.061246052384376526,0.109461709856987,0.08650045841932297,0.061246052384376526,0.109461709856987,0.08650045841932297,0.061246052384376526,0.109461709856987,0.08650045841932297,0.061246052384376526,0.109461709856987,0.08650045841932297,0.061246052384376526,0.109461709856987,0.08650045841932297,0.061246052384376526,0.109461709856987,0.08650045841932297,0.061246052384376526,0.109461709856987,0.08650045841932297,0.061246052384376526,0.47353148460388184,0.35153260827064514,0.16513219475746155,0.47353148460388184,0.35153260827064514,0.16513219475746155,0.47353148460388184,0.35153260827064514,0.16513219475746155,0.47353148460388184,0.35153260827064514,0.16513219475746155,0.47353148460388184,0.35153260827064514,0.16513219475746155,0.47353148460388184,0.35153260827064514,0.16513219475746155,0.47353148460388184,0.35153260827064514,0.16513219475746155,0.47353148460388184,0.35153260827064514,0.16513219475746155,0.47353148460388184,0.35153260827064514,0.16513219475746155,0.47353148460388184,0.35153260827064514,0.16513219475746155,0.47353148460388184,0.35153260827064514,0.16513219475746155,0.47353148460388184,0.35153260827064514,0.16513219475746155,0.47353148460388184,0.35153260827064514,0.16513219475746155,0.47353148460388184,0.35153260827064514,0.16513219475746155,0.47353148460388184,0.35153260827064514,0.16513219475746155,0.47353148460388184,0.35153260827064514,0.16513219475746155,0.47353148460388184,0.35153260827064514,0.16513219475746155,0.47353148460388184,0.35153260827064514,0.16513219475746155,0.47353148460388184,0.35153260827064514,0.16513219475746155,0.47353148460388184,0.35153260827064514,0.16513219475746155,0.47353148460388184,0.35153260827064514,0.16513219475746155,0.47353148460388184,0.35153260827064514,0.16513219475746155,0.47353148460388184,0.35153260827064514,0.16513219475746155,0.47353148460388184,0.35153260827064514,0.16513219475746155,0.9130986332893372,0.5149176716804504,0.1119324266910553,0.9130986332893372,0.5149176716804504,0.1119324266910553,0.9130986332893372,0.5149176716804504,0.1119324266910553,0.9130986332893372,0.5149176716804504,0.1119324266910553,0.9130986332893372,0.5149176716804504,0.1119324266910553,0.9130986332893372,0.5149176716804504,0.1119324266910553,0.9130986332893372,0.5149176716804504,0.1119324266910553,0.9130986332893372,0.5149176716804504,0.1119324266910553,0.9130986332893372,0.5149176716804504,0.1119324266910553,0.9130986332893372,0.5149176716804504,0.1119324266910553,0.9130986332893372,0.5149176716804504,0.1119324266910553,0.9130986332893372,0.5149176716804504,0.1119324266910553,0.9130986332893372,0.5149176716804504,0.1119324266910553,0.9130986332893372,0.5149176716804504,0.1119324266910553,0.9130986332893372,0.5149176716804504,0.1119324266910553,0.9130986332893372,0.5149176716804504,0.1119324266910553,0.9130986332893372,0.5149176716804504,0.1119324266910553,0.9130986332893372,0.5149176716804504,0.1119324266910553,0.9130986332893372,0.5149176716804504,0.1119324266910553,0.9130986332893372,0.5149176716804504,0.1119324266910553,0.9130986332893372,0.5149176716804504,0.1119324266910553,0.9130986332893372,0.5149176716804504,0.1119324266910553,0.9130986332893372,0.5149176716804504,0.1119324266910553,0.9130986332893372,0.5149176716804504,0.1119324266910553,0.109461709856987,0.08650045841932297,0.061246052384376526,0.109461709856987,0.08650045841932297,0.061246052384376526,0.109461709856987,0.08650045841932297,0.061246052384376526,0.109461709856987,0.08650045841932297,0.061246052384376526,0.109461709856987,0.08650045841932297,0.061246052384376526,0.109461709856987,0.08650045841932297,0.061246052384376526,0.109461709856987,0.08650045841932297,0.061246052384376526,0.109461709856987,0.08650045841932297,0.061246052384376526,0.109461709856987,0.08650045841932297,0.061246052384376526,0.109461709856987,0.08650045841932297,0.061246052384376526,0.109461709856987,0.08650045841932297,0.061246052384376526,0.109461709856987,0.08650045841932297,0.061246052384376526,0.109461709856987,0.08650045841932297,0.061246052384376526,0.109461709856987,0.08650045841932297,0.061246052384376526,0.109461709856987,0.08650045841932297,0.061246052384376526,0.109461709856987,0.08650045841932297,0.061246052384376526,0.109461709856987,0.08650045841932297,0.061246052384376526,0.109461709856987,0.08650045841932297,0.061246052384376526,0.109461709856987,0.08650045841932297,0.061246052384376526,0.109461709856987,0.08650045841932297,0.061246052384376526,0.109461709856987,0.08650045841932297,0.061246052384376526,0.109461709856987,0.08650045841932297,0.061246052384376526,0.109461709856987,0.08650045841932297,0.061246052384376526,0.109461709856987,0.08650045841932297,0.061246052384376526],"I":[0,1,2,1,3,2,4,5,6,5,7,6,8,9,10,9,11,10,12,13,14,13,15,14,16,17,18,17,19,18,20,21,22,21,23,22,24,25,26,25,27,26,28,29,30,29,31,30,32,33,34,33,35,34,36,37,38,37,39,38,40,41,42,41,43,42,44,45,46,45,47,46,48,49,50,49,51,50,52,53,54,53,55,54,56,57,58,57,59,58,60,61,62,61,63,62,64,65,66,65,67,66,68,69,70,69,71,70,72,73,74,73,75,74,76,77,78,77,79,78,80,81,82,81,83,82,84,85,86,85,87,86,88,89,90,89,91,90,92,93,94,93,95,94,96,97,98,97,99,98,100,101,102,101,103,102,104,105,106,105,107,106,108,109,110,109,111,110,112,113,114,113,115,114,116,117,118,117,119,118,120,121,122,121,123,122,124,125,126,125,127,126,128,129,130,129,131,130,132,133,134,133,135,134,136,137,138,137,139,138,140,141,142,141,143,142,144,145,146,145,147,146,148,149,150,149,151,150,152,153,154,153,155,154,156,157,158,157,159,158,160,161,162,161,163,162,164,165,166,165,167,166,168,169,170,169,171,170,172,173,174,173,175,174,176,177,178,177,179,178,180,181,182,181,183,182,184,185,186,185,187,186,188,189,190,189,191,190,192,193,194,193,195,194,196,197,198,197,199,198,200,201,202,201,203,202,204,205,206,205,207,206,208,209,210,209,211,210,212,213,214,213,215,214,216,217,218,217,219,218,220,221,222,221,223,222,224,225,226,225,227,226,228,229,230,229,231,230,232,233,234,233,235,234,236,237,238,237,239,238,240,241,242,241,243,242,244,245,246,245,247,246,248,249,250,249,251,250,252,253,254,253,255,254,256,257,258,257,259,258,260,261,262,261,263,262,264,265,266,265,267,266,268,269,270,269,271,270,272,273,274,273,275,274,276,277,278,277,279,278,280,281,282,281,283,282,284,285,286,285,287,286,288,289,290,289,291,290,292,293,294,293,295,294,296,297,298,297,299,298,300,301,302,301,303,302,304,305,306,305,307,306,308,309,310,309,311,310,312,313,314,313,315,314,316,317,318,317,319,318,320,321,322,321,323,322,324,325,326,325,327,326,328,329,330,329,331,330,332,333,334,333,335,334,336,337,338,337,339,338,340,341,342,341,343,342,344,345,346,345,347,346,348,349,350,349,351,350,352,353,354,353,355,354,356,357,358,357,359,358,360,361,362,361,363,362,364,365,366,365,367,366,368,369,370,369,371,370,372,373,374,373,375,374,376,377,378,377,379,378,380,381,382,381,383,382,384,385,386,385,387,386,388,389,390,389,391,390,392,393,394,393,395,394,396,397,398,397,399,398]};
 arch.p=saved.P;arch.c=saved.C;arch.i=saved.I;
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

 const rgb=(c,d)=>C(c).multiplyScalar(d);
 const G=139.65,rise=.175,run=.34,N=22,L0=4.0,flight=N*run+2.1,depth=N*6*rise,B=G-depth,S=136.62;
 const profile=d=>G-rise*steps(0,5,5,k=>cl((d-L0-k*flight)/(run*N))*N).reduce((a,b)=>a+b,0);
 const landing=i=>L0+i*flight;
 const lifted=(d,x=0)=>B+2.82*ease(115,131,d);
 const floorC=(a,d)=>d<0?0x988670:d<61?mix(0x766554,0x21545b,ease(0,55,d)):
   d<=102?mix(0x174552,0x3c8887,.12+.46*cos((d-61.8)*.613)+.46*sin(a*.421-d*.225)):
   d<119?mix(0x163640,0x89ac82,ease(108,119,d)):
   mix(0x44503f,0xc9bd78,.25+.57*ease(119,139,d)+.16*sin(a*1.89+d*1.94));
 function post(b,c,x,y,z,r,h,r2=r,n=12){beam(b,c,[x,y,z],[x,y+h,z],r,r2,n)}
 function border(b,c,x,y,z,r,t,n=16){tube(b,c,steps(0,TAU,n,a=>[x+cos(a)*r,y,z+sin(a)*r]),t,5)}
 const arcP=(w,lo,h,d,x=0,n=20)=>steps(0,PI,n,a=>[x+w*cos(a),lo+h*sin(a),-d]);
 function band(b,c,d,y,w,leg,h,t,length,shade=.64){
   const p=arcP(w,y+leg,h,d-length/2),q=arcP(w,y+leg,h,d+length/2),s=arcP(w+t,y+leg,h+t,d-length/2),e=arcP(w+t,y+leg,h+t,d+length/2);
   for(let i=0;i<20;i++){
     const k=rgb(c,.81+.19*(i%2));
     const A=(x,y,C0)=>ring(b,C0,x[i],x[i+1],y[i+1],y[i]);
     A(p,q,rgb(c,shade));A(p,s,k);A(q,e,k);A(s,e,k)
   }
   for(let j of [-1,1]){
      box(b,c,j*(w+t/2),y+leg/2-.16,-d,t,leg+.32,length);
      box(b,rgb(c,1.16),j*(w+t/2),y+leg-.17,-d,t+.285,.362,length+.22);
      box(b,rgb(c,.89),j*(w+t/2),y+.26,-d,t+.351,.71,length+.28)
   }
 }
 function vault(a,b,w,leg,h,c,y=profile){
   const span=Math.ceil((b-a)*1.5);
   surface(shell,27,span,(u,t)=>{
      const d=L(a,b,t),theta=PI*u,x=w*cos(theta);
      return [[x,y(d)+leg+h*sin(theta),-d],rgb(c,(.47+.41*abs(cos(theta))+.11*u)*(.89+.068*cos(d*2.65)))];
   });
   for(let j of [-1,1])surface(shell,5,span,(u,t)=>{
      const d=L(a,b,t);
      return [[j*w,y(d)+L(-.71,leg+.02,u),-d],rgb(c,.6+.45*u+.07*cos(d*3.44))];
   })
 }
 // Flat-ground bands under the first V47 arch. Back of this fragment is deliberately closed.
 surface(stair,13,19,(u,t)=>{const x=L(-7.16,7.16,u),z=L(-4,12,t);
    return [[x,G,z],mix(0x716152,0xa98e63,ease(-.15,10,z)*(.7+.21*cos(x*2.4)))]
 });
 
 // Former proof-only backstop: retain sides, lintel and original far stop.
 for(let s of [-1,1])box(seam,0x52493e,s*4.9,G+5.7,12.03,6.6,12.2,.36);
 box(seam,0x52493e,0,G+7.38,12.03,3.2,8.84,.36);
 for(let s of [-1,1]){
    box(shell,0x776555,s*7.13,G+5.91,5.48,.41,12.78,13.61);
    box(shell,0x8b765e,s*6.62,G+.47,5.48,.71,1.18,13.61);
    for(let i=0;i<3;i++){
       let x=s*(.79+i*1.69);
       box(daylight,0xffe5aa,x,G+(i?4.6:5.15),11.824,1.066,i?4.98:3.88,.073);
       for(let v of [-1.35,0,1.35])box(seam,0x605244,x,G+4.6+v,11.75,1.1,.137,.26)
    }
 }
 box(shell,0x9b8566,0,G+12.22,5.5,14.76,1.33,13.44);
 for(let j of [-1,1])ring(shell,0x686052,[7.16*j,G+12,0],[4.16*j,G+11.3,-3],[4.16*j,G-.43,-3],[7.16*j,G-.43,0]);
 box(shell,0x77644e,0,G+10.04,-1.72,12,3.21,3.618);
 box(shell,0x57534c,0,G+9.01,-3,9.16,2.76,.24);
 for(let i=0;i<32;i++){
    const p=(k,top)=>[4.174*cos(k*PI/32),G+(top?10.6:4.894+3.53*sin(k*PI/32)),-2.982];
    ring(shell,0x635445,p(i,false),p(i+1,false),p(i+1,true),p(i,true))
 }
 vault(2.93,61.389,4.18,4.9,3.55,0x49545a);
 box(stair,0x665c4c,0,G-.195,-3.47,9,.39,1.061);
 for(let k=0;k<6;k++){
   const d=landing(k),y=G-k*N*rise;
   for(let i=0;i<N;i++){
      const a=d+(i+.5)*run,z=-a,h=y-(i+1)*rise;
      box(stair,rgb(floorC(0,a),.9+.1*(i%3)),0,h-.242,z,8.59,.484,run+.0008);
      box(inlay,rgb(floorC(0,a),1.35),0,h-.034,z+run/2+.003,7.28,.059,.012);
      for(let j of [-1,1]){
         const start=[3.452*j,y-i*rise+.81,-d-i*run],end=[start[0],h+.81,-d-(i+1)*run];
         beam(fence,0x967852,start,end,.059,.059,7);
         if(i%4===0)post(fence,0x6b6555,start[0],h-.13,z,.041,1.03)
      }
   }
   const vl=y-N*rise,z=-d-N*run-1.05;
   box(stair,rgb(floorC(0,d),1.23),0,vl-.25,z,8.59,.5,2.106);
   for(let j of [-1,1]){
     box(fence,0x8c795a,j*3.452,vl+.81,z,.11,.11,2.102);
     const c=mix(0xffc281,0x64e4d4,k*.2),x=j*3.51;
     box(inlay,c,x,vl+2.67,z,.15,.64,.34);
     for(let h of [2.26,3.08])box(ribs,0x987c51,x,vl+h,z,.294,.16,.53);
     box(inlay,rgb(c,.46),j*3.529,vl+.11,z,.07,.15,.71)
   }
   band(ribs,mix(0x85715d,0x316069,k*.2),-z,vl,3.597,4.75,3.32,.555,.835)
 }
 band(ribs,0x947b5e,3.52,G,3.744,4.93,3.34,.664,.686);


 // Keep dry under a glazed shelter. Ribs, jambs and sill are opaque structure;
 // the pressure windows intentionally have no double-sided tint polygons.
 const startD=landing(6),endD=101.8,exitD=119.74,pathEnd=147.84;
 const ramp=(d)=>d<=endD?4.2:d<=exitD?3.88:3.88+2.278*ease(exitD,127,d)-1.002*ease(133,140,d);
 const floorLine=(x,d)=>[x,lifted(d),-d];
 const floorTint=(x,d)=>{
    const k=.736+.147*sin(2.23*x-d*.466)+.089*cos(x*.83+d*1.61);
    const shade=d<101?.9-.23*pow(max(0,cos((d-61.22)*.785)),12):.96;
    return rgb(floorC(x,d),shade*k)
 };
 let p0=startD;
 for(let j=0;j<117;j++){
    const p=L(startD,pathEnd+2.1,(j+1)/117),A=ramp(p0),H=ramp(p),v=((p+p0)/2);
    for(let i=0;i<8;i++){
       const u=(i-4)/4,r=(i-3)/4;
       let C0=floorTint((i-3.5)*A/4,v);
       if(i===0||i===7)C0.lerp(C(v<=102?0x3e6f74:0x91855c),.33);
       ring(bridge,C0,floorLine(A*u,p0),floorLine(A*r,p0),floorLine(H*r,p),floorLine(H*u,p));
       if(j%4===1)ring(inlay,rgb(C0,1.46),floorLine(A*u,p0).map((a,k)=>k===1?a+.009:a),
           [A*r,lifted(p0)+.009,-p0],[A*r,lifted(p0+.043)+.009,-p0-.043],[A*u,lifted(p0+.043)+.009,-p0-.043])
    }
    for(let s of [-1,1]){
       const edge=(x,d,h)=>[s*(x-.48),lifted(d)+h,-d];
       const U=h=>edge(A,p0,h),V=h=>edge(H,p,h);
       ring(fence,v<endD?0x264955:0x686452,U(-.15),U(.643),V(.643),V(-.15));
       ring(fence,v<endD?0x416369:0x877a55,edge(A+.291,p0,.643),U(.643),V(.643),edge(H+.291,p,.643));
       beam(fence,v<endD?0x827660:0x685d42,U(.966),V(.966),.064,.064,7);
       if(j%3===0)beam(fence,0x77694f,U(.562),U(.98),.056);
       const u=s*(A-.86),w=s*(H-.86),cc=v<endD?0x71a99c:v<exitD?0xb4ac75:0xb49b62;
       ring(inlay,cc,[u,lifted(p0)+.014,-p0],[u+.063,lifted(p0)+.014,-p0],
         [w+.063,lifted(p)+.014,-p],[w,lifted(p)+.014,-p]);
       ring(ribs,0x1b3846,[s*A,lifted(p0),-p0],[s*A,lifted(p0)-2.5,-p0],[s*H,lifted(p)-2.5,-p],[s*H,lifted(p),-p])
    }
    p0=p
 }
 // Angle braces hold a high, uninterrupted glazed roof between pierced arches.
 for(let k=0;k<=5;k++){
   const d=L(startD,endD,k/5);
   band(ribs,k===0||k===5?0x56665f:0x2a4a50,d,B,3.759,5.243,3.482,.543,k===5?1.1:.685);
   tube(ribs,0x9b885f,arcP(3.732,B+5.243,3.482,d-.341),.052);
   for(let j of [-1,1]){
     const x=j*3.942;
     box(ribs,0x9b885f,x,B+1.14,-d,.684,.126,.88);
     for(let z of [-1,1])beam(ribs,0x234955,[x,B+3.98,-d],[x,B+4.96,-d+1.49*z],.069,.091);
     box(beams,0x82edd7,x-j*.304,B+1.72,-d,.081,.438,.119);
     if(k){
        const D=L(startD,endD,(k-.5)/5);
        beam(ribs,0x436460,[x,B+.48,-D],[x,B+5.01,-D],.044);
        tube(ribs,0x39565b,arcP(3.945,B+5.027,3.715,D),.041,6)
     }
   }
 }
 for(let s of [-1,1])for(let h of [4.974,5.14,7.62]){
    const x=h>7?2.71:3.96;
    beam(ribs,h>7?0x384551:0x695b47,[s*x,B+h,-startD],[s*x,B+h,-endD],h>7?.049:.078)
 }
 vault(endD,exitD,3.862,3.83,3.27,0x26383d,lifted);
 for(let i=0;i<4;i++){
    const d=L(102.56,119.41,i/3),y=lifted(d);
    band(ribs,mix(0x293e44,0x767455,i/3),d,y,3.382,3.864,2.876,.628,.71);
    for(let s of [-1,1])box(inlay,mix(0x92ebdc,0xffdd83,i/3),s*3.301,y+1.42,-d,.08,.417,.14)
 }
 // Broad streaks of reflected light, not another pool or a bottomless stair.
 for(let i=0;i<94;i++){
    const s=R(-3.08,3.08),d=R(103,119.5),w=R(.039,.449)*(1-abs(s)*.185),h=R(.056,.431);
    const pt=(x,d)=>[x,lifted(d)+.022,-d];
    ring(inlay,mix(0x345554,0x989967,ease(106,119,d)*R(.24,.8)),pt(s,d),pt(s+w,d+.093),pt(s+w+.02,d+h),pt(s-.08,d+h))
 }


 // Submerged district: everything outside the sheltered gallery is in water.
 // No water plane intersects the walkable volume below the vault.
 const seaY=(x,z)=>S+.088*sin(.568*x+.826*z)+.044*sin(1.453*x-.458*z);
 const glimmer=(x,z)=>{
    const c0=x+.52*sin(.546*z)+.93*cos(.206*x-.41*z);
    const n=sin(.745*c0+1.161*z)+.524*sin(.836*c0-.629*z)+.73*cos(.928*x+z*.317);
    return .23+.58*pow(max(0,1-abs(n)*1.36),2)+.146*sin(.77*c0-.66*z)
 };
 surface(surfaceSea,185,129,(u,v)=>{
    const x=L(-69,69,u),z=L(-108,-52,v),n=glimmer(x,z),fade=cl(1-hypot(x-6,z+79)/70);
    const tint=mix(0x1e687c,0x6ac6c5,.128+.83*fade);
    return [[x,seaY(x,z),z],tint.lerp(C(0xf5ffd1),max(0,n-.07)*.81).lerp(C(0x448c97),max(ease(26,60,abs(x)),ease(15.2,22.2,abs(z+81.6)))*.981)]
 });
 // Narrow caustic seams follow the underside of the same quiet water.
 for(let i=0;i<173;i++){
    const X=R(-33,36),Z=R(-103,-60),D=R(1.1,6.816),W=R(.072,.251);
    let last;
    for(let j=0;j<=9;j++){
      const t=j/9,x=X+t*D,z=Z+t*.817*D+.56*sin(t*5+X)+.22*cos(Z*.51+7*t);
      const y=seaY(x,z)-.112,w=sin(t*PI)*W;
      const p=[[x,y,z],[x,y-.021,z+w]];
      if(last)quad(surfaceSea,mix(0xc9f7d6,0x8dd2c6,.47*cos(X*7)+.5),last,p);last=p
    }
 }
 for(let sign of [-1,1])surface(deep,96,28,(u,v)=>{
    const x=63*sign,y=L(33,S+1.24,v),z=L(-116,-45,u);
    return [[x,y,z],mix(0x0b283b,0x4b9fa7,ease(62,144,y))]
 });
 box(deep,0x092334,0,34,-80,118,2,102);
 const submerged=(x,y,z,c)=>mix(c,0x4d9daa,.043+.7*ease(9,58,abs(x))+.11*ease(101,137,y));
 function turret(x,z,r,y,h,kind){
    const C0=submerged(x,y,z,0x21445a),edge=submerged(x,y+h,z,0x387684),light=submerged(x,y+h,z,0x73beb2);
    const o=y+h;
    post(towers,rgb(C0,.74),x,34,z,r*1.42,y-34,r*1.15,14);
    post(towers,C0,x,y,z,r*1.15,h,r*.92,16);
    for(let j=0;j<3;j++)post(towers,edge,x,o-2-j*(h*.227),z,r*(1.043+.043*j),.339,r*(1.106+.045*j),16);
    // Alternating shadow slots and pierced lantern columns, not painted facades.
    post(towers,rgb(C0,.7),x,o-.153,z,r*.717,2.723,r*.734,16);
    for(let i=0;i<13;i++){
       const t=i*TAU/13,X=x+r*.866*sin(t),Z=z+r*.866*cos(t);
       post(towers,rgb(edge,.873+.27*cos(t)),X,o-.11,Z,.124*r,2.83,.086*r,7);
       for(let d=1;d<=2;d++){
          const R0=r*(.962+.056*d),y1=o-h*.227*d+.3;
          const q=(a,t)=>[x+R0*sin(a),y1+t,z+R0*cos(a)];
          ring(towers,rgb(C0,.48),q(t-.084,.15),q(t+.084,.15),q(t+.088,1.41),q(t-.091,1.39));
          ring(towers,rgb(C0,.47),q(t-.091,1.39),q(t+.088,1.41),q(t,1.73))
       }
    }
    post(towers,edge,x,o+2.59,z,r*1.082,.53,r*1.036,18);
    if(kind===0){
       // Weathered cupola, cut at the cornice.
       surface(towers,19,7,(u,v)=>{
         let t=u*TAU,w=r*.98*cos(v*PI*.5);
         return [[x+w*sin(t),o+3.084+r*.879*sin(v*PI*.5),z+w*cos(t)],mix(edge,light,.12+.7*v)]
       });
       post(towers,light,x,o+3.03+r*.806,z,.133*r,.872,.105*r,8)
    }else if(kind===1){
       post(towers,C0,x,o+3.1,z,r*.724,1.123,r*.699,8);
       post(towers,edge,x,o+4.1,z,r*.886,r*1.25,.092*r,9)
    }else{
       for(let i=0;i<13;i++)if(i%4!==2)post(towers,edge,x+r*.87*sin(i*TAU/13),o+3.01,z+r*.87*cos(i*TAU/13),r*.142,R(.26,1.24),.102*r,6)
    }
 }
 for(let s of [-1,1]){
    for(let i=0;i<9;i++){
       const x=s*R(32,52),z=-43-i*8.29+R(-2.9,.3),r=R(2.11,4.69),top=R(104,124.7);
       turret(x,z,r,58,top-58,i%3)
    }
    for(let i=0;i<5;i++){
       const x=s*R(19,29),z=-55-i*13.17+(s>0?-2.6:2.2),r=R(2.08,3.2);
       turret(x,z,r,71,R(107,122)-71,(i+1)%3)
    }
 }
 for(const [x,z,r,t,k] of [[12,-66,2.15,114,2],[14.3,-83.5,3.6,126,0],[9.72,-97,2.72,120,1],[-12.78,-71.18,2.44,124,1],[-14.66,-92.29,3.61,122.5,0],[11,-55,1.99,117,0],[-12.1,-112,2.6,120,2]])turret(x,z,r,64,t-64,k);
 // Layered high aqueducts cross the town below the visitor's sightline.
 function aqueduct(X,d,n,y,r,delta){
   const c=submerged(X,y,-d,0x295263),lip=submerged(X,y,-d,0x467885),pitch=2*r+1.4;
   for(let k=0;k<n;k++){
     const z=-d-pitch*k;
     if(k===3&&abs(X)>13)continue;
     post(towers,c,X,34,z+r+.7,1.421,y-34.01,1,8);
     box(towers,lip,X,y+.368,z,2.74,.72,pitch+.027);
     for(let j=0;j<16;j++){
       const p=(i,s)=>[X+s,y-r+r*sin(i*PI/16),z+r*cos(i*PI/16)];
       const q=(i,s)=>[X+s,y+.05,z+r*cos(i*PI/16)];
       for(let s of [-1,1])ring(towers,c,p(j,s),p(j+1,s),q(j+1,s),q(j,s));
       ring(towers,rgb(c,.558),p(j,1),p(j+1,1),p(j+1,-1),p(j,-1));
     }
     for(let i=0;i<4;i++){
       const z0=z-r+i*r*.58;post(towers,lip,X,y+.634,z0,.143,R(.714,2.16),.216,6)
     }
   }
 }
 aqueduct(9.44,48,8,110.27,3.56);aqueduct(26.65,45,8,117.2,4.29);aqueduct(-10.48,51,7,109.9,4.13);aqueduct(-21.8,49,7,117.28,5.12);
 // High narrow fronds, suspended dots of air and scattering at different depths.
 for(let i=0;i<61;i++){
    const x=(i%2?-1:1)*R(6.7,22),z=R(-110,-51),h=R(5,21);
    const path=steps(0,1,9,u=>[x+.78*sin(6.3*u+z),94+h*u,z-.8*cos(x+u*5.6)]);
    tube(towers,0x1a6866,path,.079);
    for(let j=3;j<9;j++){
       const [a,b,c]=path[j],d=j%2?1:-1;
       ring(towers,0x297277,[a,b,c],[a,b+.98,c+d*.67],[a+.05,b+2.53,c+d*.826],[a,b+.08,c+.086])
    }
 }
 for(let i=0;i<703;i++){
  if(i%120===0)yield;
    const x=(i%2?-1:1)*R(5.28,25),z=R(-107,-52),y=R(104,136.11),r=R(.019,.099);
    ring(beams,mix(0x58a8a7,0xc9f3dd,R(.06,.97)),[x-r,y,z],[x,y+r,z],[x+r,y,z],[x,y-r,z])
 }


 // Thick retaining piers and stone spandrels close every wet side of the two vault mouths.
 yield;
 for(const [d,w,h,ht] of [[60.69,4.18,4.9,3.55],[102.96,3.862,3.83,3.27]]){
   const col=0x214956;
   
   for(let s of [-1,1]){
      box(shell,col,s*(w+.717),99,-d,1.438,77,1.16);
      surface(deep,35,36,(u,t)=>{
         const x=L(w+1.432,w+62,u),y=L(61,138,t),c=mix(0x10313e,0x45919d,ease(92,137,y)*(.66+.211*ease(7,32,x)));
         return [[s*x,y,-d],c]
      });
      for(let n=0;n<9;n++){
        const x=s*(w+2.2+6.12*n),z=-d+(d>80?.77:-.77);
        const h=(n%3)*2+12+(n%2)*2.2;
        post(towers,0x234655,x,87,z,1.42,h+21,1.15,12);
        post(towers,0x3e737a,x,108+h,z,1.35,.74,1.16,12);
        if(n%2===0)post(towers,0x355b64,x,108+h+.6,z,1.29,3,.267,8)
      }
   }
   for(let i=0;i<48;i++){
      const P=(j,g)=>[w*cos(PI*j/48),g?138:B+h+ht*sin(PI*j/48),-d];
      ring(shell,col,P(i,0),P(i+1,0),P(i+1,1),P(i,1))
   }
   box(shell,0x224352,0,B-17.14,-d,11,34.1,1.16)
 }
 // A separate root cistern. The cool corridor opens onto daylight between buttresses.
 const farY=lifted(147);
 const rootY=B+2.82;
 const plant=(x,z,r,h,i)=>{
   const c=mix(0x234235,0x55653b,i*.11);
   for(let j=0;j<5;j++){
      const X=x+R(-.86,.76)*r,Y=h+R(-.45,.61)*r,Z=z+R(-.77,.64)*r,t=R(.43,.89)*r;
      blob(canopy,c,X,Y,Z,t,.731*t,t,.168,9,5,mix(0xa1b952,0xdcd45d,R(.01,.28)))
   }
 };
 function root(seq,radii,c,alight=false){
    const spline=new T.CatmullRomCurve3(seq.map(p=>V(...p)),false,'centripetal');
    const m=seq.length*5,n=10,fr=spline.computeFrenetFrames(m,false);
    surface(tree,n,m,(u,v,i,j)=>{
      const t=v*(seq.length-1),k=min(floor(t),seq.length-2),r=L(radii[k],radii[k+1],t-k)*(1+.091*sin(u*TAU*3+v*4.32)+.038*cos(u*TAU*5));
      let a=u*TAU+v*.883,p=spline.getPointAt(v).addScaledVector(fr.normals[j],r*cos(a)).addScaledVector(fr.binormals[j],r*sin(a));
      const edge=cl((p.x+1.6)*.46),C0=rgb(c,.59+.26*cos(3*a+v*6.1)+.32*sin(a-v*.64));
      C0.lerp(C(0xc3a162),(alight?.46:.27)*pow(max(0,sin(a+.18)),6));
      return [p.toArray(),C0]
    });
 }
 // Stone well, backlit gap, distant gallery. No luminous window painted on the approach wall.
 const R0=35,zc=-141;
 yield;
 surface(daylight,87,28,(u,v)=>{
    const a=L(2.02,TAU+1.121,u),x=R0*cos(a),z=zc+31*sin(a),y=L(70,173,v);
    const f=ease(99,139,y),n=ease(-142,-165,z);
    return [[x,y,z],mix(mix(0x101f23,0x90ac85,f),0xfff4bc,n*ease(110,122,y))]
 });
 // Only the root alcove sees the light terminus. Outer membrane terminates behind solid portal.
 for(let s of [-1,1])box(chamber,0x373b30,s*18.85,121,-118.675,29.96,57,1.61);
 box(chamber,0x333a33,0,138.91,-118.65,8.34,29.34,1.69);
 post(daylight,0xfff2ba,0,169,-142,42,2,42,48);
 post(chamber,0x102527,0,67,-141,35,2,35,59);
 for(let i=0;i<26;i++){
    const a=TAU*(i+.5)/26,x=22*sin(a),z=zc+22*cos(a);
    if(z>-120&&abs(x)<4.75)continue;
    const y=98.8+R(.33,4.61),h=R(22.6,41.6),c=mix(0x40443b,0x81906a,cl((x+20)/44));
    post(chamber,c,x,69,z,2.38,y-69,1.85,12);post(chamber,c,x,y,z,1.79,h,1.53,11);
    for(let k of [0,1.36,9.21,h-.27])post(chamber,rgb(c,1.18),x,y+k,z,1.98,.79,2.06,11);
    if(i%4!==1)plant(x,z,3.41+rand(),y+h,i%7)
 }
 for(let [r,y] of [[16.5,91],[21.3,101.3],[19.1,110.6]]){
    for(let i=0;i<42;i++){
       const a=i*TAU/42,b=(i+1.02)*TAU/42;
       const pt=(t,R=r,h=y)=>[R*sin(t),h,zc+R*cos(t)];
       for(let q of [0,-1])ring(chamber,q?0x32423a:0x606b4e,pt(a,r,y+q),pt(b,r,y+q),pt(b,r+2,y+q),pt(a,r+2,y+q));
       ring(chamber,0x505843,pt(a),pt(b),pt(b,r,y-1.031),pt(a,r,y-1.031));
       if(i%2===0)post(chamber,0x303d35,...pt(a,r+1,y-10),.767,9.85,.53)
    }
 }
 // Broken fluted supports, rough bases and terrace growth in the foreground.
 for(let s of [-1,1])for(let d of [123.2,131.7,140.21,148.72]){
    const x=s*(ramp(d)+1.39),y=lifted(d),h=d<128?11.34:R(3.2,10.88);
    post(chamber,0x515443,x,94,-d,2.173,y-94,1.638,12);
    post(chamber,0x69694c,x,y-.29,-d,1.743,.558,1.82,9);
    post(chamber,0x67664a,x,y,-d,1.322,h,.94,11);
    post(chamber,0x96905b,x,y+.322,-d,1.311,.412,1.51,9);
    plant(x,-d,1.342,y+.528,d%7);
    if(d>128)plant(x,-d,1.874,y+h,d%5)
 }
 // Uprights outside walking clearance. Splayed roots frame the warm opening.
 yield;
 root([[-15,155,-139],[-6,145,-130],[-9,133.3,-128],[-11,123,-131],[-15,116,-138],[-8,96,-144],[-3,83,-149]],[6.3,4.5,3,3.59,2.27,1.64,.34],0x49412b,true);
 root([[11.7,154,-151],[9.6,143.6,-148],[7.67,133.1,-143],[11,124,-146],[10,111,-155],[6,91,-159]],[6.7,5.83,3.13,3.81,2.74,1.1],0x483621,true);
 root([[-16,151,-130],[-9,137,-136],[-2.55,132.45,-132],[4.21,131,-132],[10.4,123,-130],[13.97,96,-131]],[4.35,3.1,2.36,1.884,1.52,.39],0x61502d);
 root([[-7.81,159,-142],[3.54,139.95,-147],[6.3,130.55,-153],[-1.49,119,-155],[-3.35,113.8,-160],[2,88,-168]],[5.04,3.34,1.86,1.14,.841,.122],0x402d1f,true);
 root([[-7.8,151,-156],[-7.7,143.5,-151],[-8.17,132,-152],[-6.62,117,-157],[-8.412,90,-158]],[5.74,4.71,3.741,2.17,.61],0x453825,true);
 for(let i=0;i<18;i++){
    const s=i%2?1:-1,x=s*R(10,16),z=R(-158,-126);
    root([[x,145,z],[x+s*.51,136,z+1.75],[x-s*1.31,124,z-.66],[x,97,z+1.37]],[R(.69,1.26),.61,.354,.073],0x625338)
 }
 for(let i=0;i<44;i++){
   let x=R(-19,18),z=R(-163,-123),y=R(135.5,149);
   if(abs(x)<5&&z< -139)continue;plant(x,z,R(3.2,6.5),y,i%8)
 }
 for(let i=0;i<64;i++){
    const x=R(-8.63,8.26),z=R(-154,-123),y=R(138.86,147.34),h=R(3.11,12.73);
    const p=steps(0,1,6,t=>[x+.306*sin(t*7+x),y-h*t,z+.245*cos(t*4.2+z)]);
    tube(canopy,0x536239,p,R(.037,.118));
    if(i%2)for(let j of [3,4,5])blob(canopy,0x496332,...p[j],.356,.22,.359,.27,5,3,0x9eac45)
 }
 const last=pathEnd+1.99;
 yield;
 box(seam,0x6d7357,0,rootY+.115,-last,10.04,.335,.32);
 for(let x=-4.4;x<4.5;x+=1.1)post(fence,0x827855,x,rootY+.115,-last,.051,.89);
 beam(fence,0x9a8962,[-4.86,rootY+.596,-last],[4.86,rootY+.596,-last],.042);
 beam(fence,0xb7a26c,[-4.86,rootY+.99,-last],[4.86,rootY+.99,-last],.072);
 // A luminous slit in the stone ceiling leaves elongated patches across the path.
 for(let j=0;j<32;j++){
    let x=R(-3.84,3.948),d=R(120.4,149.42),a=R(.116,.641),b=R(.184,.698);
    const p=(u,v)=>[x+u,lifted(d+v)+.023,-d-v];
    ring(inlay,mix(0x98a35c,0xe8cc7e,R(.06,.63)),p(-a,-b),p(a*.49,-b*.56),p(a,b),p(-a*.49,b*.55))
 }
 for(let i=0;i<238;i++){
    let x=R(-7.96,7.38),y=R(120.67,134.3),z=R(-160,-124),r=R(.011,.042);
    ring(daylight,0xffe9a5,[x-r,y,z],[x,y+.88*r,z],[x+r,y,z],[x,y-r,z])
 }

 for(const b of layers){
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('color',new T.Float32BufferAttribute(b.c,3));g.setIndex(b.i);
    g.computeVertexNormals();g.computeBoundingSphere();
    const opt={side:T.DoubleSide,vertexColors:true},mat=b.extra.basic?new T.MeshBasicMaterial(opt):new T.MeshStandardMaterial({...opt,roughness:.89});
    const mesh=new T.Mesh(g,mat);mesh.name=b.name;mesh.userData={...b.extra};group.add(mesh);b.mesh=mesh;
 }

 group.updateMatrixWorld(true);

 // Materials only. Existing object transforms, faces, fog, lamps & draw ranges are untouched.
 // A common linear reflectance atlas for the software depth renderer and WebGL2.
 // The per-vertex lookup lives on each cloned material, not on the original geometry.
 {
   const cap=(x,a=0,b=1)=>max(a,min(b,x)),lrp=L; const tile=256,rows=8,atlas=new Uint8Array(tile*tile*4*rows);
   const put=(j,t,r,g=r,b=r)=>{
     let i=(j+tile*tile*t)*4;
     atlas[i]=Math.round(cap(r*200,0,255));atlas[i+1]=Math.round(cap(g*200,0,255));atlas[i+2]=Math.round(cap(b*200,0,255));atlas[i+3]=255;
   };
   const hash=(i,k)=>{
      let x=Math.imul(i,1597334677)^Math.imul(k,3812015801);
      x=Math.imul(x^x>>>16,0x45d9f3b); x=Math.imul(x^x>>>16,0x45d9f3b);
      return ((x^x>>>16)>>>0)/4294967296;
   };
   const fade=x=>x*x*(3-2*x);
   // Continuous periodically tiled value noise. No change to the corridor's original random sequence.
   function field(u,v,n,m=n){
     let x=((u%1)+1)%1*n,y=((v%1)+1)%1*m,i=Math.floor(x),j=Math.floor(y),a=fade(x-i),b=fade(y-j);
     const X=(i+1)%n,Y=(j+1)%m;
     return lrp(lrp(hash(i,j),hash(X,j),a),lrp(hash(i,Y),hash(X,Y),a),b);
   }
   for(let y=0;y<tile;y++)for(let x=0;x<tile;x++){
      const u=(x+.5)/tile,v=(y+.5)/tile,i=x+tile*y;
      put(i,0,1);
      const grain=hash(x,y)-.5,flour=field(u,v,96)-.5,fine=field(u,v,37)-.5,
        coarse=field(u,v,9)-.5,broad=field(u,v,4)-.5;
      // A wavy underside, not an extra sheet, mirror scene or animated displacement.
      const xx=u+.029*sin(TAU*(v*3+u))+.013*coarse, yy=v+.024*cos(TAU*(2*u-v))+.024*broad;
      const knot=sin(TAU*(3*xx-4*yy))+.527*sin(TAU*(5*xx+3*yy))+.441*cos(TAU*(7*xx-2*yy));
      const glint=pow(cl(1-abs(knot)*3.86),2);
      const trail=pow(cl(1-abs(knot-.106)*2.53),1.5);
      const wave=field(xx,yy,15,7)-.5,wash=field(xx+.013*fine,yy,51,19)-.5;
      const shear=sin(TAU*(5*xx-3*yy));
      const wet=.966+.23*wave+.068*wash+.237*broad+.08*shear;
      const torn=cl(.54+1.13*coarse+.85*(field(u,v,5,8)-.5));
      put(i,1,wet+(.41*glint+.21*trail)*torn,wet+(.228*glint+.14*trail)*torn,wet+(.124*glint+.085*trail)*torn);
      // Long submerged stone, cool mineral bloom and darker pores under the old parapet.
      const cloud=field(u+.017*coarse,v+.026*broad,13,4)-.5, stain=field(u+.009*fine,v,77,7)-.5;
      const crust=cl((.3*fine+.34*cloud+.24*coarse+.27*broad-.138)*4.15);
      const stack=1.02+.24*coarse+.138*fine+.097*grain+.127*stain+.145*cloud-.235*crust;
      put(i,2,stack-.141*crust,stack,stack-.089*crust);
      // Cut stone: slightly damp at the centre of the glass lane and dry beyond the arch.
      const silt=.043*grain+.081*flour+.125*fine+.127*coarse+.144*broad;
      const gloss=field(u+.011*coarse,v,7,63)-.5;
      const reflected=cl((.52*gloss+.241*broad+.21*wave-.144)*7.15);
      put(i,3,1+silt+.208*reflected,1+silt+.129*reflected,1+silt+.104*reflected);
      // Ashlar of the retaining walls and jambs.
      const groove=pow(cl((.48*stain+.27*coarse+.22*fine+.14*broad-.077)*4),2.1);
      const stone=1.023+.213*fine+.202*coarse+.147*grain+.22*flour-.299*groove-.142*crust;
      put(i,4,stone-.12*crust,stone,stone-.089*crust);
      // Long bark grain: irregular fibres follow the local span and not the camera.
      const stem=field(u+.031*broad+.021*cloud,v,45,3)-.5;
      const fibre=field(u+.024*stem+.057*cloud,v,135,15)-.5;
      const bark=1.015+.586*stem+.256*fibre+.221*cloud+.13*fine+.1*grain;
      put(i,5,bark,bark-.15*crust,bark-.083*crust);
      // Branch shade across pale stonework, broken by lime and moss.
      const moss=cl((.246*coarse+.28*broad+.26*flour+.23*cloud-.11)*6.117);
      put(i,6,stone-.262*moss,stone-.062*moss,stone-.272*moss);
      const leaf=1.016+.169*flour+.211*fine+.237*coarse+.24*wave+.141*grain-.123*crust;
      put(i,7,leaf-.044*crust,leaf,leaf+.048*crust);
   }
   const picture=new T.DataTexture(atlas,tile,tile*rows,T.RGBAFormat,T.UnsignedByteType);
   picture.magFilter=T.LinearFilter;picture.minFilter=T.LinearMipmapLinearFilter;picture.generateMipmaps=true;
   picture.needsUpdate=true;
   const addWash=(mesh,uv)=>{
     const m=mesh.material=mesh.material.clone();
     const addresses=new T.DataTexture(uv,256,uv.length/1024,T.RGBAFormat,T.FloatType);
     addresses.needsUpdate=true;
     m.tidalWash={uv,atlas};
     m.customProgramCacheKey=()=>'submerged-local-1';
     m.onBeforeCompile=shader=>{
       shader.uniforms.tidalGrid={value:addresses};
       shader.uniforms.tidalTiles={value:picture};
       shader.vertexShader='uniform highp sampler2D tidalGrid;\nvarying highp vec4 tidalCoord;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n tidalCoord = texelFetch(tidalGrid,ivec2(gl_VertexID % 256,gl_VertexID / 256),0);');
       shader.fragmentShader='uniform highp sampler2D tidalTiles;\nvarying highp vec4 tidalCoord;\n'+shader.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n float band=floor(tidalCoord.z+.5); vec2 tidalDDX=dFdx(tidalCoord.xy)*vec2(1.,.125); vec2 tidalDDY=dFdy(tidalCoord.xy)*vec2(1.,.125);\n if(band>.5){vec2 st=fract(tidalCoord.xy)*(255./256.)+.5/256.; st.y=(st.y+band)/8.; diffuseColor.rgb*=mix(vec3(1.),textureGrad(tidalTiles,st,tidalDDX,tidalDDY).rgb*(255./200.),tidalCoord.w); }');
     };
   };

   // All shading remains bound to the modelling coordinates. The borrowed arch and
   // the stair flight, transport, end stops, atmosphere lamp geometry and camera remain intact.
   const ink=C(0x143344),haze=C(0x589aa7),bright=C(0xeaffda),gold=C(0xe7b96a),pollen=C(0xf3d585);
   const moss=C(0x405840),shade=C(0x3a4e4d),lime=C(0x93906b),green=C(0x334d38);
   const stone=C(0x455559),night=C(0x182936),aqua=C(0x266467),under=C(0x163847),seaglass=C(0x40a8b8);
   const offset=(x,d)=>x-.36*sin(.42*d)-.32*cos(.527*d+.47);
   function reflected(x,d){
      // Directional falloff from the distant warm opening; the floor never becomes water.
      const k=offset(x,d),pool=exp(-k*k*.583);
      const bars=.89+.099*sin(8.54*d+x*.71)+.102*cos(d*3.43+x*.92)+.153*sin(d*1.84-2.19*x);
      const fade=ease(105,118,d)*(1-ease(118,124,d));
      return pool*bars*fade;
   }
   // Recover the longitudinal/circumference coordinates of each existing root strip.
   // Each ring has the same 11 vertices including the closure; no remeshing.
   const grainU=[],grainV=[],roots=[];
   // Derive each strip's exact length from the triangles, not a list of assumed curve counts.
   const rings=tree.p.length/33,hasNext=new Uint8Array(rings);
   for(let q=0;q<tree.i.length;q+=3){
     const row=floor(min(tree.i[q],tree.i[q+1],tree.i[q+2])/11);
     hasNext[row]=1;
   }
   for(let first=0;first<rings;){
     let stop=first;
     while(hasNext[stop])stop++;
     roots.push(stop+1-first);
     first=stop+1;
   }
   let index=0;
   for(let j=0;j<roots.length;j++){
     const rows=roots[j],repeat=j<5?3:1;
     let path=0,prev;
     for(let row=0;row<rows;row++){
       const center=V(0,0,0);
       for(let k=0;k<10;k++)center.add(V(0,0,0).fromArray(tree.p,(index+k)*3));
       center.multiplyScalar(.1);
       if(prev)path+=center.distanceTo(prev);prev=center;
       for(let k=0;k<11;k++){
         grainU.push(j*.217+repeat*k/10+.036*sin(path*.873+j*.217)+.042*sin(.321*path+.27*j+TAU*k/10));
         grainV.push(path/10.4+.077*cos(.82*path+TAU*k/10));index++;
       }
     }
   }
   if(index!==tree.p.length/3)throw new Error('Material strip extent');
   for(const [b,band] of [[surfaceSea,1],[deep,0],[towers,2],[bridge,3],[shell,4],[ribs,4],[inlay,0],[chamber,6],[tree,5],[canopy,7],[daylight,0]]){
      const {mesh}=b,attr=mesh.geometry.attributes,colors=attr.color.array;
      const uv=new Float32Array(1024*Math.ceil(attr.position.count/256)),tone=new T.Color(),n=new T.Vector3();
      for(let k=0;k<attr.position.count;k++){
         const at=3*k,i=4*k,x=b.p[at],y=b.p[at+1],z=b.p[at+2],d=-z;
         tone.fromArray(colors,at);n.fromBufferAttribute(attr.normal,k);uv[i+2]=band;
         const side=abs(x),r=side+.36*abs(z+81.1),u0=.692*x+.472*z;
         let u=u0/6.9,v=(y+.144*z-.144*x)/5.739,strength=1;
         if(b===surfaceSea){
           u=(x+.173*z+.71*sin(.293*z)+.637*cos(.693*x+.417*z))/12.82;v=(z-.13*x+.673*sin(.473*x-.638*z)+.73*cos(.314*x))/10.86;
           const pool=hill(x,z,5.8,-82,19.4,13.2),east=hill(x,z,-18,-77,16,10);
           const lap=sin(.935*x+.818*z+.774*cos(.422*x+.22*z))+.74*sin(1.62*z-.545*x)+.278*cos(.28*x-.768*z);
           const banded=cl(.461+.178*lap+.246*cos(.25*x-.35*z));
           const penumbra=ease(10.1,23.1,abs(z+81.6)),rim=max(penumbra,ease(23,51,side));
           const blade=cl((.753*pool+.45*east)*(.37+banded*.62)+.046*lap);
           if(k<186*130){
             tone.lerp(seaglass,.518).lerp(bright,.608*blade);
             tone.lerp(haze,rim*.792);strength=1-.872*rim;
           }else{tone.lerp(bright,.149+.359*blade).lerp(haze,rim*.62);strength=.12}
         }else if(b===deep){
           const lum=ease(93,136.8,y),surf=ease(127.7,136.6,y);
           tone.lerp(under,.38*(1-lum)).lerp(haze,surf*.876);
           tone.multiplyScalar(.986+.114*lum+.05*sin(.131*z+.061*y+.071*x));
         }else if(b===towers){
           u=(.777*x+.58*z)/6.93;v=(y+.074*z)/6.61;
           const mist=ease(11,47,r),far=ease(22,54,r),cap=ease(108,134,y),shadow=1-ease(85,117,y);
           const rim=pow(cl(n.y*.55-n.x*.24-n.z*.41+.18),1.4),low=cl((y-127)/7);
           const softened=cl((tone.g-.077)*2.58);
           tone.multiplyScalar(1.013+.19*cap+.22*rim-(.23+.11*mist)*shadow);
           tone.lerp(ink,.214*shadow+.117*(1-mist)).lerp(haze,.156*far+.046*cap);
           tone.lerp(bright,(.022*low+.046*rim)*softened*(.7+.3*cap));strength=.893-.488*far;
         }else if(b===bridge){
           u=(x+.048*z)/5.1;v=(d-.068*x)/6.2;
           const fall=cl(1-.603*pow(side/4.2,1.79)),portal=ease(100.5,107,d),turn=ease(114.2,124.1,d);
           const pool=reflected(x,d),patina=field(x/12.43,d/9.45,6,5)-.5;
           const well=cl(.453+.176*sin(.53*x+.6*d)+.201*cos(1.36*x-.325*d)+.642*patina);
           const window=pow(cl(cos((d-61.22)*.785)),8);
           const wetshade=.839+.246*patina+.168*sin(.944*x+.464*d)+.191*cos(.93*d+.088*x)-.218*window;
           const waterTone=aqua.clone().lerp(under,.58+.264*sin(1.13*x+.46*d)).multiplyScalar(wetshade);
           const stairTone=stone.clone().lerp(night,.4+.18*sin(.633*x+.58*d)).lerp(lime,.19*turn);
           const fieldTone=shade.clone().lerp(lime,.56).lerp(pollen,.487*well);
           tone.lerp(waterTone,.57).lerp(stairTone,portal*.83).lerp(fieldTone,.756*turn);
           tone.multiplyScalar((.72+.35*fall)*(.875+.19*turn+.18*patina));
           const banks=ease(108,114,d)*(1-ease(120,126,d))*ease(1,3.7,side);
           tone.multiplyScalar(1-.341*banks);
           tone.lerp(gold,.314*pool).lerp(pollen,.108*turn*well);
         }else if(b===ribs||b===shell){
           if(d<60.53){strength=0;continue}
           u=(z+.54*x)/5.367;v=(y+.369*x)/5.77;
           const opening=ease(108.5,120.1,d),corner=cl(.55-.24*n.x+.176*sin(.68*y+.365*x));
           if(d>103){
             const bdr=b===ribs?.163:.041;
             tone.lerp(ink,.08+.146*(1-opening)).lerp(gold,bdr*corner*opening).multiplyScalar(.853+.217*opening);
           }else tone.lerp(ink,b===shell?.163:.071).multiplyScalar(.913+.109*corner);
           strength=b===shell?.88:.676;
         }else if(b===inlay){
           if(d<61.21){strength=0;continue}
           if(y-lifted(d)<.12&&side<3.11){
             if(d>103&&d<119.6){
               tone.lerp(shade,.57).lerp(pollen,.279*reflected(x,d)+.12*ease(112,119,d));
             }else if(d>120){tone.lerp(lime,.212).lerp(pollen,.171)}
             else tone.lerp(under,.24);
           }else if(d<102&&tone.g>.49){tone.multiplyScalar(.813)}
         }else if(b===tree){
           u=grainU[k];v=grainV[k];
           const face=cl(-n.z*.775-.416*n.x+.339*n.y+.095),hi=ease(106,132,y);
           const limb=cl(.723+.231*sin(y*.743+z*.562)+.121*cos(1.62*y+x));
           const gap=cl(1-.025*abs(x+3)),rind=pow(face,3.82)*(.45+.55*hi);
           tone.multiplyScalar(1.079+.428*limb*hi).lerp(shade,.238*(1-hi));
           tone.lerp(gold,(.17+.053*gap)*rind*limb);
         }else if(b===chamber){
           // Protect the entire lip of GAL-01: top, bottom, side and all cap joins.
           if(y<=111.01)continue;
           u=(z*.793+x*.64)/6.227;v=(y+.26*x+.19*z)/6.941;
           const sunward=cl(.174+.576*n.y-.27*n.z-.23*n.x),loc=ease(106,133,y);
           const back=ease(148,167,d),cool=1-ease(88,119,y);
           tone.lerp(shade,.613*cool).lerp(green,.111).lerp(pollen,(.066+.117*sunward)*loc);
           tone.multiplyScalar(.78+.252*loc+.119*back+.16*sunward);
         }else if(b===canopy){
           u=(z+.74*x)/5.44;v=(y+.271*x-.093*z)/4.94;
           const s=cl(n.y*.658-n.z*.428+.12),leaves=cl(.48+.19*sin(x*1.29+z*.718)+.224*cos(.939*y+.811*x));
           tone.lerp(moss,.179).multiplyScalar(.934+.364*s+.157*leaves).lerp(pollen,.174*s*leaves);
         }else if(b===daylight){
           if(k>=88*29||d<119){strength=0;continue}
           const blue=1-ease(114,125,y),f=ease(126,161,d),slot=hill(x,y,-4,128,22,9);
           tone.lerp(C(0x788e81),.183*blue).lerp(C(0xffebae),.324*f*(1-blue));
           tone.lerp(C(0xfffce3),.847*slot*f).multiplyScalar(.897+.104*f);
         }
         tone.toArray(colors,at);uv[i]=u;uv[i+1]=v;uv[i+2]=band;uv[i+3]=strength;
      }
      if(band)addWash(mesh,uv);else mesh.material.tidalWash={uv,atlas};
   }
 }


  
  const cells=new Map(), records=[],span=2;
  const key=(u,v)=>u*2048+v,bin=x=>Math.floor(x/span);
  let count=0;
  group.traverse(o=>{
    const kind=o.userData.floor?1:o.userData.solid?2:0;if(!o.isMesh||!kind)return;
    const p=o.geometry.attributes.position.array,ix=o.geometry.index.array;
    const j=records.length;records.push({p,ix,name:o.name,kind});
    for(let i=0;i<ix.length;i+=3){
      const a=3*ix[i],b=3*ix[i+1],c=3*ix[i+2];
      const lo=Math.min(p[a+1],p[b+1],p[c+1]),hi=Math.max(p[a+1],p[b+1],p[c+1]);
      
      const u0=bin(Math.min(p[a],p[b],p[c])-.62),u1=bin(Math.max(p[a],p[b],p[c])+.62);
      const v0=bin(Math.min(p[a+2],p[b+2],p[c+2])-.62),v1=bin(Math.max(p[a+2],p[b+2],p[c+2])+.62);
      count++;
      for(let u=u0;u<=u1;u++)for(let v=v0;v<=v1;v++){
        let arr=cells.get(key(u,v));if(!arr){arr=[];cells.set(key(u,v),arr)}
        arr.push(j,a,b,c,lo,hi);
      }
    }
  });
  const tri=new T.Triangle(),checkBox=new T.Box3(),near=(x,z)=>cells.get(key(bin(x),bin(z)))||[];
  function ground(x,z){
     let best=-Infinity;const arr=near(x,z);
     for(let i=0;i<arr.length;i+=6){
       if(arr[i+5]<best)continue;
       const {p,kind}=records[arr[i]];
       if(kind!==1)continue;
       const a=arr[i+1],b=arr[i+2],c=arr[i+3];
       const ux=p[b]-p[a],uz=p[b+2]-p[a+2],vx=p[c]-p[a],vz=p[c+2]-p[a+2];
       const D=ux*vz-uz*vx;
       if(Math.abs(D)<1e-7)continue;
       const dx=x-p[a],dz=z-p[a+2],u=(dx*vz-dz*vx)/D,v=(dz*ux-dx*uz)/D;
       if(u<-.000001||v<-.000001||u+v>1.000001)continue;
       const uy=p[b+1]-p[a+1],vy=p[c+1]-p[a+1];
       
       const h=p[a+1]+u*uy+v*vy;
       if(h>best)best=h;
     }
     return best;
  }
  function obstruction(x,z,y,r=.27,h=1.813,low=.072){
     const arr=near(x,z);
     checkBox.min.set(x-r,y+low,z-r);checkBox.max.set(x+r,y+h,z+r);
     for(let i=0;i<arr.length;i+=6){
       if(arr[i+4]>y+h||arr[i+5]<y+low)continue;
       const {p,name,kind}=records[arr[i]];if(kind===1)continue;const a=arr[i+1],b=arr[i+2],c=arr[i+3];
       if(Math.max(p[a],p[b],p[c])<x-r||Math.min(p[a],p[b],p[c])>x+r||Math.max(p[a+2],p[b+2],p[c+2])<z-r||Math.min(p[a+2],p[b+2],p[c+2])>z+r)continue;
       tri.a.fromArray(p,a);tri.b.fromArray(p,b);tri.c.fromArray(p,c);
       if(checkBox.intersectsTriangle(tri))return name;
     }
     return '';
  }
  
 const walkEnd=149.33;
 const curve=d=>1.56*ease(61,73,d)-3.38*ease(76,91,d)+1.82*ease(92,103,d)-1.956*ease(119,125,d)+3.656*ease(127,148,d);
 const roads=[{id:'gallery',label:'沉城回廊',path:steps(-10.66,walkEnd,408,d=>[curve(d),-d]),speed:1.668,eye:1.64,fov:63}];
 for(const road of roads){
    road.distances=[0];road.length=0;
    road.path.forEach((p,i)=>{
      if(i){const a=road.path[i-1];road.length+=hypot(p[0]-a[0],p[1]-a[1]);road.distances.push(road.length)}
    });
    road.at=d=>{
       d=min(road.length,max(0,d));
       let i=1;while(i+1<road.path.length&&d>road.distances[i])i++;
       const u=road.path[i-1],v=road.path[i],t=(d-road.distances[i-1])/(road.distances[i]-road.distances[i-1]);
       return [L(u[0],v[0],t),L(u[1],v[1],t)]
    };
    road.nearest=(x,z)=>{
      let distance=Infinity,at=0;
      for(let i=1;i<road.path.length;i++){
        const [u,v]=road.path[i-1],dx=road.path[i][0]-u,dz=road.path[i][1]-v;
        const t=cl(((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz));
        const d=hypot(u+dx*t-x,v+dz*t-z);
        if(d<distance){distance=d;at=L(road.distances[i-1],road.distances[i],t)}
      }
      return {at,distance,point:road.at(at)}
    }
 }
 const routes=Object.fromEntries(roads.map(o=>[o.id,o]));
 const cameras=[];

 function station(id,label,d,target,fov=61){
   const x=curve(d),y=ground(x,-d)+1.64;
   cameras.push({id,label,position:[x,y,-d],target,fov,mode:'gallery'})
 }
 station('arch','中城石拱',-10.66,[0,143.81,-3.51],66);
 station('stairs','降階中段',28.44,[0,B+1.62,-60.3],55);
 station('threshold','入水廊',63.28,[0,B+5.83,-87],64);
 station('middle','水下塔群',72.81,[14.28,123.63,-83.44],59);
 station('surface','仰看水頂',81.18,[6.69,S,-87.28],68);
 station('window','暗窗與拱渠',88.47,[-18,117.3,-83.5],61);
 station('passage','暗廊光口',108.45,[0,121.7,-129],54);
 station('root','根蔭光庭',128.84,[0,125.2,-149],59);
 station('well','根下深井',walkEnd,[2.93,111.78,-161.23],61);
 function createWalk(){
  const w={p:V(0,0,0),yaw:0,pitch:0,fov:47,block:'',active:false,sign:1,progress:0,camera:V(),r:routes.gallery};
  const limit=(v,a,b)=>max(a,min(b,v));
  function turn(target,alpha=1){
    const x=target[0]-w.p.x,z=target[2]-w.p.z,y=target[1]-w.p.y-w.r.eye;
    const val=atan2(x,-z)-w.yaw;
    w.yaw+=atan2(sin(val),cos(val))*alpha;w.pitch=L(w.pitch,atan2(y,hypot(x,z)),alpha)
  }
  function clearance(x,z,y){
    if(!Number.isFinite(y))return '步道邊界';
    if(abs(y-w.p.y)>.235)return '高低差';
    return obstruction(x,z,y)
  }
  w.start=id=>{
    const c=cameras.find(a=>a.id===id)||cameras[0];
    w.r=routes[c.mode];w.p.fromArray(c.position);w.p.y-=w.r.eye;w.fov=c.fov;
    w.camera.fromArray(c.position);w.active=false;w.progress=w.r.nearest(w.p.x,w.p.z).at;w.sign=w.progress>w.r.length-.42?-1:1;
    w.block=clearance(w.p.x,w.p.z,w.p.y);turn(c.target);return c
  };
  function step(dx,dz){
    let n=max(1,Math.ceil(hypot(dx,dz)/.064));
    w.block='';
    for(let k=0;k<n;k++){
       const x=w.p.x+dx/n,z=w.p.z+dz/n,y=ground(x,z);
       w.block=clearance(x,z,y);if(w.block)return false;
       w.p.set(x,y,z)
    }
    return true
  }
  w.manual=(dx,dz)=>{
    w.active=false;const ok=step(dx,dz);w.progress=w.r.nearest(w.p.x,w.p.z).at;return ok
  };
  w.setGuide=sign=>{
    const {at,distance}=w.r.nearest(w.p.x,w.p.z);
    w.active=false;w.block='';
    if(distance>8.16){w.block='離路線較遠，請靠近再試';return false}
    w.progress=at;if(sign)w.sign=sign;
    if(at>=w.r.length-.01&&w.sign>0||at<=.01&&w.sign<0)w.sign*=-1;
    w.active=true;return true
  };
  w.reverse=()=>w.setGuide(-w.sign);
  w.stop=()=>{w.active=false};
  w.advance=(d,dt=.016,free=false)=>{
    if(!w.active)return;
    while(d>1e-7){
       const delta=min(d,.062),[bx,bz]=w.r.at(w.progress),dx=bx-w.p.x,dz=bz-w.p.z,dr=hypot(dx,dz);
       if(dr>.00002){
          const q=min(1,delta/dr);
          if(!step(dx*q,dz*q)){w.stop();return}
          d-=q*dr;continue
       }
       const at=limit(w.progress+w.sign*delta,0,w.r.length),[x,z]=w.r.at(at);
       if(!step(x-w.p.x,z-w.p.z)){w.stop();return}
       d-=delta;w.progress=at;
       // Keep the arriving direction and sightline at rest.
       // Only the next G or R can choose a new heading in setGuide().
       if(at===0||at===w.r.length){w.stop();return}
    }
    if(!free){
       const a=1-exp(-dt*4.7),{x,z}=w.p,priorYaw=w.yaw,priorPitch=w.pitch;
       const d=-z,s=w.sign,over=(p,q,u,v)=>ease(p,q,d)*(1-ease(u,v,d));
       // A continuous gaze over this original walk, not a cinematic camera cut.
       const descent=over(-7,7,56.5,62),bay=over(62,72,84,97),glance=over(70,79,83,93);
       const root=over(110,128,137,148),end=ease(143.4,149,d);
       const heading=s>0?.98*bay+root*.257:PI-1.01*bay;
       const eye=(s>0?.146-.524*descent:-.009+.361*descent)+bay*.258+glance*.622+root*.25-(s>0?.693*end:0);
       turn([x+cos(eye)*sin(heading),w.p.y+w.r.eye+sin(eye),z-cos(eye)*cos(heading)],a);
       // Bound the combined automatic target corrections, never manual drag.
       // Max 90°/s yaw, 45°/s pitch; dt is independent of rendering speed.
       const yaw=w.yaw-priorYaw,pitch=w.pitch-priorPitch,arc=hypot(yaw,2*pitch);
       const ratio=arc>0?min(1,max(0,dt)*PI*.5/arc):1;
       w.yaw=priorYaw+yaw*ratio;w.pitch=priorPitch+pitch*ratio;
       w.fov=L(w.fov,w.r.fov,a);
    }
  };
  w.view=dt=>{
     const {x,y,z}=w.p;w.camera.set(x,L(w.camera.y,y+w.r.eye,dt?1-exp(-dt*18):1),z);
     return {position:w.camera.toArray(),target:w.camera.clone().add(V(sin(w.yaw)*cos(w.pitch),sin(w.pitch),-cos(w.yaw)*cos(w.pitch))).toArray(),fov:w.fov}
  };
  w.start('arch');return w
 }
 return {group,cameras,roads,routes,ground,obstruction,createWalk,count,seaY,portalWorld:([x,y,z])=>[195+z,y,-x],levels:{entry:G,deep:B,water:S,root:rootY},curve};
}


return createModel})();

// East gate turning chamber. A and B use the same camera-world space but are
// never rendered or queried as a combined city. Source shells are archived.
export function* createModel(T){
 const A=yield* archivedCity(T);
 yield;
 const B=yield* openedGallery(T);
 yield;
 const root=new T.Group(),pass=new T.Group();
 const {abs,hypot,sin,cos,PI,min,max,atan2}=Math;
 const C=186.3,D=174,S=4.855,E=23,R=.27,W=1.6,V=139.65,drop=.875;
 const galleryP=([x,y,z])=>[D-x,y+drop,35-z];
 const sceneP=([x,y,z])=>[D-x,y-drop,35-z];
 const cl=t=>min(1,max(0,t)),smooth=t=>cl(t)**2*(3-2*cl(t));
 const height=(x,z)=>V-(x<=184.24?.175:0)-(x<=183.76?.175:0)-(z>=17.90?.175:0)-(z>=18.38?.175:0)-(z>=18.86?.175:0);
 const H=142.83,cut=[174-W,186.3+W,13-W,13+W],side=174+W,left=C-W;
 const rects=[[left,C+W,S,13+W],[D-W,C+W,13-W,13+W],[D-W,side,13-W,E]];
 const inRect=(x,z,r)=>x>=r[0]&&x<=r[1]&&z>=r[2]&&z<=r[3];
 const room=(x,z)=>rects.some(q=>inRect(x,z,q));
 function fits(x,z){
  for(const a of [-R,R])for(const b of [-R,R]){
    const u=x+a,v=z+b;
    if(!room(u,v)&&!(v<S&&abs(u-C)<=W)&&!(v>E&&abs(u-D)<=W))return false;
  }
  return true
 }
 const box=new T.BoxGeometry(), P=[],I=[],K=[],solids=[];
 let seed=399144;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 function slab(x,X,y,Y,z,Z,tint,solid=true,lamp=false){
   if(solid)solids.push([x,X,y,Y,z,Z]);
   const p=box.attributes.position,n=box.attributes.normal,color=new T.Color(tint),index=P.length/3;
   for(let i=0;i<p.count;i++){
    const a=p.getX(i)>0?X:x,b=p.getY(i)>0?Y:y,c=p.getZ(i)>0?Z:z;
    const brace=.81+.15*n.getY(i)-.066*n.getX(i)+.068*n.getZ(i);
    let brightness=lamp?1.36:brace*(.41+.59*cl((8.8-c)/3.8)+.34*cl((c-19)/4)+.21*cl((b-139)/3));
    P.push(a,b,c);K.push(color.r*brightness,color.g*brightness,color.b*brightness)
   }
   for(const i of box.index.array)I.push(index+i)
 }
 const stone=0x716a57,band=0x8b8066,wall=0x555349,bronze=0x78684c,deep=0x263844,lip=0xba9a63;
 // Each riser is a real vertical face. Continuous unbroken substrate below the joints.
 function floor(x,X,z,Z,c){
   const y=height((x+X)/2,(z+Z)/2);slab(x,X,y-.48,y,z,Z,c,false)
 }
 floor(left,C+W,S,13+W,0x887e69);
 for(const [i,a] of [[0,[184.24,left]],[1,[183.76,184.24]],[2,[D-W,183.76]]])floor(a[0],a[1],13-W,13+W,[0x7a735c,0x937d58,0x536369][i]);
 let u=13+W;for(const [i,v] of [17.90,18.38,18.86,E].entries()){floor(D-W,side,u,v,[0x576467,0x657575,0x76807a,0x4e6164][i]);u=v}
 // Lapped edges and lit nosings, all shorter than one tread.
 for(const [x,y] of [[184.24,V],[183.76,V-.175]])slab(x,x+.058,y+.002,y+.009,11.46,14.54,0xc59d55,false,true);
 for(const [z,y] of [[17.9,V-.35],[18.38,V-.525],[18.86,V-.7]])slab(D-W+.06,side-.06,y+.002,y+.009,z-.057,z,0x75beba,false,true);
 function block(x,X,z,Z,c){slab(x,X,137.95,H,z,Z,c)}
 // All corners have real inner and outer faces. Long axis offsets remove all
 // through-lines from the two blind corners, even at the jambs.
 block(left-.42,left,S,11.4,wall);block(C+W,C+W+.42,S,15.03,stone);
 block(D-W-.42,left-.42,10.98,11.4,wall);block(side,C+W,14.6,15.03,wall);
 block(D-W-.42,D-W,11.4,E,deep);block(side,side+.42,15.03,E,deep);
 // Solid inner corner return, not open into the shell.
 block(left-.42,left,10.98,11.4,wall);
 slab(D-W-.42,C+W+.42,H,H+.47,10.98,15.03,stone);
 slab(left-.42,C+W+.42,H,H+.47,S,10.98,stone);
 slab(D-W-.42,side+.42,H,H+.47,15.03,E,stone);
 // Thick outside reveals, a crown and bonded masonry; keep original road clear.
 for(const s of [-1,1]){
   const q=C+s*1.912;
   slab(q-.29,q+.29,V-.47,H+.39,S-.019,5.49,0xbfa680);
   slab(q-.31,q+.31,V-.06,V+.49,S-.035,5.53,stone);
   slab(q-.3,q+.3,V+2.26,V+2.5,S-.047,5.54,lip);
   slab(q-.082,q+.082,V+1.44,V+2.02,S-.079,S-.031,0xffcb78,false,true)
 }
 slab(C-2.23,C+2.23,H-.45,H+.41,S-.061,5.46,band);
 slab(C-2.26,C+2.26,H+.16,H+.34,S-.112,5.49,0xc6ae7a);
 // Vaulted relief on the return walls and ribs above shoulder level.
 const edge=(vertical,x,z,style,cool)=>{
   const add=(a,b,lo,hi,u,v,c,phys=true,on=false)=>{
    if(vertical)slab(x+a,x+b,lo,hi,z+u,z+v,c,phys,on);
    else slab(x+u,x+v,lo,hi,z+a,z+b,c,phys,on)
   };
   const base=height(x,z);
   for(const s of [-1,1]){
    const p=s*1.548;
    add(p-.057,p+.057,base-.19,H,-.132,.132,style);
    add(p-.083,p+.083,H-.63,H-.37,-.164,.164,bronze);
    add(p-.103,p+.103,base+.98,base+1.54,-.044,.044,cool?0x81ccca:0xffcb77,false,true);
    add(p-.116,p+.116,base+.88,base+.985,-.083,.083,bronze);
    add(p-.093,p+.093,base+1.54,base+1.606,-.069,.069,bronze);
   }
   add(-1.58,1.58,H-.31,H,-.171,.171,style)
 };
 for(const z of [6.06,8.52,10.87])edge(true,C,z,band,false);
 for(const x of [183.01,180.16,177.4])edge(false,x,13,x>180?band:0x51717a,x<181);
 for(const z of [15.72,19.22,21.72])edge(true,D,z,0x4c6066,true);
 // Separate floor courses, not a glowing arrow or a screen transition.
 for(let i=0;i<14;i++){
    const z=5.61+.551*i;slab(left+.07,C+W-.07,V+.0007,V+.003,z,z+.012,0x3b382f,false)
 }
 for(let i=0;i<12;i++){
    const x=175.89+i*.648;slab(x,x+.014,V-.349,V-.347,11.46,14.54,0x293f44,false)
 }
 for(const [x,z] of [[186.3,14.55],[174,11.45]]){
   for(let i=0;i<4;i++)for(let j=0;j<3;j++){
    const a=x+(j-1)*.882+.07*(i%2),y=height(x,z)+.06+i*.666;
    slab(a-.435,a+.435,y,y+.643,z-.047,z+.047,random()>.48?0x586666:0x676758,false)
   }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setAttribute('color',new T.Float32BufferAttribute(K,3));geo.setIndex(I);geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere();
 const shell=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));shell.name='43 · 東門折廊 / 共用';// The common turn already stores baked colours. It must not follow a cell's ACES state.
 shell.material.toneMapped=false;
 pass.add(shell);box.dispose();
 // Street-side cap: the outside of this room must not expose the
 // inaccessible lower floor, even if the visitor circles behind the gate.
 const backCover=new T.Mesh(new T.BoxGeometry(4.04,4.88,.39),new T.MeshBasicMaterial({color:0x594e40}));
 backCover.name='44 · 東門側室背牆';backCover.position.set(D,140.88,E-.11);root.add(backCover);
 B.group.position.set(D,-drop,35);B.group.rotation.y=PI;B.group.userData.cellLight=true;
 root.add(A.group,B.group,pass);
 const present=where=>{backCover.visible=A.group.visible=where==='city';B.group.visible=where==='arcade';pass.visible=true};
 present('city');
 // Authorised local end of the old cross-street. It is still the same V47 fork.
 const origin=A.places.find(t=>t.id==='arch').p.slice();
 const outer=[[origin[0],origin[2]],[202,0],[190.5,0],[188.4,.23],[187.11,.84],[186.5,1.86],[C,3.22],[C,S],[C,10.73],[186.04,12.02],[185.37,12.73],[184.49,13],[175.96,13],[174.76,13.26],[174.13,13.97],[D,15.06],[D,E],[D,35],[D,35+61.48]];
 for(let d=62;d<=86;d+=.5){const pt=B.roads[0].path.reduce((prev,q)=>abs(q[1]+d)<abs(prev[1]+d)?q:prev);outer.push([D-pt[0],35+d])}
 const line=[];
 for(let i=1;i<outer.length;i++){
  const [x,z]=outer[i-1],[X,Z]=outer[i],n=Math.ceil(hypot(X-x,Z-z)/.224);
  for(let j=i===1?0:1;j<=n;j++){
    const a=x+(X-x)*j/n,b=z+(Z-z)*j/n;
    const h=b>E?B.ground(D-a,35-b)-drop:b<S?V:height(a,b);
    line.push([a,h,b])
  }
 }
 const ar=path=>{
  let d=0;const itinerary=path.map((p,i)=>{if(i)d+=hypot(p[0]-path[i-1][0],p[2]-path[i-1][2]);return {p,metres:d}});
  return {itinerary,length:d}
 };
 const forward=ar(line),backward=ar(line.slice().reverse());
 // Optional manual continuation uses the existing return staircase and
 // gallery route, not a shortcut through a room toward the upper garden.
 const extension=B.roads[0].path.filter(q=>q[1]<-86.02).map(([x,z])=>sceneP([x,B.ground(x,z),z]));
 const deepReverse=ar(extension.concat([]).reverse().concat(line.slice().reverse()));
 const oldWalk=A.createWalk;
 function createWalk(){
  const w=oldWalk(),oldMove=w.move,oldStart=w.start,oldCamera=w.camera;
  w.scene='city';w.inRoom=false;w.changes=0;w.crossings=[];
  w.inside=()=>w.inRoom;
  w.inBranch=()=>w.scene==='arcade'||w.inside();
  w.start=id=>{const at=oldStart(id);present(w.scene='city');return at};
  const hit=(x,y,z)=>solids.some(([x0,x1,y0,y1,z0,z1])=>x+R>x0&&x-R<x1&&z+R>z0&&z-R<z1&&y+1.896>y0&&y+.072<y1);
  w.doorHit=hit;
  // Share the blind elbow and gallery's existing walls with the walking
  // camera. Looking back cannot transfer either the actor or the room.
  w.lensFloor=(x,z)=>{
   if(room(x,z))return height(x,z)
   if(w.scene==='arcade'&&z>=E)return B.ground(D-x,35-z)-drop
   if(w.scene==='city'&&z<S)return w.floor(x,z,V)
   return NaN
  }
  w.lensHit=(x,y,z)=>{
   const base=w.lensFloor(x,z)
   if(!Number.isFinite(base)||y<base+.16)return true
   if(room(x,z))return !fits(x,z)||y>H-.22||hit(x,base,z)
   if(w.scene==='arcade')return !!B.obstruction(D-x,35-z,y+drop-.16,.194,.34,.01)
   return y>base+3.07
  }
  function reject(k){w.blocked=k;return false}
  function movePart(dx,dz){
    const [ox,oy,oz]=w.p,x=ox+dx,z=oz+dz;let y=oy;
    const local=w.scene==='city'&&x>D-3&&x<C+3&&z>S-.45&&z<E+1&&oy>137.5&&oy<143.5;
    const crosses=room(x,z)&&(w.inBranch()||oz<=S+.005&&abs(x-C)<W);
    if(crosses){
      y=height(x,z);
      if(!fits(x,z)||hit(x,y,z))return reject('轉角牆面');
    }else if(w.scene==='arcade'){
      if(z<E)return reject('回程門框');
      y=B.ground(D-x,35-z)-drop;
      if(!Number.isFinite(y))return reject('廊外止步');
      const obstruction=B.obstruction(D-x,35-z,y+drop,R,1.896,.072);
      if(obstruction)return reject(obstruction)
    }else{
      if(local&&(hit(x,oy,z)||(z>E-.305-R&&z<E+.085+R&&abs(x-D)<2.02+R)))return reject('石牆');
      if(w.inside()&&z<S&&abs(x-C)>W-R)return reject('門框');
      if(w.inside()&&z>=S)return reject('轉角牆面');
      const ok=oldMove(dx,dz,false);if(ok)w.inRoom=false;return ok
    }
    if(abs(y-oy)>.235)return reject('階差');
    const before=w.scene;
    w.total+=hypot(dx,dz);w.p=[x,y,z];w.inRoom=crosses;w.blocked='';
    if(crosses&&abs(z-13)<=W-.255){
      if(before==='city'&&x<179.96)w.scene='arcade';
      if(before==='arcade'&&x>180.48)w.scene='city';
      if(before!==w.scene){w.changes++;w.crossings.push({before,after:w.scene,at:w.p.slice(),yaw:w.yaw,pitch:w.pitch});present(w.scene)}
    }
    return true
  }
  w.move=(dx,dz,slide=true)=>{
    if(!w.inBranch()&&(w.p[0]<168||w.p[0]>193||w.p[1]>144||w.p[1]<137||w.p[2]<-3||w.p[2]>26)&&hypot(dx,dz)<3)return oldMove(dx,dz,slide);
    const n=max(1,Math.ceil(hypot(dx,dz)/.058)),x=dx/n,z=dz/n;let moved=false;
    for(let i=0;i<n;i++){
     if(movePart(x,z)){moved=true;continue}
     w.contacts++;
     if(slide&&((abs(x)>.0001&&movePart(x,0))||(abs(z)>.0001&&movePart(0,z)))){moved=true;continue}
     break
    }
    return moved
  };
  w.camera=()=>{
    const c=oldCamera();if(w.inBranch())c.fov=66-3*smooth((w.p[2]-S)/(E-S));return c
  };
  w.place=()=>{
   const [x,y,z]=w.p;
   if(w.inside())return z<10.8?'東門側室':z<15.2?'折光暗廊':'沉城前室';
   if(w.scene==='arcade')return z<39?'下階入口':z<96.47?'玄武岩階':z<136.8?'沉城水廊':'井庭內側';
   return ''
  };
  return w
 }
 function branchGuide(w){
   let route=forward,at=0,next=1,active=false,done=false,status='';
   function nearest(){
    let d=Infinity,i=0;
    for(let k=0;k<route.itinerary.length;k++){
      const a=route.itinerary[k].p,r=(a[0]-w.p[0])**2+(a[2]-w.p[2])**2+.36*(a[1]-w.p[1])**2;
      if(r<d){i=k;d=r}
    }
    next=min(route.itinerary.length-1,i+1);at=route.itinerary[i].metres;
    return Math.sqrt(d)
   }
   function look(offset){
    const k=route.itinerary[min(route.itinerary.length-1,next+offset)].p;
    const dx=k[0]-w.p[0],dz=k[2]-w.p[2],d=hypot(dx,dz);
    if(d<.01)return [0,0];
    const a=atan2(dx,dz)-w.yaw;
    return [atan2(sin(a),cos(a)),max(-.59,min(.39,atan2(k[1]-w.p[1],d)-.091))]
   }
   function start(){
    if(done){route=route===forward?backward:forward;done=false}
    if(w.scene==='arcade'&&w.p[2]>121.3)route=deepReverse;
    if(nearest()>5.4){status='離循線較遠，沿原路靠回';active=false;return false}
    active=true;status='';return true
   }
   const g={
    get active(){return active},get status(){return status},get finished(){return done},get route(){return route},
    get remaining(){return route.length-at},get itinerary(){return route.itinerary},get next(){return next},get leg(){return {end:route.itinerary.length-1}},
    get target(){return {label:route===forward?w.scene==='city'?'東門側室':'沉城水廊':'回東門'}},
    select(){nearest()},start,pause(){active=false},manual(){active=false;status='';done=false},
    reverse(){route=route===forward?backward:forward;done=false;start()},
    localise(){status=nearest()>4.6?'離循線較遠，沿原路靠回':''},
    bearing(){return -look(6)[0]},
    advance(metres,dt,follow=true){
     if(!active)return;
     let expected=look(6);
     if(follow){
      w.yaw+=max(-1.88*dt,min(1.88*dt,expected[0]*(1-Math.exp(-7.8*dt))));
      w.pitch+=max(-1.2*dt,min(1.2*dt,(expected[1]-w.pitch)*(1-Math.exp(-6.6*dt))));
      if(abs(expected[0])>1.26)return
     }
     let d=min(metres,(w.inBranch()?w.p[2]<24?2.65:4.1:w.p[0]<197?3.3:9.5)*dt);
     while(d>.000001&&next<route.itinerary.length){
      const item=route.itinerary[next],pt=item.p;
      const dx=pt[0]-w.p[0],dz=pt[2]-w.p[2],len=hypot(dx,dz),step=min(len,d);
      if(len>.000001){
       const x=w.p[0]+dx*(step/len),z=w.p[2]+dz*(step/len);
       if(!w.move(x-w.p[0],z-w.p[2],false)||hypot(x-w.p[0],z-w.p[2])>.001){active=false;status='請稍微退回通道中心';return}
       d-=step
      }
      at=max(0,item.metres-(len-step));
      if(len-step<.000001)next++;else break
     }
     if(next>=route.itinerary.length){done=true;active=false;status=route===forward?'水廊觀景 · 再按 G 原路回門':'已回東門 · 再按 G 下階';next=route.itinerary.length-1}
    }
   };nearest();return g
 }
 const branch={forward,backward,extension,deepReverse,createGuide:branchGuide,get itinerary(){return forward.itinerary}};
 return {...A,root,present,pass,gallery:B,branch,createWalk,oldWalk,bridge:{C,D,S,E,W,V,rects,fits,room,height,solids,sceneP,galleryP}}
}
