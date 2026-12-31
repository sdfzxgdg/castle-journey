import {boostCap} from './native-boost.mjs.js';
// Aquatic and airborne controller bands use world metres per second.
const {min,max,abs,sign,sqrt}=Math;
// Horizontal cruise, including the held-forward band, shares one trim.
// Lift, water drag, time compression and the Shift multiplier stay independent.
export const airPace=.75;
export const fluid=Object.freeze({air:18.5*airPace,airBoost:26.2*airPace,rise:6.30,riseBoost:8.20,fall:5.9,
 sea:7.7,seaBoost:18.5,miniSea:4.75,miniSeaBoost:10.95});
export const unit=x=>min(1,max(0,x));
export const mix=(x,y,t)=>x+(y-x)*t;
export const loadAt=(a,b,x)=>{const q=unit((x-a)/(b-a));return q*q*(3-2*q)};
// The physical Shift ceiling is twice the stock range. Reserve a
// second, continuous band for visible work at the actual boat/air speed.
export const extraFluidWork=(stockCap,absSpeed)=>loadAt(stockCap,boostCap(stockCap),absSpeed);
export const pressure=(x,on,dt,fill,vent)=>x+max(-dt/vent,min(dt/fill,(on?1:0)-x));

// Integrate an exact straight speed ramp and then the constant-speed
// remainder. Known surfaces brake in advance; the original geometry keeps
// authority if an oncoming slope changes faster than the planned ramp.
export function liftStep(v,ask,boost,dt,above=Infinity,below=Infinity,long=0){
 const command=max(-1,min(1,ask));
 const trim=command>0?mix(fluid.rise,fluid.riseBoost,boost):fluid.fall;
 const travel=command>0?mix(17,25,boost):mix(16,22,boost);
 const wanted=command*mix(trim,travel,long);
 const room=gap=>sqrt(2*17.6*max(0,gap-.043-min(.07,dt*abs(v)*.45)));
 const target=max(-room(below),min(room(above),wanted));
 const brakes=!target||v*target<0||abs(target)<abs(v),a=brakes?24:17.1;
 const t=min(dt,abs(target-v)/a),next=v+sign(target-v)*a*t;
 return {v:next,dy:.5*(v+next)*t+target*(dt-t)};
}
