// A successful interaction drives one short diegetic gesture. Never infer a
// reward from a map pin or a key press. Local ids follow red-flags77.
import {personId} from './field-voices77.mjs.js'
// Source, gain, offset, rate, lateral placement. Objects at the far end of
// the interaction answer a little later and at a lower level.
const flags=[
 [['flock',.44,.12,1,-.23],['bird',.19,.36,1.02,.48]],
 [['canvas',.46,0,1.1],['roll',.34,.28,1.1,-.31],['rush',.24,.6,1.23,.39]],
 [['latch',.46],['rails',.41,.19,.82,-.18],['rails',.27,.55,1.1,.39]],
 [['rope',.36],['rattle',.42,.1,.79],['wing',.33,.32,1.4,.31]],
 [['rope',.39],['canvas',.45,.21,1.17,-.24]],
 [['canvas',.39],['splash',.32,.32,.88,-.27],['rush',.23,.53,1.17,.43]],
 [['shell',.43,.036],['paper',.27,.19,1.14,.22]],
 [['rattle',.41,.19,1.14,.22],['rattle',.21,.52,.92,-.48]],
 [['rope',.27],['wing',.43,.13,.79,.13],['rush',.26,.37,1.3,-.42]],
 [['hinge',.46,.02,1.31],['latch',.38,.43,1.43]],
 [['latch',.34],['chain',.31,.23,.89,-.36],['roll',.31,.46,.68,.21]],
 [['latch',.39,.02,1.32],['hinge',.27,.1,.72]],
 [['canvas',.37],['rope',.35,.12,.87],['surf',.19,.42,1.1,.37]],
 [['paper',.35],['rope',.36,.13,1.48],['rush',.23,.18,1.09,.44]],
 [['flock',.36,.1,1.12,.3],['gull',.18,.41,1.12,-.5],['splash',.17,.67,.86]],
 [['rope',.39],['bell',.61,.26,.79,.15]],
 [['leaves',.41,0,1.17],['grain',.27,.16,.86,.28]],
 [['chain',.39],['hinge',.38,.19,.77],['roll',.36,.51,.61,-.34]],
 [['hinge',.34,0,.81],['vent',.38,.17,.87],['fire',.32,.46,1.08,.28]],
 [['rope',.31,.03,1.31],['bell',.51,.22,1.26,-.23]],
 [['chain',.39,0,.83],['roll',.37,.23,.92,.37],['latch',.27,.66,.9,.61]],
 [['sonar',.58],['under',.23,.18,1.12,-.35]],
 [['drop',.32,.067],['rattle',.36,.29,.96,-.41],['rattle',.21,.55,1.13,.38]],
 [['rope',.41,0,.86],['hinge',.31,.14,1.16],['splash',.24,.56,.92],['drop',.39,.84,.91,.29]]
]
const gestures={
 bell116:[['rope',.24],['bell',.47,.14,.8,-.21],['bell',.22,.6,.93,.23]],
 light116:[['drop',.24],['splash',.18,.28,.76]],gear116:[['latch',.28],['chain',.31,.15,.82],['roll',.2,.46,.7]],
 crystal116:[['under',.22,.1,.74],['bell',.23,.44,.61]],
 stool116:[['hand',.18],['canvas',.15,.2]],shutter116:[['hinge',.3],['bell',.34,.59,1.07,.34]],
 seed116:[['drop',.3,.28],['splash',.16,.47,1.24]],seal116:[['roll',.21,.13,.72],['bell',.19,1.1,1.28]],
 temple116:[['leaves',.2],['bell',.23,.29,1.52],['bell',.19,.88,1.26,-.38]],
 beat100:[['anvil',.25,0,.93]],slip100:[['latch',.33,0,1.27]],
 select:[['hand',.23]],hello:[['canvas',.16,.075,1.45]],meet:[['hand',.27]],
 signature:[['hand',.18,.02,1.16]],
 observe:[['under',.41,.14,.83],['leaves',.24,.38,.8,.19]],
 spool:[['rope',.32],['rattle',.28,.07,.81],['roll',.21,.17,1.44]],
 talk:[['hand',.22],['latch',.16,.23,1.36,-.33]],
 read:[['paper',.44]],link:[['latch',.47],['hinge',.27,.041,1.66]],
 feed:[['leaves',.32],['grain',.37,.19,1.03],['birdmount',.21,.48,.95,-.23]],
 sonar:flags[21],local:[['hand',.21],['gear',.24,.054]]
}
const person=[
 ['canvas',1.28],['latch',1.39],['rope',1.43],['paper',1.13],['rattle',1.29],['canvas',1.76],
 ['rope',.87],['drop',1.49],['grain',.65],['grain',1.22],['leaves',1.29]
]
export function fieldAction(play,kind,id,p=0,lead=0){
 const actor=kind==='select'||kind==='signature'||kind==='meet'
 if((actor&&personId(id)!==id)||(kind==='flag'&&(!Number.isInteger(id)||!flags[id])))return false
 const items=kind==='flag'?flags[id]:kind==='local'&&id===18?[['anvil',.43,.027],['fire',.29,.17,.91]]:
   kind==='local'&&id===22?[['rattle',.33,.19,.98,-.26]]:Object.hasOwn(gestures,kind)?gestures[kind]:null
 if(!items)return false
 let heard=false
 if(kind==='slip100'&&Number.isInteger(id)&&id>=0&&id<3)p=(id-1)*.64
 for(const [name,gain,wait=0,rate=1,pan=0] of items)
  heard=play(name,gain,p+pan,wait,rate,name==='gear'?personId(lead):0)||heard
 if(actor){
  // No fabricated words or recorded dialogue. The listener first hears
  // the person turning, then the identifiable object moving with them.
  const [name,rate]=person[id]
  heard=play('gear',kind==='signature'?.64:.47,p,.036,1,id)||heard
  if(kind!=='select')play(name,kind==='signature'?.27:.152,p+.099,.18,rate)
 }
 return heard
}
