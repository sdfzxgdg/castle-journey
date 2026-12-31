import {MAIN,isMainBranch,rawMainFloor,rawMainRoof,soft} from './well-south-ravine.mjs.js';
// One mine-sized world-space envelope shared by the floor, hull, eye and art.
// The real shaft and original calm cave residents remain in place.
import {intakeCrown,intakeSand} from './cavern-inlet-beds.mjs.js';
const {abs,min,max,hypot,sin,cos}=Math;
const mix=(a,b,t)=>a+(b-a)*t;
export const cavernSmooth=(a,b,n)=>{const t=max(0,min(1,(n-a)/(b-a)));return t*t*(3-2*t)};
export const CAVERN=Object.freeze({start:MAIN.galleryWest,covered:MAIN.galleryWest,panorama:-672,flat:-559,end:-270,z:9450,shaftX:-350,bottom:-102,rim:0,crown:-26,groundRadius:6.6});
// absolute x, drift from z=9450, north and south half-widths, centre crown
// above floor. Every slope is walked; none of these slices are scene portals.
export const CAVERN_ROWS=Object.freeze([
 [-726,-9,38,40,45],[-711,-6,53,56,51],[-672,-2,73,87,60],[-628,2,101,113,70],
 [-580,0,124,134,77],[-520,-5,130,140,75],[-469,-7,123,135,73],[-417,-3,112,115,72],
 [-375,0,101,99,75],[-350,0,89,86,76],[-311,1,65,64,63],[-281,0,35,32,44],[-270,0,35,32,41],
]);
export function caveSlice(x){
 let i=1;while(i<CAVERN_ROWS.length-1&&x>CAVERN_ROWS[i][0])i++;
 const a=CAVERN_ROWS[i-1],b=CAVERN_ROWS[i],t=max(0,min(1,(x-a[0])/(b[0]-a[0])));
 return {centre:CAVERN.z+mix(a[1],b[1],t),north:mix(a[2],b[2],t),south:mix(a[3],b[3],t),head:mix(a[4],b[4],t)};
}
export function cavernGrade(x){return mix(32,CAVERN.bottom,cavernSmooth(-1139,CAVERN.flat,x));}
function galleryFloor(x,z){
 const p=caveSlice(x),q=z-p.centre,f=abs(q)/(q>=0?p.north:p.south);
 const centre=cavernGrade(x),shoulder=cavernSmooth(.35,1,f)*cavernSmooth(CAVERN.panorama,CAVERN.flat,x);
 // Low dune shoulders and uneven stone skirts. The broad centre and original
 // ascent footprint remain flat, even on the diagonal.
 const shaft=cavernSmooth(37,64,hypot(x-CAVERN.shaftX,z-CAVERN.z));
 return centre+intakeSand(x,z)+shaft*shoulder*(3.4+1.71*sin(x*.051+z*.039)+1.21*cos(z*.063-x*.031));
}
export function gallerySides(x,z,r=0){
 if(x-r<CAVERN.start||x+r>CAVERN.end)return false;
 const p=caveSlice(x),q=z-p.centre;
 return q-r>=-p.south&&q+r<=p.north;
}
const joinAt=x=>{const q=caveSlice(x);return q.centre-q.south;};
const joinFactor=(x,z)=>x<CAVERN.start?0:Math.max(soft(9312,9377,z),soft(-27,0,z-joinAt(x)));
export function cavernFloorAt(x,z){
 if(isMainBranch(x,z)&&!gallerySides(x,z))
  return mix(rawMainFloor(x,z),galleryFloor(x,z),joinFactor(x,z));
 return galleryFloor(x,z);
}
export function cavernSides(x,z,r=0){
 if(gallerySides(x,z,r)||isMainBranch(x,z,r))return true;
 if(!r||!gallerySides(x,z)&&!isMainBranch(x,z))return false;
 if(x< -758||x> -552||z<9300||z>9440)return false;
 for(let n=0;n<12;n++){
  const a=n*Math.PI/6,px=x+cos(a)*r,pz=z+sin(a)*r;
  if(!gallerySides(px,pz)&&!isMainBranch(px,pz))return false;
 }
 return true;
}
function galleryRoof(x,z){
 const p=caveSlice(x),q=z-p.centre,n=min(1,abs(q)/(q>=0?p.north:p.south));
 const chamber=cavernSmooth(-772,-573,x),neck=cavernSmooth(19,51,hypot(x-CAVERN.shaftX,z-CAVERN.z));
 const arch=p.head*(.48+.52*Math.sqrt(max(0,1-n*n)));
 // Gallery crown is below most surface hills. The far eastern rock mass
 // drops naturally with the slope outside rather than intersecting it.
 const roof=min(cavernGrade(x)+arch+chamber*neck*(2.9*sin(x*.051+z*.051)+1.7*cos(z*.123)),
  mix(-12,-47,cavernSmooth(-372,-276,x))*chamber+(1-chamber)*100);
 return mix(CAVERN.crown,roof,neck)+intakeCrown(x,z);
}
export function cavernRoofAt(x,z){
 if(isMainBranch(x,z)&&!gallerySides(x,z))
  return mix(rawMainRoof(x,z),galleryRoof(x,z),joinFactor(x,z));
 return galleryRoof(x,z);
}
// Non-scripted guide stones and mineral pillars on the OUTSIDE lanes. Rendering
// and both pedestrian/castle feet use the same support and solid footprints.
export const CAVERN_ROCKS=Object.freeze([
 // Root the first spine farther into the same south shoulder; keep the
 // full boost sweep clear of the central lane without weakening the rock.
 [-705,-40,8,27],[-675,46,8.6,35],[-618,-82,10,41],
 [-603,67,12,47],[-583,-88,10,51],[-558,91,14,58],[-521,-96,10.4,62],[-501,77,9.4,48],
 [-475,98,12.4,55],[-440,-74,11,49],[-428,53,8.2,35],[-408,-55,7.3,31],[-375,61,10,42],
 [-322,-48,7.6,29],[-298,39,8.6,27],
]);
// One calm adult and two companions, out of the middle driving lane. Preserve
// the film-informed small number, exact creature geometry and calm blue eyes.
export const CAVERN_VISITORS=Object.freeze([[-552,-61,6.0],[-586,44,6.75],[-589,-73,5.45]]);
const solids=[...CAVERN_ROCKS,...CAVERN_VISITORS.map(p=>[...p,4.4])];
export function cavernObstruction(x,y,z,r=0){
 if(x<CAVERN.covered-10||x>CAVERN.end+8||abs(z-CAVERN.z)>157||y>4||y<cavernGrade(x)-2)return false;
 return solids.some(([a,b,w,h])=> {
   if(abs(x-a)>w+r+1||abs(z-CAVERN.z-b)>w+r+1)return false;
   const top=cavernFloorAt(a,CAVERN.z+b)+h;
   return y<top+1.2&&hypot(x-a,z-CAVERN.z-b)<w+r;
 });
}
