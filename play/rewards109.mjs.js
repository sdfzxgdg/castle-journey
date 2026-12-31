import {stampBook96} from './stamps96.mjs.js'
// Diff the actual journal, never replay historical unlocks on resume.
export function rewards109(node,entries){
 const pending=[],labels=node.children
 let earned,previous='',current=null,clock=0
 function books(){
  return stampBook96(entries()).groups.flatMap(q=>q.rows).filter(q=>q.done).map(q=>q.title)
 }
 function reset(){
  earned=new Set(books());pending.length=0;previous='';current=null;node.hidden=true
 }
 function observe(stamp){
  if(stamp===previous)return
  previous=stamp
  for(const title of books())if(!earned.has(title)){
   earned.add(title)
   pending.push(['旅途成就解鎖',title,3300])
  }
 }
 function photo(names){
  if(names.length)pending.unshift(['生物圖鑑新發現',names.join('、'),4000])
 }
 function tick(now,visible,teach){
  const step=node.hidden?0:Math.max(0,Math.min(now-clock,300))
  clock=now
  if(!visible){node.hidden=true;return}
  if(current&&(current[2]-=step)<=0)current=null
  if(!current){
   current=pending.shift()||teach()
   if(!current){node.hidden=true;return}
   labels[0].textContent=current[0];labels[1].textContent=current[1]
  }
  node.hidden=false
 }
 return {reset,observe,photo,tick}
}
