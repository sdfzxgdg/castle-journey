// Motion plate · 12 point gait instrument. All dimensions belong to the diagram only.
// Explicit space/time functions permit random-access QA without a playback-state history.
const {sin,cos,abs,PI,min,max,floor,sqrt,hypot,round,exp}=Math;
const tau=2*PI,T=11.8,clamp=(x,a=0,b=1)=>max(a,min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
const s5=x=>{x=clamp(x);return x*x*x*(10+x*(-15+6*x))},sstep=(a,b,t)=>s5((t-a)/(b-a));
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
const mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s],sub=(a,b)=>add(a,b,-1);
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>hypot(...a),unit=a=>mul(a,1/(len(a)||1));
const dir=a=>[cos(a),0,sin(a)],side=a=>[-sin(a),0,cos(a)],up=[0,1,0],delta=(a,b)=>len(sub(a,b));
const speed=t=>(1.38*sstep(.58,1.68,t)+3.32*sstep(2.74,4.09,t))*(1-sstep(8.89,10.74,t));
const cadence=t=>1.19+.293*speed(t),inter=(a,b)=>max(0,min(1,a/b));
const N=480,nt=round(T*N),Ds=new Float64Array(nt+1),Cs=new Float64Array(nt+1),Xs=new Float64Array(nt+1),Zs=new Float64Array(nt+1);
const heading=t=>1.16*sstep(5.507,8.779,t)-.281*sstep(2.546,4.512,t);
for(let i=1;i<=nt;i++){
 const t=(i-.5)/N,s=speed(t)/N;
 Ds[i]=Ds[i-1]+s;Cs[i]=Cs[i-1]+cadence(t)/N;
 Xs[i]=Xs[i-1]+s*cos(heading(t));Zs[i]=Zs[i-1]+s*sin(heading(t))
}
function sample(tab,t){
 const q=clamp(t*N,0,nt),i=min(nt-1,floor(q));
 return mix(tab[i],tab[i+1],q-i)
}
function timeAt(c){
 if(c<0)return c/1.19;
 if(c>Cs[nt])return T+(c-Cs[nt])/1.19;
 let a=0,b=nt;while(b-a>1){const m=(a+b)>>1;if(Cs[m]<c)a=m;else b=m}
 return (a+(c-Cs[a])/(Cs[b]-Cs[a]))/N
}
const path=t=>[sample(Xs,t),0,sample(Zs,t)],phase=t=>sample(Cs,t),
 stageName=t=>t<.58?'靜止':t<1.68?'起步':t<2.74?'行走':t<4.09?'加速':t<5.507?'快跑':t<8.779?'轉彎':t<8.89?'出彎':t<10.74?'減速':'站穩';
const SPAN=1.26,SIDE=.986,UPPER=.801,LOWER=.813,R=.17;
function point(t,x,z){const a=heading(t);return add(add(path(t),dir(a),x),side(a),z)}
function makeLane(i){
 const h=i%6,s=i<6?1:-1,x=(2.5-h)*SPAN,q=(h*.154+(s>0?0:.507))%1,contacts=[];
 for(let j=-3;j<ceil(Cs[nt])+4;j++){
  const c=j+q,td=timeAt(c),duty=.605-.132*sstep(.15,4.68,speed(td)),off=timeAt(c+duty);
  let t=(td+off)/2;if(t<1.003)t=0;else if(t>10.365)t=T;
  const a=heading(t),p=point(t,x,s*SIDE);
  contacts.push({td,off,mid:t,center:p,angle:a,toe:add(p,dir(a),R),phase:c,duty})
 }
 for(let i=1;i<contacts.length;i++) {
  const from=contacts[i-1],to=contacts[i],step=delta(from.center,to.center),
    scale=sstep(0,.316,step),fast=sstep(1.11,4.72,speed(.5*(from.off+to.td)));
  from.event={scale,lift:scale*(.141+.183*fast),toe:.44*scale,step};
 }
 return {i,h,s,x,q,contacts}
}
const ceil=Math.ceil,lanes=Array.from({length:12},(_,i)=>makeLane(i));
function rootPose(t){
 const c=phase(t),amp=clamp(speed(t)/4.7),move=sstep(.032,1.256,speed(t)),p=path(t),a=heading(t);
 const roll=move*(.021*sin(tau*c-.64)+.036*sin(tau*c*.5)+.049*(heading(t+.09)-heading(t-.09))/.17),
   pitch=.039*(speed(t+.17)-speed(t-.17))-.021*move*cos(tau*c+.81),
   spring=move*(.018+.017*amp)*cos(tau*c-.81),
   h=1.205-.092*amp+spring-.073*sstep(.39,.665,t)*(1-sstep(.665,1.1,t))-.042*sstep(10.11,10.557,t)*(1-sstep(10.557,11.193,t));
 const fore=add(mul(dir(a),cos(pitch)),up,sin(pitch)),
    tilt=add(mul(up,cos(pitch)),dir(a),-sin(pitch)),
    cross=add(mul(side(a),cos(roll)),tilt,sin(roll));
 return {p,a,h,fore,cross,up:add(mul(tilt,cos(roll)),side(a),-sin(roll)),pivot:add(p,up,h),pitch,roll}
}
function foot(t,l,root){
 const list=l.contacts,ix=list.findIndex(e=>e.td>t)-1,at=list[ix],next=list[ix+1],e=at.event;
 let u=clamp((t-at.off)/(next.td-at.off)),p=mix(u*u*(3-2*u),s5(u),.29),on=t<=at.off||e.step<1e-10,
  press=sstep(.726,.98,(t-at.td)/(at.off-at.td)),angle=mix(at.angle,next.angle,p),
  theta=e.toe*press*(1-sstep(0,.56,u))-.096*e.scale*sin(PI*sstep(.45,1,u))**2;
 const d=dir(angle);
 // Toe is the actual fixed world anchor. Heel rolls off the floor before toe release.
 const advance=add(at.toe,sub(next.toe,at.toe),p),swing=16*u*u*(1-u)*(1-u);
 const toe=add(add(advance,side(angle),l.s*.073*e.scale*swing),up,swing*e.lift*(1.16-.31*u));
 const heel=add(add(toe,d,-2*R*cos(theta)),up,2*R*sin(theta));
 const mid=mul(add(toe,heel),.5),ankle=add(mid,up,.107);
 const hip=add(add(root.pivot,root.fore,l.x),root.cross,.468*l.s);
 const v=sub(ankle,hip),dist=len(v),axis=unit(v);
 const pole=add(mul(root.fore,-.803),root.cross,.689*l.s);
 const bend=unit(add(pole,axis,-dot(pole,axis)));
 const length=(UPPER*UPPER-LOWER*LOWER+dist*dist)/(2*dist),k=sqrt(max(0,UPPER*UPPER-length*length));
 const knee=add(add(hip,axis,length),bend,k);
 return {name:(l.s===1?'A':'B')+(l.h+1),hip,knee,ankle,heel,toe,dist,mid,on,theta,at,next,e,u,angle,s:l.s,ix}
}
function frame(t){
 t=clamp(t,0,T);
 const root=rootPose(t),feet=lanes.map(l=>foot(t,l,root));
 return {t,root,feet,speed:speed(t),distance:sample(Ds,t),stance:feet.filter(f=>f.on).length,label:stageName(t)}
}


export {frame as catFrame,T as catDuration};
