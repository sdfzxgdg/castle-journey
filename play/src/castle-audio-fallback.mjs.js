// Small original generated voices for a refused/missing packed bank. No request, decode or borrowed sound.
export const duration={step:[.45,.27],kick:[.66,.66],wake:[.82,.82],air:[.86],wing:[.74],
 brace:[.68],launch:[1.04],land:[.94]};
export function recoveryVoice(e){
 const sr=48000,n=Math.ceil(sr*(duration[e.kind]?.[+!!e.mini]??.27)),out=new Float32Array(n);
 const mini=e.mini,strain=e.kind==='strain',soft=e.material!=='stone',
  wet=e.kind==='kick'||e.kind==='wake',air=e.kind==='air'||e.kind==='wing',land=e.kind==='land',body=!air&&!wet;
 let seed=1597334677+3989*(e.variant??0)+e.kind.charCodeAt(0)*11+(mini?53:0);
 let low=0,mid=0,thin=0,slow=0,a=0,b=0,ring=0,click=0;
 const freq=(mini?1.51:1)*(land?.88:1),bodyHz=(strain?126:102)*freq,
  metal=(soft?237:465)*freq,top=(mini?862:691)*(strain?.72:1);
 const start=strain?.039:wet?.025:air?.067:.003,end=strain?.30:body?.18:.47;
 const riseFactor=1/(start*sr),fall=Math.exp(-1/(end*sr)), fast=Math.exp(-1/(.027*sr));
 let decay=1,impact=1;
 for(let i=0;i<n;i++){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   const x=seed/2147483648-1,t=i/sr,u=i/n;
   slow+=(x-slow)*.007;low+=(x-low)*.023;mid+=(x-mid)*.112;thin+=(x-thin)*.39;
   const ramp=Math.min(1,(i+1)*riseFactor);
   a+=bodyHz/sr*(1+.29*impact);b+=metal/sr*(1+.022*low);ring+=top/sr;click+=(strain?32:51)/sr;
   const fur=(thin-mid)*(soft?.22:.38)+(mid-low)*.43;
   const beat=.82+.18*Math.cos(click*6.2831853);
   let f=strain
     ? low*1.45+(mid-low)*.59+.088*Math.sin(b*6.2831853)*beat+.078*Math.sin(a*6.2831853)*(1+.9*mid)
     : wet||air
       ? low*(wet?.86:1.35)+(mid-low)*(wet?.69:.52)+(thin-mid)*.14+slow*.29
       : .46*Math.sin(a*6.2831853)*impact+.166*Math.sin(b*6.2831853)*decay+
         fur*impact+.11*Math.sin(ring*6.2831853)*impact+low*.85;
   if(body&&!strain&&t>.056&&t<.135)f+=.09*(low+.6*Math.sin(b*6.2831853))*(1-(t-.056)/.079);
   out[i]=Math.max(-.83,Math.min(.83,f*ramp*decay*Math.min(1,(1-u)*7)));
   decay*=fall;impact*=fast;
 }
 return out;
}
