// Derived from the 72 studio. The fitted hands and cloth are authored here.
import {fitting77} from './brim77.mjs.js'
import {corner77,liftGrip77,pinch77} from './hem-grasp77.mjs.js'
import {Motions} from './poses.mjs.js'
import {coatPalm77} from './coat-hand77.mjs.js'
import {sideLight} from './actor.mjs.js'
import * as T from '../vendor/three.module.min.js'
import {velvetNormals,neckFacing} from './collar77.mjs.js'
// Sample Blender's fitting maps in garment coordinates, with a wrapped centre seam.
function patternDelta(grid,angle,t,out){
 const [w,h,d]=grid,L=w*(angle/(2*Math.PI)%1+1)%w,y=Math.max(0,Math.min(1,t))*h
 const i=Math.floor(L),j=Math.min(h-1,Math.floor(y)),x=L-i,b=y-j,l=j*w+i,r=j*w+(i+1)%w
 for(let k=0;k<3;k++)out[k]=((1-x)*d[l][k]+x*d[r][k])*(1-b)+((1-x)*d[l+w][k]+x*d[r+w][k])*b
 return out
}
function sewHands(T,model,rig){
 const cuffs=[]
 for(const m of model.children){
  if(!m.name.includes('Gathered sleeves'))continue
  const p=m.geometry.attributes.position
  cuffs.push([p,p.array.slice(),m.name.includes('Linen')])
 }
 const skin=new T.ShaderMaterial({vertexColors:true,vertexShader:`
 varying vec3 norm,view,dye;void main(){dye=color;vec4 p=modelViewMatrix*vec4(position,1.);norm=normalMatrix*normal;view=-p.xyz;gl_Position=projectionMatrix*p;}`,fragmentShader:`
 varying vec3 norm,view,dye;void main(){vec3 N=normalize(norm);vec3 c=vec3(.98,.56,.31);c*=.54+.46*smoothstep(.0,.38,abs(dot(N,normalize(view))));gl_FragColor=vec4(c*dye,1.);
 #include <colorspace_fragment>
 }`})
 const clay=new T.MeshStandardMaterial({side:T.DoubleSide,color:0xded4c8}),players=[]
 for(const s of [-1,1]){
  const k=s>0?'L':'R',palm=new T.Group()
  palm.matrixAutoUpdate=false;model.add(palm)
  players.push({k,s,palm,hand:coatPalm77(T,palm,s,skin)})
 }
 return function fingers(cue,gray){
  const clamp=t=>Math.min(1,Math.max(t,0)),ease=t=>{t=clamp(t);return t*t*(3-2*t)}
  for(const [p,src,cuff] of cuffs){
    for(let j=0;j<p.count;j++){
     const x=src[3*j],y=src[3*j+1],z=src[3*j+2]
     const w=cue.grab*(cuff?1:ease((.724-y)/.168))
     const s=x>0?1:-1
     const mid=s*(.25-.23*(y-.53))
     p.setXYZ(j,mid+(x-mid)*(1-.18*w)-s*.011*w,y+.026*w+(.522-y)*.12*w,.03+(z-.03)*(1-.17*w))
    }
    p.needsUpdate=true
  }
  for(const {k,s,palm,hand} of players){
   // Unit lengths are solved in bind space. The mirrored transform has
   // no per-pose scale and cannot elongate a digit during the lift.
   palm.matrix.copy(rig.keyed['Hand'+k])
   if(s<0){const a=palm.matrix.elements;a[0]*=-1;a[1]*=-1;a[2]*=-1}
   palm.matrixWorldNeedsUpdate=true
   hand(cue,rig,gray?clay:null)
  }
 }
}

// Tailored hood. The face aperture and the ventral folds are separate from the scalp.
// Local coordinates follow the portrait pattern. The dropped hood is cut in chest space.
function makeHood(T,portrait,body){
 const up=new T.Group()
 up.name='Fir | crown and bound opening'
 portrait.head.add(up)
 const {PI,sin,cos,exp,abs,pow,max,min}=Math,TAU=2*PI
 const gauss=x=>exp(-x*x),mix=(a,b,t)=>a+t*(b-a),cl=x=>min(1,max(0,x))
 const mats=[],gray=new T.MeshStandardMaterial({side:T.DoubleSide,color:0xded7c9,roughness:1})
 const cloth=new T.ShaderMaterial({uniforms:{sideLight},side:T.DoubleSide,vertexShader:`
 varying vec3 N; varying vec3 P; varying vec3 D; varying vec2 UV;
 void main(){vec4 p=modelViewMatrix*vec4(position,1.);N=normalMatrix*normal;P=position;D=-p.xyz;UV=uv;gl_Position=projectionMatrix*p;}`,
 fragmentShader:`
 varying vec3 N; varying vec3 P; varying vec3 D;varying vec2 UV;
 uniform float sideLight;float grain(vec2 uv){return fract(sin(dot(uv,vec2(4.311,19.528)))*7145.45);}
 float noise(vec2 a){vec2 t=fract(a),s=floor(a); t=t*t*(3.-2.*t);
 return mix(mix(grain(s),grain(s+vec2(1,0)),t.x),mix(grain(s+vec2(0,1)),grain(s+1.),t.x),t.y);}
 void main(){
 vec3 n=normalize(N),v=normalize(D);
 vec3 dry=vec3(.19,.161,.059);
 // The warp direction lives in pattern space, not the deformed surface.
 vec2 uv2=vec2(sin(UV.x*6.2831853)*173.+cos(UV.x*6.2831853)*58.,UV.y*321.+cos(UV.x*6.2831853)*39.);
 vec2 q=mix(uv2,vec2(P.x+.32*P.z,P.y-.76*P.z),.09);
 float fibre=noise(q*.49)*.072+.048*noise(q*.21)+.135*noise(q*.056)+.10*noise(q*.017);
 dry*=.547+fibre+.381*noise(q*1.54)+.12*noise(vec2(q.x+.52*q.y,.80*q.y)*.6)+.259*(noise(vec2(q.x-.7*q.y,q.y+.26*q.x)*vec2(1.45,.43))-.5)+.012*sin(2.94*q.y+.13*q.x);
 float nap=1.-smoothstep(.48,2.1,fwidth(q.x)+fwidth(q.y));
 float weft=noise(vec2(.36*q.x+.29*q.y,-.45*q.y+.28*q.x)+2.17*noise(q*.075))-.5;
 dry*=1.+.33*weft+.16*nap*(noise(q*1.91)-.5);
 dry*=1.-.16*exp(-abs(UV.y-.076)*69.);
 dry*=.93+.07*max(0.,n.y);
 dry+=vec3(.034,.028,.012)*pow(1.-abs(dot(n,v)),2.7)*(.64+weft);

 if(!gl_FrontFacing)dry=mix(vec3(.026,.021,.009),dry,.211);
 dry*=.55+.45*smoothstep(.02,.26,abs(dot(n,v)));
 gl_FragColor=vec4(dry,1.);
 #include <colorspace_fragment>
 }`})
 const trim=new T.MeshLambertMaterial({color:0x726438}),ink=new T.MeshLambertMaterial({color:0x453e21}),thread=new T.MeshLambertMaterial({color:0x8d8147})
 function mesh(group,geometry,material,name){
  const m=new T.Mesh(geometry,material);m.name=name
  mats.push([m,material]);group.add(m);return m
 }
 function cap(a,t){
  const u=sin(a),v=cos(a),g=sin(t*PI*.5),f=cos(t*PI*.5)
  const under=cl(-v*2.7),side=abs(u),flank=gauss((v+.38)/.42)
  const openX=144+18*flank+4*cos(a*3+.22)
  const openY=v*144-36-11*side+4*sin(a*3+.4)
  const openZ=66+114*pow(max(0,v),1.45)-8*under+4*gauss((v+.25)/.38)-5*sin(a*2)
  const low=gauss((v+.74-.19*sin(PI*t))/.125),curl=gauss((v+.61-.19*sin(PI*t))/.114)
  const ripple=(11*low-8*curl+4*cos(a*7+4*t))*sin(PI*t)
  const fold=5.5*gauss((t-.056)/.022)-2.7*gauss((t-.081)/.017)
  const ease=1-(1-cl(2.9*t))**2
  const w=(openX+ease*(64-10*flank)+ripple+fold)*f
  const x=u*w*(.99-.33*gauss((v+1)/.26)*(1-g))-11*g*g
  const y=(openY+ease*(v>0?91:10)*v+v*(ripple+fold))*f+g*(21+13*sin(a)*f)-16*g**6
  const z=mix(openZ,-200,g)+17*under*sin(PI*t)+15*g*f+5*gauss((t-.026)/.024)*f
  return [x,y,z]
 }
 // Bake the same pattern on a sweep over the hair, then gather the mouth of
 // the hood behind the neck. Top selvage, centre back and shoulder never swap.
 const dart=[]
 const ease=t=>(t=cl(t),t*t*(3-2*t))
 function pattern(a,t,drop,caught,lift){
  const [x,y,z]=cap(a,t),u=sin(a),c=cos(a),k=cos(t*PI/2),arc=sin(t*PI/2)
  const open=(1+c)*.5
  const corner=gauss((c+.27)/.35)*gauss(t/.29)
  const fly=(1-cos(drop*PI))*.5
  const sweep=sin(fly*PI)
  const tip=gauss((c-.95)/.72)
  const flutter=lift*open*k
  
  const y2=-161+open*(58+82*caught)*k-65*arc+30*caught+10*caught*sin(PI*t)*c+flutter*18+10*sin(3*a)*k+27*sin(PI*t)*k*open-16*gauss((t-.55)/.19)*k
  const z2=-24-open*(165+50*caught)*k-(202+150*caught)*arc+21*flutter+20*k*sin(5*a)*sin(PI*t)
  const x2=u*k*(109+11*caught+34*sin(t*PI)+7*sin(a*5))+4*arc+9*flutter
  const flapY=tip*139+open*37
  let X=mix(x,x2,fly)-u*fly*caught*gauss((c-.15)/.57)*24*k+sweep*u*k*(31+10*open)
  let Y=mix(y,y2,fly)-fly*caught*gauss((c-.34)/.48)*46*k+sweep*k*flapY+16*sweep*arc
  let Z=mix(z,z2,fly)-sweep*(85*arc+37*open)-12*flutter
  // Finger purchase on the folded edge at either temple.
  X-=corner*u*sweep*16
  Y+=corner*fly*23+12*gauss((c-.5)/.45)*caught*fly*k
  Z+=corner*fly*22+gauss((c-.35)/.42)*31*fly*caught*k-16*fly*caught*sin(PI*t)
  // A soft collapsed crown. Keep the head opening and shoulder attachment stable.
  const bag=fly*caught,fall=gauss((t-.65)/.29)
  Y+=bag*(21*arc-22*fall+10*sin(a*4+t*6)*k+16*c*k)
  Z+=bag*(11*sin(a*3+t*4)*k-19*open*k)
  X+=bag*(11*cos(t*5.6)*arc+8*sin(3*a)*k)
  Y-=(1-fly)*(5*arc*arc*open*open+3*sin(2*a)*sin(PI*t)*open)
  Z-=(1-fly)*(4*arc*open*open+3*fall*open*open)
  // Fold up at the shoulders, billow at the cheek, collapse into a gusset below it.
  const pinch=(1-fly)*gauss((c+.48-.095*sin(PI*t))/.18)
  X+=u*k*(pinch*16*sin(11*t)+bag*9*sin(14*t+2*a))
  Y+=pinch*k*(5-12*sin(t*10))
  Z+=pinch*12*k*cos(11*t)
  X+=u*k*(1-fly)*gauss((c+.16)/.55)*gauss((t-.115)/.061)*10
  // Upper panels fall back from the reinforced roll. Bias seam and paired ear folds.
  const drape=(1-fly)*k, brow=gauss((c-.94)/.29),high=sin(PI*t)
  Y+=drape*(6.5*brow*gauss((t-.128)/.102)-9.7*brow*gauss((t-.315-.052*u)/.125)+6*high*sin(3*a-1.1*t)-5.6*high*gauss((c-.37)/.21))
  Z-=drape*(7.8*brow*high+11*gauss((c-.41)/.31)*gauss((t-.33)/.115))
  X+=drape*(4*sin(4*a+2*t)*high+u*gauss((c+.19)/.37)*(11*gauss((t-.314-.08*c)/.144)-14*gauss((t-.54+.075*c)/.1)))
  // Once released, air inflates the opening before the crown. The lower fold bears on the pack.
  Y+=bag*(k*(12*open*open+11*sin(PI*t)*cos(a*3+.8)+14)-11*arc)
  X+=bag*k*(17*u+19*arc*cos(2*a+3*t))
  Z-=bag*k*(44*open+20*open*open)
  Z-=bag*(21*arc+9*open*k+13*gauss((t-.57)/.19))
  X+=bag*u*k*(12+5*cos(3*a-5*t))
  const roll=gauss((c+.24)/.38)*gauss((t-.195)/.15)
  X+=u*(1-fly)*(12*roll+5*k*gauss((t-.095)/.065)-7*gauss((c-.63)/.38)*sin(PI*t))
  Y+=(1-fly)*k*(3*cos(5*a)*sin(PI*t)-4*roll)
  // Tuck the two lower corners into the scarf, and let the heavier back cloth hang free of its knot.
  Y+=(1-fly)*(6*gauss((c+.72)/.31)*k-16*gauss((c+.47)/.18)*gauss((t-.4)/.21))
  X-=u*(1-fly)*k*(14*gauss((c+.49)/.28)*gauss((t-.28)/.216)+8*gauss((c+.35)/.37)*gauss((t-.092)/.124))
  Z-=(1-fly)*k*(47*gauss((c+.95)/.37)*gauss((t-.648)/.26))
  Z+=(1-fly)*k*(11*roll+5*sin(7*a+4*t)*sin(PI*t))
  // The hidden seat of the hood is cut over each rounded shoulder.
  // The shorter side rests beside the scarf knot.
  const seat=(1-fly)*gauss((c+.869)/.174)*gauss(t/.412)*ease(abs(u)/.33)
  Y+=seat*(u<0?38:19)
  Z-=seat*8
  const vent=(1-fly)*gauss((c+.954)/.154)*gauss(t/.306)
  Y+=vent*18;Z-=vent*20
  // Shear the lower rim behind the scarf. Keep it clear of the raised hand.
  Z-=(1-fly)*k*gauss((c+.67)/.32)*gauss(t/.18)*9
  const wr=patternDelta(pattern68.bonnet,a,t,dart)
  const free=(1-fly)*660+fly*442
  return [X+wr[0]*free,Y+wr[1]*free,Z+wr[2]*free]
 }
 // Sample vertices once; animation interpolates baked vertex buffers, not a new mesh per frame.
 const frames=[],N=22
 function sew(target,name,W,H,clothMat,coord,loop=true){
  const geo=new T.BufferGeometry(),index=[],uv=[],stride=loop?W:W+1
  for(let j=0;j<=H;j++)for(let i=0;i<stride;i++){
   uv.push(i/W,j/H)
   const x=j*stride+i,y=j*stride+(i+1)%stride
   if(j<H&&i<W)index.push(x,y,x+stride,y,y+stride,x+stride)
  }
  geo.setIndex(index);geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  function cowl(a,t){
   const u=sin(a),c=cos(a),k=cos(t*PI*.5),arc=sin(t*PI*.5),s=sin(t*PI)
   const pinch=gauss((t-.42-.101*u*u)/.122),sag=gauss((t-.73+.07*sin(3*a))/.16)
   // The neckline sits in front of the backpack. The rolled rim rests on the shoulder blades.
   const dx=u*k*(151+56*s-19*pinch+6*cos(5*a+4*t))+7*arc
   const valley=gauss((t-.59-.18*u*u)/.112)
   const dy=-162-57*arc+(46*c+31*u*u+16*u*u*c+9*sin(3*a+.19))*k+12*sag*k-9*valley*k+3*sin(7*a+8*t)*s+18*s*u*u+7*s*c
   const dz=-59-151*arc-(68*max(0,c)**2-48*u*u)*k+12*pinch-12*sag*k+4*sin(4*a)*s-16*s*c+16*valley*k
   // The cowl rests behind the shoulder caps. Moving the camera while
   // bareheaded leaves this fold at the back of the neck.
   const seat=ease((.33-c)/.84)*gauss(t/.49)*(1-.4*ease(u/.56))
   return [dx-14*u*seat,dy+34*seat,dz-53*seat]
  }
  function generate(drop,caught,lift,stowed=false){
   const arr=new Float32Array(uv.length*1.5)
   for(let i=0;i<uv.length;i+=2){
    const [a,t,r=0,b=0]=coord(uv[i],uv[i+1])
    let [x,y,z]=stowed?cowl(a,t):pattern(a,t,drop,caught,lift)
    const q=drop*PI*(stowed?.135:.67)
    arr.set(stowed?[x+1.22*r*sin(a),y+1.26*r*cos(a)+.4*b,z+.27*r+1.05*b]:[x+r*sin(a),y+r*cos(a)*cos(q)+r*.32*sin(q),z+r*.14-r*sin(q)*cos(a)+b],i*1.5)
   }
   return arr
  }
  const table=Array.from({length:N+1},(_,j)=>generate(j/N,0,0))
  const spread=generate(1,1,0),wake=generate(1,0,1),stow=generate(1,0,0,true)
  const attr=new T.BufferAttribute(table[0].slice(),3).setUsage(T.DynamicDrawUsage)
  geo.setAttribute('position',attr);geo.computeVertexNormals()
  const m=mesh(target,geo,clothMat,name);m.frustumCulled=false
  frames.push({m,geo,attr,table,spread,wake,stow,coords:Float32Array.from(Array.from({length:uv.length/2},(_,i)=>coord(uv[i*2],uv[i*2+1]).slice(0,2)).flat())})
 }
 sew(up,'Olive hood',96,40,cloth,(u,v)=>[u*TAU,v])
 sew(up,'Felt roll',128,14,cloth,(u,v)=>[u*TAU,.011,(10.7+3.5*Math.cos(u*TAU)**2)*cos(TAU*v),(11.6+4.1*Math.cos(u*TAU)**2)*sin(TAU*v)])
 sew(up,'Outer lip',128,3,trim,(u,v)=>[u*TAU,.017,7.1+v*1.5,2.8])
 sew(up,'Deep lining',128,8,ink,(u,v)=>[u*TAU,.008+.145*v,-7.7-3*v,-1])
 sew(up,'Inset piping',112,2,ink,(u,v)=>[u*TAU,.071+.005*v,1])
 sew(up,'Crown seam',3,48,ink,(u,v)=>[(u-.5)*.014+.024*sin(v*3.14),.074+.926*v,1.1],false)
 sew(up,'Top stitch',512,1,thread,(u,v)=>[u*TAU,.047+.0033*v,Math.cos(128*PI*u)>-.2?1.24:-2.4])
 const brush=fitting77(T,body,portrait,frames)
 let override=null,current=0,muted,last=''
 const tucked=portrait.parts.map(o=>o.m).filter(m=>!portrait.temple.includes(m.name)&&/^sweep|^lock /.test(m.name)&&!/^lock (0|1|2|3|7|8)$/.test(m.name))
 let status={}
 const toPack=new T.Matrix4(),fromPack=new T.Matrix4(),test=new T.Vector3()
 function support(p,j,grip,fall){
  // Evaluate the actual backpack frame. The soft rear cloth bears on the stiff lid,
  // rolling over the edge, even when the head and the backpack swing differently.
  if(p[j+1]>-38)return
  test.fromArray(p,j).applyMatrix4(toPack)
  if(test.z>-.087||test.z<-.468||abs(test.x)>.276||test.y>.922)return
  const w=ease((-.087-test.z)/.033)*ease((test.z+.468)/.053)*ease((.276-abs(test.x))/.062)*(1-grip)
  const top=.855-.049*ease((-.351-test.z)/.064)-.099*ease((abs(test.x)-.212)/.050)
  const delta=top-test.y
  if(delta<-.061)return
  const lift=(delta+Math.sqrt(delta*delta+.00045))*w*.5*fall
  test.y+=lift
  test.z-=lift*.57*ease((-.292-test.z)/.087)
  test.applyMatrix4(fromPack).toArray(p,j)
 }
 function update(rig,grayMode,cue){
  const {drop,run,lift}=cue;current=drop
  portrait.fluff?.(cue)
  if(muted!==grayMode){for(const [m,mat] of mats)m.material=grayMode?gray:mat;muted=grayMode}
  const pressure=brush(rig,cue)
  const greet=ease(((cue.hello77||0)-.174)/.495)*(1-ease(drop/.222))
  const hauling=cue.pull?ease((cue.end-1.18)/.269)*(1-ease((cue.end-3.453)/.182))*(cue.interrupt??1):0
  const bent=ease((drop-.51)/.28),scoop=ease(drop/.218)*(1-bent)
  const tug=cue.grab?cue.grab*Math.sin(cue.end*6.4):0,lag=cue.lag||0
  toPack.copy(rig.palette[rig.index.Pack]).invert().multiply(rig.keyed.Head).multiply(portrait.local)
  fromPack.copy(toPack).invert()
  // Only the pack support uses this matrix in the free hood.
  // A head turn still moves the whole hood and updates hair, gaze and contact.
  const stamp=[greet,hauling,drop,run,lift,cue.grab,tug,lag,cue.settle,cue.drape69?.stamp,pressure?.[0],pressure?.[1],...(drop||cue.pull||cue.grab?toPack.elements:[])].join('/')
  if(stamp===last)return
  last=stamp
  const loose=ease((drop-.115)/.538)
  for(const lock of tucked){lock.visible=loose>.002;lock.scale.set(.644+.356*loose,.54+.46*loose,.64+.36*loose)}
  const q=cl(drop)*N,j=min(N-1,Math.floor(q)),f=q-j
  // Resolve the actual fingertip cradle after the arm solve. Cloth follows the
  // palms at contact, then distributes that displacement to neighbouring panels.
  const grip=[]
  if(cue.grab&&status.weight){
   const inv=new T.Matrix4().copy(rig.keyed.Head).multiply(portrait.local).invert()
   for(const s of [-1,1]){
    const hand=status[s>0?'L':'R'];if(!hand)continue
    const angle=s*(corner77(drop))
    const pt=new T.Vector3().fromArray(hand.hand).applyMatrix4(inv)
    const neutral=new T.Vector3(...pattern(angle,.011,drop,0,0))
    const response=pt.sub(neutral).clampLength(0,32)
    const seat={s,angle,response,h:cue.grab*ease((hand.w-.4)/.54)}
    pinch77(seat,inv,s,s>0?'L':'R',status,cue)
    grip[s>0?1:0]=seat
   }
  }
  for(const {geo,attr,table,spread,wake,stow,coords,pleat,ease77} of frames){
   const p=attr.array,A=table[j],B=table[j+1],R=table[N]
   const gatherRelease=cue.pull?(cue.interrupt??1)*ease((cue.end-1.12)/.368):0
   const gathered=ease((drop-.5)*2)*(1-ease(run))*(1-max(ease(cue.grab*1.68),gatherRelease))
   for(let i=0;i<p.length;i++)p[i]=mix(A[i],B[i],f)+drop*(run*(spread[i]-R[i])+lift*(wake[i]-R[i]))+gathered*(stow[i]-R[i])
   // Compression at each temple, recoil along the crown and trailing bag.
   const uv=geo.attributes.uv.array,layer=frames.findIndex(m=>m.geo===geo)
   for(let j=0,i=0;j<p.length;j+=3,i+=2){
    const a=coords[i],v=coords[i+1],tail=v*v,away=sin(Math.PI*v)
    if(cue.drape69)cue.drape69.hood(p,j,a,v)
    if(cue.settle&&cue.pull)p[j+1]-=30*cue.settle*gauss(v/.32)*gauss((1-cos(a))/.38)
    if(lag){p[j]+=lag*tail*36;p[j+1]+=lag*(44*tail+drop*away*36);p[j+2]-=lag*away*45}
    // The rear collar has a gusset. It opens first, then falls behind the hair.
    if(drop>.29){
     const u=sin(a),c=cos(a),w=ease((drop-.29)/.55)*(1-cue.grab)*gauss(v/.291)
     const rim=w*ease((c+.57)/.76)
     p[j]+=u*(10*w+8*rim)
     p[j+2]-=rim*(27+21*run)
    }
    if(drop>.06)support(p,j,ease(cue.grab)*gauss(v/.21),ease((drop-.06)/.34))
    // The rear gusset rolls up where the upper sleeve crests on each stride.
    if(run>.001&&v<.73&&cos(a)<-.12){
     const rise=ease(run*1.46)*ease((.73-v)/.59)*ease((-cos(a)-.12)/.56)
     p[j+1]+=rise*(16+13*drop)
     p[j+2]-=rise*12*drop
    }
    if(grip.length&&v<.59){
      const hand=grip[sin(a)>0?1:0]
      if(hand){
       const da=sin(a-hand.angle),end=Math.max(0,cos(a-hand.angle))
       const pull=hand.h*end*gauss(da/.29)*gauss(v/.258),d=hand.response
       const pleat=hand.h*gauss((Math.abs(da)-.142-v*.35)/.082)*gauss(v/.24)*end
       p[j]+=d.x*pull+hand.s*pleat*4.9
       p[j+1]+=d.y*pull+pleat*da*17
       p[j+2]+=d.z*pull+pleat*(6+4*sin(v*25-.5))+hand.h*end*gauss(da/.42)*away*4
       if(geo===frames[1].geo){
        p[j]-=sin(a)*pull*.39*cos(TAU*uv[i+1])
        p[j+2]-=pull*.37*sin(TAU*uv[i+1])
       }
      }
    }
    if(cue.grab && (geo===frames[0].geo||geo===frames[1].geo)){
      const held=gauss((cos(a)-cos(corner77(drop)))/.22)
      const press=cue.grab*held
      if(geo===frames[1].geo){
       p[j]-=press*2.54*cos(TAU*uv[i+1])*sin(a);p[j+2]-=press*1.65*sin(TAU*uv[i+1])
      }else{
       const strain=away*gauss((cos(a)-.25)/.58)
       p[j+1]-=8*tug*strain
       p[j+2]+=6*tug*strain+sin(v*35)*exp(-v*9)*press*6
      }
    }
    if(grip.length&&v<.34)grip[sin(a)>0?1:0]?.turn(p,j,a,v,layer,uv[i],uv[i+1])
    if(greet||hauling){
     const k=i*2,a=ease77[k]*greet,b=ease77[k+1]*hauling
     const fold=b*(1-bent*(1-ease77[k+3]))
     p[j]-=(a*21+fold*(11+8*drop)+b*bent*(1-ease77[k+3])*36)*ease77[k+2]
     p[j+1]+=a*65+fold*(45-30*drop+13*scoop)
     p[j+2]-=a*50+fold*(51-22*drop+29*scoop)
    }
    if(pressure){
     const k=i*2,w=pressure[pleat[k]]
     p[j]+=w*pleat[k+1];p[j+1]+=w*pleat[k+2];p[j+2]+=w*pleat[k+3]
    }
   }
   attr.needsUpdate=true
   if(geo===frames[0].geo||geo===frames[1].geo)velvetNormals(geo)
  }
 }
 return {up,update,get manual(){return override},auto(){override=null},set(d){override=d},toggle(){override=current<.5?1:0},
  get on(){return current<.5},get fraction(){return current},get status(){return status},set status(q){status=q},
  rim(s,d,cue){
   const g=new T.Vector3(...pattern(s*(corner77(d)),.011,d,0,0))
   const beat=cue.end-s*.078
   const hold=ease((beat-1.74)/.24)*(1-ease((beat-3.035)/.176))
   const pull=sin(PI*ease((beat-1.99)/.868))
   const entry=gauss((beat-1.60)/.173),letGo=gauss((beat-3.40)/.15)
   const pinch=hold*(1-dropSmooth(d))
   function dropSmooth(d){return ease((d-.25)/.68)}
   g.x+=s*(14*entry+8.3*pull*hold-6.2*pinch+17*letGo)
   g.y+=hold*(4*pull-(10.4+2.5*s)*cue.settle)-13*entry-9*letGo
   g.z+=hold*(10.7*pull+6.5*cue.settle)+17*letGo
   return g.applyMatrix4(portrait.local)
  }}
}

;
// Sewn bell coat. All cut pieces share a material-coordinate map and the same
// cross section, including the underside, button carrier, flaps and pouches.
function tailoring(model,rig){
 const {PI,sin,cos,sqrt,max,min,exp,abs}=Math,cl=t=>max(0,min(t,1)),ease=t=>(t=cl(t),t*t*(3-2*t)),sq=x=>x*x
 const pieces=[],medals=[],group=new T.Group(),V=T.Vector3
 model.add(group)
 const clayMat=new T.MeshStandardMaterial({side:T.DoubleSide,color:0xded4c8})
 function wool(rgb,inside=false){
  return new T.ShaderMaterial({side:T.DoubleSide,uniforms:{sideLight,dye:{value:new T.Color(rgb)}},vertexShader:`
   varying vec3 n,eye;varying vec2 st;
   void main(){st=uv;vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;eye=-p.xyz;gl_Position=projectionMatrix*p;}`,
   fragmentShader:`
   varying vec3 n,eye;varying vec2 st;uniform vec3 dye;uniform float sideLight;
   float hash(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
   float tex(vec2 p){vec2 s=floor(p),u=smoothstep(0.,1.,fract(p));return mix(mix(hash(s),hash(s+vec2(1,0)),u.x),mix(hash(s+vec2(0,1)),hash(s+1.),u.x),u.y);}
   void main(){
    vec3 N=normalize(n),v=normalize(eye);float light=.96;
    vec2 q=vec2(sin(st.x)*50.+cos(st.x)*14.,st.y*96.+cos(st.x)*13.+sin(st.x*3.)*4.);
    vec2 biasUV=vec2(cos(st.x)*54.-sin(st.x)*5.,st.y*91.-sin(st.x)*11.);
    float biasSide=smoothstep(.26,.87,abs(sin(st.x+.22)));
    float resolvable=1.-smoothstep(.36,1.66,length(fwidth(q)));
    float grain=.708+.184*tex(q*.32)+.227*tex(q)+.161*tex(q*2.7);
    vec2 nap=mix(vec2(q.x-q.y*.65,q.y+q.x*.24),vec2(biasUV.y*.66-biasUV.x,biasUV.x*.28+biasUV.y),biasSide);
    grain=mix(grain,.746+.18*tex(biasUV*.53)+.33*tex(biasUV*1.36),biasSide);
    grain+=(.31+.16*resolvable)*(tex(nap*vec2(2.68,.92)+tex(q*.62))-.5)+resolvable*(.44*(tex(q*vec2(4.8,6.1)+tex(q*.62))-.5)+.22*(tex(nap*vec2(7.1,1.84))-.5));
    float occl=.6+.40*smoothstep(.05,.28,st.y);vec3 c=dye*light*grain*occl*mix(.62,1.,smoothstep(.0,.22,abs(dot(N,v))));
    float rim=pow(1.-abs(dot(N,v)),3.);
    float thread=sin(11.*q.x+4.*q.y)*sin(5.*q.x-10.*q.y);
    c=c*(1.+.044*thread*resolvable)+vec3(.062,.045,.014)*rim*(.46+.54*grain);
    float dart=abs(abs(atan(sin(st.x),cos(st.x)))-.707);
    float ao=(1.-smoothstep(.247,.376,dart))*smoothstep(.50,.54,st.y)*(1.-smoothstep(.83,.91,st.y));
    c*=1.-.158*ao;
    float tuck=abs(dart-.335);
    c*=1.-.312*exp(-tuck*48.)*smoothstep(.5,.65,st.y)*(1.-smoothstep(.818,.862,st.y));
    c*=1.-.211*exp(-abs(st.y-.872)*72.)*(1.-smoothstep(.251,.343,dart));
    float puff=1.-smoothstep(.288,.358,dart);
    c*=1.-.216*puff*exp(-abs(st.y-(.586+.087*cos(4.32*dart)))*43.);
    c*=1.-.148*exp(-abs(dart-.345)*72.)*smoothstep(.47,.54,st.y)*(1.-smoothstep(.773,.859,st.y));
    c*=1.-.14*exp(-pow(abs(st.y-.42)/.163,2.))*smoothstep(.48,.94,abs(sin(st.x)));
    c*=1.-.16*smoothstep(.88,.997,st.y);
    float bias=abs(st.y-.959);
    c*=1.-.25*exp(-bias*285.);
    c+=vec3(.064,.046,.02)*smoothstep(.4,.95,sin(st.x*192.))*exp(-abs(st.y-.971)*360.);
    float valley=abs(dart-.395);
    c*=1.-.18*exp(-valley*27.)*smoothstep(.24,.75,st.y);
    float welt=abs(abs(atan(sin(st.x),cos(st.x)))-.137);
    c*=1.-.24*exp(-welt*85.);
    float bottom=st.y-.642-.022*cos(dart*5.);
    c*=1.-.3*(1.-smoothstep(.0,.045,abs(bottom)))*(1.-smoothstep(.245,.31,dart));
    if(!gl_FrontFacing)c*=.21;
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`})
 }
 const green=wool(0x7d733c),hem=wool(0x7c733f),deep=wool(0x393a23),edge=wool(0x928758)
 function cut(name,w,h,material,chart,loop=false,eyeOnly=false){
  const geo=new T.BufferGeometry(),p=[],idx=[],uv=[],samples=[],stride=loop?w:w+1
  for(let j=0;j<=h;j++)for(let i=0;i<stride;i++){
   const [a,t,d]=chart(i/w,j/h)
   samples.push(draft(a,t,d));p.push(0,0,0);uv.push(a,t)
   if(j<h&&i<w){
    const k=j*stride+i,l=j*stride+(i+1)%stride
    idx.push(k,k+stride,l,l,k+stride,l+stride)
   }
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3).setUsage(T.DynamicDrawUsage))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx)
  const m=new T.Mesh(geo,material);m.name=name;m.frustumCulled=false;group.add(m)
  pieces.push({m,material,samples,eyeOnly})
  if(eyeOnly)m.visible=false
  return m
 }
 const ring=(u,v)=>[u*2*PI,v,0]
 const shell=cut('Fulled wool',112,34,green,ring,true)
 const neckline=neckFacing(T,shell,0,112,.017,deep)
 cut('Rolled hem',112,6,hem,(u,v)=>[2*PI*u,.958+.042*v,.003+.004*sin(PI*v)],true)
 cut('Facing',112,5,deep,(u,v)=>[2*PI*u,1-.084*v,-.002-.055*Math.pow(v,.6)],true)
 cut('Storm placket shadow',8,24,deep,(u,v)=>[(u-.5)*.31,v,.006])
 const overlap=(u,v)=>[(u-.5)*.264,v,.011+sin(u*PI)*.005]
 cut('Overlap',9,32,green,overlap)
 // Roll the button carrier back into the bell coat. Use the same sample
 // spacing as the outer panel so the corners stay joined under knee load.
 const fold=(u,v,t)=>{
  const [a,y,d]=overlap(u,v)
  return [a,y,d*(1-t)-.003*t]
 }
 for(const x of [0,1]){
  cut('Placket return',2,32,hem,(u,v)=>fold(x,v,x?u:1-u),false,true)
  cut('Placket end',9,2,hem,(u,v)=>fold(u,x,x?v:1-v),false,true)
 }
 cut('Bound edge',3,30,edge,(u,v)=>[-.123+.013*u,v,.014])
 for(const s of [-1,1]){
  const powFold=(u,v)=>Math.pow(max(0,sin(PI*u)*sin(PI*v)),.53)
  const pocket=(u,v)=>[s*.707+(u-.5)*(.73-.020*v),.479+.382*v+.072*(2*u-1)**6*(1-2*v)+.007*sin(u*PI),.015+.047*powFold(u,v)+.008*sin(u*PI)*v]
  const flap=(u,v)=>[s*.707+(u-.5)*(.754-.05*v),.457+.124*v+.084*sin(u*PI)*v+.022*(2*u-1)**6*(1-2*v),.031+.044*Math.pow(sin(PI*u),.54)*(.60+.40*v)+.009*powFold(u,v)]
  for(const [name,map] of [['pocket',pocket],['flap',flap]]){
   cut(name+' piping',24,2,deep,(u,v)=>{let [a,t,d]=map(u,1);return [a,t+.008*v,d-.002]})
   cut(name,24,16,name==='pocket'?hem:green,map)
   for(const x of [0,1])cut('welt',3,10,hem,(u,v)=>{const [a,t,d]=map(x,v);return [a+.015*(u-.5),t,x===0?d*u:d*(1-u)]})
   cut('fold',24,4,hem,(u,v)=>{let [a,t,d]=map(u,1);return [a,t+.01*sin(v*PI),d*(1-v)]})
  }
 }
 const gold=new T.ShaderMaterial({vertexShader:`varying vec3 n;void main(){n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
   varying vec3 n;
   void main(){
    vec3 N=normalize(n);
    vec3 sun=vec3(.73,.35,.073)+vec3(.27,.18,.04)*pow(max(0.,dot(N,keyDirection134())),12.);
    gl_FragColor=vec4(sun,1.);
    #include <colorspace_fragment>
   }`})
 function button(a,t,d,r){
  const g=new T.Group(),disk=new T.Mesh(new T.SphereGeometry(r,24,14),gold)
  disk.scale.z=.51;g.add(disk)
  const edge=new T.Mesh(new T.TorusGeometry(r*.79,r*.069,8,28),new T.MeshLambertMaterial({color:0xeabd64}))
  edge.position.z=.328*r;g.add(edge)
  const rim=new T.Mesh(new T.TorusGeometry(r,r*.12,8,28),new T.MeshLambertMaterial({color:0x54351c}));g.add(rim)
  group.add(g);medals.push({g,a,t,d})
 }
 for(const t of [.187,.397,.602])button(0,t,.021,.0365)
 for(const s of [-1,1])button(s*.707,.593,.084,.0205)
 const pin=model.getObjectByName('Northstar brass pin')
 if(pin)medals.push({g:pin,a:.477,t:.287,d:.017})
 const v=new V(),scratch=new V(),ch=new T.Matrix4(),b=new T.Matrix4()
 let strideY,strideX,arc,stretch,baked,sim,drive,phase,front,back,kneeLift,load,stairs,side,flutter
 // Body-space clearance for each knee, shin and instep. All sewn layers use the same support field.
 const bodyInverse=new T.Matrix4(),ankle=new V(),knee=new V(),toe=new V(),guards=[]
 function trackLegs(){
  bodyInverse.copy(b).invert();guards.length=0
  const guard=(p,r)=>{if(Math.abs(p.z)>.074)guards.push([p.x,p.y,p.z,r,ease((Math.abs(p.z)-.074)/.060)])}
  for(const k of ['L','R']){
   knee.setFromMatrixPosition(rig.keyed['Shin'+k]).applyMatrix4(bodyInverse)
   ankle.setFromMatrixPosition(rig.keyed['Boot'+k]).applyMatrix4(bodyInverse)
   toe.set(0,-.051,.096).applyMatrix4(rig.keyed['Boot'+k]).applyMatrix4(bodyInverse)
   guard(knee,.106);guard(ankle,.096);guard(toe,.062)
   guard(scratch.copy(knee).lerp(ankle,.43),.097)
   guard(scratch.copy(knee).lerp(ankle,.79),.088)
  }
 }
 // The sewing coordinates and Blender rest map are immutable. Cache once,
 // keeping the live knee, surface waves, wind, pack and contact solve per frame.
 function draft(a,t,d,u=sin(a),c=cos(a)){
  const q=ease((t-.16)*1.19),flare=ease((t-.13)*1.13),f=max(c,0),r=max(-c,0)
  const gain=.037*exp(-sq((t-.111)/.12))-.046*ease((t-.776)/.207)
  const hem=ease((t-.47)/.50),underarm=exp(-sq((t-.34)/.19))*u*u
  const facing=exp(-sq(u/.158))*f
  const wr=patternDelta(pattern68.mantle,a,t,[0,0,0])
  const fold0=.004*cos(14*a-1.26*t),fold1=.004*cos(6*a+.5*t)
  const thread=10*a+.45*sin(t*4+a),dart0=.006*cos(17*a-1.2*t)
  const scale=1.-.51*exp(-sq(u/.27))*f,flux=.013*cos(7*a+sin(PI*t)*.62),turn=.011*cos(12*a-t*1.7)
  const at=ease((t-.17)/.54),snug=underarm*(.006*sin(31*t+4*a)+.006*cos(47*t-3*u))
  const bias=.011*hem*sin(6*a-.75*t),rim=.026*sin(t*PI),rimSide=.011*exp(-sq((t-.51)/.15))*u*u
  const skirt=.139+flare*(.15+.044*r-.07*f)+gain*.51+.017*sin(t*PI)
  const frontGuard=exp(-sq((t-.77)/.26)),fly=.011*cos(5*a+1.1*t)
  // The stitch, hem and follow weights depend only on the pattern.
  return {a,t,d,u,c,wind:ease((t-.28)/.72),heel:.006*sin(4*a-.2),hemZ:.008*hem*sin(6*a),
   restX:NaN,restY:NaN,restZ:NaN,
   hemY:.012*ease((t-.72)/.28)*u*u,edgeY:t>.88?.004*(1-cos((t-.88)*PI/.12))*u*u:0,
   gather:.059*ease((t-.36)/.64),follow:ease((.754-t)/.64),
   knee:ease((t-.32)/.21)*(1-ease((t-.74)/.25)),guard:ease((abs(c)-.043)/.37)*ease((t-.042)/.12),q,flare,f,r,gain,hem,facing,wr,fold0,fold1,thread,dart0,scale,flux,turn,at,snug,bias,rim,rimSide,skirt,frontGuard,fly}
 }
 function sample(a,t,d,part=draft(a,t,d)){
  const {u,c,q,flare,f,r,gain,hem,facing,wr,fold0,fold1,thread,dart0,scale,flux,turn,at,snug,bias,rim,rimSide,skirt,frontGuard,fly}=part
  const fold=.008*sin(9*a+.7*t+side)+fold0+fold1
  const kick=u*side,dart=sin(thread+.6*side)*.011+dart0
  const pleat=scale*(.77*fold+.68*dart+flux-turn)*at+snug+bias
  const w=.193+gain+.211*flare+pleat*(1.-.34*hem)+.020*hem+d+rim-rimSide
  const h=.895-.705*t-part.gather*stretch
  let x=u*w+side*.024*q
  let y=h+q*(.006*cos(7*a+arc)+part.heel+.004*u)
  let z=c*(skirt+pleat*(1-.92*facing)+d)+part.hemZ
  // Only the lifted knee raises its own gore. The centre line hangs plumb at rest.
  const localKnee=cl(.41-kick*1.22)*(1.-.74*facing)
  
  z+=q*(.018*localKnee*kneeLift-.006*facing*hem)*(1-.5*drive)
  y+=hem*(.001*f*f+.010*r+fly*flutter)+.031*pleat
  // Round the swept corners. Keep the lower facing genuinely underneath the outer fold.
  y+=part.hemY
  if(t>.88)y+=part.edgeY
  // Feed lift into the hem progressively, without inverting the placket at mid-stride.
  const impulse=kneeLift*sq(f)*(.040+.037*localKnee)+back*r*.022+drive*(.027+.018*abs(c))+stairs*(.142+.055*abs(c))+load*.061
  y+=t*(.45+.55*t)*min(.219,impulse)+.013*hem*flutter*sin(3*a+phase)+drive*hem*(.018*r-.006*u*u)
  z+=q*(front*sq(f)*(.025+.037*localKnee)-back*r*.090-.037*drive+.016*flutter*cos(5*a+phase))
  // Bias the open hem back. Keep the front hanging until a real knee touches it.
  z+=f*(.019+.023*localKnee)*kneeLift*frontGuard
  z+=drive*(.014*f-.044*r)*hem
  y+=hem*drive*(strideY*r+.013*u*strideX)
  v.set(x+wr[0]*.85,y+wr[1]*(.28+.18*drive),z+wr[2]*(1-.65*facing))
  if(sim)sim.add(v,a,t,part)
  if(baked)baked.coat(v,a,t,part)
  // Maintain ease across both bent knees. Surface and attached metalwork share the correction.
  if(f>0&&t>.32)v.z+=part.knee*(.008+.012*kneeLift)*sq(f)*(1.-.67*facing)
  const follow=part.follow
  scratch.copy(v).applyMatrix4(ch)
  v.applyMatrix4(b).lerp(scratch,follow)
  if(guards.length && t>.042 && abs(c)>.043){
   v.applyMatrix4(bodyInverse)
   const dir=c>0?1:-1,weight=part.guard
   let depth=-1
   for(let i=0;i<guards.length;i++){
    const g=guards[i]
    if(g[2]*dir<=0)continue
    const dx=v.x-g[0],dy=v.y-g[1]
    // Keep the knee's broad support below the waist. Above its radius
    // the fabric returns to the chest instead of levering up the badge.
    const release=dir===1&&dy>g[3]?ease((dy-g[3])/.053)*(1-ease((t-.291)/.14)):0
    const w=dir*g[2]+g[3]-(dir===1?5.16:4.32)*dx*dx-(dy>0?2.77:2.04)*dy*dy
    depth=max(depth,w*g[4]*(1-release))
   }
   const delta=depth+d-dir*v.z
   // The cloth bridges a pressure point, spreading part of the load into the hem.
   if(delta>-.087){
    const lift=.5*weight*(delta+sqrt(delta*delta+.00053))
    v.z+=dir*lift
    if(dir>0)v.y+=min(.032,lift*.17)*hem
   }
   v.applyMatrix4(b)
  }
  return v
 }
 return function update(frame,cue,gray,fore,camera){
  ch.copy(rig.palette[rig.index.Chest]);b.copy(rig.palette[rig.index.Body]);trackLegs()
  const L=frame.bones.ThighL[0],R=frame.bones.ThighR[0]
  baked=cue.drape69;sim=cue.sim;front=cl((-min(L,R)-.305)*1.62);back=cl(max(L,R)*1.25+cue.run*.61)
  stairs=cue.stairs;drive=cue.run;kneeLift=cl((-min(L,R)-.30)*1.31);load=cl(-frame.bones.Body[4]*6)
  phase=cue.phase;side=(L-R)*.45;flutter=cue.ripple
  strideY=.014*cos(phase*2-.6);strideX=sin(phase-.41)
  arc=.42*drive*sin(phase);stretch=1-.65*max(drive,stairs,load,front)
  for(const {m,material,samples,eyeOnly} of pieces){
   if(eyeOnly&&!(m.visible=!!fore))continue
   m.material=gray?clayMat:material
   const g=m.geometry,p=g.attributes.position
   for(let i=0;i<samples.length;i++){
    const a=samples[i],q=sample(a.a,a.t,a.d,a)
    p.setXYZ(i,q.x,q.y,q.z)
   }
   p.needsUpdate=true;velvetNormals(g)
  }
  if(fore)neckline.fit(fore,camera)
  else neckline.hide()
  for(const {g,a,t,d} of medals){
   g.position.copy(sample(a,t,d))
   for(const m of g.children){m.userData.tint??=m.material;m.material=gray?clayMat:m.userData.tint}
   const x=sample(a+.004,t,d).clone().sub(g.position).normalize()
   const y=sample(a,t-.044,d).clone().sub(sample(a,t+.044,d)).normalize()
   const n=new V().crossVectors(x,y).normalize()
   g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,n.clone().cross(x),n))
  }
 }
}

;
// The same local timeline drives the crown, the look and both hands. Safe for random access.
// Ease through wind-up, carry, then a short settling tug and release.
function lower72(q){
 const x=Math.min(1,Math.max(0,(q-1.99)/.913))
 return 1-x*x*(3-2*x)*(1-.114*Math.sin(Math.PI*x*2)*(1-x))
}
function costumeCue(id,t,outfit,wind,frame){
 const ramp=(t,a,b)=>{const u=Math.min(1,Math.max(0,(t-a)/(b-a)));return u*u*(3-2*u)}
 const clip=id==='trail',running=id==='run',halt=id==='stop',end=clip?t-2.46:t
 const run=clip||halt?(clip?ramp(t,.23,.96):1)*(1-ramp(end,.69,1.15)):running?1:0
 const auto=outfit.manual===null
 const loose=clip?ramp(t,.48,1.14):running?ramp(t,.09,.59):halt?1:0
 const pull=auto&&(clip||halt)
 const grab=pull?ramp(end,1.23,1.92)*(1-ramp(end,3.06,3.68)):0
 const bow=pull?ramp(end,1.21,1.96)*(1-ramp(end,3.06,3.61)):0
 // Cloth comes over the forehead, catches, and the hands tip it back off the brow.
 const settle=ramp(end,2.76,2.93)*(1-ramp(end,2.93,3.19))
 
 const drop=auto?loose*lower72(end):outfit.manual
 const phase=t*Math.PI*2/.64
 const lift=run*(.2+wind)*(.46*Math.sin(phase*2-.83)+.31*Math.sin(phase))
 if(bow){
  const h=frame.bones.Head,c=frame.bones.Chest
  h[0]+=(.305+.073*Math.sin((end-1.75)*3)-h[0])*bow;h[1]*=1-bow*.92;h[2]=h[2]*(1-bow*.68)+.037*bow*Math.sin(4*end)
  c[0]+=.11*bow;c[2]+=.055*bow*Math.sin((end-1.45)*4.5)
  if(frame.face[0]<.5)frame.face[4]-=.77*bow
  frame.face[1]+=(.49-frame.face[1])*.7*bow
  frame.face[2]+=bow*.114;frame.face[3]*=1-.56*bow
 }
 if(pull && end>1.4 && end<3.9){
  // One small settling nod upon release.
  const nod=ramp(end,2.78,2.98)*(1-ramp(end,2.98,3.26))
  frame.bones.Head[0]+=.061*nod-.089*ramp(end,3.1,3.37)*(1-ramp(end,3.37,3.85))
  if(frame.face[0]<.4)frame.face[0]+=.30*settle
  frame.bones.Head[2]-=.041*nod
 }
 if(run>.01){
   frame.face[2]=Math.min(.96,frame.face[2]+run*.38)
   frame.face[3]=Math.min(.95,frame.face[3]+run*.205)
 }
 return {id,time:t,settle,stairs:id==='up'||id==='down'?ramp(frame.bones.Chest[0],.07,.47)*.86:0,drop,run,lift,phase,ripple:wind*(run+.07),grab,end,pull,bow}
}
function fitGrip(T,rig,frame,cue,outfit){
 const {end,drop,pull}=cue
 const state={weight:cue.grab,drop,run:cue.run};outfit.status=state
 if(!pull||end<1.08||end>3.76)return
 const V=T.Vector3,Q=T.Quaternion,E=T.Euler
 const ease=t=>(t=Math.min(1,Math.max(0,t)),t*t*(3-2*t))
 const inv=rig.keyed.Chest.clone().invert()
 const toWorld=rig.keyed.Head
 const marks=[]
 for(const s of [-1,1]){
  const k=s===1?'L':'R',t=end-s*.078
  const w=(cue.interrupt??1)*ease((t-1.121)/.489)*(1-ease((t-3.339)/.381))
  const target=outfit.rim(s,drop,cue).applyMatrix4(toWorld)
  const shoulder=new V().setFromMatrixPosition(rig.keyed['Arm'+k]).applyMatrix4(inv)
  const axis=target.clone().applyMatrix4(inv).sub(shoulder)
  const a=new V(s*.060,-.183,.018),b=new V(s*.036,-.168,.020)
  const {offset:hand,orientation,travel}=liftGrip77(s,drop,t)
  const localPalm=orientation
  axis.sub(hand.clone().applyQuaternion(localPalm))
  const span=b.clone(),L1=a.length(),L2=span.length()
  const dist=Math.min(L1+L2-.0005,Math.max(.09,axis.length()))
  axis.normalize()
  const pole=new V(s*.965,-.72,.419+.12*Math.sin(t*3.2)).addScaledVector(new V(0,1,0).applyQuaternion(localPalm),.91)
  pole.addScaledVector(axis,-pole.dot(axis)).normalize()
  const dx=(dist*dist+L1*L1-L2*L2)/(2*dist)
  const elbow=axis.clone().multiplyScalar(dx).addScaledVector(pole,Math.sqrt(Math.max(0,L1*L1-dx*dx)))
  const upper=new Q().setFromUnitVectors(a.normalize(),elbow.clone().normalize())
  const fore=axis.multiplyScalar(dist).sub(elbow).applyQuaternion(upper.clone().invert())
  const lower=new Q().setFromUnitVectors(span.normalize(),fore.normalize())
  for(const [joint,q] of [['Arm',upper],['Elbow',lower],['Hand',upper.clone().multiply(lower).invert().multiply(localPalm)]]){
   const r=frame.bones[joint+k],base=new Q().setFromEuler(new E(...r.slice(0,3)))
   if(joint==='Hand'&&w>0&&w<1){
    // The cuff turns through a half turn at the catch. Keep each side
    // of the arc stable even if the nearest quaternion changes sign.
    if(base.w<0)base.set(-base.x,-base.y,-base.z,-base.w)
    if(q.y*s*(t<2.54?-1:1)<0)q.set(-q.x,-q.y,-q.z,-q.w)
    const mid=new Q(q.x+base.x,q.y+base.y,q.z+base.z,q.w+base.w).normalize()
    base.slerp(mid,Math.min(1,w*2))
    if(w>.5)base.slerp(q,w*2-1)
   }else base.slerp(q,w)
   const e=new E().setFromQuaternion(base)
   r[0]=e.x;r[1]=e.y;r[2]=e.z
  }
  marks.push([k,target,hand,w,travel])
 }
 rig.pose(frame)
 for(const [k,target,hand,w,travel] of marks){
  const p=hand.applyMatrix4(rig.keyed['Hand'+k]);state[k]={w,travel,wrist:rig.keyed['Hand'+k],error:p.distanceTo(target)*Motions.size*1000,hand:p.toArray()}
 }
}

;
// 25 Hz native cloth residuals in garment space. Coarse welded cages are interpolated
// onto each high resolution layer, including the overlap, buttons and pocket seams.
function makeBake(data){
 const coat=28*18*3,hood=24*11*3,F=201
 if(data.length!==(coat+hood)*F)throw Error("Invalid wool bake")
 const work=new Float32Array(coat+hood),v=[0,0,0]
 let last=''
 function grid(i,w,h,a,t){
  const x=(a/(2*Math.PI)%1+1)*w%w,y=Math.max(0,Math.min(h,t*h))
  const u=Math.floor(x),l=Math.min(h-1,Math.floor(y)),r=x-u,b=y-l
  const p=i+(l*w+u)*3,q=i+(l*w+(u+1)%w)*3
  for(let d=0;d<3;d++){
   v[d]=(work[p+d]*(1-r)+work[q+d]*r)*(1-b)+(work[p+d+w*3]*(1-r)+work[q+d+w*3]*r)*b
  }
 }
 return (cue,enabled,auto)=>{
  if(!enabled)return null
  let {time:t,id}=cue
  let second=0,blend=0
  if(id==='stop')t+=2.46
  else if(id==='run'){
   // 16 frames per stride. Crossfade the last four into the preceding cycle.
   const ph=(t*25)%16
   if(t<1.28)t=.5338+t
   else{t=(45.345+ph)/25;second=t-.64;blend=Math.max(0,Math.min(1,(ph-11)/5))}
  }else if(id!=='trail')t=0
  function read(t,k,stride,offset){
   const x=Math.min(200,Math.max(t*25,0)),j=Math.min(199,Math.floor(x)),p=offset+k+stride*j
   return .5*(data[p]+(data[p+stride]-data[p])*(x-j))
  }
  const stamp=[t,second,blend,auto].join('/')
  if(last!==stamp){
   for(const [size,base,start] of [[coat,0,0],[hood,coat*F,coat]]){
    for(let i=0;i<size;i++){
     const a=read(t,i,size,base)
     work[start+i]=blend?a+blend*(read(second,i,size,base)-a):a
    }
   }
   last=stamp
  }
  // The rest bake is immutable for a sewing coordinate. Keep only this
  // one sample per pattern point, never a prior frame of the live solve.
  const rest=t===0&&!blend
  return {stamp,coat(p,a,t,part){
   if(rest&&part&&Number.isFinite(part.restX)){
    p.x+=part.restX;p.y+=part.restY;p.z+=part.restZ
    return
   }
   grid(0,28,17,a,t)
   if(rest&&part){part.restX=v[0]*.00087;part.restY=v[1]*.00087;part.restZ=v[2]*.00087}
   p.x+=v[0]*.00087;p.y+=v[1]*.00087;p.z+=v[2]*.00087
  },hood(p,j,a,t){
   if(!auto||t<.015)return
   grid(coat,24,10,a,t)
   // The binding is pinned at the fingers; the centre back remains free.
   const f=Math.min(1,(t-.015)*6)*(.86+.18*cue.drop)
   p[j]+=f*v[0];p[j+1]+=f*v[1];p[j+2]+=f*v[2]
  }}
 }
}


let pattern68
export function sew(pattern,pixels,portrait,body){
 pattern68=pattern
 const rig=body.userData.rig
 const hands=sewHands(T,body,rig),coat=tailoring(body,rig)
 return {hands,coat,hood:makeHood(T,portrait,body),bake:makeBake(pixels)}
}
export {costumeCue,fitGrip,lower72}
