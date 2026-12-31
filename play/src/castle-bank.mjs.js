// Original procedural voices, baked once for playback without main-thread
// synthesis in a physics tick. Packed signed 16-bit LE mono, 48 kHz.
import {hz} from './castle-foley.mjs.js';
const times={step:[.45,.27],kick:[.66,.66],wake:[.82,.82],air:[.86],wing:[.74],brace:[.68],launch:[1.04],land:[.94]};
const variants={step:3,kick:2,wake:2,air:1,wing:2,brace:1,launch:1,land:1};
export const bankVersion=1;
export const entries=[];
let offset=8;
for(const [kind,seconds] of Object.entries(times))for(let m=0;m<seconds.length;m++){
 const length=Math.ceil(seconds[m]*hz),mini=!!m;
 for(const material of kind==='step'||kind==='land'?['stone','soil']:['']){
  for(let variant=0;variant<variants[kind];variant++){
   entries.push({kind,mini,material,variant,offset,length});offset+=length*2;
  }
 }
}
export const bankBytes=offset;
const cueKey=e=>[e.kind,e.mini,e.kind==='step'||e.kind==='land'?e.material:'',e.variant].join('/');
export const selectCue=e=>({...e,variant:e.variant%(variants[e.kind]??3)});
const index=new Map(entries.map(e=>[cueKey(e),e]));

export function unpack(buffer){
 const pcm=new DataView(buffer);
 if(pcm.byteLength!==bankBytes||pcm.getUint32(0)!==0x57464342||pcm.getUint32(4)!==bankVersion)
  throw Error('Castle Foley bank does not match its index');
 return {
  cue:selectCue,
  sample(e){
   const at=index.get(cueKey(e));if(!at)throw Error('Castle Foley cue not in bank');
   const out=new Float32Array(at.length);
   for(let i=0;i<out.length;i++)out[i]=pcm.getInt16(at.offset+2*i,true)/32767;
   return out;
  }
 };
}
