// Pure decisions only. The caller reads the real demonstration again when
// the button is pressed: the aircraft keeps moving while a menu is open.
export function bayDeparture97(demo){
 if(!demo)return {mode:'pier',name:'駕駛水上飛機',note:'碼頭起飛',handoff:null}
 if(!demo.completed&&['water','launch','air'].includes(demo.phase))
  return {mode:'transfer',name:'接手水上飛機',note:'接續試飛',handoff:demo}
 // A landing is locked to the channel. End the exhibition and start the
 // next flight through the normal moored start, never steer a final approach.
 return {mode:'restart',name:'碼頭重新試飛',note:'結束觀賞',handoff:null}
}

export function boardingWait97(id,age,wingRemaining){
 // Match the runway demonstration in encounters.mjs. wingRemaining comes
 // from wingWait(), including the final turntable movement.
 const remaining=id===8?wingRemaining:id===1?13-age:0
 if(!(remaining>0))return ''
 const phase=id===1?'木翼機試飛中':remaining>4.7?'滑翔翼繞谷中':'等轉台停穩'
 return phase+'・約 '+Math.max(1,Math.round(remaining))+' 秒後可駕駛'
}

// Reorder only the three aircraft flags. Retain the native E action ids,
// including people, animals and door links. Never give a stamp for flying.
export function boardingRows97(rows,site,age,wingRemaining,onWaiting,onEnd){
 const flag=rows.find(q=>q.id==='flag')
 if(!flag||![1,5,8].includes(site.id))return rows
 const wait=boardingWait97(site.id,age,wingRemaining)
 const sea=site.id===5
 const flight=rows.find(q=>sea?q.id==='seaplane':q.id==='ride'&&q.aircraft)
 const observing=sea&&flight?.mode==='transfer'
 const landing=sea&&flight?.mode==='restart'
 const watch=site.id===8?'觀賞滑翔翼繞谷':site.id===1?'觀賞木翼機試飛':'觀賞水上機試飛'
 const duration=site.id===8?'約 34 秒':site.id===1?'約 13 秒':'可中途接手'
 // While the aircraft is away, pressing E again must not reset its clock.
 const active=wait||observing||landing
 const show=active
  ?{...flag,name:wait||(landing?'留在岸上看回航':'留在岸上看試飛'),run:wait?onWaiting:flag.run}
  :{...flag,name:(site.done?'再玩一次・':'紅旗・')+watch,note:duration}
 // Leave all earlier choices in place. Ending a demonstration neither
 // starts a flight nor stamps a flag, and a pilot can board immediately.
 const extra=active&&onEnd?[{id:'endShow',name:'結束觀賞',note:'讓飛機回到停機處',run:onEnd}]:[]
 if(!flight||wait)return rows.map(q=>q===flag?show:q).concat(extra)
 const pilot=sea?flight:{...flight,note:'直接駕駛'}
 return [pilot,show,...rows.filter(q=>q!==flag&&q!==flight),...extra]
}
