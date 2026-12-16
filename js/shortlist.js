(() => {
 const key = 'trip-places-v1:' + (document.querySelector('#page-stay') ? 'kyushu' : 'minnan')
 let list = [], persistent = true
 try {
  const saved = JSON.parse(localStorage.getItem(key) || '[]')
  if(Array.isArray(saved)) list = saved.filter(p=>typeof p?.name==='string' && /^https:\/\//.test(p.url))
 } catch { persistent=false }
 const toggle = document.createElement('button'), dialog = document.createElement('dialog')
 toggle.className='list-toggle'
 dialog.className='trip-list'
 dialog.setAttribute('aria-labelledby','list-title')
 dialog.innerHTML='<header><h2 id="list-title">我的清單</h2><button type="button" class="dismiss">關閉</button></header><p role="status"></p><ul></ul><button type="button" class="copy">複製清單</button>'
 document.body.append(toggle,dialog)
 const status=dialog.querySelector('p'), copy=dialog.querySelector('.copy')
 function sync(){
  toggle.textContent='我的清單 · '+list.length
  document.querySelectorAll('.save-place').forEach(b=>{
   const saved=list.some(p=>p.name===b.dataset.name)
   b.setAttribute('aria-pressed',String(saved))
   b.textContent=saved?'✓ 已加入':'＋ 加入清單'
  })
 }
 function save(){
  try{localStorage.setItem(key,JSON.stringify(list))}catch{persistent=false}
  sync()
 }
 function show(){
  status.textContent=!list.length?'從地點卡片按「加入清單」，就能在這裡找到它。':persistent?'這份清單保存在目前的瀏覽器。':'瀏覽器不允許儲存，請先複製清單。'
  copy.hidden=!list.length
  dialog.querySelector('ul').replaceChildren(...list.map((p,i)=>{
   const row=document.createElement('li'),a=document.createElement('a'),del=document.createElement('button')
   a.href=p.url;a.target='_blank';a.rel='noopener';a.textContent=p.name+' ↗'
   del.textContent='移除';del.setAttribute('aria-label','移除'+p.name)
   del.onclick=()=>{list.splice(i,1);save();show();dialog.querySelector('.dismiss').focus()}
   row.append(a,del);return row
  }))
 }
 toggle.onclick=()=>{show();dialog.showModal()}
 dialog.querySelector('.dismiss').onclick=()=>dialog.close()
 copy.onclick=async()=>{
  const text=list.map(p=>p.name+'\n'+p.url).join('\n\n')
  try{await navigator.clipboard.writeText(text);status.textContent='已複製名稱與連結。'}
  catch{const t=document.createElement('textarea');t.value=text;status.textContent='請手動複製';status.append(t);t.select()}
 }
 function attach(){
  for(const card of document.querySelectorAll('article.card')){
   if(card.querySelector('.save-place'))continue
   const name=card.querySelector('h3')?.textContent.trim()
   const url=(card.querySelector('a[href*="google.com/maps/search"]')||card.querySelector('a[href^="https://"]'))?.href
   if(!name||!url)continue
   const b=document.createElement('button')
   b.type='button';b.className='save-place';b.dataset.name=name;b.setAttribute('aria-label','收藏 '+name)
   b.onclick=()=>{
    const i=list.findIndex(p=>p.name===name)
    if(i<0)list.push({name,url});else list.splice(i,1)
    save()
   }
   card.append(b)
  }
  sync()
 }
 attach()
 const root=document.querySelector('main')||document.querySelector('#main')
 if(root)new MutationObserver(records=>{
  if(records.some(r=>[...r.addedNodes].some(n=>n.nodeType===1&&(n.matches('article.card')||n.querySelector('article.card')))))attach()
 }).observe(root,{childList:true,subtree:true})
})()
