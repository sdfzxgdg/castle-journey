// A low trailing camera may sit below the tips when the traveller looks
// uphill. Keep soil, plant distribution and every view beyond two metres
// intact. Test the wind-displaced stalk, not the centre of a wide clump.
export function grassLens96(root,range,drift='vec2(0.)'){
 return `
   if(${range}<3.7 && transformed.y>0.0 && cameraPosition.y-${root}.y<1.52){
    float stem96=length(instanceMatrix[1].xyz);
    if(stem96>.06 && stem96<1.55){
     vec2 blade96=${root}.xz-cameraPosition.xz+mat2(instanceMatrix[0].xz,instanceMatrix[2].xz)*transformed.xz+${drift};
     float lean96=1.-smoothstep(.81,4.,dot(blade96,blade96));
     float room96=max(.07,cameraPosition.y-${root}.y-.24);
     transformed.y*=1.-lean96*max(0.,1.-room96/(stem96*1.29));
    }
   }
 `
}
