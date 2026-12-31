// u = horizontal, v = height, d = distance out from the wall. The
// district supplies the local basis, including the back of the house.
// Rebate, jamb and sill are all seated on the same opening. No hidden
// full boxes behind the panes. All faces share the district's trim batch.
export function casement120(t,P,x,b,y,w,z,depth,frame,lip,sill){
 const ring=(q,h,d)=>[P(x-q,b-h,d),P(x+q,b-h,d),P(x+q,y+h,d),P(x-q,y+h,d)]
 const seat=ring(w,0,z),inner=ring(w,0,depth-.026),edge=ring(w+.032,.032,depth)
 const outer=ring(w+lip,lip,depth),wall=ring(w+lip,lip,0)
 for(let j=0;j<4;j++){
  const k=(j+1)%4
  const join=(a,c,f)=>t.quad(a[j],a[k],c[k],c[j],frame,f)
  join(seat,inner,[.87,.62,.43,.62][j])
  join(inner,edge,[1.32,.97,.68,.97][j])
  join(edge,outer,.97)
  join(outer,wall,j===2?1.07:.67)
 }
 if(!sill)return
 // Sloping stone or timber stool, its ends returned into the wall.
 const span=w+lip+.069,top=b-lip+.002,nose=depth+.146
 const end=u=>[P(u,top,0),P(u,top-.029,nose),P(u,top-.125,nose),P(u,top-.125,0)]
 const l=end(x-span),r=end(x+span)
 for(let i=0;i<3;i++)t.quad(l[i],r[i],r[i+1],l[i+1],sill,[1.16,.92,.52][i])
 t.quad(...l,sill,.78);t.quad(...r,sill,.78)
}

// Angled ledged shutters on the tidal houses. Meet the jamb at the hinge
// and stop short of the next opening even in the narrowest bay.
export function stormLeaves120(t,P,x,y,tint){
 for(const s of [-1,1]){
  const leaf=(u,v,d=0)=>P(x+s*(.808+u),y+v,.235+.36*u+d)
  const board=(b,h,d,c,f)=>t.quad(leaf(0,b,d),leaf(.584,b,d),leaf(.584,h,d),leaf(0,h,d),c,f)
  board(-.89,.89,-.064,tint,.63)
  for(let i=0;i<6;i++){
   const v=-.89+i*.296
   board(v,v+.276,0,tint,.79+.042*i)
   t.quad(leaf(0,v),leaf(.584,v),leaf(.584,v,-.064),leaf(0,v,-.064),tint,.51)
  }
  for(const u of [0,.584])t.quad(leaf(u,-.89),leaf(u,.89),leaf(u,.89,-.064),leaf(u,-.89,-.064),tint,.69)
  t.quad(leaf(0,.89),leaf(.584,.89),leaf(.584,.89,-.064),leaf(0,.89,-.064),tint,1.23)
  for(const h of [-.58,.58])t.beam(leaf(-.043,h,.016),leaf(.49,h,.016),.04,0x343a36,4,.026)
 }
}
