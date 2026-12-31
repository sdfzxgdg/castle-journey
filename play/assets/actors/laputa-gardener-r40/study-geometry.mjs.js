// Recovered project-local 3d study shell, not the approved video's rig. Source SHA 2957351367a20fb130a5119ae76ce4b420d3533ed5fedeac0f3f42140b751984.
export function seedGardenerGeometry(T, flower=false, high=false){
const {PI,sin,cos}=Math;
const group=new T.Group(), color=(s)=>new T.MeshStandardMaterial({color:s,roughness:.89,metalness:.04});
const shell=color('#777865'), shade=color('#51574a'),bronze=color('#8b8265');
const green=color('#597644'),petal=color('#deb5c6'), pollen=color('#dec98b');
function obj(n,g,m,p=[0,0,0],parent=group){const a=new T.Mesh(g,m);a.name=n;a.position.set(...p);parent.add(a);return a;}
function ell(n,p,v,m,parent=group){const a=obj(n,new T.SphereGeometry(1,high?20:12,high?12:8),m,p,parent);a.scale.set(...v);return a;}
function profile(n,profile,m,parent=group,N=high?38:23,K=high?36:26){
 const pos=[],ind=[];let idx=0;
 for(let l=0;l<=N;l++){const t=l/N,y=profile[0][0]+(profile.at(-1)[0]-profile[0][0])*t;
  while(idx<profile.length-2&&y>profile[idx+1][0])idx++;
  const a=profile[idx],b=profile[idx+1],p=profile[Math.max(0,idx-1)],q=profile[Math.min(profile.length-1,idx+2)],delta=b[0]-a[0],x=(y-a[0])/delta,x2=x*x,x3=x*x*x;
  const val=(j)=>{let u=(b[j]-p[j])/(b[0]-p[0]),v=(q[j]-a[j])/(q[0]-a[0]);if((b[j]-a[j])*(a[j]-p[j])<=0&&idx>0)u=0;if((b[j]-a[j])*(q[j]-b[j])<=0&&idx<profile.length-2)v=0;return (2*x3-3*x2+1)*a[j]+(x3-2*x2+x)*u*delta+(-2*x3+3*x2)*b[j]+(x3-x2)*v*delta;};
  for(let j=0;j<=K;j++){const th=2*PI*j/K;pos.push(val(1)*sin(th),y,val(3)+val(2)*cos(th));}}
 for(let i=0;i<N;i++)for(let j=0;j<K;j++){const a=i*(K+1)+j,b=a+K+1;ind.push(a,a+1,b,a+1,b+1,b);}
 // Close end rings for the underside study; preserve the approved outside sample positions.
 for(let end of [0,1]){
   const k=end*N*(K+1),center=pos.length/3;
   pos.push(0,pos[3*k+1],profile[end?profile.length-1:0][3]);
   for(let i=0;i<K;i++)pos.push(...pos.slice(3*(k+i),3*(k+i)+3));
   for(let i=0;i<K;i++){
     const d=center+1+i,e=center+1+(i+1)%K;
     if(end)ind.push(center,d,e);else ind.push(center,e,d);
   }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ind);g.computeVertexNormals();return obj(n,g,m,[0,0,0],parent);}
function stroke(n,ps,w,m,parent=group,N=20){return obj(n,new T.TubeGeometry(new T.CatmullRomCurve3(ps.map(v=>new T.Vector3(...v))),Math.min(N,high?N:35),w,high?7:5,false),m,[0,0,0],parent);}

 group.name='Gardener study geometry, retessellated'; const chains={legs:[],arms:[]},parts={};
 const hcol=color('#848266'), slab=color('#999275'), recess=color('#373d34'),dark=color('#191f20'),deep=color('#363a34'),red=color('#7a3f31');
 parts.chest=profile('胸殼',[[2.017,.012,.014,.016],[2.035,.214,.201,.013],[2.069,.259,.225,.019],[2.214,.387,.307,.032],[2.444,.496,.38,.032],[2.655,.532,.407,.021],[2.782,.529,.383,.007],[2.899,.476,.339,.004],[2.962,.406,.291,-.012],[3.006,.294,.222,-.021],[3.032,.089,.086,-.02],[3.036,.011,.009,-.02]],shell);
 const hoop=Array.from({length:51},(_,i)=>[.534*sin(i*PI/25),2.682,.022+.407*cos(i*PI/25)]);stroke('胸縫',hoop,.0055,shade,group,90);
 profile('腰',[[1.876,.127,.12,0],[1.947,.146,.154,0],[2.03,.137,.14,0],[2.075,.099,.102,.002]],shade);
 parts.pelvis=profile('骨盆',[[1.582,.014,.017,.027],[1.608,.117,.132,.012],[1.642,.171,.171,.017],[1.724,.226,.197,.01],[1.86,.239,.198,.003],[1.923,.222,.18,0],[1.95,.175,.149,0],[1.954,.012,.012,.003]],hcol);
 ell('腹蓋',[0,1.855,.188],[.061,.073,.018],shell);
 for(let s of [-1,1]){
  const panel=ell('胸側甲',[s*.272,2.645,.370],[.082,.188,.049],hcol);panel.rotation.order="YXZ";panel.rotation.y=s*.42;panel.rotation.x=-.08;
  const inset=ell('胸側接合',[s*.27,2.641,.365],[.084,.190,.037],shade);inset.rotation.y=s*.42;
  ell('圓肩',[s*.557,2.829,-.002],[.103,.118,.117],hcol);
 }
 ell('小紋記',[0,2.776,.399],[.028,.032,.013],red).rotation.x=-.36;
 profile('頸',[[3.005,.096,.092,-.012],[3.035,.09,.09,-.007],[3.056,.065,.069,-.004],[3.127,.048,.046,0],[3.205,.05,.051,0],[3.217,.073,.076,0]],shade);
 const head=new T.Group();head.position.set(0,3.167,0);head.name='neck-gimbal';parts.head=head;group.add(head);head.rotation.set(flower?.178:.009,flower?-.195:.012,flower?.043:.008);
 profile('頭殼',[[-.032,.014,.014,.005],[-.03,.134,.134,-.006],[-.017,.153,.151,-.01],[.044,.154,.153,-.016],[.132,.154,.151,-.021],[.198,.141,.145,-.022],[.249,.117,.124,-.018],[.299,.073,.081,-.014],[.328,.033,.031,-.012],[.331,.002,.002,-.011]],shell,head,high?34:21,high?42:28);
 const pad=ell('面甲座',[0,.091,.107],[.147,.099,.067],bronze,head);pad.rotation.z=.19;
 const frontal=new T.Shape();frontal.moveTo(-.155,.078);frontal.bezierCurveTo(-.155,.123,-.126,.137,-.072,.141);frontal.bezierCurveTo(.007,.147,.036,.212,.091,.201);frontal.bezierCurveTo(.129,.193,.152,.156,.151,.119);frontal.bezierCurveTo(.145,.044,.114,.026,.039,.025);frontal.bezierCurveTo(-.087,.021,-.154,.02,-.155,.078);
 function joined(){
   const rim=frontal.getPoints(high?22:10),N=rim.length-1,rs=[.0001,.29,.52,.72,.90,.97,.995,1.021,1.035,1.04,1.025,.99,.97,.86];
   const p=[],f=[];
   for(let i=0;i<rs.length;i++){
     const r=rs[i],dd=i<=6?.003*(1-r*r):[-.001,-.003,-.006,-.010,-.018,-.037,-.065][i-7];
     for(let j=0;j<N;j++){
       const x=(rim[j].x-.008)*r+.008,y=(rim[j].y-.097)*r+.097,z=.194-1.46*x*x+.044*y+dd;
       p.push(x,y,z);
       if(i){const a=(i-1)*N+j,b=(i-1)*N+(j+1)%N,c=a+N,d=b+N;f.push(a,b,c,b,d,c)}
     }
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(f);g.computeVertexNormals();return g;
 }
 obj('面甲',joined(),slab,[0,0,-.003],head);
  for(let [x,y,r] of [[-.091,.086,.029],[.073,.126,.046]]){
   const z=.194-1.46*x*x+.044*y;
   const ring=obj('視窗環',new T.TorusGeometry(r,.0045,high?10:6,high?32:20),deep,[x,y,z+.0006],head);ring.rotation.y=x*2.8;
   for(let [radius,h,c] of [[1,.0007,recess],[.79,.003,dark],[.61,.0045,shade],[.48,.006,dark]]){
     const disc=ell('視窗痕',[x+(h-.001)*x*3,y,z+h],[r*radius,r*radius,.005],c,head);disc.rotation.y=x*2.8;
   }
   ell('反射',[x-.007,y+.009,z+.011],[.004,.003,.002],slab,head);
 }
 for(let [x,y,r] of [[-.012,.066,.009],[-.014,.116,.009],[.04,.024,.015]])ell('面甲孔',[x,y,.195-1.46*x*x+.044*y],[r,r,.004],dark,head);
 function sec(name,v,u,ra,rb,col,depth=.91,bend=0){let a=new T.Vector3(...v),b=new T.Vector3(...u),d=b.clone().sub(a),len=d.length(),m=profile(name,[[0,ra*.7,ra*.7*depth,0],[len*.024,ra*.943,ra*.943*depth,0],[len*.072,ra,ra*depth,0],[len*.42,(ra+rb)*.509,(ra+rb)*.509*depth,0],[len*.888,rb,rb*depth,0],[len*.962,rb*.96,rb*.96*depth,0],[len,rb*.80,rb*.80*depth,0]],col,group,high?11:6,high?17:12);
 m.position.copy(a);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());m.rotateY(bend);return m;}
 function chain(arr,name,rds,dep,cl=shell){const segments=[],bearing=[];for(let j=0;j<arr.length-1;j++){
   let A=new T.Vector3(...arr[j]),B=new T.Vector3(...arr[j+1]),a=A.clone().lerp(B,.018).toArray(),b=A.clone().lerp(B,.982).toArray();
   segments.push(sec(name+'甲',a,b,rds[j],rds[j+1],cl,dep));
   if(j>0)bearing.push(ell(name+'縫',arr[j],[rds[j]*.89,rds[j]*.73,rds[j]*dep*.84],shade));
 }return {segments,bearing};}
 for(let s of [-1,1]){
 const leg=[[.171,1.653,-.014],[.236,1.37,.006],[.257,1.089,.044],[.252,.783,.047],[.215,.453,.003],[.155,.197,-.029]].map(([x,y,z])=>[s*x,y,z]);
 const info=chain(leg,'腿',[.106,.126,.13,.123,.103,.089],.915);const joint=ell('髖',leg[0],[.083,.106,.11],shade);const footBegin=group.children.length;
 const foot=profile('足',[[0,.076,.151,.067],[.013,.119,.197,.08],[.044,.133,.209,.084],[.097,.123,.195,.063],[.143,.115,.155,.03],[.189,.096,.105,-.025],[.208,.09,.079,-.029]],shell,group,high?23:15,high?26:18);
 foot.position.x=s*.159;foot.rotation.y=s*.145;
 ell('踝',[.156*s,.2,-.03],[.092,.073,.093],shade);
 stroke('足橫痕',[[s*.16-.087,.095,.199],[s*.16,.135,.163],[s*.16+.093,.095,.194]].map(([x,y,z])=>[x+s*.025,y,z]),.005,shade);
 stroke('足趾痕',[[s*.196,.012,.279],[s*.197,.055,.291],[s*.18,.128,.178]],.005,shade);
 chains.legs.push({s,points:leg,...info,joint,feet:group.children.slice(footBegin)});
 }
 for(let s of [-1,1]){
   const give=flower&&s<0,coords=(give?
    [[.606,2.808,.012],[.702,2.527,.055],[.774,2.253,.171],[.868,2.003,.328],[.983,1.794,.536],[1.14,1.61,.758],[1.314,1.49,.988],[1.508,1.424,1.226],[1.706,1.391,1.469]]:
    [[.616,2.819,.006],[.696,2.55,-.015],[.757,2.26,-.016],[.815,1.966,-.001],[.862,1.655,.033],[.9,1.354,.079],[.928,1.041,.13],[.943,.735,.168],[.946,.434,.189]]).map(([x,y,z])=>[s*x,y,z]); 
   const info=chain(coords,'臂',[.089,.129,.134,.14,.144,.143,.137,.126,.094],.917);const handBegin=group.children.length;
   const ww=new T.Vector3(...coords[8]),dir=ww.clone().sub(new T.Vector3(...coords[7])).normalize();
   let U=give?new T.Vector3(.78,0,.625).normalize():new T.Vector3(1,-.09*s,0).normalize(),D=give?new T.Vector3(-.627,.01,.779).normalize():new T.Vector3(.086*s,-.996,.01).normalize(),N=new T.Vector3().crossVectors(D,U).normalize();
   function v(x,d,n){return ww.clone().addScaledVector(U,x).addScaledVector(D,d).addScaledVector(N,n).toArray()}
   function palm(x,d,n,rx,rd,rn,c){const a=ell('掌',v(x,d,n),[rx,rd,rn],c);a.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(U,D.clone().negate(),N));}
   palm(0,.027,0,.099,.096,.086,bronze);palm(0,.103,.003,.132,.126,.069,hcol);
   const lengths=[.181,.22,.21,.176];for(let j=0;j<4;j++){
     const u=(j-1.5)*.057,L=lengths[j],tip=give?.088:.050;
     const path=[v(u,.152,.004),v(1.065*u,.193+L*.25,.010),v(u*1.114,.188+L*.65,.031),v(u*1.1,.19+L,tip*(1-.132*Math.abs(j-1)))];
     chain(path,'指',[.027,.027,.0245,.018],.95,hcol);ell('指端',path[3],[.018,.018,.018],hcol);
   }
   const th=[v(-s*.073,.037,0),v(-s*.126,.106,.023),v(-s*.148,.174,.052),v(-s*.142,.207,.096)];chain(th,'拇指',[.034,.034,.029,.022],.96,hcol);ell('拇尖',th[3],[.023,.022,.022],hcol);
   if(give){
     const B=v(-.020,.367,.056);
     stroke('莖',[B,v(-.023,.39,.103),v(-.031,.404,.143)],.004,green);
     for(let j=0;j<5;j++){let t=j*2*PI/5,stem=ell('花',v(-.031+.02*cos(t),.404+.02*sin(t),.150+.003*sin(t)),[.019,.014,.014],petal);stem.rotation.y=-t;stem.rotation.z=.26*cos(t)}
     ell('花心',v(-.031,.404,.161),[.012,.009,.012],pollen);
   }
   chains.arms.push({s,points:coords,...info,hand:group.children.slice(handBegin)});
 }

return {group,parts,chains,material:{green,petal,pollen,shell,hcol}};
}
