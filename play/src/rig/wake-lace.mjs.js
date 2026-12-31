// Crests break up in the water frame, never the camera/ship frame.
// A pair of strip coordinates drives the curls. Projected size limits
// the fine bubbles so a distant wake does not crawl or shimmer.
export function wakeLace(T,g,n){
 const stamp=new T.BufferAttribute(new Float32Array(2*n),2).setUsage(T.DynamicDrawUsage)
 g.setAttribute('wash52',stamp)
 const m=new T.MeshBasicMaterial({vertexColors:true,transparent:true,fog:true,side:T.DoubleSide,depthWrite:false})
 m.forceSinglePass=true
 m.onBeforeCompile=shader=>{
  shader.vertexShader='attribute vec2 wash52;varying vec4 seaLine52;\n'+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\nseaLine52=vec4(position.xz,wash52);')
  shader.fragmentShader=`
   varying vec4 seaLine52;
   float bubble52(vec2 p){
    vec3 s=fract(vec3(p.x,p.y,p.x)*vec3(.1119,.1011,.0949));
    s+=dot(s,s.zyx+31.72);
    return fract((s.x+s.z)*s.y);
   }
   float patch52(vec2 p){
    vec2 a=floor(p),u=fract(p);
    u=u*u*(3.-2.*u);
    return mix(mix(bubble52(a),bubble52(a+vec2(1.,0.)),u.x),
               mix(bubble52(a+vec2(0.,1.)),bubble52(a+1.),u.x),u.y);
   }
   `+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 water52=seaLine52.xy;
    float side52=seaLine52.z,life52=seaLine52.w;
    vec2 d52=fwidth(water52);
    float pitch52=max(d52.x,d52.y);
    float swirl52=patch52(water52*1.48+vec2(.71,-.34)*life52);
    vec2 cell52=mat2(3.81,-4.42,4.42,3.81)*water52+vec2(1.36,-.83)*swirl52+life52;
    float noise52=patch52(cell52);
    float field52=.48*swirl52+.52*noise52;
    float ridge52=1.-smoothstep(.028,.196,abs(field52-.44));
    float fizz52=smoothstep(.45,.82,field52+.08*side52);
    float head52=1.-smoothstep(.05,.55,abs(side52-.29+.42*swirl52));
    float lace52=.088+.57*ridge52+.46*head52+1.37*fizz52;
    float residual52=.743+.29*swirl52;
    diffuseColor.a*=mix(lace52,residual52,smoothstep(.079,.294,pitch52));
    diffuseColor.a=min(.848,diffuseColor.a);
    // A submerged hollow follows the inner edge of each pressure wave.
    // Read the crest in bright shallows by contrast, not boosted white.
    float trough52=(1.-smoothstep(-.63,-.098,side52+.21*(swirl52-.5)))*(1.-.65*fizz52);
    vec3 froth52=diffuseColor.rgb*(vec3(.752,.889,.917)+vec3(.314,.136,.083)*fizz52);
    diffuseColor.rgb=mix(froth52,vec3(.009,.112,.127),.853*trough52);
   `)
 }
 return {material:m,stamp}
}
