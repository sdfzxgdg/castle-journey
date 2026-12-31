// White Sand west intake, all coordinates in metres and local to the
// existing passage. Do not touch the shaft, sky, triggers or any actor.
const {abs,sin,cos,exp,max,min,floor}=Math;
const S=(a,b,t)=>(t=max(0,min(1,(t-a)/(b-a))),t*t*(3-2*t));
const G=(a,w)=>exp(-a*a/(w*w));
export const INTAKE=Object.freeze({start:-1150,end:-999,centre:9450,mouth:-1078});
function apronFade(x){return S(-1149,-1126,x)*(1-S(-1083,-1078,x));}
function apronRaw(x,z){
 const q=z-INTAKE.centre,d=abs(q);
 if(x<=-1150||x>=-1078||d<22||d>=83)return 0;
 // Fans become wider down the apron, with a principal surge channel and
 // smaller spill from the outer stratum. Asymmetric catchments, not lined
 // berms. Return zero on the lane and on the original 8m portal boundary.
 const phase=(-1086-x)/55,side=q<0?-1:1;
 const ribA=(q<0?35:41)+(q<0?16:13)*phase+3.0*sin(3.8*phase+.52*side);
 const ribB=(q<0?54:62)+8.7*phase+2.6*cos(5.4*phase);
 const fallen=(q<0?4.4:5.6)*G(d-ribA,7.9+1.1*phase)+2.1*G(d-ribB,10.2)
      -1.4*G(d-(ribA-7.7),3.8+2.2*max(0,phase));
 return apronFade(x)*S(22,33,d)*(1-S(70,83,d))*fallen;
}
// Same physical 8m triangle used in the original world mesh. Sample this
// relief, not the continuous density field, between native vertices.
export function apronTalus(x,z){
 if(x< -1150||x> -1078||abs(z-INTAKE.centre)>88)return 0;
 const X=-470+8*floor((x+470)/8),Z=9330+8*floor((z-9330)/8);
 const u=(x-X)/8,v=(z-Z)/8;
 const a=apronRaw(X,Z),b=apronRaw(X+8,Z),c=apronRaw(X,Z+8),d=apronRaw(X+8,Z+8);
 return u+v<=1?a+u*(b-a)+v*(c-a):d+(1-u)*(c-d)+(1-v)*(b-d);
}

export function intakeSand(x,z){
 const d=abs(z-INTAKE.centre);
 if(x<=INTAKE.start||x>=INTAKE.end||d<=8.15||d>=22.65)return 0;
 const q=z-INTAKE.centre,side=q<0?-1:1;
 const lane=12.9+1.55*sin(.061*(x+1105)+.52*side)+.85*cos(.112*x+.51*side);
 const belly=(q<0?.39:.28)*G(d-lane,2.7)+.43*G(d-18.5-.60*sin(.064*(x+1092)+1.43*side),3.26);
 const on=S(INTAKE.start,-1118,x)*(1-S(-1030,INTAKE.end,x));
 return on*S(8.15,11.1,d)*(1-S(21.45,22.65,d))*belly*(.79+.21*cos(.089*x+.84*side));
}
export function rockBed(y,z){
 const q=z-INTAKE.centre,ra=y+.073*q+.72*sin(q*.089)-.36*cos(q*.163);
 const key=G(ra-37.7,.83)+.87*G(ra-45.9,1.17)+.93*G(ra-52.4,.99)+.72*G(ra-61.1,.78)+.63*G(ra-68.0,.9);
 const lip=.69*G(ra-39.4,1.02)+.67*G(ra-48.0,1.40)+.86*G(ra-54.6,1.13)+.56*G(ra-62.8,1.0)+.36*G(ra-69.9,1.13);
 const marl=.46*G(ra-42.4,2.1)+.54*G(ra-57.2,2.9)+.41*G(ra-65.3,1.9);
 const fracture=.91*G(q+19-.137*(y-49)+.72*sin(y*.27),2.1)+
   1.0*G(q-27+.236*(y-51)-.84*cos(y*.21),2.9)+.64*G(q+43+.183*(y-53),3.14)+
   .84*G(q-58-.252*(y-54)-.47*sin(y*.48),3.5);
 const step=.51*G(q+30-.14*(y-48),9.3)+.88*G(q-38-.25*(y-51),9.7)+.44*G(q+64,10.4);
 const reach=S(14,25,abs(q))*(1-S(78,94,abs(q)));
 return {key,lip,marl,fracture,step,reach};
}
export function intakeCrown(x,z){
 const d=abs(z-INTAKE.centre);
 if(x<=-1078||x>=-996||d<8.9||d>24)return 0;
 const phase=(x+1078)*.116,side=z<INTAKE.centre?-1:1;
 const ribs=.84*G(x+1063.7,5.1)+.57*G(x+1038.4+1.2*side,6.7)+.69*G(x+1017.2,6.1);
 const eroded=.67*G(x+1050.0+1.1*side,5.1)+.69*G(x+1025.4+1.6*side,4.8);
 return S(-1078,-1070,x)*(1-S(-1004,-996,x))*S(8.9,18,d)*(ribs-eroded)*(.85+.15*cos(phase+.63*side));
}
export function intakeWall(x,z,relative){
 if(x<=-1078||x>=-995)return 0;
 const q=z-INTAKE.centre,phase=(x+1078)*.086;
 const slabs=.59+.66*sin(phase+.23*(q<0?-1:1)+relative*4.1)+.22*cos(phase*1.93-relative*9.6);
 return S(-1078,-1069,x)*(1-S(-1010,-995,x))*Math.sin(Math.PI*relative)*max(-.12,slabs);
}
