// The unused fourth byte of the existing AO map stores one continuous,
// signed soil grade. RGB still contains the three original shadow fields.
// The two projections are deliberately different: the new mask reaches the
// high orchards while the half-metre contact shadows retain their resolution.
export function fieldPrint52(ao){
 const image=ao?.tex?.image,empty={stamp(){},line(){}}
 if(!image?.data)return empty
 const {width:n,height:m,data}=image,k=n/512,l=m/512
 for(let i=3;i<data.length;i+=4)data[i]=128
 function stamp(x,z,w,d,value,hard=.17,angle=0){
  const c=Math.cos(angle),s=Math.sin(angle),a=Math.abs(c),b=Math.abs(s)
  const u=k*(x+256)-.5,v=l*(z+352)-.5
  const R=(w*a+d*b)*k,H=(d*a+w*b)*l
  const i0=Math.max(0,Math.ceil(u-R)),i1=Math.min(n-1,u+R)
  const j0=Math.max(0,Math.ceil(v-H)),j1=Math.min(m-1,v+H)
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
   const dx=(i-u)/k,dz=(j-v)/l,X=(dx*c+dz*s)/w,Z=(dz*c-dx*s)/d
   const r=1-X*X-Z*Z
   if(r<=0)continue
   const p=(i+j*n)*4+3,f=Math.min(1,r/(1-hard))
   data[p]=Math.round(data[p]*(1-f)+value*f)
  }
 }
 function line(row,w,value){
  for(let i=1;i<row.length;i++){
   const [x,z]=row[i-1],a=row[i][0]-x,b=row[i][1]-z
   const n=Math.ceil(Math.hypot(a,b)/Math.min(1,w*.65))
   for(let j=0;j<n;j++){
    const t=j/n,u=x+t*a,v=z+t*b,r=w*(1+.074*Math.sin(u*.53+v*.83))
    stamp(u,v,r,r,value,.42)
   }
  }
 }
 return {stamp,line}
}

export const riceGround52=`
   if(abs(v.x)<256.&&v.y> -352.&&v.y<160.){
    vec2 stripUV=(v+vec2(256.,352.))/512.;
    float paint52=texture2D(arcShade,stripUV).a-.501961;
    float weft52=texture2D(grain,v*.119).r*.61+.39*d;
    float area52=1.-smoothstep(.453,.5,max(abs(stripUV.x-.5),abs(stripUV.y-.5)));
    float use52=area52*smoothstep(.011,.121,abs(paint52));
    if(use52>.002&&paint52<.494){
     float tilt52=clamp(.5+2.07*paint52,0.,1.);
     float row52=clamp(1.+.217*(fine-.5)+.68*(weft52-.5),.62,1.48);
     vec3 grove52=mix(vec3(.021,.055,.018),vec3(.147,.253,.052),smoothstep(.06,.292,tilt52));
     vec3 oat52=mix(vec3(.204,.321,.061),vec3(.501,.352,.109),smoothstep(.56,.92,tilt52));
     vec3 soil52=mix(grove52,oat52,smoothstep(.214,.612,tilt52));
     soil52=mix(soil52,vec3(.428,.261,.125),smoothstep(.31,.46,paint52));
     soil52*=row52*(.73+.55*d)*mix(vec3(1.),vec3(.67,.733,.75),rain);
     diffuseColor.rgb=mix(diffuseColor.rgb,soil52,.872*use52);
    }
    // Paired tracks converge at the fork. A grass pencil and loose shoulders
    // break around the two turn-outs, where the wheels travel sideways.
    if(abs(v.x)<10.2&&v.y> -42.&&v.y<144.){
     float grass52=.86*sin(v.y*.147);
     float bend52=smoothstep(2.,32.,abs(v.y));
     float track52=v.x-mix(.33*grass52,grass52,bend52);
     float tread52=track52+.07*(fine-.51)+.149*(d-.471);
     float wheel52=abs(abs(tread52)-(.82+.047*sin(v.y*.418)));
     float cut52=1.-smoothstep(.089,.329+.192*weft52,wheel52);
     float margin52=abs(tread52)+.473*(weft52-.5)+.133*(fine-.47);
     float border52=smoothstep(1.31,2.39,margin52);
     float moss52=(1.-smoothstep(.087,.591,margin52))*smoothstep(.278,.654,weft52);
     float corner52=min(abs(v.y+23.04),abs(v.y-14.));
     float stop52=(1.-smoothstep(.61,2.22,corner52))*smoothstep(1.,4.,abs(v.x));
     float side52=smoothstep(2.,5.,abs(v.x))*(1.-smoothstep(24.,33.,abs(v.y)));
     // A turning dray leaves two shallower curves in the verges.
     // The compacted centres stop short of the two flowing channels.
     float west52=1.-step(0.,v.x);
     float turn52=smoothstep(mix(-13.65,-15.9,west52),mix(-4.34,-5.1,west52),v.y)
      *(1.-smoothstep(mix(4.88,3.79,west52),mix(12.34,11.62,west52),v.y));
     float width52=mix(3.46,3.83,west52)*turn52;
     side52*=1.-smoothstep(5.31+width52,6.08+width52,abs(v.x));
     float rutArc52=abs(abs(tread52)-(.76+width52*1.22));
     float scoff52=(1.-smoothstep(.071,.53,rutArc52))*(.29+.37*d)*turn52;
     cut52=max(cut52,scoff52);
     float along52=(1.-smoothstep(2.18,3.13,margin52));
     float island52=mix(.72,1.,smoothstep(4.,9.,abs(v.y)));
     float flow52=min(1.,along52+side52)*smoothstep(-42.,-31.,v.y)*(1.-smoothstep(102.,144.,v.y));
     float roadTurf52=mix(moss52*.84,border52,step(.64,margin52))*island52*(1.-.87*stop52)*(1.-.81*scoff52);
     vec3 rut52=mix(vec3(.411,.246,.118),vec3(.237,.142,.071),cut52*(.78+.193*d));
     vec3 grassSoil52=mix(vec3(.123,.169,.024),vec3(.301,.427,.081),smoothstep(.228,.694,weft52));
     float grit52=texture2D(grain,v*vec2(1.89,.886)).r;
     vec3 cart52=mix(rut52,grassSoil52,roadTurf52)*(.545+.51*fine+.414*d+.411*(grit52-.5));
     cart52*=mix(vec3(1.),vec3(.603,.679,.763),rain*(.66+.32*cut52));
     diffuseColor.rgb=mix(diffuseColor.rgb,cart52,.84*flow52);
    }
   }
` 
