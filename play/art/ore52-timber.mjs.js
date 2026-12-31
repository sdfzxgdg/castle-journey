// Surveyed displacements in local metres. Reserve the rail line, west
// lift, snow lane and both settlement and scaffold roofs. These trees
// are picked before some of those structures are built, so a live
// placement rejection would be sensitive to the construction order.
// The matching triangle test in tests/ore52-pines.mjs uses both tree
// detail levels and the final house meshes. A row with no destination
// retires only that tree: two workshop stilts and a buried rock crown.
export const oreReliefs={
 2:[
  [1.58,134.47,21,134.47],[-7.31,176.44,-20,169],[-78.27,204.09,-90,203],
  [-111.64,81.96], // Inside the new portal curve.
  // Clear both sides of the mine railway and the open truss.
  [-63.86,146.85,-61.12,166.91],
  [6.87,109.84,16.33,100.5],
  [87.14,-13.58,69.53,-13.55],
  [-79.92,34.46,-76.79,43.56],
  [85.9,-28.61,68.88,-28.12],
  [-97.28,-34.48],
  [-91.73,-29.61],
  [86.07,-17.5,70.21,-20.24],
  [86.66,-9.04,65.03,-10.31],
  [72.72,-6.38,64.55,-15.62],
  [134.13,-11.52],
  [-81.88,90.54,-71.25,108.42],
  [86.67,-49.34,55,-66.92],
  [-85.9,-21.16,-55.28,-48.5]
 ],
 20:[
  [90.06,97.77,67.52,111.49],
  [-59.93,68.3,-60.02,79.26],
  [-93.09,78.27,-89.47,79.04],
  [-92.97,57.75,-88.76,57.8],
  [-92.33,59.59,-87.47,63.23]
 ],
 10:[
  [61.42,37.53,51.01,32.39],
  [86.99,38.97,89.84,32.68],
  // West snow eaves and the three trees through the cable supports.
  [-81.81,2.81,-71.45,-16.62],
  [-80.29,-76.44,-74.77,-62.9],
  [-91.72,-74.51,-84.13,-58.68],
  [101.56,-77.31,109.9,-67.36]
 ]
}
export function surveyedFir(id,x,z){
 return oreReliefs[id]?.find(([a,b])=>Math.abs(x-a)<.006&&Math.abs(z-b)<.006)
}
export function firContact(solid,u,y,v,w,h){
 solid(u,v,h*.045,y-.73,y+h*.67)
 solid(u,v,w*.77,y+h*.19,y+h*.83)
}
export function plantSurveyedFir(site,x,z,w,h,seed,grow){
 const match=surveyedFir(site.id,x,z)
 if(!match)return false
 if(match.length===2)return true
 const [,,u,v]=match,y=site.ground(u,v)
 grow(site.X+u,y,site.Z+v,w,h,true,seed)
 firContact(site.solid,u,y,v,w,h)
 return true
}

