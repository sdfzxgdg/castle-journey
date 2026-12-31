// Use the same stop index as routes and existing saves. The last entry is the hidden passage.
// Original title, local labels and copyright lines from https://www.ghibli.jp/works/
const works={
 howl:['霍爾的移動城堡','ハウルの動く城',"Howl’s Moving Castle",'2004 Diana Wynne Jones/Hayao Miyazaki/Studio Ghibli, NDDMT'],
 kazetachinu:['風起','風立ちぬ','The Wind Rises','2013 Hayao Miyazaki/Studio Ghibli, NDHDMTK'],
 laputa:['天空之城','天空の城ラピュタ','Castle in the Sky','1986 Hayao Miyazaki/Studio Ghibli'],
 totoro:['龍貓','となりのトトロ','My Neighbor Totoro','1988 Hayao Miyazaki/Studio Ghibli'],
 majo:['魔女宅急便','魔女の宅急便',"Kiki’s Delivery Service",'1989 Eiko Kadono/Hayao Miyazaki/Studio Ghibli, N'],
 porco:['紅豬','紅の豚','Porco Rosso','1992 Hayao Miyazaki/Studio Ghibli, NN'],
 ponyo:['崖上的波妞','崖の上のポニョ','Ponyo','2008 Hayao Miyazaki/Studio Ghibli, NDHDMT'],
 mononoke:['魔法公主','もののけ姫','Princess Mononoke','1997 Hayao Miyazaki/Studio Ghibli, ND'],
 nausicaa:['風之谷','風の谷のナウシカ','Nausicaä of the Valley of the Wind','1984 Hayao Miyazaki/Studio Ghibli, H'],
 kokurikozaka:['來自紅花坂','コクリコ坂から','From Up on Poppy Hill','2011 Chizuru Takahashi, Tetsuro Sayama/Keiko Niwa/Studio Ghibli, NDHDMT'],
 marnie:['回憶中的瑪妮','思い出のマーニー','When Marnie Was There','2014 Joan G. Robinson/Keiko Niwa/Studio Ghibli, NDHDMTK'],
 kimitachi:['蒼鷺與少年','君たちはどう生きるか','The Boy and the Heron','2023 Hayao Miyazaki/Studio Ghibli'],
 omoide:['兒時的點點滴滴','おもひでぽろぽろ','Only Yesterday','1991 Hotaru Okamoto, Yuko Tone/Isao Takahata/Studio Ghibli, NH'],
 chihiro:['神隱少女','千と千尋の神隠し','Spirited Away','2001 Hayao Miyazaki/Studio Ghibli, NDDTM']
}
const stop=['howl','kazetachinu','laputa','totoro','majo','porco','ponyo','mononoke','nausicaa','laputa',null,'kokurikozaka',null,null,'marnie','kimitachi','omoide',null,'mononoke','porco',null,'ponyo','mononoke','nausicaa','chihiro']
export const titleOf=(i,lang=0)=>works[stop[i]]?.[lang]||''
export function reference(i,lang=0){
 const t=titleOf(i,lang)
 if(!t)return ''
 return ['原作參考：《'+t+'》','原作参考『'+t+'』','Inspired by '+t][lang]
}
// Old photos, unmodified wildlife identifiers and generated captions all pass through here.
const aliases={
 '霍爾草原':'湖畔草原','風起跑道':'迎風跑道','龍貓里山':'樟樹里山','柯里柯港':'鐘坡港',
 '紅豬海岬':'白崖海岬','波妞的家':'丘頂黃屋','風之谷':'風車谷','天空之城':'雲根浮城',
 '腐海':'孢霧林','龍貓':'大樟貓','貓巴士':'長足夜車','雅克鹿':'赤鞍鹿','莫納':'霜鬃狼',
 '乙事主':'銀鬃豬王','山獸神':'湖冠鹿','木靈':'響枝精','王蟲':'潮甲獸','幼王蟲':'幼潮甲獸',
 '波妞':'緋鰭魚','妹妹魚':'緋鰭幼魚','無臉男':'墨影客','卡西法':'爐心火','小煤球':'煤絨球',
 '狐松鼠':'金耳松鼠','鳥馬':'疾羽駒','機械守衛':'園丁鐵衛'
}
const pattern=new RegExp(Object.keys(aliases).sort((a,b)=>b.length-a.length).join('|'),'g')
export const displayName=s=>typeof s==='string'?s.replace(pattern,k=>aliases[k]).replace(/^湯屋/,'燈影湯屋'):s
export function showSources(host,lang){
 host.replaceChildren()
 for(const [key,work] of Object.entries(works)){
  const item=document.createElement('li'),name=document.createElement('b'),owner=document.createElement('span'),url=document.createElement('code')
  name.textContent=work[lang]+(lang===1?'':'　'+work[1])
  owner.textContent='© '+work[3]
  // Selectable text: WebView does not allow arbitrary external navigation.
  url.textContent='https://www.ghibli.jp/works/'+key+'/'
  item.append(name,owner,url);host.append(item)
 }
}
