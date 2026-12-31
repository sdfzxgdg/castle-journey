// A small live crop keeps the WebGL scene behind the glass on WKWebView,
// including configurations where backdrop-filter skips the accelerated canvas.
export function glass90(scene){
 const help=document.getElementById('help'),map=document.getElementById('map')
 const menu=help.querySelector('.book'),chart=map.querySelector('.book')
 const plain=matchMedia('(prefers-reduced-transparency: reduce)')
 const clip=document.createElement('div'),tile=document.createElement('canvas')
 clip.className='mist90';clip.setAttribute('aria-hidden','true');clip.append(tile)
 const brush=tile.getContext('2d',{alpha:false})
 let last=-Infinity,owner=null,disabled=false
 function clear(){
  if(owner){clip.remove();owner=null}
 }
 return function update(stamp,live){
  const parent=!help.hidden?menu:!map.hidden?chart:null
  if(!parent||!live||!brush||plain.matches||disabled){clear();return}
  if(parent===owner&&stamp-last<100)return
  last=stamp
  const box=parent.getBoundingClientRect()
  if(!box.width||!box.height)return clear()
  const sw=scene.width/innerWidth,sh=scene.height/innerHeight
  const w=Math.ceil((box.width+72)/5),h=Math.ceil((box.height+72)/5)
  if(tile.width!==w||tile.height!==h){tile.width=w;tile.height=h}
  try{
   brush.fillStyle='#e4ede9';brush.fillRect(0,0,w,h)
   brush.drawImage(scene,(box.left-36)*sw,(box.top-36)*sh,(box.width+72)*sw,(box.height+72)*sh,0,0,w,h)
   if(parent!==owner){parent.prepend(clip);owner=parent}
  }catch{disabled=true;clear()}
 }
}
