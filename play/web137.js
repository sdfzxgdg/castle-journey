if(window.top!==window.self){
 document.body.replaceChildren('請直接開啟遊戲網頁。')
}else if(!window.DecompressionStream||!window.WebGL2RenderingContext){
 failed('請使用支援 WebGL 2 與資料解壓縮的新版 Safari 或 Chrome。')
}else{
 import('./main.mjs.js').catch(()=>failed('請確認網路連線，再重新整理。'))
}
