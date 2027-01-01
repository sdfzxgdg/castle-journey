if(window.top!==window.self){
 document.body.replaceChildren('請直接開啟遊戲網頁。')
}else if(!window.DecompressionStream||!window.WebGL2RenderingContext){
 failed('請使用支援 WebGL 2 與資料解壓縮的新版 Safari 或 Chrome。')
}else{
 import('./main.mjs.js?v=137s5').catch(()=>failed('遊戲載入中斷，請重新載入。'))
}
