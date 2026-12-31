// First-person free arms. No camera or root offsets. The loaded side and
// the open side come from the movement plates, in roster order.
// Right swing, left swing, elbow width, resting forearm roll, finger curl.
const style=[
 [1,1,0,.42,.23], // green coat, fitted gloves use a different bind axis
 [.62,.98,-.046,1.21,.44], // riveter guards the tool pouch
 [.7,.87,-.062,1.51,.31],  // seamstress
 [1.09,1.13,.051,1.74,.16], // wind
 [.81,.9,-.034,1.47,.24],   // lantern
 [.74,1.07,-.02,1.39,.34],  // baker
 [.73,1.18,.027,1.72,.42],  // coil on the right
 [.68,1.15,.052,1.33,.23],  // pail
 [.84,.88,.026,1.58,.51],   // wood basket
 [.8,1.05,.009,1.83,.17],   // seeds
 [.91,1.03,.014,1.52,.36]   // parasol
]
const {sin,cos,PI,min,max}=Math
const clamp=x=>max(0,min(1,x))
function free(z,touch){
 if(touch||z.climb||z.pull>=0)return 0
 const u=clamp(1-max(z.air*3,z.action*6))
 return u*u*(3-2*u)
}
export function easeHands77(b,z,id,t,still,touch){
 const w=free(z,touch)
 if(!w)return
 const profile=style[id],walk=z.weight,run=walk*z.run,motion=still?.26:1
 // Use the common slow lift of the legacy sleeves (look-down response).
 // Their alternating stride belongs to a different skeleton and would
 // drift out of phase with the feet. The left boot lands near phase zero.
 const lift=-(b.ArmL[0]+b.ArmR[0])*.5
 const phase=2*PI*z.phase+.78*run
 for(let i=0;i<2;i++){
  const s=2*i-1,k=i?'L':'R',arm=b['Arm'+k],el=b['Elbow'+k],hand=b['Hand'+k]
  const swing=-s*cos(phase-.16)*walk*profile[i]*motion
  const lag=-s*sin(phase-.34)*walk*motion
  const bracing=i?0:1-profile[i]
  const breath=sin(t*2.31+.63*s+id*.41)*(1-walk)*(still?0:1)
  const width=profile[2]+(id===9&&!i?.067:0)
  arm[0]+=w*(-lift-(.206+.091*run)*swing+.097*bracing+.017*breath-arm[0])
  arm[2]+=w*s*(width-.041-.027*swing)
  el[0]+=w*((id?0:-.155)+.108*walk+.21*run+.084*swing-.033*lag+.048*bracing)
  // Pronation is distributed down the forearm. The boy's thumb is on
  // local +Z. The crew's index is on -sX, a quarter turn away.
  const roll=profile[3]+.12*lag+.061*breath+.081*run
  const fore=id?.62*roll:0
  el[1]+=w*s*fore
  el[2]+=w*s*((id?-.159:-.196)-.049*swing-.057*bracing)
  hand[0]+=w*((id?-.071:.106)+.116*lag+.069*run-hand[0])
  hand[1]+=w*(s*(roll-fore)-hand[1])
  hand[2]+=w*(-s*((id?.067:.154)+.042*swing)-hand[2])
 }
}

// With the carried objects stowed, release their old grip every draw.
// Fingers close progressively from index to little, with the thumb resting
// on the inner side. pose() restores all original joints on leaving this view.
export function looseFingers77(a,z,touch,inView=false){
 // Keep the near rig in one wrist frame through a wave, jump or reach.
 // The action turns the bones, never the palm-facing sign half way through.
 const w=inView?1:free(z,touch)
 if(!w)return
 const profile=style[a.i],run=z.run*z.weight
 for(const {s,fingers,thumb} of a.arms){
  const grip=profile[4]+.3*run+.26*(1-profile[s>0?1:0])
  const fan=(.079-.038*run)*(1-.31*grip)
  for(let i=0;i<fingers.length;i++){
   const f=fingers[i],r=f.rotation
   const curl=grip+.136*i+.065*z.weight*s*sin(2*PI*z.phase-.136*i)
   f.position.y+=w*(-.093-f.position.y)
   r.x+=w*(curl-r.x)
   r.z+=w*(s*(i-1.5)*fan-r.z)
  }
  if(!thumb)continue
  const p=thumb.position,r=thumb.rotation
  p.x+=w*(-s*(.079-.012*grip)-p.x)
  p.y+=w*(-.052-.018*grip-p.y)
  p.z+=w*(-.038-.014*grip-p.z)
  r.x+=w*(.19+.21*grip-r.x)
  r.y+=w*(-s*.12*grip-r.y)
  r.z+=w*(-s*(.49-.24*grip)-r.z)
 }
}
