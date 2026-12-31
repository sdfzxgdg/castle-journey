// Modal coefficients are authored for a mechanical prop (not measured steel).
// +Z forward, metres, radians. 200+ Hz recommended; no absolute clock forcing.
// hz (natural frequency), zeta (viscous ratio), limit, low frequency gain.
// The underside, hull, axle collars and sealed deck are structural carriers.
const families={
  room:   ['timber / sill pins',         1.82,.41,.050,.0188],
  pipe:   ['riveted copper elbow',       4.10,.35,.087,.0410],
  dome:   ['pressure shell / iron seat', 1.91,.46,.029,.0152],
  stack:  ['tall iron / flange',         1.30,.35,.050,.0215],
  cap:    ['sheet metal / capped pin',   3.62,.27,.098,.0480],
  jaw:    ['cast jaw / latched trunnion',2.04,.42,.023,.0168],
  teeth:  ['guard rail / leaf mounts',   5.38,.25,.056,.0340],
  vane:   ['batten / copper fabric',     1.38,.31,.073,.0360],
  folded: ['braced fabric / shoulder clevis',2.47,.49,.012,.0084],
  trim:   ['folded trim / rear bearing',2.65,.38,.020,.0143],
  tail:   ['tail relay only',            1.15,.42,.029,.0150]
};
export const latchBounds={center:[0,2.79,-3.135],x:[-.38,.38],y:[2.38,4.85],z:[-5.55,-2.53]};
export function profile(id,kind,k,pivot,host='model'){
 const [material,f,d,limitRad,gain]=families[kind];
 const hz=f+({room:.116*(k%7),pipe:.29*k,dome:.137*k,stack:.121*k,cap:.36*k,vane:.091*k}[kind]||0);
 const zeta=d+(kind==='room'?.041*(k%4):0);
 return {id,kind,host,pivot:Array.from(pivot),k,material,hz,zeta,limitRad,gain};
}
export function sample(part,drive,dt){
 const {kind,k,hz,zeta,gain,limitRad,pivot}=part;
 const {accel=0,roll=0,pitch=0,sway=0,lateral=0,damping=0,force=1,twist=0,mode='dry',braced=false}=drive;
 const side=pivot[0]<0?-1:1,load=force-1;
 // React to the local torque, not a global sinusoid. 'twist' is a filtered
 // differential in front/back angular speed, 'sway' is loaded-side bias.
 let torque=-load*(.83+.21*Math.cos(k*1.81))-.19*accel-.135*accel*side;
 switch(kind){
 case 'room':torque=torque*(pivot[2]<0?-.91:1)+roll*side*32+sway*.35+side*3.8*lateral;break;
 case 'pipe':torque=side*(torque+pitch*22.5);break;
 case 'dome':torque=-.86*load+.13*accel+pitch*(12+1.8*k)+roll*side*15-.22*twist;break;
 case 'stack':torque=-roll*(38-2.1*k)-.96*sway-.31*twist-5.1*lateral+.19*load*(k%2?-1:1)+.067*accel;break;
 case 'cap':torque=(torque+.34*twist+.28*sway)*side;break;
 case 'jaw':torque=load-.15*accel+pitch*8.1-.56*twist;break;
 case 'teeth':torque=-.92*load+.31*accel+.34*twist+.19*sway;break;
 case 'vane':torque=-.83*load+pitch*12.6-.21*accel+side*(.43*sway+14*roll+3.5*lateral)+.23*twist;break;
 case 'folded':case 'trim':torque=side*(-.75*load+.16*accel+pitch*(kind==='trim'?14:7))+sway*.71+roll*13;break;
 case 'tail':torque=-load*.66+pitch*14-.17*accel+.18*twist-4.75*lateral;break;
 }
 if((mode==='water'&&(kind==='jaw'||kind==='teeth'))||(braced&&(kind==='jaw'||kind==='teeth'))){
   part.angle=part.v=0;return 0;
 }
 // Smooth progressive stops ahead of mechanical pin limits.
 // Planted steps load the joints without rattling every attached part.
 // Iron flange drag and timber flex settle sooner; the lighter vane
 // is freer, with distinct response times. Authored hard stops unchanged.
 const dead=damping*({room:.31,stack:.42,tail:.32,vane:.18,pipe:.29,cap:.29}[kind]??.17);
 const target=.87*limitRad*Math.tanh(gain*(1-.63*dead)*torque/(.87*limitRad));
 const w=2*Math.PI*hz;
 let a=part.angle||0,v=part.v||0;
 const n=Math.max(1,Math.ceil(dt*240)),h=dt/n;
 for(let j=0;j<n;j++){
   v+=h*(w*w*(target-a)-2*(zeta+dead)*w*v);
   a+=v*h;
   if(Math.abs(a)>limitRad){a=Math.sign(a)*limitRad;v*= -.06}
 }
 part.angle=a;part.v=v;return a;
}
