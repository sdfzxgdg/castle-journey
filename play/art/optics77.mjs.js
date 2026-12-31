// A point on the 36×24 negative, measured from the top left. The pointer
// never steers the player. A selected point anchors only a deliberate zoom.
const {hypot,sin,cos,atan2,asin,sqrt,abs,min,max}=Math
export function focusPoint(u,v,gate){
 if(!gate||!Number.isFinite(u)||!Number.isFinite(v))return null
 const x=(u-gate.x)/gate.w,y=(v-gate.y)/gate.h
 if(x<0||y<0||x>1||y>1)return null
 if(hypot(x-.5,y-.5)<.027)return {x:.5,y:.5}
 return {x:max(.025,min(.975,x)),y:max(.025,min(.975,y))}
}
export function anchorZoom(angle,roll,from,to,point,height){
 // Local camera looks down -Z with YXZ order. Preserve the selected
 // world ray, including deck roll, without imposing a following camera.
 const w=height===24?36:24
 const x=w*(point.x-.5),y=height*(.5-point.y)
 const dx=x*cos(roll)-y*sin(roll),dy=x*sin(roll)+y*cos(roll)
 const rise=(dy*cos(angle)+from*sin(angle))/hypot(dx,dy,from)
 const projected=rise*sqrt(1+dx*dx/(dy*dy+to*to))
 if(abs(projected)>=.997)return null
 const pitch=asin(projected)-atan2(dy,to)
 if(abs(pitch)>1.53||from*cos(angle)-dy*sin(angle)<=0||to*cos(pitch)-dy*sin(pitch)<=0)return null
 return {dx:atan2(-dx,from*cos(angle)-dy*sin(angle))-atan2(-dx,to*cos(pitch)-dy*sin(pitch)),dy:angle-pitch}
}
