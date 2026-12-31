// Solve boots on both foot plates before release. As lift builds, the
// pelvis rolls over the handles, the legs trail, the eyes keep the horizon.
import {Motions} from './poses.mjs.js'
const {sin,cos,min,max,PI}=Math
const clamp=x=>max(0,min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)}
const put=(to,from)=>{for(let i=0;i<6;i++)to[i]=from[i]||0}
export function wingPose92(b,ride,cue,t,still){
 const air=ride.float,s=Motions.size,flare=sin(PI*air)
 const weight=still?0:air,speed=ride.speed,roll=ride.bank
 const gust=weight*(.009*cos(2.3*t)+.006*sin(4.19*t)),bank=roll*.109
 const press=clamp(.11+speed*.28+flare*.57)
 const lean=.085+.969*air+.128*flare
 const hip=.481-.039*press+.165*air+gust*.86
 const center=.006-.074*air-.033*flare
 put(b.Body,[lean,0,bank*.97,roll*.028,hip/s-.589,center/s])
 put(b.Chest,[.142-.033*air+gust,.044*roll,-bank*.52,0,.002*sin(2.7*t),0])
 put(b.Head,[-lean*.891-.111-1.5*gust,roll*.34+.042*sin(t*1.47),-.276*roll])
 b.Pack[0]+=.077*air-.038*flare-gust
 for(const side of [-1,1]){
  const k=side>0?'L':'R'
  const low=Motions.legFrame(side,((.481-.039*press)-.079)/s,(side*.032-.006+.033*flare)/s,side*(.114/s-.094),0,side*.08)
  const leg=clamp(air*1.077),wave=weight*sin(t*3.04+side*.88)
  const plant=low[0][0]-lean
  put(b['Thigh'+k],[plant*(1-leg)+(.058+.073*side-.096*wave)*leg,0,low[0][2]*(1-leg)+side*.135*leg])
  put(b['Shin'+k],[low[1][0]*(1-leg)+(.293-side*.119+.052*wave)*leg,0,0])
  put(b['Boot'+k],[low[2][0]*(1-leg)+(.217+.07*wave)*leg,side*.094,low[2][2]*(1-leg)])
 }
 cue.run=speed*.61;cue.lag=.19+air*.62;cue.drop=1
 cue.ripple=weight*(.47+.221*sin(t*4.68));cue.sway=roll*.11
 cue.phase=t*4.37;cue.lift=.601*air+.098*wavelet(t)*weight;cue.grab=0
}
function wavelet(t){return sin(t*4.773)+.49*sin(t*7.31)}
