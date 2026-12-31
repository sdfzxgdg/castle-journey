// Keep compressed streams out of memory until a decoder is available.
// The slot belongs to the entire read, not just the response headers.
const pending = []
const limit = matchMedia('(pointer: coarse)').matches ? 3 : 6
let active = 0
async function readPack(url) {
 const controller = new AbortController()
 let timer
 const refresh = () => {
  clearTimeout(timer)
  timer = setTimeout(() => controller.abort(), 30000)
 }
 try {
  refresh()
  const r = await fetch(url, {signal:controller.signal})
  if (!r.ok || !r.body) throw Error('pack')
  const decoder = new DecompressionStream('gzip')
  const stream = r.body.pipeThrough(decoder)
  const progress = new TransformStream({
   transform(chunk, output) {
    refresh()
    output.enqueue(chunk)
   }
  })
  const bytes = await new Response(stream.pipeThrough(progress)).arrayBuffer()
  if (!bytes.byteLength) throw Error('empty')
  return bytes
 } finally { clearTimeout(timer) }
}
export async function asset137(url) {
 if (!url.endsWith('.bin') && !url.endsWith('.glb')) return fetch(url)
 if (active >= limit) await new Promise(resolve => pending.push(resolve))
 else active++
 try {
  let bytes
  try { bytes = await readPack(url+'.pack') }
  catch {
   dispatchEvent(new Event('packretry137'))
   await new Promise(resolve=>setTimeout(resolve,650))
   bytes = await readPack(url+'.pack')
  }
  dispatchEvent(new Event('packdone137'))
  // All packed consumers read once. Avoid another copy in Response().
  return {ok:true, arrayBuffer:async()=>bytes}
 } finally {
  if (pending.length) pending.shift()()
  else active--
 }
}
