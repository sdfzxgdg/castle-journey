// Illustration only. Atlas contacts stay in unrotated game coordinates.
export function marginalia(p,land,noise){
 p.save();p.lineJoin=p.lineCap='round'
 function line(x,y,d,fill,ink='#56492f',w=2.35){
  p.save();p.translate(x,y);p.rotate(noise()*.11)
  const path=new Path2D(d)
  if(fill){p.fillStyle=fill;p.fill(path)}
  p.strokeStyle=ink;p.lineWidth=w;p.stroke(path)
  p.translate(1.5,-1.7);p.globalAlpha=.52;p.lineWidth=.91;p.stroke(path);p.restore()
 }
 for(let z=48;z<923;z+=38)for(let x=50;x<1350;x+=42){
  const X=x+Math.round(noise()*29),Z=z+Math.round(noise()*28),h=land[X+1401*Z]
  if(h>2320&&noise()<.21)line(X,Z,'M-25 1l10-12L-4-31 5-20l6-5L26 0M-17-9l10-7 3 4 3-7 5 3M-5-27l-5 14M-18-1l5-7m0 6 7-9m-1 9 5-6m-1-13L2-8M9-18l5 10','#e2cd9faa','#756040ba',2)
  else if(h>290&&h<1890&&noise()>.32)line(X,Z,'M0 4v-9M-8-3l6-9-4 2L0-23 6-10 3-11 8-4Q1-1-8-3M-2-4l4-6','#91a56f','#435c43b8',2)
  else if(h< -60&&noise()>.19&&X>260)line(X,Z,'M-14 0q7 4 12-2 6 6 13 0M-6 6q4 3 9 0',null,'#31656880',1.9)
 }
 line(539,306,'M-7 5l3-40 9-1 9 41M-14-34l14-18 15 16zM-16 6L19 5M-1-6v11M4-22l1 6','#f5e2af')
 line(539,266,'M-31-25L30 26M26-28l-51 59M-29-25l6-4L-4-8M25 22l-5 5L5 8M25-27l4 5L9-6M-25 30l-6-8L-7 5','#c18250')
 line(1154,308,'M-15 2l11-46 14-1 8 46M-10-45l23-2-1-14-19 2zM-14-59L2-73l15 11zM-7-31l18-4 2 11-23 3zM-4-4l1-8 7-1 1 10M-28 5l49-3M-17-52l-30-4m68 2 34-12','#d97549')
 line(157,567,'M-37 0Q-43-39-16-31Q2-55 24-23l17 7 5 13-8 7-20-1-8-10-10 6 6 12q-21-1-30-12l-16 7 3-9-10-5z','#689397')
 line(157,567,'M14-14l3 1m-17-21q6-21 26-19M1-40q-2-18-21-18m20 18q-6-8-19-3M25-1Q34-7 39-6M-44 13h39m9 4 32-4')
 p.restore()
}
