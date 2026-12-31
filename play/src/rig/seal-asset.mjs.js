export function mountSealAsset(T,R){
 if(R.seal)return R.seal;
 const body=R.model;
 const seal=new T.Group();seal.name='Curved mouth compression joint';body.add(seal);R.seal=seal;
 const trim=new T.MeshStandardMaterial({color:0x785541,metalness:.33,roughness:.8});
 const dark=new T.MeshStandardMaterial({color:0x332d29,metalness:.17,roughness:.91});
 const bronze=new T.MeshStandardMaterial({color:0xa87949,metalness:.31,roughness:.59});
 function belt(name,y0,y1,depth,t,mat){
   const P=[],I=[],geo=new T.BufferGeometry();
   for(let i=0;i<=24;i++){
     const x=(i/12-1)*.516;
     for(const [y,d] of [[y0,0],[y1,0],[y1,t],[y0,t]]){
       P.push(x,y-.11*x*x,depth+d-.051*x*x);
     }
     if(i){const a=(i-1)*4;for(let j=0;j<4;j++){let k=a+j,l=a+(j+1)%4;I.push(k,l,l+4,k,l+4,k+4)}}
   }
   I.push(0,2,1,0,3,2,96,97,98,96,98,99);
   geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setIndex(I);geo.computeVertexNormals();
   const o=new T.Mesh(geo,mat);o.material.side=T.DoubleSide;o.name=name;seal.add(o);return o;
 }
 belt('Throat seal body',-.632,-.038,3.552,.031,trim);
 belt('Dark compressible edge',-.041,0,3.548,.04,dark);
 belt('Backing rail',-.165,-.128,3.582,.01,bronze);
 belt('Lower compression strip',-.288,-.232,3.582,.008,dark);
 belt('Inset upper joint',-.209,-.174,3.582,.01,trim);

 seal.position.set(0,2.457,0);
 return seal;
}
