// Ground detail is clipped to the carriage ramp and the port's market
// paving. Reuse street-light baking, the foliage shadow and wet-day mask.
// No new layer of geometry sits above the walkable survey.
export const marketFloor52=`
    if(abs(u.x)<66.&&u.y>12.&&u.y<140.&&earth.y>.46){
     float apron=smoothstep(14.,22.,u.y)*(1.-smoothstep(132.8,139.8,u.y));
     float harbour=smoothstep(108.,121.,u.y)*(1.-smoothstep(57.,66.,abs(u.x)));
     float roadWidth=5.916+.443*sin(u.y*.068);
     float side=abs(u.x)-roadWidth;
     float ramp52=apron*(1.-smoothstep(109.,121.,u.y));
     float under=1.-smoothstep(1.6,3.86,length(u-vec2(10.04,126.62)));
     vec3 paved52=diffuseColor.rgb;
     float wear=abs(abs(u.x-.243*sin(.148*u.y))-1.037);
     float wheels=(1.-smoothstep(.05,.317,wear+.12*(fine-.48)))*ramp52;
     // Two interruptions beside each granite kerb collect the runoff.
     float channel=1.-smoothstep(.065,.206,abs(side+.373));
     float slip=smoothstep(.43,.751,.5+.21*sin(u.y*.73)+.57*(d-.48));
     float rainwash=(.31+.517*slip+.14*rain)*channel;
     float seam=1.-smoothstep(.013,.078,abs(fract(u.y*.89196)-.5));
     paved52*=1.+wheels*(.106+.233*slip-.12*rain);
     paved52*=1.-ramp52*rainwash*(.623-.19*seam);
     // Uphill ledges of the old houses facing the carriage lane.
     float terrace52=smoothstep(.13,.243,side)*(1.-smoothstep(5.48,8.13,side))*ramp52;
     vec2 seg=vec2(abs(u.x)-roadWidth-.31,u.y-.073*sin(u.x)) *vec2(1.209,1.819);
     seg.y+=.5*mod(floor(seg.x),2.);
     vec2 delta52=abs(fract(seg)-.5);
     float joint52=smoothstep(.415,.497,max(delta52.x,delta52.y));
     float near52=1.-smoothstep(.24,.619,max(fwidth(seg.x),fwidth(seg.y)));
     paved52*=1.+terrace52*(.126+.26*(fine-.48)-.21*joint52*near52);
     // Wheel-turned grey granite setts and radial bands of warm limestone
     // where the market carts turn in front of the signal mast.
     if(harbour>0.){
      vec2 xy=u-vec2(-.19,125.36);
      float R=length(xy);
      float a=atan(xy.y,xy.x+.0001)*.15915494+.5;
      float l=R*2.613;
      float index=floor(l);
      float az=a*max(7.,floor(4.52*index+.41))+.5*mod(index,2.);
      float stone52=texture2D(grain,(vec2(floor(az),index)+.5)/256.).r;
      float mortar52=smoothstep(.408,.493,max(abs(fract(az)-.5),abs(fract(l)-.5))+.087*(fine-.433));
      float detail=1.-smoothstep(.28,.97,fwidth(R)*2.56);
      float rim=min(abs(R-5.386),abs(R-4.643));
      float key=1.-smoothstep(.12,.199,rim);
      float rose=abs(fract(8.*a)-.5);
      float shape=1.-smoothstep(.0,.09,rose-.35+R*.087);
      float turned=1.-smoothstep(5.526,5.741,R);
      vec3 blue=vec3(.685,.823,.951);
      vec3 lime=vec3(1.342,1.19,.927);
      vec3 band=mix(blue,lime,max(key,shape));
      band*=.826+stone52*.337-.421*detail*mortar52;
      paved52*=mix(vec3(1.),band,turned);
      float edge52=abs(u.y-131.235+.02*sin(u.x*1.56));
      float tide=1.-smoothstep(.13,.317,edge52);
      paved52*=mix(vec3(1.),vec3(.733,.821,.841),harbour*(.386+.587*tide+.462*under)*(1.-turned));
     }
     diffuseColor.rgb=paved52;
    }
`

