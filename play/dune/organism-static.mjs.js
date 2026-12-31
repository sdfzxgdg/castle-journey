// Own hull spline. Rigid valves based on our tidebeast V6.
export function buildStudy(T){
 const phases=[
 [0,5.54,0,0,.963,0],
 [.0025,5.517,.289,.196,.99,.184],
 [.0064,5.478,.421,.287,1.024,.238],
 [.013,5.409,.526,.375,1.07,.321],
 [.035,5.19,.793,.746,1.267,.632],
 [.08,4.741,1.094,1.08,1.459,1.014],
 [.16,3.94,1.488,1.392,1.707,1.386],
 [.244,3.098,1.804,1.671,1.973,1.668],
 [.316,2.388,1.937,1.833,2.072,1.782],
 [.406,1.489,1.93,1.704,1.944,1.649],
 [.538,.181,1.827,1.538,1.75,1.454],
 [.665,-1.086,1.632,1.327,1.538,1.264],
 [.784,-2.27,1.452,1.149,1.341,1.09],
 [.87,-3.124,1.22,.893,1.096,.884],
 [.935,-3.765,.904,.587,.814,.619],
 [.977,-4.194,.478,.337,.535,.342],
 [.995,-4.365,.255,.17,.455,.162],
 [1,-4.416,0,0,.414,0]
 ];
 function spline(t,j) {let a=0;while(a+1<phases.length-1&&t>phases[a+1][0])a++;
  const i=phases[a], k=phases[a+1], last=phases[Math.max(0,a-1)], next=phases[Math.min(a+2,phases.length-1)], dt=k[0]-i[0],h=Math.max(0,Math.min(1,(t-i[0])/dt)),u=h*h,w=u*h;
  return i[j]*(2*w-3*u+1)+k[j]*(-2*w+3*u)+(w-2*u+h)*dt*((k[j]-last[j])/(k[0]-last[0]))+(w-u)*dt*((next[j]-i[j])/(next[0]-i[0]));
 }
  const {sin,cos,PI,abs,sqrt,exp,max,min}=Math,tau=2*PI;
  const clamp=x=>max(0,min(1,x)),mix=(a,b,f)=>a+(b-a)*f,smooth=x=>(x=clamp(x))*x*(3-2*x);
  const bell=(x,w)=>exp(-((x/w)**2)),C=c=>new T.Color(c),V=(...p)=>new T.Vector3(...p);
  // A swept low prow rising to a broader, higher midback. Underside scooped
  // upward at the narrow end for three paired contact appendages.
  function skin(u,a) {
    const co=cos(a),si=sin(a),ac=abs(co),radius=spline(u,2),centre=spline(u,4);
    const shell=max(0,co),round=smooth(u/.091)*(1-smooth((u-.901)/.096));
    const tops=spline(u,3),bottoms=spline(u,5);
    const mid=bell(u-.332,.259),rear=smooth((u-.62)/.31);
    const cheek=bell(abs(a)-1.508,.412);
    const x=si*radius*(1+round*(.037*cheek+.019*shell-.061*co-.052*bell(abs(a)-1.3,.203)));
    const shoulder=round*shell*(.047+mid*.077)*cos(2.5*a);
    const ridge=round*bell(a,.311)*(.04+.09*mid);
    const y=centre+(co>0?powEase(ac,.898)*tops:-powEase(ac,.62)*bottoms)+shoulder+ridge;
    const z=spline(u,1)+round*(.009*sin(3*a+u*8)-(.016+.093*smooth((u-.28)/.21))*shell+.023*cheek)+.014*round*rear*cos(3*a);
    return {p:V(x,y,z)};
  }
  function powEase(x,k){return (Math.pow(x+.055,k)-.055**k)/(1.055**k-.055**k)}
  const xyz=[],blue=[],tri=[],n=168;
  const sideSection=[],eyeStation=[],optics=[];
  const upper=C(0x40534e),ventral=C(0x252f31),light=C(0x637868),bronze=C(0x716641),crease=C(0x17272d);
  // The membrane sweeps INWARD from the crown of the first scute to the belly.
  // The former lower lip has no analogue: all underside normals face down.
  function throat(p,pigment,u,a,i){
   if(i>91)return;
   const co=cos(a),si=sin(a),r=abs(si),under=co<0;
   const rounded=(x,y,r)=>.5*(x+y+sqrt((x-y)**2+r*r));
   if(i<35){
    const e=smooth((i-20)/15),f=i/30,h=f**1.35;
    const d=1.596-(.175-.052*h)*f*r*r;
    p.x=mix(.776*si*f**.97,p.x,e);
    p.z=mix(5.329-.119*f**3.16,p.z,e);
    const t=co>=0?.396*co*h:-.12*abs(co)*f;
    p.y=mix(d+t,p.y,e);
   }
   // Recessed flanks and shared rear mounting wall. Each longitudinal section
   // tapers to a convex arch overhead; never bridge from left cheek to right.
   const x=abs(p.x),z=p.z,gate=smooth((z-4.093)/.294),brow=smooth((z-4.829)/.485);
   const width=1.155-.062*brow+.058*smooth((z-4.102)/.372)*(1-brow);
   const slope=smooth((width-x)/.255);
   const height=1.425+.064*brow-.159*(x/.84)**2+.042*brow*smooth((x-.53)/.323);
   const nest=smooth((x-.634)/.106)*(1-smooth((z-4.299)/.135));
   const cover=gate*slope*(1-.995*nest)*smooth((i-9)/15);
   const inset=rounded(p.y,height,.062);
   const core=smooth((1.608-p.y)/.36);
   p.y=mix(p.y,inset,cover);
   const edge=under?smooth((i-2)/10):smooth((i-6)/14);
   const f=smooth((1.673-p.y)/.28)*smooth((5.325-z)/.139)*smooth((z-3.99)/.247)
         *smooth((width+.059-x)/.21)*edge*(1-.73*nest);
   const falloff=.032+.11*smooth((z-4.39)/.707)+.37*smooth((z-5.047)/.298);
   const dark=C(0x1f3438).lerp(C(0x3c534b),.31*smooth((z-4.768)/.411));
   pigment.lerp(dark.multiplyScalar(falloff*(.92+.065*cos(9*a))),f);
  }

  // The first hard plate folds over the recessed membrane; concentric
  // pleura narrow toward the aperture, then tuck back into the cheek.
  const jaws={
    0:[.565,.455,.412,5.178],1:[.547,.436,.408,5.280],
    2:[.596,.491,.439,5.339],3:[.668,.602,.468,5.348],
    4:[.735,.737,.509,5.322],5:[.827,.898,.552,5.272],
    24:[.767,.816,.505,5.236],25:[.69,.632,.443,5.258],
    26:[.628,.545,.411,5.235],27:[.608,.502,.388,5.167]
  };
  function bevel(p,a,index,tint){
    const row=jaws[index];if(!row)return;
    const [rx,up,down,z]=row,co=cos(a),si=sin(a);
    const warp=(.024*co-.04*si*si)-.058*smooth((abs(a)-1.65)/.46);
    const bend=.059*smooth((index>=24?index===24?1:0:index>=4?1:0));
    const px=rx*si*(1-.017*co),py=1.161+(co>0?powEase(co,.924)*up:-powEase(abs(co),.839)*down)-.026*bell(a,.328);
    const old=index===5?.36:index===24?.29:0;
    p.set(mix(px,p.x,old),mix(py,p.y,old),mix(z+warp,p.z,old));
    const glow=index===2?.31:index===3?.20:index===1?.062:.024;
    tint.lerp(C(0x697e6f),glow*(.82+.11*cos(12*a)));
  }


  function sculpt(u,a,i=0) {
     const p=skin(u,a).p;
     const flare=.08*sin(23*a+2.41*u)*cos(117*u+5.42*a);
     const sides=smooth((abs(a)-1.744)/.572),palate=smooth((u-.012)/.104)*(1-smooth((u-.322)/.15));
     const crest=bell(abs(a)-2.124,.055),groove=bell(abs(a)-2.218,.05);
     const pigment=upper.clone().lerp(ventral,.76*sides).lerp(crease,.34*groove).lerp(bronze,.36*crest*palate);
     const fine=.102*cos(31*p.x+9*p.z)*sides*palate;
     const rugae=bell(abs(a)-2.728,.429)*smooth(u/.022)*(1-smooth((u-.178)/.128));
     p.y+=.028*cos(73*u+7*abs(a))*rugae;
     pigment.multiplyScalar(1-.221*cos(73*u+7*abs(a))*rugae);
     pigment.multiplyScalar(.79+flare+fine);
     throat(p,pigment,u,a,i);
     xyz.push(...p.toArray());blue.push(...pigment.toArray())
  }

  // Single front & rear poles. Unequal sample spacing resolves the sockets
  // without inflating the entire torso; 168 vertices around each station.
  const stations=[];
  for(let i=1;i<=118;i++)stations.push(.247*(i/118)**1.485);
  for(let i=1;i<=144;i++)stations.push(.247+.753*i/145);
  sculpt(0,0);
  for(const [ix,u] of stations.entries()){
    sideSection.push(xyz.length/3);
    for(let j=0;j<n;j++)sculpt(u,tau*j/n-PI,ix+1)
  }
  const tail=xyz.length/3;xyz.push(0,.414,-4.416);blue.push(...ventral.toArray());
  for(let i=0;i<n;i++){
    const k=(i+1)%n;
    tri.push(0,1+k,1+i,tail,tail-n+i,tail-n+k);
    for(let j=1;j<tail-n;j+=n)tri.push(j+i,j+k,j+i+n,j+k,j+k+n,j+i+n)
  }
  const g=new T.BufferGeometry(),colors=new T.Float32BufferAttribute(blue,3);
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',colors);
  g.setIndex(tri);g.computeVertexNormals();
  if(g.attributes.normal.getY(sideSection[160]+n/2)<0){
    for(let i=0;i<tri.length;i+=3)[tri[i],tri[i+1]]=[tri[i+1],tri[i]];
    g.setIndex(tri);g.computeVertexNormals();
  }
  g.computeBoundingBox();g.computeBoundingSphere();
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.698,metalness:.022,side:T.DoubleSide});
  const hull=new T.Mesh(g,mat),group=new T.Group();
  hull.name='V7 連續內甲與腹褶';group.add(hull);
  group.userData.saddles=[];
  // Hard outer valves. Smooth closed membrane beneath the pivots; each
  // valve has its own underside, rear bevel, rolled skirt and end caps.
  const cuts=[.018,.083,.159,.256,.348,.451,.559,.639,.725,.782,.851,.9,.949,.981];
  const plates=[];
  const arc=80,thetaArc=2.109;
  // local t, radial height, value, exposed pigment. Closed in section.
  const contour=[
    [0,-.056,.45,0],[.065,-.043,.45,0],[.151,-.011,.47,0],[.207,.012,.53,0],
    [.253,.037,.66,0],[.302,.061,.90,0],[.381,.093,1.02,.07],[.478,.122,1.08,.01],
    [.578,.142,1.07,.02],[.711,.165,1.06,.01],[.804,.168,.998,0],[.886,.184,1.01,0],
    [.941,.193,1.06,.1],[.973,.191,1.1,.27],[.992,.184,.998,.39],[1,.173,.864,.19],
    [1,.143,.64,.08],[.993,.127,.51,0],[.971,.112,.394,0],[.946,.105,.18,0],
    [.888,.098,.18,0],[.78,.088,.26,0],[.56,.047,.34,0],[.37,.002,.29,0],
    [.271,-.027,.24,0],[.19,-.059,.22,0],[.125,-.073,.22,0],[.025,-.072,.27,0]
  ];
  const J=contour.length;
  const joint=(i,a)=>{
   const t=cuts[i],b=.011+.989*smooth((t-.212)/.174),s=.30+.70*smooth((.99-t)/.24);
   // In plan each seam turns first around a high knuckle, then
   // sweeps back toward the stern. The offset fades before the terminal fan.
   const w=abs(a),cut=bell(w-1.12-.036*sin(i*.89),.18),lobe=bell(w-.628,.296);
   return t+s*b*((.016+.0082*cos(i*1.41))*bell(a,.571)+(.0243+.006*sin(i*.78))*lobe-(.015+.0048*cos(i*.909))*cut+.0059*cos(2.1*i+4*a)
       +.0141*bell(w-1.695,.279)-.0051*bell(w-1.424,.12))
  };
  const panelMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.65,metalness:.043,side:T.DoubleSide});
  for(let k=0;k<cuts.length-1;k++){
   const vertices=[],cols=[],idx=[];
   const phase=.951*k,mid=.5*(cuts[k]+cuts[k+1]);
   const pivot=V(0,spline(mid,4),skin(mid,0).p.z),scale=(.373+.627*smooth((.997-mid)/.204))*(k===0?.768:k===1?.91:1);
   const tailWeight=smooth((mid-.205)/.638),stepStrength=.006+.036*tailWeight;
   const hue=C([0x486664,0x526a62,0x446969,0x4b6c67,0x486966,0x48646b][k%6]);
   const bright=C(0x8b9879),basal=C(0x263e40),rim=C(0xb5ae7a);
   for(let j=0;j<=arc;j++){
    const a=thetaArc*(2*j/arc-1),end=smooth((abs(a)-1.672)/.437);
    const curr=joint(k,a),next=joint(k+1,a),reach=.0087*scale;
    const lo=curr-reach,hi=next+reach;
    // Posterior extremities of each section lean over the next leading margin.
    const plane=1-.452*end,lamella=.012*sin(a*8.45-phase)+.0057*cos(a*19.23+k*.87);
    const backbone=bell(a,.475),flute=bell(abs(a)-.93-.024*sin(k*3.7),.189);
    const lateral=bell(abs(a)-1.58,.271),notch=bell(abs(a)-1.248,.101);
    for(const [row,[f,rad,shade,edge]] of contour.entries()){
      const t=lo+(hi-lo)*f,aa=a+.011*flute*sin(6*f-phase);
      const wall=skin(t,aa).p,axis=V(sin(aa),cos(aa),0);
      // Leave the membrane and turn back inside it below the side pleura.
      // A swept secondary ridge runs beneath each marginal eave. It is
      // more developed at the small tail, where a flat return reads as rubber.
      const groove=bell(f-.799,.062),cap=smooth((f-.79)/.163);
      const calcite=stepStrength*(cap-.268*groove)*(.92+.08*cos(9*a+phase))*(1-.45*end);
      const prows=bell(a,.28)*(.023+.032*smooth((f-.67)/.28));
      const chamfer=bell(abs(a)-1.137,.326)*bell(f-.72,.188)*.021;
      const tooth=(.054+(k===0?.018:0))*(1-smooth(f/.165));const w=abs(a),facial=k<3?.34:1;
      const lamp=bell(w-.884-.048*sin(2.45*k)-.088*(f-.5),.246);
      const sill=bell(w-1.473+.121*sin(3.83*f+phase*.6),.307);
      const flank=bell(w-1.85,.156);
      const cheek=bell(w-1.245-.11*(f-.5),.12);
      const exposure=smooth((f-.191)/.241);
      const swell=facial*exposure*((.119*lamp+.107*sill+.062*flank-.027*cheek)*bell(f-.694,.38));
      const scallop=bell(w-.52-.058*sin(phase),.158)*bell(f-.663,.154);
      const shoulderBlade=bell(w-1.539+.128*(f-.45)+.025*sin(k),.143)*bell(f-.679,.183);
      const dorsal=(bell(w-.355,.2)*bell(f-.804,.16)*.073+scallop*(.136+.074*sin(k*.923))*facial+shoulderBlade*.114*facial)*exposure;
      const relief=((rad-tooth)*plane+swell+dorsal+prows*smooth((f-.2)/.33)+chamfer+calcite+.014*backbone+.015*flute+.021*lateral-.016*notch+lamella*.747)*scale-.068*end;
      const p=wall.clone().addScaledVector(axis,relief);
      // Trailing lateral scoops cast a real shadow over the gait belt.
      const fillet=.5+.5*sin(5.62*f+.322*k);
      const apron=smooth((k-.227)/3.2);
      const skirt=.119*smooth((k-3.08)/4.17)*(1-.41*smooth((k-8)/3));
      p.y-=end*(.072+apron*(.114+.104*bell(f-.643,.248)+fillet*.021)+skirt)*scale;
      // Mild drift at the protected, low brow. The outer surface extends
      // only where it is exposed; a curved scallop, not a flat nose shield.
      const scoop=(1-smooth((abs(a)-.46)/.979))*bell(f-.338,.168);
      if(k===0)p.z+=.083*scoop;
      const kline=.882+.102*cos(3.9*a+.573*k)+.039*sin(a*27.1-k*.88+f*3.114);
      const speck=.053*cos(147*t+6*a)*sin(a*58.61+27*t)+.036*sin(a*36+19*t);
      const scratch=bell(abs(a)-(.46+.024*sin(phase+f*4)),.041)*smooth((f-.219)/.3);
      const patina=.06*cos(7.2*phase+3*f+.56*a)+.137*flute+.065*lateral+.059*backbone;
      const tint=hue.clone().lerp(bright,clamp(patina)).lerp(basal,clamp(.78*end+.21*notch+.29*scratch));
      // Contact colour is baked in the receiving bevel, not on an
      // unrelieved surface. A little sediment catches the worn edges.
      const fingering=bell(abs(a)-1.433-.035*sin(4.36*f+phase),.058);
      tint.lerp(basal,.38*fingering);
      const lichen=smooth((f-.232)/.223)*(.89+.11*cos(50*f+a*16.1))*bell(w-1.422+.079*sin(phase+3.61*f),.091);
      const low=bell(w-1.194-.061*cos(k+f*3.211),.143)*bell(f-.568,.412);
      const scatter=.5+.5*sin(22.23*f+8*a+.47*k)*sin(43.18*a+7.5*f+.71*k);
      const mineral=bell(w-.776-.062*sin(7*f+k),.111)*smooth((f-.165)/.274);
      tint.lerp(C(0x102831),.541*low*facial).lerp(C(0x8fac91),.397*mineral*scatter);
      tint.lerp(C(0xb99455),.621*lichen*facial).lerp(C(0x1a393c),.37*flank*(1-f));
      tint.lerp(C(0xBFA57A),.39*(scallop+.719*shoulderBlade)*facial);tint.multiplyScalar(.914+.161*scatter+.17*lamp-.11*smooth((w-1.716)/.39));
      const contact=.363+.637*smooth((f-.184)/.314);
      const worn=(.143+edge*.68+.163*tailWeight)*smooth((f-.86)/.123);
      const bite=(1-(.21+.127*tailWeight)*groove)*(1+.17*tailWeight*cap);
      tint.lerp(rim,worn).multiplyScalar((kline+speck)*shade*contact*bite);
      if(k===0){
        bevel(p,a,row,tint);
        const chin=smooth((abs(a)-1.116)/.993);
        const z=p.z,fade=smooth((z-4.725)/.463);
        const launch=1.683-p.y;
        p.y+=.213*(launch+sqrt(launch*launch+.003))*fade;
        p.x*=1+.042*fade;
        tint.lerp(C(0x1b312f),.26*chin*fade);
        // Extend only the two side walls. This bijective sweep follows the
        // first valve without adding a bridge across the open underside.
        const collar=smooth((1.536-p.y)/.316),run=smooth((p.z-4.683)/.514);
        p.y-=(.163+.561*run+.037*bell(p.z-4.971,.203))*collar;
        const broad=smooth((1.683-p.y)/.862);
        const brim=.985+.431*(abs(p.x)-.47)-abs(p.x);
        const spread=brim*broad;
        p.x+=Math.sign(p.x)*spread;
        tint.lerp(C(0x566d60),.23*broad*(.67+.19*cos(6.33*f)));
        tint.lerp(C(0xb3905a),.19*broad*bell(abs(a)-2.063,.028));
        tint.multiplyScalar(.92+.08*cos(53.5*p.y+1.31*f)*broad+.08*(1-broad));

      }
      vertices.push(...p.sub(pivot).toArray());cols.push(...tint.toArray());
    }
   }
   for(let j=0;j<arc;j++)for(let b=0;b<J;b++){
     const i=j*J+b,n=j*J+(b+1)%J;idx.push(i,i+J,n,n,i+J,n+J)
   }
   // The end profile bends in 3-D, so use short ruled facets, never a
   // triangulation across the entire flattened end. Keep vertex order.
   function bridge(a,b,c){idx.push(a,b,c,arc*J+c,arc*J+b,arc*J+a)}
   let high=0,low=J-1;
   for(;high<15||low>16;){
     if(high<15&&(low===16||contour[high+1][0]<=contour[low-1][0])){
      bridge(high,high+1,low);high++
     }else{
      bridge(high,low-1,low);low--
     }
   }
   const geom=new T.BufferGeometry();
   geom.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
   geom.setAttribute('color',new T.Float32BufferAttribute(cols,3));
   geom.setIndex(idx);geom.computeVertexNormals();
   if(geom.attributes.normal.getY(arc/2*J+9)<0){
      for(let i=0;i<idx.length;i+=3)[idx[i],idx[i+1]]=[idx[i+1],idx[i]];
      geom.setIndex(idx);geom.computeVertexNormals()
   }
   geom.computeBoundingBox();geom.computeBoundingSphere();
   const mesh=new T.Mesh(geom,panelMat);mesh.name=k<3?'額甲 '+(k+1):'外覆甲片 '+(k-2);mesh.position.copy(pivot);
   const plate={mesh,pivot,scale,mid,arc,J,thetaArc,k,phase,lo:cuts[k],hi:cuts[k+1]};
   group.add(mesh);plates.push(plate)
  }

  // Lens bezels are bound to the actual cropped hard plates, not the
  // body membrane. Each recess follows the local surface of its parent.
  function plateSite(panel,a,f) {
    const u=clamp((a/panel.thetaArc+1)/2)*panel.arc;
    const j=min(panel.arc-1,Math.floor(u)),v=u-j;
    let k=1;while(k<15&&contour[k][0]<f)k++;
    const r=clamp((f-contour[k-1][0])/(contour[k][0]-contour[k-1][0]));
    const attr=panel.mesh.geometry.attributes.position;
    const left=(h)=>V().fromBufferAttribute(attr,j*panel.J+h);
    const right=(h)=>V().fromBufferAttribute(attr,(j+1)*panel.J+h);
    const p=left(k-1),q=right(k-1),s=left(k),t=right(k);
    return (r+v<=1)?p.clone().multiplyScalar(1-r-v).addScaledVector(q,v).addScaledVector(s,r):
          t.clone().multiplyScalar(r+v-1).addScaledVector(q,1-r).addScaledVector(s,1-v);
  }
  function lens(k,angle,along,w,h,tilt,side){
    const panel=plates[k],a=side*angle,f=along;
    const site=(a,f)=>plateSite(panel,a,f);
    const anchor=site(a,f),u=site(a+.023,f).sub(site(a-.023,f)).multiplyScalar(1/.046);
    const v=site(a,f+.032).sub(site(a,f-.032)).multiplyScalar(1/.064);
    const n=u.clone().cross(v).normalize();
    if(n.dot(V(sin(a),cos(a),0))<0)n.negate();
    const count=40;
    const verts=[],base=[],signal=[],faces=[],mask=[],wall=[];
    const C0=C(0x294249),C1=C(0x64776a),C2=C(0x94865b);
    const steps=[[1.35,-.306],[1.28,.007],[1.151,.138],[1.044,.082],[1.004,.02],[.966,.084],[.871,.232],[.696,.365],[.47,.454],[.281,.503],[.128,.527],[0,.53]];
    const bands=steps.length,denomU=u.length(),denomV=v.length();
    const st=sin(tilt*side),ct=cos(tilt*side);
    const under=V();
    function colour(I,x,y,r,red){
       if(I<5)return [C0,C0.clone().lerp(C1,.217),C1.clone().lerp(C2,.251-.124*y),C0,C0.clone().multiplyScalar(.28)][I];
       const highlight=red?0xffb088:0x7de4d4,deep=red?0x722033:0x103955,light=red?0xfd434f:0x27a5c4;
       const sky=.5+.5*cos(2.2*x-.38);
       const c=C(deep).lerp(C(light),clamp(.66-.325*x+.17*sky)).lerp(C(highlight),.61*bell(x-.47,.35)*bell(y,.83));
       const glint=.87*bell(x+.356,.181)*bell(y+.294,.27)+.48*bell(x+.164,.091)*bell(y-.193,.166);
       return c.lerp(C(0xe2ffff),glint).multiplyScalar(1-.66*smooth((r-.761)/.226))
    }
    for(const [I,[r,d]] of steps.entries()){
     const m=I===bands-1?1:count;
     for(let j=0;j<m;j++){
       const t=tau*j/count,xd=cos(t)*r,yd=sin(t)*r;
       const dx=(xd*w*ct-yd*h*st),dy=(xd*w*st+yd*h*ct);
       const p=site(a+dx/denomU,f+dy/denomV).addScaledVector(n,d*h);
       if(I===0)under.addScaledVector(p,1/count);
       if(I>=5)mask.push(verts.length/3);
       if(I===1)wall.push(verts.length/3);
       verts.push(...p.toArray());base.push(...colour(I,xd*side,yd,r,false).toArray());signal.push(...colour(I,xd*side,yd,r,true).toArray());
     }
    }
    const foot=verts.length/3;verts.push(...under.toArray());base.push(...C0.toArray());signal.push(...C0.toArray());
    for(let i=0;i<count;i++){
      const j=(i+1)%count;
      faces.push(foot,j,i);
      for(let k=0;k<bands-1;k++){
        const s=k*count;
        if(k===bands-2)faces.push(s+i,s+j,foot-1);else faces.push(s+i,s+j,s+i+count,s+j,s+j+count,s+i+count)
      }
    }
    const g=new T.BufferGeometry(),c=new T.Float32BufferAttribute(base,3);
    g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('color',c);g.setIndex(faces);g.computeVertexNormals();
    if(V().fromBufferAttribute(g.attributes.normal,foot-1).dot(n)<0){
      for(let i=0;i<faces.length;i+=3)[faces[i],faces[i+1]]=[faces[i+1],faces[i]];
      g.setIndex(faces);g.computeVertexNormals()
    }
    g.computeBoundingSphere();
    const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.33,metalness:.067,side:T.DoubleSide}));
    mesh.name='汐窗 '+(optics.length+1);
    panel.mesh.add(mesh);optics.push({mesh,k,anchor,base,signal,c,mask,wall,side,f,a});eyeStation.push(mix(panel.lo,panel.hi,f));
  }
  // Paired biological sensors on two arches of our independent tidebeast.
  // Crown sensors are single; median streaks are merely specular highlights.
  lens(1,0,.487,.183,.157,.06,1);lens(2,0,.541,.201,.155,-.045,1);
  for(const side of [-1,1])for(const arr of [
    [1,.579,.466,.225,.184,-.118],[1,1.032,.546,.196,.153,.178],
    [2,.436,.486,.227,.175,-.154],[2,.827,.481,.205,.169,.188],
    [2,1.219,.449,.171,.144,.232],[2,1.914,.505,.131,.112,-.203]
  ])lens(...arr,side)
  // The plated tidebeast has two offset fans of calcified, recurved
  // hydrofoils. Free tip locations and stagger are deliberately independent.
  const fins=[];
  function foil(k,a,along,height,sweep,width,twist){
    const panel=plates[k],s=plateSite(panel,a,along);
    const ui=plateSite(panel,a+.025,along).sub(plateSite(panel,a-.025,along)).normalize();
    const vi=plateSite(panel,a,along+.034).sub(plateSite(panel,a,along-.034)).normalize();
    const normal=ui.clone().cross(vi).normalize();
    if(normal.y<0)normal.negate();
    const P=[],CO=[],ID=[],M=14;
    const matt=C(0x345651),warm=C(0x9ead86),tip=C(0xd6b87a);
    const scales=[[0,.61],[.11,.93],[.21,1],[.325,.82],[.49,.55],[.67,.365],[.839,.213],[.97,.055],[1,.012]];
    for(const [r,[t,mag]] of scales.entries()){
       const z=s.clone().addScaledVector(normal,-.08+(height+.08)*t**.892)
         .addScaledVector(ui,twist*t*t).addScaledVector(vi,sweep*(t**1.446-.147));
       for(let i=0;i<M;i++){
          const theta=tau*i/M,base=width*mag,profile=.93+.075*cos(3*theta+2.14*t);
          const w=z.clone().addScaledVector(ui,.675*base*profile*sin(theta))
                    .addScaledVector(vi,1.147*base*profile*cos(theta));
          P.push(...w.toArray());
          const shade=matt.clone().lerp(warm,.67*smooth((t-.165)/.727)).lerp(tip,.81*smooth((t-.689)/.258));
          CO.push(...shade.multiplyScalar(.8+.146*cos(2*theta)+.066*sin(3*theta+.6)).toArray());
          const l=r*M+i,n=r*M+(i+1)%M;
          if(r>0)ID.push(l-M,l,n-M,n-M,l,n)
       }
    }
    const end=(scales.length-1)*M;
    for(let i=1;i<M-1;i++)ID.push(0,i,i+1,end,end+i+1,end+i);
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(CO,3));g.setIndex(ID);g.computeVertexNormals();g.computeBoundingSphere();
    const mesh=new T.Mesh(g,panelMat);mesh.name='礁鰭 '+(k+1);
    panel.mesh.add(mesh);fins.push({mesh,k,root:s,M,end})
  }
  for(const f of [[2,.213,.717,.231,.11,.088,.043],[3,-.065,.66,.375,.216,.116,-.019],
    [4,.142,.72,.196,.287,.151,.037],[5,-.2,.731,.187,.253,.124,-.036],[6,.039,.689,.227,.26,.121,.041],
    [7,-.132,.618,.134,.18,.094,-.018],[8,.188,.681,.175,.197,.092,.019],
    [9,-.011,.602,.142,.174,.086,-.037],[10,.088,.713,.164,.166,.097,.042],[11,-.104,.613,.124,.158,.087,-.044]
  ])foil(...f)

  group.userData.saddles=optics.map(o=>[...o.anchor.clone().add(plates[o.k].pivot).toArray(),o.f,o.a]);
  const setAlert=v=>{
    const t=clamp(+v);
    for(const {mask,base,signal,c} of optics){
      for(const i of mask)for(let j=i*3;j<i*3+3;j++)c.array[j]=mix(base[j],signal[j],t);
      c.needsUpdate=true
    }
  }

  return {group,setAlert,fins,optics,eyeStation,plates,sources:[
    {label:'UK Anime｜設定圖跨頁書影 50–51，非正投影',url:'https://www.uk-anime.net/articles/Nausica%C3%A4,_a_hopeful_memory.html'},
    {label:'VIZ｜英文版書目；試讀非該跨頁',url:'https://www.viz.com/manga-books/art-book/nausicaa-of-the-valley-of-the-wind/product/5881'},
   {label:'官方 039｜側面受遮擋的小型個體',url:'https://www.ghibli.jp/gallery/nausicaa039.jpg'},
   {label:'廣島展主辦單位｜展覽裝置，第三頁',url:'https://www.htv.jp/assets/aboutpress/aboutpress-pdf-1225.pdf#page=3'},{label:'千值練初版｜實體可動模型 B、E、H，非電影畫格',url:'https://sen-ti-nel.co.jp/items/nausicaa-king-insect/'},
   {label:'氣氛與警戒色參考｜劇照 044',url:'https://www.ghibli.jp/gallery/nausicaa044.jpg'},
   {label:'平靜藍光參考｜劇照 046',url:'https://www.ghibli.jp/gallery/nausicaa046.jpg'},
   {label:'GKIDS｜僅定位預告，未據影格設計步態',url:'https://www.youtube.com/watch?v=zaskbIZtfxQ'}]};
}

