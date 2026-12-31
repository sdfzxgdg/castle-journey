import {rainField} from './weather-cells87.mjs.js'
// The travel clock advances by one game hour in two minutes. Prepare the
// next sheet between uploads; never show a mix of rows from two fronts.
export function rainGrid120(field){
 const {width:w,height:h}=field.image
 let spare=new Uint8Array(w*h),row=0,shown=-Infinity,writing=0
 function publish(){
  const prev=field.image.data
  field.image.data=spare;spare=prev
  field.needsUpdate=true;shown=writing;row=0
 }
 return now=>{
  const delta=now-shown
  const jump=delta<0||delta>.017
  if(!jump&&delta<.002)return
  if(!row||jump){writing=now;row=0}
  if(row===h){if(delta>=.005)publish();return}
  // Southern dry belt ends at z=1702. Its zero rows never change.
  const end=jump?h:Math.min(h,Math.max(27,row)+12)
  for(let j=Math.max(row,27);j<end;j++)for(let i=0;i<w;i++)
   spare[j*w+i]=Math.round(255*rainField(i*64,j*64,writing))
  row=end
  if(row===h&&delta>=.005)publish()
 }
}
