// Ground-relative tolerances stay in the pilot. This is an unsigned
// 1/8 m upper envelope from the actual port assets, not building boxes.
// Use a finer grid downtown, where we can fly along the clock face.
export const sheets=[
 {x:5140-640,z:4510-592,w:640,h:572,scale:2},
 {x:5140-96,z:4510-74,w:384,h:500,scale:.5}
]
export function decodePort(a){
 const invalid=()=>{throw Error('港城航線資料不完整，請檢查試玩檔。')}
 if(!(a instanceof ArrayBuffer)||a.byteLength<16||a.byteLength>2232400||a.byteLength%2)invalid()
 const file=new DataView(a),word=i=>file.getUint16(i*2,true)
 if(word(0)!==0x4250||word(1)!==52)invalid()
 let cursor=2
 const maps=sheets.map(({w,h})=>{
  if(cursor+2>file.byteLength/2||word(cursor++)!==w||word(cursor++)!==h)invalid()
  const out=new Uint16Array(w*h)
  let j=0
  while(j<out.length){
   if(cursor+2>file.byteLength/2)invalid()
   const n=word(cursor++),value=word(cursor++)
   if(!n||j+n>out.length||value>8192)invalid()
   out.fill(value,j,j+n);j+=n
  }
  return out
 })
 if(cursor!==file.byteLength/2)invalid()
 return maps
}
export function upperEdge(maps,x,z,r=.82){
 let j=x-r>=5044&&x+r<5236&&z-r>=4436&&z+r<4686?1:0
 const s=sheets[j],data=maps[j]
 const u=(x-s.x)/s.scale,v=(z-s.z)/s.scale,d=r/s.scale
 const x1=Math.max(0,Math.floor(u-d)),x2=Math.min(s.w-1,Math.floor(u+d))
 const z1=Math.max(0,Math.floor(v-d)),z2=Math.min(s.h-1,Math.floor(v+d))
 let top=0
 for(let b=z1;b<=z2;b++)for(let a=x1;a<=x2;a++){
  const k=b*s.w+a
  if(data[k]>top)top=data[k]
 }
 return top/8
}
