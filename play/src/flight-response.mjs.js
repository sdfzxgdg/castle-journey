// Free flight only: one phase drives both the wing rig and the small
// acceleration ripple. +sin(angle) raises the wings. cos(angle)<0 is
// the downstroke, so a positive cos-displacement has upward acceleration.
import {fluid,loadAt,unit,mix,extraFluidWork} from './fluid-drive.mjs.js';
const {PI,expm1,cos,min,max}=Math,TAU=2*PI;
const wrap=x=>x-TAU*Math.floor(x/TAU);
export const FLIGHT_BODY_HEIGHT=11.7;
export const DEFAULT_FLAP=5.81;
export function wingResponse(){
 let angle=0,climb=0,glide=0,ram=0,speed=0,extra=0;
 function restart(t=0){angle=wrap(t);climb=glide=ram=speed=extra=0;}
 function step(dt,{vertical=0,bow=0,pressure=0,margin=0}={}){
  // Integrate the filtered drive, not its final value, into the phase.
  // Identical constant inputs do not depend on the frame partition.
  const tau=.224,key=-expm1(-dt/tau);
  const up=unit(vertical/mix(fluid.rise,fluid.riseBoost,pressure));
  const down=unit(-vertical/fluid.fall);
  const trim=unit((bow-fluid.air)/(fluid.airBoost-fluid.air));
  const chart=loadAt(fluid.air*.76,fluid.airBoost,bow);
  const drift=DEFAULT_FLAP+1.45*chart+.68*up-.68*down;
  angle=wrap(angle+drift*dt+tau*key*(1.45*(speed-chart)+.68*(climb-up)-.68*(glide-down)));
  climb+=key*(up-climb);glide+=key*(down-glide);ram+=key*(trim-ram);speed+=key*(chart-speed);
  const airspeed=DEFAULT_FLAP+1.45*speed+.68*climb-.68*glide;
  // Extend the real wing-joint sweep at high forward speed. Keep the
  // existing phase (including its lift pulse) and maximum climbing reach.
  extra+=key*(extraFluidWork(fluid.airBoost,bow)-extra);
  const stockStroke=.395+climb*(.089+.018*pressure)-.128*glide;
  const stroke=Math.min(.502,stockStroke+.068*extra*(1-.5*climb));
  const pitch=-climb*(.273+.015*pressure)+.230*glide+.090*ram*(1-.84*climb-.58*glide);
  const height=.050*min(up,climb)*loadAt(.23,1.92,margin)*cos(angle);
  return {angle,rate:airspeed,stroke,pitch,climb,glide,ram,strokeY:height};
 }
 return {restart,step};
}
export const flightView=s=>s.flightResponse?.strokeY?{...s,y:s.y-s.flightResponse.strokeY}:s;
