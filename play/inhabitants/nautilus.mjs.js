import {immersed,reefs} from '../art/reef.mjs.js'
import * as T from '../vendor/three.module.min.js'
import {batch,random,tau,PI,sin,cos,hypot,max,min,abs} from '../sculpt.mjs.js'
import {block} from '../atlas.mjs.js'
import {response} from '../echo-sea.mjs.js'
import {pier52,rose52,recesses52} from './tracery52.mjs.js'
// The gallery is entered along +Z. Arches leave the same clearance on the
// return leg. The glass ribs, lookout wells and roof share local coordinates.
export function conservatory(root,noise){
 const r=random(46901),metal=batch(),stone=batch(),glass=batch(),light=batch(),garden=batch()
 const rockwork=[],plates=[],sprout=random(73426)
 const X=8040,Z=4690,burgundy=0x9e4245,ivory=0xffdfae,gold=0xe39843,blue=0x2f757c
 const hit=(x,y,z,w,h)=>block(X+x,Z+z,w,y,y+h)
 const arc=(b,fn,n,w,c)=>{
  let q=fn(0)
  for(let j=1;j<=n;j++){const end=fn(j/n);b.beam(q,end,w,c,8,w,false);q=end}
 }
 const wheel=(x,y,z,radius,w,c,b=metal)=>arc(b,a=>[x+radius*cos(tau*a),y,z+radius*sin(tau*a)],36,w,c)
 function bloom(x,y,z,R,n){
  const colors=[0xf66c63,0xffc486,0xec92ae,0xd5a0ff]
  for(let i=0;i<n;i++){
   const a=tau*i/n,h=.77+.18*sin(3*a)+.23*r()
   const tip=(q,s)=>{
    const d=R*(.11+.78*q+.12*sin(q*PI)),u=s*.28*R*sin(PI*q)**.61
    return [x+cos(a)*d-sin(a)*u,y+R*(h*q*q+.19*sin(PI*q)+.085*s*s*sin(PI*q)),z+sin(a)*d+cos(a)*u]
   }
   let prev
   for(let k=0;k<=7;k++){
    const q=k/7
    const row=[-1,0,1].map(j=>garden.pt(...tip(q,j),colors[i%4],.39+.71*q+(j?.02:.21)))
    if(prev)garden.band(prev,row,false)
    prev=row
   }
   const v=tip(.49,0)
   light.beam([x,y,z],[v[0],y+R*h,v[2]],.018*R,0xff9f5e,4,.013*R,false)
   light.ell(v[0],y+R*h,v[2],.053*R,.101*R,.053*R,0xffedaa,5,3)
  }
 }
 // A sea-cut bridge with a rough underside, sponges at the fracture lines.
 for(let j=0;j<3;j++){
  for(let i=-8;i<=8;i++){
   const a=i*PI/16,x=sin(a)*(18.3+.8*r()),z=-110+j*6+1.22*cos(i*.74+j)
   const y=-40+cos(a)*(27.6+j*.8)
   const R=4.25+r()*1.7
   rockwork.push(['Granite'+(13+(i+8+j)%3),x,y,z,R*1.09,4.1+r()*2,R*1.25,i%2?0x466d73:0x386766,a,.16*sin(i),.122*cos(i)])
   if(j===0&&abs(i)>2){
    const f=R*(.41+sprout()*.28)
    plates.push(['Plate'+(i+8)%3,x*.93,y+.37,z-R*.91,f,f*.96,f,[0xa592b5,0xc38567,0x829573][(i+8)%3],i,.19,.21])
   }
   hit(x,y-4.75,z,R,9.8)
   if(abs(i)>6){
    stone.beam([x,-79,z],[x,y,z],6,0x295666,12,4.4)
    hit(x,-78,z,5,y+78)
   }
   for(let k=0;k<6;k++){
    const v=x+(r()-.5)*5,w=z+(r()-.5)*7,H=.78+r()*2.15
    garden.beam([v,y-2,w],[v-.6,y-4.4-H,w],.27,0x419987,6,.067)
    light.ell(v-.6,y-4.4-H,w,.137,.22,.137,k%2?0x69ebcd:0xffbd64,7,5)
   }
  }
 }
 // The shell's two enclosing lobes are open to the north and south.
 for(const s of [-1,1]){
  for(const [k,x,z,radius,top] of [[0,19,24,7,-15],[1,31,17,6,-27],[2,43,29,8,-22],[3,26,-22,4,-30],[4,20,64,8,-15]]){
   const u=x*s,v=z+s*2,h=top+78-(s<0?1.48+sin(4.7*k)*1.43:.8+.76*cos(1.33*k))
   const turn=s*(.11+.3*sprout())
   hit(u,-78,v,radius*1.15,h+4)
   const ring=(q,a,offset=0)=>{
    const y=-79+q*(h+1),rad=radius*(.62+.42*Math.exp(-((q-.61)**2)/.04)+.51*(1-q)**7-.59*q**14+.044*sin(10*a+q*7))+offset
    return [u+rad*sin(a+turn*q**2),y,v+rad*cos(a+turn*q**2)]
   }
   for(let i=0;i<40;i++){
    const a=tau*i/40,d=tau/40
    for(let j=0;j<26;j++){
     const q=j/26,e=(j+1)/26,lit=j>=12&&j<19&&i%4!==0
     const piece=lit?glass:metal
     piece.quad(ring(q,a),ring(q,a+d),ring(e,a+d),ring(e,a),lit?0x46bbab:j<11?blue:j>18?burgundy:0xe1a35e,.81+.16*cos(i*1.57))
    }
    if(i%4===0){
     arc(metal,q=>ring(.26+.74*q,a,.09),17,.187,gold)
     arc(light,q=>ring(.49+.207*q,a+.23,.12),6,.083,0xffcb69)
     const o=ring(.589,a+.236,.14)
     light.ell(...o,.42,.76,.42,0xffebb6,10,6)
    }
   }
   for(const q of [.37,.46,.74,.81,.88]){
    const [,,w]=ring(q,0)
    wheel(u,-79+q*(h+1),v,w-v+.32,.212,ivory)
   }
   bloom(u,h-78.92,v,radius*.69,12)
   light.ell(u,h-77,v,1.06,1.45,1.06,0xfeae67)
  }
 }
 // Curving beams and overlapping amber panes. The central skylight is
 // surrounded by twelve hanging filaments, like a bell seen from below.
 for(let k=0;k<=10;k++){
  const z=8+3.34*k
  const point=(a,d=0,off=0)=>[sin(a)*(12.4+1.7*sin(k*.33)+d),-46+(13.5+4*sin(k*.314)+d)*cos(a),z+off]
  for(let j=-14;j<14;j++){
   const a=j*PI/28,b=(j+1)*PI/28,A=point(a),B=point(b)
   if(k<10&&j%4===0){
    const k1=k+1
    const next=(v,d)=>[sin(v)*(12.4+1.7*sin(k1*.33)+d),-46+(13.5+4*sin(k1*.314)+d)*cos(v),z+3.34]
    metal.beam(point(a,-.22),next(a,-.22),.135,0xcf9151,7)
    for(const q of [-.091,.091]){
     const spread=point(a+q,-.24,1.7)
     metal.beam(point(a,-.23,.04),spread,.087,0xb78242,7,.064)
     metal.beam(spread,next(a,-.19),.068,gold,6,.092)
     light.ell(...spread,.104,.168,.111,(k+j)%3?0xe8fdfb:0xffb569,6,4)
    }
   }
   metal.beam(A,B,.31,k%5?gold:ivory,9)
   if(k<10){
    const next=t=>[sin(t)*(12.4+1.7*sin((k+1)*.33)),-46+(13.5+4*sin((k+1)*.314))*cos(t),z+3.34]
    glass.quad(A,B,next(b),next(a),(k+j)%4===0?0x5598b5:k%2?0x4ec5a7:0x6ccbc6)
   }
   if(j%2===0)hit(A[0],A[1]-1,A[2],1.89,2.32)
   if(k%5===0)light.beam(point(a,-.47),point(b,-.47),.09,0xffe78d,7)
  }
  for(const s of [-1,1]){
   const [x,y]=point(s*PI*.5)
   const base=[x,-79,z],end=[x,y,z]
   metal.beam(base,end,1.94,blue,10,.51)
   hit(x,-78,z,1.65,34)
   pier52(metal,light,x,y,z,k)
   if(k%2===0){
    // Tulip calyx and bronze collar grown out of the pier, not separate balls.
    for(let l=0;l<13;l++){
     const a=tau*l/13
     arc(metal,f=>[x+cos(a)*(.43+1.03*f*f),y-2.61+2.69*f,z+sin(a)*(.43+1.03*f*f)],8,.109,l%3===0?gold:burgundy)
    }
    for(const [r,h] of [[.54,-2.51],[.71,-1.54],[1.25,-.45]])wheel(x,y+h,z,r,.109,gold)
    bloom(x,y-.34,z,2.93,9)
    light.ell(x,y+.54,z,.67,.92,.67,0xffefbb)
   }
  }
 }
 // A scalloped frame, with a deep fold behind each translucent lobe.
 for(let i=0;i<16;i++){
  const a=i*tau/16,deep=i%2===0
  const petal=(u,v)=>{
   const q=12.3+(deep?8.9:6.6)*u
   const angle=a+.17*v*Math.pow(Math.max(0,sin(PI*u)),.54)
   return [q*sin(angle),-42+q*cos(angle),68-4.6*u+(v*v*1.4-2.7)*sin(PI*u)]
  }
  for(let j=0;j<10;j++){
   const u=j/10,v=(j+1)/10
   for(let k=-2;k<2;k++)garden.quad(petal(u,k*.5),petal(v,k*.5),petal(v,k*.5+.5),petal(u,k*.5+.5),deep?0xef8078:0x9a6194,.43+u*.84)
   for(const k of [-1,1])metal.beam(petal(u,k),petal(v,k),.113,gold,6)
   light.beam(petal(u,0),petal(v,0),.069,deep?0xffac70:0xffd0c5,6)
  }
  light.ell(...petal(1,0),.34,.43,.34,warmPearl(i),9,5)
 }
 function warmPearl(i){return i%2?0x9cf4de:0xffdfa2}
 // Nursery cupped under the rose window. Creepers curl back up its supports.
 for(const side of [-1,1]){
  for(let j=0;j<9;j++){
   const y=-63+1.87*j,x=side*(11+1.24*cos(j)),z=54+sin(j*1.7)*3
   metal.beam([x,-78,z],[x,y,z],1.64,blue,8,.48)
   bloom(x,y,z,2.15+sin(j*2.71)*.9,8)
   hit(x,-78,z,1.56,y+79)
   arc(garden,t=>[x+1.6*sin(t*tau*2),y-14+14*t,z+1.6*cos(t*tau*2)],26,.172,0x54946c)
  }
 }
 // An openwork rose window at the far end.
 rose52(metal,glass,light,arc)
 hit(0,-55.6,68,13.4,27)
 for(const s of [-1,1]){
  metal.beam([s*10,-80,68],[s*10,-48,68],3.26,blue,16,1.25)
  hit(10*s,-79,68,3.1,31)
 }
 for(let i=0;i<68;i++){
  const z=-76+r()*121,x=(i%2?1:-1)*(7.6+r()*26),y=-73+r()*8
  rockwork.push(['Granite'+(13+i%3),x,y-5,z,4.2,6,4.4,0x375673,.43*i])
  bloom(x,y,z,2.4+3.5*r(),10)
 }
 const brass=new T.MeshStandardMaterial({vertexColors:true,roughness:.49,metalness:.17,side:T.DoubleSide})
 const greens=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x220c19})
 const sand=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.89})
 const lit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 const glaze=new T.MeshPhongMaterial({vertexColors:true,transparent:true,opacity:.43,depthWrite:false,side:T.DoubleSide,shininess:64})
 // Light scattered in the water in front of the centre of the apse.
 const corona=new T.Mesh(new T.PlaneGeometry(46,46),new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
  uniforms:{beat:{value:0}},
  vertexShader:'varying vec2 vuv;void main(){vuv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 vuv;uniform float beat;void main(){
    vec2 p=vuv-.5;
    float radius=2.*length(p);
    float k=pow(max(0.,1.-radius),2.);
    float ray=pow(abs(sin(8.*atan(p.y,p.x))),6.);
    gl_FragColor=vec4(1.,.71,.31,(.23+.18*ray+beat*.52)*k);
  }`
 }))
 corona.position.set(0,-42,61);root.add(corona)
 const mats=[brass,sand,greens]
 const clock={value:0},shafts=recesses52(root,clock,corona.material.uniforms.beat)
 for(const m of mats)m.onBeforeCompile=s=>{
  s.uniforms.causticTime=clock
  s.vertexShader='varying vec3 reefP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nreefP=position;')
  s.fragmentShader='varying vec3 reefP;uniform float causticTime;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 uv46=reefP.xz+reefP.y*vec2(.36,.24);
    float d46=abs(sin(uv46.x*1.36+sin(uv46.y+causticTime*.51))+cos(uv46.y*1.2+sin(uv46.x*.71-causticTime*.41)));
    float gleam=1.-smoothstep(.03,.19,d46);
    float opening46=smoothstep(-67.,-26.,reefP.y);
    float glint46=sin(uv46.x*.817+uv46.y*1.71+sin(1.74*uv46.y-causticTime*.51))*.5+.5;
    float grain46=sin(reefP.x*43.+.34*sin(reefP.z*72.))*sin(reefP.y*21.+.481*cos(reefP.z*66.));
    float brass46=smoothstep(.159,.57,diffuseColor.r)*(1.-smoothstep(.47,.92,diffuseColor.b));
    diffuseColor.rgb*=mix(vec3(.43,.59,.66),vec3(.97,.94,.88),opening46)+vec3(.39*gleam+.083*grain46);
    totalEmissiveRadiance+=diffuseColor.rgb*(.024+.166*gleam+.071*opening46);
    totalEmissiveRadiance+=vec3(.21,.111,.036)*brass46*glint46*glint46;

  `)
 }
 const edges=reefs(root,rockwork,plates);edges(0)
 immersed(brass,'metal');immersed(sand,'ridge');immersed(greens,'frond');immersed(glaze,'glass')
 metal.attach(root,brass,'琉璃花房・螺肋');stone.attach(root,sand,'海蝕洞');garden.attach(root,greens,'海花')
 glass.attach(root,glaze,'孔雀綠玻璃');light.attach(root,lit,'珊瑚窗燈')
 return t=>{
  clock.value=t;shafts()
  const call=response(t,0,-44,24)
  corona.material.uniforms.beat.value=call+.12*sin(t*1.4)
  lit.color.setRGB(1.24+call*1.2,.94+call*.86,1.04+call*.26)
  glaze.opacity=.37+call*.23+.03*sin(t)
 }
}
