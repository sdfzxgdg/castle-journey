// Hand-painted vector marks in the local tangent plane. North is at -Z
// on the terrain, and positive X projects to the left of the helmsman.
const {PI,max,min,sin,cos,hypot,round,floor}=Math
const faceCache=new WeakMap()
const sweep=2.249
export const speedMark52=v=>sweep*(min(10,Math.abs(v))*.1+min(50,max(0,Math.abs(v)-10))*.02-1)
export const elevationMark52=y=>sweep*(min(2000,max(0,y))*.001-1)
// Coordinates are pairs of decimal digits, (0,0) being upper-left.
const glyph={
 0:[[2,0,7,0,9,2,9,7,7,9,2,9,0,7,0,2,2,0]],
 1:[[1,3,4,0,4,9],[1,9,8,9]],
 2:[[0,2,2,0,7,0,9,2,9,4,0,9,9,9]],
 3:[[0,1,2,0,7,0,9,2,7,4,4,4],[7,4,9,6,9,7,7,9,2,9,0,8]],
 4:[[7,9,7,0,0,6,9,6]],
 5:[[9,0,0,0,0,4,2,3,7,3,9,5,9,7,7,9,2,9,0,8]],
 6:[[8,0,4,0,1,2,0,5,0,7,2,9,7,9,9,7,9,5,7,4,2,4,0,6]],
 7:[[0,0,9,0,3,9]],
 8:[[2,0,7,0,9,2,7,4,2,4,0,2,2,0],[2,4,0,6,0,7,2,9,7,9,9,7,9,6,7,4]],
 9:[[8,4,6,5,2,5,0,4,0,2,2,0,7,0,9,2,9,6,7,9,2,9]],
 m:[[0,9,0,3,2,3,4,4,4,9],[4,4,6,3,8,3,9,4,9,9]],
 s:[[9,3,2,3,0,4,2,6,7,6,9,8,7,9,0,9]],
 '/':[[0,9,9,0]],'×':[[1,1,8,8],[1,8,8,1]],
 N:[[0,9,0,0,9,9,9,0]],E:[[9,0,0,0,0,9,9,9],[0,4,6,4]],
 S:[[9,1,7,0,2,0,0,2,2,4,7,5,9,7,7,9,2,9,0,8]],W:[[0,0,2,9,5,4,7,9,9,0]]
}
export function dialImage52(T,key){
 let cached=faceCache.get(T)
 if(!cached){cached={};faceCache.set(T,cached)}
 if(cached[key])return cached[key]
 const N=384,R=N/2,b=new Uint8Array(4*N*N)
 const air=key==='alt',pole=key==='rose'
 const base=air?[26,61,61]:pole?[35,46,42]:[243,223,174]
 const ink=air||pole?[255,236,176]:[38,36,27],red=air||pole?[246,103,51]:[165,44,21],gold=[191,142,62]
 let n=3427
 const rand=()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296)
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const x=(i-R)/R,y=(j-R)/R,t=hypot(x,y)
  const stain=.993+.061*(rand()-.5)-.271*t**8+.034*sin(21*x+11*y)*sin(29*y-7*x)
  const k=(i+j*N)*4
  for(let h=0;h<3;h++)b[k+h]=max(0,min(255,base[h]*stain))
  b[k+3]=255
 }
 function line(x1,y1,x2,y2,r,color=ink){
  x1=(x1+1)*R;x2=(x2+1)*R;y1=(y1+1)*R;y2=(y2+1)*R
  const hit=max(.72,r*R),dx=x2-x1,dy=y2-y1,L=dx*dx+dy*dy||1
  for(let j=max(0,floor(min(y1,y2)-hit-1));j<min(N,max(y1,y2)+hit+1);j++)
   for(let i=max(0,floor(min(x1,x2)-hit-1));i<min(N,max(x1,x2)+hit+1);i++){
    const x=i-x1,y=j-y1,t=max(0,min(1,(x*dx+y*dy)/L)),m=min(1,hit+.5-hypot(x-t*dx,y-t*dy))
    if(m<=0)continue
    const q=(i+j*N)*4
    for(let h=0;h<3;h++)b[q+h]=round(b[q+h]+m*(color[h]-b[q+h]))
   }
 }
 function letters(txt,x,y,H,c=ink){
  const step=H*.886,w=H*.608
  let cursor=x-(txt.length-1)*step*.5-w*.5
  for(const letter of txt){
   for(const a of glyph[letter]){
    for(let i=2;i<a.length;i+=2)line(cursor+w*a[i-2]/9,y+H*(.5-a[i-1]/9),cursor+w*a[i]/9,y+H*(.5-a[i+1]/9),H*.079,c)
   }
   cursor+=step
  }
 }
 function ring(r,w,color=ink,a=0,l=2*PI){
  for(let j=0;j<128;j++){
   const t=a+l*j/128,u=t+l/128
   line(r*sin(t),r*cos(t),r*sin(u),r*cos(u),w,color)
  }
 }
 ring(.949,.01,gold)
 if(pole){
  for(let i=0;i<72;i++){
   const a=i*PI/36,L=i%3===0?.811:.891
   line(L*sin(a),L*cos(a),.941*sin(a),.941*cos(a),i%9?.006:.016)
  }
  ring(.784,.008,gold);ring(.301,.011,gold)
  for(let i=0;i<8;i++){
   const a=i*PI/4,c=cos(a),s=sin(a),r=i%2?.36:.521
   const hue=i===0?red:i%2?gold:ink
   for(let j=-8;j<8;j++){
    const d=j*.013
    line(c*d,-s*d,r*s,r*c,.009,j<0?hue:gold)
   }
   if(i%2===0)letters('NESW'[i/2],.663*s,.663*c,.186,hue)
  }
 }else{
  ring(.923,.016,ink,-sweep,2*sweep)
  ring(.707,.008,gold,-sweep,2*sweep)
  for(let j=0;j<=50;j++){
   const a=sweep*(j/25-1),s=sin(a),c=cos(a),main=j%5===0
   const r=main?.727:.844
   line(s*r,c*r,s*.926,c*.926,main?.016:.007,ink)
   if(main)letters(String(air?j*.4:j<=25?j*.4:10+(j-25)*2),s*.588,c*.588,j%25===0?.151:.117)
  }
  if(!air)ring(.862,.047,red,speedMark52(39.3),sweep-speedMark52(39.3))
  else ring(.862,.047,red,elevationMark52(1850),sweep-elevationMark52(1850))
  letters(air?'×100m':'m/s',0,-.359,.122)
  line(-.294,-.508,.294,-.508,.009,gold)
  if(air){
   line(-.227,-.713,-.096,-.571,.018);line(-.096,-.571,.022,-.693,.018)
   line(-.031,-.69,.073,-.595,.018);line(.073,-.595,.199,-.713,.018)
  }else{
   for(let i=0;i<3;i++){
    const x=i*.118-.133
    line(x-.07,-.578,x+.029,-.631,.019,red)
    line(x+.029,-.631,x-.07,-.694,.019,red)
   }
  }
 }
 const tex=new T.DataTexture(b,N,N,T.RGBAFormat)
 tex.colorSpace=T.SRGBColorSpace;tex.generateMipmaps=true;tex.anisotropy=4
 tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.needsUpdate=true
 cached[key]=tex
 return tex
}
