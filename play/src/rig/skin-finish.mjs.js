// Windwalking weather: material coordinates only. No light, vertex or rig updates.
// A: V46 expressive weathering; B: the same + mapped iron accents. Linear B stores RGB additive tint at 1/2,
// and a per-pixel undyed-substrate gain in alpha at 2.25. All stamps use
// the same tile units in the CPU path and the physical-material shader.
export function skinFinish(T,wear) {
 const {sin,cos,abs,pow,min,max,floor,hypot,round,exp,PI}=Math;
 const clamp=x=>min(1,max(0,x)),mix=(a,b,w)=>a+(b-a)*w;
 const fade=(a,b,x)=>{const f=clamp((x-a)/(b-a));return f*f*(3-2*f)};
 const frac=x=>x-floor(x),ta=2*PI,S=384,W=S*4,M=new Uint8Array(W*W*4);
 const D=new Uint8Array(M.length),bloomMap=new Uint8Array(S*S*4);let bank=M;
 // Stable repeating height fields. No random generator shared with the actor.
 const key=(x,y,k)=>{
   let p=Math.imul(x+101,73856093)^Math.imul(y+53,19349663)^Math.imul(k+53,83492791);
   p=Math.imul(p^(p>>>16),0x45d9f3b);p=Math.imul(p^(p>>>16),0x45d9f3b);
   return ((p^(p>>>16))>>>0)/4294967296;
 };
 function n(u,v,s,t,k){
   const x=frac(u)*s,y=frac(v)*t,a=floor(x),b=floor(y),c=(a+1)%s,d=(b+1)%t;
   const f=fade(0,1,x-a),g=fade(0,1,y-b);
   return mix(mix(key(a,b,k),key(c,b,k),f),mix(key(a,d,k),key(c,d,k),f),g);
 }
 // Rust trails start at the authored bolt position, not on a projected
 // grid. Feathering follows plate down even where its panel V is inverted.
 function drip(u,v,x,y,l,w,d,r,s){
   const dv=y-v;if(dv< -1.15*w||dv>l)return 0;
   const f=clamp(dv/l),dx=abs(u-x+d*.012*f+.0057*sin(ta*v*4.4+x*17)*f);
   const cap=1-fade(w*.68,w*1.27,hypot(dx,dv));
   const k=1-fade(.47,1,dx/(w*(1-.75*f)));
   return max(cap*.89,k*(1-fade(.03,1,f))*(.48+.31*r+.43*s));
 }
 function stitch(x,y,q,r,w,h,k){
   const ax=abs(x-q)-w,ay=abs(y-r)-h;
   const dis=max(ax,ay),side=ax>ay?y:x;
   return dis<.017&&dis>-.019?(1-fade(.002,.007,abs(dis+.006)))*fade(.36,.59,.5+.5*cos(ta*side*k)):0;
 }
 let a=1,r=0,g=0,b=0,ix=0;
 function start(value){a=value;r=g=b=0}
 function tint(s,R,G,B){s=clamp(s);a*=1-s;r=mix(r,R,s);g=mix(g,G,s);b=mix(b,B,s)}
 function put(id){
    const j=ix+4*((id&3)*S+(id>>2)*S*W);
    bank[j]=round(255*clamp(2*r));bank[j+1]=round(255*clamp(2*g));bank[j+2]=round(255*clamp(2*b));bank[j+3]=round(255*clamp(a/2.25));
 }
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){
   ix=4*(x+W*y);
   const u=x/(S-1),v=y/(S-1),X=(x+W*y*.5)*4;
   const speck=key(x,y,15),fine=n(u,v,97,73,50),s=n(u,v,32,43,16);
   const grain=n(u,v,16,13,2),pool=n(u,v,6,5,7),cloud=n(u,v,3,3,17);
   const coarse=.39*pool+.18*cloud+.275*grain+.155*s;
   const ridges=n(u+.016*(pool-.5)+.004*(grain-.5),v,87,6,35);
   const pin=n(u,v,151,7,214),run=n(u+.008*(s-.5),v,39,5,25);
   const scar=(.49*grain+.31*s+.14*fine+.06*speck)*.59+.41*pool;
   const stripe=fade(.61,.80,run)*(.18+.83*ridges);
   const pit=fade(.20,.058,fine)*fade(.59,.31,pool+.09*(speck-.5));
   const flake=scar+.074*(ridges-.5)+.029*(speck-.5);
   const edge=min(min(u,1-u),min(v,1-v));
   const seam=1-fade(.002,.047,edge+.012*(s-.5));
   const tarnish=fade(.39,.20,coarse-.09*(fine-.5))*.54;
   const drift=.78+(coarse-.43)*.86+.18*fine+.097*speck+.1*ridges;
   const panel=fade(.37,.29,flake),burn=fade(.40,.32,flake+.017*(fine-.5));
   const scale=1-fade(.01,.028,abs(flake-.323));
   // Cured paint, visible iron undercoat, dry edges and local orange oxide.
   function metal(id,bolt,line,strength=1){
     const field=flake-.048*line-.082*bolt;
     const chip=fade(.324,.295,field);
     const rind=(1-fade(.008,.023,abs(field-.332)))*(.23+.65*s);
     const wear=clamp(.23*stripe+.70*bolt+.29*line+.15*tarnish);
     const scuff=fade(.80,.96,pin)*fade(.49,.76,coarse)*.61;
     start((drift-.143*run+.19*cloud-.094*line)*(.97+.12*grain));
     tint(wear*strength,.242+.051*speck,.067+.042*grain,.022+.019*pool);
     tint((rind*.72+.15*bolt)*strength,.37,.183,.078);
     tint(chip*strength,.033+.029*speck,.044+.042*pool,.048+.034*fine);
     tint((.56*pit+scuff+.23*line*speck*grain)*strength,.272,.244,.189);
     tint((.17*stripe*run+.22*line+.27*bolt*ridges)*strength,.043,.024,.018);
     put(id);
   }
   metal(0,0,0,.97);
   const riv=drip(u,v,.12,.85,.53,.039,1,fine,pin)+drip(u,v,.12,.12,.22,.034,-1,speck,ridges);
   metal(1,riv,seam);
   const apron=drip(u,1-v,.256,.665,.39,.045,.63,fine,s)+drip(u,1-v,.256,.16,.20,.035,-.8,s,grain);
   metal(2,apron+.34*stripe,1.18*seam);
   const frameOx=drip(u,v,.11,.82,.49,.057,-.4,fine,s)+drip(u,v,.89,.82,.64,.05,.63,s,fine)
      +drip(u,v,.11,.18,.26,.057,-.8,fine,ridges)+drip(u,v,.89,.18,.21,.055,1,ridges,pin);
   metal(3,frameOx,.93*seam);
   // 4 splayed exhaust. A narrow grey soot veil follows the local shaft rim.
   const crown=fade(.762,.995,v+.121*(coarse-.5)+.061*stripe);
   const soot=clamp(.63*crown+.16*crown*stripe+.16*fade(.48,.91,v)*ridges);
   start((drift+.053*s)-stripe*.19);
   tint(.27*panel+.19*stripe,.205,.074,.032);
   tint(.74*fade(.305,.205,flake),.067,.072,.069);
   tint(soot,.024+.022*speck,.024+.022*speck,.025+.026*speck);
   tint(fade(.79,.985,fine)*.29,.311,.278,.237);put(4);
   // 5 cold exposed iron. No wood or ochre wash below dark fasteners.
   start(1.02+.35*(fine-.5)+.30*(pin-.5)+.22*(coarse-.47));
   tint(.21*stripe+.25*burn+.44*pit,.088,.049,.036);
   tint(.23*scar*scar+.17*fade(.84,.99,pin),.276,.308,.316);put(5);
   // 6 heartwood: longitudinal bands follow the actual longest beam axis.
   const knotX=u-.372,knotY=(v-.574)*1.8,knot=hypot(knotX,knotY);
   const warp=u+.041*(cloud-.5)+.009*(s-.5)+.021*(pool-.5)+.029*exp(-knot*knot*58);
   const early=n(warp,v,22,4,62),summer=n(warp,v,61,6,63),fibre=n(warp,v,124,6,94);
   const lumen=pow(.5+.5*cos(ta*(warp*25+.67*early+.31*summer)),4.5);
   const heart=1-fade(.024,.111,knot);
   const grainLine=(.5+.5*sin(ta*(knot*44+.12*fine)))*heart;
   const split=fade(.23,.09,fibre)*fade(.59,.3,early);
   start(1.01+.42*(early-.5)+.59*(summer-.5)+.21*(fibre-.5)+.1*(speck-.5)+.12*(grain-.5));
   tint(.51*lumen+.27*heart+.38*grainLine+.54*split,.049,.019,.012);
   tint(.32*fade(.55,.89,summer)+.085*fibre,.416,.226,.092);put(6);
   // 7 chalky plaster preserves wall colour and avoids turning cabins brown.
   start(1.05+.12*(pool-.5)+.19*(s-.5)+.16*(speck-.5));
   tint(.29*pit+.092*stripe+.18*seam,.204,.144,.101);
   tint(.113*fade(.25,.82,coarse),.435,.406,.312);put(7);
   // Textile attached to the bound panel rather than world or frame time.
   function cloth(id,warpN,weftN,patch){
     const warp=ta*(u*warpN+.144*grain+.062*s),weft=ta*(v*weftN+.235*pool+.088*grain);
     const woven=.144*cos(weft)+.146*cos(warp)+.105*sin(.5*weft)*sin(.5*warp);
     const wrinkles=.094*sin(ta*(u*3.15+v*.438+.17*pool))+.081*cos(ta*(v*5.39+.21*grain));
     const hem=clamp(fade(.036,.017,edge)+fade(.012,.006,edge)*.41);
     const stitchline=1-fade(.002,.007,abs(edge-.032));
     const thread=stitchline*fade(.23,.55,.5+.5*cos(ta*(min(u,1-u)<min(v,1-v)?v*38:u*22)));
     start(1.059+woven+wrinkles+.163*(fine-.51)+.14*(speck-.5)+.18*(cloud-.53));
     tint(.3*hem+.157*panel,.098,.053,.027);
     if(patch){
       const px=.54+.022*(v-.5),py=.54-.079*(u-.5),pw=.255,ph=.13;
       const fx=u-px,fy=v-py,lip=max(abs(fx)-pw,abs(fy)-ph);
       if(lip<.024){
         tint(.61*fade(.004,-.005,lip),.159+.054*cos(weft),.228+.046*cos(warp),.204+.048*cos(weft));
         tint(.47*fade(.009,.005,abs(lip)),.055,.035,.028);
         tint(.85*stitch(u,v,px,py,pw,ph,29),.474,.358,.192);
       }
     }
     tint(.71*thread+.176*fade(.923,.994,speck),.492,.364,.202);put(id);
   }
   cloth(8,23,63,false);cloth(9,23,63,true);cloth(10,98,29,false);
   // 11 burnished brass, 12 tile, 13 rolled jaw, 14 worn field plate.
   start(1.026+.33*(fine-.53)+.102*(pool-.5));tint(.23*panel+.16*stripe,.092,.113,.086);
   tint(.22*fade(.69,.93,ridges),.497,.354,.152);put(11);
   start(1.058+.30*(grain-.5)+.21*(pool-.5)+.19*(speck-.5));
   tint(.18*stripe+.36*pit,.124,.049,.037);tint(.19*scale,.378,.218,.107);put(12);
   metal(13,.21*stripe,.04,.81);
   metal(14,.12*stripe,0,.76);
   start(1.16+.49*(cloud-.5)+.32*(ridges-.5)+.123*(speck-.5));tint(.3*panel,.11,.077,.049);
   tint(.42*fade(.46,.713,coarse),.095,.244,.212);put(15);

   // cinder / iron / oak / sail. Damage stays on the host, even for
   // detached swing links. No postprocess, opacity or changes to geometry.
   bank=D;
   const puff=n(u+.046*(pool-.5),v+.032*(grain-.5),12,10,514);
   const grit=n(u+.022*(cloud-.5),v-.022*(coarse-.5),62,59,515);

   const L=(y*S+x)*4;
   // A second, continuous field crosses multiple local plates and ribs.
   // No identical stamp laid on every steel panel or every cloth bay.
   const storm=.36*cloud+.251*pool+.169*grain+.109*puff+.074*s+.037*grit;
   bloomMap[L]=round(255*storm);
   bloomMap[L+1]=round(255*(.46*run+.31*ridges+.23*pin));
   bloomMap[L+2]=round(255*(.47*puff+.33*coarse+.2*speck));
   bloomMap[L+3]=255;
   const mixFray=.35*puff+.235*s+.189*fine+.13*grit+.096*speck;
   const rivulet=fade(.57,.82,.36*ridges+.48*run+.16*fine);
   const dent=fade(.316,.188,.55*fine+.20*grit+.25*speck);
   const pinhole=fade(.24,.12,.31*speck+.29*fine+.4*grit);
   const ox=.36*mixFray+.25*pool+.133*cloud+.159*grain+.091*grit+.017*speck;
   const inland=fade(.57,.72,ox), fray=fade(.315,.185,mixFray);
   const salt=fade(.59,.78,.47*pin+.26*grit+.27*speck);
   // Three colours in a bloom: cold old plate and blue-black scale beneath
   // hot orange powder. Not the same substance as dirt on timber or wool.
   function iron(id,bolt,join,power=1){
     bolt=clamp(bolt);join=clamp(join);
     const field=ox+.085*(speck-.5)+.073*(grit-.5)-.086*rivulet-.198*bolt-.084*join;
     const rust=fade(.454,.369,field);
     const flake=fade(.356,.314,field+.024*(fine-.5));
     const halo=1-fade(.022,.059,abs(field-.381));
     const chip=fade(.712,.81,.47*mixFray+.34*cloud+.19*pool);
     const bare=clamp(fade(.612,.705,field+.041*s)+.61*inland);
     const dry=.51*grit+.34*speck+.15*fine;
     const rim=(1-fade(.004,.019,abs(field-.442)))*fade(.36,.74,.39*puff+.61*speck);
     start(clamp(.95+.35*(pool-.52)+.31*(s-.54)+.45*(speck-.44)+.51*(grain-.47))*1.08);
     tint(.67*bare*power,.051+.062*dry,.093+.052*dry,.091+.068*dry);
     tint(.46*chip,.28,.29,.246);
     tint((.91*rust+.42*join+.54*bolt)*power,.209+.072*dry,.032+.018*dry,.008+.006*dry);
     tint((.66*halo+.32*rivulet+.47*bolt+.42*join)*(.15+.93*dry)*power,
       .446+.048*dry,.091+.077*dry,.013+.022*dry);
     tint((.85*flake+.82*pinhole+.39*dent+.27*join+.48*bolt)*power,.016+.032*speck,.009+.019*grit,.006+.018*fine);
     tint((.89*rim+.55*salt*halo+.54*flake*salt+.28*bare*salt)*power,.456,.313,.149);
     tint((.43*stripe+.23*join)*(.19+.75*ridges),.074,.025,.009);
     if(id===4){
       const plume=fade(.635,.985,v+.36*(mixFray-.5)+.11*rivulet); 
       tint(.52*plume+.24*soot+.23*stripe,.008+.022*speck,.009+.021*grit,.011+.018*fine);
     }
     if(id===5)tint(.36*fade(.46,.83,ox)*(.25+grit),.337,.38,.35);
     put(id);
   }
   const vein=clamp((1-fade(.01,.117,edge+.091*(mixFray-.47)))*(.36+1.32*puff));
   const stud=drip(u,v,.12,.85,.655,.087,1,fine,pin)+drip(u,v,.12,.12,.266,.086,-1,speck,ridges);
   const stow=drip(u,1-v,.256,.665,.54,.097,.64,fine,s)+drip(u,1-v,.256,.16,.26,.081,-.83,s,grain);
   const frame=drip(u,v,.11,.82,.68,.108,-.4,fine,s)+drip(u,v,.89,.82,.76,.101,.63,s,fine)
      +drip(u,v,.11,.18,.3,.11,-.8,fine,ridges)+drip(u,v,.89,.18,.23,.109,1,ridges,pin);
   iron(0,0,0,.87);iron(1,.58*riv+.74*stud,vein,1);
   iron(2,.66*apron+.96*stow,vein,.97);iron(3,.96*frameOx+.72*frame,vein,1);
   iron(4,0,0,.82);iron(5,.32*stripe,0,.65);
   // Wood: wood-cut undulations, dark pin splits, raised dry fibres and
   // organic, low-chroma damask dirt in regions where palms and rain meet.
   const long=n(warp+.014*(coarse-.5),v,9,2,190);
   const fiddle=fade(.25,.09,.53*early+.29*summer+.18*grain);
   const bough=.59*early+.22*long+.19*summer;
   const wetOak=fade(.485,.299,.45*cloud+.177*long+.164*early+.119*fine+.09*grain);
   const grime=fade(.399,.267,.28*pool+.28*grain+.26*puff+.087*grit+.093*speck);
   const chain=fade(.337,.147,.58*summer+.28*early+.14*fibre);
   const tracheid=fade(.48,.86,bough)*fade(.24,.76,summer);
   start(.91+.89*(bough-.48)+.36*(fibre-.5)+.27*(speck-.5)+.32*(ridges-.52));
   tint(.58*tracheid+.28*fade(.6,.78,long)+.24*fade(.78,.99,fibre),.487,.256,.093);
   tint(.71*lumen+.48*heart+.65*grainLine+.71*split+.86*fiddle+.49*chain,.032,.011,.003);
   tint(.86*wetOak+.57*grime+.54*pinhole,.016+.013*grain,.013+.008*early,.009+.006*pool);
   tint(.35*salt*summer+.19*fade(.64,.84,early),.381,.218,.096);
   put(6);
   // Plaster: sling marks under roof and damp soil climbing unevenly at sill;
   // quiet islands of the original lemon/cream left untouched.
   const soil=1-fade(.015,.265,min(v,1-v)+.205*(mixFray-.5)-.074*stripe);
   const chalk=fade(.422,.223,coarse+.128*(speck-.5)+.071*(pin-.5));
   start(.99+.31*(fine-.54)+.29*(grain-.50)+.14*(speck-.53)+.32*(cloud-.54));
   tint(.74*soil+.32*vein+.29*rivulet+.41*chalk,.109,.066,.039);
   tint(.74*soil*(.48*stripe+.52*grime+.38*speck)+.44*grime+.66*pinhole,.024,.021,.013);
   tint(.23*fade(.69,.85,pool)*speck,.454,.425,.311);put(7);
   // Textile: no oxide, no directional glints, no metal. Wicking darkens
   // thread around the ribs; pale worn seams cross organic tide marks.
   function flax(id,wn,hn,patch){
     const U=ta*(u*wn+.134*grain+.043*s),V=ta*(v*hn+.269*pool+.082*grain);
     const weave=.226*cos(U)+.214*cos(V)+.106*sin(.5*V)*sin(.5*U);
     const fold=.104*sin(ta*(u*2.05+v*.44+.17*pool))+.097*cos(ta*(v*4.49+.23*grain));
     const hem=fade(.088,.008,edge+.034*(mixFray-.48));
     const distance=abs(edge-.033);
     const seamCord=1-fade(.005,.013,distance);
     const dashes=seamCord*fade(.22,.61,.5+.5*cos(ta*(min(u,1-u)<min(v,1-v)?v*32:u*19)));
     const scorch=.43*pool+.228*grain+.18*cloud+.058*fine+.039*speck+.065*s;
     const tideLayer=fade(.443,.311,scorch);
     const tideLine=(1-fade(.009,.029,abs(scorch-.413)))*(.35+.58*grit);
     start(.96+weave+fold+.32*(fine-.52)+.15*(speck-.49)+.21*(cloud-.51));
     if(patch){
       const px=.54+.022*(v-.5),py=.54-.079*(u-.5),pw=.255,ph=.13;
       const fx=u-px,fy=v-py,lip=max(abs(fx)-pw,abs(fy)-ph);
       if(lip<.024){
         tint(.835*fade(.006,-.006,lip),.085+.024*cos(V),.17+.039*cos(U),.143+.038*cos(V));
         tint(.8*fade(.017,.004,abs(lip)),.038,.025,.019);
         tint(.96*stitch(u,v,px,py,pw,ph,27),.487,.395,.251);
       }
     }
     tint(.247*tideLayer+.38*tideLine+.13*stripe+.12*grime,.089,.056,.033);
     tint(.602*hem+.39*pinhole+.61*hem*mixFray,.041,.023,.015);
     tint(.17*fade(.27,.105,mixFray)+.12*fray,.083,.059,.038);
     tint(.94*dashes+.21*fade(.924,.994,speck)+.19*inland,.49,.407,.271);
     put(id);
   }
   flax(8,23,63,false);flax(9,23,63,true);flax(10,93,28,false);
   // Brass, verdigris and fired tile age differently from ferric plate.
   start(1.01+.56*(fine-.49)+.33*(coarse-.53)+.21*(speck-.49));
   tint(.62*grime+.44*panel+.26*stripe,.032,.037,.024);
   tint(.78*tarnish+.23*rivulet,.052,.163,.13);
   tint(.43*fade(.63,.94,ridges),.489,.318,.105);put(11);
   start(1.06+.49*(grain-.5)+.23*(speck-.52)+.34*(pool-.49)+.57*(puff-.51));
   tint(.38*stripe+.81*grime+.35*dent,.063,.032,.017);
   tint(.34*grime*salt+.31*scale,.386,.186,.077);put(12);
   iron(13,.16*stripe,0,.85);iron(14,.17*stripe,0,.96);
   start(1.06+.47*(cloud-.55)+.52*(ridges-.5)+.29*(speck-.5));
   tint(.55*panel+.26*stripe+.71*grime+.38*dent,.032,.042,.039);
   tint(.65*fade(.49,.721,coarse)+.3*rivulet,.104,.266,.194);
   tint(.37*haloBand(ox),.21,.148,.062);put(15);
   function haloBand(p){return 1-fade(.013,.049,abs(p-.411))}
   bank=M;

 }

 const tex=new T.DataTexture(M,W,W,T.RGBAFormat);
 tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;
 tex.magFilter=T.LinearFilter;tex.needsUpdate=true;
 const alt=new T.DataTexture(D,W,W,T.RGBAFormat);
 const bloomTex=new T.DataTexture(bloomMap,S,S,T.RGBAFormat);
 bloomTex.wrapS=bloomTex.wrapT=T.RepeatWrapping;
 for(const t of [alt,bloomTex]){t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true}
 const uniform={value:1},layer={value:alt},base={atlas:D,tile:S,levels:null};
 const control={base,bloomMap,atlas:D,tile:S,levels:null,get active(){return uniform.value===1},set active(enabled){uniform.value=enabled?1:0;layer.value=alt}};
 wear.skin=control;
 // A is the original shader. Keep unwrapped gradients across tile boundaries.
 function hook(shader){
   const vertex='attribute vec4 surf; varying vec4 vSurface; attribute vec3 joinWash; varying vec3 vJoinWash;\n';
   const fragment='uniform float seamEnabled; varying vec3 vJoinWash; uniform sampler2D surfaceAtlas; uniform sampler2D saltMap; uniform float surfaceB; varying vec4 vSurface;\n';
   shader.vertexShader=vertex+shader.vertexShader.replace('vPatina=patina;','vPatina=patina; vSurface=surf; vJoinWash=joinWash;');
   shader.uniforms.surfaceAtlas=layer;shader.uniforms.saltMap={value:bloomTex};shader.uniforms.surfaceB={value:1};shader.uniforms.seamEnabled=uniform;
   shader.fragmentShader=fragment+shader.fragmentShader.replace('diffuseColor.rgb=mix(diffuseColor.rgb,wear,abs(vPatina.z));',`
      const float sw=384.0;
      vec3 foundation=diffuseColor.rgb;
      diffuseColor.rgb=mix(diffuseColor.rgb,wear,abs(vPatina.z));
      float k=floor(vSurface.z+0.5)-1.0; float localSteel=0.; float plateZone=floor(vJoinWash.x+.5);
      float surfaceRough=roughness, surfaceMetal=metalness, surfaceHeight=0.;
      vec2 ddx=dFdx(vSurface.xy)*0.25,ddy=dFdy(vSurface.xy)*0.25;
      vec3 salt=texture2D(saltMap,vec2(vPatina.x*.491+vPatina.y*.017,vPatina.y*.394-vPatina.x*.023)).rgb;
      if(k>=0.0) {
        vec2 field=fract(vSurface.xy);
        vec2 loc=vec2(mod(k,4.0),floor(k*0.25));
        vec4 coat=textureGrad(surfaceAtlas,(loc+(vec2(1.5)+(sw-3.0)*field)/sw)*0.25,ddx,ddy);
        bool deep=surfaceB>0.5;
        bool steel=k<=5.0||k==13.0||k==14.0;
        float prior=deep?(steel?0.79:k==6.0?0.18:k>=8.0&&k<=10.0?0.19:0.51):0.145;
        vec3 paint=mix(foundation,diffuseColor.rgb,prior)*(2.25*coat.a)+0.5*coat.rgb;
        if(deep && steel){
          float activeRust=smoothstep(.065,.743,f.g);
          float bloom=smoothstep(.57,.87,f.r+f.b*.31);
          paint*=.775+.397*f.r+.085*f.b;
          paint=mix(paint,vec3(.365,.063,.011),activeRust*(.11+.42*f.r+.22*f.b));
          paint=mix(paint,vec3(.027,.029,.024),bloom*.53);
        }
        if(deep){
          float weather=salt.r+.058*(f.r-.5)+.088*(salt.b-.5)-.09*(salt.g-.5);
          float island=1.-smoothstep(.304,.432,weather);
          float brim=1.-smoothstep(.012,.056,abs(weather-.404));
          float lightSide=smoothstep(.547,.726,weather);
          if(steel){
            // Bare cool flaking scale, iron oxide and alkaline dust at
            // the edges are not interchangeable with brown wood grime.
            float reach=k==4.0?0.47:1.0;
            paint=mix(paint,vec3(.032,.061,.073)*(.19+1.32*salt.b),lightSide*.79*reach);
            paint=mix(paint,vec3(.074,.018,.008)*(.24+1.23*f.r),island*.87*reach);
            paint=mix(paint,vec3(.465,.121,.023),brim*(.16+.52*salt.g+.29*f.b)*reach);
            paint*=.84+.323*salt.b;
          }else if(k==6.0||k==7.0){
            paint*=1.04-.60*island-.15*brim+.14*lightSide;
            paint=mix(paint,vec3(.024,.021,.014),smoothstep(.66,.93,salt.g)*.23);
          }else if(k>=8.0&&k<=10.0){
            paint*=1.005-.514*island-.257*brim+.073*lightSide;
            paint=mix(paint,vec3(.42,.366,.278),smoothstep(.749,.94,salt.g)*.24);
          }
        }
        if(vSurface.w<2.0){
          float tide=vSurface.w+(coat.a-0.46)*0.081+(f.r-0.52)*0.048;
          float r=1.0-smoothstep(0.006,0.046,abs(tide));
          float s=1.0-smoothstep(-0.178,0.025,tide);
          float ash=1.0-smoothstep(0.009,0.034,abs(tide+0.082));
          paint=mix(paint,vec3(0.053,0.083,0.075),s*(deep?0.07+0.085*f.g:0.18+0.17*f.g));
          paint=mix(paint,vec3(0.315,0.299,0.216),r*(deep?0.035+0.31*f.r:0.18+0.39*f.r)+ash*0.093);
        }
        // Iron selection is bound to real plates before the articulated bake.
        // Different domains sample the salt field at unrelated offsets.
        if(plateZone>.5){
          vec2 joinUV=vJoinWash.yz;
          vec3 original=paint;
          float brow=step(2.5,plateZone),beltStep=step(1.5,plateZone)-brow;
          vec2 localUV=vec2(.56*vPatina.x+.05*vPatina.y,.48*vPatina.y-.086*vPatina.x)+
              (brow>.5 ? vec2(.291,.643) : beltStep>.5 ? vec2(.689,.117) : vec2(.141,.355));
          vec3 localSalt=texture2D(saltMap,localUV).rgb;
          float saltField=.43*localSalt.r+.25*localSalt.b+.18*f.r+.14*coat.a;
          float grain=.48*f.r+.33*localSalt.b+.19*coat.a;
          vec2 joint=min(joinUV,1.-joinUV);
          float crease=1.-smoothstep(.001,.028,min(joint.x,joint.y));
          float lip=1.-smoothstep(.006,.103,joint.y);
          float rain=1.-smoothstep(.019,.084,abs(joinUV.x-.12+.016*(localSalt.g-.5)));
          float pin=(1.-smoothstep(.002,.068,abs(joinUV.y-.85)))*rain;
          float flood=rain*(1.-smoothstep(.08,.49,.85-joinUV.y))*step(joinUV.y,.85);
          float attack=(.84*lip+.48*crease+.41*flood+.54*pin+.37*f.g+.11*localSalt.g)*smoothstep(.34,.63,saltField);
          float pit=smoothstep(.582,.69,saltField+.04*coat.r);
          float oxide=clamp(1.33*attack+.81*pit+.47*lip*smoothstep(.26,.58,saltField)*localSalt.b+.14*smoothstep(.65,.9,localSalt.g),0.,.91);
          if(seamEnabled>.5&&plateZone<1.5){
             float ringWet=(1.-smoothstep(.04,.205,joint.y))*smoothstep(.275,.65,saltField);
             float pock=smoothstep(.435,.659,.73*saltField+.27*localSalt.g);
             float drips=flood*smoothstep(.22,.58,saltField)+.42*pin;
             float seapatches=smoothstep(.547,.683,.64*localSalt.r+.26*localSalt.b+.10*f.r)*
                               smoothstep(.22,.72,localSalt.g+.15*f.g);
             float addRust=clamp(.56*ringWet+.32*pock+.38*drips+.75*seapatches,0.,.67);
             oxide=mix(oxide,.96,addRust);
          }
          vec3 bare;
          if(brow>.5){
             // Old iron is a cooler, more absorbent skin over the face; the
             // actual overlapping prow in front of this skin remains untouched.
             float scale=smoothstep(.42,.59,saltField+.12*localSalt.g);
             float rim=(1.-smoothstep(.004,.041,abs(joinUV.y-.90)))*(.29+.53*grain);
             oxide=clamp(.49*attack+scale*.13+.035*f.g,0.,.49);
             bare=vec3(.024,.046,.056)*(.48+1.25*grain)*(1.-.44*crease)+vec3(.058,.043,.025)*rim;
          }else{
             bare=mix(vec3(.165,.191,.199),vec3(.228,.223,.199),.31+.54*beltStep)*(.53+1.11*grain+.102*foundation.r);
             bare*=1.-.32*crease-.091*lip;
          }
          vec3 rust=mix(vec3(.121,.031,.012),vec3(.339,.086,.019),.38*f.r+.62*localSalt.g);
          paint=mix(bare,rust,oxide);
          paint=mix(paint,vec3(.027,.018,.013),crease*.23+pit*.14);
          localSteel=1.-oxide;
          if(plateZone>3.5){
             float rim=smoothstep(.951,.965,joinUV.y);
             float edge=smoothstep(.982,.995,joinUV.y)*(.29+.36*grain);
             vec3 strip=mix(vec3(.03,.022,.016)*(.59+grain),vec3(.205,.131,.074),edge);
             paint=mix(original,strip,rim);localSteel=0.;
          }
        }
        // The same iron cannot have the same reflection at an exposed
        // polished ridge and inside its oxide. Bind to the real sheet, not
        // a global sun angle or a copper wash over the timber and canvas.
        float oxideMask = clamp(.69*smoothstep(.085,.78,f.g)+.47*(1.-smoothstep(.327,.55,salt.r))
           +.17*smoothstep(.33,.61,coat.r-.53*coat.b),0.,1.);
        if(plateZone>.5&&plateZone<3.6)oxideMask=1.-localSteel;
        float grainRidge=.52*salt.g+.48*coat.a;
        if(steel){
          float polished=smoothstep(.16,.85,1.-oxideMask)*(.58+.40*smoothstep(.27,.65,salt.r));
          bool crown=plateZone>2.5&&plateZone<3.5;
          surfaceRough=mix(crown?.48:.43,.91,oxideMask)+.075*(salt.b-.5);
          surfaceMetal=(crown?.15:.12)+(crown?.58:.65)*polished;
          if(k==4.0){ // heat-tarnished stacks are cooler and less reflective
            surfaceRough=max(surfaceRough,.72);
            surfaceMetal*=1.-.47*smoothstep(.62,1.,fract(vSurface.y));
          }
          surfaceHeight=.0034*(.52*f.r+.30*salt.b+.18*coat.a-.62*oxideMask)
              +.00125*f.b*(1.-oxideMask);
          // Preserve cool bare peaks, only take them back towards charcoal
          // when the original plate has the darkest brow/upper jaw wash.
          if(crown)paint=mix(paint,paint*vec3(.90,1.025,1.08),.71*polished);
        }else if(k==6.0){ // oak and backing strip: dry grain, not orange rust
          surfaceRough=.83+.074*salt.b;
          surfaceMetal=0.;
          surfaceHeight=.00245*(.44*coat.a+.35*f.r+.21*grainRidge);
        }else if(k>=8.&&k<=10.){ // woven canvas absorbs, with tiny thread relief
          surfaceRough=.94+.047*salt.r;
          surfaceMetal=0.;
          surfaceHeight=.00115*(.66*coat.a+.34*f.r);
        }else if(k==11.){ // partially exposed brass fasteners
          surfaceRough=.54+.29*(1.-salt.r);
          surfaceMetal=.30+.285*salt.r;
          surfaceHeight=.0009*coat.a;
        }else if(k==15.){ // green oxide does not shine like bare brass
          surfaceRough=.85-.16*salt.b;
          surfaceMetal=.085+.24*smoothstep(.58,.85,salt.r);
          surfaceHeight=.0014*coat.a;
        }else{
          surfaceRough=.875-.09*f.r;
          surfaceMetal=0.;
          surfaceHeight=.00155*coat.a;
        }
        diffuseColor.rgb=paint;
      }
   `);
   shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
     if(k>=0.0)roughnessFactor=clamp(surfaceRough,.32,1.);
     `);
   shader.fragmentShader=shader.fragmentShader.replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
     if(k>=0.0)metalnessFactor=clamp(surfaceMetal,0.,.83);
     `);
   shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
     // Derivative height only: the silhouette, sunlight position and pivot
     // remain byte-identical. Fade before individual pores undersample.
     vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);
     vec3 nx=cross(py,normal),ny=cross(normal,px);
     float determinant=dot(px,nx);
     float fineFade=1.-smoothstep(.035,.13,length(dFdx(vSurface.xy))+length(dFdy(vSurface.xy)));
     float away=step(1.e-8,abs(determinant))*fineFade;
     vec3 relief=sign(determinant)*(clamp(dFdx(surfaceHeight),-.0024,.0024)*nx+
       clamp(dFdy(surfaceHeight),-.0024,.0024)*ny);
     if(k>=0.0 && away>0.0)normal=normalize(abs(determinant)*normal-away*relief);
     `);
   shader.fragmentShader=shader.fragmentShader.replace('#include <lights_physical_fragment>',`#include <lights_physical_fragment>
     if(k>=8. && k<=10.){
       // Canvas is dielectric, not a black no-light shader. Keep its soft
       // very wide fibre catch far below the sheet's glint.
       material.specularColor*=.48;
       material.specularF90=.18;
     }
     `);
 }
 return {control,hook,dispose(){tex.dispose();alt.dispose();bloomTex.dispose()}};
}

