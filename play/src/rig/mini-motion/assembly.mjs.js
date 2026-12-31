import {core} from './core.mjs.js';
// Stable identifiers -> release seconds, assigned kg, order of magnetic latch.
const loss=[
 ["port",0.103552,1100,13],
 [1,0.636196,310,18],
 [7,0.239212,290,14],
 [2,0.538021,260,17],
 ["starboard",0.108907,1100,12],
 [5,0.332032,240,16],
 [4,0.50482,225,20],
 [3,0.624415,310,19],
 ["mast",0.496966,650,22],
 [11,0.464122,310,10],
 [15,0.599782,250,21],
 [14,0.54766,440,15],
 [12,0.460909,430,7],
 [13,0.528382,360,11],
 [6,0.401647,175,5],
 [8,0.485185,201,6],
 [9,0.293833,253,2],
 [10,0.332032,290,3],
 ["district",0.118,867,1],
 ["drum0",0.139,763,8],
 ["drum1",0.118,870,9],
 ["drum2",0.139,687,4],
 ["ring",0.461623,245,12.33],
 ["keelL",0.118,1298,3.17],
 ["keelR",0.139,1392,3.46],
 ["galleries",0.139,795,2.81],
 ["stacks",0.139,810,5.19],
 ["room",0.23,712,2.17]
];
function roots(model,id){
 if(typeof id==='number')return model.children.filter(o=>o.name==='cabin.'+id);
 if(id.startsWith('drum'))return model.children.filter(o=>o.name==='drop.drum.'+id.slice(-1));
 if(id==='room'||id==='stacks')return model.children.filter(o=>o.name.startsWith(id==='room'?'10 ·':'05 ·'));
 if(id==='district'||id==='galleries')return model.children.filter(o=>o.name.startsWith(id==='district'?'drop.L.':'drop.R.'));
 if(['ring','keelL','keelR','prow'].includes(id))return model.children.filter(o=>o.name==='drop.'+id);
 if(id==='district'||id==='mast')return model.children.filter(o=>o.name.startsWith(id==='district'?'03 ·':'06 ·'));
 const port=id==='port',s=port?'-1':'1',names=['Shoulder bearing '+s,'Root driver '+s,'Trim drive '+s,'ribs.'+s,'tail.'+s];
 return model.children.filter(o=>names.includes(o.name)||o.name.startsWith('07 · '+(port?'Port':'Starboard')));
}

export function source(T,castle){
 const {group,rig:{model,legs}}=castle;
 group.updateMatrixWorld(true);
 const saved=[],order=[...model.children];
 model.traverse(o=>saved.push([o,o.position.clone(),o.quaternion.clone(),o.matrix.clone(),o.scale.clone()]));
 const shell=core(T,model,legs);
 shell.prepare();group.updateMatrixWorld(true);
 const parts=loss.map(([id,delay,kg,order])=>{
   const nodes=roots(model,id);if(!nodes.length)throw Error('source group missing: '+id);
   const box=new T.Box3();for(const node of nodes)box.expandByObject(node,true);
   const center=box.getCenter(new T.Vector3());
   return {id,delay,kg,order,nodes,box,center,p:center.clone(),ground:center.clone(),seam:nodes[0].seam??null};
 });
 function restore(){
   shell.restore();
   for(const o of order)if(o.parent!==model)model.add(o);
   model.children.splice(0,model.children.length,...order);
   for(const [o,p,q,m,scale] of saved){o.position.copy(p);o.quaternion.copy(q);o.scale.copy(scale);o.matrix.copy(m)}
   for(const leg of legs){leg.ankle.copy(leg.a);leg.knee.copy(leg.kneecap.position)}
   group.updateMatrixWorld(true);
 }
 function release(){
   // Depart from the dry datum, not the previous frame's actuator stroke.
   // The shoulder and steering pivots retain their actual stock dimensions
   // throughout flight; restored rams become live again after the handoff.
   for(const [o,p,q,m,scale] of saved)if(/^(Root driver |Trim drive |Knuckle stay |Shoulder bearing |Tip hinge |tail\.)/.test(o.name)){
     o.position.copy(p);o.quaternion.copy(q);o.scale.copy(scale);o.matrix.copy(m);
   }
   shell.prepare();for(const d of parts)for(const node of d.nodes)group.add(node);
 }
 return {parts,shell,restore,release};
}
