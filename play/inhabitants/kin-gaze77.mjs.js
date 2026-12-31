// Corneal curvature and both tarsal edges, bound to the existing lid.
// The white edge of the lower lashes belongs to the fur, not to the pupil.
const {PI,cos,sin,abs,sqrt}=Math
export function forestGaze77({deer,young,pale,point,pigment,strand,n,source}){
 for(let side of [-1,1]){
  const bone=source[side<0?'LidL':'LidR']
  if(!Number.isInteger(bone))throw Error('missing eye socket')
  const X=deer?.1055:.161,Y=deer?1.496:.736,Z=deer?.805:.82
  const outside=deer?.757:.779,front=sqrt(1-outside*outside)
  const size=young?1.081:1
  const width=(deer?.036:.032)*size,H=(deer?.024:.0178)*size
  const umber=deer?young?0x955028:0x7e451f:young?0x804520:0x6b3e20
  function pt(u,v,d,c,l=1,dry=-.955){
   const normalU=u/width*.46,normalV=v/H*.42
   const nx=side*(outside-normalU*front),nz=front+normalU*outside
   const idx=point(side*(X+outside*d-front*u),Y+v-.217*u,Z+front*d+outside*u,pigment(c),l,bone,dry)
   const len=Math.hypot(nx,normalV,nz)
   n[3*idx]=nx/len;n[3*idx+1]=normalV/len;n[3*idx+2]=nz/len
   return idx
  }
  function band(last,row,closed=true){
   if(!last)return
   for(let i=closed?0:1;i<row.length;i++){
    let j=(i+row.length-1)%row.length
    const a=last[j],b=last[i],c=row[j],d=row[i]
    if(side<0){strand(a,b,c);strand(b,d,c)}
    else{strand(a,c,b);strand(b,c,d)}
   }
  }
  let last=null
  for(let [radius,lift,tint] of [[1.13,.014,0x301b11],[1,.023,0x190e0b],[.84,.028,0x3e1d0f],[.67,.031,umber],[.57,.0326,0x32180f],[.47,.034,0x110f0c],[.14,.035,0x17120e]]){
   const row=[]
   for(let j=0;j<18;j++){
    const a=2*PI*j/18
    const v=H*sin(a)*radius*(1-.185*abs(cos(a)))
    const u=width*cos(a)*radius
    row.push(pt(u,v,lift*size+.006-(deer?.002:0),tint,1.11-.4*sin(a)))
   }
   band(last,row);last=row
  }
  const top=pt(0,0,.0351*size+.006-(deer?.002:0),0x120c0b)
  for(let j=0;j<last.length;j++)strand(last[j],last[(j+1)%last.length],top)
  // A small broken reflection with an ivory sky and umber bounce.
  for(const [x,y,w,h,c] of [[.23,.34,.123,.176,0xffefd1],[-.32,-.56,.083,.06,0xd18c52]]){
   const offset=.035*size+.007-(deer?.002:0),m=pt(x*width,y*H,offset+.0005,c)
   let first,prior
   for(let j=0;j<8;j++){
    const k=j*PI/4,idx=pt((x+cos(k)*w)*width,(y+sin(k)*h)*H,offset,c)
    if(!j)first=idx
    else strand(m,prior,idx)
    prior=idx
   }
   strand(m,prior,first)
  }
  for(let sign of [-1,1]){
   let prev=null
   for(let j=0;j<13;j++){
    const a=j/12,curve=sin(a*PI)**.696,u=(a*2-1)*width
    const v=sign*H*(.99*curve+.034),w=H*(.127+.132*curve)
    const d=.021*size+.006+.002*curve-.004*(1-curve)
    const dark=sign>0?0x2e1b10:0x673819
    const row=[pt(u,v,d,dark,.86),pt(u,v+sign*w,d+.0014,dark,1.06),pt(u,v+sign*w*1.83,d-.008,sign>0?0x844524:deer?0xca9766:pale?0xdb974c:0xa47750,.84,.4)]
    band(prev,row,false);prev=row
   }
  }
 }
}
