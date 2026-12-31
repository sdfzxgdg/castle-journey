// Static shade from eaves, trunks and tree crowns extends well beyond the
// short moving shadow map. Single shared RGB atlas, one channel per district.
export function underlight(T){
 const N=640,A=new Uint8Array(N*N*4).fill(255)
 const tex=new T.DataTexture(A,N,N)
 tex.minFilter=T.LinearMipMapLinearFilter;tex.magFilter=T.LinearFilter;tex.generateMipmaps=true
 function stamp(i,x,z,r,d,a,box=false){
  const cx=320+2*x,cz=320+2*z,w=2*r,h=2*d
  for(let j=Math.max(0,Math.floor(cz-h));j<=Math.min(N-1,cz+h);j++){
   let v=(j-cz)/h
   for(let k=Math.max(0,Math.floor(cx-w));k<=Math.min(N-1,cx+w);k++){
    let u=(k-cx)/w
    let fade=box?Math.min(1,(1-Math.max(Math.abs(v),Math.abs(u)))*4):1-v*v-u*u
    if(fade<=0)continue
    let index=(j*N+k)*4+i
    A[index]=Math.max(i===1?97:107,A[index]*(1-a*fade))
   }
  }
 }
 return {stamp,tex}
}
