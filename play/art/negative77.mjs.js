// A separate exposure in the real camera frustum. No CSS, HUD or 2-D upsampling.
// The main gallery lends its existing colour/depth passes for the duration of
// one print; it never holds a second high-resolution world or shadow atlas.
import * as T from '../vendor/three.module.min.js'

export function crop77(px,py,gate,quality,limit=16384){
 if(!gate||!Number.isFinite(gate.w)||!Number.isFinite(gate.h)||gate.w<=0||gate.h<=0)return null
 const landscape=gate.filmHeight===24
 const long=Math.floor(Math.min(limit,quality?1536:1152)/3)*3
 if(long<384||Math.max(px*gate.w,py*gate.h)>=long*.97)return null
 return {w:landscape?long:2*long/3,h:landscape?2*long/3:long}
}
export function cropLens77(camera,gate){
 const p=camera.projectionMatrix,base=p.clone(),a=camera.aspect,fov=camera.fov
 // The gate is centred. Preserve the physical horizontal and vertical
 // angles from the viewfinder, including the roll of a ship or a plane.
 p.elements[0]/=gate.w;p.elements[5]/=gate.h
 camera.aspect=a*gate.w/gate.h
 camera.fov=360/Math.PI*Math.atan(1/p.elements[5])
 camera.projectionMatrixInverse.copy(p).invert()
 return ()=>{camera.aspect=a;camera.fov=fov;p.copy(base);camera.projectionMatrixInverse.copy(p).invert()}
}

export function darkroom77(renderer,draw){
 const screen=renderer.domElement
 let last=null
 function expose(world,view,quality,wet,inside,cabin,cabinEye,film){
  const gate=film.frame
  const gl=renderer.getContext()
  const plan=crop77(screen.width,screen.height,gate,quality,renderer.capabilities.maxTextureSize)
  if(!plan||gl.isContextLost()){last={source:'buffer'};return null}
  const {w,h}=plan,start=performance.now()
  const target=new T.WebGLRenderTarget(w,h,{depthBuffer:false,stencilBuffer:false,generateMipmaps:false})
  const restore=cropLens77(view,gate),house=cabin&&cabinEye!==view?cropLens77(cabinEye,gate):null
  const before=renderer.getRenderTarget()
  try{
   draw(world,view,quality,wet,inside,cabin,cabinEye,film,target)
   const raw=new Uint8Array(w*h*4)
   renderer.readRenderTargetPixels(target,0,0,w,h,raw)
   if(gl.isContextLost()||raw[3]!==255||raw[raw.length-1]!==255)throw Error('沖印未取得完整畫格')
   const page=document.createElement('canvas');page.width=w;page.height=h
   const ctx=page.getContext('2d',{alpha:false})
   const picture=ctx.createImageData(w,h)
   const n=w*4
   for(let i=0,j=(h-1)*n;i<h;i++,j-=n)picture.data.set(raw.subarray(j,j+n),i*n)
   ctx.putImageData(picture,0,0)
   last={source:'frustum',w,h,ms:Math.round((performance.now()-start)*10)/10}
   return page
  }catch(err){
   // If the device cannot hold the larger frame, the ordinary scaled
   // viewport will be drawn just below using the same time and camera.
   last={source:'buffer',error:String(err).slice(0,120)}
   return null
  }finally{
   restore();house?.();renderer.setRenderTarget(before);target.dispose()
  }
 }
 return {expose,read:()=>last}
}
