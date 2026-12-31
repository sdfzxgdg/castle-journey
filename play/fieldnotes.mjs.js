// Field sketches in local coordinates, drawn only when a page is opened.
// They identify landmarks, never unvisited interiors or character encounters.
const ns='http://www.w3.org/2000/svg'
const deep='#253f38',line='#476050',rust='#934829',wash='#779790',cream='#f4ecd8'
function part(tag,attrs,p){
 const node=document.createElementNS(ns,tag)
 for(const k in attrs)node.setAttribute(k,attrs[k])
 p?.append(node)
 return node
}
export function fieldSketch(index){
 const svg=part('svg',{viewBox:'0 0 240 78',class:'sketch','aria-hidden':'true','stroke-linejoin':'round','stroke-linecap':'round'})
 const path=(d,stroke=line,fill='none',w=1,a=1)=>part('path',{d,stroke,fill,'stroke-width':w,opacity:a},svg)
 const circle=(cx,cy,r,fill,stroke='none',w=.85,opacity=1)=>part('circle',{cx,cy,r,stroke,fill,'stroke-width':w,opacity},svg)
 const ln=(x,y,u,v,c=line,w=1,a=1)=>path('M'+x+' '+y+'L'+u+' '+v,c,'none',w,a)
 const arch=(x,y,w,h,c=line)=>path('M'+x+' '+y+'v-'+(h-w/2)+'a'+w/2+' '+w/2+' 0 0 1 '+w+' 0v'+(h-w/2),c,cream,1.15)
 const hut=(x,y,w,h,steep=.42)=>{
  const r=w*steep,a=x+w*.5,b=y-h
  path('M'+x+' '+y+'V'+b+'l'+(w/2)+' -'+r+'l'+(w/2)+' '+r+'V'+y+'Z',line,cream,1.3)
  path('M'+(x-2)+' '+(b+1)+'L'+a+' '+(b-r-1.7)+'L'+(x+w+2)+' '+(b+1),rust,'none',2)
  path('M'+(a-.12*w)+' '+y+'v-'+h*.72+'h'+w*.24+'V'+y,line,line,.65)
  if(w>=13){ln(x+.14*w,b+h*.31,x+.14*w,b+h*.56,line,1.8);ln(x+.84*w,b+h*.31,x+.84*w,b+h*.56,line,1.8)}
 }
 const fir=(x,y,h)=>{
  const d='M'+x+' '+(y-h)+'l-'+h*.15+' '+h*.46+'l'+h*.079+' -'+h*.04+'l-'+h*.18+' '+h*.41+'l'+h*.5+' 0l-'+h*.18+' -'+h*.41+'l'+h*.09+' '+h*.04+'Z'
  path(d,line,line,.72,.82);ln(x,y-h*.25,x,y)
 }
 const water=(y=60)=>{
  for(let n=0;n<17;n++){
   const x=20+(n*27)%182,v=y+n%4*3
   ln(x,v,x+7+(n*9)%26,v,n%5?wash:line,n%3?.96:1.4,.78)
  }
 }
 const reeds=(x,y,h)=>{
  for(let k=-2;k<=2;k++)path('M'+(x+k*1.5)+' '+y+'q0 -'+h*.51+' '+k*3+' -'+h*(1-.12*Math.abs(k)),line,'none',k%2?.88:1.18)
 }
 const birds=(x,y)=>path('M'+x+' '+y+'q3 -1 5 2q2 -4 6 -3m4 -5q2 0 4 2q1 -3 5 -3',line,'none',1.4)
 const fort=(x,y,w,h)=>{
  path('M'+x+' '+y+'v-'+h+'h'+w+'v'+h,line,cream,1.4)
  path('M'+(x-2)+' '+(y-h)+'l'+(w/2+2)+' -'+(w*.72)+'l'+(w/2+2)+' '+(w*.72)+'Z',rust,rust)
  ln(x+w*.5,y-h-w*.72,x+w*.5,y-h-w*.72-5)
  ln(x+w*.5,y-h*.43,x+w*.5,y-h*.27,line,2)
 }
 if(index===21){
  for(const [x,y,r] of [[80,27,3],[84,19,1.8],[137,12,2],[162,26,4],[170,18,1.6],[64,38,1.2]])circle(x,y,r,'none',wash)
  path('M16 18Q60 11 97 16T211 10M34 11Q63 7 75 10M135 21q46 -6 73 -5',wash,'none',1,.72)
 }else{
  const x=[95,152,160,70,157,83,151,166,84,79,60,143,95,156,151,75,142,85,75,137,152,77,108,98,164][index]||164
  circle(x,28,13,index===22?'#f7f0cf':'#d68b50','none',0,.59)
  if([2,10,20].includes(index)){
   path('M6 50L41 37L54 40L92 9L131 38L142 29L183 51L215 50M46 37L65 23L73 24M123 32L151 12L198 47',line,'none',1.2,.76)
   path('M27 49L92 9L75 37L69 29L55 44L42 42ZM117 39L151 12L137 36L131 31Z','none',wash,0,.37)
   path('M68 29l10 -6l2 5l10 -5l6 3l3 -4l12 3M138 23l8 1l4 -3l8 3',line,'none',.9,.82)
  }else if(index===9){
   path('M14 43q12 -8 28 -4q7 -12 21 -6l27 0M150 31h22q13 -10 20 1q11 -1 17 5l22 2M32 48h34M186 44h27',wash,'none',1.3)
  }else{
   path('M6 51Q31 44 43 39L61 43L82 36L108 44L139 29L158 36L177 31L209 45L234 47Q118 52 6 51','none',wash,0,.26)
   path('M6 51Q31 44 43 39L58 42L92 35L102 38M138 30L157 36L177 31L206 45L228 47',wash,'none',.9,.95)
   path('M17 31h22q6 -6 11 -2h15M169 23h13q8 -5 15 0h14',wash,'none',1,.82)
  }
 }
 switch(index){
 case 0: // Lake meadow, track to the airfield
  path('M6 58Q47 44 92 50T172 47L220 43M30 61Q71 49 104 55M51 67L90 57M167 59Q184 50 222 49',line,'none',1.3)
  path('M163 48Q104 54 133 59T136 73M153 48Q101 53 119 60T111 73',rust,'none',1.25)
  hut(141,48,19,11);hut(161,47,12,7);fir(134,48,25);fir(126,48,18);fir(179,46,18)
  for(const x of [42,50,64,84,181,195]){reeds(x,69-(x%5),7);circle(x,62-x%5,1.6,rust)}
  break
 case 1:
  path('M5 53Q52 47 117 51T229 51M21 58Q74 53 165 56M68 70L146 53M197 70L156 53',line,'none',1.3)
  for(let x=82;x<200;x+=17)ln(x,68,x+6,65,wash,.95)
  path('M96 58V12M89 59L96 35L102 58',deep,'none',1.75)
  path('M97 16Q117 11 135 20l-1 6Q113 20 97 28Z',rust,cream,1.5)
  path('M101 16l7 -1v10l-7 2ZM115 15l6 1v8l-6 -1ZM129 18l6 2v6l-6 -2Z',rust,rust,.6)
  hut(50,50,24,8,.24);birds(168,17);break
 case 2:
  path('M17 48L89 42H215V46H91L18 52',line,cream,1.5)
  for(let i=0;i<6;i++)arch(69+19*i,65,16,17)
  hut(158,42,14,10);hut(172,42,19,12);hut(192,42,13,7)
  path('M73 42v-6h13v4h4v-9h8v6h11v5ZM108 36v-5h3v5',deep,deep)
  path('M108 30q22 4 20 -7q11 -6 22 -4',wash,'none',1.35)
  fir(48,64,31);fir(57,67,21);fir(195,63,20);break
 case 3:
  path('M16 55Q109 48 222 54M29 59H204M42 65H191M55 71H163M143 53L79 71M169 54L136 70',line,'none',1.05)
  path('M100 52Q94 35 110 21M96 39L84 27M105 37l11 -9M97 36L98 22',deep,'none',3.2)
  path('M98 36C74 42 57 24 77 18Q89 3 103 11Q116 5 122 20C142 29 126 41 102 36Z',line,'#829162',1.4)
  path('M73 27q4 -7 13 -7q4 -7 14 -5M82 33q9 -3 10 -7M116 31l5 -5',cream,'none',1.5)
  hut(131,51,23,12);hut(154,52,14,10);reeds(43,66,13);reeds(190,62,9);break
 case 4:
  water(64)
  for(const [x,w,h] of [[38,14,12],[53,19,17],[72,17,22],[88,25,18],[129,15,24],[145,18,14],[163,21,19],[185,14,11]])hut(x,59,w,h)
  fort(112,57,17,35);circle(120.5,31.5,5,cream,line,1.3);path('M120 28v4l3 2',deep)
  path('M27 60H214M49 63h105',line,'none',1.6);birds(63,15);break
 case 5:
  path('M7 54L31 38L44 34L67 20L91 23L105 32L110 51L90 49L84 56L22 56M139 52L146 31L168 24L185 29L191 44L228 54',line,cream,1.45)
  path('M39 52L48 38L66 24L58 44L73 35L66 51ZM147 45L156 29L168 25L161 41L169 48L154 53Z','none',wash,0,.49)
  path('M89 48l-7 -16M179 31l5 15M58 48l5 -15',line)
  path('M85 59h36l9 -4h-18l-9 -4h-4l2 6H87Zm27 -1V49h18H99',rust,rust,1.4)
  water(62);birds(146,18);break
 case 6:
  water(62);path('M17 60Q64 54 82 41L102 35L130 31L151 39L161 57L211 59Z',line,cream,1.4)
  path('M44 61Q172 56 107 51T130 32M83 60Q159 56 109 53T119 34',rust,'none',1.18)
  hut(112,32,20,10);fir(140,34,16)
  path('M153 44l3 12m-9 -13l3 14M144 47l1 10M178 51q5 -9 16 -5l-7 3L209 50',wash);break
 case 7:
 case 22:{
  if(index===22)water(57)
  else path('M12 63Q91 51 122 54L215 58M106 72Q165 60 110 59L133 50M78 72Q146 63 101 60L121 50',line,'none',1.15)
  for(const [x,y,h] of [[35,61,25],[48,58,32],[65,57,48],[79,56,29],[93,55,25],[149,54,18],[164,57,31],[177,57,47],[190,61,38],[203,61,21]])fir(x,y,h)
  if(index===22){path('M85 57q9 -7 18 -2q6 -2 14 2M109 63h24M104 68h39',wash);birds(129,24)}
  else{path('M29 65Q62 55 81 60M162 63L201 58',deep,'none',1.9);reeds(170,62,11);reeds(55,65,10)}
  break}
 case 8:
  path('M8 57Q58 44 126 52T230 48M39 69L119 53M78 71l51 -17M121 70l19 -16M159 71l-5 -16M191 67l-22 -13',line,'none',1.1)
  hut(141,53,20,11);hut(162,52,13,8);hut(53,52,17,10)
  path('M87 52L92 27L98 22L104 27L109 52Z',line,cream,1.3)
  for(const [dx,dy] of [[-20,-12],[12,-20],[20,12],[-12,20]]){
   ln(98,29,98+dx,29+dy,deep,1.5)
   path('M'+(98+dx)+' '+(29+dy)+'l'+(-dy*.21)+' '+dx*.21+'L'+(98+dx*.32)+' '+(29+dy*.32)+'Z',rust,rust)
  }
  circle(98,29,2.4,deep);break
 case 9:
  path('M55 42Q129 31 185 42Q175 55 158 54L150 60L135 62L125 71L112 63L96 62L87 56L72 54Z',line,'#a5ac89',1.2)
  path('M66 47Q116 40 175 47M91 54l8 5M119 54l5 13l8 -13M144 55l-8 6',line,'none',1.3)
  for(let i=0;i<8;i++)arch(75+i*11,42,9,12-Math.abs(4-i)*.7)
  path('M71 32Q98 23 167 31M69 34Q119 26 171 34',deep,'none',1.3)
  fir(140,28,19);fir(146,30,14);fir(92,30,12);fort(114,28,10,12)
  path('M30 62h23q9 -8 22 -1h19M150 69l29 -1q6 -6 14 -4h16',wash,'none',1.25)
  break
 case 10:
 case 20:{
  const right=index===10?23:8
  path('M26 65Q95 52 201 '+right+'M43 65Q105 53 207 '+(right+3),deep,'none',1.22)
  path('M169 58l13 -40h3l14 39M170 20h24M174 23h15M186 26l-10 15l18 11',line,'none',1.5)
  path('M100 47L97 38L106 36L110 45M92 48L113 43L118 54L96 60Z',line,cream,1.4)
  path('M94 51l19 -5l2 5l-19 6Z',rust,rust)
  fir(50,68,27);fir(39,65,18);fir(62,65,16)
  if(index===10)path('M130 71L157 45L161 51L184 41L174 48L217 61M136 67l25 -3M73 72l13 -6',wash,cream)
  else{hut(145,63,26,13,.21);hut(168,63,14,17);ln(137,64,209,64)}
  break}
 case 11:
  path('M8 51L63 48L112 45L134 49L154 60L202 62L207 66H20',line,cream,1.44)
  path('M103 47L109 20H119L125 47Z',line,cream,1.49)
  path('M107 28H121L122 34H106Z',rust,rust)
  path('M105 21h18l-9 -9Z',rust,rust);ln(114,13,114,6)
  path('M120 22L203 9L203 28ZM108 22L21 11L21 28Z','none','#ddb169',0,.36)
  hut(78,46,22,8)
  path('M57 57L83 52L72 61M116 52l23 6M71 67h114M36 71h51',wash,'none',1.2);break
 case 12:
  path('M9 56Q47 53 49 41L66 33L80 38L84 47L103 54M145 56L163 47L173 36L204 44L212 53L231 55',line,cream,1.24)
  path('M97 58h43l-9 6h-28ZM117 57V17L135 52L120 54M113 29L98 54H113Z',line,cream,1.3)
  path('M102 51L111 34V51Z',rust,rust);water(65);birds(46,23);break
 case 13:
  path('M9 61Q47 50 57 29L80 23L110 29L118 37L160 54L219 59L177 64L120 58L90 48L76 50L57 65',line,cream,1.3)
  path('M56 63Q73 30 94 45Q84 29 65 35L48 53Z','none','#aa7d4a',0,.5)
  path('M78 64Q95 57 135 62T211 69M86 69L118 67M150 47Q175 49 202 55M131 35Q168 29 191 34',line)
  path('M94 26V10m1 2q7 2 13 0t19 2',rust,'none',1.8);birds(159,19);break
 case 14:
  water(57)
  hut(72,51,27,15);hut(102,51,38,20);hut(143,51,20,14);fort(133,48,12,25)
  path('M46 54H173L194 58M100 45H129M107 33v4m6 -4v4m6 -4v4m6 -4v4M156 57l19 6M159 60l16 5',line,'none',1.2)
  for(const x of [28,35,42,185,195,201])reeds(x,67-(x%4),x%5+12);break
 case 15:
  water(58)
  path('M51 55Q122 40 187 55L191 59H45M109 49l4 -35h15l4 35Z',line,cream,1.5)
  path('M110 16v-6h4v3h4v-3h5v3h4v-3h4v6ZM114 22h9M125 28h4M118 34h-7',deep,cream,1.18)
  arch(117,47,6,10)
  fir(97,49,23);fir(88,50,16);fir(155,51,26);fir(165,54,17)
  birds(152,19);break
 case 16:
  path('M14 56L90 46H215M40 69L117 46M107 72L151 46M186 67L174 46',line,'none',1.16)
  hut(148,46,31,14,.34);hut(179,46,17,11);fir(144,46,27)
  for(const x of [53,70,90,106,119]){
   const y=32+Math.sin(x)*7
   path('M'+x+' 69q-5 -14 0 '+(y-65)+'m-1 14l-8 -6l8 8l8 -11',line,'none',1.75)
   path('M'+x+' '+(y+6)+'l-6 -7l4 1l-1 -5l4 4l2 -6l1 6l4 -1l-4 7Z',rust,'#ce7840',.9)
  }
  break
 case 17:
  water(62)
  path('M13 56H222M35 56L68 34L110 36L129 56M79 56V16L179 18L110 25L82 23M80 40L110 23M165 19V37M159 30L165 37L171 30',deep,'none',1.45)
  path('M51 50h72l-17 -12H68ZM131 41h68l-12 8h-44Z',rust,rust)
  path('M32 60H131M53 52v9m24 -9v9m21 -9v9',line,'none',1.4);break
 case 18:
  hut(72,56,37,17,.31);hut(106,55,47,22,.25)
  path('M144 53v-18l6 -8V15h9v12l6 9v17ZM151 15h9l-2 -4h-8Z',line,cream,1.4)
  path('M155 9q9 -4 14 0q10 5 19 0',wash,'none',1.6)
  circle(107,51,14,cream,deep,2)
  for(let k=0;k<6;k++)ln(107,51,107+14*Math.cos(k*1.0472),51+14*Math.sin(k*1.0472),line,1.4)
  circle(107,51,2.6,rust)
  for(const x of [44,53,62,172,181,190])fir(x,59,x%11+15)
  water(63);break
 case 19:
  water(60)
  hut(69,51,35,21,.29);hut(104,51,41,22,.28);hut(146,51,26,17,.38);fort(132,49,12,26)
  path('M40 55L65 49L76 53H165L174 48L193 54L215 55M127 54l40 14h-12l-33 -14M73 39h50M105 45h19M121 29v8M84 30v6',line,cream,1.25)
  birds(161,15);break
 case 21:
  path('M10 63Q63 45 92 56T144 58T218 56M31 69Q65 54 90 65M137 65l26 -6l21 4',line,'none',1.5)
  for(const x of [50,57,181,189,203])path('M'+x+' 61q-7 -9 0 -15t-2 -14m1 18l-7 -7m6 5l9 -10',wash,'none',2)
  for(const [x,y,w] of [[94,36,14],[120,27,17],[117,49,11],[147,39,12]]){
   path('M'+x+' '+y+'q'+w+' -10 '+(w+5)+' 0q-6 8 -'+(w+5)+' 0l-5 4v-8Z',line,x===120?'#b16d42':'#729c95',1.1)
   circle(x+w+1,y-1,1,cream)
  }
  break
 case 23:
  path('M5 58Q53 39 121 52Q167 37 233 48M15 64Q38 51 86 54M127 69Q169 50 206 58M58 68l27 -8M165 68l28 -5',line,'none',1.2)
  path('M74 48L83 34L103 33L116 17L135 19L157 36L153 47L137 51L123 47L118 37L108 40L99 52Z',line,cream,1.4)
  path('M110 37L122 29L138 37L143 48L125 50L123 41Z','none',deep)
  path('M115 23l18 5M89 41l17 -7M143 33l8 7M164 53l20 -2',rust,'none',1)
  break
 default:
  path('M12 58Q87 30 131 49T225 52M51 65Q107 53 142 61M158 68l41 -8',line,'none',1.25)
  birds(62,19);fir(76,47,20);fir(84,47,15)
 }
 return svg
}
