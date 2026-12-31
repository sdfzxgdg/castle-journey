// Display the two physical depth measurements used by D8, even while coasting.
import {surfaceAt} from './atlas.mjs.js'
function depth(x,z){
 const h=surfaceAt(x,z)
 return h?.water==null?0:h.water-h.y
}
export function soundings(s){
 const under=depth(s.x,s.z),bow=depth(s.x+12.7*Math.sin(s.yaw),s.z+12.7*Math.cos(s.yaw))
 return {under,bow,wet:under>=3.8&&bow>=8,display:'水深 '+under.toFixed(1)+' m　船首 '+bow.toFixed(1)+' m'}
}
export function waterArrival(s){
 const {wet,under}=soundings(s)
 if(wet)return '按 E 放艇'
 return under<3.8?'水淺，請駛往較深的水域':'船首水淺，請轉向深水處'
}
export function problem(fish,s){
 const {bow,under}=soundings(s)
 switch(fish.reason){
  case 'slow':return fish.active?'潛艇還在滑行，放開方向鍵，浮穩後再按 E。':'仍在滑行，停穩後再按 E。'
  case 'shallow':return fish.active?'母堡需要一圈深水，請往空曠海面移動再接合。':under<3.8?'堡下水深 '+under.toFixed(1)+' m，至少需 3.8 m。':bow<8?'船首水深 '+bow.toFixed(1)+' m，朝向 8 m 以上的深水。':'船首兩側空間不足，換個方向再試。'
  case 'launchBlocked':return '零件落水路徑受阻，請遠離岸邊或礁石。'
  case 'dockDepth':return '仍在水下，按住空白浮出，等艇身穩定再按 E。'
  case 'dockBow':return '船首有漂浮機件，沿外側游到開闊水面，再按 E。'
  case 'overhead':return '上方有零件，先下潛一點游到外側，再浮出水面。'
  case 'reef':return '鰭或艉舵快碰到障礙了，先退開一些再轉向。'
  case 'floatSpace':return '兩側或船尾太靠岸了，請往開闊深水處移動。'
  case 'near':case 'blocked':return '接合路徑受阻，請移到開闊水面再按 E。'
  case 'dry':return '完整大堡需先降在水面。'
  default:return '目前無法完成拆裝，請確認停靠位置與堡身狀態。'
 }
}
export function mooring(notice){
 let pending=0,recovery=null
 function cancel(){pending=0;recovery=null}
 function request(s,fish){
  if(pending){const action=recovery?'回裝':'放艇';cancel();notice('已取消'+action+'。');return}
  if(fish.phase==='sailing'){
   const a=fish.helmData()
   if(a.aligning){fish.toggle();notice('已取消對位，繼續自由航行。');return}
   if(fish.read().depth<=1.3&&(Math.abs(a.speed)>.55||Math.abs(a.dy)>.7)){
    pending=6;recovery=fish
    notice('已預約回裝。鬆開方向鍵讓甲骨魚滑停，E 取消。')
    return
   }
  }
  if(!fish.active&&s.mode==='swim'&&soundings(s).wet&&Math.abs(s.v)>.08){
   pending=6
   notice('已預約放艇。鬆開方向鍵就會煞停，E 取消。')
  }else if(!fish.toggle())notice(problem(fish,s))
 }
 function before(s,input,dt){
  if(!pending)return input
  pending-=dt
  if(recovery){
   const boat=recovery
   if(boat.phase!=='sailing'||s.mode!=='swim'||pending<=0||input.rise<0){
    cancel();notice('已取消回裝，甲骨魚可繼續航行。');return input
   }
   const {speed,dy}=boat.helmData()
   if(input.drive||input.strafe||Math.abs(speed)>.22||Math.abs(dy)>.55)return input
   cancel()
   if(!boat.toggle())notice(problem(boat,s))
   else notice('已停穩，正在回收母堡零件。')
   return {...input,rise:0}
  }
  if(s.mode!=='swim'||s.mini||pending<=0){
   cancel();notice('放艇已取消，請在深水面鬆開方向鍵再試。');return input
  }
  return input.drive||input.strafe?input:{...input,moor:true}
 }
 function after(s,fish,input){
  if(!pending||recovery)return
  if(s.mode!=='swim'){cancel();notice('已離開水面，取消放艇。');return}
  if(!input.moor||Math.abs(s.v)>.06||Math.abs(s.vy)>.32)return
  cancel()
  if(!fish.toggle())notice(problem(fish,s))
  else notice('已停穩，正在拆出甲骨魚。')
 }
 return {request,before,after,cancel,get pending(){return pending>0}}
}
