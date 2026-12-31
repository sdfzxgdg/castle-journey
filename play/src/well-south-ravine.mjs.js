// The sole White Sand entrance. The approach, physical transition, rock
// fascia and underground sections all share these world-metre coordinates.
export const MAIN=Object.freeze({padX:-650,padZ:9126,padY:38,lip:9186,minX:-702,maxX:-638,galleryWest:-726});
export const MAIN_ROUTE=Object.freeze([
 // z, x, floor height, left and right half widths, crown above floor
 [9082,-635,48,29,33,0],[9106,-644,38,27,28,0],[9126,-650,38,28,31,0],
 [9148,-654,38,25,29,0],[9166,-661,35.7,25,29,14],[9186,-670,30.8,32,32,26],
 [9218,-685,10,30,34,30],[9258,-701,-19,33,32,33],[9298,-707,-45,31,35,36],
 [9330,-699,-68,33,41,43],[9362,-679,-86,43,49,49],[9394,-645,-94,57,64,59],
 [9426,-608,-99,64,71,64],[9450,-565,-102,61,65,70]
].map(Object.freeze));
const {abs,min,max,hypot,sin,cos,sqrt,exp}=Math;
const mix=(a,b,t)=>a+(b-a)*t;
export const soft=(a,b,x)=>{const t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
export const inMainApron=(s)=>hypot(s.x-MAIN.padX,s.z-MAIN.padZ)<18&&abs(s.y-MAIN.padY)<1.20;
export function mainSection(z){
 let i=1;
 while(i<MAIN_ROUTE.length-1&&z>MAIN_ROUTE[i][0])i++;
 const a=MAIN_ROUTE[i-1],b=MAIN_ROUTE[i],t=max(0,min(1,(z-a[0])/(b[0]-a[0])));
 return {x:mix(a[1],b[1],t),y:mix(a[2],b[2],t),left:mix(a[3],b[3],t),right:mix(a[4],b[4],t),head:mix(a[5],b[5],t)};
}
export function isMainBranch(x,z,r=0){
 if(z<MAIN.lip-3||z>9440||x< -783||x> -520)return false;
 const q=mainSection(z),d=x-q.x;
 return d-r>=-q.left-.000001&&d+r<=q.right+.000001;
}
export const rawMainFloor=(x,z)=>{
 const q=mainSection(z),u=x-q.x,w=u<0?q.left:q.right;
 return q.y+soft(.48,.97,abs(u)/w)*soft(MAIN.lip+11,MAIN.lip+35,z)*(1+.8*sin(.099*x+.041*z)**2);
};
export const rawMainRoof=(x,z)=>{
 const q=mainSection(z),u=x-q.x,w=u<0?q.left:q.right;
 return rawMainFloor(x,z)+8+(q.head-8)*sqrt(max(0,1-(u/w)**2))+.8*sin(x*.083+z*.047)+.51*cos(x*.22-z*.063);
};
const padY=(x,z,q)=>z>=9107&&z<=9147&&abs(x+650)<=24?MAIN.padY:q.y;
const hump=(x,z,a,b,u,v)=>exp(-(((x-a)/u)**2+((z-b)/v)**2));
export function mainLand(x,z,base){
 if(x< -908||x> -455||z<8890||z>=9400)return base;
 const q=mainSection(z),u=x-q.x;
 if(z<MAIN.lip+8){
  const gather=soft(8920,9046,z),spread=1-soft(24,77,abs(u));
  const olderFan= q.y+(.49*sin(x*.08+z*.055)+.35*cos(z*.062-x*.04))*soft(65,120,abs(u));
  const yard= z<=9082?mix(base,olderFan,soft(8932,9082,z)):padY(x,z,q);
  const shoulders=(24*hump(x,z,-724,9167,34,48)+18*hump(x,z,-601,9177,37,40)
                    +11*hump(x,z,-747,9080,46,69))*gather*(1-soft(9187,9214,z));
  const hills=base+shoulders;
  if(z>MAIN.lip){
   const t=(z-MAIN.lip)/8,top=max(hills,rawMainRoof(x,MAIN.lip)+9);
   return x>=MAIN.minX&&x<=MAIN.maxX?mix(rawMainFloor(x,MAIN.lip),top,t):hills;
  }
  return mix(hills,yard,spread*gather);
 }
 // Cover the tunnel with contained bedrock, then feather into the old
 // massif. Never add a new actor/seashore height or adjust the real shaft.
 const hood=(1-soft(9206,9385,z))*(1-soft(30,84,abs(u)));
 const roof=max(base,rawMainRoof(x,z)+12+4*sin(.046*z+.077*x)**2);
 return mix(base,roof,hood);
}
export const mainCut=(x,z,d)=>d===8&&x>=MAIN.minX&&x<MAIN.maxX&&z===MAIN.lip;
export function mainRoutePaint(x,z){
 if(x< -863||x> -482||z<8960||z>=9235)return 0;
 const q=mainSection(z),near=1-soft(15,49,abs(x-q.x));
 return near*soft(8960,9065,z)*(1-soft(9210,9235,z))*(.77+.23*sin(.089*x-.071*z)**2);
}
// Beyond the genuine rock threshold, never keep a "surface" shortcut
// even if the eye could still look toward the exit through daylight.
export function mainTravelProfile(x,z,y,current){
 if(z<MAIN.lip-3.2||z>MAIN.lip+3.2)return current;
 const q=mainSection(z),d=x-q.x;
 if(abs(d)>20||abs(y-rawMainFloor(x,z))>.68)return current;
 return z>=MAIN.lip?'cave':'top';
}
