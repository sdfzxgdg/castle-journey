// Tidefan W1 · geometry only. One handed fan per shoulder; two rigid shells.
// +Z is forward, +Y is up. Wrist rotates on the existing longitudinal shaft.
// All ribs are integral, not stretchable. Only the existing pose solver moves them.
export function buildTidefan({start,tube,sheet,ell,bolt,s,armLength:L,steel,wood,brass,trim,patina}){
  const {sin,PI}=Math;
  const lerp=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
  const vec=(x,y,z)=>[s*x,y,z];
  const seat=[.482,.113,-.255,-.616,-.944];
  const wrist=[1.452,.827,.125,-.467,-.955];
  // Irregular, tapered points instead of a rounded, closed paddle.
  const digit=[[1.91,.002,2.72],[3.0,.007,1.61],[2.78,.012,.047],
    [2.19,-.015,-1.59],[1.45,-.033,-2.73]];
  const canvas=[0x555733,0x656237,0x5c5d32,0x545936];
  const inner=[0x464e33,0x575c34,0x515230,0x474f32];
  const hem=0x534331,iron=0x593e32,cane=0xb68b56;
  const tagged=(m,k)=>{m.userData.faceKind=k;return m};
  const swage=(m,p,q,r,c=brass)=>tube(m,c,p,q,r,r*.985,7,true);
  for(const j of [0,1]){
    const w=start('wing.'+s+'.'+j);
    function rib(k,u){
      const a=sin(PI*u),b=sin(2*PI*u),[X,Y,Z]=digit[k];
      const x=.037+(X-.037)*.905,y=.045+(Y-.045)*.905,z=wrist[k]+(Z-wrist[k])*.905;
      if(!j)return vec(.144+(L-.181)*u,.045+(.068-.007*k)*a+.009*b,
        seat[k]+(wrist[k]-seat[k])*u+(.036-.008*k)*a);
      // The last timber curves behind the actuator only after its pin.
      const d=k===4?u*u*(1.31-.31*u):u;
      return vec(.037+(x-.037)*u,.045+(y-.045)*u+.014*a,
        wrist[k]+(z-wrist[k])*d+(k===0?.115:k===3?-.021:0)*a);
    }
    function sail(k,u,v){
      const p=lerp(rib(k,u),rib(k+1,u),v),corner=sin(v*PI);
      // Four gently hollowed hems; the ribs hold the pressure face proud.
      if(j)p[0]-=s*[.40725,.49775,.51585,.42535][k]*corner*u*u;
      p[1]+=corner*((j?.063:.077)*sin(PI*u)+.005+.009*sin(v*PI*5+u*1.27+k)*sin(PI*u));
      if(j)p[1]-=corner*.064*u*u*u;
      return p;
    }
    if(!j){
      // A sealed short torque socket with one fork. Rather than an open
      // bridge, cloth begins near the shoulder around the boxed carrier.
      // The outer wrist rail still carries all five original hinge bores.
      const p=(x,y,z)=>vec(x,y,z);
      tube(w,iron,p(.01,0,-.246),p(.01,0,.281),.146,.146,14);
      for(const z of [-.235,.239]){
        swage(w,p(.016,0,z-.040),p(.016,0,z+.040),.166,steel);
        bolt(w,brass,s*.021,.149,z,.037);
      }
      const axis=[[.11,.005,.040],[.46,-.051,.074],[.80,-.075,.119],[L,-.011,.219]];
      for(let m=0;m<axis.length-1;m++){
        tube(w,steel,p(...axis[m]),p(...axis[m+1]),.139-.012*m,.127-.012*m,11);
        if(m<2)ell(w,trim,s*axis[m+1][0],axis[m+1][1],axis[m+1][2],.118,.123,.126,10,6);
      }
      for(const z of [-.60,.82]){
        tube(w,steel,p(.69,-.084,.111),p(L,-.016,z),.091,.075,10);
        ell(w,brass,s*L,-.016,z,.089,.089,.073,10,7);
      }
      const mantle=(u,v,reverse=false)=>{
        const v2=(2*v-1),a=sin(PI*v),x=.198+.913*u+.032*a*u;
        const width=.176+.617*u*u,center=.065+.102*u;
        return p(x,.024+(reverse?-1:1)*(.048+.097*a*sin(PI*(.21+.61*u))),
          center+width*v2+.023*sin(PI*u)*v2);
      };
      for(const reverse of [false,true]){
        const sleeve=sheet(w,reverse?0x434735:0x555733,8,10,(u,v)=>mantle(u,v,reverse),(s<0)!==reverse);
        sleeve.userData.faceKind=8;sleeve.userData.cloth=true;
      }
      for(let i=0;i<8;i++)for(const v of [0,1]){
        const a=mantle(i/8,v),b=mantle((i+1)/8,v);
        tube(w,trim,a,b,.022,.022,6,true);
      }
      tube(w,steel,p(1.058,0,.622),p(L,-.014,.75),.066,.070,9);
      tube(w,steel,p(L-.467,.021,-1.194),p(L,0,-.993),.050,.056,8);
      tube(w,steel,p(L-.467,.021,-1.194),p(.61,-.093,-.48),.044,.054,9);
      tube(w,steel,p(.61,-.093,-.48),p(.25,-.079,-.14),.061,.063,8);
      // Keep the old aft quadrant pin physically caught by this short return.
      tube(w,iron,p(.257,0,-1.045),p(.332,-.085,-.72),.039,.053,9);
      tube(w,steel,p(.332,-.085,-.72),p(.61,-.093,-.48),.053,.062,9);
      tube(w,steel,p(L,0,-1.089),p(L,0,1.566),.048,.046,12);
      for(const z of [-1.094,1.578])ell(w,brass,s*L,0,z,.060,.060,.051,9,5);
      for(const z of wrist)for(const d of [-1,1]){
        swage(w,p(L,0,z+d*.053),p(L,0,z+d*.102),.077,steel);
        swage(w,p(L,0,z+d*.085),p(L,0,z+d*.097),.080);
      }
      continue;
    }
    for(let k=0;k<4;k++){
      // Keep the fabric outside both pin barrels at *all* folding angles.
      // The transverse rail takes its edge load instead of routing it through the axle.
      const edge=j?.099:.959;
      const gap=(u,v)=>sail(k,j?edge+(1-edge)*u:.029+(edge-.029)*u,v);
      const cloth=sheet(w,(j?canvas:inner)[k],8,8,gap,s<0);
      const rail=(v,h=0)=>{const p=sail(k,edge,v);p[1]+=h;return p};
      tube(w,j?patina:steel,rail(0),rail(1),.03,.03,7,true);
      for(const v of [.22,.51,.80])bolt(w,brass,...rail(v,.024),.017);
      cloth.userData.faceKind=j&&k===(s>0?1:2)?9:8;cloth.userData.cloth=true;
      // Dark rope stains along seams, bleaching towards the tension bulge.
      // Bake into the original vertex colours: no new material or texture fetch.
      cloth.userData.selvage=Array.from({length:81},(_,i)=>{
        const u=(i%9)/8,v=Math.floor(i/9)/8;
        return (.55+.49*sin(v*PI)**.71)*(.65+.33*sin(PI*u)**.43+.04*sin(7*v+12*u+k));
      });
      if(j){
        for(let i=0;i<8;i++){
          const a=sail(k,1,i/8),b=sail(k,1,(i+1)/8);
          tube(w,hem,a,b,.016,.016,6,true);
        }
      }else{
        // Shallow, iron-bound cambered shoe between the old root collars.
        const root=(u,h=0)=>{const p=sail(k,0,u);p[1]+=h;return p};
        tube(w,steel,root(0),root(1),.068,.068,8);
        tube(w,patina,root(0,.045),root(1,.045),.035,.035,6);
        for(const v of [.2,.5,.8])bolt(w,brass,...root(v,.073),.023);
      }
    }
    for(let k=0;k<5;k++){
      const strong=k===0||k===4,n=j?7:5;
      const width=u=>(strong?.057:.041)*(1-.31*(u+j));
      for(let i=0;i<n;i++){
        const t=i/n,u=(i+1)/n,p=rib(k,t),q=rib(k,u);
        tube(w,strong?trim:wood,p,q,width(t),width(u),7,true);
        if(strong){
          const side=(p,t)=>[p[0],p[1]+width(t)*.866,p[2]+(k===0?1:-1)*width(t)*.35];
          tagged(tube(w,cane,side(p,t),side(q,u),width(t)*.33,width(u)*.33,5,true),6);
        }
      }
      for(const t of j?[.065,.711,.921]:[.058,.49,.89]){
        const r=width(t);
        swage(w,rib(k,t-.015),rib(k,t+.015),r*1.23,t>.6?brass:iron);
      }
      if(j){
        const p=rib(k,1),q=lerp(rib(k,.93),p,1.36);
        tube(w,brass,rib(k,.953),p,width(.953)*1.33,width(1)*1.16,8);
        tube(w,iron,p,q,width(1)*1.16,.004,7);
      }else{
        const shoe=rib(k,0);
        tube(w,steel,vec(.023,.007,seat[k]),shoe,.087,.062,8);
        swage(w,vec(.063,.021,seat[k]),shoe,.068);
      }
      // A clevis and its ear sit on different slices of the same barrel.
      const z=wrist[k],x=j?0:L;
      const at=d=>vec(x,0,z+d);
      if(j){
        swage(w,at(-.048),at(.048),.074,patina);
        tube(w,wood,at(0),rib(k,.049),.043,.042,7);
      }else{
        for(const dir of [-1,1]){
          swage(w,at(dir*.053),at(dir*.102),.076,iron);
          swage(w,at(dir*.085),at(dir*.097),.08);
          tube(w,steel,at(dir*.074),rib(k,.945),.031,.039,7);
        }
      }
    }
    if(!j){
      tube(w,steel,vec(L,0,-1.089),vec(L,0,1.566),.035,.035,10);
      for(const z of [-1.094,1.578])ell(w,brass,...vec(L,0,z),.058,.058,.041,8,5);
      // Match the unchanged hydraulic ram attachment points on the hull.
      tube(w,steel,vec(1.058,0,.622),rib(0,.342),.052,.043,8);
      tube(w,steel,vec(L-.467,.021,-1.194),rib(4,.84),.041,.039,8);
    }else{
      tube(w,steel,vec(.359,.055,-1.171),rib(4,.229),.036,.041,8);
    }
  }
}
