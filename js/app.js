/* ---------- tabs ---------- */
var tabs=document.querySelectorAll('.tab');
var gtabs=document.querySelectorAll('.gtab');
function syncGroup(group){
  gtabs.forEach(function(g){g.setAttribute('aria-selected',g.dataset.group===group?'true':'false');});
  tabs.forEach(function(t){t.classList.toggle('hidden-group',t.dataset.group!==group);});
}
tabs.forEach(function(t){t.addEventListener('click',function(){
  tabs.forEach(function(x){x.setAttribute('aria-selected','false')});
  t.setAttribute('aria-selected','true');
  syncGroup(t.dataset.group);
  /* 手機橫滑導覽：把目前選中的分頁捲進畫面中央，不要被藏在畫面外 */
  try{t.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'});}catch(e){t.scrollIntoView(false);}
  gtabs.forEach(function(g){if(g.dataset.group===t.dataset.group){try{g.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'});}catch(e){}}});
  document.querySelectorAll('.page').forEach(function(p){p.classList.remove('active')});
  document.getElementById('page-'+t.dataset.page).classList.add('active');
  window.scrollTo({top:0});
  if(t.dataset.page==='map'){initMap();}
  const next=t.dataset.page;
  if((location.hash.slice(1)||'home')!==next)history.pushState(null,'','#'+next);
  document.title=t.textContent.trim()+'｜福岡旅行規劃工具';
});});
gtabs.forEach(function(g){g.addEventListener('click',function(){
  var active=document.querySelector('.tab[aria-selected="true"]');
  if(active&&active.dataset.group===g.dataset.group){syncGroup(g.dataset.group);return;}
  var first=document.querySelector('.tab[data-group="'+g.dataset.group+'"]');
  if(first)first.click();
});});
syncGroup('home');
function goPage(name){document.querySelector('.tab[data-page="'+name+'"]').click();}

/* ---------- slim tab bar: hide on scroll down, show on scroll up ---------- */
(function(){
  var bar=document.getElementById('tabbar');
  if(!bar)return;
  var lastY=window.scrollY||0, ticking=false;
  function update(){
    ticking=false;
    var y=window.scrollY||0;
    if(y<=90||y<lastY-6){bar.classList.remove('nav-hidden');}
    else if(y>lastY+6&&y>220){bar.classList.add('nav-hidden');}
    lastY=y;
  }
  window.addEventListener('scroll',function(){
    if(!ticking){ticking=true;window.requestAnimationFrame(update);}
  },{passive:true});
  bar.addEventListener('focusin',function(){bar.classList.remove('nav-hidden');});
})();

/* ---------- 表格手機版增強：包上 .table-scroll、欄位名寫入 data-label、加上提示 ----------
   手機 CSS 會把每列變成一張堆疊卡片（欄位名在上、內容在下），不再擠成一團或橫向溢出。 */
(function(){
  document.querySelectorAll('table').forEach(function(tbl){
    var parent=tbl.parentElement;var wrap;
    if(parent&&parent.classList.contains('table-scroll')){wrap=parent;}
    else if(parent&&/overflow-x:\s*auto/.test(parent.getAttribute('style')||'')){parent.classList.add('table-scroll');wrap=parent;}
    else{
      wrap=document.createElement('div');wrap.className='table-scroll';
      parent.insertBefore(wrap,tbl);wrap.appendChild(tbl);
    }
    var rows=tbl.querySelectorAll('tr');if(!rows.length)return;
    var headers=[];
    rows[0].querySelectorAll('th,td').forEach(function(c){headers.push(c.textContent.trim());});
    if(rows[0].querySelector('th'))rows[0].classList.add('head-row');
    for(var r=1;r<rows.length;r++){
      var ci=0;
      rows[r].querySelectorAll('td,th').forEach(function(td){
        var span=parseInt(td.getAttribute('colspan')||'1',10);
        if(span===1&&headers[ci])td.setAttribute('data-label',headers[ci]);
        ci+=span;
      });
    }
  });
})();

/* ---------- 回到頂部大按鈕 ---------- */
(function(){
  var btn=document.getElementById('backTop');if(!btn)return;
  var ticking=false;
  function update(){ticking=false;btn.classList.toggle('show',(window.scrollY||0)>600);}
  window.addEventListener('scroll',function(){if(!ticking){ticking=true;window.requestAnimationFrame(update);}},{passive:true});
  update();
  btn.addEventListener('click',function(){
    var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({top:0,behavior:reduce?'auto':'smooth'});
  });
})();

/* ---------- data ---------- */
var HAKATA={lat:33.59035,lng:130.42068};
function gSearch(q){return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q);}
function gDir(dest){return 'https://www.google.com/maps/dir/?api=1&origin='+encodeURIComponent('博多駅 福岡')+'&destination='+encodeURIComponent(dest)+'&travelmode=transit';}

var JPLABEL={greeting:'打招呼・禮貌',restaurant:'點餐・餐廳',allergy:'過敏・飲食禁忌',transport:'交通詢問',direction:'問路・找地點',shopping:'購物・穿搭搭配',hotel:'住宿・飯店',payment:'付款・退稅',photo:'拍照・合照',emergency:'緊急・求助'};
function jpCard(p,idx){
  return '<article class="card jp-card" data-jcat="'+p.cat+'"><div class="jp-zh"><span>'+p.zh+'</span><span class="scene">'+JPLABEL[p.cat]+'</span></div>'
   +'<div class="jp-ja">'+p.ja+'</div>'
   +'<div class="jp-kana">'+p.kana+'</div>'
   +'<div class="jp-romaji">'+p.romaji+'</div>'
   +(p.note?'<div class="jp-note">'+p.note+'</div>':'')
   +'<div class="jp-actions"><button type="button" class="speak-btn" data-speak-idx="'+idx+'" aria-pressed="false" aria-label="朗讀這句日文">朗讀</button>'
   +'<button type="button" class="copy-btn" data-copy-idx="'+idx+'" data-copy-kind="ja">複製日文</button>'
   +'<button type="button" class="copy-btn" data-copy-idx="'+idx+'" data-copy-kind="romaji">複製羅馬拼音</button></div>'
   +'</article>';
}
/* 日文卡一鍵複製：優先用 Clipboard API，被沙盒擋住時改用暫時 textarea */
function copyTextFallback(text,done){
  try{
    var ta=document.createElement('textarea');
    ta.value=text;ta.setAttribute('readonly','');ta.style.position='fixed';ta.style.opacity='0';
    document.body.appendChild(ta);ta.select();
    document.execCommand('copy');document.body.removeChild(ta);done();
  }catch(e){}
}
/* 日文朗讀：Web Speech API，ja-JP、語速 0.9、優先日文語音；點別句先停、點同句可停止 */
var jpSpeakingIdx=-1;
function jpVoices(){try{return window.speechSynthesis?window.speechSynthesis.getVoices()||[]:[];}catch(e){return[];}}
function jpJapaneseVoice(){
  var vs=jpVoices();
  for(var i=0;i<vs.length;i++){var l=(vs[i].lang||'').replace('_','-').toLowerCase();if(l==='ja-jp'||l.indexOf('ja')===0)return vs[i];}
  for(var j=0;j<vs.length;j++){if(/japan|japanese|ja-jp/i.test(vs[j].name||''))return vs[j];}
  return null;
}
function jpRefreshVoiceHint(){
  var hint=document.getElementById('jpVoiceHint');var noHint=document.getElementById('jpNoSpeechHint');
  if(!('speechSynthesis' in window)||typeof SpeechSynthesisUtterance==='undefined'){
    if(noHint)noHint.classList.remove('hidden');if(hint)hint.classList.add('hidden');return;
  }
  var vs=jpVoices();
  if(!vs.length)return;
  if(hint)hint.classList.toggle('hidden',!!jpJapaneseVoice());
}
function jpClearSpeaking(){
  jpSpeakingIdx=-1;
  document.querySelectorAll('#jpCards .speak-btn.speaking').forEach(function(b){b.classList.remove('speaking');b.setAttribute('aria-pressed','false');b.textContent='朗讀';});
  document.querySelectorAll('#jpCards .jp-card.is-speaking').forEach(function(c){c.classList.remove('is-speaking');});
}
function jpStopSpeaking(){
  try{if(window.speechSynthesis)window.speechSynthesis.cancel();}catch(e){}
  jpClearSpeaking();
}
function jpSpeak(idx,btn){
  if(!('speechSynthesis' in window)||typeof SpeechSynthesisUtterance==='undefined'){
    var noHint=document.getElementById('jpNoSpeechHint');if(noHint){noHint.classList.remove('hidden');noHint.scrollIntoView({block:'center',behavior:'smooth'});}
    return;
  }
  if(jpSpeakingIdx===idx){jpStopSpeaking();return;}
  jpStopSpeaking();
  var p=PHRASES[idx];if(!p)return;
  jpRefreshVoiceHint();
  var utter=new SpeechSynthesisUtterance(p.ja);
  utter.lang='ja-JP';utter.rate=0.9;utter.pitch=1;
  var v=jpJapaneseVoice();if(v)utter.voice=v;
  jpSpeakingIdx=idx;
  btn.classList.add('speaking');btn.setAttribute('aria-pressed','true');btn.textContent='朗讀中';
  var card=btn.closest?btn.closest('.jp-card'):null;if(card)card.classList.add('is-speaking');
  utter.onend=function(){if(jpSpeakingIdx===idx)jpClearSpeaking();};
  utter.onerror=function(){if(jpSpeakingIdx===idx)jpClearSpeaking();};
  try{window.speechSynthesis.speak(utter);}catch(e){jpClearSpeaking();}
}
if('speechSynthesis' in window){
  jpRefreshVoiceHint();
  try{window.speechSynthesis.onvoiceschanged=function(){jpRefreshVoiceHint();};}catch(e){}
  setTimeout(jpRefreshVoiceHint,600);setTimeout(jpRefreshVoiceHint,1800);
}else{
  var _noHint=document.getElementById('jpNoSpeechHint');if(_noHint)_noHint.classList.remove('hidden');
}
window.addEventListener('pagehide',function(){try{if(window.speechSynthesis)window.speechSynthesis.cancel();}catch(e){}});
document.getElementById('jpCards').addEventListener('click',function(e){
  var speakBtn=e.target.closest?e.target.closest('.speak-btn'):null;
  if(speakBtn){jpSpeak(parseInt(speakBtn.dataset.speakIdx,10),speakBtn);return;}
  var btn=e.target.closest?e.target.closest('.copy-btn'):null;
  if(!btn)return;
  var p=PHRASES[parseInt(btn.dataset.copyIdx,10)];if(!p)return;
  var text=btn.dataset.copyKind==='ja'?p.ja:p.romaji;
  var original=btn.textContent;
  function done(){btn.textContent='已複製';btn.classList.add('copied');setTimeout(function(){btn.textContent=original;btn.classList.remove('copied');},1600);}
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text).then(done,function(){copyTextFallback(text,done);});}
  else{copyTextFallback(text,done);}
});
document.getElementById('jpCards').innerHTML=PHRASES.map(jpCard).join('');
function applyJpFilter(f){
  if(typeof jpStopSpeaking==='function')jpStopSpeaking();
  var shown=0;
  document.querySelectorAll('#jpCards .card').forEach(function(card){
    var ok=(f==='all'||card.dataset.jcat===f);
    card.classList.toggle('hidden',!ok); if(ok)shown++;
  });
  document.getElementById('jpCount').textContent=(f==='all'?'全部共 ':'此情境共 ')+shown+' 句';
  document.getElementById('jpEmpty').classList.toggle('hidden',shown>0);
}
document.querySelectorAll('.jp-chip').forEach(function(ch){
  ch.addEventListener('click',function(){
    document.querySelectorAll('.jp-chip').forEach(function(x){x.setAttribute('aria-pressed','false')});
    ch.setAttribute('aria-pressed','true');
    applyJpFilter(ch.dataset.j);
  });
});
applyJpFilter('all');

/* ---------- render helpers ---------- */
var CATLABEL={shopping:'購物',anime:'ANIME・聖地',nature:'自然',history:'歷史',shrine:'神社',view:'夜景展望',food:'美食',exp:'體驗',rainy:'雨天 OK'};
/* ---------- 公休日／休店日（2026-12-11 查證官方來源；查不到者明寫未查證，不編造） ---------- */
var CLOSED={"Canal City 博多": "年中無休（個別店鋪可能有店休日）", "博多站 AMU PLAZA・博多阪急": "公休日未查證", "LaLaport 福岡・1:1 ν鋼彈": "不定休", "天神地下街・PARCO・大丸": "公休日未查證：天神地下街每年 2 月有 1 天休業日、2027 年日期未公布，可能撞到行程任一天；福岡 PARCO 營業至 2/28、2 月休館日未查證；大丸全館休館日未查證，出發前請查官方公告", "櫛田神社": "無休（參拜 4:00–22:00、授與所 9:00–17:00）", "東長寺・博多舊市街散步": "無休（9:00–17:00）", "大濠公園": "公園本身無休；園內日本庭園週一休園", "福岡塔・百道濱海濱": "休館日僅每年 6 月最終週的週一", "中洲屋台街": "無統一公休日", "太宰府天滿宮": "本宮無休；寶物殿週一休館", "柳川遊船・鰻魚蒸籠飯": "2027-02-17 16:00 至 02-26 10:00 城堀水落", "糸島・櫻井二見浦": "無休（海岸景點，周邊店鋪各異）", "糸島牡蠣小屋（岐志・船越漁港）": "無統一公休日，須逐店確認", "宗像大社": "無休（神寶館年中無休）", "門司港懷舊區": "各設施不同", "小倉城・小倉市區": "2 月開館", "武雄溫泉・武雄神社大楠": "元湯無休；武雄溫泉新館週二休館", "有田陶瓷小鎮": "アリタセラ年中無休", "豪斯登堡": "出發前請確認最新公告", "長崎哥拉巴園・大浦天主堂": "哥拉巴園年中無休", "長崎和平公園・原爆資料館": "展示更新 B／C／D 區部分休止，其餘可參觀", "稻佐山夜景": "纜車年中無休（惡劣天氣可能停運）", "熊本城": "出發前請確認最新公告", "阿蘇・草千里": "草千里無固定公休日；火山口規制出發前請查官方公告", "上色見熊野座神社": "公休日未查證，出發前請查官方公告", "由布院・金鱗湖與湯之坪街道": "街道無統一公休日，各店不同，須逐店確認", "別府地獄巡禮": "年中無休（7 獄共通）", "高千穗峽": "遊船年中無休（增水時停運）", "高千穗神社・天岩戶神社": "高千穗神社無休；天岩戶神社公休日未查證，出發前請查官方公告", "青島神社": "無休", "櫻島・鹿兒島市區": "櫻島渡輪年中無休（島上各景點各異）", "南藏院・世界最大青銅臥佛": "公休日未查證，出發前請查官方公告", "宮地嶽神社・光之道": "無休", "筥崎宮": "無休（神苑花庭園 2 月亦無休園日）", "住吉神社": "公休日未查證，出發前請查官方公告", "志賀島・志賀海神社": "公休日未查證，出發前請查官方公告", "海の中道海濱公園": "1 月第 4 週二至 3 月第 3 週二每週二休園", "能古島 Island Park": "年中無休", "糸島・櫻井神社與白絲瀑布": "櫻井神社無休；白絲瀑布 12–3 月週三休園", "九大之森（篠栗）": "公休日未查證，出發前請查官方公告", "石穴稻荷神社（太宰府）": "公休日未查證，出發前請查官方公告", "如意輪寺・青蛙寺": "無休", "友泉亭公園": "週一休園", "雁之巢砂丘": "休園日僅年末年始", "浮羽稻荷神社": "境內無休（御朱印・授與所非常駐）", "戀木神社（筑後）": "無休", "秋月城下町": "城下町散策無休；秋月博物館週一休館", "八女・星野村茶園": "星野製茶園元旦外年中無休；茶之文化館週二休館但祝日開館", "清流公園南端エリア・Canal Base（2027/1/9 開幕）": "年中無休（個別店鋪可能臨時休業）", "西日本シティビル（新博多散步點）": "銀行窗口週六日以外的祝日休業", "博多寺町・博多千年門": "無統一公休日，各寺不同、多數非一般拝觀，出發前請查官方公告", "福岡市動植物園": "週一休園",  "博多一双 博多駅東本店": "不定休（年末年始營業以官方 SNS 為準）", "博多元気一杯!!": "不定休（湯頭賣完就收）", "元祖赤のれん 節ちゃんラーメン 天神本店": "週二休", "八ちゃんラーメン": "週日・祝日休", "麺道はなもこし": "週三・週四・週日休", "博多もつ鍋 やま中 本店": "週二休", "博多もつ鍋 前田屋 博多店": "無休", "水炊き 博多華味鳥": "中洲本店・祇園店店休日僅年末年始；西中洲店週日休", "博多祇園 鐵なべ餃子": "週日休", "中洲屋台（小金ちゃん 等）": "小金ちゃん週四・週日休。其他屋台各攤不同", "柳川 若松屋／本吉屋 鰻魚蒸籠飯": "若松屋週三・每月第 1・第 3 個週二休。本吉屋週一休", "糸島牡蠣小屋（岐志漁港）": "無統一公休日，須逐店確認", "熊本 馬肉料理・熊本拉麵": "公休日未查證，出發前請查官方公告（依實際選店確認）", "長崎 強棒麵・皿うどん・土耳其飯": "公休日未查證，出發前請查官方公告（依實際選店確認）", "にく屋 肉いち NIKUICHI（博多／藥院）": "出發前請確認最新公告", "炭火焼肉バル AGITO HIRAO": "週日休", "博多 鮨 よくばり 魚ト肴 いとおかし": "無固定公休日；週三早上休", "稚加榮 本店（料亭）": "店休日以官網公布為準", "博多シーフード うお田": "無休", "河太郎 博多店（活烏賊）": "不定休", "元祖博多めんたい重": "年中無休", "大地のうどん 博多站地下": "無休（年末年始のみ）", "麺屋兼虎 博多DEITOS店": "無休", "天麩羅處 ひらお": "定休日僅年末年始", "とりかわ大臣／かわ屋（雞皮串）": "とりかわ大臣無休；かわ屋多數分店無休", "博多ほたる 西中洲本店": "不定休，出發前請查官方公告", "博多炉端 魚男 フィッシュマン": "無休（每天營業）", "博多居酒屋 どげん海": "無休（僅元旦休）", "やさい巻き串 ねじけもん": "春吉店無休；大名店週一休", "Heart Strings ハート・ストリングス": "週日休", "ニッカバー 七島": "週一休", "Bar Oscar": "週日休", "CITADEL": "2026 年 11 月起無定休日，每天營業", "屋台BAR えびちゃん": "不定休，出發前請查官方 IG／Facebook 公告", "鈴懸 本店（茶舖）": "出發前請確認最新公告", "茶舗ふりゅう": "週二・週三休", "nana’s green tea 福岡PARCO店": "不定休（依福岡 PARCO 休館日），出發前請查官方公告", "抹茶カフェ HACHI 姪浜": "不定休，出發前請查官方公告", "FUK COFFEE（祇園店）": "不定休，出發前請查官方 IG 公告", "フランス菓子 16区": "週一休。喫茶僅週六日營業", "チョコレートショップ 本店": "週二休", "Prince of the Fruit": "每月公休日在官方 IG 公布", "ジャック Jacques 大濠店": "2027 年 1 月中旬至 3 月末改裝一時休業。改去大名店", "白金茶房": "無休", "幸せのパンケーキ 福岡天神店": "不定休，出發前請查官方公告", "NOOICE": "無休", "Pain Stock（箱崎本店／天神店）": "週一・每月第 1・第 3 個週二休", "THE FULL FULL HAKATA": "週二休", "DACOMECCA 博多店": "不定休，出發前請查官方 IG 公告", "I’m donut? 福岡店": "不定休，出發前請查官方 IG 公告", "天神茶屋 たばねのし": "年中無休", "クレープとエスプレッソと（今泉）": "不定休，出發前請查官方 IG 公告", "伊都きんぐ 天神店（甘王草莓）": "每月第 2 個週二休", "氷菓子屋 KOMARU": "只剩黑崎本店（藥院店・小倉店已閉店），公休日不定休，出發前請查官方公告", "おいしい氷屋 天神南店": "週三休", "REC COFFEE 博多マルイ店": "不定休（依博多マルイ休館日），出發前請查官方公告", "REC COFFEE 薬院駅前店（深夜咖啡）": "無休（年末年始例外）", "豆香洞コーヒー（世界烘焙冠軍）": "週三休。週四僅賣咖啡豆", "FILTER SUPPLY（手沖專門）": "週四休", "Stereo Coffee": "公休日未查證，出發前請查官方公告", "NO COFFEE 平尾本店": "不定休（營業日以官方 IG 公告為準）", "manu coffee マヌコーヒー": "無休（大名店・春吉店・クジラ店皆定休なし）", "Tully's Coffee 福岡": "無固定公休日（依各分店／所在設施公告）", "Starbucks 星巴克 福岡": "無固定公休日（依各分店／所在設施公告）", "藍瓶咖啡 Blue Bottle 福岡天神カフェ": "無固定公休日，每天 8:00–20:00 營業", "藍瓶咖啡 Blue Bottle 博多カフェ": "無固定公休日，每天 8:00–20:00 營業", "FUGLEN FUKUOKA フグレン 福岡": "無固定公休日", "FUGLEN KEYAKI DŌRI フグレン けやき通り": "出發前請確認最新公告", "Komeda 珈琲店 コメダ": "無固定公休日（依各分店／所在設施公告）", "カフェ ブラジレイロ（福岡最古喫茶）": "週日・祝日休", "Neko Cafe Keurig 大名店": "無休", "Cat Cafe MOCHA 天神大名店": "年中無休", "Neko Cafe Keurig 天神 LOFT 店": "無休（依所在設施公告）", "Samoyed Park 福岡天神店": "無定休日，但會不定期休（狗狗健康因素），出發前請查官方公告", "moffle 福岡天神店": "週一休", "Bichon Frise Island 福岡大名店": "公休日未查證，出發前請查官方公告", "ANELLA CAFE 福岡大濠店": "年中無休", "mipig cafe 福岡天神店": "無休（預約制）", "ふくろうのいるカフェ天神": "無休", "Vegan Ramen YADOKARI": "週日休", "BUGORO ALL VEGAN": "週一・週二休", "Sonu Sonu": "不定休，出發前請查官方 IG 公告", "ちゃぶや咖喱魚 西鉄天神店": "公休日未查證，出發前請查官方公告（依所在商場營業日）", "Evah Dining JR 博多站": "無休（依 JR 博多 City 營業日）", "Plant-based Cafe NICE": "週一休", "AIGNON": "週日休", "べじさら食堂": "週一・週二休", "Shake Shack 博多店（九州初出店）": "不定休，出發前請查官方公告", "GABBI（明治公園・全日餐廳）": "不定休，出發前請查官方公告", "Land Bageri（明治公園麵包店）": "週一休", "麺屋兼虎 天神本店": "無休", "一蘭 太宰府参道店（合格拉麵）": "年中無休", "博多水炊き とり田 博多本店": "不定休，出發前請查官方公告", "松屋 Matsuya": "無固定公休日（依各分店公告）", "すき家 Sukiya": "無固定公休日（依各分店公告）", "吉野家 Yoshinoya": "無固定公休日（依各分店公告）", "サイゼリヤ Saizeriya": "無固定公休日（依各分店／所在設施公告）", "ガスト Gusto・ジョイフル Joyfull": "無固定公休日（依各分店公告）", "7-Eleven セブンイレブン": "無休（24 小時）", "LAWSON ローソン": "無休（24 小時）", "FamilyMart ファミリーマート": "無休（24 小時為主）", "LOPIA ロピア 博多 Yodobashi 店": "公休日未查證，出發前請查官方公告（依 Yodobashi 博多營業日）", "業務スーパー Gyomu Super": "無固定公休日（依各分店公告）", "TRIAL トライアル・コスモス Cosmos": "無固定公休日（依各分店公告）", "ドン・キホーテ Don Quijote 唐吉訶德": "無固定公休日（依各分店公告，多數深夜營業）", "博多阪急＋AMU PLAZA 博多（JR 博多 City）": "公休日未查證", "福岡三越・岩田屋＋ラシック福岡天神": "店休日主要為 1/1", "大丸福岡天神＋天神地下街＋ミーナ天神 Mina": "公休日未查證：天神地下街每年 2 月有 1 天休業日、2027 年日期未公布，可能撞到行程任一天；大丸全館休館日未查證，出發前請查官方公告", "Canal City 博多 キャナルシティ": "年中無休（個別店鋪可能有店休日）", "福岡 PARCO（營業至 2027/2/28）": "營業至 2027/2/28 閉館；2 月休館日未查證，出發前請查官方公告", "Yodobashi Camera ヨドバシ 博多": "年中無休", "Bic Camera ビックカメラ 博多站・天神": "無固定公休日（依各分店／所在設施公告）", "DAISO ダイソー（含 Threeppy・Standard Products）": "無固定公休日（依各分店／所在設施公告）", "Seria・Can★Do・3COINS": "無固定公休日（依各分店／所在設施公告）", "Loft・Hands・無印良品・UNIQLO／GU": "無固定公休日（依各分店／所在設施公告）", "animate ラシック福岡天神（本店）": "公休日未查證，出發前請查官方公告（依ラシック福岡天神休館日）", "animate 福岡 ANNEX（PARCO 本館 8F）": "公休日未查證，出發前請查官方公告（依福岡 PARCO 休館日，PARCO 營業至 2/28）", "ちいかわらんど 吉伊卡哇樂園 福岡 PARCO 店": "公休日未查證，出發前請查官方公告（依福岡 PARCO 休館日，PARCO 營業至 2/28）", "ポケモンセンター Pokemon Center 福岡": "無固定公休日（依博多マルイ休館日）", "ONE PIECE 麥わらストア＋JUMP SHOP 等 IP 專賣店": "無固定公休日（依所在設施休館日）", "めいどりーみん Maidreamin 天神西通店": "年中無休", "天神・大名一帶的其他概念咖啡廳": "公休日未查證，出發前請查官方公告（依實際選店確認）", "福岡 PARCO 最終營業週": "營業至 2027/2/28 閉館；2 月休館日未查證，出發前請查官方公告", "animate Cafe＋Space Galleria 聯名檔期": "檔期只公布到 2027-02-17。公休日依所在設施公告", "百貨草莓季＋二月季節名產": "檔期制活動，非舉辦期間去會撲空；公休日依各百貨公告", "超商週替限定＋IP 聯名零食": "週替檔期制，非販售期間去會撲空；超商本身無休", "JOYSOUND 博多口駅前店": "無固定公休日", "カラオケまねきねこ 天神大名店": "無固定公休日（24 小時）", "カラオケ館 天神本店": "無固定公休日", "ビッグエコー Big Echo 博多站周邊店": "無固定公休日（依各分店公告）", "ジャンカラ 天神大名 Resort＆Uta": "無固定公休日（24 小時）", "鶴亀湯": "週日休", "本庄湯": "週三休", "大徳湯": "週一休", "みなと温泉 波葉の湯": "年中無休（年數回設備點檢休業）", "博多天然温泉 八百治の湯": "公休日未查證，出發前請查官方公告", "照葉スパリゾート Teruha Spa Resort": "年中無休（維護休館除外）", "SIRUP at Zepp Fukuoka": "單日活動", "平井大 at Marine Messe": "限定活動", "UNICORN at 福岡 Sunpalace": "單日活動", "天神 Live House 巡禮：DRUM LOGOS・BEAT STATION・DRUM Be-1": "各場館依當日演出行程，非演出日去會撲空，出發前查月間行程表", "柳橋連合市場": "週日・祝日休", "唐戶市場（下關）": "週五・週六・週日・祝日海鮮攤最盛。平日各店營業不同，非攤市日去攤位少、容易撲空", "旦過市場（小倉）": "無統一公休日，各店不同，部分店有公休日，出發前請查想去店家的官方公告", "舞鶴公園跳蚤市集 Fukuoka City Market": "每月不定期約一次。非舉辦日去會撲空", "CULTUNE 跳蚤市集 in 舞鶴": "非舉辦日去會撲空", "唐人町熱鬧市／唐人町跳蚤市集": "每月不定期約一次。非舉辦日去會撲空", "天神步行者天國跳蚤市集": "查不到 2026 年舉辦紀錄。非舉辦日去會撲空", "筥崎宮「風之市場」蚤之市": "每月約一次。非舉辦日去會撲空", "護國神社蚤之市": "非舉辦日去會撲空", "門司港蚤之市": "每月約一次。非舉辦日去會撲空", "雜餉隈蚤之市": "每月約一次。非舉辦日去會撲空", "United Cinemas Canal City 13": "無固定公休日（依 Canal City 營業日）", "T・ジョイ博多": "無固定公休日（依 JR 博多 City 營業日）", "TOHO Cinemas 天神・Solaria 館": "無固定公休日（依 Solaria Plaza 營業日）", "kino cinema 天神・KBC Cinema": "無固定公休日（依各館公告）", "中洲屋台＋那珂川河畔（深夜版）": "無統一公休日", "福岡塔夜景": "休館日僅每年 6 月最終週的週一", "那珂川夜間遊船 River Cruise": "公休日未查證，出發前請查官方公告（班次依天候調整）", "福岡 Open Top Bus 夜景路線": "公休日未查證，出發前請查官方公告（班次依天候調整）", "唐吉訶德中洲店＋一蘭本社總本店（深夜補給線）": "無固定公休日（依各店公告，深夜營業）", "MAPPA EXPO 15th Anniversary（福岡亞洲美術館）": "週三休館", "名偵探柯南 動畫 30 週年展 福岡會場（JR九州ホール）": "公休日未查證", "福岡市美術館（大濠公園）": "週一休館", "福岡市博物館（百道濱）": "週一休館。企画展示室 2・3 休室中，金印改展複製品", "teamLab Forest 福岡": "年中無休（營業時間可能因巨蛋活動調整）", "福岡市科學館（六本松）": "週二休館", "Marine World 海之中道 水族館": "休館日僅每年 1 月第 3 週一連續 4 天。但 2027-01-12 至 04-09 表演池改修，海豚・海獅表演休止", "AMAM DACOTAN 六本松本店": "週三休", "Pain Stock パンストック 天神店": "週一・每月第 1・第 3 個週二休", "大濠公園環池一圈": "無休（戶外步道；園內日本庭園週一休", "舞鶴公園・福岡城跡": "無休（戶外公園）", "櫛田神社清晨散步＋博多舊市街": "櫛田神社無休（參拜 4:00–22:00）", "那珂川沿岸（住吉—中洲）": "無休（戶外步道）", "百道濱海濱（ももち浜）": "無休（戶外海濱）", "海之中道海濱公園晨間散策": "1 月第 4 週二至 3 月第 3 週二每週二休園", "柳橋連合市場早餐": "週日・祝日休", "FUK COFFEE 祇園店": "不定休，出發前請查官方 IG 公告", "大地のうどん 博多站地下（早開烏龍麵）": "無休（年末年始のみ）", "超商晨間補給": "無休（24 小時）", "太宰府天滿宮 學業御守": "太宰府天滿宮本宮無休（授與所時間依官網）", "太宰府天滿宮 梅守・夢守・仕事守": "太宰府天滿宮本宮無休（授與所時間依官網）", "竈門神社 勾玉御守（結緣）": "公休日未查證，出發前請查官方公告", "櫛田神社 御守・山笠太鼓破魔矢": "櫛田神社無休（授與所 9:00–17:00）", "追星・推し活名社備註（不在福岡）": "不在福岡，公休日未查證，出發前請查各社官方公告","高千穗峽＋阿蘇・草千里一日遊": "高千穗峽遊船年中無休","高千穗峽・天岩戶・上色見一日遊（KKday 神話線）": "天岩戶・上色見熊野座神社公休日未查證，出發前請查官方公告","高千穗天照鐵道＋上色見一日遊（KKday 鐵道版）": "上色見熊野座神社公休日未查證，出發前請查官方公告","由布院之森列車＋湯布院＋別府地獄一日遊（Klook）": "別府地獄巡禮年中無休；湯之坪街道各店公休不同","太宰府・別府纜車・由布院一日遊（KKday）": "太宰府本宮無休。別府地獄年中無休","太宰府＋柳川：西鐵暢遊套票（自己去最划算）": "太宰府本宮無休。柳川遊船年中無休","熊本城＋阿蘇＋南阿蘇鐵道一日遊（Klook）": "出發前請確認最新公告","阿蘇＋黑川溫泉／熊本城二選一日遊（KKday）": "熊本城休園日僅 12/29；黑川溫泉各旅館公休未查證，出發前請查官方公告","長崎一日遊：哥拉巴園＋中華街＋稻佐山（Klook／KKday 比較）": "哥拉巴園年中無休；原爆資料館休館日僅 12/29–12/31","北九州一日遊：唐戶市場＋門司港＋皿倉山夜景（Klook）": "唐戶市場週五至週日・祝日攤位最盛，平日去攤位少；門司港展望室年 4 回不定休、2 月未查證","糸島一日遊：白絲瀑布＋二見浦＋森林咖啡（KKday／Klook）": "白絲瀑布 12–3 月週三休園","福岡包車一日遊 10 小時": "依當日排的景點公休日為準","唐吉訶德（驚安殿堂）": "無固定公休日（依各分店公告，多數深夜營業）","Bic Camera": "無固定公休日（依各分店／所在設施公告）","松本清（マツモトキヨシ）": "無固定公休日（依各分店公告）","Yodobashi Camera": "年中無休（博多店）","SUNDRUG／鶴羽藥妝／大國藥妝": "無固定公休日（依各分店公告）","百貨公司旅客優待卡": "公休日未查證","BBB POTTERS（藥院）": "不定休（每月店休日在官網公布），出發前請查官方公告","MoMA Design Store 福岡": "不定休（依 ONE FUKUOKA BLDG. 休館日），出發前請查官方公告","中川政七商店 福岡天神店": "不定休（依 ONE FUKUOKA BLDG. 休館日），出發前請查官方公告","天神地下街平價雜貨（Natural Kitchen・salut!）": "依天神地下街休業日：每年 2 月有 1 天休業日、2027 年日期未公布，可能撞到行程任一天，出發前請查官方公告","3COINS+plus mina 天神店": "不定休（依 mina 天神休館日），出發前請查官方公告","Afternoon Tea LIVING 大丸福岡天神店": "公休日未查證：大丸全館休館日未公布，出發前請查官方公告","mina 天神（UNIQLO・GU）": "不定休（依 mina 天神休館日），出發前請查官方公告","BEAMS 福岡（PARCO 新館）": "不定休（依福岡 PARCO 休館日；PARCO 營業至 2027/2/28），出發前請查官方公告","UNITED ARROWS 福岡店（VIORO）": "不定休（依 VIORO 休館日），出發前請查官方公告","JOURNAL STANDARD 福岡店（PARCO）": "不定休（依福岡 PARCO 休館日；PARCO 營業至 2027/2/28），出發前請查官方公告","SHIPS アミュプラザ博多店": "不定休（依 JR 博多 City 休館日），出發前請查官方公告","TOMORROWLAND ソラリアプラザ店": "不定休（依 Solaria Plaza 休館日），出發前請查官方公告","大名巷弄獨立服飾選貨店": "無統一公休日，各店不同，出發前請查想去店家的官方公告","古着屋 JAM VINTAGE & SELECT 福岡店": "年中無休","西海岸 ANCHOR 大名店": "店休日僅元旦","Ace in the Hole（大名）": "無休（年末年始例外）","AURA Clothing and Antiques（警固）": "不定休，出發前請查官方公告","TWOFACE FUKUOKA": "無固定公休日（每天營業）","alconne Fukuoka": "週二休","TideMark（今泉）": "年中無休","Favol 天神店（24 小時無人古著）": "無休（24 小時無人營業）","皿倉山夜景": "每週二休（祝日除外）","唐戶市場・活きいき馬関街": "馬関街僅週五・六・日・祝日舉辦","小倉城庭園": "年中無休","THE OUTLETS KITAKYUSHU": "年中無休（個別店鋪可能有店休日）","阿蘇中岳火山口": "噴火警戒等級 2，火口 1 公里內立入禁止中、解除未定，出發前請查官方規制情報","大觀峰": "展望台無休；大觀峰茶店無休（年末年始時間可能調整）","水前寺成趣園": "年中無休","櫻之馬場城彩苑": "年末休館","黑川溫泉": "溫泉街無統一公休日，各旅館日歸入浴時間與休館不同，出發前請查官方公告","九州自然野生動物園 African Safari": "年中無休（颱風・積雪可能臨時休園）","宇佐神宮": "無休","九重夢大橋": "無休（強風・濃霧・大雪等惡天候可能入場限制）","久住花公園（冬季休園）": "出發前請確認最新公告","天安河原": "無休（河川增水時可能無法參拜）","高千穗天空小火車（あまてらす鐵道）": "每月第 3 個週四維修休園。雨天可能休業","芥屋大門遊覽船（冬季運休）": "遊覽船 4–11 月運航","一蘭之森糸島店": "年中無休（可能臨時調整營業時間，出發前請查官方公告）","龍貓森林步道（糸島）": "無休（戶外步道）","眼鏡橋（長崎）": "無休（戶外景點）"};
/* 日系休閒品牌公休日（2026-12-11 對照官方店鋪檢索查證；商場內品牌多依設施休館日，2027 年 2 月休館日未公布者明寫出發前確認） */
Object.assign(CLOSED,{
 'LAKOLE キャナルシティ博多店':'無固定公休日，依 Canal City 博多休館日',
 'niko and... キャナルシティ博多店':'無固定公休日，依 Canal City 博多休館日',
 'HARE 福岡パルコ店':'無固定公休日，依福岡 PARCO 休館日',
 'HARE ソラリアプラザ店':'無固定公休日，依 Solaria Plaza 休館日',
 'GLOBAL WORK キャナルシティ博多店':'無固定公休日，依 Canal City 博多休館日',
 'LOWRYS FARM ソラリアプラザ店':'無固定公休日，依 Solaria Plaza 休館日',
 'studio CLIP ゆめタウン博多店':'無固定公休日，依ゆめタウン博多休館日；營業時間說法不一',
 'RAGEBLUE キャナルシティ博多店':'無固定公休日，依 Canal City 博多休館日',
 'Heather ソラリアプラザ店':'無固定公休日，依 Solaria Plaza 休館日',
 'JEANASIS ソラリアプラザ店':'無固定公休日，依 Solaria Plaza 休館日',
 'AMERICAN HOLIC マークイズ福岡ももち店':'無固定公休日，依 MARK IS 福岡ももち休館日',
 'apart by lowrys ソラリアプラザ店':'無固定公休日，依 Solaria Plaza 休館日',
 'BAYFLOW ららぽーと福岡店':'無固定公休日，依ららぽーと福岡休館日',
 'URBAN RESEARCH 福岡パルコ店':'不定休（官方標示）',
 'URBAN RESEARCH アミュプラザ博多店':'不定休（官方標示）',
 'URBAN RESEARCH DOORS ソラリアプラザ天神店':'不定休（官方標示）',
 'SENSE OF PLACE 天神地下街店':'依天神地下街休業日：每年 2 月有 1 天休業日、2027 年日期未公布，可能撞到行程任一天，出發前請查官方公告',
 'KBF ソラリアプラザ福岡店':'不定休（官方標示）',
 "FREAK'S STORE 福岡パルコ店":'無固定公休日，依福岡 PARCO 休館日',
 'AZUL by moussy ららぽーと福岡店':'無固定公休日，依ららぽーと福岡休館日',
 'moussy ソラリアプラザ店':'無固定公休日，依 Solaria Plaza 休館日',
 'SLY ソラリアプラザ店':'無固定公休日，依 Solaria Plaza 休館日',
 'WEGO 福岡パルコ店':'無固定公休日（官方標示，依福岡 PARCO 休館日）',
 'SUPER SPINNS 福岡パルコ店':'無固定公休日，依福岡 PARCO 休館日',
 'Green Parks ゆめタウン博多店':'無固定公休日，依ゆめタウン博多休館日'
});

/* ---------- 特殊點 18 個公休日（2026-12-11 查證；未查證者明寫） ---------- */
Object.assign(CLOSED,{
 '呼子朝市（佐賀・唐津）':'出發前請確認最新公告',
 '石蔵酒造「博多百年蔵」':'週二休',
 '浜地酒造 杉能舎（糸島）':'未查證：官網僅寫年始除外，出發前確認',
 '有田ポーセリンパーク 有田焼工房':'不定休',
 '白糸の森「森のカフェ 緑の詩」＋白糸うどん やすじ':'出發前請確認最新公告',
 '高千穗神樂（高千穗神社神樂殿）':'出發前請確認最新公告',
 '軍艦島上陸巡遊（長崎・やまさ海運）':'天候運航：風速逾 5m/s 或浪高逾 0.5m 禁上陸改周遊，冬季欠航較多，出發前查官網運航狀況',
 '白野江植物公園 河津櫻':'2 月無休園日',
 '地獄蒸し工房鉄輪（別府）':'休館日每月第 3 週三＝2027-02-17',
 '進撃の巨人 in HITA ミュージアム':'休館日每月第 3 週三（本館）＝2027-02-17 不撞；ANNEX 除年末年始外無休',
 'ゾンビランドサガ 唐津聖地巡禮':'唐津城休館日未查證；人孔蓋戶外 24 小時免費',
 'ONE PIECE 熊本復興銅像巡禮':'無休：魯夫像免費、24 小時可看；喬巴像在熊本市動植物園須買票入園',
 'やまや辛子明太子冷凍自販機（博多站內）':'無休（博多站內，5:40–23:35 可買）',
 '海鳴食堂拉麵自販機（博多站南）':'無休（24 小時自販機）',
 '一風堂拉麵自販機（博多・山王／清美通）':'未查證：2022–2023 年資料顯示 24 小時販售，現在是否還在未查證，出發前確認',
 '北九州市立いのちのたび博物館':'休館日年末年始＋害蟲驅除期間',
 '九州鐵道記念館（門司港）':'不定休'
});

/* ---------- 三批擴充公休日（2026-12-12 查證；設施休館日未公布者明寫） ---------- */
Object.assign(CLOSED,{
 '資さんうどん 博多千代店':'年中無休 24 小時',
 'くら寿司 博多中洲店':'出發前請確認最新公告',
 'CoCo壱番屋 博多区住吉店':'未查證到定休日，出發前查官方公告',
 '餃子の王将 博多駅前店':'年中無休',
 'ロイヤルホスト 天神西通り店':'未查證到定休日，出發前查官方公告',
 'モスバーガー 博多バスターミナル店':'依博多巴士總站設施，設施休館日未公布，出發前查官方公告',
 'ミスタードーナツ 福岡天神ショップ':'未查證到定休日，出發前查官方公告',
 'DONQ 博多阪急店':'依博多阪急休館日，設施休館日未公布，出發前查官方公告（2026 年 2 月曾於 2/17 休館）',
 '鳥貴族 博多バスターミナル店':'未查證到定休日（僅年末年始臨時休業），巴士總站店依設施營業時間，出發前查官方公告',
 '焼肉きんぐ 福岡天神店':'定休日なし',
 'ドラッグイレブン 博多駅前店':'無休 24 小時',
 'サンドラッグ 天神西通り店':'出發前請確認最新公告',
 'サニー 博多住吉店':'年中無休 24 小時',
 '無印良品 天神ショッパーズ福岡':'依設施休館日，設施休館日未公布，出發前查官方公告',
 'Can★Do 天神店':'新天町商店街 2027 年春前陸續閉店',
 'BOOKOFF SUPER BAZAAR ミーナ天神店':'依ミーナ天神設施，設施休館日未公布，出發前查官方公告',
 'ジュンク堂書店 福岡店':'依設施休館日，2027-02 是否休館未公布，出發前查官方公告',
 'しまむら 博多バスターミナル店':'不定休、依設施，設施休館日未公布，出發前查官方公告',
 'WORKMAN Plus 福岡吉塚店':'出發前請確認最新公告',
 '宮地嶽神社「光の道」夕陽のまつり':'無休；2027 年祭典日程尚未公布，出發前查官方公告',
 'ひょうたんの回転寿司':'出發前請確認最新公告',
 '釜喜利うどん 博多店':'出發前請確認最新公告',
 '路地裏カレー Tiki':'週日休',
 '宝雲亭 中洲本店':'2026-10-20 起新增週二・週三公休',
 '極味や 天神うまか横丁店':'天神うまか横丁店 11:00–22:30；原福岡パルコ店因 PARCO 2027-02-28 閉館移轉',
 '小さな韓国 あぷろ 天神大名本店':'出發前請確認最新公告',
 '106 サウスインディアン 福岡天神店':'出發前請確認最新公告',
 'ダパイダン105 福岡天神店':'出發前請確認最新公告',
 'ピッツェリア イゾラ 博多':'出發前請確認最新公告',
 'しゃぶしゃぶ すきやき 但馬屋 KITTE博多店':'依 KITTE 博多設施休日，設施休館日未公布，出發前查官方公告',
 '安兵衛（關東煮）':'週日休',
 '銀座 天一 博多店':'年中無休',
 '博多名代 吉塚うなぎ屋':'每週三＋第 2・4 週二休',
 'ふく料理専門 博多ぼて':'不定休',
 'めんたい料理 博多 椒房庵':'年中無休',
 '旦過市場（北九州小倉）':'各店公休不同',
 '旦過市場（小倉）':'各店公休不同',
 '柳川雛祭り「さげもんめぐり」':'各設施公休不同。2027 年日程尚未公布，出發前確認官方公告',
 '柳川雛祭り「さげもんめぐり」（自助）':'各設施公休不同。2027 年日程尚未公布，出發前確認官方公告',
 '宝満宮竈門神社':'年中無休',
 '櫻井神社・櫻井大神宮':'未查證（官方未標定休），出發前查官方公告',
 '関門トンネル人道':'年中無休 6:00–22:00',
 '武雄市図書館':'365 日年中無休；同館歷史資料館週一休',
 '祐徳稲荷神社':'出發前請確認最新公告',
 '祐徳稲荷神社（自助）':'出發前請確認最新公告',
 '九重夢大橋':'無定休；強風、濃霧、大雪注意報等會入場限制或關閉，出發前查官方公告',
 '九重“夢”大吊橋（自助）':'無定休；強風、濃霧、大雪注意報等會入場限制或關閉，出發前查官方公告',
 '稻佐山夜景':'年中無休',
 '稻佐山展望台・長崎纜車（自助）':'年中無休',
 '竹瓦温泉（別府）':'第 3 水曜日休',
 '黒川温泉「入湯手形」露天風呂めぐり（需住宿）':'各旅館公休不同',
 '黒川温泉「入湯手形」（木牌手形）':'各旅館公休不同'
});
/* ---------- 文字精簡：卡片只留亮點與必要資訊，重複提醒不顯示 ---------- */
function plainText(s){
  return s?String(s):'';
}
function cleanNote(s){
  s=plainText(s);
  s=s.replace(/（[^）]*(查證|以現場|以官網|出發前|參考價|播出價|當年價|以店鋪公告|以官方)[^）]*）/g,'');
  var parts=s.split('。').map(function(sent){
    sent=sent.replace(/[，；][^，；]*(出發前|未查證|先確認|再確認|先查|再查)[^，；]*$/,'');
    return sent;
  }).filter(function(sent){
    return sent.trim()&&!(/(出發前|未查證)/.test(sent)&&sent.length<40);
  });
  var out=parts.join('。');
  if(out&&s.indexOf('。')>=0)out+='。';
  return out.replace(/，{2,}/g,'，').replace(/；。/g,'。').replace(/，(?=。|$)/g,'').trim();
}
function brief(s,hasFacts){
  s=cleanNote(s);
  var parts=s.split('。').filter(function(x){return x.trim();});
  if(!parts.length)return '';
  var out=parts[0];
  if(out.length<30&&parts[1]&&!/(地址|營業|\d{1,2}:\d{2})/.test(parts[1]))out+='。'+parts[1];
  if(!hasFacts){
    for(var i=1;i<parts.length;i++){
      if(/(地址|營業時間|\d{1,2}:\d{2}\s*[–\-~〜]\s*\d{1,2}:\d{2})/.test(parts[i])&&out.indexOf(parts[i].slice(0,8))<0){out+='。'+parts[i];break;}
    }
  }
  if(out.length>150){var cut=out.lastIndexOf('，',150);if(cut>80)out=out.slice(0,cut);}
  return out+'。';
}
function slimFacts(facts){
  var drop=/來源|預約|排隊|年齡|提醒|注意|付款方式/;
  return facts.filter(function(x){return !drop.test(x[0]);})
    .map(function(x){return [x[0],cleanNote(x[1])];})
    .filter(function(x){return x[1];});
}
function closedShort(v){
  v=plainText(v);
  v=v.replace(/（[^）]*出發前[^）]*）/g,'');
  v=v.replace(/，出發前(請)?(再)?(查|確認)[^，（]*/g,'');
  v=v.replace(/[，；][^，；]*出發前[^，；]*$/,'');
  v=v.replace(/^公休日未查證/,'未查證');
  var parts=v.split('。').filter(function(x){return x.trim();});
  if(parts.length>1)v=parts[0];
  return v.replace(/，$/,'');
}
function closedHtml(name){
  var v=CLOSED[name];
  if(!v)return '<div class="closed unknown"><b>公休日／休店日：</b>未查證</div>';
  var cls=(v.indexOf('未查證')>=0)?' unknown':(/^(無休|年中無休|無固定公休日|無統一公休日|無定休日|公園本身無休|街道無統一|城下町|櫻井神社無休|高千穗神社無休|櫛田神社無休|太宰府天滿宮本宮無休|休館日僅|定休日僅|店休日僅|園區休業僅|元湯無休|草千里|遊船年中無休|哥拉巴園年中無休|原爆|纜車年中無休|櫻島渡輪|境內無休|星野製茶園|アリタセラ|2 月開館|2026 年 11 月起無定休日|每月第 2 個週二休|每月第 3 個週一店休|休演日僅|休館日每月|休館日年末年始|2 月無休園日)/.test(v)?' open':'');
  return '<div class="closed'+cls+'"><b>公休日／休店日：</b>'+closedShort(v)+'</div>';
}
function infoHtml(x){if(!x||!x.info||!x.info.length)return '';return '<div class="tour-facts">'+x.info.map(function(r){return '<div class="tf"><b>'+r[0]+'：</b>'+r[1]+'</div>';}).join('')+'</div>';}
function infoText(x){return (x&&x.info)?x.info.map(function(r){return r[0]+' '+r[1];}).join(' '):'';}
function warnHtml(x){return (x&&x.warn)?'<div class="note"><b>注意：</b>'+x.warn+'</div>':'';}
function linkHtml(x){return (x&&x.link)?'<a class="btn sm" target="_blank" rel="noopener" href="'+x.link+'">'+(x.lt||'官方連結')+'</a>':'';}
function spotCard(s){
  var MBSPOT={'太宰府天滿宮':'dazaifu','柳川遊船・鰻魚蒸籠飯':'yanagawa','糸島・櫻井二見浦':'itoshima','由布院・金鱗湖與湯之坪街道':'yufuin','別府地獄巡禮':'beppu','門司港懷舊區':'mojiko','熊本城':'kumamoto','高千穗峽':'takachiho','阿蘇・草千里':'aso'};
  var mbBtn=MBSPOT[s.n]?'<button type="button" class="btn sm" onclick="goMustBuy(\''+MBSPOT[s.n]+'\')">到此地必吃必買</button>':'';
  var cats=s.cats.map(function(c){return '<span class="tag">'+CATLABEL[c]+'</span>'}).join('');
  return '<article class="card"><div class="head"><h3>'+s.n+'</h3><span class="area">'+s.pref+'・'+s.area+'</span></div>'
   +'<div>'+(s.niche?'<span class="tag niche">小眾私房</span>':'')+cats+'</div>'
   +warnHtml(s)
   +'<p class="desc">'+brief(s.d,!!s.info)+'</p>'
   +closedHtml(s.n)+infoHtml(s)
   +'<div class="trans">從博多：'+cleanNote(s.t)+'（約 '+s.mins+' 分）</div>'
   +'<div class="links">'+mbBtn+linkHtml(s)+'<a class="btn sm ghost" target="_blank" rel="noopener" href="'+gDir(s.n+' '+s.pref)+'">Google 路線</a>'
   +'<a class="btn sm ghost" target="_blank" rel="noopener" href="'+gSearch(s.n+' '+s.pref+' 日本')+'">地圖位置</a></div></article>';
}
function foodCard(f){
  var badge=f.b100?'<span class="badge100">Tabelog '+f.b100+'</span> ':'';
  var score=f.score?' <span class="score">Tabelog '+f.score+'</span>':'';
  var cats=(f.cats||[f.cat]).join(',');
  var facts='';
  if(f.facts){facts='<div class="tour-facts">'+slimFacts(f.facts).map(function(x){return '<div class="tf"><b>'+x[0]+'：</b>'+x[1]+'</div>';}).join('')+'</div>';}
  return '<article class="card" data-cats="'+cats+'"><div class="head"><h3>'+f.n+'</h3><span class="area">'+f.area+'</span></div>'
   +'<div>'+badge+score+(f.animal?'<span class="tag">'+f.animal+'</span>':'')+(f.vtag?'<span class="tag">'+f.vtag+'</span>':'')+'</div>'
   +warnHtml(f)+'<p class="desc">'+brief(f.d,!!(f.facts||f.info))+'</p>'
   +closedHtml(f.n)+infoHtml(f)
   +(f.must&&cleanNote(f.must)?'<div class="must">招牌：'+cleanNote(f.must)+'</div>':'')
   +facts
   +'<div class="trans">交通：'+cleanNote(f.t)+'（博多出發約 '+f.mins+' 分）</div>'
   +'<div class="links">'+linkHtml(f)+'<a class="btn sm ghost" target="_blank" rel="noopener" href="'+gDir(f.dir||(f.n+' 福岡'))+'">Google 路線</a>'
   +'<a class="btn sm ghost" target="_blank" rel="noopener" href="https://tabelog.com/search/?q='+encodeURIComponent(f.n.replace(/（.*?）/g,''))+'">Tabelog 查店</a></div></article>';
}
/* ---------- 咖啡廳（2026-12-11 查證：官方店鋪頁與 Tabelog；營業時間出發前請再確認） ---------- */
FOODS.push(
 {n:'REC COFFEE 博多マルイ店',cat:'cafe',cats:['cafe','cafe_specialty'],area:'博多站・博多マルイ 6F',mins:6,score:'3.14',d:'福岡精品咖啡代表：創辦人岩瀬由和是日本咖啡師冠軍二連霸、2016 年世界咖啡師大賽第 2 名。博多マルイ店有 50 席、窗邊能看博多站前廣場，在連鎖商場裡算寬敞。地址：博多區博多駅中央街 9-1 博多マルイ 6F，營業 10:00–21:00。同品牌天神南店（渡辺通 5-1-19）8:00–22:00、週五六至 23:00，逛天神時順路。',must:'單品手沖、招牌硬派布丁、巴斯克起司蛋糕',t:'JR 博多站博多口步行約 1 分，商場直結'},
 {n:'REC COFFEE 薬院駅前店（深夜咖啡）',cat:'cafe',cats:['cafe','cafe_specialty','cafe_kissaten'],area:'藥院・白金',mins:18,d:'REC COFFEE 的深夜據點：中央區白金 1-1-26。週一至四 8:00–24:00、週五 8:00–凌晨 1:00、週六 10:00–凌晨 1:00、週日與祝日 10:00–24:00。早上 8 點就開、深夜還喝得到世界級手沖，是這頁少數早鳥與夜貓都適用的一家。',must:'手沖單品、深夜的一杯拿鐵',t:'地鐵藥院站步行約 2 分'},
 {n:'豆香洞コーヒー（世界烘焙冠軍）',cat:'cafe',cats:['cafe','cafe_specialty'],area:'大野城・白木原',mins:40,d:'2013 年世界咖啡烘焙大賽冠軍後藤直紀的店，主打「每天喝也不膩」的乾淨風味。大野城市白木原 3-3-1，目前以咖啡豆販售與外帶為主（約 10:00–18:00，週三休、週四僅賣豆；營業型態變動較大，出發前務必再確認）。豆子也是很好的伴手禮，適合跟太宰府排同一條線順路去。',must:'豆香洞 Blend 咖啡豆、當日外帶手沖',t:'西鐵白木原站步行約 2 分；博多出發先地鐵到天神轉西鐵，或搭 JR 到大野城站再步行'},
 {n:'FILTER SUPPLY（手沖專門）',cat:'cafe',cats:['cafe','cafe_specialty'],area:'高砂（藥院南）',mins:18,d:'只賣手沖的自家烘焙專門店，2026 年 10 月搬到中央區高砂 2-12-33 石井大樓 1F。座位只有吧台與長椅少量席位，是給 1–3 人安靜喝一杯的店，不適合整團塞進去。營業 10:00–19:00，週四休。',must:'淺焙單品手沖配自家製最中、瓶裝咖啡豆',t:'西鐵平尾站步行約 9 分／藥院站步行約 16 分'},
 {n:'Stereo Coffee',cat:'cafe',cats:['cafe','cafe_specialty'],area:'渡辺通',mins:14,score:'3.38',d:'音樂與藝廊結合的咖啡店：中央區渡辺通 3-8-3，1 樓是咖啡、2 樓是藝廊與快閃空間。營業：週一至四 10:00–19:00、週五至 20:00、週六 9:00–20:00、週日 9:00–19:00。離天神近，逛街中途休息或躲雨都剛好。',must:'手沖與季節特調、順遊 2 樓展覽',t:'地鐵渡辺通站步行約 3 分'},
 {n:'NO COFFEE 平尾本店',cat:'cafe',cats:['cafe','cafe_specialty'],area:'平尾',mins:22,score:'3.25',d:'從福岡紅到海外的生活風格咖啡品牌，聯名周邊很有名。平尾本店：中央區平尾 3-17-12，平日 10:30–17:30、六日祝 10:00–18:00、不定休（營業日以官方 IG 公告為準）。店面不大，以外帶與買周邊為主。',must:'竹炭黑拿鐵、聯名周邊與服飾',t:'藥院站／藥院大通站步行約 8 分'},
 {n:'manu coffee マヌコーヒー',cat:'cafe',cats:['cafe','cafe_specialty','cafe_kissaten'],area:'大名・藥院',mins:16,score:'3.41',d:'福岡在地老牌自家烘焙連鎖，黃色招牌很好認。大名店（大名 1-1-3，48 席）與春吉店營業 9:00–24:00，是深夜還開著的咖啡；烘焙所附設的クジラ店（白金 1-18-28，約 50 席）9:00–19:00。座位多、氣氛輕鬆。',must:'自家烘焙手沖、拿鐵',t:'大名店：西鐵福岡（天神）站步行約 5 分；クジラ店：藥院站步行約 2 分'},
 {n:"Tully's Coffee 福岡",cat:'cafe',cats:['cafe','cafe_chain'],area:'博多・天神（多家分店）',mins:3,d:'已查證福岡有多家分店（官方店鋪頁）：博多地區的是 Canal City 博多店（住吉 1-2-25，8:00–21:00），位於博多區；博多マルイ店（博多駅中央街 9-1 的 1F）7:00–23:00，早出晚歸最方便；另有西鐵福岡天神站店（天神 2-11-3，8:00–21:00）與 &TEA 博多站 MING 店（9:00–21:00）。',must:'本日咖啡、季節限定拿鐵',t:'Canal City 店可從商場步行前往；博多マルイ店 JR 博多站直結'},
 {n:'Starbucks 星巴克 福岡',cat:'cafe',cats:['cafe','cafe_chain'],area:'博多・天神・太宰府',mins:8,d:'福岡分店很多，挑三家有特色的：太宰府天滿宮表參道店（太宰府市宰府 3-2-43，8:00–20:00）是隈研吾設計的木組建築，本身就是景點；JRJP 博多大樓店有 Reserve 吧台，能喝到限定豆的手沖；大濠公園店 7:00–21:00，可搭配晨間散步。',must:'太宰府店木組建築、Reserve 手沖',t:'太宰府店：西鐵太宰府站步行約 4 分；JRJP 店：博多站直結'},
 {n:'藍瓶咖啡 Blue Bottle 福岡天神カフェ',cat:'cafe',cats:['cafe','cafe_specialty','cafe_chain'],area:'天神・警固神社',mins:15,dir:'ブルーボトルコーヒー 福岡天神カフェ 天神2-2-20',d:'ブルーボトルコーヒー（Blue Bottle Coffee）的九州 1 號店，2024 年 2 月 9 日開幕，開在警固神社境內的社務所大樓 1 樓：大片落地窗正對神社庭園，戶外座位也面向神社，是很特別的「神社裡的咖啡廳」。空間設計以「Crossing」為概念，傳統與現代交錯；杯盤用鹿兒島陶器品牌 ONE KILN，還有和福岡麵包店 pain stock、OKUZOE SEIPAN 合作的限定菜單。早上 8 點就開，很適合當天神日的早餐起點。',must:'手沖單品、拿鐵，配 pain stock／OKUZOE SEIPAN 合作的限定麵包',facts:[['地址','中央區天神 2-2-20 警固神社社務所ビル 1 階'],['營業時間','每天 8:00–20:00'],['座位','店內 77 席、屋外 34 席；有 Wi-Fi'],['價格','手沖咖啡 ¥594 起、リエージュワッフル ¥641（福岡縣官方觀光網站 crossroadfukuoka 刊載，含稅）；拿鐵約 ¥690 起、手沖單一產區約 ¥750 起（同品牌 2026 年菜單參考價：博多店實拍手沖 ¥630 起／單一產區 ¥750 起、拿鐵 ¥690／單一產區 ¥810 起，兩店區間相近；2026/12/11 查證參考價，皆含稅，以現場／官網菜單為準，出發前再查）'],['排隊提醒','假日人很多要排隊；內用先拿入口的 RESERVED 牌佔位，再排隊點餐']],t:'西鐵福岡（天神）站步行約 1 分／地鐵天神南站步行約 3 分'},
 {n:'藍瓶咖啡 Blue Bottle 博多カフェ',cat:'cafe',cats:['cafe','cafe_specialty','cafe_chain'],area:'博多站前',mins:3,dir:'ブルーボトルコーヒー 博多カフェ 博多駅前3-1-1',d:'ブルーボトルコーヒー（Blue Bottle Coffee）的九州 2 號店，2026 年 7 月 21 日開幕，就在博多站前：概念是「一杯から広がるつながり」，有博多限定的菜單與商品。通勤、搭車前後最方便，從博多站出發的旅客最順路。',must:'博多限定的菜單與商品、手沖單品',facts:[['地址','博多區博多駅前 3-1-1 西日本シティビル 1F'],['營業時間','每天 8:00–20:00'],['座位','室內 91 席；有 Wi-Fi'],['付款','只收無現金支付（現金不可），記得帶信用卡或電子支付'],['價格','手沖 ¥630 起／單一產區 ¥750 起、拿鐵 ¥690／單一產區 ¥810 起、冷萃 ¥671、NOLA ¥671、明太子馬鈴薯吐司 ¥990（博多先行販售）、酪梨吐司 ¥990、早午餐盤 ¥1,650–¥1,870（2026 年 10 月店內實拍菜單，2026/12/11 查證參考價，皆含稅，以現場／官網菜單為準，出發前再查）'],['下午優惠','14:00 後點指定甜點加一杯飲料可折 ¥100']],t:'JR 博多站步行約 1–2 分'},
 {n:'FUGLEN FUKUOKA フグレン 福岡',cat:'cafe',cats:['cafe','cafe_specialty'],area:'博多站東',mins:5,dir:'FUGLEN FUKUOKA フグレン 福岡市博多区博多駅東1-18-33',kw:'FUGLEN フグレン Fuglen 挪威 北歐 奧斯陸 精品咖啡 手沖 雞尾酒 博多駅東',d:'挪威奧斯陸發源的精品咖啡九州第一號店：北歐老件家具空間，白天手沖、晚上變雞尾酒吧，博多站旁早上 7 點就開。',must:'手沖咖啡、夜間雞尾酒',facts:[['地址','博多區博多駅東 1-18-33 博多イーストテラス 1F'],['營業時間','週一至四 7:00–20:00、週五 7:00–22:00、週六日與祝日 8:00–22:00'],['夜間','週五至日與祝日 18:00–22:00 雞尾酒菜單'],['價格','約 ¥1,000–1,999／人，47 席']],t:'JR 博多站步行約 3 分'},
 {n:'FUGLEN KEYAKI DŌRI フグレン けやき通り',cat:'cafe',cats:['cafe','cafe_specialty'],area:'赤坂・櫻坂',mins:28,dir:'FUGLEN KEYAKI DORI フグレン 福岡市中央区赤坂3-10-38',kw:'FUGLEN フグレン Fuglen KEYAKI けやき通り 挪威 北歐 旗艦店 雞尾酒 赤坂 櫻坂',d:'FUGLEN 福岡旗艦店：咖啡、雞尾酒與挪威老件家具一次滿足，週三至六開到半夜 12 點。',must:'手沖咖啡、夜間雞尾酒、挪威老件家具',facts:[['地址','中央區赤坂 3-10-38'],['營業時間','週日至二 7:00–22:00、週三至六 7:00–24:00']],t:'地鐵七隈線櫻坂站步行約 9 分'},
 {n:'Komeda 珈琲店 コメダ',cat:'cafe',cats:['cafe','cafe_chain','cafe_kissaten'],area:'博多站周邊',mins:8,d:'名古屋發祥的老牌連鎖喫茶，以「點飲料送早餐吐司」聞名：11:00 前點飲料就附烤吐司。博多巴士總站店（博多巴士轉運站 3F）7:00–23:00；博多 Riverain 店（下川端町 3-1 的 B2F）7:00–21:00、共 94 席，沙發座寬敞。',must:'早餐時段點飲料送吐司、冰與火（シロノワール）',t:'博多站步行約 3 分（巴士總站店）；Riverain 店地鐵中洲川端站直結'},
 {n:'カフェ ブラジレイロ（福岡最古喫茶）',cat:'cafe',cats:['cafe','cafe_kissaten'],area:'博多・店屋町',mins:12,d:'1934 年創業、福岡現存最古老的喫茶店，自家烘焙咖啡配懷舊洋食。博多區店屋町 1-20。共 52 席，想體驗老派喫茶文化選這家',must:'每日限量 15 份的橄欖球形炸肉排（要先預約）、自家烘焙咖啡',t:'地鐵吳服町站步行約 2–3 分'}
);
/* ---------- 動物咖啡廳（2026-12-11 查證：各店官網與店鋪資訊；價格為查證當下參考價，以現場／官網為準） ---------- */
FOODS.push(
 {n:'Neko Cafe Keurig 大名店',cat:'animal_cat',cats:['cafe','animal','animal_cat'],animal:'貓・保護貓',area:'天神・大名',mins:16,dir:'Neko Cafe Keurig 福岡市中央区大名1-10-15',kw:'貓咖 貓咖啡 保護貓 neko cafe 猫カフェ キューリグ',d:'福岡第一家保護貓咖啡廳，2008 年開幕，店內約 30 隻貓，都是等待領養的保護貓——來跟貓玩、喝杯飲料，也是在支持領養。氣氛安靜放鬆，是三家貓咖裡最在地的一家。',facts:[['動物','貓（保護貓，約 30 隻）'],['地址','中央區大名 1-10-15 WATT ビル 1F'],['營業時間','12:00–21:00'],['價格','以官網／現場價目為準（出發前先查）'],['預約','建議出發前先看官網或電話確認，週末與假日容易客滿'],['年齡限制','以官網公告為準']],t:'地鐵天神站／西鐵福岡（天神）站步行約 6 分'},
 {n:'Cat Cafe MOCHA 天神大名店',cat:'animal_cat',cats:['cafe','animal','animal_cat'],animal:'貓',area:'天神・大名',mins:16,dir:'Cat Cafe MOCHA 天神大名店 福岡市中央区大名1-12-6',kw:'貓咖 貓咖啡 mocha 猫カフェ モカ',d:'全國連鎖的人氣貓咖，空間明亮、貓的數量多，還有餵食體驗時段。第一次去貓咖想選不會踩雷的，連鎖店最穩。',facts:[['動物','貓'],['地址','中央區大名 1-12-6 NEO 大名ビル 3F'],['營業時間','10:00–20:00'],['價格','平日 30 分 ¥950 起、假日 ¥1,100 起（2026/12/11 查證參考價，以現場／官網為準）'],['預約','可先查官網預約'],['年齡限制','6 歲以上才能入場']],t:'地鐵天神站／西鐵福岡（天神）站步行約 5 分'},
 {n:'Neko Cafe Keurig 天神 LOFT 店',cat:'animal_cat',cats:['cafe','animal','animal_cat'],animal:'貓・保護貓',area:'今泉・天神 LOFT',mins:17,dir:'Neko Cafe Keurig ロフト 福岡 今泉1-22-21',kw:'貓咖 貓咖啡 保護貓 neko cafe loft 猫カフェ キューリグ',d:'Keurig 的第二家店，開在天神 LOFT（今泉）裡面：逛完 LOFT 直接跟保護貓玩，最適合排在天神逛街日順路去。',facts:[['動物','貓（保護貓）'],['地址','中央區今泉 1-22-21（天神 LOFT 內）'],['營業時間','11:00–20:00'],['價格','30 分 ¥1,050 起（2026/12/11 查證參考價，以現場／官網為準）'],['預約','建議先查官網或電話確認'],['年齡限制','以官網公告為準']],t:'地鐵天神南站步行約 4 分'},
 {n:'Samoyed Park 福岡天神店',cat:'animal_dog',cats:['cafe','animal','animal_dog'],animal:'狗・薩摩耶',area:'今泉',mins:17,dir:'Samoyed Park 福岡天神店 今泉2-5-23',kw:'狗咖 狗咖啡 薩摩耶 samoyed サモエド 犬カフェ',d:'整間店都是雪白蓬鬆的薩摩耶，療癒感滿點，是福岡近期最紅的狗咖之一。可以近距離摸狗、拍照，人氣很高，週末常要排隊。',facts:[['動物','狗（薩摩耶）'],['地址','中央區今泉 2-5-23'],['營業時間','10:00–19:00'],['價格','30 分 ¥1,200 起（2026/12/11 查證參考價，以現場／官網為準）'],['預約','建議先查官網預約方式，週末先約先贏'],['年齡限制','以官網公告為準']],t:'地鐵天神南站步行約 6 分'},
 {n:'moffle 福岡天神店',cat:'animal_dog',cats:['cafe','animal','animal_dog'],animal:'狗・大型犬',area:'天神',mins:15,dir:'moffle 福岡天神店 天神3-16-15',kw:'狗咖 狗咖啡 大型犬 moffle 犬カフェ',d:'主打大型犬的狗咖：黃金獵犬、拉布拉多等大狗狗陪你玩，跟小型犬咖啡廳是完全不同的迫力與療癒感。喜歡大狗的人會想待久一點。',facts:[['動物','狗（大型犬）'],['地址','中央區天神 3-16-15 サンヨービル 1–2F'],['營業時間','10:00–18:00（週一公休）'],['價格','平日 ¥2,500、假日 ¥2,900（2026/12/11 查證參考價，以現場／官網為準）'],['預約','建議先查官網預約；週一公休'],['年齡限制','以官網公告為準']],t:'地鐵天神站步行約 3 分'},
 {n:'Bichon Frise Island 福岡大名店',cat:'animal_dog',cats:['cafe','animal','animal_dog'],animal:'狗・比熊犬',area:'天神・大名',mins:16,dir:'Bichon Frise Island 福岡大名店 大名1-13-15',kw:'狗咖 狗咖啡 比熊 bichon ビション 犬カフェ',d:'整間店都是棉花糖一樣蓬鬆的比熊犬，像走進一座白色小狗島。喜歡小型犬、想拍可愛照片的人選這家。',facts:[['動物','狗（比熊犬）'],['地址','中央區大名 1-13-15'],['營業時間','以官網公告為準（出發前先查）'],['價格','以官網／現場價目為準'],['預約','建議先查官網或電話預約'],['年齡限制','以官網公告為準']],t:'地鐵天神站／西鐵福岡（天神）站步行約 6 分'},
 {n:'ANELLA CAFE 福岡大濠店',cat:'animal_dog',cats:['cafe','animal','animal_dog','animal_cat'],animal:'狗・貓（保護犬貓）',area:'大濠・大手門',mins:20,dir:'ANELLA CAFE 福岡大濠店 大手門3-14-21',kw:'狗咖 貓咖 保護犬 保護貓 anella 犬カフェ 猫カフェ',d:'以保護犬貓為主題的咖啡廳，就在大濠公園旁邊：來店消費就是支持保護動物，還有機會遇到正在等家的狗狗與貓咪。可以跟大濠公園散步排同一段。',facts:[['動物','狗・貓（保護犬貓）'],['地址','中央區大手門 3-14-21'],['營業時間','以官網公告為準（出發前先查）'],['價格','以官網／現場價目為準'],['預約','建議先查官網或電話確認'],['年齡限制','以官網公告為準']],t:'地鐵大濠公園站步行約 5 分'},
 {n:'mipig cafe 福岡天神店',cat:'animal_pig',cats:['cafe','animal','animal_pig'],animal:'小豬・微型豬',area:'天神・大名',mins:16,dir:'mipig cafe 福岡 大名2-1-18',kw:'小豬 微型豬 mipig マイピッグ マイクロブタ ブタカフェ pig',d:'日本第一家微型豬咖啡廳：小豬會自己跑來窩在你腿上睡覺，可愛到犯規。採事前網路預約制，沒預約通常進不去，想去請提早在官網訂位。備案：同品牌 AEON Mall 福岡店（10:30–20:00），天神店排不下時可考慮。',facts:[['動物','小豬（微型豬）'],['地址','中央區大名 2-1-18 BROOM 福岡 5F-C'],['營業時間','10:00–18:00'],['價格','一般 25 分 ¥1,760、55 分 ¥2,310（2026/12/11 查證參考價，以現場／官網為準）'],['預約','事前網路預約制：請先在官網訂好時段'],['年齡限制','以官網公告為準'],['重要提醒','入場前 2 日內到過非洲豬瘟疫區國家、或接觸過其他豬隻的人不能入場——請把 mipig 排在行程第 3 天之後，不要排在剛抵達的前兩天']],t:'地鐵天神站／西鐵福岡（天神）站步行約 5 分'},
 {n:'ふくろうのいるカフェ天神',cat:'animal_owl',cats:['cafe','animal','animal_owl'],animal:'貓頭鷹・刺蝟',area:'今泉',mins:17,dir:'ふくろうのいるカフェ天神 今泉1-13-31',kw:'貓頭鷹 刺蝟 蜜熊 ふくろう owl hedgehog フクロウ ハリネズミ',d:'可以近距離摸貓頭鷹、把刺蝟抱在手心，還有蜜熊等少見的小動物，是這頁最特殊的一家。店很小、氣氛安靜，想去請先預約。',facts:[['動物','貓頭鷹、刺蝟、蜜熊等'],['地址','中央區今泉 1-13-31 プロスペリタ今泉テラス 3F'],['營業時間','平日 13:00–17:00、假日 11:00–17:00'],['價格','50 分 ¥1,980 起（2026/12/11 查證參考價，以現場／官網為準）'],['預約','座位只有 3–5 桌，強烈建議先預約'],['年齡限制','以官網公告為準'],['店內規則','禁止香水入場、禁止對動物開閃光燈；進場先消毒雙手，抱刺蝟、摸貓頭鷹都要聽店員指示']],t:'地鐵天神南站步行約 5 分'}
);
/* ---------- 素食友善（2026-12-11 查證：各店官網與店鋪資訊；價格為查證當下參考價，以現場／官網為準） ---------- */
FOODS.push(
 {n:'Vegan Ramen YADOKARI',cat:'veg_vegan',cats:['veg','veg_vegan','veg_gokun','veg_lacto'],vtag:'全素・無五辛',area:'平尾',mins:22,dir:'Vegan Ramen YADOKARI 平尾3-22-3',kw:'素食 拉麵 vegan yadokari ベジタリアン ヴィーガン ラーメン',d:'博多風全素拉麵專門店：湯頭做成博多拉麵的風格，卻完全不用動物性食材、也不用五辛。除了拉麵',facts:[['素食類型','全素 Vegan、無五辛'],['代表菜','博多風全素拉麵、擔擔麵、辣番茄拉麵（另有素壽司、素炸牡蠣、素唐揚、抹茶豆腐提拉米蘇）'],['地址','中央區平尾 3-22-3 平丘ビル 2F'],['營業時間','10:00–15:00（週日公休）'],['價格','單品拉麵 ¥1,400 起、套餐約 ¥3,800（2026/12/11 查證參考價，以現場／官網為準）'],['預約','座位只有十幾個、店主一人掌廚，建議先在 IG 預約']],t:'西鐵平尾站步行約 5 分'},
 {n:'BUGORO ALL VEGAN',cat:'veg_vegan',cats:['veg','veg_vegan','veg_gokun','veg_lacto'],vtag:'全素・可去五辛',area:'博多・住吉',mins:8,dir:'BUGORO ALL VEGAN 住吉4-27-15',kw:'素食 拉麵 vegan bugoro ベジタリアン ヴィーガン',d:'博多地區的全素拉麵店，就在住吉：博多風素拉麵與素擔擔麵是招牌，還可以跟店家說去五辛。店很小、出餐慢，時間要抓鬆一點，趕行程的日子不要排。',facts:[['素食類型','全素 Vegan（可去五辛，點餐時先說）'],['代表菜','博多風素拉麵、素擔擔麵'],['地址','博多區住吉 4-27-15'],['營業時間','週三至週五 18:00–21:30、週六日 11:00–21:30（週一、週二公休）'],['價格','博多風素拉麵 ¥1,650、素擔擔麵 ¥1,760、套餐一人約 ¥3,500（含拉麵、甜點、飲料）（2026/12/11 查證參考價，以現場／官網為準）'],['預約','建議出發前先查 IG／官網，確認營業時間與預約方式']],t:'博多站步行約 10 分'},
 {n:'Sonu Sonu',cat:'veg_vegan',cats:['veg','veg_vegan','veg_lacto'],vtag:'全素・蔬食咖啡館',area:'天神',mins:15,dir:'Sonu Sonu 天神3-6-29',kw:'素食 蔬食 咖啡 vegan sonu ベジタリアン カフェ',d:'天神的全素蔬食咖啡館，氣氛輕鬆、餐點走健康路線。逛天神逛到一半想吃清爽一點，或同行有素食者時的好中繼站。',facts:[['素食類型','全素 Vegan'],['代表菜','椰奶咖哩、酪梨漢堡、塔可飯'],['地址','中央區天神 3-6-29 1F'],['營業時間','以官網公告為準（出發前先查）'],['價格','以官網／現場菜單為準'],['預約','建議先查官網或電話確認']],t:'地鐵天神站步行約 5 分'},
 {n:'ちゃぶや咖喱魚 西鉄天神店',cat:'veg_flex',cats:['veg','veg_flex','veg_vegan','veg_gokun','veg_lacto'],vtag:'葷素皆可',area:'天神・ソラリアステージ',mins:15,dir:'ちゃぶや咖喱魚 ソラリアステージ',kw:'素食 咖哩 葷素 vegan ちゃぶや カレー ベジタリアン',d:'葷素同行最省事的一家：咖哩專門店開在西鐵天神站的商場裡，葷食者吃魚咖哩，素食者有蔬菜咖哩，可以做純素、去五辛，辣度還能自己調。',facts:[['素食類型','葷素皆有；素食咖哩可純素、無五辛（點餐時先說）'],['代表菜','蔬菜香料咖哩、蔬菜湯咖哩（辣度可調）'],['地址','中央區天神 2-11-3 ソラリアステージ 2F'],['營業時間','11:00–20:00'],['價格','蔬菜香料咖哩 ¥990、蔬菜湯咖哩 ¥1,100（2026/12/11 查證參考價，以現場／官網為準）'],['預約','商場內店家，通常免預約，尖峰時段要排隊']],t:'西鐵福岡（天神）站直結'},
 {n:'Evah Dining JR 博多站',cat:'veg_vegan',cats:['veg','veg_vegan','veg_lacto'],vtag:'全素便當',area:'博多站',mins:6,dir:'Evah Dining JR博多シティ いっぴん通り',kw:'素食 便當 vegan evah ベジタリアン 弁当',d:'全素便當專門店，開在 JR 博多 City 一樓的いっぴん通り：轉車、趕新幹線或回飯店前買一個帶著走，是素食者移動日最方便的選擇。天神逛街日也可以找岩田屋地下一樓的 Evah Vegan Deli。',facts:[['素食類型','全素 Vegan（便當）'],['代表菜','全素便當（品項以現場為準）'],['地址','博多區博多駅中央街 1-1 JR 博多シティ 1F いっぴん通り'],['營業時間','07:00–21:00'],['價格','以現場價目為準'],['預約','便當外帶，免預約']],t:'JR 博多站直結'},
 {n:'Plant-based Cafe NICE',cat:'veg_vegan',cats:['veg','veg_vegan','veg_lacto'],vtag:'全素・植物性咖啡館',area:'警固',mins:18,dir:'Plant-based Cafe NICE 警固3-13-35',kw:'素食 蔬食 咖啡 vegan nice ベジタリアン カフェ',d:'警固一帶的植物性飲食咖啡館，餐點與甜點都以植物性食材製作。想吃得清爽一點，或安排一餐蔬食下午茶時的好選擇。',facts:[['素食類型','全素／植物性（細節以官網菜單為準）'],['代表菜','以官網／現場菜單為準（出發前先查）'],['地址','中央區警固 3-13-35'],['營業時間','以官網公告為準'],['價格','以官網／現場菜單為準'],['預約','建議先查官網或電話確認']],t:'地鐵赤坂站步行約 7 分'},
 {n:'AIGNON',cat:'veg_flex',cats:['veg','veg_flex','veg_vegan','veg_lacto'],vtag:'葷素皆可・法式素食',area:'天神',mins:15,dir:'AIGNON 天神1-15-14',kw:'素食 法式 vegan aignon ベジタリアン フレンチ',d:'法式素食餐廳，純素套餐做得正式又精緻，想安排一餐好好吃的素食正餐選這家；葷素同行也適合，不用為了素食者整團遷就。',facts:[['素食類型','法式素食；有純素套餐（葷素同行適合）'],['代表菜','純素套餐（內容以官網／現場為準）'],['地址','中央區天神 1-15-14'],['營業時間','以官網公告為準'],['價格','以官網／現場菜單為準'],['預約','純素套餐建議先預約']],t:'地鐵天神站步行約 6 分'},
 {n:'べじさら食堂',cat:'veg',cats:['veg','veg_lacto'],vtag:'蔬食食堂',area:'赤坂',mins:18,dir:'べじさら食堂 赤坂3-1-2',kw:'素食 蔬食 食堂 vegan べじさら ベジタリアン',d:'赤坂的蔬食食堂，走家常定食路線，是在地人日常吃蔬食的地方。素食分級（全素／蛋奶／五辛）請依官網，或到店時再跟店家確認。',facts:[['素食類型','蔬食（分級以官網／現場確認）'],['代表菜','以官網／現場菜單為準'],['地址','中央區赤坂 3-1-2'],['營業時間','以官網公告為準'],['價格','以官網／現場菜單為準'],['預約','建議先查官網或電話確認']],t:'地鐵赤坂站步行約 5 分'}
);
/* ---------- 2026 下半年新開店＋美食・景點缺口補遺（2026-12-11 查證各店官網；價格為查證當下參考價） ---------- */
FOODS.push(
 {n:'Shake Shack 博多店（九州初出店）',cat:'local',cats:['local'],area:'博多站前・西日本シティビル 1F',mins:5,dir:'Shake Shack 博多店 博多駅前3-1-1',kw:'shake shack シェイクシャック 漢堡 burger ハンバーガー 新開店 九州初出店',d:'紐約人氣漢堡 Shake Shack 的九州第一家店，2026 年 7 月 21 日開幕，就在博多站前的西日本シティビル 1 樓，和藍瓶咖啡博多店同一棟。店內以現代居酒屋為靈感、融入博多在地藝術，148 席座位寬敞。',must:'ShackBurger、SmokeShack；博多店限定あまおうシェイク with チロリアン、明太マヨフライ',facts:[['地址','博多區博多駅前 3-1-1 西日本シティビル 1F'],['營業時間','11:00–22:00（L.O. 21:30）、不定休（2026/12/11 查證官網，出發前再確認）'],['價格','ShackBurger 單層 ¥1,056／雙層 ¥1,518、SmokeShack ¥1,397／¥1,859（查證當下參考價，含稅，以現場菜單為準）']],t:'JR 博多站博多口步行約 3 分'},
 {n:'GABBI（明治公園・全日餐廳）',cat:'local',cats:['local','cafe'],area:'博多站前・明治公園',mins:7,dir:'GABBI 博多駅前3-24-3 明治公園',kw:'gabbi ガッビ 明治公園 生義大利麵 パスタ カルボナーラ 新開店',d:'2026 年 8 月 7 日跟著整修後的明治公園一起開幕的全日餐廳，概念是「街のロビー」（城市的客廳）：早上咖啡與佛卡夏三明治、中午生義大利麵、晚上南歐料理配葡萄酒，8:00 開到 23:00，博多站走路約 4–5 分，是集合前後最順路的新選擇。同公園還有麵包店 Land Bageri（見本頁麵包分類）。',must:'Pancetta きのこカルボナーラ套餐（9 月起招牌，含沙拉、麵包、飲料）',facts:[['地址','博多區博多駅前 3-24-3 明治公園店舗棟 1F'],['營業時間','8:00–23:00（L.O. 22:00），不定休（2026/12/11 查證官網，出發前再確認）'],['價格','Pancetta きのこカルボナーラ套餐 ¥2,400；晚餐一人約 ¥6,000 起（查證當下參考價，以現場菜單為準）']],t:'JR 博多站博多口步行約 4–5 分'},
 {n:'Land Bageri（明治公園麵包店）',cat:'dessert_bread_pancake',cats:['dessert_bread_pancake'],area:'博多站前・明治公園',mins:7,dir:'Land Bageri 博多駅前3-24-3 明治公園',kw:'land bageri ランドバゲリ 麵包 パン パンストック pain stock 明治公園 新開店',d:'和 GABBI 同在明治公園店舗棟的麵包店，由福岡麵包天花板 pain stock 的平山主廚監修，洞窟風店內陳列 50–60 種麵包：白天是麵包店（8:00–16:00），晚上變身麵包小酒館（17:00–23:00）。注意週一公休',must:'pain stock 監修的招牌麵包（品項依當日出爐為準）、晚上小酒館的麵包配葡萄酒',facts:[['地址','博多區博多駅前 3-24-3 明治公園店舗棟 1F'],['營業時間','麵包 8:00–16:00、小酒館 17:00–23:00（L.O. 食物 22:00／飲料 22:30）；週一公休（2026/12/11 查證官網，出發前再確認）'],['價格','麵包時段一人約 ¥1,500、小酒館約 ¥4,000（官網刊載平均預算，查證當下參考）']],t:'JR 博多站博多口步行約 4 分'},
 {n:'麺屋兼虎 天神本店',cat:'ramen',cats:['ramen'],area:'天神・渡邊通',mins:16,dir:'麺屋兼虎 天神本店 渡辺通4-9-18',kw:'兼虎 けんとら kanetora 沾麵 つけ麺 天神本店',d:'福岡濃厚豚骨魚介沾麵的代表「麺屋兼虎」的本店（博多 DEITOS 店已收錄在本頁，這家是天神本店，別搞混）。豚骨、雞骨、蔬菜與魚介長時間熬煮的沾汁配粗麵，麵量並盛 200g、中盛 300g 同價。店面小、開店前就有人龍，是排隊常態店。',must:'濃厚沾麵、辛辛沾麵（辣度可選）',facts:[['地址','中央區渡辺通 4-9-18 福酒ビル 1F（天神 LOFT 旁）'],['營業時間','平日 10:00–22:00、土日祝 9:45–22:00、無休（2026/12/11 查證官網，出發前再確認）'],['價格','濃厚つけ麺 ¥1,300 起（查證當下參考價，以現場食券機為準）']],t:'地鐵天神南站步行約 3 分／西鐵福岡（天神）站步行約 3 分'},
 {n:'一蘭 太宰府参道店（合格拉麵）',cat:'ramen',cats:['ramen'],area:'太宰府天滿宮表參道',mins:45,dir:'一蘭 太宰府参道店 太宰府市宰府2-6-2',kw:'一蘭 太宰府 合格拉麵 合格ラーメン 五角碗 ごうかく ichiran',d:'全世界只有這一家的一蘭限定店：拉麵用五角形「合格碗」上桌（五角＝合格的日文諧音），碗底有「決定」二字、麵條是通常 2 倍長的 59cm「合格麵」，連椅子都是五角形',must:'太宰府参道店限定「合格ラーメン」（天然豚骨）',facts:[['地址','太宰府市宰府 2-6-2（太宰府天滿宮表參道）'],['營業時間','9:00–19:00（L.O. 18:45）前後、年中無休（2026/12/11 查證官網，實際以官網當日公告為準）'],['座位','味集中吧台 16 席'],['價格','合格ラーメン以現場食券機為準（出發前再確認官網）']],t:'西鐵太宰府站步行約 1 分；博多出發先到天神轉西鐵'},
 {n:'博多水炊き とり田 博多本店',cat:'nabe',cats:['nabe'],area:'川端・博多座旁',mins:12,dir:'とり田 博多本店 下川端町10-5',kw:'とり田 toriden 水炊き 水炊鍋 みずたき',d:'水炊鍋名店「とり田」的博多本店（和已收錄的華味鳥是不同店家）：用整隻雞熬的白濁湯頭是招牌，2 樓有可容納 60 人的大廣間與包廂。午餐時段有較划算的套餐，想正式吃一餐水炊き選這家。',must:'博多水炊き、午餐水炊き套餐、胡麻鯖',facts:[['地址','博多區下川端町 10-5 博多麹屋番ビル 1F'],['營業時間','平日 11:30–16:00／17:00–23:00、土日祝 11:30–23:00（L.O. 22:00），不定休（2026/12/11 查證官網，出發前再確認）'],['價格','午餐套餐約 ¥1,980 起（依當期菜單）；晚餐水炊き一人前約 ¥5,500、套餐 ¥7,700 起（查證當下參考價，以官網菜單為準）']],t:'地鐵中洲川端站步行約 5 分'}
);
/* ---------- 平價大份量・學生食堂（2026-12-11 查證：中京電視「オモウマい店」官方播出頁＋各店公開資訊；價格多為播出／取材當年價，出發前再確認） ---------- */
Object.assign(CLOSED,{
"大和家 YAMATO 魂":"週日＋每月第 2 個週一休",
"麺やおの食堂":"週日休",
"博多ラーメン 松尾商店":"不定休（另有週三休的說法，來源衝突），出發前請查官方公告／IG",
"王餃子（中洲）":"週日・祝日休",
"中華料理 知味観":"週二＋隔週週一休",
"魁龍 博多本店":"無休（湯頭賣完就收）",
"ラーメンファミリー":"週日休",
"屋台まみちゃん":"週日＋雨天休",
"ミスタージョージ 空港店":"年中無休",
"北キツネの大好物 福岡タワー店":"週三休",
"とんとん義太郎":"午餐僅週一至週五供應",
"気分上々":"週日休。午餐僅平日與祝日",
"お茶の間食堂 喰い気配":"無休",
"串揚げ角打ち しらすくじら":"不定休，出發前請查官方公告",
"喫茶・お食事の店 ふじ":"週日・祝日休",
"365日暮らしを遊ぶ文具&雑貨店 福岡周船寺店":"出發前請確認最新公告",
"Standard Products 博多バスターミナル店":"無休（依博多巴士總站營業日）",
"じぇいず J's style & living（大名）":"公休日未查證",
"大名・赤坂巷弄散步":"無統一公休日，各小店不同，出發前請查想去店家的官方公告",
"POETRY READING":"週日・週一休",
"JIVE CLASSICS":"公休日未查證"
});
FOODS.push(
 {n:'大和家 YAMATO 魂',cat:'cheap_omo',cats:['cheap','cheap_omo'],vtag:'オモウマい店 2022/3/29 播出',area:'城南區西片江・福岡大學旁',mins:35,dir:'大和家 YAMATO魂 福岡市城南区西片江2-2-1',kw:'オモウマい店 デカ盛り 大盛り 平價 便宜 學生 学生食堂 大和家 パワー定食 唐揚丼 とり唐揚丼 福岡大學',d:'福岡大學旁的學生食堂代表，1981 年創業，日本電視節目「オモウマい店」（中京電視・日本電視系）2022/3/29 播出介紹。名物とり唐揚丼：唐揚げ 5 個約 350g 蓋滿白飯（普通白飯約 450–500g，大盛約 1.5 倍），2025 年查證價 ¥700；パワー定食是雞腿肉 2 枚加自家製烏龍麵，2022 年播出價 ¥730。定食類約 ¥720–750（查證當年價，出發前再確認）。現金 only，先換好零錢。店主是極真空手三段，結帳時會跟客人握手是這家店的特色。地址：城南區西片江 2-2-1，11:00–21:30。',must:'とり唐揚丼、パワー定食',facts:[['來源節目','オモウマい店（中京電視・日本電視系）2022/3/29 播出'],['地址','福岡市城南區西片江 2-2-1'],['營業時間','11:00–21:30'],['價格','とり唐揚丼 ¥700（2025 年查證）、パワー定食 ¥730（2022 年播出價），出發前再確認'],['付款','現金 only']],t:'地鐵七隈線福大前站步行約 6–7 分（博多出發先搭地鐵到天神南轉七隈線）'},
 {n:'麺やおの食堂',cat:'cheap_omo',cats:['cheap','cheap_omo'],vtag:'オモウマい店 2022/4/19 播出',area:'中央區舞鶴・天神',mins:18,dir:'麺やおの食堂 福岡市中央区舞鶴1-8-40',kw:'オモウマい店 デカ盛り 大盛り 平價 便宜 學生 吃到飽 替玉 麺やおの食堂 炸魚定食',d:'天神舞鶴的食堂，オモウマい店 2022/4/19 播出介紹。午餐定食附半拉麵，白飯、味噌湯、激辛辛子高菜與醃菜自助吃到飽，替玉（加麵）無限，是上班族與學生的大胃王午餐。招牌有博多地あじフライ定食（炸竹莢魚，2022 年 ¥780）、なす味噌定食 ¥980、特製麻婆豆腐定食 ¥880（皆播出當年價）。地址：中央區舞鶴 1-8-40 天神ビーンズビル B1F。',must:'博多地あじフライ定食、定食附半拉麵＋替玉吃到飽',facts:[['來源節目','オモウマい店 2022/4/19 播出'],['地址','福岡市中央區舞鶴 1-8-40 天神ビーンズビル B1F'],['營業時間','週一至週四 11:30–15:00／17:00–24:00，週五至凌晨 3:00，週六 17:00–凌晨 3:00（夜間開始時間來源不一，出發前再確認）'],['價格','定食約 ¥780–980（2022 年播出價），出發前再確認']],t:'地鐵天神站步行約 10 分（約 500m）'},
 {n:'博多ラーメン 松尾商店',cat:'cheap_omo',cats:['cheap','cheap_omo'],vtag:'オモウマい店 2024/10/8 播出',area:'東區蒲田',mins:40,dir:'博多ラーメン 松尾商店 福岡市東区蒲田3-3-9',kw:'オモウマい店 デカ盛り 大盛り 平價 便宜 松尾商店 半炒飯吃到飽 無限半チャーハン ラーメン',d:'東區蒲田的拉麵店，オモウマい店 2024/10/8 播出介紹。招牌玩法：拉麵 ¥750（2024 年價），再加 ¥650 就能半炒飯無限吃到飽——注意 ¥650 是加購價、不是拉麵價，合計 ¥1,400；半炒飯單加 ¥350。大胃王挑戰型吃法，食量小的人單點拉麵就好。地址：東區蒲田 3-3-9，10:00–22:00。',must:'拉麵＋¥650 半炒飯無限吃到飽（2024 年價）',facts:[['來源節目','オモウマい店 2024/10/8 播出'],['地址','福岡市東區蒲田 3-3-9'],['營業時間','10:00–22:00'],['價格','拉麵 ¥750、無限半炒飯加購 ¥650（2024 年播出價），出發前再確認']],t:'JR 香椎線門松站約 2km，博多出發搭巴士或計程車較實際'},
 {n:'王餃子（中洲）',cat:'cheap_omo',cats:['cheap','cheap_omo'],vtag:'オモウマい店 2024/8/27 播出',area:'博多區中洲',mins:12,dir:'王餃子 福岡市博多区中洲2-5-9',kw:'オモウマい店 平價 便宜 王餃子 焼めし 炒飯 一口餃子 中洲 深夜',d:'中洲的深夜食堂，オモウマい店 2024/8/27 播出介紹，兄弟經營。店名是餃子，播出代表品卻是粒粒分明的パラパラ焼めし（炒飯，2024 年 ¥850）；緑のひとくち餃子 8 個 ¥550、博多しょうゆラーメン ¥780。開到深夜，適合晚餐後續攤。地址：博多區中洲 2-5-9 1F，約 15:30–凌晨 3:00（營業時間來源不一，出發前再確認）。',must:'パラパラ焼めし、緑のひとくち餃子',facts:[['來源節目','オモウマい店 2024/8/27 播出'],['地址','福岡市博多區中洲 2-5-9 三田ビル 1F'],['營業時間','約 15:30–凌晨 3:00（來源不一，出發前再確認）'],['價格','焼めし ¥850、餃子 ¥550（2024 年播出價），出發前再確認']],t:'地鐵中洲川端站步行約 5 分'},
 {n:'中華料理 知味観',cat:'cheap_omo',cats:['cheap','cheap_omo'],vtag:'オモウマい店 2024/2/6 播出',area:'早良區西新',mins:30,dir:'中華料理 知味観 福岡市早良区西新5-15-19',kw:'オモウマい店 デカ盛り 大盛り 平價 便宜 學生 知味観 ヤング 麻婆豆腐 炒飯 西新',d:'西新商店街旁的中華料理店，オモウマい店 2024/2/6 播出介紹，年輕人便宜吃飽的代表。名物「ヤング」是炒飯上再蓋麻婆豆腐，2024 年 ¥700、2026 年查證已漲到 ¥830；另有ヤング特盛、赤ヤング、マヨヤング。現金 only，18 席小店。地址：早良區西新 5-15-19，11:00–14:30／17:30–21:00。',must:'ヤング（炒飯＋麻婆豆腐）',facts:[['來源節目','オモウマい店 2024/2/6 播出'],['地址','福岡市早良區西新 5-15-19'],['營業時間','11:00–14:30／17:30–21:00'],['價格','ヤング ¥830（2026 年查證，2024 年為 ¥700），出發前再確認'],['付款・座位','現金 only，18 席']],t:'地鐵機場線西新站步行約 4–6 分'},
 {n:'魁龍 博多本店',cat:'cheap_omo',cats:['cheap','cheap_omo'],vtag:'オモウマい店 2024/4/2 播出',area:'博多區東那珂',mins:25,dir:'魁龍 博多本店 福岡市博多区東那珂2-4-31',kw:'オモウマい店 平價 便宜 魁龍 ずんだれ ラーメン 豚骨 東那珂',d:'濃厚豚骨拉麵名店，オモウマい店 2024/4/2 播出介紹。特色是「ずんだれ」——故意把麵煮得比一般軟，配濃厚湯頭是魁龍流派。拉麵 2024 年 ¥800、替玉 ¥160、裏菜單まかない油そば ¥220。地址：博多區東那珂 2-4-31，11:00–21:00，湯頭賣完就收。',must:'ずんだれ麵拉麵、替玉',facts:[['來源節目','オモウマい店 2024/4/2 播出'],['地址','福岡市博多區東那珂 2-4-31'],['營業時間','11:00–21:00（賣完為止）'],['價格','拉麵 ¥800（2024 年播出價），出發前再確認']],t:'博多站搭巴士或計程車約 20–25 分（最近車站步行分鐘未查證）'},
 {n:'ラーメンファミリー',cat:'cheap_omo',cats:['cheap','cheap_omo'],vtag:'オモウマい店 2023/11/14 播出',area:'西區元岡',mins:70,dir:'ラーメンファミリー 福岡市西区大字元岡2633-1',kw:'オモウマい店 デカ盛り 大盛り 平價 便宜 學生 ラーメンファミリー チキンカツ定食 大盛焼きめし 元岡',d:'西區元岡的定食大份量店，オモウマい店 2023/11/14 播出介紹。チキンカツ定食小めし（白飯 400g）2023 年 ¥800，中めし 600g 只加 ¥20、大めし 800g 加 ¥70；大盛焼きめし約 1.2kg ¥850，豚骨拉麵 ¥600。現金 only，32 席。地址：西區大字元岡 2633-1，11:00–15:00／17:00–20:00。離市區遠，排糸島方向那天順路再考慮。',must:'チキンカツ定食（白飯可加大）、大盛焼きめし',facts:[['來源節目','オモウマい店 2023/11/14 播出'],['地址','福岡市西區大字元岡 2633-1'],['營業時間','11:00–15:00／17:00–20:00（中段休息有無來源不一，出發前再確認）'],['價格','定食約 ¥800（2023 年播出價），出發前再確認'],['付款・座位','現金 only，32 席']],t:'JR 筑肥線波多江站約 3.5km，建議巴士、計程車或包車順路'},
 {n:'屋台まみちゃん',cat:'cheap_omo',cats:['cheap','cheap_omo'],vtag:'オモウマい店 2026/1/13 播出',area:'中央區天神・昭和通',mins:15,dir:'屋台まみちゃん 福岡市中央区天神2-13-1',kw:'オモウマい店 平價 屋台まみちゃん 屋台 爆炎 天神 昭和通 焼きラーメン',d:'天神昭和通的屋台，オモウマい店 2026/1/13 播出介紹，以大火快炒的「爆炎」料理聞名。屋台本來就是晚上才開：18:00–凌晨 1:30，週日與雨天休。招牌屋台カレー ¥1,000、焼きラーメン ¥950、焼きぶた ¥900、チャーハン ¥700（2026 年查證價）。現金 only。位置：天神 2-13-1，福岡銀行本店昭和通側。',must:'屋台カレー、焼きラーメン',facts:[['來源節目','オモウマい店 2026/1/13 播出'],['位置','福岡市中央區天神 2-13-1（福岡銀行本店昭和通側）'],['營業時間','18:00–凌晨 1:30（晚上才開）'],['價格','屋台カレー ¥1,000、焼きラーメン ¥950（2026 年查證），出發前再確認'],['付款','現金 only']],t:'地鐵天神站步行約 2–5 分'},
 {n:'ミスタージョージ 空港店',cat:'cheap_omo',cats:['cheap','cheap_omo'],vtag:'オモウマい店 2026/11/10 播出',area:'博多區東平尾・福岡機場旁',mins:25,dir:'ミスタージョージ 空港店 福岡市博多区東平尾1-1-27',kw:'オモウマい店 平價 便宜 ミスタージョージ ハンバーグ 漢堡排 空港店 爆速',d:'福岡機場旁的漢堡排專門店，オモウマい店 2026/11/10 播出介紹，以出餐速度快聞名。ジョージハンバーグセット平日午餐價 ¥1,180（7 種醬汁可選，白飯、味噌湯、沙拉各可免費續 1 次），雙層漢堡排套餐 ¥2,000。不可刷卡，37 席，不接受訂位。地址：博多區東平尾 1-1-27，11:00–15:30／17:00–21:00，年中無休。',must:'ジョージハンバーグセット（平日午餐）',facts:[['來源節目','オモウマい店 2026/11/10 播出'],['地址','福岡市博多區東平尾 1-1-27'],['營業時間','11:00–15:30／17:00–21:00'],['價格','漢堡排套餐 ¥1,180（平日午餐價，2026 年查證），出發前再確認'],['付款・座位','不可刷卡，37 席']],t:'福岡機場站步行約 10 分，或西鐵巴士青木站步行約 1 分'},
 {n:'北キツネの大好物 福岡タワー店',cat:'cheap_omo',cats:['cheap','cheap_omo'],vtag:'オモウマい店 2026/3/31 播出',area:'早良區百道浜・福岡塔',mins:35,dir:'北キツネの大好物 福岡タワー店 福岡市早良区百道浜2-3-26',kw:'オモウマい店 平價 北キツネの大好物 クレープ 可麗餅 福岡タワー 百道浜',d:'福岡塔地面的可麗餅與霜淇淋店，オモウマい店 2026/3/31 播出介紹。人氣 No.1 草莓巧克力醬可麗餅 ¥840、砂糖奶油可麗餅 ¥590、シルクソフト霜淇淋 ¥450（2026 年查證價）。地址：早良區百道浜 2-3-26 福岡塔地上層，12:00–20:00（福岡塔官網），週三休。去百道濱、福岡塔那天順路吃。',must:'草莓巧克力醬可麗餅、シルクソフト',facts:[['來源節目','オモウマい店 2026/3/31 播出'],['地址','福岡市早良區百道浜 2-3-26（福岡塔地上層）'],['營業時間','12:00–20:00（福岡塔官網，出發前再確認）'],['價格','可麗餅 ¥590–840（2026 年查證），出發前再確認']],t:'西鐵巴士福岡タワー站下車步行約 5 分（博多站搭巴士約 30 分）'},
 {n:'とんとん義太郎',cat:'cheap_one',cats:['cheap','cheap_one'],vtag:'ワンコイン午餐',area:'博多區博多駅南',mins:15,dir:'とんとん義太郎 福岡市博多区博多駅南3-15-30',kw:'ワンコイン 500円 平價 便宜 とんとん義太郎 唐揚 揚出豆腐 博多駅南午餐',d:'博多站南的居酒屋午餐：唐揚＋揚出豆腐＋小菜＋味噌湯，2023 年查證 ¥500、白飯免費加大；2026 年查證午餐約 ¥600–680、白飯改為免費續 1 杯，¥500 是否還在未查證，出發前再確認。現金 only，56 席。地址：博多區博多駅南 3-15-30，午餐僅週一至週五 11:30–13:30。',must:'唐揚＋揚出豆腐定食',facts:[['地址','福岡市博多區博多駅南 3-15-30'],['營業時間','午餐週一至週五 11:30–13:30（晚餐至深夜）'],['價格','¥500（2023 年查證）→ 2026 年約 ¥600–680，出發前再確認'],['付款・座位','現金 only，56 席']],t:'博多站步行約 12–13 分'},
 {n:'気分上々',cat:'cheap_one',cats:['cheap','cheap_one'],vtag:'ワンコイン午餐',area:'博多區博多駅前',mins:8,dir:'気分上々 福岡市博多区博多駅前1-18-15',kw:'ワンコイン 500円 平價 便宜 気分上々 チキン南蛮 日替 博多駅前午餐',d:'博多站前的居酒屋午餐。注意已搬遷：舊址博多駅前 4-4-21 的 ¥500 定食（雞南蠻／蝦丼／鯖魚鹽燒／薑燒各 ¥500、日替 ¥450、白飯味噌湯可續）是 2008–2012 年舊價；現址在博多駅前 1-18-15，午餐 11:30–13:30（平日與祝日），現價未查證，出發前再確認是否漲價。不要跑去舊址。',must:'雞南蠻定食、日替定食（價格出發前確認）',facts:[['地址','福岡市博多區博多駅前 1-18-15（已由 4-4-21 搬遷）'],['營業時間','午餐 11:30–13:30（平日・祝日）／晚餐 17:30–23:00，週六僅晚餐'],['價格','¥500／日替 ¥450 為舊址舊價，現價未查證，出發前再確認']],t:'博多站步行約 5 分（約 424m）'},
 {n:'お茶の間食堂 喰い気配',cat:'cheap_one',cats:['cheap','cheap_one'],vtag:'ワンコイン午餐',area:'博多站筑紫口・飯店地下',mins:5,dir:'お茶の間食堂 喰い気配 福岡市博多区博多駅中央街4-23',kw:'ワンコイン 500円 平價 便宜 喰い気配 日替定食 博多站筑紫口 ホテ地下',d:'博多站筑紫口飯店地下美食街的食堂，日替ワンコイン定食 ¥500（舊價查證，2026 年現價未查證，出發前再確認），每週換菜、3 種可選，是車站周邊上班族的午餐據點。60 席，無休。地址：博多區博多駅中央街 4-23 ホテルセントラーザ博多 B1F，午餐 11:30–14:00。',must:'日替ワンコイン定食',facts:[['地址','福岡市博多區博多駅中央街 4-23（ホテルセントラーザ博多 B1F）'],['營業時間','午餐 11:30–14:00／晚餐 17:00–24:00（週六日祝至 23:00）'],['價格','日替定食 ¥500（舊價，現價未查證），出發前再確認']],t:'博多站筑紫口步行約 2 分'},
 {n:'串揚げ角打ち しらすくじら',cat:'cheap_one',cats:['cheap','cheap_one'],vtag:'ワンコイン午餐',area:'博多站直結・JRJP博多ビル B1F',mins:5,dir:'串揚げ角打ち しらすくじら 福岡市博多区中央街8-1',kw:'ワンコイン 500円 平價 便宜 しらすくじら 牡蠣フライ 海鮮丼 博多站午餐',d:'博多站直結的串揚げ角打ち（站著喝的小酒館型食堂），午餐 ¥500 起（2020 年查證：特選海鮮丼、炸竹莢魚定食、烤魚定食各 ¥500），牡蠣炸定食 ¥850（2024–2025 年報導），現價出發前再確認。注意有兩家同名店：這張是 JRJP 博多ビル B1F 的串揚げ店，博多巴士總站 8F 是天ぷら店，別跑錯。地址：博多區中央街 8-1 JRJP博多ビル B1F，11:30 起營業（平日 15:00–17:00 休息）。',must:'午餐 ¥500 定食、牡蠣フライ定食',facts:[['地址','福岡市博多區中央街 8-1 JRJP博多ビル B1F（駅から三百歩横丁）'],['營業時間','11:30–22:30 前後（結束時間來源不一，平日 15:00–17:00 休息），出發前再確認'],['價格','午餐 ¥500 起、牡蠣炸定食 ¥850（2020–2025 年查證），出發前再確認']],t:'JR 博多站博多口步行約 1 分'},
 {n:'喫茶・お食事の店 ふじ',cat:'cheap_one',cats:['cheap','cheap_one'],vtag:'ワンコイン午餐・大份量喫茶',area:'中央區天神',mins:18,dir:'喫茶 お食事の店 ふじ 福岡市中央区天神4-7-11',kw:'ワンコイン 平價 便宜 大盛り ふじ 喫茶 モーニング 天神早餐 現金',d:'天神的老派喫茶食堂，¥1,000 以下大份量午餐與早餐（日替午餐、咖哩、拿坡里義大利麵、燒肉定食），現金 only，38 席。地址：天神 4-7-11 1F。營業時間來源衝突：一說 7:30–16:00（週六到 15:00）、一說 8:00–17:00，出發前請電話確認；週日・祝日休。',must:'日替午餐、早餐モーニング',facts:[['地址','福岡市中央區天神 4-7-11 クレアビル 1F'],['營業時間','7:30–16:00 或 8:00–17:00（來源衝突，出發前電話確認）'],['價格','預算 ¥1,000 以下（具體品項現價未查證）'],['付款・座位','現金 only，38 席']],t:'地鐵天神站步行約 5–8 分'}
);

/* ---------- 特殊點：美食卡（酒藏／山間咖啡／地獄蒸／自販機拉麵） ---------- */
FOODS.push(
 {n:'浜地酒造 杉能舎（糸島）',cat:'area',cats:['area'],area:'糸島・元岡',mins:60,kw:'杉能舎 浜地酒造 酒藏餐廳 地酒 地啤 見學 糸島',link:'https://suginoya.co.jp/',lt:'官方網站',d:'清酒＋地啤＋酒藏餐廳，明治 3 年創業，北部九州第一家拿啤酒製造執照的酒藏，旁邊有麵包工房。',must:'酒藏餐廳午餐、見學試飲後買地酒',info:[['地址','福岡市西區元岡 1442'],['時間','酒藏賣店 9:00–18:00、酒藏餐廳 10:00–L.O.17:00'],['價格','一般團體見學免費（約 30–40 分）；ブルワリー見學輕量版 ¥1,500／人（10–30 名）（2026-12-11 查證，出發前以官方為準）；見學須事前預約']],t:'博多站 JR 筑肥線約 25 分到九大學研都市站，再計程車約 10 分'},
 {n:'白糸の森「森のカフェ 緑の詩」＋白糸うどん やすじ',cat:'cafe',cats:['cafe','area'],area:'糸島・白糸（山間・秘境咖啡）',mins:90,kw:'白糸の森 森のカフェ 緑の詩 樹屋咖啡 山間秘境咖啡 白糸うどん やすじ 烏龍麵',link:'https://www.crossroadfukuoka.jp/spot/17065',lt:'官方觀光頁',d:'樹屋露台咖啡，自己搬椅子進樹屋、空中迴廊吃；旁邊烏龍麵用農園有機蔬菜＋自家製麵。',must:'樹屋露台的飲料甜點、白糸うどん',info:[['地址','糸島市白糸 561'],['時間','森のカフェ 11:00–16:00（L.O.15:30）、烏龍麵 11:00–16:00（L.O.15:00）'],['價格','預算約 ¥1,000–1,999（2026-12-11 查證，出發前以官方為準）']],t:'博多站 JR 筑肥線約 50 分到筑前深江站，再計程車約 30 分，建議包車'},
 {n:'地獄蒸し工房鉄輪（別府）',cat:'area',cats:['area','local'],area:'別府・鉄輪（體驗型餐廳）',mins:140,kw:'地獄蒸し 地獄蒸し工房鉄輪 地熱蒸氣 蒸海鮮 體驗型餐廳 別府',link:'https://jigokumushi.com/',lt:'官方網站',d:'98℃ 地熱蒸氣自己蒸海鮮的體驗型餐廳，釜租來、食材現場買；入館與足湯免費。',must:'海鮮套餐自己蒸、足湯',info:[['地址','大分縣別府市風呂本 5 組'],['時間','10:00–19:00（釜最終受理 18:00）'],['價格','釜小 ¥400／大 ¥600（15 分內），食材另計（海鮮套餐約 ¥1,700 起，最新價以現場為準）（2026-12-11 查證，出發前以官方為準）；不接受預約、現場取號，體驗限中學生以上']],t:'博多站 JR 特急音速號約 2 小時到別府站，西口巴士約 20 分到鉄輪'},
 {n:'海鳴食堂拉麵自販機（博多站南）',cat:'ramen',cats:['ramen'],area:'博多站南 5 丁目',mins:10,kw:'海鳴食堂 海鳴自販機 拉麵自販機 魚介豚骨 沾麵 炒飯 博多站南',link:'https://fukuokahakata.goguynet.jp/2022/11/27/unaru/',lt:'介紹頁（2022）',d:'海鳴食堂店前的 24 小時冷凍拉麵自販機，魚介豚骨、豚骨、沾麵與炒飯半夜也買得到，帶回住宿當宵夜。',must:'魚介豚骨拉麵（自販機版）',info:[['地址','福岡市博多區博多站南 5 丁目（海鳴食堂店前）'],['時間','24 小時自販機'],['價格','2022 年查價：魚介豚骨 ¥720、豚骨 ¥620、沾麵 ¥870、炒飯 ¥400；2027 年最新價格未查證，出發前以現場為準']],t:'博多站步行約 10 分'},
 {n:'一風堂拉麵自販機（博多・山王／清美通）',cat:'ramen',cats:['ramen'],area:'博多區山王・清美通沿線',mins:18,kw:'一風堂自販機 一風堂 拉麵自販機 山王店 清美通 きよみ通り 白丸 赤丸',link:'https://fukuokahakata.goguynet.jp/2022/08/02/ipuudou/',lt:'介紹頁（2022）',warn:'位置已查證在一風堂山王店旁（不在天神）；但資料是 2022–2023 年的，現在是否還在未查證，出發前確認是否還在，不要專程撲空。',d:'一風堂山王店停車場旁的 24 小時冷凍拉麵自販機，白丸、赤丸、博多中華そば與一口餃子，附替玉。',must:'白丸元味／赤丸元味冷凍拉麵（替玉付き）',info:[['地址','福岡市博多區山王 2-2-7（一風堂山王店旁，清美通沿線）'],['時間','24 小時自販機（2022 年資料）'],['價格','確切價格未查證；2023 年介紹寫商品約 ¥500–1,000，最新價格未查證，出發前以現場為準']],t:'博多站搭西鐵巴士到山王一丁目站步行約 3 分；或地下鐵東比惠站步行約 15 分'}
);


/* ---------- 更多美食種類 15 項（2026-12-12 查證；價格出發前以官方為準） ---------- */
FOODS.push(
 {n:'ひょうたんの回転寿司',cat:'sushi',cats:['sushi','seafood'],area:'天神・ソラリアステージ B2F',mins:15,dir:'ひょうたんの回転寿司 福岡市中央区天神2-11-3',kw:'ひょうたんの回転寿司 ひょうたん寿司 迴轉壽司 回転寿司 地魚 天神',link:'https://www.solariastage.com/shops/hyotan/',lt:'官方店鋪頁',d:'天神排隊名店，職人現握、地魚約 50 種。',info:[['地址','福岡市中央區天神 2-11-3 ソラリアステージ B2F'],['時間','11:00–21:00（官方；Tabelog 載 11:00–20:00）'],['價格','1 皿約 ¥130–620（2026-12-12 查證，出發前以官方為準）'],['備註','不可預約、常排隊，建議開店前到；可外帶免排隊']],t:'西鐵福岡（天神）站旁'},
 {n:'釜喜利うどん 博多店',cat:'washoku',cats:['washoku','ramen'],area:'博多站前',mins:8,dir:'釜喜利うどん 博多店 福岡市博多区博多駅前3-6-7',kw:'釜喜利うどん 釜喜利 烏龍麵 うどん すだちかけ 博多早餐',link:'https://www.niwakaya-chosuke.com/kamakiri-udon',lt:'官方網站',d:'大名排隊名店 2026-09 新開博多分店，糸島產小麥自家製麵，早上 7 點就能吃。',must:'すだちかけうどん、特上肉ごぼう天',info:[['地址','福岡市博多區博多駅前 3-6-7 フォーポイントフレックス by シェラトン福岡博多 1F'],['時間','早餐 7:00–10:30、通常 11:30–21:00（L.O. 20:30）'],['價格','すだちかけうどん ¥1,045']],t:'博多站步行約 5–9 分'},
 {n:'路地裏カレー Tiki',cat:'curry_intl',cats:['curry_intl','local'],area:'渡邊通',mins:17,dir:'路地裏カレー Tiki 福岡市中央区渡辺通5-24-38',kw:'路地裏カレー Tiki 香料咖哩 スパイスカレー 百名店 渡辺通',link:'https://tabelog.com/fukuoka/A4001/A400103/40032551/',lt:'Tabelog 店鋪頁',d:'Tabelog カレー WEST 百名店 2026 的香料咖哩，僅午餐、售完提前打烊。',must:'スパイシーチキンカレー',info:[['地址','福岡市中央區渡辺通 5-24-38'],['時間','10:30–15:00（售完提前打烊），僅午餐'],['價格','スパイシーチキンカレー ¥1,100、ラムキーマ／ポークヴィンダルー ¥1,300（2026-12-12 查證，出發前以官方為準）'],['備註','不可預約、約 24 席']],t:'地下鐵天神南站 6 號出口步行 1 分'},
 {n:'宝雲亭 中洲本店',cat:'gyoza_nabe',cats:['gyoza_nabe','local','izakaya'],area:'中洲',mins:12,dir:'宝雲亭 中洲本店 福岡市博多区中洲2-4-20',kw:'宝雲亭 一口餃子 博多餃子 餃子專門 中洲',link:'https://hountei.com/about',lt:'官方網站',warn:'2026-10-20 起新增週二・週三公休',d:'1949 年創業、博多一口餃子發祥店，僅晚餐營業。',must:'ふるまい餃子セット',info:[['地址','福岡市博多區中洲 2-4-20 錦小路 第21ポールスタービル'],['時間','週一・四・日・祝日 18:00–23:00、週五・六 18:00–24:00，僅晚餐'],['價格','ふるまい餃子セット ¥1,200、預約專用コース ¥2,200 起（2026-12-12 查證，出發前以官方為準）'],['備註','TableCheck 可預約（17:00–18:30 入店、最多 14 名、3 個月前開放），建議先訂']],t:'地下鐵中洲川端站步行約 5 分'},
 {n:'極味や 天神うまか横丁店',cat:'gyoza_nabe',cats:['gyoza_nabe','local'],area:'今泉・天神うまか横丁',mins:15,dir:'極味や 天神うまか横丁店 福岡市中央区今泉1-12-23',kw:'極味や 漢堡排 ハンバーグ 伊万里牛 天神うまか横丁 今泉 福岡パルコ PARCO',warn:'福岡 PARCO 店因 PARCO 2027-02-28 閉館移轉。主力改排已開幕的天神うまか横丁店',link:'https://tabelog.com/fukuoka/A4001/A400103/40023392/',lt:'Tabelog 店鋪頁',d:'伊万里牛漢堡排自己在鐵板上煎熟吃的排隊名店，移轉後以天神うまか横丁店為主。',info:[['地址','福岡市中央區今泉 1-12-23 天神うまか横丁'],['時間','11:00–22:30'],['價格','現價未查證，Tabelog 預算 ¥1,000–1,999（2026-12-12 查證，出發前以官方為準）'],['備註','不可預約、長年排隊；PARCO 店 2027-02-28 閉館前最後數日仍在，排隊狀況出發前確認']],t:'西鐵福岡（天神）站步行前往'},
 {n:'小さな韓国 あぷろ 天神大名本店',cat:'curry_intl',cats:['curry_intl','local'],area:'大名',mins:18,dir:'小さな韓国 あぷろ 天神大名本店 福岡市中央区大名1-9-23',kw:'あぷろ 韓式料理 韓国料理 サムギョプサル 大名',link:'https://tabelog.com/fukuoka/A4001/A400104/40024025/',lt:'Tabelog 店鋪頁',d:'厚切サムギョプサル是招牌的韓式料理店。',must:'サムギョプサル定食',info:[['地址','福岡市中央區大名 1-9-23 大名ハーモニービル 1F'],['時間','週一–四 11:00–15:00／16:00–23:30、週五 11:00–15:00／16:00–翌 1:00、週六 11:00–翌 1:00、週日・祝日 11:00–23:30'],['價格','サムギョプサル定食（午餐）¥1,958、あぷろ定食 ¥1,738、晚餐預算 ¥3,000–3,999（2026-12-12 查證，出發前以官方為準）'],['備註','可預約，サムギョプサル 2 人份起點']],t:'地下鐵赤坂站步行約 8 分'},
 {n:'106 サウスインディアン 福岡天神店',cat:'curry_intl',cats:['curry_intl','local'],area:'今泉',mins:17,dir:'106 サウスインディアン 福岡天神店 福岡市中央区今泉1-17-14',kw:'サウスインディアン 106 印度料理 南印度 ミールス タンドリー 百名店',link:'https://tabelog.com/fukuoka/A4001/A400103/40041110/',lt:'Tabelog 店鋪頁',d:'Tabelog アジア・エスニック WEST 百名店 2026，南印度ミールス與坦都里烤雞。',info:[['地址','福岡市中央區今泉 1-17-14 IMAIZUMI 二十四節季ビル 1F'],['時間','平日 11:00–15:00／17:00–22:00、週六・日・祝日 11:00–17:00／17:00–22:00'],['價格','ナマステコース ¥3,500、午餐預算 ¥1,000–1,999、晚餐 ¥2,000–2,999（2026-12-12 查證，出發前以官方為準）'],['備註','午餐不可預約、晚餐可預約，建議訂晚餐']],t:'地下鐵天神南站步行 2 分'},
 {n:'ダパイダン105 福岡天神店',cat:'curry_intl',cats:['curry_intl','local'],area:'天神・水鏡天満宮横丁',mins:15,dir:'ダパイダン105 福岡天神店 福岡市中央区天神1-15-3',kw:'ダパイダン105 港式點心 台灣料理 焼小籠包 魯肉飯 水鏡天満宮横丁',link:'https://dpd105.com/shop/fukuokatenjin/',lt:'官方店鋪頁',d:'水鏡天満宮横丁裡的台灣夜市風小店，鐵鍋現煎焼小籠包。',must:'自家製焼小籠包、魯肉飯',info:[['地址','福岡市中央區天神 1-15-3 水鏡天満宮横丁 1F–2F'],['時間','11:30–15:00（L.O. 14:30）／17:00–23:00（L.O. 22:30）'],['價格','自家製焼小籠包 4 個 ¥660、魯肉飯 ¥935、陳麻婆豆腐 ¥792（2026-12-12 查證，出發前以官方為準）'],['備註','可預約，約 40 席']],t:'地下鐵天神站步行約 5 分'},
 {n:'ピッツェリア イゾラ 博多',cat:'curry_intl',cats:['curry_intl','local'],area:'博多站・くうてん 9F',mins:5,dir:'ピッツェリア イゾラ 博多 福岡市博多区博多駅中央街1-1',kw:'イゾラ isola 披薩 ピッツェリア 義大利料理 薪窯 明太子披薩 くうてん',link:'https://isola.st/hakata',lt:'官方網站',d:'拿坡里披薩先驅，2025-02-21 進駐博多站，薪窯 400 度現烤，80 席。',must:'マルゲリータ、福岡限定明太子披薩',info:[['地址','福岡市博多區博多駅中央街 1-1 JR 博多シティ アミュプラザ博多 9F（くうてん）'],['時間','11:00–22:00（L.O. 21:00、午餐菜單 L.O. 15:00）'],['價格','マルゲリータ ¥1,870、福岡限定明太子披薩 ¥2,090（2025-02 開幕時價格，現價未查證）（2026-12-12 查證，出發前以官方為準）'],['備註','可預約，晚餐預算約 ¥5,000 起']],t:'博多站直結'},
 {n:'しゃぶしゃぶ すきやき 但馬屋 KITTE博多店',cat:'gyoza_nabe',cats:['gyoza_nabe','nabe'],area:'KITTE 博多 10F',mins:5,dir:'但馬屋 KITTE博多店 福岡市博多区博多駅中央街9-1',kw:'但馬屋 涮涮鍋 しゃぶしゃぶ 壽喜燒 すきやき 吃到飽 KITTE博多',link:'https://hakata.jp-kitte.jp/shop/index.jsp?bf=1&fmt=6&shopid=100300',lt:'KITTE 博多官方店鋪頁',d:'肉舖直營吃到飽，連哈根達斯都吃到飽，52 席有包廂。',info:[['地址','福岡市博多區博多駅中央街 9-1 KITTE 博多 10F'],['時間','11:00–23:00（L.O. 22:00）'],['價格','晚餐吃到飽コース ¥2,780 起（90 分）、佐賀牛三角バラ吃到飽 ¥8,500（2026-12-12 查證，出發前以官方為準）'],['備註','可預約，有最大約 12 名包廂']],t:'JR 博多站博多口步行 1 分'},
 {n:'安兵衛（關東煮）',cat:'washoku',cats:['washoku','local','izakaya'],area:'西中洲',mins:16,dir:'安兵衛 福岡市中央区西中洲2-17',kw:'安兵衛 關東煮 おでん 西中洲 老舖 只收現金',warn:'只收現金',link:'https://tabelog.com/fukuoka/A4001/A400103/40000780/',lt:'Tabelog 店鋪頁',d:'1961 年創業西中洲老舖，深色高湯慢滷，蘿蔔滷 2 天、蛋滷 4 天。',info:[['地址','福岡市中央區西中洲 2-17'],['時間','週一–六 18:00–23:00，僅晚餐'],['價格','單品現價未查證，Tabelog 預算 ¥3,000–3,999，另有お通し約 ¥400（2026-12-12 查證，出發前以官方為準）'],['備註','可預約；只收現金']],t:'地下鐵天神南站步行約 4–5 分'},
 {n:'銀座 天一 博多店',cat:'washoku',cats:['washoku','local'],area:'JR 博多シティ 9F',mins:5,dir:'銀座 天一 博多店 福岡市博多区博多駅中央街1-1',kw:'天一 銀座天一 天婦羅 天ぷら 江戶前 博多シティ',link:'https://tenichi.co.jp/shop/hakata/',lt:'官方店鋪頁',d:'1930 年創業江戶前天婦羅老舖，就在博多站樓上。',must:'天ぷら膳 蘭、大名天丼',info:[['地址','福岡市博多區博多駅中央街 1-1 JR 博多シティ 9F'],['時間','11:00–21:30（L.O. 吧台 20:00／桌席 20:30）'],['價格','天ぷら膳 蘭 ¥2,530、大名天丼 ¥2,310、吧台コース「銀座」¥5,830（2026-12-12 查證，出發前以官方為準）'],['備註','可預約，建議訂桌席']],t:'博多站直結'},
 {n:'博多名代 吉塚うなぎ屋',cat:'sushi',cats:['sushi','seafood'],area:'中洲',mins:12,dir:'吉塚うなぎ屋 福岡市博多区中洲2-8-27',kw:'吉塚うなぎ 吉塚鰻魚 うなぎ屋 鰻魚飯 こなし 中洲',warn:'出發前請確認最新公告',link:'https://yoshizukaunagi.com/',lt:'官方網站',d:'1873 年創業，獨門「こなし」烤法，3 樓有大廣間。',must:'上うな重',info:[['地址','福岡市博多區中洲 2-8-27'],['時間','10:00–21:00（帶位開始 10:30／L.O. 20:15）'],['價格','うな丼 ¥2,260 起、上うな重 ¥4,510、特うな重 ¥5,260（2026-12-12 查證，出發前以官方為準）'],['備註','可預約（3 個月前開放、預約席有限），建議提早訂 3 樓個室／大廣間']],t:'地下鐵櫛田神社前站步行約 3 分'},
 {n:'ふく料理専門 博多ぼて',cat:'sushi',cats:['sushi','seafood'],area:'西中洲',mins:16,dir:'博多ぼて 福岡市中央区西中洲1-5',kw:'博多ぼて 河豚 ふぐ料理 虎河豚 白子 ひれ酒 西中洲',warn:'冬季不定休。高單價，定位為自選加碼餐',link:'https://tabelog.com/fukuoka/A4001/A400102/40000040/',lt:'Tabelog 店鋪頁',d:'1976 年創業天然虎河豚專門店，冬天正是旬，白子刺身與ひれ酒。',info:[['地址','福岡市中央區西中洲 1-5 みつるビル 1F'],['時間','17:00–22:00，僅晚餐'],['價格','得福コース ¥12,600／人、ぼてコース ¥23,000／人，預算 ¥10,000–14,999（2026-12-12 查證，出發前以官方為準）'],['備註','預約以電話為主']],t:'地下鐵天神南站步行 5 分'},
 {n:'めんたい料理 博多 椒房庵',cat:'washoku',cats:['washoku','seafood'],area:'JR 博多シティ 9F くうてん',mins:5,dir:'博多 椒房庵 福岡市博多区博多駅中央街1-1',kw:'椒房庵 明太子專門 めんたい料理 めん鯛まぶし くうてん',link:'https://www.kubara.jp/shoplist/shobouan/',lt:'官方店鋪頁',d:'椒房庵唯一餐廳，「博多めん鯛まぶし」三吃。',must:'博多めん鯛まぶし',info:[['地址','福岡市博多區博多駅中央街 1-1 JR 博多シティ 9F シティダイニングくうてん'],['時間','11:00–16:00（L.O. 15:30）／17:00–22:00（L.O. 21:00）'],['價格','博多めん鯛まぶし ¥3,300、午餐預算 ¥1,800 起、晚餐 ¥2,100 起（2026-12-12 查證，出發前以官方為準）'],['備註','54 席，晚餐可預約（午餐預約與否來源不一，訂位時確認）']],t:'博多站直結'},
 {n:'旦過市場（北九州小倉）',cat:'area',cats:['area','local'],area:'北九州・小倉',mins:55,dir:'旦過市場 北九州市小倉北区魚町4-2-18',kw:'旦過市場 北九州台所 ぬか炊き 市場壽司 小倉 邊走邊吃',warn:'多數店週日・祝日休',link:'https://www.tangaichiba.jp/',lt:'官方網站',d:'百年歷史「北九州的台所」，在地名物ぬか炊き與市場壽司、惣菜邊走邊吃。',must:'ぬか炊き、市場壽司與惣菜',info:[['地址','北九州市小倉北區魚町 4-2-18'],['時間','約 10:00–18:00（各店不同，上午最熱鬧）'],['價格','各店不同、未查證（2026-12-12 查證，出發前以官方為準）'],['備註','2022 年火災後重建的旦過市場いちばん館已開幕']],t:'JR 小倉站步行約 10 分，或北九州單軌旦過站步行約 1 分'}
);


/* ---------- 美食補種類 32 間＋公休日（2026-12 查證；價格出發前以官方為準，查不到寫未查證） ---------- */
Object.assign(CLOSED,{
 '串匠 天神三丁目店':'2026 年 9 月起週一・週二休',
 '串かつ 千寿':'週二休',
 '博多馬肉処 ふろく':'不定休，出發前查官網公告',
 '大衆馬肉酒場 うまる 博多駅筑紫口店':'出發前請確認最新公告',
 '水たき 長野':'週日休',
 '博多水炊き専門 橙 中洲川端店':'未列定休',
 '博多もつ鍋 徳永屋 総本店':'週二休',
 'もつ鍋 一藤 博多店':'不定休',
 'ガムランディー 大名本店':'出發前請確認最新公告',
 'ロータスパレス 博多店':'出發前請確認最新公告',
 '鮨 起承転結 博多':'完全預約制，公休日未查證，出發前查官方公告',
 '鮨ト和食いちり':'無定休',
 '信州そば むらた':'週一休',
 '手打ちそばやぶ金':'週三休',
 '焼とり 鳥次':'週日・祝日休',
 '天下の焼鳥 信秀本店':'週一・週日休',
 '新三浦 天神店':'週二休',
 '海鮮丼 日の出 博多デイトス店':'年中無休',
 '銀ノ板':'不定休以週一為主',
 'ステーキラウンジ煉':'週一休',
 'BEER PADDY FUKUOKA':'週日休',
 "British Pub Morris' Black Sheep 大名店":'僅元日休',
 '角屋 天神':'出發前請確認最新公告',
 '角打ち永野酒店 博多リバレイン店':'週三休',
 'ゴンチャ貢茶 博多マルイ店':'不定休',
 '春水堂 アミュプラザ博多店':'依設施營業',
 '夜パフェ専門店 Parfaiteria beL 福岡':'出發前請確認最新公告',
 'キャンベル・アーリー 博多店':'依設施營業',
 'KAKA cheesecake store 桜坂店':'僅年末年始休',
 'パティスリー・ジョルジュマルソー':'週一・週二休',
 'Lapin 筥松本店':'週三休',
 'MOROPAIN':'2026-12-26 後改裝休業至 2027 年 3 月初旬',
 '着物レンタル響 福岡太宰府店':'年中無休',
 '博多きものレンタル和凛':'月・木定休',
 'はかた舞娘茶屋 わ乃桂のおもて':'不定休，須 DM 或電話確認',
 '博多福籠（茶道＋和太鼓）':'出發前請確認最新公告',
 '陶芸教室赤ぴーまん':'定休第 2 月曜',
 '中洲 博多舟（屋形船晚餐船）':'出發前請確認最新公告',
 '宗像いちごファーム（採草莓）':'木・金定休',
 '糸島農園 志摩イチゴハウス（採草莓）':'定休未明示，預約時確認',
 '牡蠣小屋 冨士丸（糸島岐志）':'不定休，出發前查官方公告',
 '中宮丸（糸島岐志牡蠣小屋）':'火曜定休',
 '二日市温泉 御前湯':'休館每月第 3 個週三',
 '筑紫野温泉 アマンディ':'定休未明示，出發前確認点検日',
 '株式会社サンプルRiKi（食品模型製作）':'僅土日祝舉辦',
 'ふくや味の明太子工場ハクハク（明太子手作體驗）':'火・水定休'
});
FOODS.push(
 {n:'串匠 天神三丁目店',cat:'kushiage',cats:['kushiage','izakaya'],area:'天神',mins:15,score:'3.38',dir:'串匠 天神三丁目店 福岡市中央区天神3-2-26',kw:'串揚げ 串匠 串炸 天神 創作串揚げ',link:'https://kushisho.com/',lt:'官方網站',warn:'16 席，晚餐務必訂位；2026 年 9 月起週一・週二休',d:'天神的創作串揚げ專門店，午餐平價、晚餐走套餐路線。',info:[['地址','福岡市中央區天神 3-2-26'],['時間','週三至週日・祝日 11:00–14:00／17:00–22:00'],['價格','午 ¥1,000–1,999、晚 ¥8,000–9,999（2026-12 查證，出發前以官方為準）']],t:'地鐵天神站步行前往（博多站搭機場線約 5 分到天神）'},
 {n:'串かつ 千寿',cat:'kushiage',cats:['kushiage','izakaya'],area:'渡邊通',mins:18,dir:'串かつ 千寿 福岡市中央区渡辺通2-9-11',kw:'串揚げ 串かつ 千寿 串炸 渡辺通',warn:'週二休',d:'渡邊通的平價串かつ小店，晚上才開、在地客為主。',info:[['地址','福岡市中央區渡辺通 2-9-11'],['時間','週一・三・四・五 18:00–23:00，週六・日・祝日 17:00–23:00'],['價格','晚 ¥3,000–3,999（2026-12 查證，出發前以官方為準）']],t:'地鐵渡邊通站步行約 3 分'},
 {n:'博多馬肉処 ふろく',cat:'baniku',cats:['baniku','izakaya'],area:'中洲',mins:12,score:'3.55',dir:'博多馬肉処 ふろく 福岡市博多区中洲2-4-16',kw:'馬肉 ふろく 馬刺し 中洲 熊本馬肉',link:'https://hakata829.com/',lt:'官方網站',warn:'全吧台 8 席、最大 8 人，分組限定；不定休，出發前查官網。',d:'中洲深夜馬肉專門店，馬刺し與馬肉料理開到凌晨 3 點。',info:[['地址','福岡市博多區中洲 2-4-16'],['時間','週一至六 17:30–03:00，週日・祝日 17:00–00:00'],['價格','¥6,000–7,999＋席料 ¥550（2026-12 查證，出發前以官方為準）']],t:'地鐵中洲川端站步行前往'},
 {n:'大衆馬肉酒場 うまる 博多駅筑紫口店',cat:'baniku',cats:['baniku','izakaya'],area:'博多站筑紫口',mins:8,score:'3.36',dir:'大衆馬肉酒場 うまる 博多駅筑紫口店 福岡市博多区博多駅東2-10-12',kw:'馬肉 うまる 馬刺し 大衆酒場 博多駅東',d:'80 席有個室的大衆馬肉酒場，無休、博多站旁最好排。',info:[['地址','福岡市博多區博多駅東 2-10-12'],['時間','出發前請確認最新公告'],['價格','¥3,000–3,999（2026-12 查證，出發前以官方為準）']],t:'博多站東 6 出口步行約 5 分'},
 {n:'水たき 長野',cat:'nabe',cats:['nabe','local'],area:'博多・対馬小路',mins:14,score:'3.61',dir:'水たき 長野 福岡市博多区対馬小路1-6',kw:'水炊き 水たき長野 博多水炊き 老舖 鍋物',warn:'週日休',d:'創業約 100 年的水炊き老舖，白濁雞湯是博多名物原點。',info:[['地址','福岡市博多區対馬小路 1-6'],['時間','週一至六 12:00–22:00'],['價格','¥4,000–4,999（2026-12 查證，出發前以官方為準）']],t:'地鐵中洲川端站步行約 10 分'},
 {n:'博多水炊き専門 橙 中洲川端店',cat:'nabe',cats:['nabe','local'],area:'博多・店屋町',mins:12,vtag:'新店',dir:'博多水炊き専門 橙 中洲川端店 福岡市博多区店屋町5-4',kw:'水炊き 橙 だいだい 博多水炊き 鍋物 新店',d:'水炊き新店，店員全程代煮、火候不用自己顧。',info:[['地址','福岡市博多區店屋町 5-4'],['時間','每日 12:00–22:00（未列定休）'],['價格','¥5,000–5,999（2026-12 查證，出發前以官方為準）']],t:'地鐵中洲川端站步行約 3 分'},
 {n:'博多もつ鍋 徳永屋 総本店',cat:'nabe',cats:['nabe','local'],area:'博多・冷泉町',mins:10,score:'3.73',dir:'博多もつ鍋 徳永屋 総本店 福岡市博多区冷泉町6-29',kw:'もつ鍋 徳永屋 味噌もつ鍋 博多鍋物',warn:'週二休',d:'味噌もつ鍋名店総本店，Tabelog 3.73 是本批鍋物最高分。',must:'味噌もつ鍋',info:[['地址','福岡市博多區冷泉町 6-29'],['時間','週一・三・四・五 16:00–00:00，週六・日・祝日 11:30–00:00'],['價格','晚 ¥4,000–4,999（2026-12 查證，出發前以官方為準）']],t:'地鐵祇園站步行約 5 分'},
 {n:'もつ鍋 一藤 博多店',cat:'nabe',cats:['nabe','local'],area:'博多站前',mins:6,score:'3.56',dir:'もつ鍋 一藤 博多店 福岡市博多区博多駅前2-4-16',kw:'もつ鍋 一藤 博多鍋物 博多駅前',link:'https://ichifuji-f.jp/hakata/',lt:'官方店鋪頁',d:'140 席大店面，博多口步行 3 分，多人聚餐最好訂。',info:[['地址','福岡市博多區博多駅前 2-4-16'],['時間','不定休'],['價格','¥4,000–4,999（2026-12 查證，出發前以官方為準）']],t:'博多站博多口步行約 3 分'},
 {n:'ガムランディー 大名本店',cat:'sea',cats:['sea','curry_intl'],area:'大名',mins:18,score:'3.48',dir:'ガムランディー 大名本店 福岡市中央区大名1-1-20',kw:'泰式料理 ガムランディー 泰國菜 東南亞 Thai Select 大名',link:'https://gamlangdii.jp/',lt:'官方網站',d:'Thai Select 認證的泰式料理老店，無休、大名逛街順路。',info:[['地址','福岡市中央區大名 1-1-20 B1F'],['時間','無休（詳細時間出發前查官方公告）'],['價格','午 ¥1,000–1,999、晚 ¥4,000–4,999（2026-12 查證，出發前以官方為準）']],t:'地鐵天神站步行約 9 分'},
 {n:'ロータスパレス 博多店',cat:'sea',cats:['sea','curry_intl','veg','veg_flex'],area:'博多站・くうてん 10F',mins:5,score:'3.41',vtag:'有素食・清真菜單',dir:'ロータスパレス 博多店 福岡市博多区博多駅中央街1-1',kw:'越南料理 ロータスパレス 越南菜 東南亞 素食 清真 くうてん',link:'https://lotus-palace.com/',lt:'官方網站',d:'博多站直結的越南料理，有素食與清真菜單，飲食限制多的人也能一起吃。',info:[['地址','福岡市博多區博多駅中央街 1-1 くうてん 10F'],['時間','每日 11:00–22:00（無休，依設施）'],['價格','晚 ¥3,000–3,999（2026-12 查證，出發前以官方為準）']],t:'博多站直結'},
 {n:'鮨 起承転結 博多',cat:'sushiya',cats:['sushiya','seafood'],area:'博多站前',mins:7,score:'3.61',vtag:'新店',dir:'鮨 起承転結 博多 福岡市博多区博多駅前3-7-7',kw:'壽司 鮨 起承転結 板前壽司 完全預約制 博多駅前',warn:'完全預約制僅 10 席，分組限定；15 歲以下不可入店。',d:'博多站前板前壽司新店，兩部制、10 席全吧台。',info:[['地址','福岡市博多區博多駅前 3-7-7'],['時間','平日晚 18:00–23:00 兩部制，週六・日・祝日另有午餐 11:30–15:00'],['價格','晚 ¥10,000–14,999、午 ¥6,000–7,999（2026-12 查證，出發前以官方為準）']],t:'博多站博多口步行約 4 分'},
 {n:'鮨ト和食いちり',cat:'sushiya',cats:['sushiya','seafood'],area:'博多站東',mins:6,score:'3.51',dir:'鮨ト和食いちり 福岡市博多区博多駅東2-1-23',kw:'壽司 鮨 いちり 和食 21品コース 博多駅東',d:'晚間 21 品コース ¥6,600 的高性價比板前壽司，無定休。',must:'晚間 21 品コース',info:[['地址','福岡市博多區博多駅東 2-1-23 B1F'],['時間','無定休（詳細時間出發前查官方公告）'],['價格','晚 ¥8,000–9,999、午 ¥1,000–1,999，晚間 21 品コース ¥6,600（2026-12 查證，出發前以官方為準）']],t:'博多站筑紫口步行約 2 分'},
 {n:'信州そば むらた',cat:'soba',cats:['soba','washoku'],area:'博多・冷泉町',mins:10,score:'3.67',b100:'蕎麥百名店',dir:'信州そば むらた 福岡市博多区冷泉町2-9-1',kw:'蕎麥 信州そば むらた そば 百名店 冷泉町',warn:'週一休',d:'蕎麥百名店，信州蕎麥粉現打，晚餐預算親民。',info:[['地址','福岡市博多區冷泉町 2-9-1'],['時間','週二至週日 11:30–21:00'],['價格','晚 ¥2,000–2,999（2026-12 查證，出發前以官方為準）']],t:'地鐵祇園站步行約 3 分'},
 {n:'手打ちそばやぶ金',cat:'soba',cats:['soba','washoku'],area:'大名',mins:20,score:'3.69',b100:'蕎麥百名店',dir:'手打ちそばやぶ金 福岡市中央区大名2-1-16',kw:'蕎麥 手打ちそば やぶ金 そば 百名店 文化財 大名',warn:'週三休。售完即打烊，建議早到',d:'1950 年創業，在文化財建築裡吃手打蕎麥。',info:[['地址','福岡市中央區大名 2-1-16'],['時間','週三休，售完即打烊（詳細時間出發前查官方公告）'],['價格','晚 ¥4,000–4,999（2026-12 查證，出發前以官方為準）']],t:'地鐵赤坂站步行約 3 分'},
 {n:'焼とり 鳥次',cat:'yakitori',cats:['yakitori','izakaya'],area:'大手門',mins:22,score:'3.72',b100:'燒鳥百名店',dir:'焼とり 鳥次 福岡市中央区大手門1-8-14',kw:'燒鳥 焼とり 鳥次 やきとり 百名店 大手門',warn:'週日・祝日休。14 席須早訂',d:'燒鳥百名店，14 席小店、火候與選雞都講究。',info:[['地址','福岡市中央區大手門 1-8-14'],['時間','週一至六 18:00–23:00'],['價格','¥8,000–9,999（2026-12 查證，出發前以官方為準）']],t:'地鐵大濠公園站步行約 3 分'},
 {n:'天下の焼鳥 信秀本店',cat:'yakitori',cats:['yakitori','izakaya'],area:'博多・下川端町',mins:12,score:'3.49',dir:'天下の焼鳥 信秀本店 福岡市博多区下川端町8-8',kw:'燒鳥 信秀 天下の焼鳥 やきとり 下川端町',warn:'週一・週日休',d:'103 席大店面燒鳥，中洲川端站步行 1 分，多人好訂。',info:[['地址','福岡市博多區下川端町 8-8'],['時間','週二至六 17:00–23:00'],['價格','¥3,000–3,999（2026-12 查證，出發前以官方為準）']],t:'地鐵中洲川端站步行約 1 分'},
 {n:'新三浦 天神店',cat:'don',cats:['don','local'],area:'天神',mins:14,dir:'新三浦 天神店 福岡市中央区天神2-12-1',kw:'親子丼 新三浦 丼飯 天神ビル 水炊き',link:'https://shinmiura-tenjin.com/',lt:'官方網站',warn:'週二休',d:'水炊き名店的親子丼，¥1,200 在天神地下吃得到。',must:'親子丼',info:[['地址','福岡市中央區天神 2-12-1 天神ビル B1F'],['時間','午 11:15–15:00／晚 17:00–21:00'],['價格','親子丼 ¥1,200（2026-12 查證，出發前以官方為準）']],t:'地鐵天神站步行約 3 分'},
 {n:'海鮮丼 日の出 博多デイトス店',cat:'don',cats:['don','seafood'],area:'博多站・博多デイトス B1F',mins:5,dir:'海鮮丼 日の出 博多デイトス店 福岡市博多区博多駅中央街1-1',kw:'海鮮丼 日の出 ゴマサバ丼 丼飯 博多デイトス',link:'https://kaisendon-hinode.com/',lt:'官方網站',warn:'不可預約，尖峰時段排隊。',d:'博多站直結海鮮丼，年中無休，轉車空檔快速吃。',must:'スペシャル丼、活ゴマサバ丼',info:[['地址','福岡市博多區博多駅中央街 1-1 博多デイトス B1F'],['時間','11:00–22:00，年中無休'],['價格','スペシャル丼 ¥2,880、活ゴマサバ丼 ¥2,690（2026-12 查證，出發前以官方為準）']],t:'博多站直結'},
 {n:'銀ノ板',cat:'teppan',cats:['teppan','local'],area:'今泉',mins:18,dir:'銀ノ板 福岡市中央区今泉2-4-35',kw:'大阪燒 銀ノ板 博多今泉焼 鐵板燒 お好み焼き 今泉',warn:'不定休以週一為主',d:'博多今泉焼是招牌的鐵板大阪燒小店。',must:'博多今泉焼',info:[['地址','福岡市中央區今泉 2-4-35 2F'],['時間','12:00–15:00／17:00–22:30'],['價格','博多今泉焼 ¥1,740（2026-12 查證，出發前以官方為準）']],t:'地鐵天神站步行約 8–10 分'},
 {n:'ステーキラウンジ煉',cat:'teppan',cats:['teppan','yakiniku'],area:'今泉',mins:17,dir:'ステーキラウンジ煉 福岡市中央区今泉1-18-25',kw:'鐵板燒 ステーキラウンジ煉 牛排 鉄板焼き 今泉',link:'https://ren-fukuoka.com/',lt:'官方網站',warn:'週一休。強烈建議預約',d:'今泉的鐵板牛排 lounge，晚餐套餐是本批最高檔。',info:[['地址','福岡市中央區今泉 1-18-25 2F'],['時間','午 11:30–15:00／晚 17:00–22:00'],['價格','晚套餐約 ¥13,200–19,800（2026-12 查證，出發前以官方為準）']],t:'地鐵天神站步行約 5–6 分'},
 {n:'BEER PADDY FUKUOKA',cat:'craftbeer',cats:['craftbeer','bar'],area:'高砂',mins:20,dir:'BEER PADDY FUKUOKA 福岡市中央区高砂1-22-2',kw:'精釀啤酒 BEER PADDY クラフトビール 酒吧 高砂',warn:'週日休。店小，適合小組',d:'高砂的精釀啤酒小吧，選酒講究、氣氛安靜。',info:[['地址','福岡市中央區高砂 1-22-2'],['時間','週一至五 17:00–23:00，週六・祝日 15:00–22:00'],['價格','¥3,000–3,999（2026-12 查證，出發前以官方為準）']],t:'地鐵渡邊通站步行約 4 分'},
 {n:"British Pub Morris' Black Sheep 大名店",cat:'craftbeer',cats:['craftbeer','bar'],area:'大名',mins:18,dir:"British Pub Morris Black Sheep 大名店 福岡市中央区大名2-1-20",kw:'精釀啤酒 英式酒吧 Morris Black Sheep ブリティッシュパブ 大名',link:'https://morris-pub.com/',lt:'官方網站',d:'102 席無座位費的英式 pub，調酒 ¥450 起、開到深夜。',info:[['地址','福岡市中央區大名 2-1-20'],['時間','僅元日休'],['價格','平均約 ¥2,000，調酒 ¥450 起（2026-12 查證，出發前以官方為準）']],t:'地鐵天神站／赤坂站步行前往'},
 {n:'角屋 天神',cat:'tachinomi',cats:['tachinomi','izakaya'],area:'天神',mins:14,dir:'角屋 天神 福岡市中央区天神2-10-12',kw:'立飲み 角打ち 角屋 站著喝 天神 食券機',warn:'食券機自助、僅現金、不可預約。',d:'天神站旁立飲み角打ち，食券機買了站著喝，便宜快速。',info:[['地址','福岡市中央區天神 2-10-12'],['時間','週一至五 11:00–23:00，週六・日・祝日 11:00–22:30'],['價格','晚 ¥1,000–2,999（2026-12 查證，出發前以官方為準）']],t:'地鐵天神站步行約 2 分'},
 {n:'角打ち永野酒店 博多リバレイン店',cat:'tachinomi',cats:['tachinomi','izakaya'],area:'博多・下川端町',mins:12,dir:'角打ち永野酒店 博多リバレイン店 福岡市博多区下川端町3-1',kw:'立飲み 角打ち 永野酒店 酒屋 博多リバレイン',warn:'週三休。價格未查證',d:'酒屋附設角打ち，在博多リバレインモール 1F 站著試飲選酒。',info:[['地址','福岡市博多區下川端町 3-1 博多リバレインモール 1F'],['時間','12:00–21:00'],['價格','未查證（2026-12 查證，出發前以官方為準）']],t:'地鐵中洲川端站步行約 1–2 分'},
 {n:'ゴンチャ貢茶 博多マルイ店',cat:'bubbletea',cats:['bubbletea','dessert_ice'],area:'博多站・博多マルイ 1F',mins:5,dir:'ゴンチャ貢茶 博多マルイ店 福岡市博多区博多駅中央街9-1',kw:'手搖飲 貢茶 ゴンチャ 珍珠奶茶 台灣茶 博多マルイ',link:'https://gongcha.co.jp/',lt:'官方網站',d:'博多站直結的貢茶，想念台灣手搖時的中繼站。',must:'ブラックミルクティー',info:[['地址','福岡市博多區博多駅中央街 9-1 博多マルイ 1F'],['時間','10:00–21:00（不定休，依設施）'],['價格','ブラックミルクティー M ¥500（2026-12 查證，出發前以官方為準）']],t:'博多站直結'},
 {n:'春水堂 アミュプラザ博多店',cat:'bubbletea',cats:['bubbletea','dessert_ice','local'],area:'博多站・アミュプラザ博多 B1F',mins:5,dir:'春水堂 アミュプラザ博多店 福岡市博多区博多駅中央街1-1',kw:'手搖飲 春水堂 珍珠奶茶 珍奶發祥 台灣茶 牛肉麵 豆花',link:'https://chunshuitang.jp/',lt:'官方網站',d:'珍珠奶茶發祥店，博多站內還能吃牛肉麵與豆花。',must:'珍珠奶茶、牛肉麵、豆花',info:[['地址','福岡市博多區博多駅中央街 1-1 アミュプラザ博多 B1F'],['時間','週一至五 10:00–22:00，週六・日・祝日 9:00–22:00（依設施）'],['價格','預算 ¥600 起（2026-12 查證，出發前以官方為準）']],t:'博多站直結'},
 {n:'夜パフェ専門店 Parfaiteria beL 福岡',cat:'parfait',cats:['parfait','dessert_pudding_cake','dessert_ice'],area:'今泉',mins:18,dir:'夜パフェ専門店 Parfaiteria beL 福岡 福岡市中央区今泉2-4-36',kw:'聖代 夜パフェ Parfaiteria beL パフェ 冰品 今泉',warn:'多人務必先訂位。',d:'晚上才開的聖代專門店，晚餐後續攤的甜點首選。',info:[['地址','福岡市中央區今泉 2-4-36 2F'],['時間','18:00–24:00（週五・六・祝前日至翌 1:30），無休'],['價格','¥2,000–2,999（2026-12 查證，出發前以官方為準）']],t:'地鐵天神站步行約 7–10 分'},
 {n:'キャンベル・アーリー 博多店',cat:'parfait',cats:['parfait','dessert_pudding_cake','cafe'],area:'博多站・アミュプラザ博多 9F',mins:5,b100:'Cafe 百名店',dir:'キャンベル・アーリー 博多店 福岡市博多区博多駅中央街1-1',kw:'聖代 キャンベル・アーリー あまおうパフェ Cafe百名店 博多駅',warn:'不可預約、一人一品制。',d:'Cafe 百名店的水果聖代，甘王草莓千層派聖代是招牌。',must:'あまおうミルフィーユパフェ',info:[['地址','福岡市博多區博多駅中央街 1-1 アミュプラザ博多 9F'],['時間','11:00–22:00（依設施）'],['價格','あまおうミルフィーユパフェ ¥2,200（2026-12 查證，出發前以官方為準）']],t:'博多站直結'},
 {n:'KAKA cheesecake store 桜坂店',cat:'patisserie',cats:['patisserie','dessert_pudding_cake'],area:'桜坂・六本松',mins:25,dir:'KAKA cheesecake store 桜坂店 福岡市中央区六本松3-1-58',kw:'起司蛋糕 KAKA cheesecake store チーズケーキ 甜點 桜坂',link:'https://cc-kaka.com/',lt:'官方網站',d:'起司蛋糕專門店，招牌 KAKA 切片 ¥550，售完就關。',must:'招牌 KAKA 切片',info:[['地址','福岡市中央區六本松 3-1-58'],['時間','10:00–18:00，售完結束（僅年末年始休）'],['價格','招牌 KAKA 切片 ¥550（2026-12 查證，出發前以官方為準）']],t:'地鐵桜坂站步行約 4–5 分'},
 {n:'パティスリー・ジョルジュマルソー',cat:'patisserie',cats:['patisserie','dessert_pudding_cake'],area:'渡邊通',mins:20,dir:'パティスリー・ジョルジュマルソー 福岡市中央区渡辺通5-8-19',kw:'甜點 パティスリー ジョルジュマルソー 下午茶 蛋糕 渡辺通',warn:'週一・週二休。內用約 11 席，以外帶為主',d:'渡邊通法式甜點名店，外帶回飯店當下午茶最實際。',info:[['地址','福岡市中央區渡辺通 5-8-19'],['時間','10:00–19:00'],['價格','¥1,000–1,999（2026-12 查證，出發前以官方為準）']],t:'地鐵渡邊通站步行前往'},
 {n:'Lapin 筥松本店',cat:'dessert_bread_pancake',cats:['dessert_bread_pancake'],area:'東區・筥松',mins:25,dir:'Lapin 筥松本店 福岡市東区筥松1-8-31',kw:'麵包 Lapin 可頌 クロワッサン 36層 筥松',link:'https://lapin2015.com/',lt:'官方網站',warn:'週三休。售完閉店',d:'36 層、耗時 3 天的可頌專門店，巧克力可頌是招牌。',must:'チョコクロワッサン',info:[['地址','福岡市東區筥松 1-8-31'],['時間','10:00–18:00，售完閉店'],['價格','チョコクロワッサン ¥410 起（2026-12 查證，出發前以官方為準）']],t:'JR 箱崎站步行約 10–15 分'},
 {n:'MOROPAIN',cat:'dessert_bread_pancake',cats:['dessert_bread_pancake'],area:'南區・市崎',mins:22,dir:'MOROPAIN 福岡市南区市崎1-2-8',kw:'麵包 MOROPAIN メロンパン めんたいフランス 朝パン 平尾',warn:'2026-12-26 後改裝休業至 2027 年 3 月初旬',d:'早上 7 點開店的朝パン名店，菠蘿麵包與明太子法國麵包必買',must:'メロンパン、めんたいフランス',info:[['地址','福岡市南區市崎 1-2-8'],['時間','7:00–15:00，售完結束'],['價格','メロンパン ¥240、めんたいフランス ¥380（2026-12 查證，出發前以官方為準）']],t:'西鐵平尾站步行約 4–5 分'}
);

document.getElementById('foodCards').innerHTML=FOODS.map(foodCard).join('');

/* ---------- 一日遊・旅行團（2026-12-11 查證 Klook／KKday 商品頁；價格以下訂頁為準） ---------- */
var TOURLABEL={takachiho:'高千穗＋阿蘇',yufuin:'由布院＋別府',dazaifu:'太宰府＋柳川',kumamoto:'熊本＋阿蘇・黑川',saga:'佐賀',nagasaki:'長崎',kitakyushu:'北九州・門司港',itoshima:'糸島',charter:'包車'};
var TOURS=[
 {n:'高千穗峽＋阿蘇・草千里一日遊',route:'takachiho',area:'福岡出發・宮崎／熊本',price:'NT$1,456 起／人',platform:'Klook',d:'阿蘇中嶽、草千里與高千穗峽一次串完，是整趟最經典的山線。阿蘇中岳目前噴火警戒等級 2、火口 1 公里內立入禁止中（解除未定），Klook 公告火山口暫停開放時改往上色見熊野座神社，出發前請再看訂單頁公告。',stops:'阿蘇山／上色見熊野座神社（約 30 分）→ 草千里（約 1 小時，午餐）→ 高千穗峽（約 1 小時）',meet:'07:50 集合、08:00 出發：羅森 福岡東方飯店前（博多站筑紫口）；約 18:00 回博多站筑紫口',lang:'中文／英語導遊',transport:'含遊船選項：有「含遊船拼船／獨享」與「不含遊船」方案，遊船約 ¥4,100–5,100／艘依方案；不含列車',guarantee:'1 人成行、立即確認',cancel:'出發前 24 小時前可免費取消（依訂單方案）',fit:'第一次去高千穗、想一天看火山＋草原＋峽谷的人',unfit:'嚴重暈車、行動不便（峽谷階梯多）的人請先評估',links:[{label:'Klook 行程介紹',url:'https://www.klook.com/zh-TW/activity/141664-mt-aso-kusasenrigahama-takachiho-gorge-takachiho-river-boat-ride-tour/?dd_referrer='}]},
 {n:'高千穗峽・天岩戶・上色見一日遊（KKday 神話線）',route:'takachiho',area:'福岡出發・宮崎／熊本',price:'NT$1,432–2,863／人',platform:'KKday',d:'KKday 同路線的對照版，重點放在神話：上色見熊野座神社、高千穗峽、高千穗神社。注意 KKday 頁面公告：自 2026/11/30 起因土砂崩塌，天岩戶神社・天安河原暫改高千穗神社，恢復前以下訂頁公告為準。請比較同類路線，避免重複預訂。',stops:'上色見熊野座神社（約 50 分）→ 高千穗峽（約 2 小時，含午餐）→ 高千穗神社（約 50 分，原天岩戶替代）',meet:'07:50 集合、08:00 出發：JR 博多站筑紫口 Oriental Hotel 一樓 LAWSON 前；約 18:00 回博多站筑紫口',lang:'中文／英文／日文導覽（領隊中文＋日文）',transport:'不含遊船：高千穗遊船需自行預約且停留時間內不一定來得及，商品頁明示不建議加購；不含列車',guarantee:'最少 6 人成團，未成團於出發前 4 天 Email 通知',cancel:'出發前 4 天前免費取消；2–3 天前收 50%；0–1 天不可取消',fit:'想多看神社神話、Klook 滿團時的備案',unfit:'一定要划高千穗船的人（這團不含船且時間緊）',links:[{label:'KKday 高千穗團（商品 32511）',url:'https://www.kkday.com/zh-tw/product/32511-kyushu-chinese-guided-day-tour-from-fukuoka-takachiho-gorge-kamishikimi-kumanoimasu-shrine-amanoiwato-shrine?cid=4353'}]},
 {n:'高千穗天照鐵道＋上色見一日遊（KKday 鐵道版）',route:'takachiho',area:'福岡出發・宮崎／熊本',price:'NT$2,846／人',platform:'KKday',d:'想搭高千穗天照鐵道 Grand Super Kart 的人選這團：從舊鐵橋上俯瞰峽谷，個人很難訂。含田樂午餐與上色見熊野座神社，行程比經典版更長（約 11.5 小時）。',stops:'高千穗天照鐵道（約 30 分）→ 高千穗峽・荒立神社 → 高森田樂午餐 → 上色見熊野座神社',meet:'博多出發（集合時間與地點以下訂頁與行前通知為準，請提前 10 分鐘到）',lang:'英文／日文／韓文／中文導覽（商品頁註明當日可能僅日語導覽，下訂前先向客服確認）',transport:'含列車：高千穗天照鐵道 Super Kart 已含；不含高千穗遊船（停留長但商品頁註明無法登船）',guarantee:'最少 20 人成團，未成團於出發前 10 天 Email 通知',cancel:'出發前 11 天前可免費取消（依商品頁）',fit:'鐵道迷、想拍鐵橋峽谷、能接受長天行程的人',unfit:'怕高（鐵橋高約 105 公尺）、想划船的人',links:[{label:'KKday 天照鐵道團（商品 284498）',url:'https://www.kkday.com/zh-tw/product/284498?srsltid=AY6E96022ZjVetH3DW9CviuNKl2bTtj5YAU4D-MOtyy2qp2sFvy--oQG'}]},
 {n:'由布院之森列車＋湯布院＋別府地獄一日遊（Klook）',route:'yufuin',area:'福岡出發・大分',price:'NT$1,456 起／人',platform:'Klook',d:'由布院人氣第一團，有 A／B 兩線：A 線含由布院之森列車體驗＋海地獄，B 線走別府六大美景。湯布院停留約 2 小時 20 分，時間算充足。選線時先看清楚有沒有含列車，不要訂錯。',stops:'如意輪寺（青蛙寺，約 40 分）→ 由布岳登山口（車覽）→ 湯布院小鎮・湯之坪街道（約 2 小時 20 分）→ 金鱗湖（約 20 分）→ 海地獄（約 30 分）→ 灶地獄（約 30 分）',meet:'08:30 集合：羅森 福岡東方飯店前，找 JRT 導遊旗，提前 10 分鐘到；約 18:30 回同一地點',lang:'中文／英語導遊，另有粵語導遊方案（B 線）',transport:'含列車選項：A 線含由布院之森列車體驗；含海地獄＋灶地獄門票（各 ¥500）；不含遊船',guarantee:'1 人成行、立即確認',cancel:'出發前 24 小時前可免費取消',fit:'鐵道迷、第一次去由布院＋別府想一次打卡的人',unfit:'想在由布院慢慢泡湯住一晚的人（一日遊停留有限）',links:[{label:'Klook 由布院之森團（活動 95611）',url:'https://www.klook.com/zh-TW/activity/95611-beppu-onsen-yufuin-one-day-tour-fukuoka/?clickId=2800561268&spm=SearchResult.SearchResult_LIST'}]},
 {n:'太宰府・別府纜車・由布院一日遊（KKday）',route:'yufuin',area:'福岡出發・大分／福岡',price:'NT$1,465–3,402／人',platform:'KKday',d:'KKday 版走法不同：先太宰府，再別府空中纜車登鶴見岳，最後由布院。回程可選巴士，或加選由布院之森列車自行回博多（導遊不陪搭，會交票並指路）。另可加選和服／浴衣在由布院散步。',stops:'太宰府天滿宮 → 別府空中纜車（自費，停駛改海地獄）→ 由布院湯之坪街道＋金鱗湖（約 2 小時）',meet:'博多站出發（集合時間以下訂頁為準，約早上出發、行程約 9 小時）',lang:'中文／英文／日文導覽（依方案）',transport:'列車為加選：回程由布院之森 15:56 或 17:17 班次，座位有限不保證連坐；纜車票自費；不含遊船',guarantee:'散客拼團，訂購後 1 天內確認（成團人數以下訂頁為準）',cancel:'出發前 4 天前可免費取消',fit:'想同天加太宰府、想搭纜車看別府灣的人',unfit:'不想自費項目太多的人（纜車、門票多為自費，先算總價）',links:[{label:'KKday 由布院別府團（商品 248949）',url:'https://www.kkday.com/zh-tw/product/248949-fukuoka-dazaifu-yufuin-tour-japan?cid=7725&ud1=EM&ud2=brand&ud3=sa&ud4=tw&ud5=20734349279'},{label:'KKday 另一由布院團（商品 21862）',url:'https://www.kkday.com/zh-tw/product/21862-kyushu-day-tour-in-oita-beppu-ropeway-kama-jigoku-yufuin-town-dazaifu-tenmangu-shrine?cid=16758'}]},
 {n:'太宰府＋柳川：西鐵暢遊套票（自己去最划算）',route:'dazaifu',area:'天神出發・福岡近郊',price:'NT$785／人',platform:'KKday 票券',d:'這不是跟團，是自助套票，也是本頁最推薦的太宰府玩法：西鐵往返車票＋柳川遊船＋梅枝餅兌換券三合一，比分開買便宜，時間自己決定。套票自使用日起 2 日內有效，也能拆成兩天慢慢玩。',stops:'西鐵天神／藥院 → 太宰府天滿宮',meet:'無集合：到西鐵福岡（天神）站事務室／三越口或藥院站中央閘口兌換實體票後自行出發',lang:'無導遊（自助）；車站與遊船處有中文指引',transport:'含遊船：柳川遊船券已含（限柳川觀光開發的船）；含西鐵觀光列車「旅人」「水都」免加價免預約（班次有限）',guarantee:'非跟團，無成團問題；即買即用，電子憑證寄 Email',cancel:'電子票券，開票後 30 日內須兌換；取消規則以下訂頁為準',fit:'所有人，尤其想省錢、想自己控制停留時間的人',unfit:'完全不想查電車時刻、需要有人全程帶的人（改選包車）',links:[{label:'KKday 太宰府柳川套票（商品 21437）',url:'https://www.kkday.com/zh-tw/product/21437-japan-kyushu-tickets-dazaifu-yanagawa-tour-package?cid=2290'}]},
 {n:'熊本城＋阿蘇＋南阿蘇鐵道一日遊（Klook）',route:'kumamoto',area:'福岡出發・熊本',price:'NT$1,436 起／人',platform:'Klook',d:'一天同時拿下熊本城與阿蘇的團：搭南阿蘇鐵道看山麓田園，再去草千里，最後熊本城。阿蘇中岳目前噴火警戒等級 2、火口 1 公里內立入禁止中（解除未定），火山口關閉時改延長草千里時間，以下訂頁公告為準。車程長（單程約 2.5 小時）要有心理準備。',stops:'南阿蘇鐵道（立野→白川水源站）→ 阿蘇火山／草千里 → 熊本城',meet:'福岡出發，集合地點與時間依行前一天 16:00–22:00 寄送的 Email 為準，請提前到',lang:'中文／英語／日語／韓語（依方案分車）',transport:'含列車：南阿蘇鐵道已含；不含遊船；熊本城等門票依方案（下訂前看費用包含）',guarantee:'湊團導覽（成團人數以下訂頁為準）',cancel:'依方案，遲到不退款；免費取消期限以下訂頁為準',fit:'想一次收集熊本城＋阿蘇、喜歡特色列車的人',unfit:'怕長車程的人；只想專心玩熊本市區的人（改搭新幹線自助）',links:[{label:'Klook 熊本阿蘇團（活動 155566）',url:'https://www.klook.com/zh-TW/activity/155566-popular-choice-fukuoka-or-kumamoto-boarding-kyushu-kumamoto-aso-o/'}]},
 {n:'阿蘇＋黑川溫泉／熊本城二選一日遊（KKday）',route:'kumamoto',area:'福岡出發・熊本',price:'NT$1,432–2,045／人',platform:'KKday',d:'KKday 專屬團，一次給兩種結尾：A 方案去熊本城，B 方案去黑川溫泉散策。兩案都有南阿蘇鐵道、阿蘇火山與草千里（中岳噴火警戒等級 2、火口 1 公里內立入禁止中，解除未定，火口見學以當日規制為準）。想泡溫泉街氣氛選 B，想看名城選 A，下訂時別選錯方案。',stops:'南阿蘇鐵道 → 阿蘇火山・草千里 → A：熊本城／B：黑川溫泉（自由散策，泡湯自費）',meet:'博多站出發，行程約 10 小時（集合時間以下訂頁與行前通知為準）',lang:'中文／英文／日文／韓文導覽',transport:'含列車：南阿蘇鐵道已含；黑川泡湯費自理；不含遊船',guarantee:'1 人成團（商品頁標示）',cancel:'出發前 4 天前可免費取消',fit:'想去黑川溫泉但不想住一晚、或想 A／B 二選一的人',unfit:'呼吸道疾病者不適合近阿蘇火山口（商品頁明示）；黑川只散策不過癮想住一晚的人',links:[{label:'KKday 阿蘇黑川／熊本城團（商品 175701）',url:'https://www.kkday.com/zh-tw/product/175701-kyushu-day-tour-aso-nakadake-volcano-kusasenri-kumamoto-castle-kurokawa-onsen-hakata-japan'}]},
 {n:'長崎一日遊：哥拉巴園＋中華街＋稻佐山（Klook／KKday 比較）',route:'nagasaki',area:'福岡出發・長崎',price:'KKday NT$3,072 起／人；Klook 以下訂頁為準',platform:'Klook／KKday',d:'長崎一天來回很拚，兩家走法完全不同：Klook 是白天團（07:50–17:30）走哥拉巴園＋新地中華街＋路面電車，但導遊只有英語／韓語；KKday 是午后團（13:00–22:20）走原爆資料館＋和平公園＋稻佐山夜景，中文導覽、含纜車。不懂英文又想看夜景選 KKday，想白天逛完早回選 Klook。',stops:'Klook：哥拉巴園→大浦天主堂一帶→新地中華街→眼鏡橋／和平公園（電車自助段）；KKday：原爆資料館→和平公園→哥拉巴園・大浦天主堂→稻佐山夜景',meet:'Klook 07:50 出發（集合以下訂頁為準）；KKday 12:50 集合、13:00 出發：JR 博多站筑紫口 LAWSON 前，約 22:20 回博多站',lang:'Klook：英語／韓語（無中文）；KKday：中文／日文',transport:'含電車／纜車：Klook 含哥拉巴園門票＋路面電車一日券，原爆資料館門票另計；KKday 含原爆資料館門票＋稻佐山往返纜車；兩者皆不含遊船（軍艦島船需另訂）',guarantee:'Klook：1 人成團；KKday：最少 6 人成團',cancel:'Klook：24 小時前免費取消；KKday：11 天前免費取消，之後依天數收手續費',fit:'想一天看長崎精華＋夜景、能接受晚回的人（KKday）',unfit:'隔天早起、怕晚回的人；只會中文又選 Klook 的人（導遊無中文）',links:[{label:'Klook 長崎白天團（活動 231128）',url:'https://www.klook.com/zh-TW/activity/231128-nagasaki-glover-garden-shinchi-chinatown-day-trip-with-tram-ride/?aid=1054'},{label:'KKday 長崎夜景團（商品 152195）',url:'https://www.kkday.com/zh-tw/product/152195-nagasaki-tour-saga-yutoku-inari-shrine-fukuoka-japan'}]},
 {n:'北九州一日遊：唐戶市場＋門司港＋皿倉山夜景（Klook）',route:'kitakyushu',area:'福岡出發・北九州／下關',price:'NT$1,444 起／人',platform:'Klook',d:'晚出發、看夜景收尾的北九州團：唐戶市場吃海鮮、門司港懷舊區散步、元乃隅神社紅鳥居，最後上皿倉山看「百億夜景」。二月是冬令時間 10:00 出發、約 22:00 回。KKday 目前未查到同路線確切商品頁，請在 KKday 站內搜尋關鍵字「北九州 門司港 唐戶市場」再比價，不要用來路不明的連結。',stops:'關門大橋（車覽）→ 唐戶市場（約 1 小時，休業改門司港）→ 門司港懷舊區 → 元乃隅神社（約 1 小時）→ 皿倉山（約 1.5 小時）',meet:'冬季（10/1–4/30）10:00 出發：羅森 福岡東方飯店前；夏季 12:00 出發；約 22:00 回程',lang:'中文／英語導遊',transport:'含渡輪體驗感的海峽行程但以專車為主；皿倉山纜車 ¥1,230 不含需自費，停運改赤間神宮或小倉城；不含列車',guarantee:'出團 1–49 人、立即確認',cancel:'出發前 24 小時前可免費取消',fit:'想吃唐戶海鮮＋看夜景',unfit:'怕晚回',links:[{label:'Klook 北九州團（活動 158362）',url:'https://www.klook.com/zh-TW/activity/158362-kyushu-tour-fukuoka-to-shimonoseki-day-trip-motonosumi-shrine-kok/?clickId=d3436353c2&spm=Activity.YouMayAlsoLike::::Activity_LIST'}]},
 {n:'糸島一日遊：白絲瀑布＋二見浦＋森林咖啡（KKday／Klook）',route:'itoshima',area:'福岡出發・糸島',price:'KKday HK$436 起／人；Klook NT$1,440 起／人',platform:'KKday／Klook',d:'糸島景點分散、巴士班次少，跟團是最省事的去法。KKday 固定線走白絲瀑布、森林咖啡、燒海鮮午餐、花鹽布丁與二見浦，冬季還有限定草莓吃到飽線（團費已含採莓）。Klook 線則把雷山千如寺、宮地嶽神社與柳川遊船選項包進來，想順便搶宮地嶽光之道的人可考慮。',stops:'KKday：白絲瀑布→森林咖啡→濱燒海鮮午餐→又一鹽花鹽布丁／UOVO→櫻井二見浦夫婦岩→椰子樹鞦韆；Klook：雷山千如寺＋糸島海岸（方案不同）',meet:'KKday 08:50 集合、09:00 出發：LAWSON 福岡東方飯店店，約 19:00 回博多站筑紫口；Klook 以下訂頁為準',lang:'KKday：廣東話／普通話／英語；Klook：中文／英語',transport:'不含遊船／列車（全程專車）；KKday 午餐、咖啡、甜點自費，冬季草莓線採莓已含',guarantee:'KKday：最少 7 人成團，頁面標示每日出團；Klook：湊團（以下訂頁為準）',cancel:'KKday：出發前 2 天前免費取消；Klook：以下訂頁為準',fit:'不想自駕又想一天跑完糸島山與海的人、二月想採甘王草莓的人',unfit:'想在糸島慢慢待咖啡廳、自己決定停留時間的人（改包車）',links:[{label:'KKday 糸島團（商品 285427）',url:'https://www.kkday.com/zh-hk/product/285427'},{label:'Klook 糸島＋柳川團（活動 160366）',url:'https://www.klook.com/zh-TW/activity/160366-yanagawa-and-itoshima-scenic-day-tour/'}]},
 {n:'福岡包車一日遊 10 小時',route:'charter',area:'福岡市內接送・九州自訂',price:'Klook NT$12,925 起／台；KKday NT$18,224 起／台',platform:'Klook／KKday 包車',d:'不想被拼團綁住就包一台車：14 座海獅，10 小時、300 公里內自訂路線，飯店接送。適合把糸島、太宰府＋柳川、或熊本客製成一條線。司機不下車陪逛、不是導遊，這點先講清楚。',stops:'自訂，範例：飯店→太宰府→柳川→回飯店；或飯店→糸島牡蠣小屋→二見浦夕陽→回飯店（下訂後給客服確認路線）',meet:'飯店門口接送，出發時間自訂（多為 08:00–10:00 出發，服務至 20:00–22:00 前）',lang:'司機中文／日文（Klook 可選中文、英文、日語司機，依供應商安排）',transport:'不含門票／遊船／列車票（全部自理）；含車資、油費、過路費、停車費依方案，超時費另計（約 ¥5,000–10,000／小時）',guarantee:'私人團，無成團問題；訂單約 24 小時內確認',cancel:'KKday：出發前 4 天前免費取消；Klook：7 天前免費取消的包車方案亦有，依所選商品頁為準',fit:'長輩多、想自己決定停留與集合時間的人',unfit:'想要導遊全程講解的人（包車只有司機，需講解改跟團）',links:[{label:'Klook 九州包車（活動 215220）',url:'https://www.klook.com/zh-TW/activity/215220-kyushu-full-day-private-custom-travel-experience/'},{label:'KKday 福岡包車（商品 144560）',url:'https://www.kkday.com/zh-tw/product/144560'}]}
];

TOURS.push(
 {n:'軍艦島上陸巡遊（長崎・やまさ海運）',route:'nagasaki',area:'長崎港大波止出發・端島',price:'大人合計 ¥5,350／人（¥4,700＋設施使用料 ¥650）（2026-12-11 查證，出發前以官方為準）',platform:'やまさ海運（自助預約）',warn:'天氣限制：風速逾 5m/s 或浪高逾 0.5m 就禁上陸（改周遊），冬季欠航率較高，出發前查官網運航狀況。',d:'世界遺產端島登島＋環島巡遊，2 月遊客少、拍照好；這不是福岡出發的拼團，是自己到長崎港搭船。',stops:'長崎港大波止 → 軍艦島（端島）上陸＋環島巡遊，約 150 分；每天 9:00／13:00 兩班',meet:'長崎港大波止集合登船；博多 JR 特急約 2 小時到長崎站，路面電車到大波止站步行約 5 分',lang:'未查證（官網票價頁未標示中文導覽）',transport:'不含博多—長崎交通；船票事前預約制，須簽誓約書',guarantee:'事前預約制；天候不佳禁上陸改周遊或欠航',cancel:'取消與欠航處理以官方預約頁為準',links:[{label:'官方票價・預約頁',url:'https://www.yamasa-kaiun.net/price'}]}
);

/* ---------- 更多特殊點：一日遊卡（2026-12-12 查證；自助前往，價格出發前以官方為準） ---------- */
TOURS.push(
 {n:'柳川雛祭り「さげもんめぐり」（自助）',route:'dazaifu',area:'柳川',price:'參觀免費、一部設施收費（2026-12-12 查證，出發前以官方為準）',platform:'自助前往',warn:'2027 年日程尚未公布（2026 年為 2/11–4/3）；2 月中下旬掘割水落ち期間川下り航程會縮短。',d:'全城吊滿手作さげもん吊飾的雛祭，可與太宰府排同一天。',stops:'西鐵柳川站 → 市內各所さげもん展示（觀光案內所：沖端町 35）→ 川下り',meet:'無集合：博多站地鐵約 5 分至西鐵福岡（天神）站，轉西鐵天神大牟田線約 50 分至西鐵柳川站',lang:'自助前往，無導遊',transport:'不含川下り船票；約 10:00–17:00（各設施不同）',guarantee:'自助行程，無成團問題',cancel:'無訂單，無取消問題',links:[{label:'官方觀光頁',url:'https://www.yanagawa-net.com/'}]},
 {n:'祐徳稲荷神社（自助）',route:'saga',area:'佐賀・鹿島',price:'境內自由，博物館大人 300 円、日本庭園 200 円（2026-12-12 查證，出發前以官方為準）',platform:'自助前往',d:'日本三大稻荷之一，總漆塗社殿被稱「鎮西日光」，奧之院參道約 600 尊神像。',stops:'肥前鹿島站 → 祐徳巴士約 10 分 → 祐徳稲荷神社（預留 1.5–2 小時）',meet:'無集合：JR 博多站特急約 1 小時至肥前鹿島站，轉祐徳巴士「祐徳神社前」下車',lang:'自助前往，無導遊',transport:'不含 JR 與巴士票；社務所受付 8:30–16:30',guarantee:'自助行程，無成團問題',cancel:'無訂單，無取消問題',links:[{label:'官方網站',url:'https://www.yutokusan.jp/'}]},
 {n:'九重“夢”大吊橋（自助）',route:'yufuin',area:'大分・九重',price:'中學生以上 1,000 円、小學生 500 円（2027-01-01 起改定）（2026-12-12 查證，出發前以官方為準）',platform:'自助前往',warn:'強風、濃霧、大雪注意報等會入場限制或關閉；公共交通班次少，建議自駕或跟一日團。',d:'標高 777m、日本最高步行吊橋，橋上看震動之瀑，冬季可能有雪景。',stops:'豐後中村站 → 九重町社區巴士約 25 分「大吊橋中村口」→ 九重夢大吊橋',meet:'無集合：JR 久大本線豐後中村站轉社區巴士；或福岡高速巴士至九重 IC 轉社區巴士',lang:'自助前往，無導遊',transport:'不含交通票；2 月 8:30–17:00（售票至 16:30）',guarantee:'自助行程，無成團問題',cancel:'無訂單，無取消問題',links:[{label:'官方網站',url:'https://www.yumeooturihashi.com/'}]},
 {n:'稻佐山展望台・長崎纜車（自助）',route:'nagasaki',area:'長崎',price:'纜車來回大人 1,900 円、小學生 950 円（2026-12-12 查證，出發前以官方為準）',platform:'自助前往',warn:'夜景看完回博多很晚，當日來回須先查 JR 末班車，或改為長崎住宿一晚；傍晚後纜車排隊時間長。',d:'「千萬美元夜景」，標高 333m 山頂 360 度俯瞰長崎港與市街。',stops:'長崎站前巴士約 6 分「ロープウェイ前」→ 步行約 3 分 → 纜車上山看夜景',meet:'無集合：JR 長崎站前搭巴士前往纜車站',lang:'自助前往，無導遊',transport:'不含纜車票；纜車・展望台 9:00–22:00（上行末班 21:00）',guarantee:'自助行程，無成團問題',cancel:'無訂單，無取消問題',links:[{label:'官方網站',url:'https://inasayama.info/'}]},
 {n:'黒川温泉「入湯手形」露天風呂めぐり（需住宿）',route:'kumamoto',area:'熊本・南小國町',price:'入湯手形大人 1,500 円／兒童 700 円；高速巴士單程 4,000 円（2026-12-12 查證，出發前以官方為準）',platform:'自助前往',warn:'需住宿：博多出發首班 9:53→12:29 抵達、回程最晚班次約 14:00，當日來回只剩約 1.5 小時不切實際；巴士須前一天前預約。',d:'一張木牌手形任選 25 處旅館露天風呂泡 3 處。',stops:'博多巴士總站 → 高速巴士約 3 小時 → 黒川温泉（住一晚，入湯手形泡 3 處）',meet:'博多巴士總站搭高速巴士（座位指定・要預約，1 天 3 往復）',lang:'自助前往，無導遊',transport:'不含巴士票與入湯手形；日歸入浴一般 8:30–21:00（各旅館不同）',guarantee:'巴士座位指定，須前一天前預約',cancel:'巴士取消規則以預約頁為準',links:[{label:'官方入湯手形頁',url:'https://kurokawaonsen.or.jp/tegata/'}]}
);


function tourCard(t){
  var links=t.links.map(function(l){return '<a class="btn sm" target="_blank" rel="noopener" href="'+l.url+'">'+l.label+'</a>';}).join('');
  return '<article class="card" data-troute="'+t.route+'"><div class="head"><h3>'+t.n+'</h3><span class="area">'+t.area+'</span></div>'
   +'<div><span class="tag">'+TOURLABEL[t.route]+'</span><span class="tag '+(t.platform.indexOf('KKday')>=0&&t.platform.indexOf('Klook')<0?'kkday':'klook')+'">'+t.platform+'</span>'+'</div>'
   +warnHtml(t)+'<div class="tour-price">'+t.price+' <small>參考價・以下訂頁為準</small></div>'
   +'<p class="desc">'+brief(t.d,true)+'</p>'
   +closedHtml(t.n)
   +'<div class="tour-facts">'
   +'<div class="tf"><b>路線：</b>'+cleanNote(t.stops)+'</div>'
   +'<div class="tf"><b>集合：</b>'+cleanNote(t.meet)+'</div>'
   +'<div class="tf"><b>導遊語言：</b>'+cleanNote(t.lang)+'</div>'
   +'<div class="tf"><b>遊船／列車：</b>'+cleanNote(t.transport)+'</div>'
   +'<div class="tf"><b>成團・取消：</b>'+cleanNote(t.guarantee)+'；'+cleanNote(t.cancel)+'</div>'
   +'</div>'
   +'<div class="links">'+links+'</div></article>';
}
document.getElementById('tourCards').innerHTML=TOURS.map(tourCard).join('');
function applyTourFilter(f){
  var shown=0;
  document.querySelectorAll('#tourCards .card').forEach(function(card){
    var ok=(f==='all'||card.dataset.troute===f);
    card.classList.toggle('hidden',!ok); if(ok)shown++;
  });
  document.getElementById('tourCount').textContent=(f==='all'?'全部共 ':'此路線共 ')+shown+' 團';
  document.getElementById('tourEmpty').classList.toggle('hidden',shown>0);
}
document.querySelectorAll('.tour-chip').forEach(function(ch){
  ch.addEventListener('click',function(){
    document.querySelectorAll('.tour-chip').forEach(function(x){x.setAttribute('aria-pressed','false')});
    ch.setAttribute('aria-pressed','true');
    applyTourFilter(ch.dataset.t);
  });
});
applyTourFilter('all');
/* chains render + filter */
var CHAINLABEL={foodchain:'連鎖餐飲',konbini:'超商',market:'超市・折扣',dept:'百貨・商場',life:'電器・生活',drug:'藥妝',anime:'ANIME・IP',maid:'女僕咖啡廳',limited:'期間限定'};
function chainCard(c){
  var MBCHAIN={'7-Eleven セブンイレブン':'seven','LAWSON ローソン':'lawson','FamilyMart ファミリーマート':'familymart','ドン・キホーテ Don Quijote 唐吉訶德':'donki','LOPIA ロピア 博多 Yodobashi 店':'lopia','業務スーパー Gyomu Super':'gyomu'};
  var mbBtn=MBCHAIN[c.n]?'<button type="button" class="btn sm" onclick="goMustBuy(\''+MBCHAIN[c.n]+'\')">必買清單</button>':'';
  return '<article class="card" data-hcat="'+c.cat+'"><div class="head"><h3>'+c.n+'</h3><span class="area">'+c.area+'</span></div>'
   +'<div><span class="tag">'+CHAINLABEL[c.cat]+'</span>'+(c.limited?'<span class="tag rose">'+c.limited+'</span>':'')+'</div>'
   +warnHtml(c)+'<p class="desc">'+brief(c.d,!!c.info)+'</p>'
   +closedHtml(c.n)+infoHtml(c)
   +(c.must&&cleanNote(c.must)?'<div class="must">推薦：'+cleanNote(c.must)+'</div>':'')
   +'<div class="trans">'+(c.tip&&cleanNote(c.tip)?cleanNote(c.tip)+'<br>':'')+'從博多約 '+c.mins+' 分</div>'
   +'<div class="links">'+mbBtn+linkHtml(c)+'<a class="btn sm ghost" target="_blank" rel="noopener" href="'+gDir(c.dir||(c.n+' 福岡'))+'">Google 路線</a>'
   +'<a class="btn sm ghost" target="_blank" rel="noopener" href="'+gSearch(c.dir||(c.n+' 福岡'))+'">地圖位置</a></div></article>';
}

/* ---------- 挖寶・選物・古著 ---------- */
var DIGLABEL={zakka:'生活雜貨・選物',fashion:'日系服飾品牌',vintage:'二手古著',used:'中古挖寶',rare:'稀奇選物'};
var DIGS=[
 {n:'BBB POTTERS（藥院）',cat:'zakka',area:'藥院',mins:14,d:'藥院的生活選物店，兩層樓：陶瓷餐具、玻璃器皿、廚房小物與織品，以耐看耐用為選品原則，附設咖啡。地址：福岡市中央區藥院 1-8-8 1F・2F，11:00–19:00，地鐵藥院大通站步行約 3 分。',must:'慢慢挖廚房小物與器皿，適合找竹編、木工類生活小物',tip:'價格帶：小物數百日圓起，器皿數千日圓；店休日每月在官網公布'},
 {n:'MoMA Design Store 福岡',cat:'zakka',area:'天神 ONE FUKUOKA BLDG. 2F',mins:12,d:'2026 年 4 月進駐、九州首間，約 800 種生活雜貨，草間彌生、奈良美智聯名周邊，還有福岡限定櫻坂 AZUL 聯名曲奇罐。地址：天神 1-11-1 ONE FUKUOKA BLDG. 2F，平日 11:00–20:00、土日祝 10:00–20:00，地鐵天神站直結。',must:'福岡限定商品與藝術家聯名小物，送禮不出錯',tip:'價格帶：小物 ¥1,000 前後起；與中川政七商店同棟可一起逛'},
 {n:'中川政七商店 福岡天神店',cat:'zakka',area:'天神 ONE FUKUOKA BLDG. 3F',mins:12,d:'1716 年創業的奈良工藝生活雜貨老舖，九州最大旗艦店：竹編、木工、陶器、織物等傳統工藝生活用品，適合找竹編小物與送禮。地址：天神 1-11-1 ONE FUKUOKA BLDG. 3F，平日 11:00–20:00、土日祝 10:00–20:00。',must:'竹編與織物小物、九州工藝企劃商品',tip:'價格帶：小物 ¥1,000 前後起，工藝品數千日圓；與 MoMA 同棟'},
 {n:'天神地下街平價雜貨（Natural Kitchen・salut!）',cat:'zakka',area:'天神地下街',mins:12,d:'平價日系雜貨挖寶區：Natural Kitchen（1 番街）以 100 日圓均一為主、每月大量上新，salut!（東 2 番街 320 號）主打平價家居雜貨與小家具。兩家皆 10:00–20:00，雨天也能慢慢逛。',must:'季節限定小物售完為止，看到喜歡的先拿',tip:'價格帶：¥100–2,000 為主；地下街 2 月有 1 天休業日，日期未公布'},
 {n:'3COINS+plus mina 天神店',cat:'zakka',area:'mina 天神 B1F',mins:12,d:'300 日圓均一價起的生活雜貨，plus 店型品項更齊：收納、廚房、旅行小物與飾品。地址：天神 4-3-8 mina 天神 B1F，10:00–21:00，地鐵天神站步行約 3 分。',must:'旅行收納與手機周邊，補貨順便挖寶',tip:'價格帶：¥300 起，部分商品 ¥500–1,500'},
 {n:'Afternoon Tea LIVING 大丸福岡天神店',cat:'zakka',area:'大丸福岡天神 本館 3F',mins:12,d:'日系生活雜貨：餐具、織品、香氛與季節雜貨，質感比平價雜貨高一階，適合挑送禮小物。地址：天神 1-4-1 大丸福岡天神店 本館 3F，10:00–19:00。',must:'季節限定餐具與織品',tip:'價格帶：小物 ¥1,000 前後起；同館有 TEAROOM 可休息'},
 {n:'mina 天神（UNIQLO・GU）',cat:'fashion',area:'天神 4-3-8',mins:12,d:'九州規模最大的 UNIQLO（1–2F，含 RE.UNIQLO STUDIO）與九州唯一全系列的 GU（3F），同棟還有 Theory、PLST 與 Loft，地下 1 樓到屋頂共 9 層、直通天神地下街。UNIQLO／GU 皆 10:00–20:00，地鐵天神站步行約 3 分。',must:'發熱衣與冬季外套補貨，GU 全系列一次看齊',tip:'價格帶：UNIQLO／GU 一般售價；免稅櫃檯尖峰要排隊'},
 {n:'BEAMS 福岡（PARCO 新館）',cat:'fashion',area:'福岡 PARCO 新館 1–2F',mins:12,d:'日系選貨代表：1F 是 BEAMS F、Brilla per il gusto、Demi-Luxe BEAMS，2F 是 BEAMS、BEAMS PLUS、BEAMS BOY、Ray BEAMS。地址：天神 2-11-1 福岡 PARCO 新館 1–2F，10:00–20:30',must:'BEAMS 原創單品與日本限定聯名',tip:'價格帶：中高價位，T 恤數千日圓起'},
 {n:'UNITED ARROWS 福岡店（VIORO）',cat:'fashion',area:'天神 VIORO B1・1F',mins:12,d:'大人感日系選貨：男女裝與自有品牌，2026 年秋天完成改裝。地址：天神 2-10-3 VIORO B1・1F，10:00–20:00，西鐵福岡（天神）站步行約 1 分。',must:'質感基本款與日本品牌選貨',tip:'價格帶：中高價位；VIORO 將改裝為 AMU PLAZA 天神，出發前查公告'},
 {n:'JOURNAL STANDARD 福岡店（PARCO）',cat:'fashion',area:'福岡 PARCO 1–2F',mins:12,d:'休閒日系選貨：1F 女裝、2F 男裝，自有品牌與進口選貨並行。地址：天神 2-11-1 福岡 PARCO 1F（女）・2F（男），10:00–20:30。PARCO 營業至 2027/2/28。',must:'日常休閒單品，價格比 BEAMS 親切一點',tip:'價格帶：中價位，T 恤數千日圓起'},
 {n:'SHIPS アミュプラザ博多店',cat:'fashion',area:'JR 博多 City 3F',mins:5,d:'博多站內的 SHIPS 男女裝，住博多這邊不用跑天神就能逛。地址：博多站中央街 1-1 JR 博多シティ 3F，10:00–20:00。',must:'通勤休閒基本款，博多地區的選貨店',tip:'價格帶：中價位'},
 {n:'TOMORROWLAND ソラリアプラザ店',cat:'fashion',area:'Solaria Plaza 1F',mins:12,d:'女裝為主的日系選貨：Ballsey、MACPHEE、DES PRÉS 等自有品牌。地址：天神 2-2-43 ソラリアプラザ 1F，平日 11:00–20:00、土日祝 10:00–20:00。',must:'質感女裝與針織單品',tip:'價格帶：中高價位'},
 {n:'大名巷弄獨立服飾選貨店',cat:'fashion',area:'大名',mins:14,d:'大名巷弄裡散布獨立服飾選貨店，每一家風格都不同，適合慢慢逛、慢慢挖；和古著店同一區，排半天一起走。',must:'不設目標地逛，看到喜歡的店就進去',tip:'價格帶：各店不同；公休日各店不同，出發前查官方 IG'},
 {n:'LAKOLE キャナルシティ博多店',cat:'fashion',area:'Canal City 東館 2F/3F',mins:5,dir:'LAKOLE キャナルシティ博多 福岡市博多区祇園町9-2',src:'日系休閒品牌推薦',kw:'LAKOLE ラコレ Adastria 日系休閒 生活雜貨 キャナルシティ',d:'Adastria 旗下生活感休閒品牌，2026/9/4 開幕、品牌最大級約 500 坪兩層樓：2F 女裝／生活雜貨／食品、3F 男裝／生活雜貨，免稅店。地址：博多區祇園町 9-2 Canal City 博多東館 2F/3F，10:00–21:00。晚上回飯店前順路逛最方便。',must:'生活雜貨與日常服飾一起挖，雜貨 ¥300 起',tip:'價格帶：服飾單品約 ¥2,000–¥8,000、生活雜貨 ¥300 起；免稅門檻約 ¥5,000 起，依店內標示'},
 {n:'niko and... キャナルシティ博多店',cat:'fashion',area:'Canal City 東館 1F',mins:5,dir:'niko and キャナルシティ博多 福岡市博多区祇園町9-2',src:'日系休閒品牌推薦',kw:'niko ニコアンド Adastria 日系休閒 雜貨 キャナルシティ',d:'Adastria 旗下男女裝加雜貨的生活風格店，免稅店。地址：博多區祇園町 9-2 Canal City 博多東館 1F，10:00–21:00，和 LAKOLE 同一棟一次逛完。另有ららぽーと福岡 1F 店。',must:'男女裝、家具雜貨與聯名小物',tip:'價格帶：單品約 ¥2,000–¥8,000；免稅門檻約 ¥5,000 起，依店內標示'},
 {n:'HARE 福岡パルコ店',cat:'fashion',area:'福岡 PARCO 新館 3F',mins:12,dir:'HARE 福岡パルコ 福岡市中央区天神2-11-1',src:'日系休閒品牌推薦',kw:'HARE ハレ Adastria 日系休閒 福岡パルコ PARCO 最後一週',d:'Adastria 旗下都會休閒，男女裝都有，免稅店。地址：天神 2-11-1 福岡 PARCO 新館 3F，10:00–20:30，地鐵天神站步行約 3 分',must:'都會感休閒單品，PARCO 最後一週順便逛整棟',tip:'價格帶：單品約 ¥3,000–¥8,000；免稅門檻約 ¥5,000 起，依店內標示'},
 {n:'HARE ソラリアプラザ店',cat:'fashion',area:'Solaria Plaza 3F',mins:12,dir:'HARE ソラリアプラザ 福岡市中央区天神2-2-43',src:'日系休閒品牌推薦',kw:'HARE ハレ Adastria 日系休閒 ソラリアプラザ 女裝',d:'2025/5/2 開幕、九州首間 HARE 女裝單獨店。地址：天神 2-2-43 Solaria Plaza 3F，平日 11:00–20:00、土日祝 10:00–20:00。注意平日 11 點才開，早上先逛別的；同棟還有 LOWRYS FARM、DOORS 一次逛完。',must:'女裝單獨店，款式比 PARCO 店集中',tip:'價格帶：單品約 ¥3,000–¥8,000；免稅依店內標示'},
 {n:'GLOBAL WORK キャナルシティ博多店',cat:'fashion',area:'Canal City 東館 2F/3F',mins:5,dir:'GLOBAL WORK キャナルシティ博多 福岡市博多区祇園町9-2',src:'日系休閒品牌推薦',kw:'GLOBAL WORK グローバルワーク Adastria 日系休閒 キャナルシティ',d:'Adastria 旗下基本款休閒，和 LAKOLE 同在東館 2F/3F、2026/9/4 同日開幕，約 398 坪兩層樓，免稅店。地址：博多區祇園町 9-2 Canal City 博多東館 2F/3F，10:00–21:00。男女裝加童裝，價格比 HARE 親切，適合全團一起補基本款。',must:'平價基本款與機能外套，全團都好買',tip:'價格帶：單品約 ¥2,000–¥6,000；免稅門檻約 ¥5,000 起，依店內標示'},
 {n:'LOWRYS FARM ソラリアプラザ店',cat:'fashion',area:'Solaria Plaza 5F',mins:12,dir:'LOWRYS FARM ソラリアプラザ 福岡市中央区天神2-2-43',src:'日系休閒品牌推薦',kw:'LOWRYS FARM ローリーズファーム Adastria 日系休閒 女裝 ソラリア',d:'Adastria 旗下女裝休閒，和 HARE 同風格路線。地址：天神 2-2-43 Solaria Plaza 5F，平日 11:00–20:00、土日祝 10:00–20:00。另有アミュエスト博多 B1F 店（10:00–20:00、週六至 21:00），住博多這邊也逛得到。',must:'女裝日常單品，Solaria 一次逛多家',tip:'價格帶：單品約 ¥2,000–¥6,000；免稅依店內標示'},
 {n:'studio CLIP ゆめタウン博多店',cat:'fashion',area:'ゆめタウン博多 1F',mins:25,dir:'studio CLIP ゆめタウン博多 福岡市東区東浜1-1-1',src:'日系休閒品牌推薦',kw:'studio CLIP スタディオクリップ Adastria 日系休閒 生活雜貨 ゆめタウン博多',d:'Adastria 旗下生活感女裝加雜貨，和 niko and...、LAKOLE 同一味。福岡市內查證到的是ゆめタウン博多 1F 店（東區東浜 1-1-1），從博多站搭巴士約 20 分；營業時間官方與商場說法不一，出發前再確認官方公告。同商場還有 Green Parks，可一次逛兩家；天神・博多市中心沒有分店。',must:'生活雜貨與寬鬆女裝，和 Green Parks 一起逛',tip:'價格帶：單品約 ¥2,000–¥6,000、雜貨小物平價；時間出發前確認'},
 {n:'RAGEBLUE キャナルシティ博多店',cat:'fashion',area:'Canal City 北館 2F',mins:5,dir:'RAGEBLUE キャナルシティ博多 福岡市博多区住吉1-2-1',src:'日系休閒品牌推薦',kw:'RAGEBLUE レイジブルー Adastria 日系休閒 男裝 キャナルシティ',d:'Adastria 旗下男裝休閒，街頭感比 HARE 強一點。地址：博多區住吉 1-2-1 Canal City 博多北館 2F，10:00–21:00。和 LAKOLE、niko and...、GLOBAL WORK 同一晚逛完。',must:'男裝街頭休閒，價格親切',tip:'價格帶：單品約 ¥2,000–¥6,000；免稅依店內標示'},
 {n:'Heather ソラリアプラザ店',cat:'fashion',area:'Solaria Plaza 5F',mins:12,dir:'Heather ソラリアプラザ 福岡市中央区天神2-2-43',src:'日系休閒品牌推薦',kw:'Heather ヘザー Adastria 日系休閒 女裝 ソラリア',d:'Adastria 旗下年輕女裝，甜美休閒路線。地址：天神 2-2-43 Solaria Plaza 5F，平日 11:00–20:00、土日祝 10:00–20:00，和 LOWRYS FARM 同樓層一次逛。',must:'年輕女裝單品與配件',tip:'價格帶：單品約 ¥2,000–¥5,000；免稅依店內標示'},
 {n:'JEANASIS ソラリアプラザ店',cat:'fashion',area:'Solaria Plaza 4F',mins:12,dir:'JEANASIS ソラリアプラザ 福岡市中央区天神2-2-43',src:'日系休閒品牌推薦',kw:'JEANASIS ジーナシス Adastria 日系休閒 女裝 ソラリア',d:'Adastria 旗下女裝，俐落中性休閒。地址：天神 2-2-43 Solaria Plaza 4F，平日 11:00–20:00、土日祝 10:00–20:00。另有アミュエスト博多 B1F 店（10:00–20:00、週六至 21:00），博多站也逛得到。',must:'中性俐落女裝，Solaria 與博多站都有店',tip:'價格帶：單品約 ¥2,500–¥6,000；免稅依店內標示'},
 {n:'AMERICAN HOLIC マークイズ福岡ももち店',cat:'fashion',area:'MARK IS 福岡ももち 1F',mins:30,dir:'AMERICAN HOLIC マークイズ福岡ももち 福岡市中央区地行浜2-2-1',src:'日系休閒品牌推薦',kw:'AMERICAN HOLIC アメリカンホリック STRIPE INTERNATIONAL 日系休閒 女裝 ももち',d:'STRIPE INTERNATIONAL 旗下的平價女裝，風格接近的日系日常休閒路線。地址：中央區地行浜 2-2-1 MARK IS 福岡ももち 1F，10:00–21:00，從博多搭地鐵到唐人町站再步行、或巴士直達約 30 分，可和福岡塔・百道濱排同一天。另有レイリア大橋 1F 店（南區大橋 1-5-1，10:00–21:00）。',must:'平價日常女裝，和百道濱排同一天',tip:'價格帶：單品約 ¥1,500–¥4,000；免稅依店內標示'},
 {n:'apart by lowrys ソラリアプラザ店',cat:'fashion',area:'Solaria Plaza 4F',mins:12,dir:'apart by lowrys ソラリアプラザ 福岡市中央区天神2-2-43',src:'日系休閒品牌推薦',kw:'apart by lowrys アパートバイローリーズ Adastria 日系休閒 女裝 ソラリア',d:'Adastria 旗下女裝（官方店鋪名 A part by），大人感日常休閒。地址：天神 2-2-43 Solaria Plaza 4F，平日 11:00–20:00、土日祝 10:00–20:00，和 JEANASIS 同樓層。',must:'質感日常女裝，Solaria 順路逛',tip:'價格帶：單品約 ¥3,000–¥7,000；免稅依店內標示'},
 {n:'BAYFLOW ららぽーと福岡店',cat:'fashion',area:'ららぽーと福岡 1F',mins:25,dir:'BAYFLOW ららぽーと福岡 福岡市博多区那珂6-23-1',src:'日系休閒品牌推薦',kw:'BAYFLOW ベイフロー Adastria 日系休閒 ららぽーと福岡',d:'Adastria 旗下西海岸風休閒，男女裝加雜貨。地址：博多區那珂 6-23-1 ららぽーと福岡 1F，10:00–21:00，從博多站搭巴士約 20 分，去看 ν 鋼彈那天順路逛。另有 MARK IS 福岡ももち 2F 店。',must:'西海岸休閒風，和鋼彈行程同一天',tip:'價格帶：單品約 ¥2,500–¥7,000；免稅依店內標示'},
 {n:'URBAN RESEARCH 福岡パルコ店',cat:'fashion',area:'福岡 PARCO 3F',mins:12,dir:'URBAN RESEARCH 福岡パルコ 福岡市中央区天神2-11-1',src:'日系休閒品牌推薦',kw:'URBAN RESEARCH アーバンリサーチ 日系休閒 選貨店 福岡パルコ PARCO 最後一週',d:'日系選貨大手，男女裝與自有品牌，官方標示不定休。地址：天神 2-11-1 福岡 PARCO 3F，10:00–20:30',must:'選貨加自有品牌，PARCO 最後一週必逛',tip:'價格帶：單品約 ¥3,000–¥8,000 起；免稅依店內標示'},
 {n:'URBAN RESEARCH アミュプラザ博多店',cat:'fashion',area:'アミュプラザ博多 4F',mins:5,dir:'URBAN RESEARCH アミュプラザ博多 福岡市博多区博多駅中央街1-1',src:'日系休閒品牌推薦',kw:'URBAN RESEARCH アーバンリサーチ 日系休閒 選貨店 アミュプラザ博多',d:'博多站內的 URBAN RESEARCH，官方標示不定休。地址：博多駅中央街 1-1 アミュプラザ博多 4F，10:00–20:00，博多站直結，博多地區的選貨店之一，轉車空檔就能逛。',must:'不用跑天神，博多站內逛選貨',tip:'價格帶：單品約 ¥3,000–¥8,000 起；免稅依店內標示'},
 {n:'URBAN RESEARCH DOORS ソラリアプラザ天神店',cat:'fashion',area:'Solaria Plaza 3F',mins:12,dir:'URBAN RESEARCH DOORS ソラリアプラザ 福岡市中央区天神2-2-43',src:'日系休閒品牌推薦',kw:'URBAN RESEARCH DOORS ドアーズ 日系休閒 女裝 ソラリア',d:'URBAN RESEARCH 旗下生活感女裝支線，和 niko and... 同一味，官方標示不定休。地址：天神 2-2-43 Solaria Plaza 3F，平日 11:00–20:00、土日祝 10:00–20:00，和 HARE 同樓層。另有アミュプラザ博多 6F 店（10:00–20:00）。',must:'生活感女裝與雜貨，Solaria 一次逛',tip:'價格帶：單品約 ¥3,000–¥7,000；免稅依店內標示'},
 {n:'SENSE OF PLACE 天神地下街店',cat:'fashion',area:'天神地下街 西3番街',mins:12,dir:'SENSE OF PLACE 天神地下街 福岡市中央区天神2丁目',src:'日系休閒品牌推薦',kw:'SENSE OF PLACE センスオブプレイス URBAN RESEARCH 日系休閒 女裝 天神地下街',d:'URBAN RESEARCH 旗下平價女裝支線。地址：天神地下街西 3 番街，10:00–20:00，雨天走地下街順路逛。另有アミュエスト博多 B1F 店（2026/2/27 開幕，10:00–20:00）。注意天神地下街每年 2 月有 1 天休業日、2027 年日期未公布。',must:'平價女裝，地下街雨天順路',tip:'價格帶：單品約 ¥2,000–¥5,000；免稅依店內標示'},
 {n:'KBF ソラリアプラザ福岡店',cat:'fashion',area:'Solaria Plaza 4F',mins:12,dir:'KBF ソラリアプラザ 福岡市中央区天神2-2-43',src:'日系休閒品牌推薦',kw:'KBF ケービーエフ URBAN RESEARCH 日系休閒 女裝 ソラリア',d:'URBAN RESEARCH 旗下女裝，個性休閒路線，官方標示不定休。地址：天神 2-2-43 Solaria Plaza 4F，平日 11:00–20:00、土日祝 10:00–20:00。',must:'個性女裝單品，Solaria 順路逛',tip:'價格帶：單品約 ¥3,000–¥7,000；免稅依店內標示'},
 {n:'FREAK\'S STORE 福岡パルコ店',cat:'fashion',area:'福岡 PARCO 新館 4F',mins:12,dir:'FREAKS STORE 福岡パルコ 福岡市中央区天神2-11-1',src:'日系休閒品牌推薦',kw:'FREAKS STORE フリークスストア 日系休閒 選貨店 福岡パルコ PARCO 最後一週',d:'美式休閒選貨店（Daytona International，非 URBAN RESEARCH 集團），男女裝，免稅店。地址：天神 2-11-1 福岡 PARCO 新館 4F，10:00–20:30。另有アミュプラザ博多 4F 店（10:00–20:00），PARCO 閉館後改逛博多站',must:'美式休閒選貨，PARCO 最後一週逛',tip:'價格帶：單品約 ¥3,000–¥8,000；免稅門檻約 ¥5,000 起，依店內標示'},
 {n:'AZUL by moussy ららぽーと福岡店',cat:'fashion',area:'ららぽーと福岡 2F',mins:25,dir:'AZUL by moussy ららぽーと福岡 福岡市博多区那珂6-23-1',src:'日系休閒品牌推薦',kw:'AZUL アズール moussy 日系休閒 ららぽーと福岡',d:'moussy 姊妹平價線，男女裝休閒。查證到的福岡分店在ららぽーと福岡 2F（博多區那珂 6-23-1，10:00–21:00），去看 ν 鋼彈那天和 BAYFLOW 一起逛。',must:'平價休閒，和鋼彈行程同一天',tip:'價格帶：單品約 ¥2,000–¥6,000；免稅依店內標示'},
 {n:'moussy ソラリアプラザ店',cat:'fashion',area:'Solaria Plaza 4F',mins:12,dir:'MOUSSY ソラリアプラザ 福岡市中央区天神2-2-43',src:'日系休閒品牌推薦',kw:'moussy マウジー 日系休閒 女裝 丹寧 ソラリア',d:'丹寧聞名的女裝品牌，免稅店。地址：天神 2-2-43 Solaria Plaza 4F，平日 11:00–20:00、土日祝 10:00–20:00。另有 Canal City OPA 2F 店（住吉 1-2-22），可順路逛逛。',must:'丹寧褲與女裝單品',tip:'價格帶：單品約 ¥3,000–¥8,000；免稅依店內標示'},
 {n:'SLY ソラリアプラザ店',cat:'fashion',area:'Solaria Plaza 4F',mins:12,dir:'SLY ソラリアプラザ 福岡市中央区天神2-2-43',src:'日系休閒品牌推薦',kw:'SLY スライ 日系休閒 女裝 ソラリア',d:'moussy 同集團女裝，俐落性感休閒，免稅店。地址：天神 2-2-43 Solaria Plaza 4F，平日 11:00–20:00、土日祝 10:00–20:00，和 moussy 同樓層。另有 Canal City OPA 2F 店。',must:'俐落女裝，和 moussy 一起逛',tip:'價格帶：單品約 ¥3,000–¥8,000；免稅依店內標示'},
 {n:'WEGO 福岡パルコ店',cat:'fashion',area:'福岡 PARCO 本館 6F',mins:12,dir:'WEGO 福岡パルコ 福岡市中央区天神2-11-1',src:'日系休閒品牌推薦',kw:'WEGO ウィゴー 日系休閒 古著風 福岡パルコ PARCO 最後一週',d:'年輕人平價休閒加古著風單品，免稅店，官方標示無固定公休日（依設施休館日）。地址：天神 2-11-1 福岡 PARCO 本館 6F，10:00–20:30。另有 Canal City 博多北館 2F 店（10:00–21:00），可順路逛逛',must:'平價年輕單品，PARCO 與 Canal City 都有店',tip:'價格帶：單品約 ¥1,500–¥4,000；免稅依店內標示'},
 {n:'SUPER SPINNS 福岡パルコ店',cat:'fashion',area:'福岡 PARCO 本館 7F',mins:12,dir:'SUPER SPINNS 福岡パルコ 福岡市中央区天神2-11-1',src:'日系休閒品牌推薦',kw:'SPINNS スピンズ 日系休閒 古著 新品 福岡パルコ PARCO 最後一週',d:'新品加古著的年輕休閒店，和古著分類的大名店家不同味，適合想買平價新品的人。地址：天神 2-11-1 福岡 PARCO 本館 7F，10:00–20:30',must:'平價新品加古著混搭',tip:'價格帶：單品約 ¥1,500–¥4,000；免稅依店內標示'},
 {n:'Green Parks ゆめタウン博多店',cat:'fashion',area:'ゆめタウン博多 1F',mins:25,dir:'Green Parks ゆめタウン博多 福岡市東区東浜1-1-1',src:'日系休閒品牌推薦',kw:'Green Parks グリーンパークス STRIPE 日系休閒 女裝 ゆめタウン博多',d:'STRIPE INTERNATIONAL 旗下女裝，日常休閒路線。地址：東區東浜 1-1-1 ゆめタウン博多 1F，10:00–21:00，從博多站搭巴士約 20 分，和 studio CLIP 同商場一次逛兩家。天神・博多市中心沒有分店，排半天去ゆめタウン博多再決定。',must:'日常休閒女裝，和 studio CLIP 一起逛',tip:'價格帶：單品約 ¥2,000–¥5,000；免稅依店內標示'},
 {n:'古着屋 JAM VINTAGE & SELECT 福岡店',cat:'vintage',area:'大名 2-9-5',mins:14,d:'全國 20 店、線上 7 萬件，海外古著國內最大規模。地址：大名 2-9-5 グランドビル 1F，11:00–20:00，地下鐵天神站 1 號出口步行約 2 分（官方說法，實際往大名方向）。',must:'量大好挖，古著新手先來這家建立基準',tip:'價格帶：一般古著數千日圓起，vintage 另計'},
 {n:'西海岸 ANCHOR 大名店',cat:'vintage',area:'大名 1-12-5',mins:14,d:'1982 年福岡創業的老舖，國內屈指的大手古著屋，美國、歐洲、日本買付，商品量豐富。地址：大名 1-12-5 アペゼビル 1F，11:00–20:00。',must:'樂團 Tee、軍裝、皮衣等品類齊全',tip:'價格帶：平價到中價位，量大慢慢翻'},
 {n:'Ace in the Hole（大名）',cat:'vintage',area:'大名 1-15-30',mins:14,d:'歐美選貨的女裝古著與選物店，櫃檯有古董首飾，店內像別的世界。地址：大名 1-15-30 天神 MIEZ ビル 202，11:00–20:00。注意：一彙整站標示 Permanently Closed，但 2026 年古著整理仍列入，訊號衝突，出發前查 IG @aceinthehole_fuk 確認是否還營業。',must:'古董首飾與高品質女裝 vintage',tip:'價格帶：中高價位，一點物為主；營業狀態訊號衝突，先查 IG @aceinthehole_fuk'},
 {n:'AURA Clothing and Antiques（警固）',cat:'vintage',area:'警固 1-5-1',mins:16,d:'中性古著襯衫、洋裝，還有各國搜集來的擺設飾品與古董雜貨，男女童裝都有。地址：警固 1-5-1 SK ビル 101，12:00–20:00，藥院大通站步行約 5 分。',must:'古著加雜貨一起挖，挑獨特小禮物',tip:'價格帶：中價位；不定休，出發前查官方公告'},
 {n:'TWOFACE FUKUOKA',cat:'vintage',area:'大名 1-11-15',mins:14,d:'美式休閒古著：丹寧、大學 Tee、棒球外套、軍裝與工作服，自有復刻支線 THREEFACE。地址：大名 1-11-15，12:00–20:00。',must:'美式休閒與丹寧，男裝為主',tip:'價格帶：中價位，vintage 丹寧另計'},
 {n:'alconne Fukuoka',cat:'vintage',area:'大名 1-2-41',mins:14,d:'頂級歐洲古著：男女裝、軍裝、工作服、風衣，巴黎買付。地址：大名 1-2-41 ツイン西通り 103，13:00–19:00。週二休',must:'歐洲工作服與風衣，偶有挖寶價',tip:'價格帶：1 萬–3 萬日圓為主，偶有 3,000 日圓左右'},
 {n:'TideMark（今泉）',cat:'vintage',area:'今泉 1-16-12',mins:16,d:'1999 年創業的真 vintage 專門店，美國直買付，丹寧與軍裝為中心。地址：今泉 1-16-12，平日 13:00–20:00、土日 12:00–20:00。',must:'認真找 vintage 丹寧與軍裝的人來這家',tip:'價格帶：偏高，vintage 專門店行情'},
 {n:'Favol 天神店（24 小時無人古著）',cat:'vintage',area:'今泉 1-18-20',mins:16,d:'2025 年開幕的 24 小時無人女裝古著店，試衣間自由使用，現金或 PayPay 付款。地址：今泉 1-18-20 クレスト今泉 106。',must:'深夜也能逛，價格透明不用問店員',tip:'價格帶：¥1,000／¥2,000／¥3,000 三種均一價'}
];
function digCard(c){
  return '<article class="card" data-gcat="'+c.cat+'"><div class="head"><h3>'+c.n+'</h3><span class="area">'+c.area+'</span></div>'
   +'<div><span class="tag">'+DIGLABEL[c.cat]+'</span>'+(c.src?'<span class="tag niche">'+c.src+'</span>':'')+'</div>'
   +warnHtml(c)+'<p class="desc">'+brief(c.d,!!c.info)+'</p>'
   +closedHtml(c.n)+infoHtml(c)
   +(c.must&&cleanNote(c.must)?'<div class="must">推薦：'+cleanNote(c.must)+'</div>':'')
   +'<div class="trans">'+(c.tip&&cleanNote(c.tip)?cleanNote(c.tip)+'<br>':'')+'從博多約 '+c.mins+' 分</div>'
   +'<div class="links">'+linkHtml(c)+'<a class="btn sm ghost" target="_blank" rel="noopener" href="'+gDir(c.dir||(c.n+' 福岡'))+'">Google 路線</a>'
   +'<a class="btn sm ghost" target="_blank" rel="noopener" href="'+gSearch(c.dir||(c.n+' 福岡'))+'">地圖位置</a></div></article>';
}
/* ---------- 電視介紹・隱匿挖寶店（2026-12-11 查證：テレビ西日本「ももち浜ストア」お店情報＋各店公開資訊；查不到者明寫未查證） ---------- */
DIGLABEL.tv='電視介紹・隱匿挖寶店';
DIGS.push(
 {n:'365日暮らしを遊ぶ文具&雑貨店 福岡周船寺店',cat:'tv',area:'西區周船寺',mins:55,dir:'365日暮らしを遊ぶ文具雑貨店 福岡周船寺店 福岡市西区大字千里418-1',src:'ももち浜ストア 2023/3/13 介紹',kw:'ももち浜ストア テレビ西日本 隱匿 穴場 路地裏 365日 文具 雜貨 周船寺 波佐見燒',d:'文具與生活雜貨店，テレビ西日本「ももち浜ストア」2023/3/13 中繼介紹過。地址：西區大字千里 418-1（ハローパーク周船寺內），現行營業 10:00–19:00（節目播出時寫 10:00–20:00，已縮短，以官網為準）。播出時介紹的波佐見燒磁吸湯匙約 ¥1,980 起（2023 年價，現價出發前再確認），還有便當盒、廚房小物等慢慢挖。JR 周船寺站步行約 14 分，離市區較遠，排糸島方向那天順路。',must:'波佐見燒小物、文具與廚房雜貨',tip:'價格帶：小物 ¥600–3,000 前後（2023 年播出價）；店休僅 12/31、1/1，另有不定休'},
 {n:'Standard Products 博多バスターミナル店',cat:'tv',area:'博多巴士總站 5F',mins:3,dir:'Standard Products 博多バスターミナル店 博多駅中央街2-1',src:'ももち浜ストア 2023/2/13 介紹',kw:'ももち浜ストア テレビ西日本 隱匿 穴場 Standard Products ダイソー 今治毛巾 博多バスターミナル',d:'DAISO 旗下生活雜貨品牌，ももち浜ストア 2023/2/13 介紹過，就在博多巴士總站 5F，搭車前後最順路。地址：博多駅中央街 2-1 博多バスターミナル 5F，9:00–21:00，無休。播出時餐具 ¥330、今治毛巾 ¥550（2023 年價，現價出發前再確認），質感比一般百圓店高一階，適合補旅行小物與伴手禮。',must:'今治毛巾、餐具與生活小物',tip:'價格帶：¥330 起（2023 年播出價）；可刷卡'},
 {n:"じぇいず J's style & living（大名）",cat:'tv',area:'大名 1-6-13',mins:16,dir:"じぇいず J's style living 福岡市中央区大名1-6-13",src:'ももち浜ストア「路地裏の名店」2019/4/26 介紹',kw:'ももち浜ストア 路地裏の名店 路地裏 隱匿 穴場 じぇいず 大名 赤坂 4坪 雜貨 小石原燒',d:'大名巷弄裡僅約 4 坪（賣場約 13 平方公尺）的講究雜貨店，ももち浜ストア「路地裏の名店」2019/4/26 介紹過，賣小石原燒器皿、吹製玻璃器等工藝小物（播出時小石原燒器 ¥3,024、酒壺 ¥7,560）。地址：中央區大名 1-6-13 1F，地鐵赤坂站步行約 5 分。注意：2019 年播出時 12:00–19:00、週三休；最新介紹停在 2020 年，無近年營業證據，出發前先確認是否還營業，不要直接前往撲空。',must:'小石原燒器皿、玻璃工藝小物',tip:'店面僅約 4 坪；現行營業未查證，先確認再去'},
 {n:'大名・赤坂巷弄散步',cat:'tv',area:'大名・赤坂',mins:15,dir:'福岡市中央区大名 赤坂 巷弄',src:'路地裏散步提醒',kw:'路地裏 隱匿 穴場 大名 赤坂 巷弄 小雜貨店 ももち浜ストア',d:'大名・赤坂巷弄裡有很多 4–5 坪的小雜貨店，沒有招牌、開在二樓或巷弄深處，要慢慢走、慢慢看——這正是ももち浜ストア「路地裏の名店」在拍的福岡。排法：從赤坂站往大名方向鑽巷子，和古著店、獨立選貨店排同一個半天，看到喜歡的門面就進去，不設目標地挖寶。',must:'不設目標地逛巷弄，看到小店就進去',tip:'各店公休日不同、很多只收現金'},
 {n:'POETRY READING',cat:'tv',area:'博多區冷泉町',mins:12,dir:'POETRY READING 福岡市博多区冷泉町10-15',src:'隱匿小店（非節目介紹）',kw:'隱匿 穴場 POETRY READING 冷泉町 生活雜貨 選物 呉服町',d:'冷泉町的生活雜貨選物店，巷弄裡的安靜小店（非電視節目介紹，是同類型的隱匿挖寶補充）。地鐵吳服町站約 304m，離櫛田神社、川端商店街不遠，可排博多舊市街散步順路',must:'生活雜貨與選物小物',tip:'價格帶：依商品而定；付款方式未查證，先備現金'},
 {n:'JIVE CLASSICS',cat:'tv',area:'博多區銀天町・雜餉隈',mins:20,dir:'JIVE CLASSICS 福岡市博多区銀天町2-1-4',src:'隱匿小店（非節目介紹）',kw:'隱匿 穴場 JIVE CLASSICS 銀天町 雜餉隈 家具 雜貨 古著 LP',d:'銀天町的家具、雜貨、古著與黑膠唱片小店，70 年代靈魂樂氛圍（非電視節目介紹，是同類型的隱匿挖寶補充）。地址：博多區銀天町 2-1-4，西鐵雜餉隈站步行約 2 分。注意：營業時間僅聚合網站寫 11:00–20:00、週二・週三休，未經官方確認——出發前再確認官方公告／IG，不要直接前往。',must:'家具、雜貨、古著與 LP 唱片',tip:'營業時間未查證，先確認再去；價格帶依商品而定，先備現金'}
);

DIGS.push(
 {n:'有田ポーセリンパーク 有田焼工房',cat:'zakka',area:'佐賀・有田',mins:100,dir:'有田ポーセリンパーク 佐賀県西松浦郡有田町戸矢乙370-2',src:'體驗・有田燒',kw:'有田燒 有田焼 ポーセリンパーク 拉坯 陶藝 工房 器皿 挖寶',link:'https://www.arita-touki.com/experience',lt:'官方體驗頁',d:'400 年有田燒產地的工房體驗，親手拉坯、成品 1–2 個月後郵寄到台灣；園內有天狗谷古窯復原登窯。',must:'拉坯體驗＋挑有田燒器皿',tip:'下絵付け ¥1,200 起、手拉坯 ¥1,800、拉坯 ¥3,600／件（完全預約制）（2026-12-11 查證，出發前以官方為準）',info:[['地址','佐賀縣西松浦郡有田町戶矢乙 370-2'],['時間','平日 10:00–16:00、六日祝 10:00–16:30；拉坯 10:00／12:00／14:00']]}
);

/* ---------- 稀奇選物＋中古挖寶（2026-12-12 查證；公休換算 2027-02-20–25，查不到寫未查證） ---------- */
Object.assign(CLOSED,{
"ヴィレッジヴァンガード 福岡パルコ店":"不定休（依福岡 PARCO 休館日；PARCO 營業至 2027/2/28），出發前請查官方公告",
"ヴィレッジヴァンガード イオンモール香椎浜店":"不定休（依イオンモール香椎浜休館日），出發前請查官方公告",
"ゴーイングベルボ大名":"週二＋不定休",
"遠藤商店（駄菓子問屋）":"週日・祝日休",
"奥村商店（駄菓子問屋）":"週日・祝日原則休",
"六本松 蔦屋書店":"年中無休",
"福岡天神 蔦屋書店":"不定休（依 ONE FUKUOKA BLDG. 休館日），出發前請查官方公告",
"ブックスキューブリック 箱崎店":"週一・週二・週三休",
"本のあるところ ajiro":"週二休",
"HIGHTIDE STORE FUKUOKA":"不定休，出發前請查官方公告",
"JULIET'S LETTERS":"公休日未查證，出發前請查官方公告",
"雑貨館インキューブ 天神店":"不定休（依ソラリアステージ休館日），出發前請查官方公告",
"まんだらけ 福岡店":"年中無休（12:00 才開）",
"ボークス 福岡ショールーム":"公休日未查證，出發前請查官方公告",
"PLAZA 福岡ソラリアプラザ店":"不定休（依ソラリアプラザ休館日），出發前請查官方公告",
"くらすこと＋書店 本灯社":"週三休",
"ボーダーラインレコーズ福岡店":"無休",
"TICRO MARKET":"年中無休",
"入江書店":"週一休",
"カメラのキタムラ ミーナ天神店":"無休",
"タカチホカメラ 天神店":"年中無休",
"イシバシ楽器 福岡店":"不定休（依福岡 PARCO 休館日；PARCO 營業至 2027/2/28），出發前請查官方公告",
"ドルフィンギターズ 福岡店":"週三休",
"タックルベリー 博多千代店":"年中無休",
"KOMEHYO FUKUOKA TENJIN":"定休日未查證，出發前請查官方公告",
"大黒屋 福岡天神本館":"店休日僅年始",
"ブランドコレクト 福岡天神店":"定休日未查證，出發前請查官方公告",
"カードラボ 福岡天神店":"公休日未查證，出發前請查官方公告",
"Antiques & Repair eel":"週三休",
"古道具のささや":"週一・週二休",
"カルチャーアーツ":"週一・週四休",
"セカンドストリート 福岡天神店":"公休日未查證，出發前請查官方公告",
"スーパーセカンドストリート 箱崎店":"無定休日（定休なし）",
"マンガ倉庫 箱崎店":"年中無休（10:00–24:00）",
"スーパーセカンドストリート 和白店":"定休日未查證，出發前請查官方公告",
"ハードオフ 博多ミスト店":"年中無休",
"リサイクルマート 大橋店":"無休",
"ハンズクラフト 博多店":"不定休，出發前請查官方公告確認",
"トレジャーファクトリー 福岡春日店":"公休日未查證，出發前請查官方公告",
"ポスポス長住店":"公休日未查證，出發前請查官方公告"
});
DIGS.push(
 {n:'ヴィレッジヴァンガード 福岡パルコ店',cat:'rare',area:'天神 PARCO 本館 6F',mins:12,dir:'ヴィレッジヴァンガード 福岡パルコ店 福岡市中央区天神2-11-1',src:'ももち浜ストア介紹',kw:'Village Vanguard ヴィレッジヴァンガード 怪雜貨 手寫POP 書籍雜貨 カルチャー 免稅 PARCO 稀奇選物',link:'https://village-v.co.jp/',lt:'官方網站',d:'下北澤店同型的書籍雜貨カルチャー混搭店，手寫 POP 與怪雜貨塞滿貨架，是這批稀奇選物的首選。',must:'手寫 POP 推薦的怪雜貨與書籍，慢慢翻',tip:'交通：地鐵天神站出口 6 步行約 0 分；免稅店',info:[['地址','福岡市中央區天神 2-11-1 PARCO 本館 6F'],['時間','10:00–20:30（依 PARCO）']]},
 {n:'ヴィレッジヴァンガード イオンモール香椎浜店',cat:'rare',area:'東區香椎浜 Aeon Mall 1F',mins:40,dir:'ヴィレッジヴァンガード イオンモール香椎浜店 福岡市東区香椎浜3-12-1',kw:'Village Vanguard ヴィレッジヴァンガード 怪雜貨 香椎浜 イオンモール 稀奇選物',link:'https://village-v.co.jp/',lt:'官方網站',d:'Village Vanguard 的備選店，在東區香椎浜的 Aeon Mall 裡，離市中心較遠，順路去香椎方向再排。',must:'同型怪雜貨與書籍混搭，順路香椎時逛',tip:'交通：東區較遠，順路香椎再去',info:[['地址','福岡市東區香椎浜 3-12-1 Aeon Mall 香椎浜 1F'],['時間','10:00–21:00']]},
 {n:'ゴーイングベルボ大名',cat:'rare',area:'大名 2-2-44 4F',mins:16,dir:'ゴーイングベルボ 福岡市中央区大名2-2-44',src:'ももち浜ストア介紹',kw:'ゴーイングベルボ GOING BELLBO 昭和レトロ 古道具 日本製古著 大名 稀奇選物',link:'https://goingbellbo.com/',lt:'官方網站',d:'1960–90 年代日本製古著加昭和レトロ雜貨、古道具，店內堆滿、通道窄，挖寶感十足。',must:'昭和レトロ雜貨與日本製古著',tip:'交通：地鐵赤坂站步行約 5 分',info:[['地址','福岡市中央區大名 2-2-44 4F'],['時間','13:00–19:00']]},
 {n:'遠藤商店（駄菓子問屋）',cat:'rare',area:'綱場町',mins:12,dir:'遠藤商店 福岡市博多区綱場町6-4',src:'ももち浜ストア介紹',kw:'遠藤商店 駄菓子 問屋 ブリキ玩具 めんこ 懷舊零食 呉服町 稀奇選物',link:'https://endo-shoten.pages.dev/',lt:'官方網站',d:'1910 年創業的駄菓子問屋，駄菓子、ブリキ玩具、めんこ箱買問屋價，30 円起慢慢挑。',must:'駄菓子箱買、ブリキ玩具與めんこ',tip:'交通：地鐵呉服町站步行約 2 分',info:[['地址','福岡市博多區綱場町 6-4'],['時間','9:00–18:00']]},
 {n:'奥村商店（駄菓子問屋）',cat:'rare',area:'中呉服町',mins:12,dir:'奥村商店 福岡市博多区中呉服町2-24',kw:'奥村商店 駄菓子 問屋 玩具 面具 花火 懷舊零食 呉服町 稀奇選物',link:'https://okumura-shoten.com/',lt:'官方網站',d:'1884 年創業的駄菓子問屋，駄菓子 500 種以上，還有玩具、面具與花火，懷舊零食一次買齊。',must:'500 種以上駄菓子、玩具與面具',tip:'交通：地鐵呉服町站步行約 1–2 分',info:[['地址','福岡市博多區中呉服町 2-24'],['時間','9:30–17:30']]},
 {n:'六本松 蔦屋書店',cat:'rare',area:'六本松 421 2F',mins:22,dir:'六本松 蔦屋書店 福岡市中央区六本松4-2-1',kw:'蔦屋書店 TSUTAYA 六本松 BOOK&CAFE 星巴克 黑膠 雜貨 稀奇選物',link:'https://store.tsite.jp/ropponmatsu/',lt:'官方網站',d:'約 700 坪的 BOOK&CAFE，星巴克、黑膠區與雜貨區都在同一層，逛書順便挖雜貨與唱片。',must:'黑膠區、雜貨區，配星巴克慢慢逛',tip:'交通：地鐵七隈線六本松站旁',info:[['地址','福岡市中央區六本松 4-2-1 六本松 421 2F'],['時間','9:00–22:00']]},
 {n:'福岡天神 蔦屋書店',cat:'rare',area:'ONE FUKUOKA BLDG. 4F',mins:12,dir:'福岡天神 蔦屋書店 福岡市中央区天神1-11-1',kw:'蔦屋書店 TSUTAYA 天神 ONE FUKUOKA 雜貨 POP UP 稀奇選物',link:'https://store.tsite.jp/fukuoka-tenjin/',lt:'官方網站',d:'天神新地標裡的蔦屋書店，書加雜貨加 POP UP，和同棟的 MoMA、中川政七商店一起逛。',must:'書、雜貨與期間 POP UP',tip:'交通：地鐵天神站直結',info:[['地址','福岡市中央區天神 1-11-1 ONE FUKUOKA BLDG. 4F'],['時間','10:00–21:00']]},
 {n:'ブックスキューブリック 箱崎店',cat:'rare',area:'東區箱崎',mins:22,dir:'ブックスキューブリック 箱崎店 福岡市東区箱崎1-5-14',kw:'ブックスキューブリック 獨立書店 選書 咖啡 畫廊 麵包 箱崎 稀奇選物',link:'https://bookskubrick.jp/',lt:'官方網站',d:'獨立選書書店結合咖啡、畫廊與麵包，選書品味好，適合慢慢翻書吃麵包。',must:'獨立選書、咖啡與麵包',tip:'交通：JR 箱崎站西口步行約 1 分',info:[['地址','福岡市東區箱崎 1-5-14'],['時間','10:30–19:00']]},
 {n:'本のあるところ ajiro',cat:'rare',area:'天神 3-6-8',mins:14,dir:'本のあるところ ajiro 福岡市中央区天神3-6-8',kw:'ajiro 海外文學 詩歌 ZINE 簽名本 書店 咖啡 天神 稀奇選物',link:'https://kankanbou.com/',lt:'官方網站',d:'海外文學、詩歌、ZINE 與簽名本的小書店，還能喝咖啡，文青挖寶型。',must:'海外文學、詩歌、ZINE 與簽名本',tip:'交通：地鐵天神站步行約 5 分',info:[['地址','福岡市中央區天神 3-6-8'],['時間','週三四五 15:00–20:00、週六日一 13:00–19:00']]},
 {n:'HIGHTIDE STORE FUKUOKA',cat:'rare',area:'白金',mins:18,dir:'HIGHTIDE STORE FUKUOKA 福岡市中央区白金1-8-28',kw:'HIGHTIDE 文具 手帳 紙品 復古雜貨 白金 藥院 稀奇選物',link:'https://hightide.co.jp/',lt:'官方網站',d:'福岡發跡文具品牌的直營店，手帳、紙品與復古雜貨，文具控必逛。',must:'手帳、紙品與復古雜貨',tip:'交通：地鐵藥院站步行約 7 分',info:[['地址','福岡市中央區白金 1-8-28'],['時間','11:00–19:00']]},
 {n:'JULIET\'S LETTERS',cat:'rare',area:'アクロス福岡 1F',mins:12,dir:'JULIETS LETTERS 福岡市中央区天神1-1-1',kw:'JULIET LETTERS 書信 文具 信紙 玻璃筆 封蠟章 アクロス 稀奇選物',link:'https://juliet.co.jp/',lt:'官方網站',d:'書信專門文具店，信紙、玻璃筆與封蠟章，寫信用品一次看齊。',must:'信紙、玻璃筆、封蠟章',tip:'交通：地鐵天神站 16 番出口步行約 1 分',info:[['地址','福岡市中央區天神 1-1-1 アクロス福岡 1F'],['時間','10:30–19:00']]},
 {n:'雑貨館インキューブ 天神店',cat:'rare',area:'ソラリアステージ 3F–4F',mins:12,dir:'雑貨館インキューブ 天神店 福岡市中央区天神2-11-3',kw:'インキューブ 雜貨 文具 ソラリアステージ 天神 稀奇選物',link:'https://incubenews.com/',lt:'官方網站',d:'約 6 萬件雜貨文具的大型雜貨館，和 PARCO 相鄰，逛天神順路一起掃。',must:'6 萬件雜貨文具，量大慢慢挑',tip:'交通：西鐵福岡（天神）站正上方',info:[['地址','福岡市中央區天神 2-11-3 ソラリアステージ 3F–4F'],['時間','10:00–20:30（依設施）']]},
 {n:'まんだらけ 福岡店',cat:'rare',area:'大名 2-9-5 1–2F',mins:14,dir:'まんだらけ 福岡店 福岡市中央区大名2-9-5',kw:'まんだらけ mandarake 二手漫畫 同人誌 公仔 玩具 電玩 卡片 中古 大名 稀奇選物',link:'https://mandarake.co.jp/dir/fko/',lt:'官方網站',d:'二手漫畫、同人誌、公仔、玩具、電玩與卡片約 100 万点，中午 12 點才開，排下午逛。',must:'二手漫畫、同人誌與公仔玩具',tip:'交通：地鐵天神站 1 番出口步行約 2 分；12:00 才開',info:[['地址','福岡市中央區大名 2-9-5 1–2F'],['時間','12:00–20:00']]},
 {n:'ボークス 福岡ショールーム',cat:'rare',area:'天神ショッパーズ福岡 4F',mins:12,dir:'ボークス 福岡ショールーム 福岡市中央区天神4-4-11',kw:'ボークス VOLKS 模型 公仔 工具 Super Dollfie ホビー 天神 稀奇選物',link:'https://hobby.volks.co.jp/',lt:'官方網站',d:'新品ホビー為主（非中古），模型、公仔、工具與 Super Dollfie，模型玩家順路逛。',must:'模型、公仔工具、Super Dollfie',tip:'交通：西鐵福岡（天神）站北口步行約 5 分',info:[['地址','福岡市中央區天神 4-4-11 天神ショッパーズ福岡 4F'],['時間','10:00–20:00']]},
 {n:'PLAZA 福岡ソラリアプラザ店',cat:'rare',area:'ソラリアプラザ 4F',mins:12,dir:'PLAZA 福岡ソラリアプラザ店 福岡市中央区天神2-2-43',kw:'PLAZA 輸入雜貨 海外角色 輸入菓子 免稅 ソラリアプラザ 稀奇選物',link:'https://plazastyle.com/',lt:'官方網站',d:'輸入生活雜貨、海外角色商品與輸入菓子，免稅店，找海外小物來這家。',must:'輸入雜貨、海外角色與輸入菓子',tip:'交通：西鐵福岡（天神）站旁；免稅店',info:[['地址','福岡市中央區天神 2-2-43 ソラリアプラザ 4F'],['時間','週一至五 11:00–20:00、週六日祝 10:00–20:00']]},
 {n:'くらすこと＋書店 本灯社',cat:'rare',area:'平尾',mins:22,dir:'くらすこと 本灯社 福岡市中央区平尾1-11-21',kw:'くらすこと 本灯社 廚房道具 生活雜貨 器物 選書 咖啡甜點 平尾 稀奇選物',link:'https://kurasukoto.com/',lt:'官方網站',d:'廚房道具、生活雜貨與器物，加約 3000 冊選書的書店，還有咖啡甜點，慢慢逛的複合店。',must:'廚房道具、器物、選書與咖啡甜點',tip:'交通：藥院／平尾站步行約 8 分',info:[['地址','福岡市中央區平尾 1-11-21 2F・3F'],['時間','11:30–18:00']]},
 {n:'ボーダーラインレコーズ福岡店',cat:'used',area:'大名 1-14-14 2F',mins:16,dir:'ボーダーラインレコーズ 福岡店 福岡市中央区大名1-14-14',src:'黑膠中古',kw:'黑膠 レコード vinyl 中古 LP EP 搖滾 爵士 靈魂樂 大名 中古挖寶',link:'https://borderlinerecords.co.jp/',lt:'官方網站',d:'中古 LP・EP 約 15000 點，60–70 年代 UK/US 搖滾、爵士與靈魂樂是強項。',must:'60–70 年代搖滾、爵士、靈魂樂黑膠',tip:'交通：地鐵天神站步行約 10 分',info:[['地址','福岡市中央區大名 1-14-14 2F'],['時間','11:00–20:00']]},
 {n:'TICRO MARKET',cat:'used',area:'大名 1-15-30 203',mins:16,dir:'TICRO MARKET 福岡市中央区大名1-15-30',src:'黑膠中古',kw:'TICRO 黑膠 レコード vinyl 中古 原版盤 City Pop 爵士 大名 中古挖寶',link:'https://ticro.com/',lt:'官方網站',d:'新譜加中古黑膠約 15000 點，爵士、靈魂、搖滾原版盤與 City Pop 日盤，和ボーダーライン步行 1 分連逛。',must:'原版盤、City Pop 日盤',tip:'交通：與ボーダーラインレコーズ步行約 1 分，連逛兩家',info:[['地址','福岡市中央區大名 1-15-30 203'],['時間','11:00–21:00']]},
 {n:'入江書店',cat:'used',area:'大名 1-14-24',mins:14,dir:'入江書店 福岡市中央区大名1-14-24',src:'古本屋',kw:'入江書店 古本 古書 二手書 美術書 大名 中古挖寶',d:'80 年以上歷史的古本屋，美術書多、分類細，愛書人慢慢翻。',must:'美術書與分類細的古本',tip:'交通：地鐵天神站步行約 5 分',info:[['地址','福岡市中央區大名 1-14-24'],['時間','11:00–19:00']]},
 {n:'カメラのキタムラ ミーナ天神店',cat:'used',area:'ミーナ天神 2F',mins:12,dir:'カメラのキタムラ ミーナ天神店 福岡市中央区天神4-3-8',src:'相機中古',kw:'キタムラ 相機中古 中古相機 鏡頭 カメラ ジャンク ミーナ天神 中古挖寶',link:'https://store.kitamura.jp/',lt:'官方網站',d:'中古相機鏡頭約 3000 點、九州最大級，還有ジャンク專區，和 BOOKOFF 同棟一起挖。',must:'中古相機、鏡頭與ジャンク專區',tip:'交通：地鐵天神站步行約 3 分；與 BOOKOFF 同棟',info:[['地址','福岡市中央區天神 4-3-8 ミーナ天神 2F'],['時間','10:00–20:00']]},
 {n:'タカチホカメラ 天神店',cat:'used',area:'天神 2-3-37 4F',mins:12,dir:'タカチホカメラ 天神店 福岡市中央区天神2-3-37',src:'相機中古',kw:'タカチホカメラ 相機中古 Leica Hasselblad ヴィンテージ カメラ 天神 中古挖寶',link:'https://cameranonaniwa.co.jp/',lt:'官方網站',d:'約 1400 點中古相機，Leica、Hasselblad 等ヴィンテージ機種，還可全國調貨。',must:'Leica、Hasselblad 等 vintage 相機',tip:'交通：西鐵福岡（天神）站步行約 5 分',info:[['地址','福岡市中央區天神 2-3-37 4F'],['時間','10:30–19:30']]},
 {n:'イシバシ楽器 福岡店',cat:'used',area:'福岡パルコ 8F',mins:12,dir:'イシバシ楽器 福岡店 福岡市中央区天神2-11-1',src:'樂器中古',kw:'イシバシ楽器 樂器中古 中古吉他 貝斯 效果器 ギター PARCO 中古挖寶',link:'https://ishibashi.co.jp/',lt:'官方網站',d:'中古吉他、貝斯、效果器是エリア NO.1 在庫，PARCO 閉館前最後一週順路逛。',must:'中古吉他、貝斯與效果器',tip:'交通：地鐵天神站直結',info:[['地址','福岡市中央區天神 2-11-1 福岡パルコ 8F'],['時間','10:00–20:30（依 PARCO）']]},
 {n:'ドルフィンギターズ 福岡店',cat:'used',area:'大名 2-6-40 2F',mins:16,dir:'ドルフィンギターズ 福岡店 福岡市中央区大名2-6-40',src:'樂器中古',kw:'ドルフィンギターズ 樂器中古 木吉他 古典吉他 USED Vintage 大名 中古挖寶',link:'https://dolphin-gt.co.jp/',lt:'官方網站',d:'木吉他、古典吉他的 USED／Vintage 專門，偏高單價，認真找琴的人來。',must:'USED／Vintage 木吉他與古典吉他',tip:'交通：地鐵赤坂站 5 番出口步行約 1 分',info:[['地址','福岡市中央區大名 2-6-40 2F'],['時間','平日・土曜 11:30–20:00、日祝 11:00–19:00']]},
 {n:'タックルベリー 博多千代店',cat:'used',area:'千代 5-21-9',mins:18,dir:'タックルベリー 博多千代店 福岡市博多区千代5-21-9',src:'釣具中古',kw:'タックルベリー 釣具中古 中古釣竿 捲線器 路亞 千代 中古挖寶',link:'https://tackleberry.co.jp/',lt:'官方網站',d:'中古釣竿、捲線器與路亞專門店，釣魚人挖寶站。',must:'中古釣竿、捲線器、路亞',tip:'交通：博多站搭巴士，千代五丁目下車即達',info:[['地址','福岡市博多區千代 5-21-9'],['時間','11:00–21:00']]},
 {n:'KOMEHYO FUKUOKA TENJIN',cat:'used',area:'大名 1-12-60 1・2F',mins:14,dir:'KOMEHYO FUKUOKA TENJIN 福岡市中央区大名1-12-60',src:'品牌中古',kw:'KOMEHYO コメ兵 品牌中古 ブランド 包 手錶 珠寶 大名 中古挖寶',link:'https://komehyo.jp/',lt:'官方網站',d:'2026 年新開、九州首間フルスペック店，3000 點以上品牌包、服飾、手錶與珠寶，價格帶約 1 万円起。',must:'品牌包、手錶、珠寶，1 万円起',tip:'交通：大名一帶，與古著店連逛',info:[['地址','福岡市中央區大名 1-12-60 1・2F'],['時間','11:00–20:00']]},
 {n:'大黒屋 福岡天神本館',cat:'used',area:'天神 2-10-2',mins:12,dir:'大黒屋 福岡天神本館 福岡市中央区天神2-10-2',src:'品牌中古',kw:'大黒屋 品牌中古 ブランド 包 珠寶 腕錶 免稅 天神 中古挖寶',link:'https://daikokuya78.com/',lt:'官方網站',d:'1947 年創業的九州旗艦，1–3F 品牌包、珠寶與腕錶，免稅店。',must:'品牌包、珠寶、腕錶',tip:'交通：西鐵福岡（天神）站中央口步行約 1 分；免稅店',info:[['地址','福岡市中央區天神 2-10-2'],['時間','11:00–20:00']]},
 {n:'ブランドコレクト 福岡天神店',cat:'used',area:'天神 2-6-24 1・2階',mins:12,dir:'ブランドコレクト 福岡天神店 福岡市中央区天神2-6-24',src:'品牌中古',kw:'ブランドコレクト 品牌中古 ブランド 高端包 手錶 珠寶 天神 中古挖寶',link:'https://brandcollect.com/',lt:'官方網站',d:'2027-02-05 新開、東京以外首店，稀有高端包、手錶與珠寶，價格帶高。',must:'稀有高端品牌包與手錶',tip:'交通：地鐵天神站 2 番出口步行約 3 分',info:[['地址','福岡市中央區天神 2-6-24 1・2階'],['時間','11:00–20:00']]},
 {n:'カードラボ 福岡天神店',cat:'used',area:'天神 2-8-22 2F',mins:12,dir:'カードラボ 福岡天神店 福岡市中央区天神2-8-22',src:'卡牌中古',kw:'カードラボ 卡牌中古 トレカ 單卡 遊戯王 寶可夢 ONE PIECE 天神 中古挖寶',link:'https://c-labo.jp/',lt:'官方網站',d:'中古トレカ單卡專門，九州唯一遊戯王サテライトショップ，寶可夢、ONE PIECE 等都有。',must:'中古單卡，遊戯王、寶可夢、ONE PIECE',tip:'交通：地鐵天神站 3 番出口步行約 3 分',info:[['地址','福岡市中央區天神 2-8-22 2F'],['時間','平日 11:00–20:00、土日祝 10:00–20:00']]},
 {n:'Antiques & Repair eel',cat:'used',area:'薬院 1-7-12',mins:16,dir:'Antiques Repair eel 福岡市中央区薬院1-7-12',src:'古董家具',kw:'eel アンティーク 古董家具 歐洲 雜貨 藥院 中古挖寶',link:'https://wv-eel.com/',lt:'官方網站',d:'歐洲直輸入アンティーク家具與小件雜貨，挑獨特小件帶回家。',must:'歐洲古董小件雜貨',tip:'交通：地鐵藥院站步行約 4 分',info:[['地址','福岡市中央區薬院 1-7-12'],['時間','10:30–18:30']]},
 {n:'古道具のささや',cat:'used',area:'平尾 1-12-2',mins:22,dir:'古道具のささや 福岡市中央区平尾1-12-2',src:'古道具・電視介紹',kw:'ささや 古道具 昭和 木製家具 陶磁器 玻璃 掛鐘 平尾 中古挖寶',link:'https://antiquesasaya.com/',lt:'官方網站',d:'日本古道具專門，昭和木製家具、陶磁器、玻璃與掛鐘，修理好日常可用；下午 14:00 才開。',must:'昭和古道具、陶磁器與掛鐘',tip:'交通：西鐵平尾站步行約 5 分；14:00 才開',info:[['地址','福岡市中央區平尾 1-12-2'],['時間','14:00–19:00']]},
 {n:'カルチャーアーツ',cat:'used',area:'天神 3-6-24 306',mins:14,dir:'カルチャーアーツ 福岡市中央区天神3-6-24',src:'復古遊戲',kw:'カルチャーアーツ 復古遊戲 レトロゲーム FC SFC MD PCエンジン 中古 天神 中古挖寶',d:'雜居大樓 3 樓的中古レトロゲーム店，FC、SFC、MD、PCエンジン稼働確認後販售，隱匿挖寶感最強。',must:'FC、SFC、MD、PCエンジン中古遊戲',tip:'出發前請確認最新公告',info:[['地址','福岡市中央區天神 3-6-24 306（雜居大樓 3 樓）'],['時間','12:00–19:00']]},
 {n:'セカンドストリート 福岡天神店',cat:'used',area:'大名 1-12-49',mins:14,dir:'セカンドストリート 福岡天神店 福岡市中央区大名1-12-49',kw:'セカンドストリート 2nd street 品牌古著 免稅 大名 中古 中古挖寶',link:'https://www.2ndstreet.jp/',lt:'官方網站',d:'都市型セレクト品牌古著店，免稅標示，同區另有 2 号店、3 号店可連逛。',must:'品牌古著，免稅標示',tip:'交通：大名一帶，與古著店連逛',info:[['地址','福岡市中央區大名 1-12-49'],['時間','11:00–21:00']]},
 {n:'スーパーセカンドストリート 箱崎店',cat:'used',area:'箱崎 ボックスタウン箱崎 2F',mins:25,dir:'スーパーセカンドストリート 箱崎店 福岡市東区箱崎4-7-55',kw:'スーパーセカンドストリート セカンドストリート 全品類 運動戶外 免稅 箱崎 中古 中古挖寶',link:'https://www.2ndstreet.jp/',lt:'官方網站',d:'國內最大級フルスペック全品類，含運動戶外，免稅標示，和マンガ倉庫箱崎同區串連。',must:'全品類中古，含運動戶外',tip:'交通：與マンガ倉庫箱崎店同區，一次串連兩家',info:[['地址','福岡市東區箱崎 4-7-55 ボックスタウン箱崎 2F'],['時間','10:00–22:00']]},
 {n:'マンガ倉庫 箱崎店',cat:'used',area:'箱崎 5-11-9',mins:25,dir:'マンガ倉庫 箱崎店 福岡市東区箱崎5-11-9',kw:'マンガ倉庫 漫畫 遊戲 トレカ フィギュア 玩具 娃娃機 箱崎 中古 中古挖寶',link:'https://kaitoridan.group/hakozaki/',lt:'官方網站',d:'漫畫、遊戲、トレカ、フィギュア、玩具與娃娃機的倉庫系大型店，量大慢慢挖，開到半夜 12 點。',must:'漫畫、遊戲、公仔與娃娃機',tip:'交通：地鐵貝塚站步行約 5 分',info:[['地址','福岡市東區箱崎 5-11-9'],['時間','10:00–24:00']]},
 {n:'スーパーセカンドストリート 和白店',cat:'used',area:'東區和白 2-11-35',mins:40,dir:'スーパーセカンドストリート 和白店 福岡市東区和白2-11-35',kw:'スーパーセカンドストリート セカンドストリート 九州最大 全品類 楽器 免稅 和白 中古 中古挖寶',link:'https://www.2ndstreet.jp/',lt:'官方網站',d:'九州最大，2026-08 移轉新開約 680 坪、約 10 万点全品類加楽器強化，免稅標示；和箱崎店擇一，預留 2–3 小時。',must:'10 万点全品類，楽器區強化',tip:'交通：JR 和白站步行約 6–7 分，博多出發約 40 分',info:[['地址','福岡市東區和白 2-11-35'],['時間','10:00–20:00']]},
 {n:'ハードオフ 博多ミスト店',cat:'used',area:'諸岡 3-1-35',mins:35,dir:'ハードオフ 博多ミスト店 福岡市博多区諸岡3-1-35',kw:'ハードオフ hard off 樂器 音響 PC 相機 遊戲 ジャンク 中古 中古挖寶',link:'https://hardoff.co.jp/',lt:'官方網站',d:'福岡市內唯一ハードオフ，樂器、音響、PC、相機、遊戲與ジャンク品，挖零件與怪東西的好地方。',must:'ジャンク品、音響、相機與遊戲',tip:'交通：博多バスターミナル搭巴士約 25 分',info:[['地址','福岡市博多區諸岡 3-1-35'],['時間','10:00–20:00']]},
 {n:'リサイクルマート 大橋店',cat:'used',area:'南區塩原 4-2-8',mins:25,dir:'リサイクルマート 大橋店 福岡市南区塩原4-2-8',kw:'リサイクルマート 家具 家電 品牌 貴金屬 手錶 酒類 フィギュア 大橋 中古 中古挖寶',link:'https://recyclemart.jp/',lt:'官方網站',d:'家具、家電、品牌、貴金屬、手錶、酒類與フィギュア的全品類リサイクル店。',must:'品牌、手錶、酒類與公仔',tip:'交通：JR 竹下站步行約 10 分',info:[['地址','福岡市南區塩原 4-2-8'],['時間','10:00–20:00']]},
 {n:'ハンズクラフト 博多店',cat:'used',area:'東光 2-3-23',mins:12,dir:'ハンズクラフト 博多店 福岡市博多区東光2-3-23',src:'工具中古',kw:'ハンズクラフト 工具中古 中古工具 リユース 東光 博多 中古挖寶',link:'https://handscraft.jp/',lt:'官方網站',d:'西日本最大級工具リユース店，JR 博多站步行 12 分，工具控順路挖。',must:'中古工具，量大慢慢挑',tip:'交通：JR 博多站步行約 12 分',info:[['地址','福岡市博多區東光 2-3-23'],['時間','10:00–19:00']]},
 {n:'トレジャーファクトリー 福岡春日店',cat:'used',area:'春日市宝町 4-18-1',mins:35,dir:'トレジャーファクトリー 福岡春日店 春日市宝町4-18-1',kw:'トレジャーファクトリー 九州窯 食器 有田燒 唐津燒 波佐見燒 小石原燒 ホビー 春日 中古 中古挖寶',link:'https://treasure-f.com/',lt:'官方網站',d:'強打九州窯食器（有田燒、唐津燒、波佐見燒、小石原燒）與ホビー，挑器皿來這家。',must:'九州窯食器：有田燒、唐津燒、波佐見燒、小石原燒',tip:'交通：JR 南福岡站步行約 19 分',info:[['地址','春日市宝町 4-18-1'],['時間','平日 11:00–20:00、土日祝 10:00–20:00']]},
 {n:'ポスポス長住店',cat:'used',area:'南區長住 5-15',mins:40,dir:'ポスポス長住店 福岡市南区長住5-15',src:'兒童用品中古',kw:'ポスポス 兒童用品中古 リユース 繪本 長住 中古 中古挖寶',link:'https://post-post.jp/',lt:'官方網站',d:'福岡最大級兒童用品リユース約 20000 点，繪本 100 円起；郊區型、17:00 關門早，有需求再去。',must:'兒童用品、100 円起繪本',tip:'交通：郊區型，有需求再去；17:00 關門早',info:[['地址','福岡市南區長住 5-15'],['時間','10:00–17:00']]}
);

document.getElementById('digCards').innerHTML=DIGS.map(digCard).join('');
function applyDigFilter(f){
  var shown=0;
  document.querySelectorAll('#digCards .card').forEach(function(card){
    var ok=(f==='all'||card.dataset.gcat===f);
    card.classList.toggle('hidden',!ok); if(ok)shown++;
  });
  document.getElementById('digCount').textContent=(f==='all'?'全部共 ':'此分類共 ')+shown+' 家';
  document.getElementById('digEmpty').classList.toggle('hidden',shown>0);
}
document.querySelectorAll('.dig-chip').forEach(function(ch){
  ch.addEventListener('click',function(){
    document.querySelectorAll('.dig-chip').forEach(function(x){x.setAttribute('aria-pressed','false');});
    ch.setAttribute('aria-pressed','true');
    applyDigFilter(ch.dataset.g);
  });
});
applyDigFilter('all');

/* ---------- 扭蛋・一番賞・特殊自販機（2026-12-12 查證；價格查不到寫未查證，公休依設施／獨立店原則標註） ---------- */
var GACHALABEL={gacha:'扭蛋專門店',kuji:'一番賞',vend:'特殊自販機'};
var FROZEN_WARN='含肉冷凍食品不可帶回台灣（須檢疫證明，一般旅客拿不到），當地加熱食用、拍照打卡。';
var GACHAS=[
 {n:'#C-pla 天神西通り2号店',cat:'gacha',area:'天神西通',dir:'#C-pla 天神西通り2号店 福岡市中央区天神2-7-21',kw:'扭蛋 ガチャ #C-pla シープラ 一番くじ 一番賞 天神 最大 換錢機',link:'https://toshin.jpn.com/',lt:'官方網站',d:'2,109 種類號稱福岡最大級，2026/3/27 開幕，店內含一番くじ區。',closed:'官方未標定休日',cls:' unknown',info:[['地址','福岡市中央區天神 2-7-21 天神プライム 1F'],['時間','10:00–23:00'],['價格','依機台標示，未查證；店內有換錢機']],trans:'地鐵空港線天神站步行約 3 分；博多搭地鐵約 12 分'},
 {n:'ガシャポンのデパート＋バンダイオフィシャルショップ キャナルシティ博多店',cat:'gacha',area:'Canal City 博多',dir:'ガシャポンのデパート キャナルシティ博多店 福岡市博多区住吉1-2-1',kw:'扭蛋 ガチャ ガシャポン バンダイ キャナルシティ Canal City 2350面',link:'https://bandainamco-am.co.jp/',lt:'官方網站',d:'兩店合計 2,350 面，是福岡扭蛋面數最多的一站。',closed:'公休依設施',cls:' unknown',info:[['地址','福岡市博多區住吉 1-2-1 キャナルシティ博多 サウスビル B1'],['時間','10:00–21:00'],['價格','一般款 ¥300–500、プレミアム ¥1,000–1,500']],trans:'地鐵七隈線櫛田神社前站步行約 3 分；博多站步行約 12 分'},
 {n:'ガシャポンのデパート＋バンダイオフィシャルショップ 博多バスターミナル店',cat:'gacha',area:'博多巴士總站 7F',dir:'ガシャポンのデパート 博多バスターミナル店 福岡市博多区博多駅中央街2-1',kw:'扭蛋 ガチャ ガシャポン バンダイ 博多バスターミナル namco 空殼回收',link:'https://bandainamco-am.co.jp/',lt:'官方網站',d:'博多站正對面合計 1,020 面，趕車前也能扭，店內有空殼回收。',closed:'公休依設施',cls:' unknown',info:[['地址','福岡市博多區博多駅中央街 2-1 博多バスターミナル 7F（namco 內）'],['時間','10:00–22:00'],['價格','依機台標示，未查證']],trans:'博多站步行約 1 分'},
 {n:'#C-pla 博多駅博多口店',cat:'gacha',area:'地下鐵博多站構內',dir:'#C-pla 博多駅博多口店 地下鉄博多駅',kw:'扭蛋 ガチャ #C-pla シープラ 博多駅 明太子 換錢機 年中無休',link:'https://toshin.jpn.com/',lt:'官方網站',d:'443 種類，明太子主題裝潢，進出站順路就能扭。',closed:'年中無休',cls:' open',info:[['地址','地下鐵空港線博多站構內（博多口側）'],['時間','10:00–23:00'],['價格','依機台標示，未查證；店內有換錢機']],trans:'博多站內，地下鐵改札周邊'},
 {n:'ガチャガチャの森 天神西通り店',cat:'gacha',area:'天神西通',dir:'ガチャガチャの森 天神西通り店 福岡市中央区天神2-7-14',kw:'扭蛋 ガチャ ガチャガチャの森 天神 880台 輪替',link:'https://gachagachanomori.com/',lt:'官方網站',d:'約 880 台，每月約 500 種輪替上架。',closed:'官方未標定休日',cls:' unknown',info:[['地址','福岡市中央區天神 2-7-14 1F'],['時間','10:00–23:00'],['價格','依機台標示，未查證']],trans:'地鐵天神站步行約 4–5 分；博多搭地鐵約 12 分'},
 {n:'#C-pla 天神西通り店',cat:'gacha',area:'大名',dir:'#C-pla 天神西通り店 福岡市中央区大名1-12',kw:'扭蛋 ガチャ #C-pla シープラ 大名 食物模型 和風 換錢機',link:'https://toshin.jpn.com/',lt:'官方網站',d:'610 種類，2F 主打食物迷你模型與和風商品。',closed:'官方未標定休日',cls:' unknown',info:[['地址','福岡市中央區大名 1-12 1F・2F'],['時間','10:00–23:00'],['價格','依機台標示，未查證；店內有換錢機']],trans:'地鐵天神站步行約 6 分；博多搭地鐵約 12 分'},
 {n:'ガシャポンバンダイオフィシャルショップ 福岡パルコ店',cat:'gacha',area:'福岡 PARCO 本館 7F',dir:'ガシャポンバンダイオフィシャルショップ 福岡パルコ店 福岡市中央区天神2-11-1',kw:'扭蛋 ガチャ ガシャポン バンダイ PARCO 限定 免稅対象外',link:'https://bandainamco-am.co.jp/',lt:'官方網站',d:'330 面只賣バンダイ含限定款',closed:'公休依設施',cls:' unknown',info:[['地址','福岡市中央區天神 2-11-1 福岡 PARCO 本館 7F'],['時間','10:00–20:30'],['價格','依機台標示，未查證；免稅対象外']],trans:'地鐵天神站步行約 3 分；博多搭地鐵約 12 分'},
 {n:'gashacoco ソラリアステージ天神',cat:'gacha',area:'ソラリアステージ 2F',dir:'gashacoco ソラリアステージ天神 福岡市中央区天神',kw:'扭蛋 ガチャ gashacoco ガシャココ Happinet ソラリアステージ',link:'https://gashacoco.jp/',lt:'官方網站',d:'Happinet 經營，多廠牌機台一次逛。',closed:'公休依設施',cls:' unknown',info:[['地址','福岡市中央區天神 ソラリアステージ 2F'],['時間','10:00–20:30'],['價格','依機台標示，未查證']],trans:'西鐵福岡（天神）站直結；博多搭地鐵約 12 分'},
 {n:'ドリームカプセル 博多マルイ',cat:'gacha',area:'博多マルイ 6F',dir:'ドリームカプセル 博多マルイ 福岡市博多区博多駅中央街9-1',kw:'扭蛋 ガチャ ドリームカプセル 博多マルイ 駿河屋 らしんばん',link:'https://dreamcapsule.co.jp/',lt:'官方網站',d:'同樓層有駿河屋、7F 有らしんばん，扭蛋加二手周邊一起逛。',closed:'公休依設施',cls:' unknown',info:[['地址','福岡市博多區博多駅中央街 9-1 博多マルイ 6F'],['時間','10:00–21:00'],['價格','依機台標示，未查證']],trans:'博多站步行約 1 分'},
 {n:'#C-pla アミュプラザ博多店',cat:'gacha',area:'アミュプラザ博多 8F',dir:'#C-pla アミュプラザ博多店 福岡市博多区博多駅中央街1-1',kw:'扭蛋 ガチャ #C-pla シープラ アミュプラザ 博多織 Nintendo 換錢機',link:'https://toshin.jpn.com/',lt:'官方網站',d:'207 種類，博多織主題裝潢，同樓層是 Nintendo FUKUOKA。',closed:'公休依設施',cls:' unknown',info:[['地址','福岡市博多區博多駅中央街 1-1 アミュプラザ博多 8F'],['時間','10:00–20:00'],['價格','依機台標示，未查證；店內有換錢機']],trans:'博多站直結'},
 {n:'ガチャガチャの森 ブランチ博多 パピヨンガーデン店',cat:'gacha',area:'千代',dir:'ガチャガチャの森 ブランチ博多 パピヨンガーデン店 福岡市博多区千代1-2-1',kw:'扭蛋 ガチャ ガチャガチャの森 ブランチ博多 パピヨンガーデン 千代 900台',link:'https://gachagachanomori.com/',lt:'官方網站',d:'約 900 台，博多站東側的大型扭蛋區。',closed:'公休依設施',cls:' unknown',info:[['地址','福岡市博多區千代 1-2-1 ブランチ博多 パピヨンガーデン'],['時間','10:00–20:00'],['價格','依機台標示，未查證']],trans:'博多站搭巴士約 10 分，或地鐵千代縣廳口站步行約 10 分'},
 {n:'ガチャガチャの森＋Pon! ららぽーと福岡店',cat:'gacha',area:'ららぽーと福岡',dir:'ガチャガチャの森 ららぽーと福岡店 福岡市博多区那珂',kw:'扭蛋 ガチャ ガチャガチャの森 Pon ららぽーと福岡 ガンダム 鋼彈 限定',link:'https://gachagachanomori.com/',lt:'官方網站',d:'兩店合計約 1,130 台，商場外有實物大 νガンダム立像。',closed:'公休依設施',cls:' unknown',info:[['地址','福岡市博多區 ららぽーと福岡內'],['時間','10:00–21:00'],['價格','依機台標示，未查證；namco 曾販售ららぽーと福岡限定ガンダム扭蛋，庫存未查證，出發前查庫存']],trans:'JR 竹下站步行可達；博多搭 JR 約 10 分'},
 {n:'#C-pla MARK IS 福岡ももち店＋2号店',cat:'gacha',area:'MARK IS 福岡ももち',dir:'#C-pla MARK IS 福岡ももち店 福岡市中央区地行浜',kw:'扭蛋 ガチャ #C-pla シープラ MARK IS ももち 百道 換錢機',link:'https://toshin.jpn.com/',lt:'官方網站',d:'本店 566 種類加 2 号店 302 種類，百道濱一帶最大。',closed:'公休依設施',cls:' unknown',info:[['地址','福岡市中央區 MARK IS 福岡ももち內'],['時間','10:00–21:00'],['價格','依機台標示，未查證；店內有換錢機']],trans:'地鐵唐人町站步行約 12 分；博多搭地鐵約 25 分'},
 {n:'ガチャガチャの森 西新店',cat:'gacha',area:'西新',dir:'ガチャガチャの森 西新店 福岡市早良区西新4-9-16',kw:'扭蛋 ガチャ ガチャガチャの森 西新 1050台',link:'https://gachagachanomori.com/',lt:'官方網站',d:'約 1,050 台，西新商店街一帶的大型店。',closed:'官方未標定休日',cls:' unknown',info:[['地址','福岡市早良區西新 4-9-16'],['時間','10:00–21:00'],['價格','依機台標示，未查證']],trans:'地鐵西新站步行約 3 分；博多搭地鐵約 20 分'},
 {n:'ガチャガチャの森 太宰府参道店',cat:'gacha',area:'太宰府參道',route:1,dir:'ガチャガチャの森 太宰府参道店 太宰府市宰府3-1-19',kw:'扭蛋 ガチャ ガチャガチャの森 太宰府 參道 順路',link:'https://gachagachanomori.com/',lt:'官方網站',d:'約 540 台，太宰府參拜參道順路扭。',closed:'官方未標定休日',cls:' unknown',info:[['地址','太宰府市宰府 3-1-19'],['時間','10:00–19:00'],['價格','依機台標示，未查證']],trans:'西鐵太宰府站步行約 3 分；博多出發地鐵轉西鐵約 40 分'},
 {n:'ガチャワールド 福岡空港国際線1F店',cat:'gacha',area:'福岡空港國際線 1F',route:1,dir:'ガチャワールド 福岡空港国際線 福岡空港',kw:'扭蛋 ガチャ ガチャワールド 福岡空港 國際線 返程 現金',d:'約 500 面以上，在國際線保安檢查前，返程最後一扭。',closed:'依福岡空港國際線營運時間',cls:' open',info:[['地址','福岡空港國際線航廈 1F（保安檢查前）'],['時間','8:00–21:00'],['價格','依機台標示，未查證；現金日圓のみ，返程留好 ¥100 硬幣']],trans:'博多搭地鐵約 5 分到福岡空港站，再搭航廈接駁巴士到國際線'},
 {n:'ガチャガチャの森 小倉魚町店（北九州）',cat:'gacha',area:'北九州・小倉',route:1,dir:'ガチャガチャの森 小倉魚町店 北九州市小倉北区魚町1-4-5',kw:'扭蛋 ガチャ ガチャガチャの森 小倉 魚町 北九州 順路',link:'https://gachagachanomori.com/',lt:'官方網站',d:'約 1,100 台兩層樓，去小倉那天才順路。',closed:'官方未標定休日',cls:' unknown',info:[['地址','北九州市小倉北區魚町 1-4-5'],['時間','10:00–22:00'],['價格','依機台標示，未查證']],trans:'JR 小倉站步行約 5 分；博多搭新幹線約 20 分、特急約 50 分'},
 {n:'一般店家扭蛋區（彙整）',cat:'gacha',area:'博多・天神',dir:'ヨドバシ博多 扭蛋 福岡',kw:'扭蛋 ガチャ ヨドバシ ビックカメラ ビックガチャパーク animate BOOKOFF ドン・キホーテ 付款 換錢機 空殼回收',d:'不是專門店，但逛街順路就能扭的五個點。',closed:'依各店／設施',cls:' unknown',info:[['地點','ヨドバシ博多 1F／ビックカメラ天神 2 号館 7F ビックガチャパーク／animate 本店（ラシック福岡天神 8F，PARCO 8F 已改 ANNEX）／BOOKOFF ミーナ天神 7F／ドン・キホーテ中洲・天神（24 小時，深夜選擇）'],['時間','依各店營業時間，唐吉訶德 24 小時'],['付款提醒','預設 ¥100 硬幣，先找換錢機；電子錢機台有標示才用；空殼可回收；故障記下機台編號找店員；熱門款出發前看官方 X']],trans:'博多站與天神一帶，逛街順路'},
 {n:'一番くじ公式ショップ 博多バスターミナル店（首選）',cat:'kuji',area:'博多巴士總站 7F',dir:'一番くじ公式ショップ 博多バスターミナル店 福岡市博多区博多駅中央街2-1',kw:'一番賞 一番くじ 公式ショップ 博多バスターミナル namco ジョジョ ドラゴンボール 七龍珠 ワンピース ONE PIECE 呪術廻戦 咒術迴戰 ICHIBAN CUBE ラストワン',link:'https://bandainamco-am.co.jp/chara_shop/ichibankuji-official-shop/shop/hakata/',lt:'官方店鋪頁',d:'一番賞專門店首選，約 52 商品，博多站旁就能抽。',closed:'官方標無固定店休',cls:' open',info:[['地址','博多バスターミナル 7F namco 內'],['時間','10:00–21:00'],['價格','一般一抽 ¥750–850，依系列標示'],['常見 IP','ジョジョ、ドラゴンボール、ワンピース、呪術廻戦'],['購入限制','每排 3 標題各 10 回；部分標題僅無現金 ICHIBAN CUBE']],trans:'JR 博多駅博多口步行約 1 分'},
 {n:'バンダイナムコ Cross Store 博多／一番くじ公式ショップ キャナルシティ店',cat:'kuji',area:'Canal City 博多',dir:'バンダイナムコ Cross Store 博多 キャナルシティ博多 サウスビルB1 福岡市博多区住吉1-2-1',kw:'一番賞 一番くじ Cross Store キャナルシティ Canal City ポケモン 寶可夢 トイ・ストーリー 玩具總動員 僕のヒーローアカデミア 我的英雄學院 ドラゴンボール 七龍珠 ワンピース ONE PIECE 整理券',link:'https://bandainamco-am.co.jp/crossstore/store/hakata-canalcity/',lt:'官方店鋪頁',d:'約 52 商品、45 作品，熱門發售日可能發整理券。',closed:'公休依設施',cls:' unknown',info:[['地址','キャナルシティ博多 サウスビル B1'],['時間','10:00–21:00'],['價格','一般一抽 ¥750–850，依系列標示'],['常見 IP','ポケモン、トイ・ストーリー、僕のヒーローアカデミア、ドラゴンボール、ワンピース']],trans:'博多站步行約 10 分'},
 {n:'唐吉訶德中洲店一番賞',cat:'kuji',area:'中洲',dir:'ドン・キホーテ中洲店 福岡市博多区中洲3-7-24',kw:'一番賞 一番くじ 唐吉訶德 ドン・キホーテ 中洲 24小時 深夜 ディズニー 迪士尼 呪術廻戦 咒術迴戰 サンリオ 三麗鷗',link:'https://www.donki.com/',lt:'官方網站',d:'約 43 商品、36 作品，非專門店最大級，24 小時深夜可抽。',closed:'無休（24 小時營業）',cls:' open',info:[['地址','福岡市博多區中洲 3-7-24'],['時間','24 小時'],['價格','一般一抽 ¥750–850，依系列標示'],['常見 IP','ディズニー、呪術廻戦、サンリオ']],trans:'中洲川端站 4 番出口直結；博多出發約 12 分'},
 {n:'GiGO 福岡天神一番賞',cat:'kuji',area:'天神',dir:'GiGO 福岡天神 福岡市中央区天神2-7-6',kw:'一番賞 一番くじ GiGO 天神 ポケモン 寶可夢 ダンダダン 膽大黨 ワンピース ONE PIECE ゴジラ 哥吉拉 晚間',link:'https://www.gigo.co.jp/shops/fukuoka-tenjin',lt:'官方店鋪頁',d:'開到 23:30，可串天神晚間線順路抽。',closed:'官方未標定休日',cls:' unknown',info:[['地址','福岡市中央區天神 2-7-6'],['時間','10:00–23:30'],['價格','一般一抽 ¥750–850，依系列標示'],['常見 IP','ポケモン、ダンダダン、ワンピース、ゴジラ']],trans:'西鐵福岡（天神）站步行約 3 分；博多搭地鐵約 12 分'},
 {n:'唐吉訶德天神西通り店一番賞',cat:'kuji',area:'大名',dir:'ドン・キホーテ天神西通り店 福岡市中央区大名1-15-41',kw:'一番賞 一番くじ 唐吉訶德 ドン・キホーテ 天神西通り 大名 新開幕 深夜',link:'https://www.donki.com/',lt:'官方網站',d:'2026/6/10 新開幕，約 13 商品，營業到翌日 5:00。',closed:'無休',cls:' open',info:[['地址','福岡市中央區大名 1-15-41'],['時間','8:00–翌 5:00'],['價格','一般一抽 ¥750–850，依系列標示']],trans:'地鐵天神站步行約 6 分；博多搭地鐵約 12 分'},
 {n:'三大超商一番賞（彙整）',cat:'kuji',area:'博多・天神周邊',dir:'一番くじ 取扱店 博多 天神 LAWSON FamilyMart セブン-イレブン',kw:'一番賞 一番くじ 超商 LAWSON FamilyMart 全家 7-Eleven セブン-イレブン 学園アイドルマスター ホロライブ チェンソーマン 鏈鋸人 ドラゴンボール 七龍珠 ワンピース ONE PIECE 夏目友人帳 HUNTER×HUNTER 獵人 すみっコぐらし 角落生物 トイ・ストーリー 玩具總動員 ガンダム 鋼彈 BLEACH 死神 店舗検索',link:'https://1kuji.com/shops',lt:'一番くじ倶楽部店舗検索',d:'不是每家超商都有，同一 IP 只屬一家鏈，先確認 IP 屬哪家再查附近取扱店。',closed:'依各超商門市，多數 24 小時',cls:' open',info:[['LAWSON','規模最大，偏遊戲・VTuber・偶像：学園アイドルマスター、ホロライブ、チェンソーマン、ドラゴンボール'],['FamilyMart','女性向・療癒系：ワンピース、夏目友人帳、HUNTER×HUNTER、すみっコぐらし'],['7-Eleven','偏少年・鋼彈・迪士尼：トイ・ストーリー、ガンダム、BLEACH、HUNTER×HUNTER'],['價格','一般一抽 ¥750–850，依系列標示'],['查法','出發前 1–2 週以目標 IP 查博多・天神周邊取扱店，分組跑']],trans:'博多・天神周邊門市，依店舗検索結果前往'},
 {n:'既有店補一番賞（彙整）',cat:'kuji',area:'博多・天神',dir:'ドリームカプセル 博多マルイ 駿河屋 BOOKOFF animate 福岡 一番くじ',kw:'一番賞 一番くじ ドリームカプセル 駿河屋 BOOKOFF #C-pla くじステ animate セガラッキーくじ ハイキュー 排球少年 博多マルイ ミーナ天神 PARCO ラシック',d:'這些店站內已有卡，此卡補抽賞資訊，逛扭蛋與周邊時順路抽。',closed:'依各店／設施',cls:' unknown',info:[['博多マルイ 6F','ドリームカプセル約 46 商品；駿河屋約 35 商品，兼中古補齊'],['BOOKOFF','ミーナ天神 7F／博多口店'],['#C-pla 天神西通り2号店','くじステ，至 23:00'],['animate','本店ラシック 8F／ANNEX PARCO 8F，另有セガラッキーくじ（ハイキュー!! 等）'],['注意','らしんばん、まんだらけ無常設抽賞，是中古補齊，不要預期可抽']],trans:'博多站與天神一帶，逛街順路'},
 {n:'一番賞玩法（價格・ラストワン・半券）',cat:'kuji',area:'抽賞前先看',dir:'一番くじ 公式 博多',kw:'一番賞 一番くじ 玩法 價格 ラストワン賞 半券 神殘り 殘骸 MASTERLISE 包套 ロット ダブルチャンス ONLINE 行李',link:'https://1kuji.com/',lt:'一番くじ官方',d:'無空籤必得一項，上位賞多為 MASTERLISE 模型，下位賞是壓克力立牌、毛巾等，部分可選款。',closed:'依各抽賞店鋪營業時間',cls:' unknown',info:[['價格','一般一抽 ¥750–850，特殊彈 ¥980–1,450'],['ラストワン賞','最後一籤額外得限定獎，每店每套 1 個'],['半券看剩獎','半券空格看剩獎；剩籤少且 A 賞還在是神殘り，上位全沒只剩大量下位是殘骸，跳過'],['包套','一ロット約 60–80 抽、約 ¥64,000，先問店員上限'],['海外旅客注意','ダブルチャンス與 ONLINE 寄送限日本國內，海外旅客不適用，不要為此多抽'],['行李','上位賞模型盒 20–30cm，先想行李空間']],trans:'博多・天神各抽賞店皆適用'},
 {n:'一番賞新作查詢',cat:'kuji',area:'全九州',dir:'一番くじ 福岡',kw:'一番賞 一番くじ 發售',d:'先查作品發售資訊，再依官方店舖清單找附近的賣場。',must:'查詢發售日與販售店家',tip:'庫存請以現場為準',link:'https://1kuji.com/',lt:'一番賞官網'},
 {n:'抽不到時的中古補齊路線',cat:'kuji',area:'博多マルイ→キャナルシティ→天神',dir:'駿河屋 博多マルイ らしんばん BOOKOFF ミーナ天神 まんだらけ 大名',kw:'一番賞 一番くじ 中古 補齊 駿河屋 らしんばん BOOKOFF まんだらけ 模型賞 下位賞 免稅 未開封',d:'想要特定款直接單買常比抽划算，模型賞中古常見 ¥3,000–6,000，約抽 4–7 回的金額。',closed:'依各店；らしんばん天神店週末祝日 19:30 關，まんだらけ大名 12:00 開、年中無休',cls:' unknown',info:[['路線','駿河屋博多マルイ 6F → らしんばん博多マルイ 7F → らしんばんキャナルシティ 4F → 天神（らしんばん天神店、BOOKOFF ミーナ天神、まんだらけ大名）'],['價格','模型賞中古常見 ¥3,000–6,000；下位賞 ¥300–1,000'],['注意','看未開封標籤與箱況；免稅 2026/11 起先付後退新制']],trans:'博多站出發，博多マルイ與キャナルシティ步行串連，再搭地鐵到天神'},
 {n:'Feed ME Orange 現搾柳橙汁自販機',cat:'vend',area:'地下鐵博多站',dir:'Feed ME Orange 博多駅 地下鉄',kw:'自販機 Feed ME Orange 柳橙汁 現搾 橙汁 博多駅',d:'現切現搾約 45 秒一杯，車站裡的新鮮柳橙汁。',closed:'依車站營運時間，無固定公休日',cls:' open',info:[['地址','地下鐵博多站博多改札口旁（另有福岡空港站、赤坂站）'],['時間','依車站營運'],['價格','¥500／杯（2024 年資料，現價未查證）']],trans:'博多站內'},
 {n:'ワンク「ガチャえもん」扭蛋式自販機',cat:'vend',area:'博多駅前',dir:'ワンク ガチャえもん 西日本シティビル 福岡市博多区博多駅前3-1-1',kw:'自販機 ワンク ガチャえもん 西日本シティ銀行 吉祥物 扭蛋式',d:'銀行吉祥物聯名商品 7 種，轉把手出貨的扭蛋式自販機。',closed:'依西日本シティビル營運',info:[['地址','福岡市博多區博多駅前 3-1-1 西日本シティビル 1F ATM 角落'],['時間','平日 7:00–23:00、土日祝 8:00–21:00'],['價格','未查證；可刷卡／交通 IC']],trans:'博多站步行約 5 分'},
 {n:'三陽「あじフライ」冷凍自販機',cat:'vend',area:'博多駅・天神駅・三陽ビル前',dir:'三陽 あじフライ 自販機 博多駅',kw:'自販機 三陽 あじフライ 炸竹莢魚 冷凍自販機 車站',warn:FROZEN_WARN,d:'長崎三陽的冷凍あじフライ，車站裡買得到。',closed:'依車站營運時間，無固定公休日',cls:' open',info:[['地址','博多駅、天神駅、三陽ビル前（原天神南／藥院為 2022 年舊設置點，已移設）'],['時間','依車站營運'],['價格','あじフライ 6 枚 ¥550 起（2022 年價格，現價未查證）']],trans:'博多站內'},
 {n:'ふくや冷凍自販機',cat:'vend',area:'博多站筑紫改札口',dir:'ふくや 冷凍自販機 博多駅 地下鉄',kw:'自販機 ふくや 明太子 ピロシキ 冷凍自販機 博多駅',warn:FROZEN_WARN,d:'明太子老店ふくや的冷凍自販機，有ピロシキ等商品。',closed:'依車站營運時間，無固定公休日',cls:' open',info:[['地址','地下鐵博多站筑紫改札口'],['時間','依車站營運'],['價格','未查證']],trans:'博多站內'},
 {n:'かさの家梅ヶ枝餅冷凍自販機',cat:'vend',area:'博多站・福岡空港站',dir:'かさの家 梅ヶ枝餅 自販機 博多駅 地下鉄',kw:'自販機 かさの家 梅ヶ枝餅 梅枝餅 冷凍自販機 太宰府',warn:FROZEN_WARN,d:'太宰府名店かさの家的冷凍梅ヶ枝餅，車站就能買。',closed:'依車站營運時間，無固定公休日',cls:' open',info:[['地址','地下鐵博多站博多改札口、福岡空港站'],['時間','依車站營運'],['價格','5 個入 ¥750（2024 年資料，現價未查證）']],trans:'博多站內'},
 {n:'ブルーミング中西手帕／T恤自販機',cat:'vend',area:'博多站・福岡空港站',dir:'ブルーミング中西 自販機 博多駅',kw:'自販機 ブルーミング中西 手帕 T恤 環保袋 聯名',d:'手帕、環保袋、T 恤的自販機，聯名款輪替上架。',closed:'依車站營運時間，無固定公休日',cls:' open',info:[['地址','JR 博多站北口改札內、地下鐵博多站中央改札內、福岡空港站'],['時間','依車站營運'],['價格','未查證']],trans:'博多站內（改札內，需入站）'},
 {n:'天神南站冷凍自販機群',cat:'vend',area:'天神南站',dir:'天神南駅 冷凍自販機 福岡',kw:'自販機 天神南 馬刺し B級グルメ あじフライ 冷凍自販機 三台',warn:FROZEN_WARN,d:'改札外三台並列：馬刺し、全國 B 級グルメ、三陽あじフライ。',closed:'依車站營運時間，無固定公休日',cls:' open',info:[['地址','地鐵七隈線天神南站改札外'],['時間','依車站營運'],['價格','未查證']],trans:'博多搭地鐵約 10 分到天神南站'},
 {n:'LARKS 阿蘇あか牛「肉扭蛋」自販機',cat:'vend',area:'天神地下街',dir:'LARKS あか牛 肉ガチャ 天神地下街 福岡',kw:'自販機 LARKS あか牛 肉扭蛋 肉ガチャ 天神地下街 明太フランス',warn:FROZEN_WARN,d:'阿蘇あか牛「肉扭蛋」無空獎，另有漢堡排、やまや明太フランス等輪替。',closed:'公休依設施。現況未查證，出發前確認',cls:' unknown',info:[['地址','天神地下街地下鐵資訊處旁'],['時間','依設施時間'],['價格','未查證']],trans:'博多搭地鐵約 12 分到天神站'},
 {n:'だし道楽出汁自販機（春吉）',cat:'vend',area:'春吉',dir:'だし道楽 自販機 福岡市中央区春吉1-1-1',kw:'自販機 だし道楽 出汁 飛魚 春吉 24小時',d:'瓶內整隻烤飛魚看得到，出汁自販機的代表作。',closed:'無休（戶外 24 小時）',cls:' open',info:[['地址','福岡市中央區春吉 1-1-1 停車場內'],['時間','戶外 24 小時'],['價格','500ml ¥700（2018 年資料，現價未查證）；福岡僅春吉與小倉 2 處']],trans:'櫛田神社前站步行約 10 分；博多出發約 15 分'},
 {n:'manu coffee 咖啡豆自販機',cat:'vend',area:'春吉・渡辺通',dir:'manu coffee 春吉店 福岡市中央区渡辺通3-11-2',kw:'自販機 manu coffee マヌコーヒー 咖啡豆 春吉 PayPay',d:'自家烘焙咖啡豆 250g 自販機，半夜也能買伴手禮。',closed:'無休（24 小時）',cls:' open',info:[['地址','福岡市中央區渡辺通 3-11-2 manu coffee 春吉店前'],['時間','24 小時'],['價格','未查證；現金千元鈔與 PayPay']],trans:'渡辺通站步行約 5 分；博多出發約 15 分'},
 {n:'美野島食品自販機街三連',cat:'vend',area:'美野島',dir:'美野島 自販機 とり田 鉄なべ 福岡市博多区美野島',kw:'自販機 美野島 とり田 水炊き 鉄なべ 餃子 ヌルボン 和牛 冷凍自販機',warn:FROZEN_WARN,d:'三台食品自販機並排：とり田水炊き、鉄なべ餃子、ヌルボン和牛。',closed:'無休（24 小時）',cls:' open',info:[['地址','福岡市博多區美野島一帶（三台並列）'],['時間','24 小時'],['價格','とり田水炊き ¥2,300、鉄なべ餃子 28 個 ¥1,000、ヌルボン和牛價格未查證（2022–2023 年資料）']],trans:'博多站步行約 20–25 分，一次看三台'},
 {n:'竹乃屋とりかわ＋つまんでご卵雞蛋自販機',cat:'vend',area:'博多駅南',dir:'竹乃屋 とりかわ 自販機 福岡市博多区博多駅南4-18-27',kw:'自販機 竹乃屋 とりかわ 雞皮 つまんでご卵 雞蛋 博多駅南',warn:FROZEN_WARN+'雞蛋與雞皮不可帶回台。',d:'とりかわ與雞蛋的自販機，博多名物半夜也買得到。',closed:'無休（24 小時）',cls:' open',info:[['地址','福岡市博多區博多駅南 4-18-27'],['時間','24 小時'],['價格','雞蛋 10 個 ¥400、とりかわ 5 本 ¥650 起（2022 年資料，現價未查證）']],trans:'博多站步行約 15 分，或搭巴士約 8 分'},
 {n:'グルメスターズ全國名店冷凍自販機（奈良屋町）',cat:'vend',area:'奈良屋町',dir:'グルメスターズ 自販機 福岡市博多区奈良屋町4-7',kw:'自販機 グルメスターズ 名店 冷凍自販機 ふぐちり鍋 ホルモン 奈良屋町',warn:FROZEN_WARN,d:'全國名店冷凍食品輪替：ふぐちり鍋、天神ホルモン、蛋糕可麗餅等，觸控面板多種支付。',closed:'無休（戶外 24 小時）；現況未查證，出發前確認',cls:' unknown',info:[['地址','福岡市博多區奈良屋町 4-7 付近'],['時間','戶外 24 小時'],['價格','未查證']],trans:'櫛田神社前站步行約 5 分；博多出發約 12 分'},
 {n:'昆蟲食自販機（中洲）',cat:'vend',area:'中洲',dir:'昆蟲食 自販機 福岡市博多区中洲2-5-18',kw:'自販機 昆蟲食 昆虫食 炸蟋蟀 蟋蟀餅乾 中洲',d:'炸蟋蟀、蟋蟀餅乾、昆蟲巧克力，挑戰型自販機。',closed:'無休（戶外 24 小時）',cls:' open',info:[['地址','福岡市博多區中洲 2-5-18 藥局旁'],['時間','戶外 24 小時'],['價格','未查證']],trans:'中洲川端站步行約 5 分；博多出發約 12 分'},
 {n:'油山観音御守自販機',cat:'vend',area:'城南區東油山',dir:'油山観音 福岡市城南区東油山508',kw:'自販機 油山観音 御守自販機 御守 授與 城南区',d:'境內御守自販機 12 品目，24 小時授與。',closed:'無休（境內 24 小時授與）',cls:' open',info:[['地址','福岡市城南區東油山 508 油山観音境內'],['時間','24 小時授與'],['價格','未查證']],trans:'博多搭巴士轉乘約 50–60 分，或計程車約 30 分；白天前往'},
 {n:'NEW ERA STAND 自販機',cat:'vend',area:'福岡空港國內線 2F',route:1,dir:'NEW ERA STAND 福岡空港 国内線',kw:'自販機 NEW ERA ニューエラ 福岡空港 帽子 空港限定 順路',d:'帽子、襪子、T 恤自販機，含空港限定款。',closed:'依福岡空港國內線營運時間',cls:' open',info:[['地址','福岡空港國內線航廈 2F'],['時間','5:30–22:30'],['價格','未查證']],trans:'博多搭地鐵約 5 分到福岡空港站'},
 {n:'柳川鰻魚自販機',cat:'vend',area:'西鐵柳川站西口',route:1,dir:'柳川 鰻魚 自販機 西鉄柳川駅',kw:'自販機 柳川 鰻魚 うなぎ せいろ蒸し 冷凍自販機 順路',warn:FROZEN_WARN,d:'鰻魚せいろ蒸し冷凍自販機，去柳川順路。',closed:'依西鐵柳川站營運時間',cls:' open',info:[['地址','西鐵柳川站西口'],['時間','未查證（車站旁自販機）'],['價格','せいろ蒸し ¥3,240 等（2023 年資料，現價未查證）']],trans:'博多地鐵轉西鐵約 50 分到柳川站'},
 {n:'杉永蒲鉾かまぼこ自販機',cat:'vend',area:'JR 長崎站',route:1,dir:'杉永蒲鉾 自販機 JR長崎駅',kw:'自販機 杉永蒲鉾 かまぼこ かんぼこ 長崎 順路',warn:FROZEN_WARN,d:'約 30 種長崎かんぼこ，多數 ¥200–550，去長崎順路。',closed:'依車站營運時間，無固定公休日',cls:' open',info:[['地址','JR 長崎站改札外'],['時間','依車站營運'],['價格','多數 ¥200–550（現價未查證）']],trans:'博多搭特急＋新幹線約 1 小時 50 分到長崎站'},
 {n:'宮本精肉舗馬刺し自販機（熊本）',cat:'vend',area:'熊本・南熊本',route:1,dir:'宮本精肉舗 熊本市中央区南熊本5-5-12',kw:'自販機 宮本精肉舗 馬刺し 馬肉 熊本 南熊本 冷凍自販機 順路',warn:FROZEN_WARN,d:'精肉店的馬刺し自販機，熊本一日遊順路的一站。',closed:'官方未標定休日。專程前往先確認現況',cls:' unknown',info:[['地址','熊本市中央區南熊本 5-5-12'],['時間','未查證'],['價格','馬刺し組 ¥3,500 起（2021 年資料，現價未查證）']],trans:'南熊本站步行約 1 分；博多搭新幹線約 40 分到熊本再轉車'}
];
function gachaCard(c){
  var rows=c.info.slice();if(!c.link)rows.push(['官方連結','未查證']);
  return '<article class="card" data-gcat="'+c.cat+'" data-route="'+(c.route?1:0)+'"><div class="head"><h3>'+c.n+'</h3><span class="area">'+c.area+'</span></div>'
   +'<div><span class="tag">'+GACHALABEL[c.cat]+'</span>'+(c.route?'<span class="tag niche">順路型</span>':'')+'</div>'
   +warnHtml(c)+'<p class="desc">'+brief(c.d,true)+'</p>'
   +'<div class="closed'+(c.cls||'')+'"><b>公休日／休店日：</b>'+c.closed+'</div>'+infoHtml({info:rows})
   +'<div class="trans">博多出發：'+c.trans+'</div>'
   +'<div class="links">'+linkHtml(c)+'<a class="btn sm ghost" target="_blank" rel="noopener" href="'+gDir(c.dir||(c.n+' 福岡'))+'">Google 路線</a>'
   +'<a class="btn sm ghost" target="_blank" rel="noopener" href="'+gSearch(c.dir||(c.n+' 福岡'))+'">地圖位置</a></div></article>';
}
document.getElementById('gachaCards').innerHTML=GACHAS.map(gachaCard).join('');
function applyGachaFilter(f){
  var shown=0;
  document.querySelectorAll('#gachaCards .card').forEach(function(card){
    var ok=(f==='all'||(f==='route'?card.dataset.route==='1':card.dataset.gcat===f));
    card.classList.toggle('hidden',!ok); if(ok)shown++;
  });
  document.getElementById('gachaCount').textContent=(f==='all'?'全部共 ':'此分類共 ')+shown+' 處';
  document.getElementById('gachaEmpty').classList.toggle('hidden',shown>0);
}
document.querySelectorAll('.gacha-chip').forEach(function(ch){
  ch.addEventListener('click',function(){
    document.querySelectorAll('.gacha-chip').forEach(function(x){x.setAttribute('aria-pressed','false');});
    ch.setAttribute('aria-pressed','true');
    applyGachaFilter(ch.dataset.g);
  });
});
applyGachaFilter('all');

/* ---------- 置物櫃・行李（2026-12-12 查證；價格／付款查不到寫未查證） ---------- */
var LOCKERLABEL={hakata:'博多站',tenjin:'天神',spot:'空港・景點',service:'人工寄放・配送'};
var LOCKERS=[
 {n:'行李寄放怎麼選',cat:'alert',area:'先看這張',dir:'博多駅 コインロッカー',kw:'行李寄放 置物櫃 宅配',d:'先向旅宿確認是否提供寄放服務，若不提供，再查車站置物櫃或預約寄放點。',info:[['提醒','確認行李尺寸、服務時間和取件方式。']]},
 {n:'地下鐵博多站置物櫃（大箱首選）',cat:'hakata',area:'地下鐵博多站',dir:'地下鉄博多駅 コインロッカー',kw:'置物櫃 コインロッカー 地下鐵 博多站 大箱 特大 IC',link:'https://subway.city.fukuoka.lg.jp/las/',lt:'福岡市地下鐵官方',d:'空港線大 184 口、特大 13 口，全區大箱櫃最多，28 吋優先找這裡。',info:[['位置','地下鐵博多站改札外多處'],['尺寸・價格','標準 ¥500／中 ¥700／大 ¥900／特大 ¥1,200'],['付款','全數支援交通系 IC'],['時間','首班至末班車，最長 3 日；末班車後取不出']]},
 {n:'JR 博多站筑紫口側置物櫃',cat:'hakata',area:'JR 博多站筑紫口',dir:'JR博多駅 筑紫口 コインロッカー',kw:'置物櫃 コインロッカー JR 博多站 筑紫口 ひかり広場 24小時',link:'https://sn-fukuoka.com/pages/58/',lt:'官方資訊頁',d:'日本旅行旁 221 台是全站最大群，大 58 口、特大 16 口。',info:[['位置','日本旅行旁 221 台；新幹線 2F ひかり広場 110 台；筑紫口軒下 64 台'],['尺寸・價格','價格未查證（2026-12 改價未列新價），現場確認'],['付款','現金／鐵道系 IC'],['時間','日本旅行旁 5:00–24:30；筑紫口軒下 24 小時']]},
 {n:'JR 博多站通常型置物櫃（中央改札／博多口側）',cat:'hakata',area:'JR 博多站博多口',dir:'JR博多駅 中央改札 コインロッカー',kw:'置物櫃 コインロッカー JR 博多站 中央改札 博多口 特大',d:'博多口側進站前先寄，但特大全站僅 5 口，大箱不要只指望這側。',info:[['位置','中央改札／博多口側'],['尺寸・價格','最小 ¥400／小 ¥500／中 ¥800／大 ¥1,000／特大 ¥1,200；全站大 135 口、特大僅 5 口'],['付款','未查證，備現金與交通系 IC'],['時間','約 5:00–24:30，進站前先寄']]},
 {n:'JR 博多シティ置物櫃（AMU／くうてん／DEITOS）',cat:'hakata',area:'JR 博多シティ',dir:'JR博多シティ コインロッカー アミュプラザ博多',kw:'置物櫃 コインロッカー JR博多シティ AMU くうてん DEITOS',link:'https://jrhakatacity.com/coinlocker/',lt:'JR 博多シティ官方',d:'商場內多處分散，くうてん大櫃合計 66 口，逛街順路寄。',info:[['位置','AMU B1F／AMU 3F（大 64 口）／くうてん 9–10F（大合計 66 口）／DEITOS Annex 1F'],['尺寸・價格','小 ¥500／中 ¥800／大 ¥1,000／特大 ¥1,200'],['付款','くうてん無現金專用櫃，備交通系 IC'],['時間','AMU B1F 5:30–24:00；AMU 3F 9:30–21:30；くうてん 10:00–23:00；DEITOS Annex 1F 24 小時']]},
 {n:'KITTE 博多 10F 置物櫃（最便宜）',cat:'hakata',area:'KITTE 博多 10F',dir:'KITTE博多 コインロッカー',kw:'置物櫃 コインロッカー KITTE博多 最便宜 信用卡 QR',link:'https://hakata.jp-kitte.jp/',lt:'KITTE 博多官方',d:'大櫃只要 ¥700 是博多站周邊最便宜，付款方式也最齊。',info:[['位置','KITTE 博多 10F'],['尺寸・價格','小 ¥300／中 ¥500／大 ¥700'],['付款','現金、信用卡感應、電子錢、QR、交通系 IC'],['時間','10:30–23:00，僅限當日']]},
 {n:'可預約智慧櫃 SPACER（博多站）',cat:'hakata',area:'博多站 1F・2F',dir:'SPACER 博多駅 コインロッカー',kw:'置物櫃 コインロッカー SPACER 預約 智慧櫃 無現金',link:'https://spacer.co.jp/',lt:'SPACER 官方',d:'手機先預約卡位，不怕到場才發現大櫃滿了。',info:[['位置','博多站 1F＋2F バスターミナル連絡通路'],['尺寸・價格','小 ¥500／中 ¥800／大 ¥1,000／24 小時'],['付款','無現金，手機預約'],['時間','5:00–23:00']]},
 {n:'博多バスターミナル置物櫃',cat:'hakata',area:'博多巴士總站',dir:'博多バスターミナル コインロッカー',kw:'置物櫃 コインロッカー 博多バスターミナル 巴士總站',d:'巴士總站 B1–3F 多處有櫃，搭巴士前順路寄。',info:[['位置','博多バスターミナル B1–3F 多處'],['尺寸・價格','現行價格與櫃數未查證，現場確認'],['付款','未查證，備現金與交通系 IC'],['時間','未查證，依設施時間']]},
 {n:'地下鐵天神站置物櫃',cat:'tenjin',area:'地下鐵天神站',dir:'地下鉄天神駅 コインロッカー',kw:'置物櫃 コインロッカー 地下鐵 天神站 大箱 特大 IC',link:'https://subway.city.fukuoka.lg.jp/las/',lt:'福岡市地下鐵官方',d:'大 115 口、特大 12 口，天神逛街寄大箱首選這裡。',info:[['位置','地下鐵天神站改札外多處，連通天神地下街'],['尺寸・價格','標準 ¥500／中 ¥700／大 ¥900／特大 ¥1,200'],['付款','全數支援交通系 IC'],['時間','首班至末班車，最長 3 日']]},
 {n:'地下鐵天神南站置物櫃',cat:'tenjin',area:'地下鐵天神南站',dir:'地下鉄天神南駅 コインロッカー',kw:'置物櫃 コインロッカー 地下鐵 天神南站',d:'有大櫃但無特大，28 吋先確認放不放得下再寄。',info:[['位置','地下鐵天神南站'],['尺寸・價格','標準 ¥500／中 ¥700／大 ¥900，無特大'],['付款','未查證，備現金'],['時間','依車站營運，最長 3 日']]},
 {n:'西鉄福岡（天神）站＋高速巴士總站置物櫃',cat:'tenjin',area:'西鐵天神站',dir:'西鉄福岡（天神）駅 コインロッカー',kw:'置物櫃 コインロッカー 西鐵 天神站 高速巴士總站 三越口',d:'三越口附近櫃數最多，去太宰府、柳川前寄這裡。',info:[['位置','西鐵福岡（天神）站改札外多處＋天神高速巴士總站，三越口附近最多'],['尺寸・價格','小 ¥500／中 ¥700／大 ¥900／特大 ¥1,200'],['付款','未查證，備現金與交通系 IC'],['時間','首班至末班車，上限 3 日']]},
 {n:'天神地下街／ソラリアステージ／PARCO（無自有櫃）',cat:'tenjin',area:'天神商場',dir:'天神地下街 コインロッカー',kw:'置物櫃 コインロッカー 天神地下街 ソラリアステージ PARCO 渡辺通',d:'商場官方未查到自有置物櫃，改用連通的地下鐵天神站櫃與西鐵站連絡口櫃。',info:[['位置','天神地下街、ソラリアステージ、PARCO 內勿宣稱有櫃'],['尺寸・價格','改用地下鐵天神站（大 ¥900／特大 ¥1,200）或西鐵站連絡口櫃'],['付款','地下鐵櫃全 IC 支援'],['時間','首班至末班車；渡辺通站僅標準 5／中 3 口，28 吋放不下，勿在此寄大箱']]},
 {n:'福岡空港コインロッカー',cat:'spot',area:'福岡空港',dir:'福岡空港 コインロッカー',kw:'置物櫃 コインロッカー 福岡空港 機場 大ワイド 28吋',link:'https://fukuoka-airport.jp/service/m-coin-locker.html',lt:'福岡空港官方',d:'大ワイド寬 45cm，28 吋以上找這個；全在安檢前，寄完再去報到。',info:[['位置','國內線 4 處（B2F 地下鐵アクセスホール 94 台最多）、國際線 3 處，全在安檢前'],['尺寸・價格','小 ¥400／中 ¥600／大 ¥800／特大 ¥900／大ワイド ¥1,200'],['付款','現金、交通系 IC 為主'],['時間','最長含起始日 7 日']]},
 {n:'キャナルシティ博多置物櫃',cat:'spot',area:'Canal City 博多',dir:'キャナルシティ博多 コインロッカー',kw:'置物櫃 コインロッカー キャナルシティ Canal City 大型箱',link:'https://canalcity.co.jp/service',lt:'Canal City 官方',d:'センターウォーク B1F 櫃高至 116.2cm',info:[['位置','センターウォーク B1F 最大'],['尺寸・價格','¥400–1,300，櫃高至 116.2cm'],['付款','未查證，備現金與百圓硬幣'],['時間','7:00–翌 0:30，最長 3 日']]},
 {n:'西鉄太宰府站置物櫃＋太宰府館人工寄放',cat:'spot',area:'太宰府',dir:'西鉄太宰府駅 コインロッカー',kw:'置物櫃 コインロッカー 西鐵 太宰府站 太宰府館 人工寄放',d:'特大僅 2 個、平日也常早早滿櫃，勿全員指望這裡。',info:[['位置','西鉄太宰府站改札外 1F 観光案内所旁'],['尺寸・價格','小 ¥500／中 ¥700／大 ¥900／特大 ¥1,000（僅 2 個）'],['付款','未查證，備現金'],['時間','依車站營運；人工寄放太宰府館 ¥800／個']]},
 {n:'一日遊目的地車站置物櫃（彙整）',cat:'spot',area:'九州各站',dir:'JR九州 コインロッカー',kw:'置物櫃 コインロッカー 門司港 小倉 熊本 長崎 由布院 筑前前原 唐津 柳川 一日遊',d:'太宰府、唐津、筑前前原大櫃少，行李留博多不要帶去。',info:[['共通價格','JR 九州共通價小 ¥500／中 ¥700／大 ¥800／特大 ¥1,000（由布院高一級）'],['櫃量充裕','熊本站大 66 口、長崎站大 114／特大 12 口、由布院特大 28 口'],['櫃量吃緊','門司港大 9／特大 1 口、小倉大 34 口無特大、唐津大 7 口易滿、西鉄柳川價格未查證'],['人工寄放替代','由布院站旁ゆふいんチッキ L ¥800，9:00–17:00，17:00 後無法領取；筑前前原僅中型 9 個大箱放不下，改北口糸島市観光協会人工寄放 ¥500／件，9:00–17:00']]},
 {n:'Crosta 博多（人工寄放首選）',cat:'service',area:'JR 博多站 2F',dir:'Crosta博多 JR博多駅 ひかり広場',kw:'人工寄放 行李寄放 Crosta 博多 ひかり広場 30日',link:'https://handsfree-japan.com/hakata/',lt:'Crosta 官方',d:'¥1,000／件／日、年中無休、最長 30 日，多件大箱以這裡為主。',info:[['位置','JR 博多站 2F ひかり広場改札外'],['尺寸・價格','¥1,000／件／日；單件長 2m 以內、30kg 以內'],['付款','未查證，現場確認'],['時間','9:00–20:00 年中無休，最長 30 日；土日祝可能客滿暫停']]},
 {n:'JR 九州博多站手荷物預かり所',cat:'service',area:'JR 博多站 1F',dir:'JR九州 博多駅 手荷物預かり所',kw:'人工寄放 行李寄放 JR九州 博多站 手荷物預かり所',d:'大型箱可寄，但 18:30 就關門，晚餐後領不適合。',info:[['位置','JR 博多站 1F 大廳'],['尺寸・價格','通常期 ¥1,000／件／日'],['付款','未查證，現場確認'],['時間','10:30–18:30']]},
 {n:'TABINAKA（KITTE 博多マルイ 2F）',cat:'service',area:'KITTE 博多マルイ 2F',dir:'TABINAKA 博多マルイ',kw:'人工寄放 行李寄放 TABINAKA KITTE博多 預約 自由取放',link:'https://tabinaka-hakata.com/price/',lt:'TABINAKA 官方',d:'營業到 21:00 最晚，可事前預約，寄放期間可自由取放。注意：2026-11-01 起寄放料金已調漲，下方為舊價，出發前查官方現價。',info:[['位置','KITTE 博多マルイ 2F'],['尺寸・價格','舊價 S ¥600／M ¥1,000／L ¥1,400／日（2026-11-01 起已調漲，現價出發前查官方）'],['付款','未查證，預約時確認'],['時間','10:00–21:00']]},
 {n:'福岡空港人工寄放（國際線 1F）',cat:'service',area:'福岡空港國際線 1F',dir:'福岡空港国際線 手荷物預かり',kw:'人工寄放 行李寄放 福岡空港 佐川急便 ヤマト DELIBAG',d:'退房日直奔機場的人工寄放選擇，佐川開到 21:40 最晚。',info:[['位置','福岡空港國際線 1F（國內線人工寄放官方未掲載，改用置物櫃）'],['尺寸・價格','佐川急便 100cm 以內 ¥500／101–200cm ¥1,000／件／日；ヤマト ¥1,000／件；DELIBAG ¥500／件'],['付款','未查證，現場確認'],['時間','佐川 7:30–21:40；ヤマト 7:30–20:00；DELIBAG 8:00–18:00']]},
 {n:'ecbo cloak（手機預約寄店家）',cat:'service',area:'博多・天神',dir:'ecbo cloak 博多 天神',kw:'人工寄放 行李寄放 ecbo cloak 預約 店家 ',link:'https://cloak.ecbo.io/',lt:'ecbo cloak 官方',d:'手機預約寄提攜店家。',info:[['位置','博多、天神有據點，依預約畫面選店'],['尺寸・價格','包包約 ¥500、行李箱約 ¥800／日，現行以預約畫面為準'],['付款','手機預約付款'],['時間','依各店營業時間；各店容量有限，多件可能拆多店，提前預約']]},
 {n:'行李配送（彙整）',cat:'service',area:'博多・機場',dir:'Crosta博多 福岡空港 荷物配送',kw:'行李配送 Crosta DELIBAG CARGO PASS 機場配送 自領',d:'送飯店型要先向旅宿確認代收規定，改用櫃台自領型，退房日省回博多站一趟。',info:[['Crosta ⇄ 機場','一律 ¥1,500／件，12:00 前寄、14:00 後領'],['DELIBAG','飯店門口本人取件 → 機場 ¥1,000／件，前日預約，機場 18:00 前自領'],['CARGO PASS','機場市區當日配送 ¥550 起，不收無人飯店'],['計價注意','配送按件計，無團體折扣']]},
 {n:'置物櫃使用注意',cat:'tips',area:'寄之前先看',dir:'ロッカーコンシェルジュ JR博多駅',kw:'置物櫃 コインロッカー 使用注意 空櫃查詢 ロッカーコンシェルジュ IC卡 滿櫃',link:'https://fujielectric.co.jp/fit/solution/locker/',lt:'ロッカーコンシェルジュ',d:'大／特大口數少',info:[['最長天數','一般車站櫃含開始日 3 日、空港櫃 7 日；計日切換多為 0 時，開櫃取出即結束，再寄重新付費'],['滿櫃對策','多件大箱以人工寄放為主、置物櫃為輔，拆 2–3 個據點'],['空櫃查詢','ロッカーコンシェルジュ可查 JR 博多站＋地下鐵天神／博多站空櫃；SPACER 可預約卡位'],['使用提醒','IC 卡開櫃須同一張卡、餘額不足先加值；寄放當下拍櫃號、樓層、地標傳群組；現金、貴重品、危險物勿寄']]}
];
function lockerCard(c){
  var rows=c.info.slice();if(!c.link)rows.push(['官方連結','未查證']);
  var tag=(c.cat==='alert')?'<span class="tag niche">重要提醒</span>':(c.cat==='tips'?'<span class="tag niche">使用注意</span>':'<span class="tag">'+LOCKERLABEL[c.cat]+'</span>');
  return '<article class="card'+(c.cat==='alert'?' alert':(c.cat==='tips'?' tips':''))+'" data-lcat="'+c.cat+'"><div class="head"><h3>'+c.n+'</h3><span class="area">'+c.area+'</span></div>'
   +'<div>'+tag+'</div>'
   +warnHtml(c)+'<p class="desc">'+brief(c.d,true)+'</p>'
   +infoHtml({info:rows})
   +'<div class="links">'+linkHtml(c)+'<a class="btn sm ghost" target="_blank" rel="noopener" href="'+gDir(c.dir||(c.n+' 福岡'))+'">Google 路線</a>'
   +'<a class="btn sm ghost" target="_blank" rel="noopener" href="'+gSearch(c.dir||(c.n+' 福岡'))+'">地圖位置</a></div></article>';
}
document.getElementById('lockerCards').innerHTML=LOCKERS.map(lockerCard).join('');
function applyLockerFilter(f){
  var shown=0;
  document.querySelectorAll('#lockerCards .card').forEach(function(card){
    var pinned=(card.dataset.lcat==='alert'||card.dataset.lcat==='tips');
    var ok=pinned||f==='all'||card.dataset.lcat===f;
    card.classList.toggle('hidden',!ok); if(ok&&!pinned)shown++;
  });
  document.getElementById('lockerCount').textContent=(f==='all'?'全部共 ':'此分類共 ')+shown+' 處';
  document.getElementById('lockerEmpty').classList.toggle('hidden',shown>0);
}
document.querySelectorAll('.locker-chip').forEach(function(ch){
  ch.addEventListener('click',function(){
    document.querySelectorAll('.locker-chip').forEach(function(x){x.setAttribute('aria-pressed','false');});
    ch.setAttribute('aria-pressed','true');
    applyLockerFilter(ch.dataset.l);
  });
});
applyLockerFilter('all');

document.getElementById('chainCards').innerHTML=CHAINS.filter(function(c){return c.cat!=='limited';}).map(chainCard).join('');
document.getElementById('limitedCards').innerHTML=CHAINS.filter(function(c){return c.cat==='limited'||c.limited;}).map(chainCard).join('');
document.getElementById('limitedCount').textContent='共 '+CHAINS.filter(function(c){return c.cat==='limited'||c.limited;}).length+' 項';
function applyChainFilter(f){
  var shown=0;
  document.querySelectorAll('#chainCards .card').forEach(function(card){
    var ok=(f==='all'||card.dataset.hcat===f);
    card.classList.toggle('hidden',!ok); if(ok)shown++;
  });
  document.getElementById('chainCount').textContent=(f==='all'?'全部共 ':'此分類共 ')+shown+' 項';
  document.getElementById('chainEmpty').classList.toggle('hidden',shown>0);
}
document.querySelectorAll('.chain-chip').forEach(function(ch){
  ch.addEventListener('click',function(){
    document.querySelectorAll('.chain-chip').forEach(function(x){x.setAttribute('aria-pressed','false')});
    ch.setAttribute('aria-pressed','true');
    applyChainFilter(ch.dataset.h);
  });
});
applyChainFilter('all');

/* fun (karaoke / sento / live / market / cinema / night / rainy) render + filter */
var ACTS=[
 {n:'JOYSOUND 博多口駅前店',cat:'karaoke',area:'博多站博多口 步行 3 分',mins:6,d:'對海外旅客最友善的一家：官方海外 MEMBER PASS 出示畫面（截圖可）就是會員價，免註冊、免裝 App。營業 11:00–翌 6:00，點歌平板可切繁體中文。',must:'出發前先存好海外 Pass 頁面；中文歌與動畫歌用 JOYSOUND 找最快',tip:'深夜入場與點酒可能驗護照年齡；價格依店鋪價目表'},
 {n:'カラオケまねきねこ 天神大名店',cat:'karaoke',area:'天神・大名（24 小時）',mins:16,d:'全店會員制的人氣連鎖，同行一位代表用護照就能在櫃檯入會。多數店可自帶食物飲料，買超商炸物進去配歌剛好。',must:'平日晚間 2 小時含飲料約 ¥1,691／人（會員試算）；早晨時段更便宜',tip:'一人一杯 ¥451 起；會員 App 全國通用'},
 {n:'カラオケ館 天神本店',cat:'karaoke',area:'天神（至翌 6:00，週六至翌 8:00）',mins:16,d:'機種最齊的旗艦級店舖，JOYSOUND 與 DAM 新機任選。App 會員免費註冊，會員價約為一般價的 75 折。',must:'平日白天會員 ¥240／30 分，先裝 App 再進店最划算',tip:'一杯飲料 ¥470 起；First Class 包廂需加價'},
 {n:'ビッグエコー Big Echo 博多站周邊店',cat:'karaoke',area:'博多站 筑紫口・博多口 多店',mins:6,d:'DAM 直營連鎖，博多站兩側都有分店，臨時起意走路就到。常有動畫與藝人聯名包廂，App 會員可累積點數。',must:'先查當期聯名包廂；會員 ¥360／30 分起（西中洲本店晚間例）',tip:'出發前先裝官方 App 註冊會員'},
 {n:'ジャンカラ 天神大名 Resort＆Uta',cat:'karaoke',area:'天神（24 小時）',mins:16,d:'軟性飲料喝到飽直接含在室料裡，深夜總價常是五家中最便宜。Web 可先查空室與預約，不用現場碰運氣。',must:'夜間フリータイム會員約 ¥1,490 起，唱整晚選這個',tip:'平日夜間會員 ¥390／30 分、一般 ¥470／30 分（飲料吧含價）'},
 {n:'鶴亀湯',cat:'sento',area:'博多・住吉',mins:5,d:'博多地區的社區錢湯，就在住吉一帶，走路去泡個湯再回飯店睡覺剛好。老派浴場氛圍，泡完在販賣機買瓶牛奶是標準收尾。',must:'大人 ¥550；15:00–23:30',tip:'週日公休。毛巾與盥洗用品自備或現場買',limited:'週日休'},
 {n:'本庄湯',cat:'sento',area:'天神・今泉',mins:16,d:'天神逛街區裡的人氣錢湯，評價高、在地人愛用，逛完 PARCO 與百貨走過來泡湯，動線很順。',must:'大人 ¥550；16:00–24:00，是市區開最晚的錢湯之一',tip:'週三公休',limited:'週三休'},
 {n:'大徳湯',cat:'sento',area:'博多・千代',mins:14,d:'博多區的老字號錢湯，有氣泡浴與電氣浴等傳統設備，從博多站搭車一小段就到，觀光客少、氣氛在地。',must:'大人 ¥550；15:00–24:00',tip:'週一公休',limited:'週一休'},
 {n:'みなと温泉 波葉の湯',cat:'sento',area:'Bayside Place 博多',mins:18,d:'博多灣邊的天然溫泉大眾湯，有露天與岩盤浴，是市區方便的大型溫浴。看完 Marine Messe 的 Live 走過來剛好。',must:'大人約 ¥1,000–1,150；10:00–23:00（受付至 22:15）',tip:'毛巾等備品齊全可空手去；與平井大演唱會同區可連排'},
 {n:'博多天然温泉 八百治の湯',cat:'sento',area:'博多站博多口 步行 5 分',mins:7,d:'車站旁旅館附設的天然溫泉，早、午分段營業到 24:00，長程日回博多站後直接泡湯解疲勞，不用再轉車。',must:'平日 ¥1,200／土日祝 ¥1,400（入湯稅另計）；6:30–9:30、12:00–24:00',tip:'最後一天離開前想泡湯選這家最近'},
 {n:'照葉スパリゾート Teruha Spa Resort',cat:'sento',area:'東區・Island City',mins:30,d:'九州數一數二大的溫浴度假設施：多種浴池、岩盤浴、漫畫與休息區可以待大半天，雨天或放空日的一日型備案。',must:'從博多・天神有接駁或巴士路線，先查官方交通頁',tip:'設施大、人潮多，週末建議早去；館內餐飲與休息區齊全'},
 {n:'Zepp Fukuoka',cat:'live',area:'唐人町',dirq:'Zepp Fukuoka',d:'喜歡站席現場演出，可以從場館節目表找樂團和歌手。',must:'核對演出場次和售票管道',tip:'確認取票方式、末班車與入場規則'},
 {n:'Marine Messe 福岡',cat:'live',area:'博多碼頭',dirq:'Marine Messe 福岡',d:'大型演唱會場館，入場前先確認館別與散場交通。',must:'核對演出場次和售票管道',tip:'確認取票方式、末班車與入場規則'},
 {n:'福岡 Sunpalace',cat:'live',area:'博多碼頭',dirq:'福岡 Sunpalace',d:'座席型音樂廳，適合先看演出場次與座位圖。',must:'核對演出場次和售票管道',tip:'確認取票方式、末班車與入場規則'},
 {n:'天神 Live House 巡禮：DRUM LOGOS・BEAT STATION・DRUM Be-1',cat:'live',area:'天神・大名・親不孝通',mins:16,d:'福岡獨立音樂的心臟地帶，三家步行可互相抵達',must:'出發前一週刷各場館月間行程表，挑當晚最想看的一場',tip:'站席入場多另付飲料費約 ¥600；按整理號入場'},
 {n:'柳橋連合市場',cat:'market',grp:'local',area:'中央區春吉（渡邊通站步行約 4 分）',mins:14,dirq:'柳橋連合市場 福岡',kw:'柳橋 連合市場 博多の台所 博多台所 市場 朝市 海鮮丼',d:'通稱「博多の台所」，有「博多的台所」之稱的老市場，約 120 公尺的拱廊裡擠滿鮮魚、明太子、漬物與食堂，料理人跟主婦都會來買菜，不是觀光伴手禮街那種感覺。早上來吃海鮮丼與市場早餐最對味，拱廊有頂、下小雨也能逛。',addr:'福岡市中央區春吉 1-5-1',hours:'8:00–18:00（各店不一）；週日與祝日公休',access:'地鐵七隈線渡邊通站步行約 4 分；從博多站搭地鐵／巴士約 14 分',ticket:'免費入場；購物與飲食另計',must:'食堂的海鮮丼、現炸練物、明太子試吃比價',tip:'先吃早餐再慢慢逛，食材最新鮮的時段是早上',limited:'日祝休'},
 {n:'唐戶市場（下關）',cat:'market',grp:'local',area:'門司港對岸・下關',mins:80,dirq:'唐戶市場 下關',kw:'唐戶市場 海鮮 市場 河豚 壽司 下關',d:'週末限定的河豚與海鮮攤市集：週五、六有「活きいき馬関街」，週日與祝日攤位最盛。可以現買握壽司與炸物到海邊吃，與門司港排同一天最順。',addr:'山口縣下關市唐戶町（唐戶市場）',hours:'週五、六為海鮮攤市集日，週日與祝日攤位最盛；平日以各店營業為主，熱門攤中午前就賣完（各攤時間不一，出發前再確認）',access:'JR 門司港站步行到渡輪口，搭關門汽船約 5 分到唐戶；從博多搭 JR 到門司港約 80 分',ticket:'免費入場；購物與飲食另計',must:'出發前請確認最新公告',tip:'早上先去市場再逛門司港，順序不要反過來'},
 {n:'旦過市場（小倉）',cat:'market',grp:'local',area:'北九州・小倉',mins:55,dirq:'旦過市場 小倉',kw:'旦過市場 北九州台所 市場 小倉',d:'北九州的台所，百年老市場的拱廊商店街，大學丼與在地小吃有名。排小倉城那天順路吃午餐剛好。',addr:'北九州市小倉北區魚町一帶（旦過市場）',hours:'各店不一，多為白天營業、部分店有公休日，出發前再確認想去的店家',access:'JR 小倉站步行約 8 分，或北九州單軌旦過站下車即達；從博多搭新幹線／特急約 55 分',ticket:'免費入場；購物與飲食另計',must:'市場內小吃邊走邊吃，先查各店公休',tip:'與小倉城、門司港可排同一日北九州線'},
 {n:'舞鶴公園跳蚤市集 Fukuoka City Market',cat:'market',grp:'flea',area:'中央區・舞鶴公園三之丸廣場',mins:20,dirq:'舞鶴公園 福岡',kw:'舞鶴公園市集 跳蚤市集 蚤之市 Fukuoka City Market フリーマーケット 舞鶴',d:'在舞鶴公園三之丸廣場舉辦的跳蚤市集，約 200 攤，二手雜貨、古著、手作與小吃都有，是在地人週末挖寶的場子；旁邊就是福岡城跡與大濠公園，可以排半天。',addr:'福岡市中央區城內 1（舞鶴公園三之丸廣場）',hours:'10:00–16:00；每月不定期',access:'地鐵機場線大濠公園站或赤坂站步行約 7–10 分；從博多約 20 分',ticket:'免費入場；購物另計',must:'二手挖寶要早到；逛完接大濠公園、福岡城跡半日遊',tip:'日期未確認前先列入雷達，不要為未公布的場次改大行程',limited:'檔期制'},
 {n:'CULTUNE 跳蚤市集 in 舞鶴',cat:'market',grp:'flea',area:'中央區・舞鶴公園',mins:20,dirq:'舞鶴公園 福岡',kw:'CULTUNE 跳蚤市集 蚤之市 舞鶴公園市集 フリーマーケット',d:'在舞鶴公園舉辦的跳蚤市集，在地人擺攤的二手、古著、手工與雜貨為主，氣氛比觀光市集更在地',addr:'福岡市中央區城內 1（舞鶴公園，廣場位置以主辦公告為準）',hours:'主辦若臨時變更，出發前再確認主辦公告',access:'地鐵機場線大濠公園站或赤坂站步行約 7–10 分；從博多約 20 分',ticket:'免費入場；購物另計',must:'出發前請確認最新公告',tip:'雨天可能延期或取消，出發前一晚看主辦公告',limited:'出發前請確認最新公告'},
 {n:'唐人町熱鬧市／唐人町跳蚤市集',cat:'market',grp:'flea',area:'中央區・唐人町商店街',mins:18,dirq:'唐人町商店街 福岡',kw:'唐人町 跳蚤市集 蚤之市 商店街 フリーマーケット',d:'在唐人町商店街拱廊內舉辦的在地跳蚤市集，二手雜貨與在地小攤沿著商店街排開，拱廊有頂、下雨也能逛；逛完可順路吃商店街小吃。',addr:'福岡市中央區唐人町（唐人町商店街拱廊內）',hours:'11:00–17:00；每月不定期',access:'地鐵機場線唐人町站下車即達商店街；從博多約 18 分',ticket:'免費入場；購物另計',must:'拱廊有頂，雨天備案也可考慮（仍以主辦公告日期為準）',tip:'先確認當月場次日期再排行程',limited:'檔期制'},
 {n:'天神步行者天國跳蚤市集',cat:'market',grp:'flea',area:'中央區・天神',mins:15,dirq:'天神 福岡',kw:'天神 跳蚤市集 蚤之市 步行者天國 フリーマーケット',d:'天神封街做步行者天國時段出現的跳蚤市集，就在市中心，逛街順路挖寶最方便；攤位內容依場次而定。注意：查不到 2026 年舉辦紀錄，是否還辦未查證，出發前先確認主辦公告，不要專程前往。',addr:'福岡市中央區天神一帶（步行者天國路段，依主辦公告）',hours:'10:00–21:00；舉辦日期不定期',access:'地鐵天神站、西鐵福岡（天神）站下車即達；從博多約 15 分',ticket:'免費入場；購物另計',must:'和天神購物排同一天最順，順路逛即可',tip:'封街時段交通會改道，搭巴士的人先查路線',limited:'檔期制'},
 {n:'筥崎宮「風之市場」蚤之市',cat:'market',grp:'shrine',area:'東區・箱崎（筥崎宮參道）',mins:20,dirq:'筥崎宮 福岡',kw:'筥崎宮 風之市場 蚤之市 蚤の市 箱崎 神社',d:'筥崎宮參道的大型蚤之市「風之市場」，約 220 攤，古物、骨董、手作與小吃沿參道排開，是福岡最具代表性的神社蚤之市之一，規模大、要早到才挖得到好貨。',addr:'福岡市東區箱崎 1 一帶（筥崎宮參道）',hours:'每月一次，9:00 或 10:00 開始到 14:00 前後結束',access:'地鐵箱崎宮前站下車步行 0 分（站前即參道）；或 JR 箱崎站步行約 3 分；從博多約 20 分',ticket:'免費入場；購物另計（參拜自由）',must:'早到是關鍵：開展第一小時好貨最多',tip:'結束時間早（14:00 前後），不要排在下午',limited:'每月一次'},
 {n:'護國神社蚤之市',cat:'market',grp:'shrine',area:'中央區・六本松（護國神社參道）',mins:22,dirq:'福岡縣護國神社 福岡',kw:'護國神社 蚤之市 蚤の市 神社 六本松',d:'福岡縣護國神社參道的人氣蚤之市，古物與手作攤位質感好、很受在地人歡迎',addr:'福岡市中央區谷 1 一帶（福岡縣護國神社參道）',hours:'其他月份場次出發前再確認主辦公告',access:'地鐵七隈線六本松站步行約 8 分，或大濠公園一帶步行前往；從博多約 22 分',ticket:'免費入場；購物另計（參拜自由）',must:'出發前請確認最新公告',tip:'先確認日期，再安排行程',limited:'出發前請確認最新公告'},
 {n:'門司港蚤之市',cat:'market',grp:'shrine',area:'北九州・門司港懷舊區',mins:65,dirq:'門司港レトロ 北九州',kw:'門司港 蚤之市 蚤の市 門司港懷舊',d:'在門司港懷舊區舉辦的蚤之市，配上明治、大正風格的老建築街景，逛市集兼散步拍照；可與門司港懷舊區、唐戶市場排同一天北九州線。',addr:'北九州市門司區（門司港懷舊區一帶，會場以主辦公告為準）',hours:'每月一次',access:'JR 門司港站步行約 5 分；從博多搭 JR 約 65 分',ticket:'免費入場；購物另計',must:'先確認場次日期，再決定北九州日排哪天',tip:'日期未公布前不要先訂北九州行程',limited:'每月一次'},
 {n:'雜餉隈蚤之市',cat:'market',grp:'shrine',area:'博多區・銀天町商店街（雜餉隈）',mins:25,dirq:'銀天町商店街 雜餉隈 福岡',kw:'雜餉隈 蚤之市 蚤の市 銀天町 商店街',d:'在雜餉隈銀天町商店街舉辦的蚤之市，在地生活感很濃的商店街市集，觀光客少，適合想看福岡日常街區的人。',addr:'福岡市博多區銀天町一帶（銀天町商店街）',hours:'12:00–18:00；每月一次',access:'西鐵天神大牟田線雜餉隈站下車步行即達商店街；從博多約 25 分',ticket:'免費入場；購物另計',must:'時間是中午到傍晚，適合排下午的空檔',tip:'先確認當月場次日期再去',limited:'每月一次'},
 {n:'United Cinemas Canal City 13',cat:'cinema',area:'Canal City 博多 4F',mins:3,d:'博多地區的大型影城，13 廳有 IMAX 雷射、4DX 與 ScreenX，晚上回飯店前看一場晚場最方便。',must:'大片選 IMAX 或 4DX 廳；先在官網查字幕版場次',tip:'一般 ¥2,000；IMAX 加價約 ¥700、4DX 約 ¥1,000 起（以官網為準）'},
 {n:'T・ジョイ博多',cat:'cinema',area:'JR 博多 City 直結',mins:6,d:'博多站直結的影城，有 Dolby Cinema 廳，動畫電影與話題作的場次多，轉車空檔或雨天躲進來看一場剛好。',must:'動畫劇場版常有入場特典，先查官網公告',tip:'特典數量有限，首週場次先預約劃位'},
 {n:'TOHO Cinemas 天神・Solaria 館',cat:'cinema',area:'天神 Solaria Plaza 7F',mins:15,d:'天神逛街正中心的影城，逛完百貨直接上樓看電影，晚場結束還接得上宵夜與地鐵。',must:'先查 TOHO 的優惠日（每月 1 日等）與晚場優惠',tip:'日片多為日文字幕或無字幕，看不懂日文先選洋片字幕版'},
 {n:'kino cinema 天神・KBC Cinema',cat:'cinema',area:'天神・警固一帶',mins:17,d:'迷你戲院路線：藝術片、獨立電影與動畫小品的選片比大型影城更刁，影迷組的私房行程。',must:'出發前查兩館的月間節目表，常有經典重映',tip:'座位少，熱門場次先線上劃位'},
 {n:'中洲屋台＋那珂川河畔（深夜版）',cat:'night',area:'中洲',mins:12,d:'福岡夜晚的代名詞：約百攤屋台沿那珂川點燈，拉麵、餃子、關東煮配河岸夜景。吃完沿河散步到春吉橋拍照。',must:'18:00 起陸續開攤到凌晨 1–2 點；先看價目表再入座（市府規定要明碼標價）',tip:'多為現金支付；雨天與強風日可能休息'},
 {n:'福岡塔夜景',cat:'night',area:'百道濱',mins:30,d:'展望台開到 22:00，234 公尺高空看博多灣與市區燈火，二月有季節點燈。與福岡市博物館、海濱散步排同區。',must:'日落前半小時上塔，一次收夕陽與夜景',tip:'風大日展望台可能調整營業，先查官網'},
 {n:'那珂川夜間遊船 River Cruise',cat:'night',area:'中洲・天神中央公園旁乘船',mins:14,kw:'那珂川遊船 河川遊船 白天班次 夜間遊船 River Cruise 中洲',d:'約 30 分的河上遊船，白天看河岸街景、晚上看屋台燈火與中洲霓虹，是散步之外的另一種打開方式。',must:'白天班次 30 分：11:00／12:00／13:00／15:00／16:00，大人 ¥1,500；2 月夜間僅 19:00／19:30 便（冬季限定班次，出發前再確認官方公告）',tip:'先查當日班次與天候，熱門時段先預約；冬季河面風大，保暖外套必備'},
 {n:'福岡 Open Top Bus 夜景路線',cat:'night',area:'市役所前發車',mins:16,d:'約 80 分的敞篷巴士夜景行程，經博多站、Bayside、PayPay 巨蛋到福岡塔，還會上都市高速看夜景，懶人式夜遊。',must:'先在官網預約座位，熱門日容易滿席',tip:'二月夜間風冷，坐上層要穿夠保暖'},
 {n:'唐吉訶德中洲店＋一蘭本社總本店（深夜補給線）',cat:'night',area:'中洲',mins:12,d:'深夜最後一站：唐吉營業到深夜可補貨掃零食，一蘭總本店在中洲、營業時間長，吃完拉麵走回飯店剛好結束一天。',must:'唐吉先湊折扣門檻再結帳（見購物券分頁）',tip:'深夜時段熱門拉麵仍可能排隊，抓 30 分彈性'},
 {n:'MAPPA EXPO 15th Anniversary（福岡亞洲美術館）',cat:'rainy',area:'中洲川端・Riverain 7–8F',mins:12,d:'地鐵中洲川端站直通，下雨完全不用撐傘',must:'一般前賣 ¥2,000（當日 ¥2,200）；週五、六開到 20:00 適合晚場',tip:'週三休館。周邊商品區熱門品項先買',limited:'至 3/28',ref:'https://expo.mappa.co.jp/'},
 {n:'名偵探柯南 動畫 30 週年展 福岡會場（JR九州ホール）',cat:'rainy',area:'JR 博多 City 9F（博多站直結）',mins:6,dirq:'JR九州ホール 博多',kw:'柯南 名偵探 名探偵コナン コナン展 conan 30周年 展覽 anime アニメ',d:'「放送 30 週年記念 TV アニメ 名探偵コナン展」福岡會場',must:'僅入場預售 ¥2,000／當日 ¥2,200；附特典（壓克力展示架）預售 ¥5,500／當日 ¥5,700；語音導覽 ¥700（柯南、怪盜基德、安室透、赤井秀一、灰原哀配音）',tip:'學生票另有優惠，出發前再確認官方公告',limited:'出發前請確認最新公告',ref:'https://tvconanten-30th.jp'},
 {n:'福岡市美術館（大濠公園）',cat:'rainy',area:'大濠公園',mins:20,d:'前川國男設計的經典美術館，收藏展展到 2027/3/31：達利、巴斯奇亞、草間彌生南瓜都在這。雨天在大濠公園散步改成館內慢逛。',must:'常設收藏 ¥200 級的親民票價，特展另計',tip:'週一休館'},
 {n:'福岡市博物館（百道濱）',cat:'rainy',area:'百道濱・福岡塔旁',mins:30,d:'國寶金印「漢委奴國王」常設展示，福岡與東亞交流史一次看懂。可與福岡塔排同一區，雨天晴天都成立。注意：企画展示室 2・3 休室中，金印改展複製品。',must:'常設展票價親民，先查特展檔期；金印目前展複製品',tip:'週一休館'},
 {n:'teamLab Forest 福岡',cat:'rainy',area:'BOSS E・ZO FUKUOKA 5F（PayPay 巨蛋旁）',mins:30,d:'全室內的沉浸式數位藝術：捕捉收集的森林要用 App 抓動物，運動森林可以跳與爬，是下雨天最有活力的選項。',must:'先在官網預約入場時段，熱門日當天買不到',tip:'穿好活動的鞋，裙裝玩運動區不方便'},
 {n:'福岡市科學館（六本松）',cat:'rainy',area:'六本松',mins:22,dirq:'福岡市科学館 六本松',kw:'福岡市科學館 福岡市科学館 天象儀 六本松 室內體驗 雨天',link:'https://www.fukuokacity-kagakukan.jp/use/',lt:'官方利用頁',warn:'另 5F 翻新中，開放範圍出發前查官方公告',d:'入館免費，5 樓基本展示室與 6 樓巨蛋天象儀各 ¥510；地下鐵六本松站 3 號出口直通，雨天不用淋雨，開到 21:30。',addr:'福岡市中央區六本松 4-2-1',hours:'開館 9:30–21:30（基本展示室 9:30–18:00，入場至 17:30）',access:'博多地下鐵七隈線到六本松站約 12 分，3 號出口直通',ticket:'基本展示室／天象儀各大人 ¥510、高中生 ¥310、小中學生 ¥200（2026-12-11 查證，出發前以官方為準）',must:'天象儀場次先查時刻表，熱門節目先劃位',tip:'六本松一帶有蔦屋書店與咖啡店可接著逛'},
 {n:'Marine World 海之中道 水族館',cat:'rainy',area:'海之中道',mins:40,warn:'2027-01-12 至 04-09 表演池改修，海豚・海獅表演休止，涵蓋維修期間；水族館本身照常開館。',d:'九州海洋生物為主的大型水族館。與海之中道公園同區，雨勢不大時可連排',must:'表演休止中，以展示水槽與沙丁魚風暴為主安排入館時間',tip:'從博多站搭 JR 香椎線直達海ノ中道站'}
];
/* ---------- 晨間・早起（mbakery 麵包店／mwalk 散步路跑／mfood 早市早餐） ---------- */
ACTS.push(
 {n:'AMAM DACOTAN 六本松本店',cat:'mbakery',area:'六本松（福岡麵包排隊天花板）',mins:25,d:'福岡最有名的排隊麵包店本店，惣菜麵包與明太子法國是招牌，麵包種類多到像麵包博物館。約早上 7:00 開店（以官方公告為準），開店前就有人龍，假日更誇張。',must:'建議開店前 20–30 分鐘到（週末與祝日提早 30–45 分）；熱門的明太子法國、招牌惣菜麵包常在中午前後賣完，下午只剩零星品項',tip:'地鐵七隈線六本松站步行約 5 分；內用區小，多數人外帶去大濠公園吃，兩邊順路'},
 {n:'DACOMECCA 博多店',cat:'mbakery',area:'博多站前（AMAM DACOTAN 姊妹品牌）',mins:7,d:'炭烤蔬菜與粗腸熱狗麵包是招牌，早上約 7:00 開門（出發前請再確認），趕行程的日子也能先買好帶著走',must:'平日開店後 30 分鐘內人較少；週末建議開店前 10–15 分鐘到，熱門品項中午前陸續賣完',tip:'博多站博多口步行約 5 分；買完可直接搭車或回飯店，動線最省時'},
 {n:'Pain Stock パンストック 天神店',cat:'mbakery',area:'天神中央公園內',mins:15,d:'福岡麵包代表名店，天神店就開在中央公園裡，買完可以在公園長椅直接開吃。招牌明太子法國外酥內 Q，是許多人心中的福岡第一名。約早上 8:00 開店（出發前請再確認）。',must:'建議開店前 15 分鐘到；明太子法國出爐就被掃貨，常在中午到下午 2 點左右賣完，想買整條請早',tip:'地鐵天神站步行約 8 分；箱崎本店（約早上 8:00 開店）品項更齊，排本店的人要有排 30 分鐘以上的心理準備'},
 {n:'I’m donut? 福岡店',cat:'mbakery',area:'天神南',mins:16,d:'生甜甜圈熱潮的原點品牌，口感濕潤像法式吐司，原味、開心果與福岡感的明太子口味都值得試。約早上 9:00 開店（出發前請再確認），不算太早起也排得到。',must:'平日下午人較少，但熱門口味可能先賣完；想吃齊口味請開店後 1 小時內到，週末先抓排隊 20–30 分',tip:'地鐵天神南站步行約 3 分；甜甜圈不耐放，買了當天吃完，適合當晨間散步的獎勵'},
 {n:'THE FULL FULL HAKATA',cat:'mbakery',area:'櫛田神社前（博多地區的排隊店）',mins:7,d:'當地的百名店麵包店，每天現烤 50 次以上，現烤明太子法國出爐時整間店都是香氣。約早上 9:00 開店（出發前請再確認），適合排在櫛田神社清晨散步之後。',must:'開店前 10 分鐘到幾乎不用等太久；現烤明太子法國整條約 ¥500，熱門時段一出爐就賣完，看到剛出爐先拿',tip:'地鐵櫛田神社前站步行約 3 分'},
 {n:'大濠公園環池一圈',cat:'mwalk',area:'中央區（福岡晨間運動中心）',mins:20,d:'福岡人晨跑與散步的第一名場地：環池步道一圈約 2 公里，全程平坦舖裝、沿途有距離標示，清晨有大量在地跑者與散步的人，氣氛很好。池邊可順遊福岡市美術館外觀與星巴克。',must:'距離約 2 公里：散步約 30 分鐘、慢跑約 12–18 分鐘；適合散步也適合路跑，新手友善',tip:'路面：平坦舖裝步道，雨後局部微滑；廁所：園內多處；補水：自動販賣機與公園旁 Starbucks；地鐵大濠公園站出站即達'},
 {n:'舞鶴公園・福岡城跡',cat:'mwalk',area:'中央區（大濠公園旁）',mins:22,d:'和大濠公園相鄰的歷史散步區：沿著護城河與石牆上到天守台，可以俯瞰福岡市區與大濠公園，清晨人少、視野最好。可以跟大濠公園環池接成一條 3–4 公里的晨間路線。',must:'園內繞行約 1.5–2.5 公里、40–60 分鐘；以散步為主，部分石階與坡道不適合路跑',tip:'路面：石板、石階與緩坡混合，穿好走的鞋；廁所：園內有公廁；補水：園內販賣機較少，先在大濠公園側買好水'},
 {n:'櫛田神社清晨散步＋博多舊市街',cat:'mwalk',area:'博多舊市街',mins:6,d:'博多地區的晨間散步：清晨的櫛田神社幾乎沒有遊客，可以安靜參拜、看巨大的飾り山笠，再沿著博多舊市街散步到川端通商店街，商店街有屋頂、不怕小雨。',must:'全程約 1–1.5 公里、30 分鐘內；純散步路線',tip:'路面：平坦好走；廁所：神社境內與商店街有公廁；補水：沿路超商與販賣機多；散步完順路去 FULL FULL 或 FUK COFFEE 吃早餐'},
 {n:'那珂川沿岸（住吉—中洲）',cat:'mwalk',area:'那珂川河畔',mins:5,d:'從住吉沿那珂川往中洲方向的河畔步道，清晨可以看河面晨光與中洲的倒影，折返點彈性、不用搭車，是時間最短的晨間運動選項。',must:'來回約 2–3 公里：散步約 35–45 分鐘、路跑約 15–25 分鐘；平坦直線，適合路跑配速練習',tip:'路面：舖裝河畔步道，橋下與路口要停等紅燈；廁所：沿路較少，先在飯店解決；補水：中洲一帶超商密集'},
 {n:'百道濱海濱（ももち浜）',cat:'mwalk',area:'百道・福岡塔下',mins:30,d:'沿著博多灣的人工海灘步道，清晨看海平面日出、遠眺能古島與福岡塔，海風大但景色是市區第一名。可以跟福岡塔、百道一帶的飯店早餐行程排在一起。',must:'海濱步道單程約 1.5 公里，來回約 3 公里、散步約 50 分鐘；適合散步與輕鬆慢跑',tip:'路面：舖裝步道與沙灘交界，跑步走舖裝段；廁所：海濱公園內有公廁；補水：公園販賣機與附近超商；清晨海風冷，保暖要比市區多一級'},
 {n:'海之中道海濱公園晨間散策',cat:'mwalk',area:'東區・海之中道',mins:40,d:'超大型國營公園的晨間版本：花田、草原與海景步道，園區大到可以走上半天。注意開園時間約早上 9:30（季節不同，出發前請再確認），它比較像「早一點出門的上午行程」，不是早餐前的運動。',must:'園內步道 3 公里以上，可依體力縮短；以散步為主',tip:'路面：舖裝與草地混合；廁所與補水點園內多處；JR 香椎線海ノ中道站出站即達，從博多約 30 分'},
 {n:'柳橋連合市場早餐',cat:'mfood',area:'中央區春吉',mins:14,d:'「博多的台所」早市早餐：市場約早上 8:00 起各店陸續開門（各店不一），食堂的海鮮丼、在地人排隊的早餐定食、現炸練物都能當早餐，拱廊有頂，下小雨也能逛。',must:'建議 8:30–10:00 到，食材最新鮮、熱門食堂還不用排太久；先吃早餐再慢慢逛市場',tip:'週日與祝日公休。地鐵渡邊通站步行約 4 分'},
 {n:'FUK COFFEE 祇園店',cat:'mfood',area:'祇園（博多地區的早開咖啡）',mins:8,d:'機場主題的人氣咖啡店。招牌是冰淇淋布丁配拿鐵，當早餐甜點份量剛好，也是排隊麵包店之外的輕量選項',must:'開店後 30 分鐘內人最少；假日上午會開始排隊，想內用請早',tip:'地鐵櫛田神社前站步行約 1 分；可以跟櫛田神社清晨散步排在同一條路線'},
 {n:'大地のうどん 博多站地下（早開烏龍麵）',cat:'mfood',area:'博多站地下',mins:6,d:'想吃熱的鹹早餐時的答案：博多站地下早上約 7:00 就開門的烏龍麵（出發前請再確認），招牌是比臉大的牛蒡天婦羅，湯頭清甜，出餐快，吃完直接搭車開始一天行程。',must:'招牌肉ごぼう天うどん；早上通勤時段在地人潮多，但翻桌快，不用久等',tip:'博多站地下街直結；適合長程日出發前快速吃飽'},
 {n:'超商晨間補給',cat:'mfood',area:'住吉・博多站周邊',mins:3,d:'最穩定的備案',must:'推薦組合：鮭魚或明太子飯糰＋熱咖啡＋優格',tip:'三家超商的強項比較在「連鎖店・生活購物」分頁'}
);
var FUNLABEL={karaoke:'Karaoke',sento:'錢湯・大眾湯',live:'Live・音樂祭',market:'市集・市場',cinema:'電影院',night:'深夜夜遊',rainy:'雨天備案',mbakery:'晨間麵包',mwalk:'晨間散步・路跑',mfood:'晨間美食・早市'};
function funCard(c){
  var facts='';
  if(c.addr||c.hours||c.access||c.ticket){
    facts='<div class="tour-facts">'
     +(c.addr?'<div class="tf"><b>地址：</b>'+cleanNote(c.addr)+'</div>':'')
     +(c.hours?'<div class="tf"><b>時間：</b>'+cleanNote(c.hours)+'</div>':'')
     +(c.access?'<div class="tf"><b>交通：</b>'+cleanNote(c.access)+'</div>':'')
     +(c.ticket?'<div class="tf"><b>門票：</b>'+cleanNote(c.ticket)+'</div>':'')
     +'</div>';
  }
  return '<article class="card" data-gcat="'+c.cat+'"><div class="head"><h3>'+c.n+'</h3><span class="area">'+c.area+'</span></div>'
   +'<div><span class="tag">'+FUNLABEL[c.cat]+'</span>'+(c.limited?'<span class="tag rose">'+c.limited+'</span>':'')+'</div>'
   +warnHtml(c)+'<p class="desc">'+brief(c.d,!!(c.addr||c.hours||c.info))+'</p>'
   +closedHtml(c.n)
   +facts+infoHtml(c)
   +(c.must&&cleanNote(c.must)?'<div class="must">重點：'+cleanNote(c.must)+'</div>':'')
   +'<div class="trans">'+(c.tip&&cleanNote(c.tip)?cleanNote(c.tip)+'<br>':'')+'從博多約 '+c.mins+' 分</div>'
   +'<div class="links">'+linkHtml(c)+'<a class="btn sm ghost" target="_blank" rel="noopener" href="'+gDir(c.dirq||(c.n+' 福岡'))+'">Google 路線</a>'
   +'<a class="btn sm ghost" target="_blank" rel="noopener" href="'+gSearch(c.dirq||(c.n+' 福岡'))+'">地圖位置</a></div></article>';
}
function renderMarketGroup(grp,cardsId,countId){
  var list=ACTS.filter(function(c){return c.cat==='market'&&c.grp===grp;});
  var el=document.getElementById(cardsId);if(el)el.innerHTML=list.map(funCard).join('');
  var cnt=document.getElementById(countId);if(cnt)cnt.textContent='共 '+list.length+' 處';
}
function renderFunCategory(cat,cardsId,countId){
  var list=ACTS.filter(function(c){return c.cat===cat;});
  var el=document.getElementById(cardsId);if(el)el.innerHTML=list.map(funCard).join('');
  var cnt=document.getElementById(countId);if(cnt)cnt.textContent='共 '+list.length+' 項';
}

/* ---------- 特殊點：市集／晨間／夜遊／雨天卡 ---------- */
ACTS.push(
 {n:'呼子朝市（佐賀・唐津）',cat:'market',grp:'local',area:'佐賀・唐津呼子',mins:120,dirq:'呼子朝市 唐津',kw:'呼子朝市 日本三大朝市 朝市通り 干物 海產 醃菜 唐津',link:'https://www.asobo-saga.jp/spots/detail/358d07ba-acf4-4be5-9573-9f73abc8dba1',lt:'佐賀觀光官方頁',d:'日本三大朝市之一，約 200m 朝市通、40–50 間露店，阿婆現喊價可殺價試吃，買干物、海產、醃菜。',addr:'佐賀縣唐津市呼子町呼子朝市通り',hours:'7:30–12:00（11 點後攤位漸少，建議 9 點前到）',access:'博多 JR 筑肥線到唐津站約 1 小時 20 分，轉昭和巴士往呼子約 30 分，合計約 2 小時',ticket:'免費入場（2026-12-11 查證，出發前以官方為準）',must:'9 點前到攤位最齊；適合半日遊＋唐津城',tip:'元旦以外天天開'},
 {n:'呼子朝市（佐賀・唐津）',cat:'mfood',area:'佐賀・唐津呼子（早市）',mins:120,dirq:'呼子朝市 唐津',kw:'呼子朝市 早市 朝市 日本三大朝市 干物 海產 唐津 晨間',link:'https://www.asobo-saga.jp/spots/detail/358d07ba-acf4-4be5-9573-9f73abc8dba1',lt:'佐賀觀光官方頁',d:'日本三大朝市之一，元旦以外天天開；早起殺價試吃干物、海產與醃菜，是晨間專程跑一趟的早市。',addr:'佐賀縣唐津市呼子町呼子朝市通り',hours:'7:30–12:00（建議 9 點前到，11 點後攤位漸少）',access:'博多 JR 筑肥線到唐津站約 1 小時 20 分，轉昭和巴士往呼子約 30 分',ticket:'免費入場（2026-12-11 查證，出發前以官方為準）',must:'要早起：博多出發約 2 小時，9 點前到最熱鬧',tip:'可併唐津城半日遊'},
 {n:'高千穗神樂（高千穗神社神樂殿）',cat:'night',area:'宮崎・高千穗（須住一晚）',mins:210,dirq:'高千穂神社 神楽殿',kw:'高千穗神樂 夜神樂 神樂殿 夜遊 重要無形民俗文化財',link:'https://takachiho-kanko.info/kagura/information/',lt:'官方神樂頁',warn:'20:00 開演，當日來回做不到，必須在高千穗住一晚',d:'每晚 20:00 的國家重要無形民俗文化財夜間演出，33 番精選 4 番。',addr:'宮崎縣西臼杵郡高千穗町三田井 1037（高千穗神社神樂殿）',hours:'每晚 20:00–21:00；網路預約優先，當日券 19:00 起售',access:'博多高速巴士到高千穗約 3.5 小時，須住一晚',ticket:'拝観料 ¥1,000／人（小學生以下免費，20 人以上 ¥900）（2026-12-11 查證，出發前以官方為準）',must:'先訂高千穗住宿再排神樂，不要當日來回',tip:'出發前請確認最新公告'},
 {n:'北九州市立いのちのたび博物館',cat:'rainy',area:'北九州・八幡東',mins:60,dirq:'いのちのたび博物館 北九州',kw:'いのちのたび博物館 恐龍博物館 恐龍骨架 生命演化 雨天 北九州',link:'http://www.kmnh.jp/',lt:'官方網站',d:'恐龍全身骨架＋生命演化，雨天可耗半天。',addr:'北九州市八幡東區東田 2-4-1',hours:'9:00–17:00（入館至 16:30）',access:'博多 JR 鹿兒島本線到 Space World 站約 50 分，步行約 5 分',ticket:'常設展大人 ¥600、高中以上學生 ¥360、小中學生 ¥240、未就學免費（2026-12-11 查證，出發前以官方為準）',must:'可併門司港・小倉一日遊',tip:'出發前請確認最新公告'},
 {n:'九州鐵道記念館（門司港）',cat:'rainy',area:'北九州・門司港',mins:80,dirq:'九州鉄道記念館 門司港',kw:'九州鐵道記念館 鉄道記念館 迷你鐵道 駕駛模擬 雨天 門司港',link:'https://www.k-rhm.jp/guide/',lt:'官方參觀頁',warn:'休館日不定休',d:'舊九州鐵道總部大樓改建，實物車輛、駕駛模擬、戶外迷你鐵道公園可搭小火車。',addr:'北九州市門司區清滝 2-3-29',hours:'9:00–17:00（入館至 16:30）',access:'博多 JR 到門司港站約 1 小時 10 分，步行約 7 分',ticket:'大人 ¥500、中學生以下 ¥250、4 歲以下免費，迷你列車 ¥300／台（2026-12-11 查證，出發前以官方為準）',must:'迷你列車與駕駛模擬先排，雨天戶外區可能受影響',tip:'先查官網營業日曆再排北九州日'}
);


/* ---------- 更多特殊點：市集／雨天／錢湯卡（2026-12-12 查證） ---------- */
ACTS.forEach(function(c){
 if(c.n==='旦過市場（小倉）'){
  c.d='百年歷史「北九州的台所」，在地名物ぬか炊き與市場壽司、惣菜邊走邊吃；2022 年火災後重建的旦過市場いちばん館已開幕。';
  c.addr='北九州市小倉北區魚町 4-2-18';
  c.hours='約 10:00–18:00（各店不同，上午最熱鬧）；多數店週日・祝日休';
  c.access='JR 小倉站步行約 10 分，或北九州單軌旦過站步行約 1 分；從博多搭新幹線／特急約 55 分';
  c.ticket='免費入場；購物與飲食另計（各店價格不同、未查證）';
  c.must='ぬか炊き、市場壽司與惣菜邊走邊吃';
  c.tip='與小倉城、門司港可排同一日北九州線';
  c.kw='旦過市場 北九州台所 ぬか炊き 市場壽司 小倉 いちばん館';
  c.link='https://www.tangaichiba.jp/';c.lt='官方網站';
 }
});
ACTS.push(
 {n:'武雄市図書館',cat:'rainy',area:'佐賀・武雄',mins:80,dirq:'武雄市図書館 武雄',kw:'武雄市図書館 武雄圖書館 365天 圖書館 雨天 武雄溫泉',link:'https://takeo.city-library.jp/',lt:'官方網站',d:'365 天年中無休、開到晚上 9 點的市立圖書館，雨天與晚上都能待。',addr:'佐賀縣武雄市武雄町大字武雄 5304 番地 1',hours:'9:00–21:00；同館歷史資料館 9:00–17:00',access:'JR 武雄溫泉站步行約 15 分或計程車約 5 分',ticket:'入館價格未查證（2026-12-12 查證，出發前以官方為準）',must:'可併武雄溫泉・武雄神社大楠半日遊',tip:'365 日年中無休'},
 {n:'竹瓦温泉（別府）',cat:'sento',area:'大分・別府',mins:140,dirq:'竹瓦温泉 別府',kw:'竹瓦温泉 砂湯 別府 共同浴場 溫泉 明治建築',warn:'砂湯不接受任何預約、同時最多 8 人，須分批現場排隊；普通浴水溫偏高（43 度以上）。',link:'https://www.takegawara-onsen.com/',lt:'官方網站',d:'明治建築的市營共同浴場，名物是被溫泉熱砂埋住 15 分的「砂湯」。',addr:'大分縣別府市元町 16 番 23 号',hours:'普通浴 6:30–22:30、砂湯 8:00–22:30（最終受付 21:30）',access:'JR 別府站步行約 10 分',ticket:'普通浴大人 300 円、砂湯 1,500 円（含普通浴）（2026-12-12 查證，出發前以官方為準）',must:'砂湯現場排隊，提早到',tip:'公休第 3 水曜＝2027-02-17'},
 {n:'竹瓦温泉（別府）',cat:'rainy',area:'大分・別府（室內泡湯）',mins:140,dirq:'竹瓦温泉 別府',kw:'竹瓦温泉 砂湯 別府 雨天 室內 溫泉',warn:'砂湯不接受任何預約、同時最多 8 人，須分批現場排隊。',link:'https://www.takegawara-onsen.com/',lt:'官方網站',d:'雨天在別府的室內備案：明治建築共同浴場，砂湯埋 15 分全身暖起來。',addr:'大分縣別府市元町 16 番 23 号',hours:'普通浴 6:30–22:30、砂湯 8:00–22:30（最終受付 21:30）',access:'JR 別府站步行約 10 分',ticket:'普通浴大人 300 円、砂湯 1,500 円（含普通浴）（2026-12-12 查證，出發前以官方為準）',must:'砂湯現場排隊，提早到',tip:'公休第 3 水曜＝2027-02-17'}
);

renderFunCategory('karaoke','karaokeCards','karaokeCount');
renderFunCategory('sento','sentoCards','sentoCount');
renderFunCategory('live','liveCards','liveCount');
renderMarketGroup('local','marketLocalCards','marketLocalCount');
renderMarketGroup('flea','marketFleaCards','marketFleaCount');
renderMarketGroup('shrine','marketShrineCards','marketShrineCount');
renderFunCategory('cinema','cinemaCards','cinemaCount');
renderFunCategory('mbakery','mbakeryCards','mbakeryCount');
renderFunCategory('mwalk','mwalkCards','mwalkCount');
renderFunCategory('mfood','mfoodCards','mfoodCount');
document.getElementById('nightCards').innerHTML=ACTS.filter(function(c){return c.cat==='night';}).map(funCard).join('');
document.getElementById('nightCount').textContent='共 '+ACTS.filter(function(c){return c.cat==='night';}).length+' 個深夜去處';
document.getElementById('rainyCards').innerHTML=ACTS.filter(function(c){return c.cat==='rainy';}).map(funCard).join('');
document.getElementById('rainyCount').textContent='共 '+ACTS.filter(function(c){return c.cat==='rainy';}).length+' 個室內備案';

document.getElementById('couponGrid').innerHTML=COUPONS.map(function(c){
  var mbBtn=(c.n.indexOf('松本清')===0)?' <button type="button" class="btn sm" onclick="goMustBuy(\'matsumoto\')">必買清單</button>':'';
  return '<div class="coupon"><h3>'+c.n+'</h3><div class="big">'+c.big+'</div><p class="desc" style="font-size:.88rem">'+brief(c.d)+'</p>'+closedHtml(c.n)+'<a class="btn sm" target="_blank" rel="noopener" href="'+c.link+'">'+c.lt+'</a>'+mbBtn+'</div>';
}).join('');

/* food filter — grouped chips, single-select across all groups */
function applyFoodFilter(f){
  var shown=0;
  document.querySelectorAll('#foodCards .card').forEach(function(card){
    var ok=(f==='all'||(','+card.dataset.cats+',').indexOf(','+f+',')>=0);
    card.classList.toggle('hidden',!ok); if(ok)shown++;
  });
  document.getElementById('foodCount').textContent=(f==='all'?'全部共 ':'此分類共 ')+shown+' 家';
  document.getElementById('foodEmpty').classList.toggle('hidden',shown>0);
}
document.querySelectorAll('.food-chip').forEach(function(ch){
  ch.addEventListener('click',function(){
    document.querySelectorAll('.food-chip').forEach(function(x){x.setAttribute('aria-pressed','false')});
    ch.setAttribute('aria-pressed','true');
    applyFoodFilter(ch.dataset.f);
  });
});
applyFoodFilter('all');

/* omiyage render + filter（含依身分挑御守） */
var OMI_IDENT_LABELS={grad:'研究生／考生',tech:'科技業／上班族',biz:'商人／創業者／業務',love:'情侶／想脫單／拓展人脈',oshi:'追星／推し活',travel:'常出差／開車族',health:'長輩／家人健康',parent:'考生家長／送禮給考生'};
var currentOmiCat='all',currentOmiIdent='all';

/* ---------- 神社與御守擴充（2026-12-12 查證；未查證價格明寫，不編造） ---------- */
var OMI_ALL='grad,tech,biz,love,oshi,travel,health,parent';
var OMI_PRICE_UNKNOWN='初穗料未查證・以現場標示為準，各款實際初穗料請在授與所價籤確認後再決定要請哪一款';
function omiList(items){
  return '<ul class="tight">'+items.map(function(it){
    var who=(it[2]==='all')?'全部身分':it[2].split(',').map(function(k){return OMI_IDENT_LABELS[k];}).join('、');
    return '<li><b>'+it[0]+'</b>（'+it[1]+'）— 適合：'+who+'</li>';
  }).join('')+'</ul>';
}
function omiShrineCard(o){
  o.cat='omamori';
  o.life='御守效力一般以一年為目安，一年後還納（非食品，無保存期限）';
  o.who=omiList(o.items);delete o.items;
  if(o.link&&!o.lt)o.lt='官方授與品頁';
  return o;
}
OMIYAGE.push(
 omiShrineCard({n:'警固神社 お固り御守',ident:OMI_ALL,price:OMI_PRICE_UNKNOWN,where:'警固神社授與所（福岡市中央區天神 2-2-20）',d:'御守稱「お固り」，袋身用博多織，天神逛街順路就能請，是市區最方便補齊各身分御守的一間。',warn:'授與 9:00–16:30，是這批神社裡最早截止的，勿排傍晚。',info:[['地址','福岡市中央區天神 2-2-20'],['授與時間','9:00–16:30'],['博多出發交通','博多站地下鐵到天神約 10 分']],items:[['厄除強運固り','未查證・以現場標示為準','all'],['合格固り／学固り','未查證・以現場標示為準','grad,parent'],['仕事運固り／金運固り（卡片型）','未查證・以現場標示為準','tech,biz'],['縁結固り','未查證・以現場標示為準','love'],['旅路固り／交通安全固り','未查證・以現場標示為準','travel'],['快気固り','未查證・以現場標示為準','health']],must:'授與 16:30 就截止，排天神上午或中午，不要排傍晚',kw:'警固神社 警固 お固り 厄除強運固り 合格固り 学固り 仕事運固り 金運固り 縁結固り 旅路固り 快気固り 博多織 天神 御守',link:'https://kegojinja.or.jp/juyohin/'}),
 omiShrineCard({n:'十日恵比須神社 御守',ident:'biz,grad,parent,love,tech,travel',price:'多數各 ¥1,000，えびす銭 ¥300',where:'十日恵比須神社授與所（福岡市博多區東公園 7-1）',d:'博多商人的惠比須信仰中心，商売繁昌守與えびす銭最具代表性，離博多站不遠。',info:[['地址','福岡市博多區東公園 7-1'],['授與時間','9:00–17:00'],['博多出發交通','博多站 JR 到吉塚站步行 5 分，合計約 10–15 分']],items:[['商売繁昌守／金守','各 ¥1,000','biz'],['えびす銭（須 1 年後返納）','¥300','biz'],['学業守','¥1,000','grad,parent'],['縁結・縁固守','¥1,000','love'],['運守／跳運守','各 ¥1,000','tech'],['交通安全守／房守','各 ¥1,000','travel']],must:'做生意選商売繁昌守，えびす銭記得一年後返納',kw:'十日恵比須神社 十日惠比須 えびす銭 商売繁昌守 金守 縁固守 跳運守 房守 東公園 吉塚 御守',link:'https://tooka-ebisu.or.jp/giving/'}),
 omiShrineCard({n:'鳥飼八幡宮 色守り・御守',ident:OMI_ALL,price:'色守り ¥1,500，學業・厄除・安產御守各 ¥1,300',where:'鳥飼八幡宮社務所（福岡市中央區今川 2-1-17）',d:'色守り可自選 13 色守身配 13 色組紐，客製自己的應援色，是追星首選的御守。',info:[['地址','福岡市中央區今川 2-1-17'],['授與時間','社務所 9:00–17:00'],['博多出發交通','博多站地下鐵到唐人町站步行 6–8 分，合計約 25 分']],items:[['色守り（13 色守身 × 組紐 13 色客製）','¥1,500','oshi,tech'],['ご縁むすびの紐','未查證・以現場標示為準','love'],['学業御守','¥1,300','grad'],['厄除御守','¥1,300','all'],['安産御守','¥1,300','health,love']],must:'追星用推し色配組紐，現場慢慢挑色',kw:'鳥飼八幡宮 鳥飼 色守り 組紐 應援色 推し色 ご縁むすびの紐 唐人町 御守',link:'https://hachimansama.jp/prayer/jyuyohin'}),
 omiShrineCard({n:'福岡縣護國神社 御守',ident:OMI_ALL,price:'各 ¥1,000',where:'福岡縣護國神社受付（福岡市中央區六本松 1-1-1）',d:'六本松的護國神社御守款式齊全，2 月下旬旁邊舞鶴公園梅園正值見頃可順遊。',info:[['地址','福岡市中央區六本松 1-1-1'],['授與時間','受付 9:00–17:00，年中無休'],['博多出發交通','博多站七隈線到六本松站步行 5 分，合計約 20 分']],items:[['合格守／学業守','各 ¥1,000','grad,parent'],['勝守／仕事円満守','各 ¥1,000','tech,biz'],['縁結び水引守','¥1,000','love'],['健康守／病気平癒守／長寿守','各 ¥1,000','health'],['交通カード守','¥1,000','travel'],['音恵守','¥1,000','oshi']],must:'追星選音恵守，順遊舞鶴公園梅園',kw:'福岡縣護國神社 護國神社 護国神社 音恵守 縁結び水引守 仕事円満守 六本松 舞鶴公園 梅園 御守',link:'https://fukuoka-gokoku.jp/ohuda/'}),
 omiShrineCard({n:'光雲神社 御守',ident:OMI_ALL,price:'勝守 ¥800，多數 ¥1,000',where:'光雲神社社務所（福岡市中央區西公園 13-1）',d:'西公園山丘上的黑田家神社，勝守與武將御守適合喜歡歷史與戰國武將的人。',warn:'西公園上坡步行，長輩慎選，鞋子要好走。',info:[['地址','福岡市中央區西公園 13-1'],['授與時間','社務所 9:00–17:00'],['博多出發交通','博多出發合計約 30–35 分，含上坡步行']],items:[['勝守','¥800','grad,tech,oshi'],['黒田官兵衛・長政公御守','¥1,000','oshi,biz'],['武将カード御守へし切長谷部','未查證・以現場標示為準','oshi'],['幸運守','¥1,000','all']],must:'刀劍迷選へし切長谷部武將卡御守',kw:'光雲神社 黒田官兵衛 黒田長政 へし切長谷部 武将カード御守 勝守 西公園 御守',link:'https://terumojinja.com',lt:'官方網站'}),
 omiShrineCard({n:'紅葉八幡宮 御守',ident:OMI_ALL,price:OMI_PRICE_UNKNOWN,where:'紅葉八幡宮授與所（福岡市早良區高取 1-26-55）',d:'粉色蕾絲紅葉刺繡的レースお守り很有名',warn:'官方 2026-11-28 公告レースお守り頒布完畢、再頒未定，不可承諾買得到，出發前查官網；織貼符與金運招福守也曾缺貨。',info:[['地址','福岡市早良區高取 1-26-55'],['授與時間','約 9:00–17:00'],['博多出發交通','博多站地下鐵到藤崎站步行 5–7 分，合計約 25–30 分']],items:[['レースお守り（粉色蕾絲紅葉刺繡，頒布完畢・再頒未定）','未查證・以現場標示為準','love'],['紅葉鈴守り','未查證・以現場標示為準','all'],['織貼符（曾缺貨）','未查證・以現場標示為準','oshi'],['金運招福守（曾缺貨）','未查證・以現場標示為準','biz']],must:'先以紅葉鈴守り為主，蕾絲款有再頒再請',kw:'紅葉八幡宮 レースお守り 蕾絲御守 紅葉鈴守り 織貼符 金運招福守 藤崎 御守',link:'https://momijihachimangu.or.jp',lt:'官方網站'}),
 omiShrineCard({n:'愛宕神社 御守',ident:'love,grad,tech,biz',price:OMI_PRICE_UNKNOWN,where:'愛宕神社授與所（福岡市西區愛宕 2-7-1，山頂）',d:'愛宕山頂神社可看博多灣夕景，えんむすび守與卡片型勝運守是代表款。',warn:'授與 17:30 截止，看夕景前先請守；舊資料價格 ¥1,000，現場確認。',info:[['地址','福岡市西區愛宕 2-7-1（山頂）'],['授與時間','至 17:30 截止'],['博多出發交通','博多出發合計約 45–55 分']],items:[['えんむすび守','未查證・以現場標示為準','love'],['勝運守（卡片型）','未查證・以現場標示為準','grad,tech'],['破魔矢','未查證・以現場標示為準','biz'],['熊手','未查證・以現場標示為準','biz']],must:'先請守再看夕景，授與 17:30 截止',kw:'愛宕神社 えんむすび守 勝運守 破魔矢 熊手 博多灣 夕景 御守',link:'https://atagojinja.com',lt:'官方網站'}),
 omiShrineCard({n:'柳川日吉神社 御守',ident:'love,oshi,parent,biz,health,tech',price:OMI_PRICE_UNKNOWN,where:'柳川日吉神社授與所（柳川市坂本町 6-1）',d:'12 月末到 4 月 3 日有巨大お多福門，同期柳川雛祭，2 月下旬正是當季。',info:[['地址','福岡縣柳川市坂本町 6-1'],['授與時間','書置御朱印 9:00–16:30，定休なし'],['博多出發交通','博多合計約 1 小時 10 分，再步行 25 分或搭巴士']],items:[['結びの宝袋','未查證・以現場標示為準','love,oshi,parent'],['お多福授與品（季節限定）','未查證・以現場標示為準','biz,health'],['家内安全・厄除け守','未查證・以現場標示為準','health,tech'],['開運招福守','未查證・以現場標示為準','biz,tech']],must:'雛祭期間順遊柳川，結びの宝袋送禮討喜',kw:'柳川日吉神社 日吉神社 お多福門 結びの宝袋 柳川雛祭 さげもん 御守',link:'https://yanagawa-hiyoshi.jp',lt:'官方網站'}),
 omiShrineCard({n:'鎮懐石八幡宮 御守',ident:OMI_ALL,price:'各 ¥1,000',where:'鎮懐石八幡宮授與所（糸島市二丈深江 2143-1）',d:'糸島二丈深江的鎮懐石八幡宮，開運の導き守り與陸海空の安全守り很有特色。',warn:'授與每人限 5 體，送禮數量先算好。',info:[['地址','福岡縣糸島市二丈深江 2143-1'],['授與時間','9:00–17:00，年中無休，每人限 5 體'],['博多出發交通','博多站 JR 到筑前深江站約 55–65 分，步行 12 分']],items:[['開運の導き守り','¥1,000','tech,biz,grad'],['陸海空の安全守り','¥1,000','travel,biz'],['勝ち守り','¥1,000','grad,oshi,parent'],['子宝お守り','¥1,000','love,health'],['母と子の安産お守り','¥1,000','love,health']],must:'每人限 5 體，先想好要送誰再請',kw:'鎮懐石八幡宮 鎮懐石 開運の導き守り 陸海空の安全守り 勝ち守り 子宝お守り 糸島 筑前深江 御守',link:'https://chinkaiseki.com/charm/'}),
 omiShrineCard({n:'唐津神社 御守',ident:'oshi,biz,tech,grad,parent,travel',price:OMI_PRICE_UNKNOWN,where:'唐津神社社務所（唐津市南城内 3-13）',d:'唐津神社有曳山モチーフ與鯛設計的運勢向上お守り，博多直通免轉乘可達。',info:[['地址','佐賀縣唐津市南城内 3-13'],['授與時間','社務所 9:00–17:00，無休'],['博多出發交通','博多直通約 75–90 分免轉乘，步行 10–15 分']],items:[['曳山モチーフお守り','未查證・以現場標示為準','oshi,biz'],['運勢向上お守り（鯛設計）','未查證・以現場標示為準','biz,tech'],['学業成就','未查證・以現場標示為準','grad,parent'],['商売繁昌','未查證・以現場標示為準','biz'],['交通安全守','未查證・以現場標示為準','travel']],must:'唐津くんち曳山款最有在地特色',kw:'唐津神社 曳山モチーフ 運勢向上お守り 鯛 唐津くんち 商売繁昌 御守',link:'https://karatsu-jinja.org',lt:'官方網站'}),
 omiShrineCard({n:'陶山神社 磁器御守',ident:OMI_ALL,price:OMI_PRICE_UNKNOWN,where:'陶山神社授與所（有田町大樽 2-5-1）',d:'有田燒產地的陶山神社，磁器鳥居與磁器製御守是全日本少見的陶瓷緣起物。',info:[['地址','佐賀縣西松浦郡有田町大樽 2-5-1'],['授與時間','祈禱 9:00–17:00'],['博多出發交通','博多站特急到有田站約 1 小時 25 分，計程車 7 分']],items:[['有田燒磁器製交通安全守','未查證・以現場標示為準','travel,biz'],['磁器製根付け守り','未查證・以現場標示為準','oshi,love,tech'],['清盛守（磁器製）','未查證・以現場標示為準','health'],['袋守り','未查證・以現場標示為準','grad,parent'],['水琴鈴守り','未查證・以現場標示為準','love,health']],must:'磁器御守怕摔，包裝好再放行李',kw:'陶山神社 磁器鳥居 有田燒 磁器製御守 根付け守り 清盛守 水琴鈴守り 有田 御守',link:'https://arita-toso.net/pages/32/',lt:'官方網站'}),
 omiShrineCard({n:'諫早神社 推し守・御守',ident:'oshi,health,tech,biz,grad,parent,love',price:'推し守 ¥1,500，多數 ¥1,100，シン開運守 ¥1,800',where:'諫早神社社務所（諫早市宇都町 1-12）',d:'諫早神社的推し守是專為推し活設計的御守，站前步行 5 分就能到。',warn:'社務所 9:00–17:00、不定休，出發前查官方公告。',info:[['地址','長崎縣諫早市宇都町 1-12'],['授與時間','社務所 9:00–17:00，不定休'],['博多出發交通','博多站新幹線到諫早約 1.5–1.75 小時，站前步行 5 分']],items:[['推し守','¥1,500','oshi'],['アマビエ守','¥1,100','health,tech'],['仕事守','¥1,100','tech,biz'],['やぶさめ的中お守り','¥1,100','grad,parent,oshi'],['シン開運守','¥1,800','biz'],['結守','未查證・以現場標示為準','love']],must:'追星首選推し守，考生選やぶさめ的中',kw:'諫早神社 推し守 アマビエ守 やぶさめ的中お守り シン開運守 結守 諫早 御守',link:'https://isahaya-jinja.jp',lt:'官方網站'}),
 omiShrineCard({n:'加藤神社・藤崎八旛宮 御守',ident:OMI_ALL,price:OMI_PRICE_UNKNOWN,where:'加藤神社授與所（熊本城內）／藤崎八旛宮授與所',d:'熊本城內的加藤神社與藤崎八旛宮可同日參拜，勝守與結貝守各有代表性。',info:[['地點','加藤神社在熊本城內，藤崎八旛宮同日參拜'],['授與時間','加藤神社授與 8:00–17:00，無休'],['博多出發交通','博多站新幹線到熊本約 35–40 分，市電加步行 12 分'],['官方','加藤神社 kato-jinja.or.jp／藤崎八旛宮 fujisakigu.or.jp']],items:[['加藤神社 勝守','未查證・以現場標示為準','grad,tech,oshi'],['加藤神社 仕事守／熊本城開運守','未查證・以現場標示為準','tech,biz,oshi'],['加藤神社 やりぬく守','未查證・以現場標示為準','grad,parent'],['加藤神社 いちょう健康守','未查證・以現場標示為準','health'],['藤崎八旛宮 結貝守','未查證・以現場標示為準','love'],['藤崎八旛宮 学業守／合格守','未查證・以現場標示為準','grad,parent'],['藤崎八旛宮 健康守','未查證・以現場標示為準','health'],['藤崎八旛宮 交通安全守','未查證・以現場標示為準','travel']],must:'熊本城行程同日排加藤神社，時間夠再去藤崎',kw:'加藤神社 藤崎八旛宮 加藤清正 勝守 やりぬく守 いちょう健康守 結貝守 熊本城 御守',link:'https://kato-jinja.or.jp',lt:'加藤神社官方網站'})
);

OMIYAGE.push(
 omiShrineCard({n:'宮地嶽神社 御守',ident:'oshi,love,grad,biz,tech,health,parent',price:'月授與品 ¥1,500 起，多數 ¥1,000，學業守・キティー肌守 ¥800',where:'宮地嶽神社授與所（福津市宮司元町 7-1）',d:'光之道期間的宮地嶽神社，月授與品與花まもり、キティー肌守都值得請。',info:[['地址','福岡縣福津市宮司元町 7-1'],['授與時間','9:00–18:00'],['博多出發交通','博多站 JR 到福間站轉巴士，合計約 50 分']],items:[['月授與品 2 月款（每月限定，可能售罄）','¥1,500 起','oshi,love,grad'],['花まもり 8 種','各 ¥1,000','love,biz,tech,grad'],['キティー肌守（限定聯名）','¥800','oshi,love'],['幸福守りふくろう','¥1,000','biz,grad,health'],['七福神守','各 ¥1,000','biz,health,oshi'],['學業守','¥800','grad,parent']],must:'2 月款月授與品先請，限定款可能售罄',kw:'宮地嶽神社 月授與品 花まもり キティー肌守 キティー Hello Kitty 幸福守りふくろう 七福神守 光之道 御守',link:'https://www.miyajidake.or.jp/',lt:'官方網站'}),
 omiShrineCard({n:'筥崎宮 御守',ident:'grad,oshi,tech,biz,health,travel,parent',price:'多數 ¥1,000，家族健康守・學業守 ¥800',where:'筥崎宮社務所（福岡市東區箱崎）',d:'日本三大八幡宮之一的筥崎宮，必勝守與洗錢的銭洗金運守最具代表性。',warn:'社務所現金のみ，不收卡，先備現金。',info:[['地點','福岡市東區箱崎'],['授與時間','社務所 8:30–17:30，現金のみ'],['博多出發交通','博多站 JR／地鐵到箱崎宮前站步行 3 分，合計約 20 分']],items:[['必勝守／勝守','各 ¥1,000','grad,oshi,tech'],['仕事勝守','¥1,000','tech,biz'],['金運玉／銭洗金運守（洗錢收進御守口袋）','各 ¥1,000','biz'],['健康花守 2 月款','未查證・以現場標示為準','health'],['鳩交通守','¥1,000','travel'],['家族健康守','¥800','health'],['學業守','¥800','grad,parent']],must:'現金のみ，先備現金再去社務所',kw:'筥崎宮 必勝守 勝守 仕事勝守 金運玉 銭洗金運守 銭洗 健康花守 鳩交通守 箱崎 御守',link:'https://www.hakozakigu.or.jp/kigan/yakubarai/',lt:'官方網站'}),
 omiShrineCard({n:'住吉神社 星守・御守',ident:OMI_ALL,price:'多數 ¥1,200，安產守 ¥1,800',where:'住吉神社受付（福岡市博多區住吉）',d:'住吉神社祭神為星之神',info:[['地點','福岡市博多區住吉'],['授與時間','受付 9:00–17:00'],['博多出發交通','博多站步行約 8 分']],items:[['星守（祭神為星之神）','¥1,200','oshi,grad'],['力守','¥1,200','health,tech'],['住吉守','¥1,200','all'],['旅行安全守','¥1,200','travel'],['合格守／學業成就守','各 ¥1,200','grad,parent'],['安產守','¥1,800','health,love']],must:'追星選星守，可順路參拜',kw:'住吉神社 星守 力守 住吉守 旅行安全守 星之神 博多 御守',link:'https://www.nihondaiichisumiyoshigu.jp/access/',lt:'官方網站'}),
 omiShrineCard({n:'宗像大社 御守',ident:'travel,biz,health,love,oshi,grad,parent',price:'交通安全守水引小 ¥1,500／大 ¥3,000，多數 ¥1,000',where:'宗像大社祈願殿（宗像市）',d:'宗像大社是日本首創車用御守的神社，水引交通安全守與神水守最具代表性。',info:[['地點','福岡縣宗像市'],['授與時間','祈願殿 9:00–17:00'],['博多出發交通','博多站 JR 到東鄉站轉巴士，合計約 55 分']],items:[['交通安全守水引（日本首創車用御守）','小 ¥1,500／大 ¥3,000','travel,biz'],['神水守','¥1,500','health,love,oshi'],['良緣守／結守','各 ¥1,000','love'],['學業守','¥1,000','grad,parent'],['健康・病氣平癒守','各 ¥1,000','health'],['二輪・卡片型交通守','各 ¥1,000','travel']],must:'開車族選水引交通安全守大款',kw:'宗像大社 交通安全守水引 神水守 良緣守 結守 車用御守 世界遺產 御守',link:'http://www.munakata-taisha.or.jp/',lt:'官方網站'}),
 omiShrineCard({n:'志賀海神社 御守',ident:'biz,travel,grad,tech,oshi,love,health',price:OMI_PRICE_UNKNOWN,where:'志賀海神社祈願受付（福岡市東區志賀島）',d:'海神總本社志賀海神社，釣針守與龍神勝守、金印守都很有海島特色。',info:[['地點','福岡市東區志賀島'],['授與時間','祈願受付 9:00–17:00'],['博多出發交通','博多站巴士約 50 分，或博多碼頭搭船約 30 分，合計約 65 分']],items:[['釣針守','未查證・以現場標示為準','biz,travel'],['龍神勝守','未查證・以現場標示為準','grad,tech,oshi'],['金印守','未查證・以現場標示為準','biz,oshi'],['緣結び守','未查證・以現場標示為準','love'],['病氣平癒守','未查證・以現場標示為準','health'],['交通安全守龍','未查證・以現場標示為準','travel']],must:'釣針守送做生意與常出差的人',kw:'志賀海神社 釣針守 龍神勝守 金印守 緣結び守 交通安全守龍 志賀島 御守',link:'http://www.shikaumi-jinja.jp/',lt:'官方網站'}),
 omiShrineCard({n:'櫻井神社 御守',ident:'oshi,grad,love,health,tech,travel,biz',price:OMI_PRICE_UNKNOWN,where:'櫻井神社授與所（糸島市志摩桜井 4227）',d:'糸島櫻井神社的櫻井勝守因「勝」諧音櫻井翔，是嵐粉聖地代表御守。',info:[['地址','福岡縣糸島市志摩桜井 4227'],['授與時間','約 9:00–17:00'],['博多出發交通','博多站 JR 到筑前前原站轉巴士，合計約 75 分']],items:[['櫻井勝守（「勝」諧音櫻井翔，嵐粉聖地）','未查證・以現場標示為準','oshi,grad'],['えんむすび','未查證・以現場標示為準','love'],['五色勾玉','未查證・以現場標示為準','love,health'],['厄除け・勝守り','未查證・以現場標示為準','grad,tech'],['交通安全','未查證・以現場標示為準','travel'],['大金運守・開運桜鈴守・猫鈴守','未查證・以現場標示為準','biz,oshi']],must:'嵐粉選櫻井勝守，貓奴選猫鈴守',kw:'櫻井神社 櫻井勝守 櫻井翔 嵐聖地 えんむすび 五色勾玉 開運桜鈴守 猫鈴守 糸島 御守',link:'https://sakuraijinja.com/',lt:'官方網站'}),
 omiShrineCard({n:'恋木神社 御守',ident:'love,oshi,tech',price:'各 ¥1,000',where:'恋木神社授與所（筑後市，水田天満宮境內）',d:'水田天満宮境內的恋木神社專拜戀愛之神，愛心造型御守款式最齊全。',warn:'授與時間未查證，建議電話確認再前往。',info:[['地點','福岡縣筑後市，水田天満宮境內'],['授與時間','未查證，建議電話確認'],['博多出發交通','博多站 JR 到羽犬塚站步行 15 分，合計約 75 分']],items:[['愛され守','¥1,000','love'],['クリスタルハート守','¥1,000','love,oshi'],['ハート守り陶器（境內限定，不可郵送）','¥1,000','love'],['良緣幸福シール守（貼紙型）','¥1,000','love,tech'],['恋むすび・しあわせ守','各 ¥1,000','love']],must:'想脫單選愛され守，陶器款只能現場請',kw:'恋木神社 戀木神社 水田天満宮 愛され守 クリスタルハート守 ハート守り 良緣幸福シール守 恋むすび 御守',link:'https://www.mizuta-koinoki.jp/koinoki/omamori.shtml',lt:'官方授與品頁'}),
 omiShrineCard({n:'宇佐神宮 御守',ident:OMI_ALL,price:'多數各 ¥1,000，くすの香 ¥4,000',where:'宇佐神宮授與所（大分縣宇佐市南宇佐 2859）',d:'全國八幡宮總本宮宇佐神宮，八幡神像守與御神木精油香守くすの香最具代表性。',warn:'授與所時間未查證，建議 9:00–17:00 前往；茅の輪・稲穂守是季節限定，2 月買不到。',info:[['地址','大分縣宇佐市南宇佐 2859'],['授與時間','未查證，建議 9:00–17:00 前往'],['博多出發交通','博多站特急到宇佐站轉巴士，合計約 150 分']],items:[['八幡神像守','¥1,000','all'],['勝守','¥1,000','grad,oshi,tech'],['學業合格守','¥1,000','grad,parent'],['金運開運守','¥1,000','biz,oshi'],['鳳凰守','¥1,000','health'],['健康長寿守／長寿金亀守','各 ¥1,000','health'],['無事カエル守','¥1,000','travel'],['くすの香（御神木精油香守）','¥4,000','health,tech']],must:'香守くすの香送長輩與上班族都合適',kw:'宇佐神宮 八幡神像守 勝守 學業合格守 金運開運守 鳳凰守 長寿金亀守 無事カエル守 くすの香 御守',link:'http://www.usajinguu.com/',lt:'官方網站'}),
 omiShrineCard({n:'祐徳稲荷神社 うまくいく守・御守',ident:'biz,grad,tech,oshi,love,health',price:'多數 ¥1,500，一等星うまくいく守 ¥5,500',where:'祐徳稲荷神社受付（鹿島市古枝乙 1855）',d:'日本三大稻荷祐徳稲荷神社，うまくいく守寓意事事順利，一等星款最醒目。',info:[['地址','佐賀縣鹿島市古枝乙 1855'],['授與時間','受付 8:30–16:30'],['博多出發交通','博多站特急到肥前鹿島站轉巴士，合計約 95 分']],items:[['うまくいく守小','¥1,500','biz,grad,tech'],['一等星うまくいく守','¥5,500','oshi,biz'],['商運守','¥1,500','biz'],['勝守','¥1,500','grad,oshi'],['恋守・結び守','各 ¥1,500','love'],['足腰守・健康長寿守','各 ¥1,500','health']],must:'追星與做生意選一等星うまくいく守',kw:'祐徳稲荷神社 祐徳神社 うまくいく守 一等星 商運守 足腰守 日本三大稻荷 御守',link:'https://www.yutokusan.jp/',lt:'官方網站'}),
 omiShrineCard({n:'武雄神社 御守',ident:'health,biz,love,grad,tech,oshi',price:'大楠守・夫婦守 ¥1,500，宝来守・勝守 ¥1,000，願掛け宝来鈴 ¥300',where:'武雄神社社務所（武雄市）',d:'武雄神社以樹齡 3000 年大楠聞名，大楠守與宝来守是代表御守。',warn:'こだま守已頒布終了，不要列入購買清單。',info:[['地點','佐賀縣武雄市'],['授與時間','社務所 9:00–17:00'],['博多出發交通','博多站特急到武雄溫泉站，合計約 80 分']],items:[['大楠守','¥1,500','health,biz'],['宝来守','¥1,000','love'],['願掛け宝来鈴','¥300','love,biz'],['勝守','¥1,000','grad,tech'],['大楠クリスタル守','¥700','health,oshi'],['夫婦守','¥1,500','love']],must:'情侶選夫婦守，長輩選大楠守',kw:'武雄神社 大楠守 宝来守 願掛け宝来鈴 大楠クリスタル守 夫婦守 武雄溫泉 御守',link:'https://takeo-jinjya.jp/',lt:'官方網站'}),
 omiShrineCard({n:'青島神社 御守',ident:'love,health,oshi,grad,biz,travel',price:'神ひな ¥2,000，多數 ¥1,000，ねこ守・かえる守各 ¥800',where:'青島神社授與所（宮崎市青島）',d:'海島神社青島神社結緣著名，神ひな與しあわせ守、ねこ守都很有特色。',warn:'博多單程約 4 小時以上',info:[['地點','宮崎縣宮崎市青島'],['授與時間','冬季 8:30–17:00'],['博多出發交通','博多出發單程約 4 小時以上']],items:[['神ひな','¥2,000','love,health'],['しあわせ守','¥1,000','oshi,grad'],['夫婦守','未查證・以現場標示為準','love'],['五臓六腑御守','未查證・以現場標示為準','health'],['商守','¥1,000','biz'],['ねこ守・かえる守','各 ¥800','oshi,travel']],must:'距離遠，列入南九州之旅再請',kw:'青島神社 神ひな しあわせ守 夫婦守 五臓六腑御守 商守 ねこ守 かえる守 宮崎 御守',link:'https://aoshima-jinja.jp/',lt:'官方網站'}),
 omiShrineCard({n:'高千穗神社・天岩戶神社 御守',ident:'love,oshi,health,tech,travel,biz',price:'高千穗花彫御守り ¥1,000，天岩戶多數各 ¥1,000',where:'高千穗神社／天岩戶神社授與所（高千穗町）',d:'高千穗神社花彫御守り與天岩戶神社神楽開運守，是神話之地代表御守。',warn:'高千穗夜神樂時段授與所已關',info:[['地點','宮崎縣高千穗町'],['授與時間','高千穗 8:00–17:00，天岩戶 8:30–17:00'],['博多出發交通','可搭一日遊巴士前往']],items:[['高千穗神社 花彫御守り','¥1,000','love,oshi'],['高千穗神社 夫婦守・神楽守','未查證・以現場標示為準','love,oshi'],['天岩戶神社 神楽開運','¥1,000','oshi,tech'],['天岩戶神社 健康開運','¥1,000','health'],['天岩戶神社 邪氣災難除','¥1,000','tech,travel'],['天岩戶神社 商賣繁盛','¥1,000','biz'],['天岩戶神社 病氣平癒・安產','各 ¥1,000','health,love']],must:'一日遊停留短，先決定要請哪一款',kw:'高千穗神社 天岩戶神社 花彫御守り 神楽守 神楽開運 健康開運 邪氣災難除 商賣繁盛 御守',link:'https://amanoiwato-jinja.jp/',lt:'天岩戶神社官方網站'}),
 omiShrineCard({n:'上色見熊野座神社 御守',ident:OMI_ALL,price:'各約 ¥500，價格現場確認',where:'上色見熊野座神社（阿蘇高森，無人社自助自取）',d:'無人社上色見熊野座神社御守自助自取，投賽錢箱請守，記得備零錢。',warn:'無人社自助自取，投賽錢箱無找零，價格現場確認。',info:[['地點','熊本縣阿蘇郡高森町'],['授與方式','無人社自助自取，投賽錢箱無找零'],['博多出發交通','隨一日遊團前往，大眾運輸極不便']],items:[['一般御守','約 ¥500','all'],['交通安全御守','約 ¥500','travel'],['安產御守','約 ¥500','health,love']],must:'備好零錢，賽錢箱無找零',kw:'上色見熊野座神社 上色見 交通安全御守 安產御守 無人社 穿戶岩 御守',link:'https://kumamoto.guide/culture/spots/detail/12741',lt:'熊本縣官方觀光頁'})
);

SPOTS.push(
 {n:'警固神社',pref:'福岡',area:'天神',cats:['shrine','history'],type:'spot',mins:10,lat:33.590,lng:130.398,kw:'警固神社 警固 お固り 博多織 天神 御守',warn:'授與 9:00–16:30 最早截止，勿排傍晚。',link:'https://kegojinja.or.jp/juyohin/',lt:'官方授與品頁',d:'天神市中心的警固神社，御守稱「お固り」，博多織袋身，逛街順路參拜。',info:[['地址','福岡市中央區天神 2-2-20'],['授與時間','9:00–16:30'],['代表御守','厄除強運固り、合格固り、仕事運固り、縁結固り']],t:'<b>地下鐵</b>：博多站搭地下鐵到天神約 10 分'},
 {n:'十日恵比須神社',pref:'福岡',area:'東公園・吉塚',cats:['shrine','history'],type:'spot',mins:15,lat:33.605,lng:130.425,kw:'十日恵比須神社 十日惠比須 えびす銭 商売繁昌 東公園 吉塚',link:'https://tooka-ebisu.or.jp/giving/',lt:'官方授與品頁',d:'博多商人的惠比須信仰中心，商売繁昌守與えびす銭最具代表性。',info:[['地址','福岡市博多區東公園 7-1'],['授與時間','9:00–17:00'],['代表御守','商売繁昌守、えびす銭、学業守、縁固守']],t:'<b>JR</b>：博多站搭 JR 到吉塚站步行 5 分，合計約 10–15 分'},
 {n:'鳥飼八幡宮',pref:'福岡',area:'今川・唐人町',cats:['shrine','history'],type:'spot',mins:25,lat:33.588,lng:130.356,kw:'鳥飼八幡宮 鳥飼 色守り 組紐 唐人町 御守',link:'https://hachimansama.jp/prayer/jyuyohin',lt:'官方授與品頁',d:'色守り可自選 13 色守身配 13 色組紐，客製應援色，是追星首選神社。',info:[['地址','福岡市中央區今川 2-1-17'],['授與時間','社務所 9:00–17:00'],['代表御守','色守り、ご縁むすびの紐、学業御守、厄除御守']],t:'<b>地下鐵</b>：博多站搭地下鐵到唐人町站步行 6–8 分，合計約 25 分'},
 {n:'福岡縣護國神社',pref:'福岡',area:'六本松',cats:['shrine','history','nature'],type:'spot',mins:20,lat:33.580,lng:130.379,kw:'福岡縣護國神社 護國神社 護国神社 音恵守 六本松 舞鶴公園 梅園',link:'https://fukuoka-gokoku.jp/ohuda/',lt:'官方授與品頁',d:'六本松的護國神社，2 月下旬旁邊舞鶴公園梅園正值見頃，可順遊賞梅。',info:[['地址','福岡市中央區六本松 1-1-1'],['授與時間','受付 9:00–17:00，年中無休'],['代表御守','合格守、勝守、縁結び水引守、音恵守']],t:'<b>地下鐵</b>：博多站搭七隈線到六本松站步行 5 分，合計約 20 分'},
 {n:'光雲神社',pref:'福岡',area:'西公園',cats:['shrine','history','view'],type:'spot',mins:35,lat:33.595,lng:130.373,kw:'光雲神社 黒田官兵衛 黒田長政 へし切長谷部 西公園',warn:'西公園上坡步行，長輩慎選，鞋子要好走。',link:'https://terumojinja.com',lt:'官方網站',d:'西公園山丘上的黑田家神社，勝守與武將御守適合喜歡戰國歷史的人。',info:[['地址','福岡市中央區西公園 13-1'],['授與時間','社務所 9:00–17:00'],['代表御守','勝守、黒田官兵衛・長政公御守、武将カード御守']],t:'<b>巴士＋步行</b>：博多出發合計約 30–35 分，含上坡步行'},
 {n:'紅葉八幡宮',pref:'福岡',area:'高取・藤崎',cats:['shrine','history'],type:'spot',mins:30,lat:33.580,lng:130.350,kw:'紅葉八幡宮 レースお守り 蕾絲御守 紅葉鈴守り 藤崎',warn:'官方 2026-11-28 公告レースお守り頒布完畢、再頒未定，不可承諾買得到，出發前查官網。',link:'https://momijihachimangu.or.jp',lt:'官方網站',d:'粉色蕾絲紅葉刺繡御守很有名，但已頒布完畢，紅葉鈴守り是替代選擇。',info:[['地址','福岡市早良區高取 1-26-55'],['授與時間','約 9:00–17:00'],['代表御守','紅葉鈴守り、織貼符、金運招福守']],t:'<b>地下鐵</b>：博多站搭地下鐵到藤崎站步行 5–7 分，合計約 25–30 分'},
 {n:'愛宕神社（福岡・西區）',pref:'福岡',area:'愛宕山頂',cats:['shrine','view'],type:'spot',mins:55,lat:33.583,lng:130.324,kw:'愛宕神社 えんむすび守 勝運守 博多灣 夕景',warn:'授與 17:30 截止，先請守再看夕景。',link:'https://atagojinja.com',lt:'官方網站',d:'愛宕山頂神社可看博多灣夕景，えんむすび守與卡片型勝運守是代表款。',info:[['地址','福岡市西區愛宕 2-7-1（山頂）'],['授與時間','至 17:30 截止'],['代表御守','えんむすび守、勝運守、破魔矢、熊手']],t:'<b>地下鐵＋巴士</b>：博多出發合計約 45–55 分'},
 {n:'柳川日吉神社',pref:'福岡',area:'柳川',cats:['shrine','history'],type:'spot',mins:95,lat:33.156,lng:130.400,kw:'柳川日吉神社 日吉神社 お多福門 結びの宝袋 柳川雛祭',link:'https://yanagawa-hiyoshi.jp',lt:'官方網站',d:'巨大お多福門 12 月末到 4 月 3 日登場，同期柳川雛祭，2 月下旬正當季。',info:[['地址','福岡縣柳川市坂本町 6-1'],['授與時間','書置御朱印 9:00–16:30，定休なし'],['代表御守','結びの宝袋、お多福授與品、開運招福守']],t:'<b>西鐵＋步行／巴士</b>：博多合計約 1 小時 10 分，再步行 25 分或搭巴士'},
 {n:'鎮懐石八幡宮',pref:'福岡',area:'糸島・二丈深江',cats:['shrine','history'],type:'spot',mins:75,lat:33.536,lng:130.165,kw:'鎮懐石八幡宮 鎮懐石 開運の導き守り 陸海空の安全守り 糸島 筑前深江',warn:'授與每人限 5 體，送禮數量先算好。',link:'https://chinkaiseki.com/charm/',lt:'官方授與品頁',d:'糸島二丈深江的神社，開運の導き守り與陸海空の安全守り很有特色。',info:[['地址','福岡縣糸島市二丈深江 2143-1'],['授與時間','9:00–17:00，年中無休，每人限 5 體'],['代表御守','開運の導き守り、陸海空の安全守り、勝ち守り']],t:'<b>JR＋步行</b>：博多站搭 JR 到筑前深江站約 55–65 分，步行 12 分'},
 {n:'唐津神社',pref:'佐賀',area:'唐津',cats:['shrine','history'],type:'spot',mins:100,lat:33.451,lng:129.970,kw:'唐津神社 曳山 唐津くんち 運勢向上お守り 鯛',link:'https://karatsu-jinja.org',lt:'官方網站',d:'唐津くんち曳山モチーフ與鯛設計御守，博多直通免轉乘可達。',info:[['地址','佐賀縣唐津市南城内 3-13'],['授與時間','社務所 9:00–17:00，無休'],['代表御守','曳山モチーフお守り、運勢向上お守り、商売繁昌']],t:'<b>JR 直通</b>：博多站直通約 75–90 分免轉乘，步行 10–15 分'},
 {n:'陶山神社（有田）',pref:'佐賀',area:'有田',cats:['shrine','history'],type:'spot',mins:95,lat:33.189,lng:129.892,kw:'陶山神社 磁器鳥居 有田燒 磁器製御守 水琴鈴 有田',link:'https://arita-toso.net/pages/32/',lt:'官方授與品頁',d:'有田燒產地的陶山神社，磁器鳥居與磁器製御守是少見的陶瓷緣起物。',info:[['地址','佐賀縣西松浦郡有田町大樽 2-5-1'],['授與時間','祈禱 9:00–17:00'],['代表御守','磁器製交通安全守、磁器製根付け守り、水琴鈴守り']],t:'<b>特急＋計程車</b>：博多站特急到有田站約 1 小時 25 分，計程車 7 分'},
 {n:'諫早神社',pref:'長崎',area:'諫早',cats:['shrine','history'],type:'spot',mins:105,lat:32.843,lng:130.053,kw:'諫早神社 推し守 アマビエ守 シン開運守 諫早',warn:'社務所 9:00–17:00、不定休，出發前查官方公告。',link:'https://isahaya-jinja.jp',lt:'官方網站',d:'推し守是專為推し活設計的御守，諫早站前步行 5 分就能到。',info:[['地址','長崎縣諫早市宇都町 1-12'],['授與時間','社務所 9:00–17:00，不定休'],['代表御守','推し守、アマビエ守、やぶさめ的中お守り、シン開運守']],t:'<b>新幹線＋步行</b>：博多站新幹線到諫早約 1.5–1.75 小時，站前步行 5 分'},
 {n:'加藤神社・藤崎八旛宮（熊本）',pref:'熊本',area:'熊本城・熊本市',cats:['shrine','history'],type:'spot',mins:60,lat:32.806,lng:130.702,kw:'加藤神社 藤崎八旛宮 加藤清正 勝守 結貝守 熊本城',link:'https://kato-jinja.or.jp',lt:'加藤神社官方網站',d:'熊本城內的加藤神社與藤崎八旛宮可同日參拜，勝守與結貝守各有代表性。',info:[['地點','加藤神社在熊本城內，藤崎八旛宮同日參拜'],['授與時間','加藤神社授與 8:00–17:00，無休'],['代表御守','加藤勝守、やりぬく守、いちょう健康守、藤崎結貝守'],['官方','加藤神社 kato-jinja.or.jp／藤崎八旛宮 fujisakigu.or.jp']],t:'<b>新幹線＋市電</b>：博多站新幹線到熊本約 35–40 分，市電加步行 12 分'}
);
Object.assign(CLOSED,{
 '警固神社':'無休（授與 9:00–16:30，勿排傍晚）',
 '警固神社 お固り御守':'無休（授與 9:00–16:30，勿排傍晚）',
 '十日恵比須神社':'無休（授與 9:00–17:00）',
 '十日恵比須神社 御守':'無休（授與 9:00–17:00）',
 '鳥飼八幡宮':'無休（社務所 9:00–17:00）',
 '鳥飼八幡宮 色守り・御守':'無休（社務所 9:00–17:00）',
 '福岡縣護國神社':'年中無休（受付 9:00–17:00）',
 '福岡縣護國神社 御守':'年中無休（受付 9:00–17:00）',
 '光雲神社':'無休（社務所 9:00–17:00，上坡步行長輩慎選）',
 '光雲神社 御守':'無休（社務所 9:00–17:00，上坡步行長輩慎選）',
 '紅葉八幡宮':'無休（授與約 9:00–17:00，レースお守り頒布完畢）',
 '紅葉八幡宮 御守':'無休（授與約 9:00–17:00，レースお守り頒布完畢）',
 '愛宕神社（福岡・西區）':'無休（授與 17:30 截止，先請守再看夕景）',
 '愛宕神社 御守':'無休（授與 17:30 截止，先請守再看夕景）',
 '柳川日吉神社':'無休（書置御朱印 9:00–16:30，定休なし）',
 '柳川日吉神社 御守':'無休（書置御朱印 9:00–16:30，定休なし）',
 '鎮懐石八幡宮':'年中無休（授與 9:00–17:00，每人限 5 體）',
 '鎮懐石八幡宮 御守':'年中無休（授與 9:00–17:00，每人限 5 體）',
 '唐津神社':'無休（社務所 9:00–17:00）',
 '唐津神社 御守':'無休（社務所 9:00–17:00）',
 '陶山神社（有田）':'無休（祈禱 9:00–17:00）',
 '陶山神社 磁器御守':'無休（祈禱 9:00–17:00）',
 '諫早神社':'不定休（社務所 9:00–17:00），出發前請查官方公告',
 '諫早神社 推し守・御守':'不定休（社務所 9:00–17:00），出發前請查官方公告',
 '加藤神社・藤崎八旛宮（熊本）':'無休（加藤神社授與 8:00–17:00）',
 '加藤神社・藤崎八旛宮 御守':'無休（加藤神社授與 8:00–17:00）',
 '宮地嶽神社 御守':'無休（授與 9:00–18:00）',
 '筥崎宮 御守':'無休（社務所 8:30–17:30，現金のみ）',
 '住吉神社 星守・御守':'無休（受付 9:00–17:00）',
 '住吉神社':'無休（受付 9:00–17:00）',
 '宗像大社 御守':'無休（祈願殿 9:00–17:00）',
 '志賀海神社 御守':'無休（祈願受付 9:00–17:00）',
 '志賀島・志賀海神社':'無休（祈願受付 9:00–17:00）',
 '櫻井神社 御守':'無休（授與約 9:00–17:00）',
 '櫻井神社・櫻井大神宮':'無休（授與約 9:00–17:00）',
 '恋木神社 御守':'無休（授與時間未查證，建議電話確認）',
 '宇佐神宮 御守':'無休（授與所時間未查證，建議 9:00–17:00 前往）',
 '祐徳稲荷神社 うまくいく守・御守':'無休（受付 8:30–16:30）',
 '武雄神社 御守':'無休（社務所 9:00–17:00）',
 '青島神社 御守':'無休（授與冬季 8:30–17:00）',
 '高千穗神社・天岩戶神社 御守':'無休（高千穗授與 8:00–17:00、天岩戶 8:30–17:00）',
 '高千穗神社・天岩戶神社':'無休（高千穗授與 8:00–17:00、天岩戶 8:30–17:00）',
 '上色見熊野座神社 御守':'無休（無人社自助自取，投賽錢箱無找零）',
 '上色見熊野座神社':'無休（無人社，御守自助自取投賽錢箱、無找零）',
 '竈門神社 勾玉御守（結緣）':'無休（授與所 8:30–18:00）'
});
/* 現有御守卡補款式（2026-12-12 查證；不重複已有款） */
(function(){
  var patch={
   '太宰府天滿宮 梅守・夢守・仕事守':{
     ident:'tech,health,travel,oshi,grad,biz,love',
     addWho:'<br><b>補款清單：</b>'+omiList([['厄除御守','¥1,500','grad,tech,health'],['八方除御守（附箱）','¥2,000','tech,biz,travel'],['安產御守（桐箱）','¥2,000','health,love'],['病氣平癒御守','價格現場確認','health']]),
     addKw:' 厄除御守 八方除御守 安產御守 病氣平癒御守',
     addMust:'；補款厄除與八方除適合上班族與常出差的人'
   },
   '竈門神社 勾玉御守（結緣）':{
     ident:'love,oshi,tech,biz,grad',
     addWho:'<br><b>補款清單：</b>'+omiList([['恋守りむすびの糸','價格現場確認','love,oshi'],['仕事結び守り','價格現場確認','tech,biz'],['いちご守り（一期一會）','價格現場確認','love,grad'],['てるてる晴れ守り','價格現場確認','tech,grad'],['超守','價格現場確認','grad,tech,oshi']]),
     addKw:' 恋守りむすびの糸 仕事結び守り いちご守り てるてる晴れ守り 超守',
     link:'https://kamadojinja.or.jp/',lt:'官方網站'
   },
   '櫛田神社 御守・山笠太鼓破魔矢':{
     ident:'biz,travel,health,tech,grad,oshi,love',
     addWho:'<br><b>補款清單：</b>'+omiList([['身代御守（木札型山笠）','價格現場確認','travel,health,tech'],['叶守（博多織銀杏吊飾）','價格現場確認','grad,oshi,love'],['緣結び守（博多水引）','價格現場確認','love'],['博多守・櫛守','價格現場確認','biz,love'],['旅行安全守','價格現場確認','travel']]),
     addKw:' 身代御守 叶守 緣結び守 博多守 櫛守 旅行安全守 博多織 博多水引'
   }
  };
  OMIYAGE.forEach(function(o){
    var p=patch[o.n];if(!p)return;
    if(p.ident)o.ident=p.ident;
    if(p.addWho)o.who=(o.who||'')+p.addWho;
    if(p.addKw)o.kw=(o.kw||'')+p.addKw;
    if(p.addMust)o.must=(o.must||'')+p.addMust;
    if(p.link){o.link=p.link;o.lt=p.lt;}
  });
})();


function omiCard(o){
  return '<article class="card" data-ocat="'+o.cat+'"'+(o.ident?' data-ident="'+o.ident+'"':'')+'><div class="head"><h3>'+o.n+'</h3></div>'
   +warnHtml(o)+'<p class="desc">'+brief(o.d,true)+'</p>'
   +(CLOSED[o.n]?closedHtml(o.n):'')+infoHtml(o)
   +(o.who?'<div class="omi-who"><div class="omi-who-title">適合誰／產業・身分推薦</div><div>'+o.who+'</div></div>':'')
   +(o.must&&cleanNote(o.must)?'<div class="must">挑法：'+cleanNote(o.must)+'</div>':'')
   +'<div class="trans">參考價：<b>'+cleanNote(o.price)+'</b><br>保存：'+cleanNote(o.life)+'<br>哪裡買：'+cleanNote(o.where)+'</div>'
   +'<div class="links">'+linkHtml(o)+'<a class="btn sm ghost" target="_blank" rel="noopener" href="'+gSearch(o.n+' 福岡')+'">地圖搜尋購買點</a></div></article>';
}

OMIYAGE.push(
 {n:'やまや辛子明太子冷凍自販機（博多站內）',cat:'mentaiko,fukuoka',price:'2022 年查價：明太子切子 150g ¥1,000、明太法國 ¥700、牛腸鍋 ¥1,500、かわ屋雞皮燒 ¥1,800、らるきいぺぺたま醬 ¥1,000；2027 年最新價格未查證，出發前以現場為準',life:'冷凍商品，帶回台灣須注意檢疫與保冷',where:'JR 博多站筑紫口側 2 樓「光廣場口」改札前，5:40–23:35，博多站內不用出站',kw:'やまや 明太子自販機 辛子明太子 冷凍自販機 博多站內 站內自販機',link:'https://hakata.keizai.biz/headline/3632/',lt:'介紹頁（2022）',d:'博多站改札前的冷凍自販機，趕車前也能買明太子、牛腸鍋與雞皮燒，是站內自販機小類的代表。',must:'趕車前最後補買；冷凍品先想好保冷與檢疫',bring:'冷凍商品帶回台灣須注意檢疫規定，有疑慮走申報櫃檯確認'}
);


OMIYAGE.push(
 {n:'黒川温泉「入湯手形」（木牌手形）',cat:'snack',price:'入湯手形大人 1,500 円／兒童 700 円（2026-12-12 查證，出發前以官方為準）',life:'手形為木牌紀念品，無保存期限；使用期限以官方為準',where:'黒川温泉各旅館或旅館組合「風の舎」（熊本縣阿蘇郡南小國町黒川温泉鄉）',kw:'黒川温泉 黑川溫泉 入湯手形 木牌 露天風呂めぐり 伴手禮',warn:'需住宿建議：當日來回只剩約 1.5 小時不切實際，巴士須前一天前預約。',link:'https://kurokawaonsen.or.jp/tegata/',lt:'官方入湯手形頁',d:'一張木牌手形任選 25 處旅館露天風呂泡 3 處，3 處中 1 處可換餐飲・伴手禮，木牌本身就是紀念品。',must:'泡滿 3 處最划算；換餐飲或伴手禮先確認對應旅館',gift:'溫泉愛好者、喜歡收集木牌紀念品的人',bring:'木牌可帶回台灣；手形使用規則以官方為準'}
);

document.getElementById('omiCards').innerHTML=OMIYAGE.map(omiCard).join('');
function applyOmiFilter(){
  var visible=0;
  document.querySelectorAll('#omiCards .card').forEach(function(card){
    var catOk=(currentOmiCat==='all'||(','+card.dataset.ocat+',').indexOf(','+currentOmiCat+',')>=0);
    var identOk=(currentOmiCat!=='omamori'||currentOmiIdent==='all'||(card.dataset.ident&&(','+card.dataset.ident+',').indexOf(','+currentOmiIdent+',')>=0));
    var show=catOk&&identOk;
    card.classList.toggle('hidden',!show);
    if(show)visible++;
  });
}
function syncOmiChips(){
  document.querySelectorAll('.omi-chip').forEach(function(x){x.setAttribute('aria-pressed',x.dataset.o===currentOmiCat?'true':'false');});
  document.querySelectorAll('.ident-chip').forEach(function(x){x.setAttribute('aria-pressed',x.dataset.ident===currentOmiIdent?'true':'false');});
  /* 「依身分挑御守」只在選到神社御守・緣起物時出現，其他分類一律隱藏 */
  var identBox=document.getElementById('omiIdentityFilter');
  if(identBox)identBox.classList.toggle('hidden',currentOmiCat!=='omamori');
}
document.querySelectorAll('.omi-chip').forEach(function(ch){
  ch.addEventListener('click',function(){
    currentOmiCat=ch.dataset.o;
    /* 切換分類一律重置身分篩選：切離御守不殘留，進入御守也從全部身分開始 */
    currentOmiIdent='all';
    syncOmiChips();
    applyOmiFilter();
  });
});
document.querySelectorAll('.ident-chip').forEach(function(ch){
  ch.addEventListener('click',function(){
    currentOmiIdent=ch.dataset.ident;
    /* 身分篩選只在御守分類內運作，選「全部身分」也留在御守分類 */
    currentOmiCat='omamori';
    syncOmiChips();
    applyOmiFilter();
  });
});
syncOmiChips();

/* spot filter */
var activeCats=new Set();
function renderSpots(){
  var pref=document.getElementById('prefSelect').value;
  var maxm=parseInt(document.getElementById('timeSelect').value,10);
  var q=document.getElementById('spotSearch').value.trim();
  var list=SPOTS.filter(function(s){
    if(pref!=='all'&&s.pref!==pref)return false;
    if(s.mins>maxm)return false;
    if(q&&s.n.indexOf(q)<0&&s.area.indexOf(q)<0&&(s.kw||'').indexOf(q)<0&&s.d.indexOf(q)<0)return false;
    if(activeCats.size){var ok=false;s.cats.forEach(function(c){if(activeCats.has(c))ok=true});if(activeCats.has('niche')&&s.niche)ok=true;if(!ok)return false;}
    return true;
  });
  document.getElementById('spotCards').innerHTML=list.map(spotCard).join('');
  document.getElementById('spotCount').textContent='共 '+list.length+' 個推薦';
  document.getElementById('spotEmpty').classList.toggle('hidden',list.length>0);
}
document.querySelectorAll('#catFilters .chip').forEach(function(ch){
  ch.addEventListener('click',function(){
    var c=ch.dataset.c;
    if(activeCats.has(c)){activeCats.delete(c);ch.setAttribute('aria-pressed','false');}
    else{activeCats.add(c);ch.setAttribute('aria-pressed','true');}
    renderSpots();
  });
});
['prefSelect','timeSelect'].forEach(function(id){document.getElementById(id).addEventListener('change',renderSpots);});
document.getElementById('spotSearch').addEventListener('input',renderSpots);
renderSpots();

/* pass calculator */
function calc(){
  var sum=0;document.querySelectorAll('.trip').forEach(function(t){if(t.checked)sum+=parseInt(t.value,10);});
  document.getElementById('calcResult').textContent='已選長程合計：¥'+sum.toLocaleString();
  var adv;
  if(sum===0)adv='北部 3 日券 ¥14,000：合計超過且長程集中連續 3 天，才值得買。';
  else if(sum<14000)adv='未達 ¥14,000 → 不買 Pass，單買車票（市區信用卡感應封頂 ¥640／日）。';
  else if(sum<21000)adv='超過 ¥14,000 → 長程集中連續 3 天買北部 3 日券；分散 4–5 天考慮北部 5 日券 ¥16,000。';
  else adv='合計很高 → 含鹿兒島買全九州版；都在北部，北部 5 日券 ¥16,000 通常足夠。';
  document.getElementById('calcAdvice').textContent=adv;
}
document.querySelectorAll('.trip').forEach(function(t){t.addEventListener('change',calc);});calc();

/* ---------- map ----------
   2026-12-11 修復手機空白地圖：原本 renderPlaceList() 呼叫了未定義的 typeTag()，
   在 try 之外拋錯，導致清單空白、互動地圖從未掛載、備援也沒觸發，只剩大空白框。
   現在：補上 typeTag；清單與地圖各自防護、互不拖累；進分頁等版面就緒（雙 rAF）
   再掛載；掛載失敗／不支援／12 秒內沒畫出畫布與標記，一律改顯示靜態地圖＋清單。 */
var mapDone=false, currentPref='all', mapGeneration=0, mapWatchdog=null;
var TYPE_LABEL={spot:'景點',shop:'購物',food:'美食'};
function typeTag(type){return '<span class="tag">'+(TYPE_LABEL[type]||'景點')+'</span>';}
function filteredPlaces(){
  return SPOTS.filter(function(s){return currentPref==='all'||s.pref===currentPref;});
}
function renderPlaceList(){
  var list=filteredPlaces();
  document.getElementById('placeList').innerHTML=list.map(function(s,i){
    return '<div class="day" data-row="'+i+'" style="cursor:pointer"><div class="d"><div class="num">'+(i+1)+'</div><div class="wk">'+s.pref+'</div></div><div><b>'+s.n+'</b> '+typeTag(s.type)+'<p class="small">'+s.d+'</p><p class="small">'+s.t+'</p><a class="btn sm ghost" target="_blank" rel="noopener" href="'+gDir(s.n+' '+s.pref)+'" onclick="event.stopPropagation()">Google 路線（博多出發）</a></div></div>';
  }).join('')||'<p class="small">此縣市暫無推薦。</p>';
}
function showFallback(){
  mapGeneration++;
  if(mapWatchdog){clearTimeout(mapWatchdog);mapWatchdog=null;}
  mapDone=false;
  document.getElementById('mapWrap').style.display='none';
  document.getElementById('mapFallback').style.display='block';
  try{renderPlaceList();}catch(e){}
}
function mapHasRendered(el){
  var canvas=el.querySelector('canvas');
  if(!canvas||!canvas.width||!canvas.height)return false;
  return !!el.querySelector('.pin,.maplibregl-ctrl-attrib,.maplibregl-ctrl-group');
}
function mountMapNow(gen){
  var el=document.getElementById('mapEl');
  try{
    if(!window.MapHelpers||!MapHelpers.mountPlaceListMap)throw new Error('map helpers unavailable');
    var list=filteredPlaces();
    var places=list.map(function(s){return {label:s.n,lat:s.lat,lng:s.lng,venue:s.n,locality:s.area,region:s.pref};});
    var rows=Array.prototype.slice.call(document.querySelectorAll('#placeList [data-row]'));
    mapDone=true;
    var h=MapHelpers.mountPlaceListMap(el,{places:places,rows:rows,baseStyle:'light'},function(){
      if(gen===mapGeneration)showFallback();
    });
    if(!h){showFallback();return;}
    var started=Date.now();
    (function check(){
      if(gen!==mapGeneration)return;
      if(mapHasRendered(el)){
        document.getElementById('mapLoading').classList.add('hidden');
        return;
      }
      if(Date.now()-started>12000){showFallback();return;}
      mapWatchdog=setTimeout(check,400);
    })();
  }catch(e){showFallback();}
}
function initMap(){
  if(mapDone){
    /* 已掛載成功：不要重畫清單（會弄丟清單與標記的連動），只通知地圖重新量尺寸 */
    try{window.dispatchEvent(new Event('resize'));}catch(e){}
    return;
  }
  try{renderPlaceList();}catch(e){}
  document.getElementById('mapWrap').style.display='block';
  document.getElementById('mapFallback').style.display='none';
  document.getElementById('mapLoading').classList.remove('hidden');
  var gen=++mapGeneration;
  /* 分頁剛切成顯示、容器高度剛確定，等兩個影格再掛載，避免量到 0 高度 */
  requestAnimationFrame(function(){requestAnimationFrame(function(){
    if(gen===mapGeneration&&!mapDone)mountMapNow(gen);
  });});
}
function resetMap(){
  mapGeneration++;
  if(mapWatchdog){clearTimeout(mapWatchdog);mapWatchdog=null;}
  mapDone=false;
  document.getElementById('mapEl').innerHTML='';
  initMap();
}
document.getElementById('mapRetryBtn').addEventListener('click',resetMap);
(function(){
  var img=document.getElementById('mapFallbackImg');
  if(img)img.addEventListener('error',function(){img.style.display='none';});
})();
/* prefecture schematic */
var PREFINFO={'all':'全部縣市。福岡縣內多在 1 小時內；熊本約 40 分、長崎與由布院約 2 小時、高千穗參加一日遊團。',
'福岡':'福岡：主要交通樞紐。太宰府 40 分、柳川 1 小時、糸島與門司港約 1–1.5 小時，當日來回。',
'佐賀':'佐賀：武雄溫泉（特急約 1 小時）、有田燒小鎮。',
'長崎':'長崎：單程約 2 小時，排整日；豪斯登堡有博多直達特急。',
'熊本':'熊本：從博多站搭新幹線前往熊本市。前往阿蘇、草千里要另外規劃接駁。',
'大分':'大分：由布院特急約 2 小時（由布院之森先劃位），別府地獄同線；巴士考慮 SUNQ PASS。',
'宮崎':'宮崎：高千穗峽可比較一日遊或巴士路線。',
'鹿兒島':'鹿兒島：新幹線約 1.5 小時；只有全九州版 Pass 涵蓋，單買來回約 ¥23,900，先試算。'};
function selectPref(pref){
  currentPref=pref;
  document.querySelectorAll('#kyushuMap .pref-g').forEach(function(x){x.setAttribute('aria-pressed',x.dataset.pref===pref?'true':'false')});
  document.getElementById('prefAllBtn').setAttribute('aria-pressed',pref==='all'?'true':'false');
  document.getElementById('prefInfo').textContent=PREFINFO[currentPref]||'';
  resetMap();
}
document.querySelectorAll('#kyushuMap .pref-g').forEach(function(g){
  g.addEventListener('click',function(){selectPref(g.dataset.pref);});
  g.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();selectPref(g.dataset.pref);}});
});
document.getElementById('prefAllBtn').addEventListener('click',function(){selectPref('all');});


/* ---------- 必吃必買清單（2026/12 查價；價格出發前再確認） ---------- */
var MUSTBUY=[
{id:'dazaifu',kind:'dest',title:'太宰府天滿宮',groups:[
 ['必吃',[
  ['梅枝餅（やす武）','北海道十勝紅豆「雅」＋國產糯米皮，上品不甜膩；每月 25 日艾草、17 日古代米限定','1 個 ¥180・5 個 ¥900','https://umegaemochi.com/','不定休（8:30–18:00）','omiyage|梅枝餅（やす武）'],
  ['梅枝餅（かさの家）','1922 年創業老店，餅皮香脆；有茶房可坐下配抹茶慢慢吃，和やす武站著吃不同','1 個 ¥180・5 個 ¥900','http://www.kasanoya.com/','無休（9:00–18:00）',''],
  ['一蘭 太宰府参道店 合格拉麵','全球唯一五角碗＋59cm 合格麵，碗底寫「決定」，考生必吃討彩頭','以現場食券機為準','一蘭 太宰府参道店 太宰府市宰府2-6-2','年中無休','food|一蘭 太宰府参道店（合格拉麵）'],
  ['参道抹茶甜點','表參道茶房的抹茶＋梅枝餅套餐，逛累坐下休息剛好','','太宰府天滿宮 表參道 茶房 抹茶','未查證','']
 ]],
 ['街邊美食',[
  ['梅枝餅現烤邊走邊吃','參道多家現烤，買 1 個熱熱吃、盒裝帶回分送','','太宰府天滿宮 表參道 梅ヶ枝餅','各店不同',''],
  ['隈研吾星巴克','木組建築本身就是景點，買杯咖啡拍照休息','','スターバックス 太宰府天満宮表参道店','未查證',''],
  ['參道草莓大福・冰淇淋','二月草莓季，參道小店的季節甜點邊走邊吃','','太宰府天滿宮 表參道 いちご大福','未查證','']
 ]],
 ['紀念品・用品',[
  ['學業御守','學問之神總本宮的學業錦守・和守・巾着守，考生與研究生首選','初穗料約 ¥1,000–¥2,000','太宰府天滿宮 授与所','本宮無休','omiyage|太宰府天滿宮 學業御守'],
  ['學業鉛筆','2B／HB／Mark sheet 對應款，可實際帶進考場用','','太宰府天滿宮 授与所 学業鉛筆','本宮無休','omiyage|太宰府天滿宮 學業御守'],
  ['梅守・夢守・仕事守','健康長壽梅守送長輩、仕事守送上班族、夢守「叶糸」送追夢的人','初穗料約 ¥1,000–¥2,000','太宰府天滿宮 授与所','本宮無休','omiyage|太宰府天滿宮 梅守・夢守・仕事守'],
  ['御朱印帳','梅花紋御朱印帳，參拜後請御朱印收集','','太宰府天滿宮 御朱印帳','本宮無休','']
 ]]
]},
{id:'yanagawa',kind:'dest',title:'柳川',groups:[
 ['必吃',[
  ['元祖本吉屋 鰻魚蒸籠飯','せいろ蒸し發源店，秘傳醬汁拌飯＋炭烤鰻魚二度蒸','せいろ蒸し ¥4,800・定食 ¥5,900','https://www.motoyoshiya.jp/access/','週一休','food|柳川 若松屋／本吉屋 鰻魚蒸籠飯'],
  ['若松屋 鰻魚蒸籠飯','川下り下船處附近的老店，和本吉屋二選一或都試','','柳川 若松屋 うなぎ','週三休','food|柳川 若松屋／本吉屋 鰻魚蒸籠飯'],
  ['川下り船上小吃','どんこ船上買的冰淇淋與小點，冬天船上有暖桌','','柳川 川下り どんこ船','遊船年中無休','']
 ]],
 ['街邊美食',[
  ['柳川草莓甜點','二月甘王草莓季，沖端一帶咖啡店的季節甜點','','柳川 沖端 カフェ いちご','未查證',''],
  ['沖端老街小吃','御花周邊老街的和菓子與茶屋，遊船前後散步吃','','柳川 沖端 御花 和菓子','未查證','']
 ]],
 ['紀念品・用品',[
  ['柳川雛祭小物','2/11–4/3 雛祭期間的雛人形吊飾與さげもん小物','','柳川 雛祭 さげもん','未查證',''],
  ['柳川鰻魚加工品','鰻魚佃煮等常溫加工品，帶回台灣配飯','','柳川 うなぎ 佃煮 土産','未查證',''],
  ['有明海海苔','柳川近海的海苔製品，輕巧好分送','','柳川 有明海苔 土産','未查證','']
 ]]
]},
{id:'itoshima',kind:'dest',title:'糸島',groups:[
 ['必吃',[
  ['糸島牡蠣小屋 炭烤牡蠣','岐志・船越漁港冬季限定，自己炭烤糸島カキ','牡蠣 1kg 約 ¥1,200–¥1,500（炭代另計）','https://www.crossroadfukuoka.jp/feature/itoshima-kaki','各店不同','food|糸島牡蠣小屋（岐志漁港）'],
  ['牡蠣小屋海鮮（帆立貝・サザエ）','和牡蠣一起烤的帆立貝、蠑螺與烏賊','帆立貝・サザエ 1 個約 ¥300–¥350','https://www.kaki-fujimaru.jp/food','各店不同',''],
  ['糸島海鮮丼','漁港直營食堂的海鮮丼，牡蠣季之外也吃得到','','糸島 海鮮丼 漁港 食堂','未查證',''],
  ['夫婦岩周邊海景咖啡','櫻井二見浦看夕陽配咖啡與甜點','','糸島 櫻井二見浦 カフェ','未查證','']
 ]],
 ['街邊美食',[
  ['糸島草莓甜點','二月草莓季，海邊咖啡店的草莓蛋糕與聖代','','糸島 いちご スイーツ カフェ','未查證',''],
  ['糸島布丁','海邊小店的花鹽布丁等在地甜點，邊看海邊吃','','糸島 プリン 花塩','未查證','']
 ]],
 ['紀念品・用品',[
  ['糸島鹽（またいちの塩）','糸島海水製鹽，料理與伴手禮都好用','','糸島 またいちの塩','未查證',''],
   ['浜地酒造 杉能舎 地酒・地啤','明治 3 年創業酒藏的清酒與地啤，見學試飲後在賣店買；見學須事前預約，價格以現場為準','','https://suginoya.co.jp/','未查證：官網僅寫年始除外','food|浜地酒造 杉能舎（糸島）'],
  ['糸島咖啡豆','海邊自家烘焙咖啡店的豆子，輕巧好帶','','糸島 コーヒー豆 自家焙煎','未查證',''],
  ['糸島農產加工品','道之驛與直賣所的果醬、調味料等在地加工品','','糸島 直売所 農産加工品','未查證','']
 ]]
]},
{id:'yufuin',kind:'dest',title:'由布院',groups:[
 ['必吃',[
  ['B-speak Pロール','山荘無量塔出品的瑞士捲，甘さ控えめ、常賣完先預約','1 本 ¥1,620','https://www.b-speak.net/','不定休（年 2 回）',''],
  ['鞠智 さつまいもスイートポテト','紅はるか與紫芋的一口地瓜甜點，湯之坪街道邊走邊吃','2 個入 ¥645','鞠智 湯布院 くくち','未查證',''],
  ['由布院牛奶・布丁','在地酪農的牛奶與布丁，溫泉街散步補給','','湯布院 ミルク プリン','未查證',''],
  ['金鱗湖周邊午餐','湖畔餐廳的豐後牛與鄉土料理，晨霧後吃午餐','','由布院 金鱗湖 ランチ 豊後牛','未查證','']
 ]],
 ['街邊美食',[
  ['湯之坪街道可樂餅','街道小店的現炸可樂餅，邊逛雜貨邊吃','','湯布院 湯の坪街道 コロッケ','未查證',''],
  ['湯之坪街道冰淇淋','牛奶冰淇淋與季節口味，溫泉街定番','','湯布院 湯の坪街道 ソフトクリーム','未查證',''],
  ['由布院布丁・起司蛋糕','街道甜點店的小蛋糕，配咖啡休息','','湯布院 プリン チーズケーキ 湯の坪','未查證','']
 ]],
 ['紀念品・用品',[
  ['溫泉入浴劑・溫泉小物','由布院溫泉的入浴劑，回家也能泡湯氛圍','','湯布院 温泉 入浴剤 土産','未查證',''],
  ['湯之坪街道雜貨','街道選物店的器皿與布小物，慢慢挑','','湯布院 湯の坪街道 雑貨','各店不同',''],
  ['由布院柚子胡椒','大分名產柚子胡椒，小瓶好帶、配鍋物絕配','','湯布院 柚子胡椒','未查證','']
 ]]
]},
{id:'beppu',kind:'dest',title:'別府',groups:[
 ['必吃',[
  ['海地獄 地獄蒸し焼きプリン','地獄熱水蒸烤的濃厚布丁，卵・牛乳・砂糖而已','1 個 ¥400','http://beppu-jigoku.com/souvenir/index.html','年中無休',''],
  ['溫泉蛋（海地獄・かまど地獄）','地獄熱湯或噴氣蒸的溫泉蛋，巡禮邊走邊吃','','別府 海地獄 温泉たまご','年中無休',''],
  ['岡本屋 地獄蒸しプリン・とり天','明礬溫泉老店，布丁加とり天一次滿足','とり天外帶 ¥810','https://jigoku-prin.com/shop/','未查證',''],
  ['血の池ぷりん','血之池地獄的紅色布丁，拍照也好看','1 個 ¥350','http://beppu-jigoku.com/souvenir/index.html','年中無休','']
 ]],
 ['街邊美食',[
  ['極楽まんじゅう','海地獄出口的地熱蒸小饅頭，一口大小','15 個入 ¥650','https://umijigoku.co.jp/enjoy/gift.html','年中無休',''],
  ['地獄巡禮足湯小吃','鐵輪一帶足湯旁的蒸物與飲料，泡腳配小吃','','別府 鉄輪 足湯 地獄蒸し','未查證','']
 ]],
 ['紀念品・用品',[
  ['別府竹工藝','別府竹細工的籃子與小物，傳統工藝品','依作品','https://bamboo.beppu-tourism.com/','未查證',''],
  ['海地獄入浴劑 えんまんの湯','海地獄溫泉水粉末入浴劑','5 袋入 ¥560・10 袋入 ¥1,020','http://beppu-jigoku.com/souvenir/index.html','年中無休',''],
  ['血の池軟膏・溫泉小物','地獄賣店的溫泉相關小物與軟膏','','別府 血の池地獄 軟膏 土産','年中無休','']
 ]]
]},
{id:'mojiko',kind:'dest',title:'門司港',groups:[
 ['必吃',[
  ['燒咖哩（プリンセスピピ 王様焼きカレー）','門司港名物燒咖哩的代表店，起司焗烤咖哩飯','¥1,040 起','門司港 プリンセスピピ 焼きカレー','不定休（主要週二）',''],
  ['門司港香蕉甜點（バナナピア）','香蕉曾是門司港名產，香蕉啤酒與甜點是定番','バナナピア ¥660','門司港 バナナピア','未查證',''],
  ['門司港地啤酒','ヴァイツェン與復刻サクラビール，配燒咖哩','330ml ¥780 起（未稅標示）','https://mojikosaryo.com/menu/','未查證',''],
  ['河豚料理','關門海峽的河豚，門司港與對岸唐戶市場都吃得到','','門司港 ふく料理','未查證','']
 ]],
 ['街邊美食',[
  ['香蕉冰淇淋・香蕉汁','懷舊區小店的香蕉系列邊走邊吃','','門司港 バナナ ソフトクリーム','未查證',''],
  ['門司港布丁','懷舊區咖啡店的瓶裝布丁，配海峽景色','','門司港 プリン カフェ','未查證','']
 ]],
 ['紀念品・用品',[
  ['啤酒燉燒咖哩調理包','門司港ビール燉的咖哩包，回家加起司焗烤','¥600','https://mojibeer.ntf.ne.jp/onlineshop/curry/','未查證',''],
  ['復古建築小物','舊門司稅關等洋樓圖案的明信片與雜貨','','門司港レトロ 雑貨 土産','各店不同',''],
  ['門司港限定商品','香蕉人像與海峽圖案的限定雜貨','','門司港 バナナマン 土産','未查證','']
 ]]
]},
{id:'kumamoto',kind:'dest',title:'熊本城周邊',groups:[
 ['必吃',[
  ['熊本拉麵','黑蒜油豚骨拉麵，城彩苑與下通都吃得到','','熊本 ラーメン 黒マー油','未查證','food|熊本 馬肉料理・熊本拉麵'],
  ['馬肉料理・馬刺し','熊本名物馬刺し與馬肉可樂餅，城彩苑一次收集','','桜の馬場城彩苑 馬刺し 菅乃屋','未查證','food|熊本 馬肉料理・熊本拉麵'],
  ['太平燕','熊本中華風春雨湯麵，清爽不膩','','熊本 太平燕 城彩苑','未查證',''],
  ['からし蓮根・いきなり団子','芥末蓮藕與地瓜紅豆糰子，熊本鄉土小吃','','熊本 からし蓮根 いきなり団子','未查證','']
 ]],
 ['街邊美食',[
  ['くまモン人形燒','城彩苑的熊本熊造型人形燒，邊走邊吃','1 個 ¥350','桜の馬場城彩苑 くまモンの人形焼','未查證',''],
  ['うにコロッケ','天草海膽可樂餅，城彩苑人氣小吃','¥460','桜の馬場城彩苑 うにコロッケ','未查證',''],
  ['くまモン肉包','熊本熊造型肉包，拍照好看','1 個 ¥800','桜の馬場城彩苑 くまモンの肉まん','未查證','']
 ]],
 ['紀念品・用品',[
  ['熊本熊周邊','城彩苑旬彩館的くまモングッズ專區','','桜の馬場城彩苑 くまモン グッズ','未查證',''],
  ['熊本銘菓','香梅等熊本老店的和菓子，送禮體面','','熊本 香梅 銘菓 城彩苑','未查證',''],
  ['熊本酒・燒酎','城彩苑酒藏的熊本燒酎與日本酒','','桜の馬場城彩苑 くまもと酒蔵','未查證','']
 ]]
]},
{id:'takachiho',kind:'dest',title:'高千穗',groups:[
 ['必吃',[
  ['高千穗牛','A4 以上等級的高千穗牛牛排，JA 直營餐廳最安心','','高千穂牛 レストラン 和','未查證',''],
  ['高千穗峽流水麵・鄉土料理','峽谷周邊的鄉土定食與流水麵（季節依店家）','','高千穂峡 そうめん流し','未查證',''],
  ['チキン南蛮','宮崎名物南蠻炸雞，高千穗食堂也吃得到','','高千穂 チキン南蛮','未查證','']
 ]],
 ['街邊美食',[
  ['道之驛高千穗小吃','道之驛的農產加工品與輕食，一日遊休息點','','道の駅高千穂','無休',''],
  ['高千穗茶・茶甜點','在地茶的茶飲與甜點，神話小鎮散步配','','高千穂 茶 スイーツ','未查證','']
 ]],
 ['紀念品・用品',[
  ['高千穗神社御守','夫婦杉與結緣相關御守，授與所請','初穗料以授與所為準','高千穂神社 お守り','無休',''],
  ['神樂面・神樂小物','高千穗神樂的面具與人形小物','','高千穂 神楽面 土産','未查證',''],
  ['高千穗農產加工品','醬料、果醬等在地加工品，道之驛與直賣所買','','高千穂 農産加工品 道の駅','未查證','']
 ]]
]},
{id:'aso',kind:'dest',title:'阿蘇',groups:[
 ['必吃',[
  ['阿蘇牛奶・牛奶冰淇淋','阿蘇酪農的濃厚牛奶與霜淇淋，草千里周邊吃','','阿蘇 ミルク ソフトクリーム 草千里','未查證',''],
  ['あか牛丼','阿蘇あか牛的牛丼，山線午餐定番','','阿蘇 あか牛丼','未查證',''],
  ['阿蘇鄉土料理（だご汁・高菜めし）','だご汁與高菜飯，阿蘇的家常味','','阿蘇 だご汁 高菜めし','未查證','']
 ]],
 ['街邊美食',[
  ['草千里休息站小吃','出發前請確認最新公告','','草千里 売店 軽食','未查證',''],
  ['阿蘇牛奶布丁・優格','在地乳製品小甜點，邊看草原邊吃','','阿蘇 ミルクプリン ヨーグルト','未查證','']
 ]],
 ['紀念品・用品',[
  ['阿蘇ミルク牧場乳製品','起司、奶油與冰淇淋等牧場直營乳製品','','らくのうマザーズ 阿蘇ミルク牧場','週二休',''],
  ['阿蘇農產加工品','道之驛阿蘇的果醬、調味料與農產加工品','','道の駅阿蘇 農産加工品','未查證',''],
  ['阿蘇溫泉入浴劑','阿蘇溫泉相關入浴劑與小物','','阿蘇 温泉 入浴剤 土産','未查證','']
 ]]
]},
{id:'seven',kind:'store',title:'7-Eleven',groups:[
 ['必吃',[
  ['ななチキ','肉厚多汁的招牌炸雞，櫃檯熱食首選','約 ¥251（含稅）','セブンイレブン ななチキ','無休（24 小時）',''],
  ['揚げ鶏','和風鹽味、脆皮路線，和ななチキ吃比較','約 ¥251（含稅）','セブンイレブン 揚げ鶏','無休（24 小時）',''],
  ['セブンカフェ スムージー','冷凍杯現打果昔，水果系口味最受歡迎','約 ¥300–¥417','セブンイレブン セブンカフェ スムージー','無休（24 小時）',''],
  ['飯糰（明太子・鮭魚）','二月明太子與草莓季限定飯糰輪替快','','セブンイレブン おにぎり 明太子','無休（24 小時）',''],
  ['三明治・金色系列便當','蛋沙拉三明治與金色系列便當水準穩定','','セブンイレブン サンドイッチ 金の','無休（24 小時）',''],
  ['7プレミアム ロールケーキ','クリームが主役のふんわりロールケーキ・ミルク，北海道生乳奶油捲（プレミアムロールケーキ系）','約 ¥300（含稅）','セブンイレブン 7プレミアム ロールケーキ','無休（24 小時）','']
 ]],
 ['必買日用品',[
  ['充電線・行動電源','忘帶充電線的救星，櫃檯旁小物區找','','セブンイレブン 充電ケーブル','無休（24 小時）',''],
  ['折疊傘・雨具','突然下雨先買一把，輕便好帶','','セブンイレブン 折りたたみ傘','無休（24 小時）',''],
  ['面膜・旅行保養小樣','小包裝保養與面膜，行李減重好幫手','','セブンイレブン フェイスマスク','無休（24 小時）',''],
  ['常備藥・OK繃','感冒藥等常備藥依藥師指示購買，OK繃先備','','セブンイレブン 常備薬 絆創膏','無休（24 小時）','']
 ]]
]},
{id:'lawson',kind:'store',title:'LAWSON',groups:[
 ['必吃',[
  ['からあげクン（原味・辣味・起司）','一口炸雞 5 個入，原味、レッド辣味、北海道チーズ三選','各 ¥288','https://www.lawson.co.jp/recommend/original/detail/1390563_1996.html','無休（24 小時）',''],
  ['Lチキ','一整片酥脆炸雞，原味與辣味','原味 ¥248・辣味 ¥259','ローソン Lチキ','無休（24 小時）',''],
  ['Uchi Café プレミアムロールケーキ','生乳捲是 LAWSON 甜點王牌，奶油不膩','約 ¥214','ローソン プレミアムロールケーキ','無休（24 小時）',''],
  ['Uchi Café 甜點','布丁、巴斯克等週替甜點水準直逼蛋糕店','','ローソン Uchi Cafe スイーツ','無休（24 小時）',''],
  ['まちかど厨房','店內現做便當與飯糰，熱騰騰最好吃','','ローソン まちかど厨房','無休（24 小時）',''],
  ['MACHI café 咖啡','現煮咖啡配甜點，晨間補給','','ローソン MACHI cafe コーヒー','無休（24 小時）','']
 ]],
 ['必買日用品',[
  ['無印良品 文具','店內無印專區的原子筆、筆記本與筆袋','','ローソン 無印良品 文房具','無休（24 小時）',''],
  ['無印良品 化妝品','敏感肌化妝水、導入液與卸妝油小包裝','','ローソン 無印良品 化粧水','無休（24 小時）',''],
  ['無印良品 零食','不揃いバウム與咖哩調理包，超商就買得到','','ローソン 無印良品 バウム カレー','無休（24 小時）',''],
  ['無印良品 襪子・手部保養','足なり直角襪與護手霜，臨時補貨方便','襪子 ¥430・護手霜 ¥548','ローソン 無印良品 靴下 ハンドクリーム','無休（24 小時）','']
 ]]
]},
{id:'familymart',kind:'store',title:'FamilyMart',groups:[
 ['必吃',[
  ['ファミチキ','無骨炸雞是三家超商最有名的單品','¥248','ファミリーマート ファミチキ','無休（24 小時為主）',''],
  ['ファミマ・ザ・クレープ','生巧克力可麗餅，甜點櫃人氣款','生チョコ ¥270','ファミリーマート ファミマ・ザ・クレープ','無休（24 小時為主）',''],
  ['スフレ・プリン','起司舒芙蕾＋卡士達布丁雙層口感','¥360','ファミリーマート スフレプリン','無休（24 小時為主）',''],
  ['FAMIMA CAFE 咖啡','現煮咖啡配炸雞，晨間定番','','ファミリーマート FAMIMA CAFE','無休（24 小時為主）',''],
  ['飯糰（紅鮭等）','手巻紅鮭等飯糰，趕車前快速補給','','ファミリーマート おにぎり 紅しゃけ','無休（24 小時為主）',''],
  ['ファミマル零食','自有品牌ファミマル的零食與甜點','','ファミリーマート ファミマル お菓子','無休（24 小時為主）','']
 ]],
 ['必買日用品',[
  ['ファミマル襪子・毛巾','自有品牌襪子與毛巾意外好買，聯名款先搶','','ファミリーマート ファミマル 靴下 タオル','無休（24 小時為主）',''],
  ['IP 聯名雜貨','聯名包裝零食與小物常在這家首發','','ファミリーマート コラボ 雑貨','無休（24 小時為主）',''],
  ['充電線・電池','臨時缺電的救星，小物區找','','ファミリーマート 充電ケーブル 電池','無休（24 小時為主）','']
 ]]
]},
{id:'donki',kind:'store',title:'唐吉訶德',groups:[
 ['必吃',[
  ['情熱価格 しいたけスナック','香菇脆片是情熱価格人氣零食，輕巧好分送','','ドン・キホーテ しいたけスナック','無固定公休日（深夜營業）',''],
  ['情熱価格 ごまにんにく・混合堅果','大包裝堅果與蒜味零食，自用掃貨','','ドン・キホーテ ごまにんにく ミックスナッツ','無固定公休日（深夜營業）',''],
  ['烤地瓜（焼き芋）','店門口的熱烤地瓜，冬天邊走邊吃','','ドン・キホーテ 焼き芋','無固定公休日（深夜營業）',''],
  ['伴手禮零食整盒','KitKat 抹茶等整盒零食湊免稅門檻；博多通りもん在博多站買更齊','','ドン・キホーテ お菓子 詰め合わせ','無固定公休日（深夜營業）','omiyage|博多通りもん（博多通饅頭）'],
  ['一蘭袋麵等拉麵禮盒','人氣拉麵禮盒一次買齊，先比博多站價格','','ドン・キホーテ 一蘭 袋麺','無固定公休日（深夜營業）','']
 ]],
 ['必買日用品',[
  ['藥妝（面膜・防曬）','毛穴撫子米面膜、防曬等先比松本清再湊門檻','','ドン・キホーテ フェイスマスク 日焼け止め','無固定公休日（深夜營業）',''],
  ['電器・美容家電','吹風機與美容家電先和 Bic Camera 比價再買','','ドン・キホーテ 美容家電 ドライヤー','無固定公休日（深夜營業）',''],
  ['行李箱・收納用品','行李爆掉時的救星，深夜也買得到','','ドン・キホーテ スーツケース 収納','無固定公休日（深夜營業）',''],
  ['IP 雜貨・限定包裝','角色雜貨與限定包裝，深夜慢慢挖寶','','ドン・キホーテ キャラクター 雑貨','無固定公休日（深夜營業）','']
 ]]
]},
{id:'lopia',kind:'store',title:'LOPIA',groups:[
 ['必吃',[
  ['甘王草莓整盒','百貨價的一半左右，買回飯店吃最划算','','ロピア 博多 あまおう いちご','公休日未查證（依 Yodobashi 博多）',''],
  ['自製熟食與大披薩','肉舖起家的熟食與大份量披薩是隱藏強項','','ロピア 博多 惣菜 ピザ','公休日未查證（依 Yodobashi 博多）',''],
  ['和牛肉片','大份量肉品價格有感，住宿能煮再買','','ロピア 博多 和牛','公休日未查證（依 Yodobashi 博多）',''],
  ['便宜零食整盒','散裝零食先在這裡比價，伴手禮補貨','','ロピア 博多 お菓子','公休日未查證（依 Yodobashi 博多）',''],
  ['水果・生鮮','季節水果整盒買，回飯店當宵夜','','ロピア 博多 果物','公休日未查證（依 Yodobashi 博多）','']
 ]],
 ['必買日用品',[
  ['日用品大包裝','衛生紙等大包裝日用品，長住補給','','ロピア 博多 日用品','公休日未查證（依 Yodobashi 博多）',''],
  ['調味料・乾貨','日本調味料與乾貨，帶回台灣下廚用','','ロピア 博多 調味料','公休日未查證（依 Yodobashi 博多）',''],
  ['伴手禮補貨袋','買太多先在同棟百圓店買分裝袋','','ヨドバシ博多 ロピア 収納袋','公休日未查證（依 Yodobashi 博多）','']
 ]]
]},
{id:'gyomu',kind:'store',title:'業務超市',groups:[
 ['必吃',[
  ['冷凍甜點','業務用冷凍蛋糕與甜點，大包裝便宜','','業務スーパー 冷凍スイーツ','無固定公休日（依分店）',''],
  ['大包裝零食','以公斤計價的零食，自用掃貨最划算','','業務スーパー お菓子 大容量','無固定公休日（依分店）',''],
  ['業務用咖哩・調理包','大包裝咖哩與調理包，帶回台灣慢慢吃','','業務スーパー カレー レトルト','無固定公休日（依分店）',''],
  ['進口零食','進口餅乾巧克力常比一般超市便宜','','業務スーパー 輸入菓子','無固定公休日（依分店）',''],
  ['冷凍食品','冷凍餃子等業務用冷凍品，住宿能煮再買','','業務スーパー 冷凍食品 餃子','無固定公休日（依分店）','']
 ]],
 ['必買日用品',[
  ['調味料大包裝','醬油、味噌等業務用調味料','','業務スーパー 調味料','無固定公休日（依分店）',''],
  ['乾貨・罐頭','海苔、罐頭等常溫乾貨好攜帶','','業務スーパー 乾物 缶詰','無固定公休日（依分店）',''],
  ['伴手禮補貨','便宜零食整箱買，先確認行李重量','','業務スーパー お土産 補充','無固定公休日（依分店）','']
 ]]
]},
{id:'matsumoto',kind:'store',title:'松本清',groups:[
 ['必吃',[
  ['matsukiyo 自有品牌零食','自有品牌食品與健康零食，湊門檻順手帶','','マツモトキヨシ matsukiyo 食品','無固定公休日（依分店）',''],
  ['維他命・健康食品','B 群等健康食品，依標示與藥師指示選','','マツモトキヨシ 健康食品 ビタミン','無固定公休日（依分店）',''],
  ['喉糖・口罩周邊食品','旅行常備的喉糖與能量補給','','マツモトキヨシ のど飴','無固定公休日（依分店）',''],
  ['飲料・能量飲','逛街補水與提神飲料','','マツモトキヨシ 飲料 エナジードリンク','無固定公休日（依分店）',''],
  ['蛋白棒・輕食','趕行程時的輕食補給','','マツモトキヨシ プロテインバー','無固定公休日（依分店）','']
 ]],
 ['必買日用品',[
  ['面膜・防曬','人氣面膜與防曬先比唐吉再集中一家湊折扣','','マツモトキヨシ フェイスマスク 日焼け止め','無固定公休日（依分店）','coupon|松本清（マツモトキヨシ）'],
  ['眼藥水・常備藥','依藥師指示購買，攜帶回台先查規定','','マツモトキヨシ 目薬 常備薬','無固定公休日（依分店）',''],
  ['matsukiyo 自有品牌日用品','口罩、衛生用品等自有品牌划算款','','マツモトキヨシ matsukiyo 日用品','無固定公休日（依分店）',''],
  ['髮品・保養','髮膜與保養品，滿額折扣見購物券頁','','マツモトキヨシ ヘアケア スキンケア','無固定公休日（依分店）','coupon|松本清（マツモトキヨシ）']
 ]]
]},
{id:'vending',kind:'store',title:'博多站周邊・自販機名物',groups:[
 ['必買・伴手禮',[
  ['やまや辛子明太子冷凍自販機','JR 博多站筑紫口側 2 樓光廣場口改札前，5:40–23:35；2022 年查價明太子切子 150g ¥1,000、明太法國 ¥700、牛腸鍋 ¥1,500，最新價格未查證，冷凍品帶回台灣注意檢疫','','https://hakata.keizai.biz/headline/3632/','無休（博多站內）','omiyage|やまや辛子明太子冷凍自販機（博多站內）']
 ]],
 ['必吃',[
  ['海鳴食堂拉麵自販機','博多站南 5 丁目海鳴食堂店前，24 小時；2022 年查價魚介豚骨 ¥720、豚骨 ¥620、沾麵 ¥870、炒飯 ¥400，最新價格未查證','','https://fukuokahakata.goguynet.jp/2022/11/27/unaru/','無休（24 小時）','food|海鳴食堂拉麵自販機（博多站南）'],
  ['一風堂拉麵自販機','博多區山王 2-2-7 一風堂山王店旁（清美通沿線，不在天神），白丸・赤丸・中華そば附替玉；2022–2023 年資料，現在是否還在未查證，出發前確認','','https://fukuokahakata.goguynet.jp/2022/08/02/ipuudou/','未查證','food|一風堂拉麵自販機（博多・山王／清美通）']
 ]]
]}
];
function mbItemHtml(it){
  var link=it[3]||'';
  var linkHtml='';
  if(link.indexOf('http')===0){linkHtml='<a class="btn sm ghost" target="_blank" rel="noopener" href="'+link+'">官方連結</a>';}
  else if(link){linkHtml='<a class="btn sm ghost" target="_blank" rel="noopener" href="'+gSearch(link)+'">Google Maps</a>';}
  var internalHtml='';
  if(it[5]){var p=it[5].split('|');internalHtml='<button type="button" class="btn sm" onclick="goInternalCard(\''+p[0]+'\',\''+p[1]+'\')">站內卡片</button>';}
  return '<article class="card mb-card"><h3>'+it[0]+'</h3>'
   +'<p class="desc">'+it[1]+'</p>'
   +(it[2]?'<div class="trans">參考價：<b>'+it[2]+'</b>（2026 年 12 月查價，出發前再確認）</div>':'')
   +'<div class="closed'+(it[4].indexOf('未查證')>=0?' unknown':(/^(無休|年中無休|無固定)/.test(it[4])?' open':''))+'"><b>公休日／休店日：</b>'+it[4]+'</div>'
   +'<div class="links">'+internalHtml+linkHtml+'</div></article>';
}
function renderMustBuy(){
  var el=document.getElementById('mustBuyList');if(!el)return;
  el.innerHTML=MUSTBUY.map(function(sec){
    return '<section class="block mb-section" id="mb-'+sec.id+'" data-kind="'+sec.kind+'"><h2>'+sec.title+'</h2>'
     +sec.groups.map(function(g){
        return '<h3 class="mb-group-title">'+g[0]+'</h3><div class="cards">'+g[1].map(mbItemHtml).join('')+'</div>';
      }).join('')
     +'</section>';
  }).join('');
}
function applyMustBuyFilter(f){
  document.querySelectorAll('.mb-chip').forEach(function(x){x.setAttribute('aria-pressed',x.dataset.mb===f?'true':'false');});
  document.querySelectorAll('.mb-section').forEach(function(sec){
    sec.classList.toggle('hidden',!(f==='all'||sec.dataset.kind===f));
  });
}
document.querySelectorAll('.mb-chip').forEach(function(ch){
  ch.addEventListener('click',function(){applyMustBuyFilter(ch.dataset.mb);});
});
renderMustBuy();
function goMustBuy(id){
  var sec=null;MUSTBUY.forEach(function(s){if(s.id===id)sec=s;});
  goPage('mustbuy');
  applyMustBuyFilter(sec?sec.kind:'all');
  setTimeout(function(){
    var el=document.getElementById('mb-'+id);
    if(el){el.scrollIntoView({behavior:'smooth',block:'start'});el.classList.remove('search-flash');void el.offsetWidth;el.classList.add('search-flash');setTimeout(function(){el.classList.remove('search-flash');},2500);}
  },90);
}
function goInternalCard(page,title){
  try{
    if(page==='food'){document.querySelectorAll('.food-chip').forEach(function(x){x.setAttribute('aria-pressed',x.dataset.f==='all'?'true':'false');});if(typeof applyFoodFilter==='function')applyFoodFilter('all');}
    if(page==='omiyage'){try{currentOmiCat='all';currentOmiIdent='all';}catch(e2){}document.querySelectorAll('.omi-chip').forEach(function(x){x.setAttribute('aria-pressed',x.dataset.o==='all'?'true':'false');});document.querySelectorAll('.ident-chip').forEach(function(x){x.setAttribute('aria-pressed',x.dataset.ident==='all'?'true':'false');});var ob1=document.getElementById('omiIdentityFilter');if(ob1)ob1.classList.add('hidden');document.querySelectorAll('#omiCards .card').forEach(function(c){c.classList.remove('hidden');});}
  }catch(err){}
  goPage(page);
  setTimeout(function(){
    var pg=document.getElementById('page-'+page);if(!pg)return;
    var cards=pg.querySelectorAll('.card,.coupon');
    for(var i=0;i<cards.length;i++){
      var h=cards[i].querySelector('h3');
      if(h&&h.textContent.indexOf(title)>=0){cards[i].scrollIntoView({behavior:'smooth',block:'center'});cards[i].classList.remove('search-flash');void cards[i].offsetWidth;cards[i].classList.add('search-flash');setTimeout(function(){cards[i].classList.remove('search-flash');},2500);return;}
    }
  },90);
}

/* ---------- 全站檢索（標題右邊區塊）：搜尋所有分頁的卡片與章節，點結果直接跳頁定位 ---------- */
(function(){
  var input=document.getElementById('siteSearchInput');
  var box=document.getElementById('searchResults');
  var clearBtn=document.getElementById('siteSearchClear');
  var wrap=document.getElementById('siteSearch');
  if(!input||!box)return;
  var PAGE_LABELS={home:'旅行指南',stay:'住宿推薦',map:'九州地圖探索',food:'美食（Tabelog）',spots:'景點篩選',tours:'一日遊・旅行團',pass:'交通票券',sim:'上網 eSIM',coupon:'購物優惠券',chains:'連鎖店・生活購物',limited:'期間限定',fun:'娛樂總覽',karaoke:'Karaoke',sento:'錢湯・大眾湯',live:'音樂・Live House',market:'市集・市場',cinema:'電影院',night:'深夜夜遊',morning:'晨間・早起',rainy:'雨天備案',omiyage:'伴手禮',mustbuy:'必吃必買清單',digs:'挖寶・選物・古著',gacha:'扭蛋・一番賞・特殊自販機',japanese:'實用旅行日文',locker:'置物櫃・行李'};
  function sNorm(s){return String(s||'').toLowerCase().replace(/[’‘`]/g,"'").replace(/'/g,'').replace(/[・·]/g,' ').replace(/\s+/g,' ').trim();}
  function snippet(s,n){s=plainText(String(s||'').replace(/<[^>]*>/g,'')).replace(/\s+/g,' ').trim();return s.length>n?s.slice(0,n)+'…':s;}
  /* 中英日同義詞：打 coffee 也找得到「咖啡」、打 sukia 也找得到「すき家」 */
  var SYN=[['coffee','咖啡','cafe','カフェ','喫茶'],['ramen','拉麵','ラーメン','らーめん'],['sukiya','すき家'],['matsuya','松屋'],['yoshinoya','吉野家'],['chiikawa','吉伊卡哇','ちいかわ'],['pokemon','寶可夢','ポケモン','皮卡丘'],['animate','安利美特','アニメイト'],['karaoke','卡拉ok','カラオケ','ktv','唱歌'],['sento','錢湯','銭湯','大眾湯','泡湯'],['onsen','溫泉','温泉','大眾湯'],['esim','sim卡','上網','網卡'],['daiso','大創','ダイソー'],['yodobashi','ヨドバシ'],['biccamera','ビックカメラ'],['donki','唐吉訶德','ドンキ','donquijote'],['maid','女僕','メイド'],['live','演唱會','livehouse','音樂祭'],['market','市集','市場','マルシェ'],['cinema','電影院','電影','映画'],['museum','美術館','博物館','展覽'],['japanese','日文','日本語','日語'],['sumimasen','すみません','不好意思'],['allerg','過敏','アレルギー'],['shichaku','試穿','試着','試衣'],['morning','晨間','早起','早餐','朝食','モーニング','早朝'],['bakery','麵包','パン','ベーカリー'],['run','路跑','散步','跑步','ランニング','さんぽ'],['tour','一日遊','旅行團','跟團','ツアー','日歸'],['klook','客路'],['kkday'],['takachiho','高千穗','高千穂'],['yufuin','由布院','湯布院'],['charter','包車','包車一日遊'],['貓咖','貓咖啡','猫カフェ','neko'],['狗咖','狗咖啡','犬カフェ'],['小豬','微型豬','mipig','マイクロブタ','ブタカフェ'],['薩摩耶','samoyed','サモエド'],['貓頭鷹','ふくろう','フクロウ','owl'],['刺蝟','ハリネズミ','hedgehog'],['動物咖啡廳','動物カフェ','動物'],['比熊','bichon','ビション'],['mocha','モカ'],['keurig','キューリグ'],['moffle','モッフル'],['素食','蔬食','vegan','vegetarian','ベジタリアン','ヴィーガン'],['全素'],['蛋奶素'],['五辛','無五辛','五辛素'],['yadokari'],['bugoro'],['sonu'],['蚤之市','蚤の市','のみのいち','蚤市'],['跳蚤市集','跳蚤','フリーマーケット','跳蚤市場','fleamarket'],['梅花祭','梅まつり','太宰府梅花祭'],['光之道','光の道','ひかりのみち'],['雛祭','ひな祭り','雛まつり','柳川雛祭'],['燈會','灯会','ランタン','長崎燈會','燈籠'],['牡蠣小屋','かき小屋','牡蠣','蠔'],['梅園','梅花','うめ','梅'],['必買','伴手禮','お土産','土產','名產'],['通りもん','通饅頭','とおりもん'],['梅枝餅','うめがえもち'],['明太子','めんたいこ','mentaiko'],['御守','お守り','omamori','御守り'],['學業','学業','學業御守'],['結緣','縁結び','結緣御守'],['御朱印','ご朱印'],['sugarbutter','シュガーバター'],['研究生','考生','論文','口試','申請學校','考生家長','學業鉛筆'],['科技業','上班族','工程師','轉職','求職','升遷','仕事守','就職'],['創業','生意','業務','商人','開店','生意興隆','破魔矢'],['脫單','結緣','人脈','良緣','勾玉','情侶'],['出差','開車族','交通安全'],['長輩','家人健康','健康長壽','梅守','心身健康'],['追星','推し活','推活','神席','神席祈願','良席','良席祈願','當選祈願','抽票','演唱會','應援色','推し色','推し','遠征'],['藍瓶','blue bottle','ブルーボトル','天神藍瓶','博多藍瓶','blue bottle coffee'],['shake shack','シェイクシャック','shakeshack'],['清流公園','seiryu','canal base','キャナルベース','lumina'],['柯南','名偵探','名探偵コナン','conan','コナン'],['gabbi','ガッビ'],['南蔵院','南藏院','涅槃','臥佛','涅槃像','臥佛像'],['九大の森','九大之森','落羽杉'],['志賀島','志賀海神社','金印公園'],['めんたい重','明太子重'],['一雙','一双','いっそう'],['兼虎','けんとら','kanetora'],['千年門','千年门','寺町','承天寺'],['動植物園','動物園','植物園','南公園'],['とり田','toriden'],['一蘭太宰府','合格拉麵','合格ラーメン','五角碗'],['有村竜太朗','有村龍太朗','insa'],['北九州馬拉松','北九州マラソン','馬拉松','マラソン'],['新開店','新店','ニューオープン','新開幕'],['公休','休店','休園','休館','定休日','休業日','公休日','店休日'],['挖寶','古著','vintage','二手','古着','ヴィンテージ'],['village vanguard','ヴィレッジヴァンガード','villagevanguard','怪雜貨'],['中古','中古挖寶','リユース','二手挖寶'],['黑膠','レコード','vinyl','唱片'],['古本','古書','二手書','古本屋'],['相機中古','中古相機','カメラ','鏡頭','leica','hasselblad'],['樂器中古','中古樂器','ギター','吉他','效果器'],['品牌中古','ブランド','komehyo','コメ兵','大黒屋','ブランドコレクト'],['まんだらけ','mandarake'],['セカンドストリート','2nd street','second street'],['マンガ倉庫'],['昭和レトロ','昭和','レトロ'],['駄菓子','懷舊零食','粗點心','問屋'],['復古遊戲','レトロゲーム','fc','sfc','pcエンジン'],['稀奇選物','稀奇'],['蔦屋書店','tsutaya','ツタヤ','蔦屋'],['ハードオフ','hard off','ジャンク'],['釣具','タックルベリー','路亞'],['卡牌','トレカ','カードラボ','單卡'],['古道具','古董家具','アンティーク','ささや'],['工具中古','ハンズクラフト','工具'],['兒童用品','ポスポス','繪本'],['トレジャーファクトリー','九州窯','唐津燒','波佐見燒','小石原燒'],['雜貨','選物','生活雜貨','zakka','雑貨'],['竹編','竹細工','工藝小物'],['beams','ビームス'],['uniqlo','ユニクロ','優衣庫'],['gu','ジーユー'],['jam','古着屋jam'],['西海岸','nishikaigan','anchor'],['オモウマい店','オモウマ','デカ盛り','大盛り','平價','便宜','大份量','學生食堂'],['ワンコイン','500円','500','一枚硬幣','五百日圓'],['ももち浜ストア','ももち浜','テレビ西日本','路地裏','隱匿','穴場','電視介紹','ヒマつ武士'],['大和家','パワー定食','唐揚丼','とり唐揚丼'],['學生','学生','student'],['知味観','ヤング'],['松尾商店','半炒飯吃到飽','無限半チャーハン'],['呼子朝市','呼子','朝市','三大朝市','唐津朝市'],['博多百年蔵','百年蔵','石蔵酒造','酒造試飲'],['杉能舎','浜地酒造','酒藏見學','地啤'],['有田燒','有田焼','拉坯','陶藝體驗','ポーセリンパーク'],['白糸の森','森のカフェ','樹屋咖啡','緑の詩'],['高千穗神樂','高千穂神楽','夜神樂','神樂殿'],['軍艦島','端島','上陸巡遊','やまさ海運'],['河津櫻','白野江','寒櫻','早櫻'],['地獄蒸し','地獄蒸','鉄輪','蒸海鮮'],['進撃の巨人','進擊的巨人','諫山創','HITA'],['ゾンビランドサガ','殭屍偶像','唐津聖地'],['ONE PIECE 銅像','魯夫像','熊本銅像','onepiece銅像'],['明太子自販機','やまや自販機','冷凍自販機'],['海鳴自販機','海鳴食堂','拉麵自販機'],['一風堂自販機','一風堂山王'],['科學館','福岡市科學館','天象儀','プラネタリウム'],['恐龍博物館','いのちのたび','恐龍骨架'],['鐵道記念館','鉄道記念館','迷你鐵道'],['體驗','手作體驗','見學','拉坯體驗'],['雨天 OK','雨天','室內','雨天備案'],
['資さんうどん','資さん','すけさんうどん','北九州烏龍麵'],['くら寿司','藏壽司','kura sushi','迴轉壽司'],['CoCo壱番屋','coco壱','cocoichibanya','咖哩連鎖'],['餃子の王将','王將','ohsho'],['ロイヤルホスト','royal host','家庭餐廳','朝食自助'],['モスバーガー','mos burger','摩斯漢堡'],['ミスタードーナツ','mister donut','ミスド','甜甜圈'],['DONQ','ドンク','麵包連鎖'],['鳥貴族','torikizoku','燒鳥均一價'],['焼肉きんぐ','yakiniku king','燒肉吃到飽'],['ドラッグイレブン','drug eleven','九州藥妝'],['サンドラッグ','sundrug','藥妝'],['サニー','sunny超市','福岡超市'],['無印良品','muji','無印'],['Can★Do','キャンドゥ','cando','100円雜貨'],['BOOKOFF','ブックオフ','二手書'],['ジュンク堂','junkudo','書店','丸善'],['しまむら','shimamura','平價服飾'],['WORKMAN','ワークマン','機能服飾'],
['ひょうたんの回転寿司','ひょうたん寿司','天神迴轉壽司'],['釜喜利うどん','釜喜利','すだちうどん'],['路地裏カレー','Tiki','香料咖哩','スパイスカレー'],['宝雲亭','一口餃子','博多餃子'],['極味や','漢堡排','ハンバーグ','伊万里牛'],['あぷろ','韓式料理','サムギョプサル','韓国料理'],['サウスインディアン','106','印度料理','南印度','ミールス'],['ダパイダン105','港式點心','台灣料理','焼小籠包'],['イゾラ','isola','披薩','ピッツェリア','義大利料理'],['但馬屋','涮涮鍋','しゃぶしゃぶ','壽喜燒','すきやき'],['安兵衛','關東煮','おでん'],['天一','銀座天一','天婦羅','天ぷら'],['吉塚うなぎ','吉塚鰻魚','うなぎ屋','鰻魚飯'],['博多ぼて','河豚','ふぐ料理','虎河豚'],['椒房庵','明太子專門','めん鯛まぶし'],
['光の道','宮地嶽神社','夕陽のまつり','光之道'],['さげもん','柳川雛祭','雛祭り','ひなまつり'],['竈門神社','宝満宮','鬼滅之刃','鬼滅','炭治郎'],['櫻井神社','櫻井大神宮','嵐聖地','櫻井翔'],['関門トンネル','海底隧道','縣境線','関門海峡'],['旦過市場','北九州台所','ぬか炊き','小倉市場'],['武雄市図書館','武雄圖書館','365天圖書館'],['祐徳稲荷','祐徳神社','日本三大稻荷','鎮西日光'],['九重夢大吊橋','九重夢大橋','震動之瀑','吊橋'],['稻佐山','長崎纜車','千萬美元夜景','稲佐山'],['竹瓦温泉','砂湯','別府溫泉','共同浴場'],['黒川温泉','入湯手形','露天風呂めぐり','溫泉手形'],
['警固神社','警固','お固り','厄除強運固り'],['十日恵比須','十日惠比須','えびす銭','商売繁昌守'],['鳥飼八幡宮','鳥飼','色守り','組紐'],['護國神社','護国神社','音恵守','舞鶴公園梅園'],['光雲神社','黒田官兵衛','へし切長谷部','武将カード'],['紅葉八幡宮','レースお守り','蕾絲御守','紅葉鈴'],['愛宕神社','えんむすび守','博多灣夕景'],['柳川日吉神社','お多福門','結びの宝袋'],['鎮懐石八幡宮','鎮懐石','開運の導き守り','陸海空の安全守り'],['唐津神社','曳山','唐津くんち'],['陶山神社','磁器鳥居','有田燒御守','水琴鈴'],['諫早神社','推し守','アマビエ守','シン開運守'],['加藤神社','藤崎八旛宮','加藤清正','結貝守'],['星守','住吉神社星守'],['キティー肌守','キティー','Hello Kitty御守','月授與品','花まもり'],['銭洗','銭洗金運守','金運玉','必勝守'],['うまくいく守','一等星','祐徳稲荷御守'],['大楠守','宝来守','武雄神社御守'],['神ひな','青島神社御守','しあわせ守'],['花彫御守り','高千穗御守','天岩戶御守'],['愛され守','クリスタルハート守','恋木神社御守'],['くすの香','鳳凰守','無事カエル守'],['釣針守','龍神勝守','金印守'],['櫻井勝守','五色勾玉','猫鈴守'],['交通安全守水引','神水守','宗像大社御守'],
['扭蛋','ガチャ','ガシャポン','gacha','轉蛋','扭蛋機','ガチャガチャ'],['自販機','自動販賣機','自動販売機','vending'],['#c-pla','c-pla','シープラ'],['ガチャガチャの森','扭蛋之森'],['一番くじ','一番賞','ラストワン','半券','神殘り','くじ'],['我的英雄學院','僕のヒーローアカデミア','爆豪勝己','轟焦凍'],['鬼滅','鬼滅之刃','鬼滅の刃','宇髓天元'],['ONE PIECE','ワンピース','海賊王','航海王'],['Keroro','ケロロ軍曹','Keroro軍曹'],['mofusand','貓福珊迪','モフサンド'],['魔法少女小圓','魔法少女まどか','鹿目圓'],['七龍珠','ドラゴンボール','悟空'],['排球少年','ハイキュー'],['火影忍者','ナルト','佐助','鼬'],['麵包小偷','パンどろぼう'],['Colorful Peach','カラフルピーチ'],['だし道楽','出汁自販機','飛魚出汁'],['昆蟲食','昆虫食','炸蟋蟀'],['御守自販機','油山観音'],['feed me orange','柳橙汁自販機','現搾柳橙汁'],['肉扭蛋','肉ガチャ','あか牛扭蛋'],['冷凍自販機','冷凍食品自販機'],['置物櫃','コインロッカー','coin locker','locker','寄物櫃'],['行李寄放','人工寄放','手荷物預かり','寄放行李'],['行李配送','荷物配送','宅配','配送'],['crosta','クロスタ'],['ecbo','cloak','エクボ'],['spacer','智慧櫃','預約置物櫃'],['寄存行李','飯店寄放','行李寄放']];
  function expansions(term){
    var out=[term];
    SYN.forEach(function(g){if(g.indexOf(term)>=0){g.forEach(function(x){if(out.indexOf(x)<0)out.push(x);});}});
    return out;
  }
  /* ----- 建立索引：資料陣列（卡片）＋ 靜態章節 ----- */
  var INDEX=[];var seen={};
  function addEntry(title,page,snip,extra,targetTitle){
    title=String(title||'').trim();if(!title)return;
    var key=page+'|'+sNorm(title);if(seen[key])return;seen[key]=1;
    INDEX.push({title:title,page:page,snip:snippet(snip,72),hay:sNorm(title+' '+(extra||'')+' '+String(snip||'')),targetTitle:targetTitle||title});
  }
  SPOTS.forEach(function(s){addEntry(s.n,'spots',s.d,s.pref+' '+s.area+' '+(s.cats||[]).join(' ')+' '+s.t+' '+(s.kw||'')+' '+(s.warn||'')+' '+infoText(s)+' 公休日 休店日 休園 休館 '+(CLOSED[s.n]||'公休日未查證'));});
  if(typeof TOURS!=='undefined'){TOURS.forEach(function(t){addEntry(t.n,'tours',t.d,t.area+' '+(TOURLABEL[t.route]||'')+' '+t.platform+' Klook KKday 一日遊 旅行團 跟團 tour '+t.price+' '+t.stops+' '+t.meet);});}
  FOODS.forEach(function(f){addEntry(f.n,'food',f.d,'公休日 休店日 休園 休館 '+(CLOSED[f.n]||'公休日未查證')+' '+f.area+' '+(f.kw||'')+' '+(f.must||'')+' '+f.t+' '+infoText(f)+' '+(f.warn||'')+(f.facts?' '+f.facts.map(function(x){return x[0]+' '+x[1];}).join(' '):'')+((f.cats&&f.cats.indexOf('cafe')>=0)?' 咖啡 咖啡廳 cafe coffee コーヒー カフェ 喫茶':'')+((f.cats&&f.cats.indexOf('animal')>=0)?' 動物咖啡廳 動物カフェ animal cafe '+(f.animal||'')+' '+(f.kw||''):'')+((f.cats&&f.cats.indexOf('veg')>=0)?' 素食 蔬食 素食友善 vegan vegetarian ベジタリアン ヴィーガン '+(f.vtag||'')+' '+(f.kw||''):''));});
  CHAINS.forEach(function(c){addEntry(c.n,c.cat==='limited'?'limited':'chains',c.d,'公休日 休店日 休園 休館 '+(CLOSED[c.n]||'公休日未查證')+' '+c.area+' '+(CHAINLABEL[c.cat]||'')+' '+(c.must||'')+' '+(c.tip||'')+' '+(c.kw||'')+' '+(c.warn||'')+' '+infoText(c));});
  var ACT_PAGE={karaoke:'karaoke',sento:'sento',live:'live',market:'market',cinema:'cinema',night:'night',rainy:'rainy',mbakery:'morning',mwalk:'morning',mfood:'morning'};ACTS.forEach(function(c){addEntry(c.n,ACT_PAGE[c.cat]||'fun',c.d,'公休日 休店日 休園 休館 '+(CLOSED[c.n]||'公休日未查證')+' '+c.area+' '+(FUNLABEL[c.cat]||'')+' '+(c.must||'')+' '+(c.tip||'')+' '+(c.addr||'')+' '+(c.hours||'')+' '+(c.access||'')+' '+(c.ticket||'')+' '+(c.kw||'')+' '+(c.warn||'')+' '+infoText(c));});
  DIGS.forEach(function(c){addEntry(c.n,'digs',c.d,'挖寶 古著 vintage 二手 雜貨 選物 竹編 公休日 休店日 '+(CLOSED[c.n]||'公休日未查證')+' '+c.area+' '+(DIGLABEL[c.cat]||'')+' '+(c.must||'')+' '+(c.tip||'')+' '+(c.kw||'')+' '+(c.src||'')+' '+infoText(c));});
  if(typeof GACHAS!=='undefined'){GACHAS.forEach(function(c){addEntry(c.n,'gacha',c.d,'扭蛋 ガチャ ガシャポン 一番賞 一番くじ 自販機 自動販賣機 公休日 休店日 '+c.closed+' '+c.area+' '+(GACHALABEL[c.cat]||'')+(c.route?' 順路型':'')+' '+(c.kw||'')+' '+(c.warn||'')+' '+c.trans+' '+infoText(c));});}
  if(typeof LOCKERS!=='undefined'){LOCKERS.forEach(function(c){addEntry(c.n,'locker',c.d,'置物櫃 コインロッカー 行李寄放 人工寄放 行李配送 Crosta ecbo SPACER  28吋 大箱 特大 '+c.area+' '+(LOCKERLABEL[c.cat]||'')+' '+(c.kw||'')+' '+(c.warn||'')+' '+infoText(c));});}
  addEntry('天神・博多品牌巡禮路線','digs','Solaria Plaza 一次逛 HARE、LOWRYS FARM、DOORS；福岡 PARCO 一次逛 HARE。Canal City 一次逛 LAKOLE、niko and...、GLOBAL WORK；mina 天神逛 UNIQLO、GU','LAKOLE ラコレ niko ニコアンド HARE ハレ GLOBAL WORK LOWRYS FARM URBAN RESEARCH DOORS SENSE OF PLACE FREAKS STORE AZUL moussy WEGO SPINNS 日系休閒品牌 巡禮路線','日系休閒品牌推薦');
  addEntry('大名古著徒步路線','digs','從天神站出發，大名巷弄步行串連西海岸、TWOFACE、alconne、Ace in the Hole、古着屋 JAM，留半天慢慢逛','古著 vintage 二手 挖寶 大名 徒步路線','大名古著徒步路線');
  addEntry('隱匿挖寶店怎麼找','digs','沒有招牌、開在二樓或巷弄深處是常態，Google Maps 先存好位置、營業時間出發前再確認、很多小店只收現金','ももち浜ストア 路地裏 隱匿 穴場 電視介紹 挖寶 巷弄','隱匿挖寶店怎麼找');
  addEntry('平價大份量・學生食堂','food','オモウマい店介紹的便宜大份店＋ワンコイン午餐：大和家唐揚丼、知味観ヤング、松尾商店半炒飯吃到飽，郊區三家離博多較遠需預留交通時間','オモウマい店 デカ盛り 大盛り ワンコイン 500円 學生 平價 便宜 大份量 學生食堂','平價大份量・學生食堂');
  addEntry('住宿推薦','stay','依照交通與生活圈比較住宿區域','飯店 旅宿 博多站 天神 住吉 祇園','住宿推薦');







  addEntry('糸島牡蠣小屋','market','冬季限定糸島牡蠣小屋，到 2/28 的週末假日有營業，JR 快速臨時停福吉站','牡蠣小屋 かき小屋 糸島 在地活動表 常態體驗','糸島牡蠣小屋');
  addEntry('舞鶴公園梅園','market','舞鶴公園梅園約 270 株梅，1 月下旬–2 月中旬開花，比太宰府早開，可跟大濠公園、福岡城跡排半天','梅園 梅花 舞鶴公園 在地活動表 常態體驗','舞鶴公園梅園');
  OMIYAGE.forEach(function(o){var identText='';if(o.ident){identText=o.ident.split(',').map(function(k){return (typeof OMI_IDENT_LABELS!=='undefined'&&OMI_IDENT_LABELS[k])?OMI_IDENT_LABELS[k]:k;}).join(' ');}addEntry(o.n,'omiyage',o.d,o.price+' '+o.where+' '+(o.must||'')+' '+(o.gift||'')+' '+(o.bring||'')+' '+(o.kw||'')+' '+infoText(o)+' '+String(o.who||'').replace(/<[^>]*>/g,' ')+' '+identText+' 適合誰 產業 身分推薦 伴手禮 必買 お土産'+(o.cat.indexOf('fukuoka')>=0?' 福岡必買特色':'')+(o.cat.indexOf('omamori')>=0?' 神社御守 緣起物 御守 お守り':''));});
  COUPONS.forEach(function(c){addEntry(c.n,'coupon',c.d,c.big);});
  if(typeof MUSTBUY!=='undefined'){MUSTBUY.forEach(function(sec){addEntry(sec.title+'必吃必買','mustbuy',sec.title+'的必吃、街邊美食與紀念品清單','必吃必買 必買清單 '+(sec.kind==='store'?'商店必買清單 超商必買':'目的地必吃必買')+' '+sec.title,sec.title);sec.groups.forEach(function(g){g[1].forEach(function(it){addEntry(it[0],'mustbuy',it[1],'必吃必買 必買清單 '+(sec.kind==='store'?'商店必買清單 超商必買':'目的地必吃必買')+' '+sec.title+' '+g[0]+' '+(it[2]||'')+' '+it[4],it[0]);});});});}
  if(typeof PHRASES!=='undefined'){PHRASES.forEach(function(p){addEntry(p.zh,'japanese',p.ja+' '+p.kana+' '+p.romaji,(JPLABEL[p.cat]||'')+' 日文 日本語 '+(p.note||''),p.zh);});}
  document.querySelectorAll('.page').forEach(function(pg){
    var page=pg.id.replace('page-','');
    pg.querySelectorAll('section.block').forEach(function(sec){
      var h=sec.querySelector('h2');if(!h)return;
      var firstP=sec.querySelector('p');
      addEntry(h.textContent,page,firstP?firstP.textContent:sec.textContent,'章節 '+h.textContent,h.textContent);
    });
    pg.querySelectorAll('.fcard').forEach(function(fc){
      var v=fc.querySelector('.v');if(!v)return;
      addEntry(v.textContent,page,fc.textContent,'',v.textContent);
    });
  });




  /* 站外已知查詢：站內還沒收錄成卡片、常見查詢的連鎖品牌 */
  var KNOWN_EXT=[];
  function search(q){
    var qn=sNorm(q);if(!qn)return{list:[],ext:[]};
    var terms=qn.split(' ').filter(function(x){return x;});
    var scored=[];
    INDEX.forEach(function(e){
      var score=0,ok=true;
      terms.forEach(function(term){
        var exps=expansions(term);var best=0;
        exps.forEach(function(x){
          if(sNorm(e.title).indexOf(x)>=0)best=Math.max(best,10);
          else if(e.hay.indexOf(x)>=0)best=Math.max(best,3);
        });
        if(best===0)ok=false;else score+=best;
      });
      if(ok)scored.push({e:e,score:score});
    });
    scored.sort(function(a,b){return b.score-a.score||a.e.title.length-b.e.title.length;});
    var ext=[];
    KNOWN_EXT.forEach(function(k){
      var hit=k.keys.some(function(key){return qn.indexOf(sNorm(key))>=0;});
      if(hit)ext.push(k);
    });
    return{list:scored.slice(0,12).map(function(x){return x.e;}),ext:ext,total:scored.length};
  }
  /* ----- 跳頁＋定位 ----- */
  function resetFiltersFor(page){
    try{
      if(page==='food'){document.querySelectorAll('.food-chip').forEach(function(x){x.setAttribute('aria-pressed',x.dataset.f==='all'?'true':'false');});applyFoodFilter('all');}
      if(page==='digs'){document.querySelectorAll('.dig-chip').forEach(function(x){x.setAttribute('aria-pressed',x.dataset.g==='all'?'true':'false');});applyDigFilter('all');}
      if(page==='chains'){document.querySelectorAll('.chain-chip').forEach(function(x){x.setAttribute('aria-pressed',x.dataset.h==='all'?'true':'false');});applyChainFilter('all');}
      if(page==='omiyage'){try{currentOmiCat='all';currentOmiIdent='all';}catch(e2){}document.querySelectorAll('.omi-chip').forEach(function(x){x.setAttribute('aria-pressed',x.dataset.o==='all'?'true':'false');});document.querySelectorAll('.ident-chip').forEach(function(x){x.setAttribute('aria-pressed',x.dataset.ident==='all'?'true':'false');});var ob2=document.getElementById('omiIdentityFilter');if(ob2)ob2.classList.add('hidden');document.querySelectorAll('#omiCards .card').forEach(function(c){c.classList.remove('hidden');});}
      if(page==='spots'){activeCats.clear();document.querySelectorAll('#catFilters .chip').forEach(function(x){x.setAttribute('aria-pressed','false');});document.getElementById('prefSelect').value='all';document.getElementById('timeSelect').value='999';document.getElementById('spotSearch').value='';renderSpots();}
      if(page==='japanese'){document.querySelectorAll('.jp-chip').forEach(function(x){x.setAttribute('aria-pressed',x.dataset.j==='all'?'true':'false');});if(typeof applyJpFilter==='function')applyJpFilter('all');}
      if(page==='mustbuy'){if(typeof applyMustBuyFilter==='function')applyMustBuyFilter('all');}
      if(page==='locker'){document.querySelectorAll('.locker-chip').forEach(function(x){x.setAttribute('aria-pressed',x.dataset.l==='all'?'true':'false');});if(typeof applyLockerFilter==='function')applyLockerFilter('all');}
      if(page==='gacha'){document.querySelectorAll('.gacha-chip').forEach(function(x){x.setAttribute('aria-pressed',x.dataset.g==='all'?'true':'false');});if(typeof applyGachaFilter==='function')applyGachaFilter('all');}
      if(page==='tours'){document.querySelectorAll('.tour-chip').forEach(function(x){x.setAttribute('aria-pressed',x.dataset.t==='all'?'true':'false');});if(typeof applyTourFilter==='function')applyTourFilter('all');}
    }catch(err){}
  }
  function headingOf(el){
    var h=el.querySelector('h3,h2,.v,b');return h?h.textContent:'';
  }
  function findTarget(entry){
    var pg=document.getElementById('page-'+entry.page);if(!pg)return null;
    var nt=sNorm(entry.targetTitle);if(!nt)return null;
    var cands=pg.querySelectorAll('.card,.day,.fcard,.coupon,.mb-section,section.block');
    var fallback=null,bestText=null;
    for(var i=0;i<cands.length;i++){
      var el=cands[i];var hn=sNorm(headingOf(el));
      if(hn&&(hn.indexOf(nt)>=0||nt.indexOf(hn)>=0))return el;
      if(!fallback&&sNorm(el.textContent).indexOf(nt)>=0)fallback=el;
      if(sNorm(el.textContent).indexOf(nt)>=0&&(!bestText||el.textContent.length<bestText.textContent.length))bestText=el;
    }
    return bestText||fallback||pg.querySelector('section.block');
  }
  function jump(entry){
    closeBox();
    resetFiltersFor(entry.page);
    goPage(entry.page);
    setTimeout(function(){
      var el=findTarget(entry);
      if(el){el.scrollIntoView({behavior:'smooth',block:'center'});el.classList.remove('search-flash');void el.offsetWidth;el.classList.add('search-flash');setTimeout(function(){el.classList.remove('search-flash');},2500);}
    },80);
  }
  /* ----- 結果下拉 ----- */
  var currentItems=[];var activeIdx=-1;
  function closeBox(){box.hidden=true;input.setAttribute('aria-expanded','false');activeIdx=-1;currentItems=[];}
  function openBox(){box.hidden=false;input.setAttribute('aria-expanded','true');}
  function makeItem(item,idx){
    var btn=document.createElement('button');
    btn.type='button';btn.className='search-item';btn.setAttribute('role','option');btn.id='searchOpt'+idx;
    var top=document.createElement('span');top.className='search-item-top';
    var t=document.createElement('span');t.className='search-item-title';t.textContent=item.title;
    var pg=document.createElement('span');pg.className='search-item-page'+(item.ext?' ext':'');pg.textContent=item.pageLabel;
    top.appendChild(t);top.appendChild(pg);btn.appendChild(top);
    if(item.snip){var s=document.createElement('span');s.className='search-item-snip';s.textContent=item.snip;btn.appendChild(s);}
    btn.addEventListener('click',function(){activate(item);});
    btn.addEventListener('mousemove',function(){setActive(idx);});
    return btn;
  }
  function setActive(idx){
    activeIdx=idx;
    var nodes=box.querySelectorAll('.search-item');
    nodes.forEach(function(n,i){n.classList.toggle('active',i===idx);});
    if(idx>=0&&nodes[idx]){input.setAttribute('aria-activedescendant','searchOpt'+idx);nodes[idx].scrollIntoView({block:'nearest'});}
    else input.removeAttribute('aria-activedescendant');
  }
  function activate(item){
    if(item.url){window.open(item.url,'_blank','noopener');closeBox();return;}
    if(item.entry)jump(item.entry);
  }
  function render(q){
    var res=search(q);currentItems=[];box.innerHTML='';
    var qTrim=q.trim();
    res.ext.forEach(function(k){currentItems.push({title:k.title,snip:k.desc,pageLabel:'站外查詢・Google Maps',url:gSearch("Tully's Coffee 福岡"),ext:true});});
    res.list.forEach(function(e){currentItems.push({title:e.title,snip:e.snip,pageLabel:PAGE_LABELS[e.page]||e.page,entry:e});});
    var meta=document.createElement('div');meta.className='search-meta';
    if(currentItems.length===0){
      meta.textContent='站內沒有找到「'+qTrim+'」';
      box.appendChild(meta);
      var em=document.createElement('div');em.className='search-empty';em.textContent='換個關鍵字試試（例如：拉麵、咖啡、錢湯、超商），或用下面的站外搜尋直接查福岡當地結果。';
      box.appendChild(em);
    }else{
      meta.textContent='找到 '+res.total+' 項站內結果'+(res.ext.length?'，另含站外查詢':'')+'，點一下直接跳過去';
      box.appendChild(meta);
      currentItems.forEach(function(item,i){box.appendChild(makeItem(item,i));});
    }
    /* 站外搜尋永遠放在最後，查站內沒收錄的店也找得到 */
    var foot=document.createElement('div');foot.className='search-foot';
    var footItems=[
      {title:'在 Google Maps 搜尋「'+qTrim+' 福岡」',snip:'看福岡當地的分店位置、營業時間與路線',pageLabel:'Google Maps',url:gSearch(qTrim+' 福岡'),ext:true},
      {title:'用 Google 搜尋「'+qTrim+' 福岡」',snip:'看最新文章、官網與活動資訊',pageLabel:'Google',url:'https://www.google.com/search?q='+encodeURIComponent(qTrim+' 福岡'),ext:true}
    ];
    var startIdx=currentItems.length;
    footItems.forEach(function(item,i){currentItems.push(item);foot.appendChild(makeItem(item,startIdx+i));});
    box.appendChild(foot);
    openBox();setActive(currentItems.length&&res.list.length||res.ext.length?0:-1);
  }
  var debounce=null;
  input.addEventListener('input',function(){
    clearBtn.classList.toggle('show',!!input.value);
    clearTimeout(debounce);
    if(!input.value.trim()){closeBox();return;}
    debounce=setTimeout(function(){render(input.value);},120);
  });
  input.addEventListener('focus',function(){if(input.value.trim())render(input.value);});
  input.addEventListener('keydown',function(e){
    if(box.hidden)return;
    if(e.key==='ArrowDown'){e.preventDefault();setActive(Math.min(activeIdx+1,currentItems.length-1));}
    else if(e.key==='ArrowUp'){e.preventDefault();setActive(Math.max(activeIdx-1,0));}
    else if(e.key==='Enter'){if(activeIdx>=0&&currentItems[activeIdx]){e.preventDefault();activate(currentItems[activeIdx]);}}
    else if(e.key==='Escape'){closeBox();}
  });
  clearBtn.addEventListener('click',function(){input.value='';clearBtn.classList.remove('show');closeBox();input.focus();});
  document.addEventListener('click',function(e){if(!wrap.contains(e.target))closeBox();});
  document.addEventListener('keydown',function(e){
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();input.focus();input.select();}
  });
})();

function followPage(){
 const id=location.hash.slice(1)||'home'
 const tab=Array.from(tabs).find(t=>t.dataset.page===id)
 if(tab)tab.click()
}
addEventListener('hashchange',followPage)
if(location.hash)followPage()

document.querySelectorAll('[data-place]').forEach(a=>a.addEventListener('click',event=>{
 event.preventDefault()
 goPage('spots')
 const name=a.dataset.place
 const card=Array.from(document.querySelectorAll('#page-spots article')).find(el=>el.querySelector('h3')?.textContent.includes(name))
 if(card && card.getClientRects().length){
   requestAnimationFrame(()=>{card.scrollIntoView({block:'center'});card.animate?.([{outline:'3px solid #61866b'},{outline:'3px solid transparent'}],1500)})
 }else{
   const q=document.querySelector('#siteSearchInput')
   q.value=name;q.focus();q.dispatchEvent(new Event('input',{bubbles:true}))
 }
}))
