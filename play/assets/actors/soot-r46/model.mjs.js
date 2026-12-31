export const TIME=8;
export function createModel(T){
 const scene=new T.Group(),figure=new T.Group(),stage=new T.Group();scene.add(figure,stage);
 const V=(x,y,z)=>new T.Vector3(x,y,z), mat=(c)=>new T.MeshStandardMaterial({color:c,roughness:.9,side:T.DoubleSide});
 const carbon=mat(0x151817),rim=mat(0x222925),shadow=mat(0x0e1211),soft=mat(0x333533),eye=mat(0xf6ebdc),pupil=mat(0x202321),wood=mat(0x6b4f39),pink=mat(0xd7819b),orange=mat(0xe19051),green=mat(0x85b27b);
 const sphere=new T.SphereGeometry(1,22,14);
 function mesh(g,n,geo,m){const o=new T.Mesh(geo,m);o.name=n;g.add(o);return o}
 function ell(g,n,p,s,m){const o=mesh(g,n,sphere,m);o.position.set(...p);o.scale.set(...s);return o}
 function joint(g,n){const o=new T.Group();o.name=n;g.add(o);return o;}
 const color=Array.from({length:4},(_,i)=>new T.Color([0x141a16,0x272b29,0x344036,0x1a201d][i]));
 const hairy=new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide});
 function bristles(seed){
  const data=[],cc=[],ga=Math.PI*(3-Math.sqrt(5)),fib=680;
  for(let i=0;i<fib;i++){
   const y=1-2*(i+.5)/fib,k=i*ga+seed*.14,r=Math.sqrt(1-y*y),n=V(Math.cos(k)*r,y,Math.sin(k)*r),bump=Math.sin(i*19.19+seed)*.065;
   const p=n.clone().multiplyScalar(.81+bump),s=n.clone().multiplyScalar(.97+bump+Math.pow((Math.sin(i*8.133+seed)+1)/2,1.8)*.22),axis=Math.abs(y)>.85?V(1,0,0):V(0,1,0),t=n.clone().cross(axis).normalize().multiplyScalar(.025);
   const t2=t.clone().cross(n).normalize().multiplyScalar(.021);
   for(const a of [t,t2]){const c=color[i%4];for(const v of [p.clone().add(a),s.clone().add(V(.053,.024,-.038)),p.clone().sub(a)]){data.push(v.x,v.y,v.z);cc.push(c.r,c.g,c.b);}}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(data,3));g.setAttribute('color',new T.Float32BufferAttribute(cc,3));g.computeVertexNormals();return g;
 }
 const ground=mesh(stage,'鍋爐房落腳板',new T.CylinderGeometry(5.5,5.5,.09,64),wood);ground.position.y=-.071;stage.visible=true;
 function rod(g,name,m,r){
  const x=mesh(g,name,new T.CylinderGeometry(r,r*.92,1,9),m);
  return (a,b)=>{const delta=b.clone().sub(a);x.position.copy(a).addScaledVector(delta,.5);x.scale.y=delta.length();x.quaternion.setFromUnitVectors(V(0,1,0),delta.normalize());};
 }
 function sugar(m){
  const g=joint(figure,'金平糖');ell(g,'糖心',[0,0,0],[.23,.22,.22],m);
  for(const p of [[0,1,0],[0,-1,0],[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[.7,.7,0],[0,.7,.7],[0,-.7,-.7],[-.7,0,.7]])ell(g,'糖粒',p.map(x=>x*.203),[.095,.09,.09],m);
  return g;
 }
 const actors=[];
 for(let i=0;i<3;i++){
  const g=joint(figure,'煤炭精靈 '+(i+1)),body=joint(g,'柔軟煤球');
  const f=mesh(body,'不規則黑絨',bristles(i*17+3),hairy);f.scale.set(.768,.718,.701);
  ell(body,'炭心',[0,0,0],[.695,.64,.649],i===1?shadow:carbon);
  for(const s of [-1,1]){
   const x=s*.245+(i===2?.044:0), y=.138+(s===1?.08:0);
   ell(body,'米白橢圓眼',[x,y,.586],[.188,.237-(i===1?.035:0),.086],eye);
   ell(body,'眼珠',[x+.055,y+.003,.668],[.048,.057,.014],pupil);
  }
  const extrem=[];
  for(const s of [-1,1]){
   const hand=joint(g,'手掌 '+s);
   for(let j=0;j<3;j++){const x=s*(j+1)*.036;ell(hand,'手指',[x,.027*j,0],[.075,.018,.018],rim).rotation.z=s*(j-.9)*.34}
   const shoe=ell(g,'腳尖',[0,0,0],[.111,.05,.15],rim);
   extrem.push({s,hand,shoe,a:rod(g,'上臂',rim,.040),b:rod(g,'前臂',soft,.033),c:rod(g,'大腿',rim,.042),e:rod(g,'小腿',soft,.039)});
  }
  const sweet=sugar([pink,orange,green][i]);g.add(sweet);actors.push({g,body,extrem,sweet});
 }
 function pose(t=0,{rest=false}={}){
  for(let i=0;i<actors.length;i++){
   const {g,body,extrem,sweet}=actors[i],p=rest?0:t*2*Math.PI/TIME+i*1.12,a=2*p;
   g.position.set((i-1)*1.78+.14*Math.sin(p),0,.22*Math.cos(p));
   g.rotation.y=.31+.20*Math.sin(p+i);
   const lift=.09*(1-Math.cos(a*2)),y=.95+lift;
   body.position.set(.044*Math.sin(a),y,0);body.scale.y=1+.043*Math.sin(a*2);body.rotation.z=.092*Math.sin(a);
   const sugaryX=[-.49,.06,.42][i]+.07*Math.sin(a);sweet.position.set(sugaryX,y+.71+.07*Math.cos(a),.69);sweet.rotation.set(.21*p,.50*p,-.33*p);
   extrem.forEach(({s,hand,shoe,a:ra,b:rb,c,e})=>{
    const shoulder=V(s*.53,y+.007,.072),elbow=V(s*.89,y-.15+.11*Math.sin(a+s),.20),end=V(s*.165+sugaryX,y+.61+.07*Math.cos(a),.66);
    ra(shoulder,elbow);rb(elbow,end);hand.position.copy(end);hand.rotation.z=-s*.21;
    const h=a+(s>0?0:Math.PI), ankle=V(s*.31,.048+.19*Math.max(0,Math.sin(h)),.29*Math.cos(h));
    const hip=V(s*.31,y-.40,-.022),knee=V(s*.40,y-.61,ankle.z*.38+.083);
    c(hip,knee);e(knee,ankle);shoe.position.copy(ankle);shoe.position.z+=.048;
   });
  }
  scene.updateMatrixWorld(true);
 }
 pose(0,{rest:true});return {group:scene,stage,figure,pose,TIME,actors};
}
export const viewPresets={work:[.40,.19,3.7,.91,0],front:[0,.08,3.58,.86,0],side:[1.2,.17,2.93,.90,0],rear:[2.52,.23,3.75,.92,0],face:[.27,.10,1.21,1.19,.17],hands:[.39,.14,1.44,.66,.11]};
export function camera(T,c,key='work',aspect=1,oy=0,op=0,mul=1){
 const [p,e,width,y,z]=viewPresets[key],a=p+oy,b=Math.max(-1.0,Math.min(1.21,e+op)),s=width*mul;
 c.left=-s;c.right=s;c.top=s/aspect;c.bottom=-s/aspect;const centre=new T.Vector3(0,y,z);
 c.position.set(Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b)).multiplyScalar(16).add(centre);c.lookAt(centre);c.updateMatrixWorld();c.updateProjectionMatrix();return c;
}
