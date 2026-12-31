// Pages hosts immutable compressed model streams as generic binary files.
export async function asset137(url){
 if(!url.endsWith('.bin')&&!url.endsWith('.glb'))return fetch(url)
 const r=await fetch(url+'.pack')
 if(!r.ok)return r
 return new Response(r.body.pipeThrough(new DecompressionStream('gzip')))
}
