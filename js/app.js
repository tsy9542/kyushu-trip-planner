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

var SPOTS=[
 {n:'Canal City 博多',pref:'福岡',area:'博多・住吉',cats:['shopping','anime'],type:'shop',mins:10,lat:33.5897,lng:130.4109,d:'飯店正對面的大型商場，運河水舞秀、拉麵競技場、無印・UNIQLO 齊全，雨天備案首選。',t:'<b>步行</b>：飯店出門即達；博多站步行約 10 分'},
 {n:'博多站 AMU PLAZA・博多阪急',pref:'福岡',area:'博多站',cats:['shopping','anime','food'],type:'shop',mins:5,lat:33.5896,lng:130.4202,d:'車站共構商場：阪急百貨、東急手創、ANIME樓層、博多拉麵街道與伴手禮街都在這，轉車空檔就能逛。',t:'<b>地鐵／JR</b>：博多站直結；飯店步行約 12 分'},
 {n:'LaLaport 福岡・1:1 ν鋼彈',pref:'福岡',area:'博多區那珂',cats:['anime','shopping'],type:'shop',mins:25,lat:33.5651,lng:130.4397,d:'實物大 ν 鋼彈立像（會動、晚上有燈光秀）＋ Gundam Park 福岡，鋼彈迷必去；商場本身也好逛好買。',t:'<b>巴士</b>：博多站巴士總站搭西鐵巴士約 20 分直達；或 JR 竹下站步行約 9 分'},
 {n:'天神地下街・PARCO・大丸',pref:'福岡',area:'天神',cats:['shopping','anime'],type:'shop',mins:15,lat:33.5915,lng:130.3987,d:'福岡最熱鬧商圈：地下街 600 公尺商店街、PARCO ANIME・角色商品樓層、三越・大丸・岩田屋百貨與藥妝一條街。',t:'<b>地鐵</b>：博多站搭機場線 5 分到天神站，出站直結地下街'},
 {n:'櫛田神社',pref:'福岡',area:'博多舊市街',cats:['shrine','history'],type:'spot',mins:8,lat:33.5929,lng:130.4105,d:'博多總鎮守，供奉博多祇園山笠的飾り山笠常設展示；飯店走路就到，適合第一天傍晚先來參拜。',t:'<b>步行</b>：飯店約 6 分；地鐵櫛田神社前站旁'},
 {n:'東長寺・博多舊市街散步',pref:'福岡',area:'祇園',cats:['history','shrine'],type:'spot',mins:12,lat:33.595,lng:130.4135,d:'福岡大佛所在的真言宗古寺，搭配承天寺、博多町家ふるさと館一帶散步，認識博多老城區。',t:'<b>地鐵</b>：祇園站旁；飯店步行約 12 分'},
 {n:'大濠公園',pref:'福岡',area:'中央區',cats:['nature'],type:'spot',mins:20,lat:33.5866,lng:130.3763,d:'市區大型湖畔公園，環湖散步、福岡市美術館，節奏悠閒，適合自由日的早晨。',t:'<b>地鐵</b>：博多站搭機場線約 11 分到大濠公園站'},
 {n:'福岡塔・百道濱海濱',pref:'福岡',area:'百道',cats:['view','nature'],type:'spot',mins:30,lat:33.5933,lng:130.3515,d:'234 公尺地標塔看博多灣夕陽與夜景，塔下就是人工海灘百道濱，情侶與拍照組最愛。',t:'<b>巴士</b>：博多站搭西鐵巴士約 25 分到福岡塔南口'},
 {n:'中洲屋台街',pref:'福岡',area:'中洲',cats:['food'],type:'food',mins:12,lat:33.592,lng:130.4045,d:'那珂川畔的屋台一條街，拉麵、餃子、關東煮、明太子玉子燒，晚餐後續攤的氣氛組行程。現金為主，燒拉麵與明太子玉子燒是屋台招牌。',t:'<b>步行</b>：飯店約 10 分；地鐵中洲川端站旁'},
 {n:'太宰府天滿宮',pref:'福岡',area:'太宰府',cats:['shrine','history'],type:'spot',mins:40,lat:33.5215,lng:130.5351,d:'學問之神菅原道真長眠地，全國天滿宮總本社；表參道吃梅枝餅、隈研吾設計的星巴克，旁邊還有九州國立博物館。2 月正值梅花季。',t:'<b>西鐵</b>：天神站搭特急約 30 分（經二日市轉乘）到太宰府站，步行 5 分。博多出發先地鐵到天神'},
 {n:'柳川遊船・鰻魚蒸籠飯',pref:'福岡',area:'柳川',cats:['nature','history','food'],type:'spot',mins:60,lat:33.163,lng:130.405,d:'水鄉柳川搭どんこ船約 70 分聽船夫唱歌，下船吃名物鰻魚蒸籠飯；冬天船上有暖桌（2 月限定體驗）。',t:'<b>西鐵</b>：天神站搭特急約 50 分到西鐵柳川站，步行約 5 分到乘船處'},
 {n:'糸島・櫻井二見浦',pref:'福岡',area:'糸島',cats:['nature','shrine'],type:'spot',mins:70,lat:33.642,lng:130.198,d:'海上白色鳥居＋夫婦岩，福岡最代表性的夕陽景點；搭配糸島半島的海景咖啡與牡蠣小屋排成一日。',t:'<b>JR＋巴士</b>：博多站搭筑肥線約 40 分到筑前前原，轉昭和巴士約 25 分「櫻井」下車。班次少，建議先查回程班次'},
 {n:'糸島牡蠣小屋（岐志・船越漁港）',pref:'福岡',area:'糸島',cats:['food','nature'],type:'food',mins:75,lat:33.617,lng:130.178,d:'冬季限定的炭烤牡蠣小屋，現烤牡蠣、帆立貝配海景，2 月正當季，是糸島一日的午餐主角。',t:'<b>JR＋巴士／開車</b>：筑前前原站轉巴士或計程車；多數人會與二見浦包在同一天包車行程'},
 {n:'宗像大社',pref:'福岡',area:'宗像',cats:['shrine','history'],type:'spot',mins:55,lat:33.831,lng:130.515,d:'世界遺產「神宿之島」的信仰中心，日本最古老的神社之一，神寶館收藏沖之島出土國寶。',t:'<b>JR＋巴士</b>：博多站搭鹿兒島本線約 45 分到東鄉站，轉巴士約 10 分'},
 {n:'門司港懷舊區',pref:'福岡',area:'北九州',cats:['history','view'],type:'spot',mins:75,lat:33.945,lng:130.962,kw:'門司港 門司港懷舊區 舊門司三井俱樂部 舊大阪商船 藍翼門司吊橋 香蕉人像 燒咖哩',d:'明治・大正洋樓群與關門海峽，舊門司稅關、國際友好紀念圖書館、燒咖哩；可順遊對岸下關唐戶市場（船程 5 分，週末最熱鬧）。',t:'<b>JR</b>：博多站搭特急／快速約 70 分直達門司港站，出站即達'},
 {n:'小倉城・小倉市區',pref:'福岡',area:'北九州',cats:['history','shopping'],type:'spot',mins:55,lat:33.884,lng:130.874,kw:'小倉城 唐造天守 天守閣 小倉 旦過市場',d:'北九州門戶：小倉城、旦過市場、北九州市立美術館分館一帶，常與門司港排同一天。',t:'<b>JR</b>：博多站搭新幹線約 17 分或特急約 50 分到小倉站，步行約 10 分'},
 {n:'武雄溫泉・武雄神社大楠',pref:'佐賀',area:'武雄',cats:['shrine','history','nature'],type:'spot',mins:80,lat:33.193,lng:130.023,d:'往長崎途中的順遊點：1300 年歷史溫泉街、武雄市圖書館、樹齡 3000 年的大楠神木。',t:'<b>JR</b>：博多站搭特急約 60–70 分到武雄溫泉站（往長崎會在此轉乘西九州新幹線）'},
 {n:'有田陶瓷小鎮',pref:'佐賀',area:'有田',cats:['history','shopping'],type:'spot',mins:100,lat:33.183,lng:129.884,d:'日本磁器發源地，有田燒老街、九州陶瓷文化館，適合喜歡器皿與手作的人小眾一日遊。',t:'<b>JR</b>：博多站搭特急約 80 分到有田站'},
 {n:'豪斯登堡',pref:'長崎',area:'佐世保',cats:['nature','view','shopping'],type:'spot',mins:110,lat:33.085,lng:129.788,d:'重現荷蘭街景的大型主題樂園，運河、花季與夜間燈光秀（冬季燈飾正美），親子與拍照組首選。',t:'<b>JR</b>：博多站搭特急「豪斯登堡號」約 1 小時 50 分直達；JR Pass 可用，另有含門票的套票方案'},
 {n:'長崎哥拉巴園・大浦天主堂',pref:'長崎',area:'長崎市',cats:['history'],type:'spot',mins:130,lat:33.0,lng:129.87,lat2:32.734,lng2:129.869,kw:'哥拉巴園 グラバー園 大浦天主堂 長崎',d:'幕末外國人居留地：哥拉巴故居洋樓群與日本最古老教會大浦天主堂（國寶），俯瞰長崎港。',t:'<b>JR</b>：博多站搭特急接西九州新幹線約 2 小時到長崎站，轉路面電車到大浦天主堂站'},
 {n:'長崎和平公園・原爆資料館',pref:'長崎',area:'長崎市',cats:['history'],type:'spot',mins:135,lat:32.775,lng:129.863,d:'和平祈念像與原爆資料館，理解長崎歷史的重要一站，建議與哥拉巴園排同一天的一北一南。',t:'<b>JR＋電車</b>：長崎站搭路面電車約 15 分到和平公園站'},
 {n:'稻佐山夜景',pref:'長崎',area:'長崎市',cats:['view','nature'],type:'spot',mins:140,lat:32.753,lng:129.849,d:'「世界新三大夜景」之一，纜車上山看長崎港灣燈火；長崎一日遊的收尾，趕末班新幹線回博多前先查好時間。',t:'<b>纜車</b>：長崎站搭巴士約 10 分到纜車站，搭長崎纜車上山'},
 {n:'熊本城',pref:'熊本',area:'熊本市',cats:['history'],type:'spot',mins:55,lat:32.806,lng:130.705,d:'日本三名城之一，震後修復中的天守已重新開放；旁邊城彩苑可吃熊本鄉土小吃、買伴手禮。',t:'<b>新幹線</b>：博多站搭九州新幹線約 40 分到熊本站，轉路面電車／巴士約 10 分'},
 {n:'阿蘇・草千里',pref:'熊本',area:'阿蘇',cats:['nature'],type:'spot',mins:150,lat:32.884,lng:131.052,d:'活火山前的遼闊草原與放牧馬群。本團 2/22 一日遊已包含此地（火山口暫停開放時改上色見熊野座神社），自由日不需重複排。',t:'<b>一日遊巴士</b>：2/22 Klook 團已安排；自行前往需 JR＋巴士轉乘約 2.5 小時，不建議'},
 {n:'上色見熊野座神社',pref:'熊本',area:'阿蘇高森',cats:['shrine','anime','nature'],type:'spot',mins:160,lat:32.845,lng:131.158,kw:'上色見熊野座神社 上色見 穿戶岩 螢火之森',d:'石燈籠參道與穿岩「穿戶岩」的神秘神社，被視為《螢火之森》《夏目友人帳》的氛圍聖地；2/22 團可能改往此處。',t:'<b>一日遊巴士</b>：隨 2/22 Klook 團；大眾運輸極不便，不建議自往'},
 {n:'由布院・金鱗湖與湯之坪街道',pref:'大分',area:'由布院',cats:['nature','shopping','food'],type:'spot',mins:130,lat:33.263,lng:131.355,kw:'由布院 金鱗湖 湯之坪街道 湯布院',d:'溫泉小鎮散步：晨霧金鱗湖、湯之坪街道的雜貨與甜點、B-speak 蛋糕捲；可當日來回，也可只泡足湯。',t:'<b>JR 特急</b>：博多站搭「由布院之森」約 2 小時直達由布院站（熱門列車務必先劃位）；高速巴士約 2.5 小時是 SUNQ PASS 選項'},
 {n:'別府地獄巡禮',pref:'大分',area:'別府',cats:['nature'],type:'spot',mins:140,lat:33.316,lng:131.478,kw:'別府地獄 海地獄 灶地獄 かまど地獄 血之池地獄 地獄巡禮',d:'海地獄、血之池地獄等七大地獄溫泉景觀，搭配別府站前足湯；與由布院同線，時間夠可排同一天或擇一。',t:'<b>JR 特急</b>：博多站搭特急約 2 小時到別府站，轉巴士巡地獄'},
 {n:'高千穗峽',pref:'宮崎',area:'高千穗',cats:['nature','shrine'],type:'spot',mins:200,lat:32.708,lng:131.301,d:'阿蘇熔岩形成的峽谷與真名井瀑布，可划船穿峽。本團 2/22 一日遊已包含，不需另外安排。',t:'<b>一日遊巴士</b>：2/22 Klook 團已安排（自行前往單程近 4 小時，不建議）'},
 {n:'高千穗神社・天岩戶神社',pref:'宮崎',area:'高千穗',cats:['shrine','history'],type:'spot',mins:200,lat:32.708,lng:131.302,kw:'天岩戶神社 天岩戸 高千穗神社 夜神樂',d:'日本神話「天孫降臨」之地：夫婦杉、夜神樂（冬季夜間演出）與天照大神躲藏的天岩戶傳說地。隨 2/22 團或參加含神社版本的一日遊最方便。',t:'<b>一日遊巴士</b>：隨團前往；夜神樂需另外安排住宿高千穗一晚'},
 {n:'青島神社',pref:'宮崎',area:'宮崎市',cats:['shrine','nature'],type:'spot',mins:240,lat:31.802,lng:131.472,d:'整座青島被「鬼之洗衣板」奇岩環繞的海島神社，結緣著名。距離遠，建議與高千穗分開、或列入下次南九州之旅。',t:'<b>JR</b>：博多出發單程約 4 小時以上，本趟不建議當日來回'},
 {n:'櫻島・鹿兒島市區',pref:'鹿兒島',area:'鹿兒島',cats:['nature','history'],type:'spot',mins:150,lat:31.58,lng:130.658,d:'活火山櫻島與仙巖園、黑豬肉美食。新幹線單程約 1.5 小時，當日來回可行但緊湊，且需全九州版 Pass 才涵蓋熊本以南。',t:'<b>新幹線</b>：博多站搭九州新幹線約 1.5 小時到鹿兒島中央站，轉巴士／渡輪遊櫻島'},
 {n:'南藏院・世界最大青銅臥佛',pref:'福岡',area:'篠栗',cats:['shrine','history'],type:'spot',mins:35,lat:33.621,lng:130.571,niche:1,ref:'https://gofunit.com/%e7%a6%8f%e5%b2%a1%e6%99%af%e9%bb%9e/',d:'長 41 公尺的巨大涅槃臥佛，是二訪旅人票選的福岡近郊私房第一名；境內清幽、不用人擠人。注意服裝規定：肩與膝要遮蓋、刺青要遮蔽，入內要脫鞋。',t:'<b>JR</b>：博多站搭篠栗線約 25 分到城戶南藏院前站，步行約 5 分'},
 {n:'宮地嶽神社・光之道',pref:'福岡',area:'福津',cats:['shrine','view','nature'],type:'spot',mins:50,lat:33.779,lng:130.488,niche:1,kw:'宮地嶽神社 光之道 光の道 注連繩',ref:'https://www.crossroadfukuoka.jp/feature/miyajidake',d:'參道筆直通向玄界灘，一年只有 2 月下旬與 10 月下旬夕陽會對準參道形成「光之道」——這趟 2/20–2/25 剛好在期間內！還有日本第一大的注連繩、大太鼓、大鈴。光之道期間下午要先領整理券，請提早到。',t:'<b>JR</b>：博多站搭鹿兒島本線約 25 分到福間站，轉西鐵巴士約 8 分「宮地嶽神社前」下車'},
 {n:'筥崎宮',pref:'福岡',area:'東區箱崎',cats:['shrine','history'],type:'spot',mins:20,lat:33.614,lng:130.424,d:'日本三大八幡宮之一，「敵國降伏」御朱印很有名，樓門是重要文化財；市區內就能到的千年神社，9 月放生大祭最熱鬧。',t:'<b>JR／地鐵</b>：箱崎宮前站步行約 3 分；博多站搭 JR 約 10 分'},
 {n:'住吉神社',pref:'福岡',area:'博多住吉',cats:['shrine','history'],type:'spot',mins:12,lat:33.585,lng:130.412,niche:1,d:'全國住吉神社的起源地之一，就在飯店與博多站之間；境內有相撲土俵與力士像，在地人晨間散步的安靜角落。',t:'<b>步行</b>：飯店約 10 分；博多站約 8 分'},
 {n:'志賀島・志賀海神社',pref:'福岡',area:'東區志賀島',cats:['shrine','nature','history'],type:'spot',mins:65,lat:33.669,lng:130.311,niche:1,ref:'https://portal.tabisaki.gift/features/fukuoka-hidden-gems/',d:'金印「漢委奴國王」出土地的海島，海神總本社志賀海神社＋環島海景；與海の中道可排同一天，開車或騎車環島最舒服。',t:'<b>巴士／船</b>：博多站搭西鐵巴士約 50 分；或博多碼頭搭船約 30 分到志賀島'},
 {n:'海の中道海濱公園',pref:'福岡',area:'東區',cats:['nature'],type:'spot',mins:40,lat:33.661,lng:130.362,d:'超大國營公園：花田、草原、動物區，2 月底有水仙與早櫻；親子組與放空組的好去處，可與志賀島連遊。',t:'<b>JR</b>：博多站搭香椎線約 30 分到海ノ中道站，出站即達'},
 {n:'能古島 Island Park',pref:'福岡',area:'西區能古島',cats:['nature','view'],type:'spot',mins:55,lat:33.608,lng:130.303,niche:1,d:'搭船 10 分就到的離島花園，四季花海＋博多灣景色，在地人週末野餐地；遊客相對少，步調很慢。',t:'<b>船</b>：地鐵到姪濱站轉巴士到能古渡船場，搭船約 10 分'},
 {n:'糸島・櫻井神社與白絲瀑布',pref:'福岡',area:'糸島內陸',cats:['shrine','nature'],type:'spot',mins:75,lat:33.629,lng:130.192,niche:1,kw:'白絲瀑布 白糸瀑布 白糸の滝 櫻井神社 糸島',d:'糸島不只有海邊：黑田藩ゆかり的櫻井神社、森林裡的白絲瀑布（白糸の滝）是內陸私房線，夏天流水麵、冬天清幽。',t:'<b>JR＋巴士</b>：筑前前原站轉巴士；景點分散，包車最有效率'},
 {n:'九大之森（篠栗）',pref:'福岡',area:'篠栗',cats:['nature'],type:'spot',mins:45,lat:33.625,lng:130.538,niche:1,ref:'https://fukuoka-discovery.com/blog/fukuoka-hidden-gems/',d:'九州大學演習林裡的秘境：蒲田池水邊落羽杉像走進吉卜力場景，IG 秘境照熱點；可與南藏院排同一個半天。',t:'<b>JR＋步行</b>：篠栗線到篠栗站後步行／計程車約 15 分，園區步道約 40 分一圈'},
 {n:'石穴稻荷神社（太宰府）',pref:'福岡',area:'太宰府',cats:['shrine'],type:'spot',mins:48,lat:33.516,lng:130.527,niche:1,ref:'https://portal.tabisaki.gift/features/fukuoka-hidden-gems/',d:'太宰府天滿宮旁邊幾乎沒人知道的稻荷神社：紅色鳥居隧道＋巨岩洞窟，氣氛神秘；去太宰府那天順路 15 分就到。',t:'<b>西鐵</b>：太宰府站步行約 12 分'},
 {n:'如意輪寺・青蛙寺',pref:'福岡',area:'小郡',cats:['shrine','history'],type:'spot',mins:50,lat:33.428,lng:130.574,niche:1,d:'境內有 5,000 隻以上青蛙石像的「かえる寺」，祈求平安歸來；夏天風鈴祭很美，二月則是安靜版。',t:'<b>西鐵</b>：天神搭西鐵約 35 分到三澤站，步行約 10 分'},
 {n:'友泉亭公園',pref:'福岡',area:'城南區',cats:['history','nature'],type:'spot',mins:28,lat:33.569,lng:130.375,niche:1,ref:'https://fukuoka-discovery.com/blog/fukuoka-hidden-gems/',d:'黑田藩主的回遊式日本庭園，在茶室喝抹茶看池景，在地人私藏的慢活景點，離大濠公園不遠可連遊。',t:'<b>巴士</b>：博多站搭西鐵巴士約 25 分「友泉亭」下車'},
 {n:'雁之巢砂丘',pref:'福岡',area:'東區奈多',cats:['nature','view'],type:'spot',mins:42,lat:33.673,lng:130.447,niche:1,ref:'https://japantrip.tw/fukuoka/p/gannosu-sakyu/',d:'被稱為「福岡大峽谷」的海蝕沙崖秘境，婚紗熱門拍點；沒有任何設施，要穿好走的鞋、查潮汐、天黑前離開。',t:'<b>JR</b>：香椎線到雁ノ巣站步行約 8 分到海岸入口，再沿沙灘走約 25 分'},
 {n:'浮羽稻荷神社',pref:'福岡',area:'うきは',cats:['shrine','view'],type:'spot',mins:95,lat:33.347,lng:130.801,niche:1,d:'91 座紅色鳥居沿山坡排到山頂，俯瞰筑後平原；うきは還有水果與老街，是筑後小旅行代表。',t:'<b>JR</b>：博多站搭久大本線約 70 分到うきは站，轉計程車約 8 分'},
 {n:'戀木神社（筑後）',pref:'福岡',area:'筑後市',cats:['shrine'],type:'spot',mins:75,lat:33.201,lng:130.476,niche:1,d:'全日本少見專拜「戀愛之神」的神社，境內滿滿愛心造型，情侶與求良緣的人的私房點。',t:'<b>JR</b>：鹿兒島本線到羽犬塚站，步行約 15 分'},
 {n:'秋月城下町',pref:'福岡',area:'朝倉秋月',cats:['history','nature'],type:'spot',mins:85,lat:33.464,lng:130.696,niche:1,d:'「筑前小京都」：黑門、杉之馬場老街與城跡，遊客比太宰府少很多，適合喜歡老街散步的人。',t:'<b>巴士</b>：西鐵甘木站轉甘木觀光巴士約 20 分；自駕最方便'},
 {n:'八女・星野村茶園',pref:'福岡',area:'八女星野',cats:['nature','food'],type:'spot',mins:110,lat:33.254,lng:130.762,niche:1,d:'八女茶與玉露的故鄉：茶畑梯田、茶之文化館可體驗抹茶；是抹茶控的「產地聖地巡禮」，建議自駕或參加茶鄉行程。',t:'<b>開車／巴士</b>：博多出發自駕約 1.5 小時；大眾運輸班次少，請先查堀川巴士'},
 {n:'清流公園南端エリア・Canal Base（2027/1/9 開幕）',pref:'福岡',area:'中洲・那珂川沿岸',cats:['nature','view'],type:'spot',mins:10,lat:33.5905,lng:130.4065,d:'2027 年 1 月 9 日才全面開幕的新水岸公園，就在 Canal City 博多旁邊、中洲那珂川沿岸，行程期間已經開了。中央廣場叫 Canal Base，有籃球場（10:00–18:00 可自由使用），入夜後有光與音的演出「LUMINA」。兩側 North Wing／South Wing 有 1/9 同步開幕的店：Mr.Gentleman 居酒屋餐廳（九州初出店）、ballaholic FUKUOKA 運動服飾雜貨咖啡（九州初出店）、BRISKSTAND HAKATA 漢堡（福岡初出店）。注意：BANKS SEIRYU PARK 與 ROYAL 都是 2027 年初夏／夏天才開，這次碰不到，不要排進必去清單。各店營業時間出發前再確認官方公告。',t:'<b>步行</b>：飯店約 5 分；Canal City 博多旁，地鐵櫛田神社前站步行約 5 分'},
 {n:'西日本シティビル（新博多散步點）',pref:'福岡',area:'博多站前',cats:['shopping','food'],type:'shop',mins:5,lat:33.5902,lng:130.4195,d:'2026 年 7 月 21 日開業的博多站前新大樓，1 樓商業區聚集飲食店，是認識「新博多」最快的散步點：Shake Shack 博多店（九州初出店，見美食頁）、藍瓶咖啡博多店（九州 2 號店，見美食頁咖啡廳）、I’m donut ? ＆ dacō 生甜甜圈與麵包咖啡（8:00–19:30 前後）都在這棟。搭車前後花 20–30 分鐘把一樓繞一圈，就能把博多最新的一面看完；其餘店家與營業時間出發前再確認官方公告。',t:'<b>步行</b>：JR 博多站博多口約 3 分；飯店步行約 12 分'},
 {n:'博多寺町・博多千年門',pref:'福岡',area:'博多舊市街・御供所',cats:['history','shrine'],type:'spot',mins:12,lat:33.5942,lng:130.4155,d:'博多舊市街的入口散步線：先穿過以千年樟木打造的「博多千年門」（2014 年完成，寺社町的迎賓門），沿石疊的承天寺通往裡走，承天寺（烏龍麵、饅頭發源傳說與山笠起源）、日本最初禪寺聖福寺、東長寺一帶寺院連成安靜的舊市街。清晨人最少，最適合當早上散步；全程免費，寺院境內參拜時間出發前再確認官方公告。',t:'<b>地鐵／步行</b>：祇園站步行約 5 分；博多站步行約 10 分；飯店步行約 12 分'},
 {n:'福岡市動植物園',pref:'福岡',area:'中央區南公園',cats:['nature'],type:'spot',mins:22,lat:33.5735,lng:130.3785,d:'市中心南公園丘陵上的市立動植物園，動物園約 100 種動物、與植物園共用門票，大人只要 ¥600，是排了一堆購物與美食後，下午想放鬆、看動物的好去處。開園 9:00–17:00（入園至 16:30），週一休園（週一為祝日時才順延至翌平日）：這趟 2/22（一）休園去不了，2/23（二・祝日）開園，2/24（三）也開園——2/22 是普通週一、不會順延，所以週三不休園。',t:'<b>巴士</b>：博多站搭西鐵巴士 58 號約 20 分「動物園前」下車即達；或地鐵藥院大通站步行約 15 分'},
 {n:'皿倉山夜景（這次行程期間運休、去不了）',pref:'福岡',area:'北九州・八幡東',cats:['view','nature'],type:'spot',mins:70,lat:33.871,lng:130.807,kw:'皿倉山 夜景 北九州夜景 纜車 さらくらやま ケーブルカー 新日本三大夜景',warn:'這次行程期間運休、去不了：官方公告 2027/2/15–2/26 共 12 天點檢整備，纜車、斜坡車、山頂展望台與免費接駁巴士全部停駛，正好覆蓋 2/20–2/25。',d:'標高 622m 的新日本三大夜景之一，號稱 1000 萬美元夜景，纜車全長 1,100m 是西日本最長級。地址：北九州市八幡東區大字尾倉 1481-1，營業 11–3 月 10:00–20:00（上山最終 19:20），纜車＋斜坡車往返通票大人 ¥1,230、小人 ¥620。',t:'<b>JR＋接駁巴士</b>：博多站搭 JR 到八幡站約 50 分，轉免費接駁巴士約 10 分到纜車山麓站（運休期間接駁巴士也停駛）'},
 {n:'唐戶市場・活きいき馬関街',pref:'山口',area:'下關・唐戶',cats:['food'],type:'food',mins:85,lat:33.955,lng:130.944,kw:'唐戶市場 唐戸市場 海鮮屋台 活きいき馬関街 河豚 壽司 下關',d:'週末海鮮屋台街，河豚握壽司與海鮮丼現買到海邊吃。地址：山口縣下關市唐戶町 5-50，馬関街週五・六 8:00–15:00、週日・祝日 7:00–15:00，入場免費、餐飲另計。',t:'<b>JR＋船</b>：博多站搭 JR 約 70 分到門司港站，步行到渡輪口搭關門汽船約 5 分（成人單程 ¥400）到唐戶'},
 {n:'小倉城庭園',pref:'福岡',area:'北九州・小倉',cats:['history','nature'],type:'spot',mins:60,lat:33.885,lng:130.873,kw:'小倉城庭園 小倉城 茶道體驗 大名庭園',d:'小笠原家下屋敷跡復元的大名庭園，可預約不要的茶道體驗。地址：北九州市小倉北區城內 1-2，營業 11–3 月 9:00–19:00，門票一般 ¥500（與小倉城共通券 ¥700）。',t:'<b>JR</b>：博多站搭新幹線約 17 分或特急約 50 分到小倉站，步行約 15 分'},
 {n:'THE OUTLETS KITAKYUSHU',pref:'福岡',area:'北九州・八幡東',cats:['shopping'],type:'shop',mins:65,lat:33.868,lng:130.810,kw:'THE OUTLETS KITAKYUSHU ジ アウトレット北九州 outlet 暢貨中心 北九州購物',d:'九州最大級 outlet，約 170 店，北九州一日順路購物點。地址：北九州市八幡東區東田 4-1-1，營業 10:00–20:00（餐廳至 21:00），入場免費。',t:'<b>JR</b>：博多站搭鹿兒島本線約 60 分到太空世界站，步行約 2 分'},
 {n:'阿蘇中岳火山口',pref:'熊本',area:'阿蘇',cats:['nature'],type:'spot',mins:170,lat:32.884,lng:131.078,kw:'阿蘇中岳 中岳火口 火山口 阿蘇火山 噴火警戒',warn:'火口見學受火山活動與天候規制，出發前務必查阿蘇火山火口規制情報；規制中就近不了火口。',d:'活火山火口的翠綠湯池與噴煙，規制解除時才能近距離見學。地址：熊本縣阿蘇市中岳，冬季通行 9:00–17:00（閘門 16:30 關），見學本身免費、公園道路汽車通行 ¥1,000。',t:'<b>一日遊／包車</b>：隨阿蘇線團或包車前往；自行前往 JR 阿蘇站轉產交巴士約 40 分到阿蘇山上'},
 {n:'大觀峰',pref:'熊本',area:'阿蘇',cats:['view','nature'],type:'spot',mins:170,lat:32.997,lng:131.064,kw:'大觀峰 大観峰 阿蘇五岳 涅槃像 雲海 展望台',d:'360 度俯瞰阿蘇五岳與阿蘇谷的展望台，秋冬清晨有機會遇雲海。地址：熊本縣阿蘇市山田 2090-8，茶店營業 8:30–17:00，入場免費。',t:'<b>包車／巴士</b>：隨阿蘇・黑川線團或包車；JR 阿蘇站前週末假日有巴士約 40 分'},
 {n:'水前寺成趣園',pref:'熊本',area:'熊本市',cats:['history','nature'],type:'spot',mins:70,lat:32.792,lng:130.733,kw:'水前寺成趣園 水前寺公園 出水神社 回遊式庭園',d:'江戶初期細川家築的回遊式庭園，築山模擬富士山、池水是湧泉。地址：熊本市中央區水前寺公園 8-1，營業 8:30–17:00（最終入園 16:30），門票大人 ¥500、小人 ¥200。',t:'<b>新幹線＋市電</b>：博多站搭新幹線約 40 分到熊本站，轉市電到水前寺公園站步行約 4 分'},
 {n:'櫻之馬場城彩苑',pref:'熊本',area:'熊本市・熊本城下',cats:['food','shopping','history'],type:'spot',mins:60,lat:32.805,lng:130.701,kw:'櫻之馬場城彩苑 桜の馬場城彩苑 熊本城 城下町 伴手禮',d:'熊本城腳下的城下町商店街，鄉土小吃與伴手禮一次買齊。地址：熊本市中央區二の丸 1-1，櫻之小路冬季 9:00–18:00，入場免費（わくわく座大人 ¥300）。',t:'<b>新幹線＋電車</b>：博多站搭新幹線約 40 分到熊本站，轉市電／巴士約 10 分到熊本城一帶'},
 {n:'黑川溫泉',pref:'熊本',area:'南小國・阿蘇',cats:['nature'],type:'spot',mins:180,lat:33.078,lng:131.142,kw:'黑川溫泉 黒川温泉 入湯手形 露天風呂 溫泉街',d:'入湯手形可任選 3 家旅館露天風呂巡湯，溫泉街本身也好逛。地址：熊本縣阿蘇郡南小國町滿願寺，日歸入浴多為 8:30–21:00（各旅館不同），入湯手形大人 ¥1,500。',t:'<b>高速巴士／包車</b>：博多站搭高速巴士約 3 小時（需預約）；多數人隨熊本・黑川一日遊或包車前往'},
 {n:'九州自然野生動物園 African Safari',pref:'大分',area:'宇佐・安心院',cats:['nature'],type:'spot',mins:160,lat:33.359,lng:131.409,kw:'九州自然野生動物園 アフリカンサファリ African Safari 叢林巴士 餵獅子',d:'搭叢林巴士近距離餵獅子與長頸鹿，九州最大級野生動物園。地址：大分縣宇佐市安心院町南畑 2-1755-1，營業 11–2 月 9:15–16:00，門票大人 ¥2,600、小人 ¥1,500（叢林巴士另 ¥1,500）。',t:'<b>JR＋巴士</b>：博多站搭特急約 2 小時到別府站，轉龜之井巴士約 50 分到 Safari'},
 {n:'宇佐神宮',pref:'大分',area:'宇佐',cats:['shrine','history'],type:'spot',mins:150,lat:33.526,lng:131.374,kw:'宇佐神宮 八幡宮總本宮 國寶本殿',d:'全國約 4 萬座八幡宮的總本宮，本殿是國寶，參拜順序先上宮再下宮。地址：大分縣宇佐市南宇佐 2859，開門 10–3 月 6:00–19:00，參拜免費。',t:'<b>JR＋巴士</b>：博多站搭特急約 1 小時 40 分到宇佐站，轉巴士／計程車約 15 分'},
 {n:'九重夢大橋',pref:'大分',area:'九重',cats:['nature','view'],type:'spot',mins:170,lat:33.173,lng:131.225,kw:'九重夢大橋 九重夢大吊橋 震動之瀑 天空散步道',d:'長 390m、高 173m 的人行吊橋，橋上看震動之瀑與九醉溪。地址：大分縣玖珠郡九重町大字田野 1208，營業 1–6 月 8:30–17:00（售票至 16:30），門票 2027 年起中學生以上 ¥1,000、小學生 ¥500。',t:'<b>包車／一日遊</b>：大眾運輸不便，隨由布院・九重線團或包車前往'},
 {n:'久住花公園（冬季休園）',pref:'大分',area:'竹田・久住',cats:['nature'],type:'spot',mins:180,lat:33.070,lng:131.221,kw:'久住花公園 くじゅう花公園 花海 久住高原',warn:'冬季休園：官方公告 12/1–2 月底休園，這次行程期間進不去，不要排。',d:'久住高原的大型花公園，春到秋花海壯觀，冬天休園。地址：大分縣竹田市久住町大字久住 4050，開園季營業 8:30–17:30，門票依花況大人 ¥500–1,300。',t:'<b>包車</b>：大眾運輸班次極少，開園季隨包車或自駕前往'},
 {n:'天安河原',pref:'宮崎',area:'高千穗',cats:['shrine','nature'],type:'spot',mins:210,lat:32.733,lng:131.348,kw:'天安河原 天岩戶神社 仰慕窟 石積み 神話',d:'天照大神躲進岩戶時眾神商議的洞窟河原，滿地祈願石堆。地址：宮崎縣西臼杵郡高千穗町岩戶，參拜 8:30–17:00，免費。',t:'<b>一日遊巴士</b>：隨高千穗線團前往，天岩戶神社西本宮沿河步行約 10 分'},
 {n:'高千穗天空小火車（あまてらす鐵道）',pref:'宮崎',area:'高千穗',cats:['nature','view'],type:'spot',mins:200,lat:32.715,lng:131.304,kw:'高千穗天空小火車 あまてらす鉄道 グランドスーパーカート 高千穗鐵橋',d:'敞篷小火車跑廢線到高 105m 的高千穗鐵橋，往返約 30 分。地址：宮崎縣西臼杵郡高千穗町三田井 1425-1，冬季 10:20–15:40 發車，車票高中生以上 ¥2,300、小中學生 ¥1,500（當日售票、無預約）。',t:'<b>一日遊巴士</b>：隨含鐵道版的高千穗團前往；高千穗巴士中心步行約 10 分'},
 {n:'芥屋大門遊覽船（冬季運休）',pref:'福岡',area:'糸島・芥屋',cats:['nature'],type:'spot',mins:85,lat:33.587,lng:130.111,kw:'芥屋大門 芥屋の大門 遊覧船 玄武洞 糸島',warn:'遊覽船只在 4–11 月運航，2 月冬季運休搭不了；芥屋大門公園步道與展望台全年可走。',d:'船進日本最大級玄武岩海蝕洞，航程約 25 分。地址：糸島市志摩芥屋 667，運航季 9:30–16:15，船票大人 ¥1,200、小人 ¥800。',t:'<b>JR＋巴士</b>：博多站搭筑肥線約 40 分到筑前前原，轉昭和巴士到芥屋步行約 10 分'},
 {n:'一蘭之森糸島店',pref:'福岡',area:'糸島',cats:['food'],type:'food',mins:70,lat:33.572,lng:130.198,kw:'一蘭之森 一蘭の森 糸島 一蘭工廠 拉麵博物館',d:'一蘭製麵工廠併設餐廳與免費見學，糸島線順路午餐點。地址：糸島市志摩松隈 256-10，營業 10:00–16:00（LO 15:45），見學免費、餐飲另計。',t:'<b>JR＋巴士</b>：博多站搭筑肥線到九大學研都市站，轉昭和巴士約 33 分到一蘭之森'},
 {n:'龍貓森林步道（糸島）',pref:'福岡',area:'糸島・芥屋',cats:['nature'],type:'spot',mins:85,lat:33.590,lng:130.113,kw:'龍貓森林 トトロの森 糸島 芥屋大門展望台 綠色隧道',d:'樹木圍成的綠色隧道步道，通往芥屋大門展望台看玄界灘。地址：糸島市志摩芥屋（芥屋大門公園內），全年開放、免費，步道約 15 分到展望台。',t:'<b>JR＋巴士</b>：博多站搭筑肥線約 40 分到筑前前原，轉昭和巴士到芥屋步行前往'},
 {n:'眼鏡橋（長崎）',pref:'長崎',area:'長崎市・中島川',cats:['history','view'],type:'spot',mins:140,lat:32.747,lng:129.877,kw:'眼鏡橋 めがね橋 長崎 中島川 石橋 愛心石',d:'1634 年建的雙拱石橋，倒影與橋身連成眼鏡，河岸有愛心石。地址：長崎市魚之町，見學自由、免費，夜間點燈至 22:00。',t:'<b>JR＋電車</b>：博多站搭特急接西九州新幹線約 2 小時到長崎站，轉路面電車到市役所站步行約 5 分'}
];
/* fix Nagasaki glover coords */
SPOTS.forEach(function(s){if(s.lat2){s.lat=s.lat2;s.lng=s.lng2;delete s.lat2;delete s.lng2;}});

var FOODS=[
 {n:'Akariya（2/24 全員聚餐）',cat:'local',area:'博多區',mins:10,d:'2/24 晚餐聚餐地點。從飯店步行或短程計程車可達。',t:'飯店出發步行約 15 分／計程車約 5 分',fixed:true},
 {n:'博多一双 博多駅東本店',cat:'ramen',area:'博多站東',mins:8,score:'3.72',b100:'拉麵 WEST 百名店 2025',d:'泡系豚骨的代表，湯頭濃郁帶細緻泡沫，博多站走路可達，自由日午餐首選。',must:'豚骨拉麵＋替玉、餃子',t:'博多站筑紫口步行約 8 分'},
 {n:'博多元気一杯!!',cat:'ramen',area:'博多區下吳服町',mins:12,score:'3.74',b100:'拉麵 WEST 百名店 2025',d:'超濃厚豚骨拉麵名店，門口掛藍色水桶表示營業中；座位少，建議避開尖峰。',t:'地鐵吳服町站步行約 5 分'},
 {n:'元祖赤のれん 節ちゃんラーメン 天神本店',cat:'ramen',area:'天神・大名',mins:18,score:'3.67',b100:'拉麵 WEST 百名店 2025',d:'1946 年創業的博多拉麵原點之一，平打細麵＋清爽豚骨，天神逛街順路吃。',t:'地鐵天神站步行約 6 分'},
 {n:'八ちゃんラーメン',cat:'ramen',area:'博多區白金',mins:15,score:'3.71',b100:'拉麵 WEST 百名店 2025',d:'深夜食堂系的濃厚豚骨，深受在地人喜愛，適合晚餐後想再吃一碗的人。',t:'地鐵渡邊通站步行約 7 分'},
 {n:'麺道はなもこし',cat:'ramen',area:'藥院',mins:18,score:'3.69',b100:'拉麵 WEST 百名店 2025',d:'小店精緻路線，雞白湯與自家製麵口碑極高，座位少、常排隊，請預留時間。',t:'地鐵藥院大通站步行約 3 分'},
 {n:'博多もつ鍋 やま中 本店',cat:'nabe',area:'大橋',mins:25,d:'もつ鍋味噌口味的代表名店（Tabelog 高評價），只用九州產牛腸，鍋裡的高麗菜與韭菜吸滿味噌湯汁、最後加麵收尾最滿足；本店在大橋，赤坂也有分店。',t:'西鐵大橋站步行約 10 分；或選赤坂店地鐵赤坂站旁'},
 {n:'博多もつ鍋 前田屋 博多店',cat:'nabe',area:'博多站前',mins:10,d:'博多站旁的人氣もつ鍋，味噌湯底＋和牛牛腸，午餐也能訂位，湯頭濃而不膩，配強棒麵收尾最過癮。Dcard 福岡美食文的常客。',must:'味噌もつ鍋、收尾雜炊或強棒麵、生馬肉刺身',ref:'https://www.dcard.tw/@a1988lice/post/260117017',t:'博多站步行約 5 分'},
 {n:'水炊き 博多華味鳥',cat:'nabe',area:'中洲／博多站',mins:12,d:'福岡另一名物「水炊き」雞肉鍋代表店，湯頭清甜，不吃內臟也能吃得開心；中洲本店與博多站周邊都有分店。',t:'地鐵中洲川端站步行約 5 分（中洲本店）'},
 {n:'博多祇園 鐵なべ餃子',cat:'local',area:'祇園',mins:10,d:'熱鐵鍋一口餃子是博多下酒名物，皮脆餡多汁，一口一個剛好配啤酒。',t:'地鐵祇園站步行約 3 分'},
 {n:'中洲屋台（小金ちゃん 等）',cat:'local',area:'中洲',mins:12,d:'屋台體驗本身就是行程：燒拉麵、明太玉子燒、關東煮。只收現金或少量電子支付，燒拉麵是屋台才吃得到的博多味。',t:'飯店步行約 10 分'},
 {n:'柳川 若松屋／本吉屋 鰻魚蒸籠飯',cat:'area',area:'柳川',mins:60,d:'柳川名物せいろ蒸し：蒸籠鰻魚飯醬香入飯。遊船下船後吃剛好，假日請先訂位或提早到。',t:'西鐵柳川站步行約 5–10 分'},
 {n:'糸島牡蠣小屋（岐志漁港）',cat:'area',area:'糸島',mins:75,d:'冬季限定炭烤牡蠣吃到飽氛圍，配帆立貝與海鮮丼；2 月正當季，是糸島日的午餐主角。',t:'筑前前原站轉巴士／計程車'},
 {n:'熊本 馬肉料理・熊本拉麵',cat:'area',area:'熊本市',mins:55,d:'去熊本城那天：城彩苑與下通商店街可吃馬刺し、太平燕、熊本黑蒜油拉麵，一次收集熊本味。',t:'熊本站轉路面電車約 10 分到市區'},
 {n:'長崎 強棒麵・皿うどん・土耳其飯',cat:'area',area:'長崎市',mins:130,d:'長崎新地中華街的ちゃんぽん與皿うどん、喫茶店的トルコライス，長崎一日遊的美食三件套。',t:'長崎站轉路面電車到新地中華街站'},
 {n:'にく屋 肉いち NIKUICHI（博多／藥院）',cat:'yakiniku',cats:['yakiniku'],area:'博多站南／藥院',mins:8,score:'3.6',d:'Dcard、Threads 被推爆的黑毛和牛燒肉：九州產黑毛和牛價格實惠，博多店是炭火香氣更足。16:00–24:00，晚餐尖峰必訂位。',must:'7 種和牛拼盤、特選黑毛和牛沙朗燒壽喜（沾蛋汁）、盛岡冷麵收尾',t:'博多站筑紫口步行約 5 分（博多店）；藥院店地鐵藥院站約 4 分',ref:'https://www.dcard.tw/@kurumi730/post/259613946'},
 {n:'炭火焼肉バル AGITO HIRAO',cat:'yakiniku',cats:['yakiniku'],area:'平尾',mins:20,d:'Dcard 福岡美食文裡被在地人推的燒肉バル：厚切牛舌與和牛海膽捲是特色，店裡多是日本客人。',must:'超厚牛舌、和牛干貝／海膽捲、特殊部位拼盤',t:'西鐵平尾站步行約 6 分',ref:'https://www.dcard.tw/@a1988lice/post/260117017'},
 {n:'博多 鮨 よくばり 魚ト肴 いとおかし',cat:'seafood',cats:['seafood','izakaya'],area:'春吉',mins:18,d:'在地人帶路的海鮮居酒屋：晨釣鮮魚海鮮丼與生魚片口碑極好，想吃玄界灘海味選這家。',must:'豪華海鮮丼、當日生魚片拼盤、胡麻鯖',t:'地鐵渡邊通站步行約 7 分',ref:'https://natasha-traveler.tw/fukuokao-food-guide/'},
 {n:'稚加榮 本店（料亭）',cat:'seafood',cats:['seafood'],area:'大名',mins:18,d:'福岡百年料亭，店中央巨大活魚水槽像水族館；預算夠、想吃正式海鮮懷石的人選這家，午餐較划算。',must:'活烏賊刺身（上桌還會動）、稚加榮自家明太子',t:'地鐵赤坂站步行約 6 分',ref:'https://www.funliday.com/posts/fukuoka_seafood/'},
 {n:'博多シーフード うお田',cat:'seafood',cats:['seafood','local'],area:'西中洲',mins:15,d:'排隊名店：整條明太子壓在玉子燒上的豪邁丼飯是 IG 熱門畫面，午餐常要抽號碼牌。',must:'明太子玉子燒鮭魚卵丼（はかた天麩羅與明太子系列）、海鮮丼',t:'地鐵天神南站步行約 5 分',ref:'https://bobbytravel.tw/fukuoka-foods/'},
 {n:'河太郎 博多店（活烏賊）',cat:'seafood',cats:['seafood'],area:'博多站前',mins:8,d:'博多站旁就能吃到活烏賊造里，烏賊後段做成天婦羅的「一隻兩吃」是經典吃法。',must:'活烏賊刺身＋烏賊天婦羅、河豚料理（冬季）',t:'博多站步行約 3 分'},
 {n:'元祖博多めんたい重',cat:'seafood',cats:['seafood','local'],area:'西中洲',mins:15,d:'明太子控的朝聖店：整條昆布漬明太子鋪在海苔飯上，11 點就開始排隊抽號；西中洲本店氣氛最好。',must:'めんたい重（明太子飯）＋めんたい煮こみつけ麺組合、明太子布丁甜點',t:'地鐵天神南站步行約 6 分'},
 {n:'大地のうどん 博多站地下',cat:'ramen',cats:['ramen','local'],area:'博多站地下',mins:6,d:'福岡其實是烏龍麵發源地之一！大地烏龍麵的招牌是比臉大的牛蒡天婦羅，湯頭清甜、在地人午餐愛店。',must:'肉ごぼう天うどん（牛肉牛蒡天烏龍麵）',t:'博多站地下街直結'},
 {n:'麺屋兼虎 博多DEITOS店',cat:'ramen',cats:['ramen'],area:'博多站 DEITOS',mins:6,d:'沾麵派的代表：濃厚豚骨魚介沾汁＋粗麵，車站內就能吃，趕車前快速解決一餐。',must:'濃厚沾麵＋味玉、辣辛沾麵',t:'博多站 DEITOS 2F 博多麵街道'},
 {n:'天麩羅處 ひらお',cat:'local',cats:['local'],area:'天神大名／多分店',mins:18,d:'福岡人的天婦羅定食日常：現炸逐件上桌、價格親民，配自家醃魷魚吃到飽；Dcard 心得文常客。',must:'お好み定食＋加點穴子、半熟蛋天婦羅；魷魚鹽辛免費續',t:'地鐵天神站步行約 8 分（大名店）',ref:'https://www.dcard.tw/f/japan_travel/p/259086624'},
 {n:'とりかわ大臣／かわ屋（雞皮串）',cat:'izakaya',cats:['izakaya','local'],area:'祇園／警固',mins:12,d:'博多名物「とりかわ」：雞皮反覆烤 5–7 天、外脆內 Q，是下酒串燒的靈魂；Dcard 文裡有人一次吃四支。',must:'雞皮串（鹽味）一次點 5 支起跳、味噌燉內臟',t:'地鐵祇園站步行約 5 分（かわ屋祇園店）',ref:'https://www.dcard.tw/f/food/p/259650447'},
 {n:'博多ほたる 西中洲本店',cat:'izakaya',cats:['izakaya'],area:'西中洲',mins:15,score:'3.54',d:'Tabelog 居酒屋人氣榜常客：氣氛好的創作居酒屋，小份もつ鍋讓不想吃大鍋的人也能嘗鮮。',must:'胡麻鯖、小鍋もつ鍋、馬刺し',t:'地鐵天神南站步行約 6 分'},
 {n:'博多炉端 魚男 フィッシュマン',cat:'izakaya',cats:['izakaya','seafood'],area:'藥院',mins:18,score:'3.49',d:'爐端燒海鮮居酒屋，原始燒與當日鮮魚是主打，年輕族群與女子會人氣高，建議訂位。',must:'原始燒鮮魚、痛風海鮮拼盤（海膽鮭魚卵）',t:'地鐵藥院大通站步行約 5 分'},
 {n:'博多居酒屋 どげん海',cat:'izakaya',cats:['izakaya','seafood'],area:'祇園',mins:10,score:'3.49',d:'玄界灘活魚＋糸島直送食材，離飯店近、Tabelog 預約人氣榜前段班，活魚刺身的鮮度與糸島蔬菜的搭配最受好評。',must:'活魚刺身拼盤、糸島蔬菜天婦羅',t:'地鐵櫛田神社前站步行約 6 分'},
 {n:'やさい巻き串 ねじけもん',cat:'izakaya',cats:['izakaya'],area:'大名／春吉',mins:18,score:'3.39',d:'蔬菜捲串專門店：生菜、番茄、蔥等蔬菜用豚肉捲起來烤，清爽不膩，蔬菜的甜味被炭火烤得更明顯。',must:'生菜捲、半熟蛋捲、明太子起司捲',t:'地鐵天神南站步行約 8 分'},
 {n:'Heart Strings ハート・ストリングス',cat:'bar',cats:['bar'],area:'中洲',mins:14,score:'3.85',b100:'BAR 百名店 2022',d:'中洲老牌本格 BAR，Tabelog 中洲酒吧排行第一；深色木質＋爵士樂，想體驗日式調酒文化選這家。',must:'Mojito（被食記稱為感動級）、菲力牛排三明治',t:'地鐵中洲川端站步行約 6 分',ref:'https://goodxssss.com/zh-hk/fukuoka-nightlife-15-best-bars-hk/'},
 {n:'ニッカバー 七島',cat:'bar',cats:['bar'],area:'中洲',mins:14,score:'3.76',b100:'BAR 百名店 2022',d:'Nikka 威士忌主題的老舖酒吧，價格比 Heart Strings 親切，適合威士忌愛好者安靜喝一杯。',must:'Nikka 系列威士忌純飲、季節水果調酒',t:'地鐵中洲川端站步行約 6 分'},
 {n:'Bar Oscar',cat:'bar',cats:['bar'],area:'大名',mins:20,d:'50 Best Discovery 推介、30 年資歷調酒師坐鎮，福岡最具代表性的經典酒吧之一（週日公休要注意）。',must:'經典 Gin Tonic、Blue Moon、當季水果調酒',t:'地鐵赤坂站步行約 7 分',ref:'https://www.esquirehk.com/lifestyle/fukuoka-best-bar-to-go'},
 {n:'CITADEL',cat:'bar',cats:['bar'],area:'大名',mins:20,d:'前衛實驗派：100 多種自家浸泡酒（麻婆豆腐 Vodka、義大利麵 Gin 都真的有），Espresso Martini 是招牌。',must:'Espresso Martini、自家浸泡酒純飲比較組',t:'地鐵赤坂站步行約 8 分',ref:'https://www.esquirehk.com/lifestyle/fukuoka-best-bar-to-go'},
 {n:'屋台BAR えびちゃん',cat:'bar',cats:['bar','local'],area:'天神（日本銀行前）',mins:16,d:'把酒吧搬進屋台的福岡限定體驗：調酒師老闆在屋台吧檯調酒，招牌關東煮用牛尾高湯，是觀光局也推薦的話題屋台。',must:'招牌關東煮（白菜必點）、屋台限定調酒',t:'地鐵天神站 12 號出口步行約 3 分',ref:'https://gofukuoka.jp/zh-tw/articles/detail/d150ee30-3a6a-493f-8a73-b655a1e6a8b1'},
 {n:'鈴懸 本店（茶舖）',cat:'dessert_matcha',cats:['dessert_matcha','dessert_pudding_cake'],area:'上川端・中洲川端',mins:12,d:'博多百年和菓子老舖，本店附設茶舖；逛櫛田神社、川端商店街時順路的質感休息點。',must:'抹茶巴菲、鈴懸餅、草莓大福（季節）',t:'地鐵中洲川端站步行約 3 分',ref:'https://www.naruhodo-fukuoka.com/matcha-sweets'},
 {n:'茶舗ふりゅう',cat:'dessert_matcha',cats:['dessert_matcha'],area:'博多區',mins:12,d:'日本茶專門店的品茶空間：用八女星野抹茶做的甜點與拿鐵，抹茶控的深度行程。',must:'抹茶巧克力蛋糕（ガトーショコラ）、濃厚抹茶拿鐵、星野抹茶薄茶',t:'地鐵櫛田神社前站步行約 8 分',ref:'https://chakatsu.com/shop/fukuoka_matcha/'},
 {n:'nana’s green tea 福岡PARCO店',cat:'dessert_matcha',cats:['dessert_matcha','dessert_ice'],area:'天神 PARCO B1',mins:15,d:'逛天神累了最方便的抹茶補給站：連鎖品質穩定，巴菲份量足，PARCO 樓上就是ANIME樓層可連逛。',must:'抹茶生巧克力巴菲、抹茶白玉拿鐵',t:'地鐵天神站直結 PARCO 新館 B1',ref:'https://fukuokainsider.com/article/fukuoka_matcha/'},
 {n:'抹茶カフェ HACHI 姪浜',cat:'dessert_matcha',cats:['dessert_matcha','dessert_pudding_cake'],area:'姪浜',mins:35,d:'抹茶專門咖啡館：用木枡裝的抹茶提拉米蘇是招牌畫面；排能古島或西區行程時順路。',must:'枡裝抹茶提拉米蘇、抹茶巴菲、抹茶阿芙佳朵',t:'JR 姪浜站南口步行約 8 分',ref:'https://vokka.jp/17726/'},
 {n:'FUK COFFEE（祇園店）',cat:'dessert_pudding_cake',cats:['dessert_pudding_cake','dessert_ice','cafe','cafe_specialty'],area:'祇園',mins:8,d:'機場主題咖啡品牌，離飯店最近的祇園店是排隊名店；大濠公園 Parks 店人較少、品質一樣。祇園店：博多區祇園町 6-22，營業 8:00–20:00（出發前請再確認），也是飯店周邊最早開的咖啡選擇之一。',must:'冰淇淋布丁（プリン＋冰淇淋）是被推爆的招牌、拿鐵拉花',t:'地鐵櫛田神社前站步行約 1 分',ref:'https://lizzzstyle.tw/fuk-coffee/'},
 {n:'フランス菓子 16区',cat:'dessert_pudding_cake',cats:['dessert_pudding_cake'],area:'藥院',mins:20,score:'3.75',b100:'甜點 WEST 百名店 2026',d:'福岡法式甜點的代名詞、百名店常連，2 樓有內用區；創辦人是把達克瓦茲帶進日本的人。',must:'達克瓦茲（發源店必買）、栗子蒙布朗、季節水果塔',t:'地鐵藥院大通站步行約 5 分'},
 {n:'チョコレートショップ 本店',cat:'dessert_pudding_cake',cats:['dessert_pudding_cake'],area:'綱場町・博多站',mins:10,score:'3.71',b100:'甜點 WEST 百名店 2026',d:'1942 年創業的博多巧克力老舖，博多站 AMU 也有「博多の石畳」店可順手買。',must:'博多の石畳巧克力蛋糕、生巧克力、博多ロッシェ',t:'地鐵吳服町站步行約 5 分（本店）'},
 {n:'Prince of the Fruit',cat:'dessert_pudding_cake',cats:['dessert_pudding_cake','dessert_ice'],area:'藥院',mins:20,score:'3.93',d:'Tabelog 3.93 的水果巴菲專門店，用當季頂級水果堆滿整杯；二月正是甘王草莓巴菲的季節。',must:'甘王草莓巴菲、季節水果巴菲（依當日水果）',t:'地鐵藥院大通站步行約 4 分',ref:'https://utravel.com.hk/news/detail/20089995/%E7%A6%8F%E5%B2%A1%E7%94%9C%E5%93%81cafe%E6%8E%A8%E4%BB%8B-%E9%81%8A%E7%A6%8F%E5%B2%A1%E5%BF%85%E9%A3%9F-%E5%8D%81%E5%A4%A7%E7%A5%9E%E7%B4%9A%E7%94%9C%E5%93%81%E7%A7%81%E8%97%8F%E6%8E%A8%E4%BB%8B-%E5%85%A8%E6%97%A5%E6%9C%AC%E6%9C%80%E5%BC%B7%E5%B8%83%E4%B8%81%E9%99%84%E5%9C%B0%E5%9D%80%E5%90%8D%E5%96%AE'},
 {n:'ジャック Jacques 大濠店',cat:'dessert_pudding_cake',cats:['dessert_pudding_cake'],area:'大濠',mins:22,score:'3.69',b100:'甜點 WEST 百名店 2026',d:'法國主廚的蛋糕名店，大濠公園散步後的外帶甜點；蒙布朗與巧克力類口碑最好。',must:'蒙布朗、巧克力慕斯蛋糕',t:'地鐵大濠公園站步行約 6 分'},
 {n:'白金茶房',cat:'dessert_bread_pancake',cats:['dessert_bread_pancake','dessert_pudding_cake'],area:'白金',mins:20,d:'老宅咖啡館的經典厚鬆餅：不走舒芙蕾路線，是紮實的奶油香鬆餅，在地人早午餐愛店。',must:'經典鬆餅（クラシックパンケーキ）、自家製布丁',t:'地鐵藥院站步行約 8 分'},
 {n:'幸せのパンケーキ 福岡天神店',cat:'dessert_bread_pancake',cats:['dessert_bread_pancake'],area:'天神',mins:16,d:'「幸福鬆餅」舒芙蕾鬆餅代表店，現點現煎要等 20–30 分，建議先抽號再去逛地下街。',must:'幸福鬆餅（原味＋蜂蜜奶油）、季節水果鬆餅',t:'地鐵天神站步行約 5 分'},
 {n:'NOOICE',cat:'dessert_bread_pancake',cats:['dessert_bread_pancake','dessert_matcha'],area:'今泉・天神',mins:17,d:'份量十足的布蕾鬆餅人氣店，在地社群熱門；抹茶控有專屬口味。',must:'三重抹茶布蕾鬆餅 ¥1,480、原味布蕾鬆餅',t:'地鐵天神南站步行約 6 分',ref:'https://fukuokainsider.com/article/fukuoka_matcha/'},
 {n:'Pain Stock（箱崎本店／天神店）',cat:'dessert_bread_pancake',cats:['dessert_bread_pancake'],area:'箱崎／天神中央公園',mins:25,score:'3.71',b100:'麵包 WEST 百名店 2026',d:'福岡麵包天花板：外酥內 Q 的明太子法國是必買，天神店在中央公園裡、動線更順。賞味期限當天，買半條先試也行。',must:'明太子法國麵包、其他歐式麵包隨出爐時間選',t:'天神店：地鐵天神站步行約 8 分；本店：箱崎九大前站步行約 10 分',ref:'https://mamahuhu.blog/overseas/fukuoka-bakery/'},
 {n:'THE FULL FULL HAKATA',cat:'dessert_bread_pancake',cats:['dessert_bread_pancake'],area:'櫛田神社前',mins:7,score:'3.59',b100:'麵包 WEST 百名店 2026',d:'離飯店最近的排隊麵包店，每天現烤 50 次以上；早上 9 點開門就有人龍，先買再回飯店吃早餐。',must:'現烤明太子法國麵包（整條約 ¥500）、栗子夏威夷豆麵包',t:'地鐵櫛田神社前站步行約 3 分',ref:'https://mamahuhu.blog/overseas/fukuoka-bakery/'},
 {n:'DACOMECCA 博多店',cat:'dessert_bread_pancake',cats:['dessert_bread_pancake'],area:'博多站前',mins:7,d:'amam dacotan 的姊妹品牌，炭烤蔬菜與粗腸熱狗麵包是招牌；早上 7 點開門，趕車早餐首選。',must:'粗腸熱狗堡、炭烤時蔬佛卡夏、栗子麵包',t:'博多站博多口步行約 5 分',ref:'https://kurumefan.com/abelog-award-bread2026'},
 {n:'I’m donut? 福岡店',cat:'dessert_bread_pancake',cats:['dessert_bread_pancake'],area:'天神南',mins:16,b100:'咖啡 WEST 百名店 2025（以咖啡類別入選）',d:'生甜甜圈熱潮的原點品牌，口感像法式吐司般濕潤柔軟；平日下午人較少，週末要排隊。',must:'原味生甜甜圈、開心果、明太子口味（福岡限定感）',t:'地鐵天神南站步行約 3 分',ref:'https://award.tabelog.com/hyakumeiten/cafe_west/2025/'},
 {n:'天神茶屋 たばねのし',cat:'dessert_ice',cats:['dessert_ice','dessert_matcha'],area:'大名',mins:18,d:'淺草紅來福岡的和風可麗餅：現做炙燒布蕾的過程超療癒，幾乎沒座位、適合邊逛邊吃。追蹤 IG 結帳折 ¥50（網友情報，現場確認）。',must:'掛川抹茶布蕾可麗餅 ¥990、天神店限定掛川抹茶提拉米蘇可麗餅、抹茶拿鐵',t:'西鐵天神站步行約 8 分',ref:'https://japantrip.tw/fukuoka/p/tenjin-chaya-tabanenoshi/'},
 {n:'クレープとエスプレッソと（今泉）',cat:'dessert_ice',cats:['dessert_ice'],area:'今泉',mins:17,d:'在地人愛的復古風可麗餅＋濃縮咖啡小店，離唐吉訶德天神店走路 3 分，逛街中繼站。',must:'季節水果可麗餅＋Espresso 組合',t:'地鐵天神南站步行約 4 分',ref:'https://www.trvlogue.com/zh-Hant/fukuoka-tenjin-crepe-cafe'},
 {n:'伊都きんぐ 天神店（甘王草莓）',cat:'dessert_ice',cats:['dessert_ice','dessert_pudding_cake'],area:'天神地下街',mins:15,d:'甘王草莓加工專門店，二月正當季；草莓控請把這家排進天神逛街動線。',must:'どらきんぐ生（生銅鑼燒，季節限定）、甘王草莓冰、草莓銅鑼燒',t:'地鐵天神站直結天神地下街'},
 {n:'氷菓子屋 KOMARU',cat:'dessert_ice',cats:['dessert_ice'],area:'黑崎／福岡分店',mins:45,score:'3.59',b100:'冰淇淋・義式冰淇淋 百名店',d:'北九州起家的冰淇淋專門店，濃郁系霜淇淋口碑好；看到分店不用猶豫先吃一支。',must:'極濃霜淇淋、季節限定口味',t:'依分店位置，出發前用 Google 路線確認'},
 {n:'おいしい氷屋 天神南店',cat:'dessert_ice',cats:['dessert_ice'],area:'天神南',mins:16,d:'製冰公司直營的綿密刨冰，二月有草莓季口味；吃完拉麵來一碗剛好解膩。',must:'甘王草莓刨冰、抹茶刨冰',t:'西鐵天神站步行約 2 分'}
];

var COUPONS=[
 {n:'唐吉訶德（驚安殿堂）',big:'免稅＋5%／7%',d:'含稅滿 ¥11,000 折 5%、滿 ¥33,000 折 7%，再疊加退稅。官方券頁開啟即用、免下載 App，但不可與 majica 優惠併用，且不收截圖。福岡有中洲店、天神店，深夜補貨最方便。',link:'https://watabi.org/articles/japan-discount-coupons-guide',lt:'開啟領券說明頁'},
 {n:'Bic Camera',big:'免稅＋最高 7%',d:'家電・相機・手錶・玩具折 7%，藥品・化妝品・食品・日用品折 5%，日本清酒折 3%（部分品牌除外）。現行券效期至 2027/4/30，博多站旁就有門市。',link:'https://watabi.org/articles/japan-discount-coupons-guide',lt:'開啟領券說明頁'},
 {n:'松本清（マツモトキヨシ）',big:'免稅＋3%／5%／7%',d:'滿 ¥10,000 折 3%、滿 ¥30,000 折 5%、滿 ¥50,000 折 7%，效期至 2027/3/31。用官網券頁讓店員掃 QR，截圖不收。',link:'https://watabi.org/articles/japan-discount-coupons-guide',lt:'開啟領券說明頁'},
 {n:'Yodobashi Camera',big:'無訪日客優惠券',d:'誠實提醒：Yodobashi 沒有官方觀光客折扣券，網路流傳的折扣碼多為舊資料。它的優勢是退稅＋點數還原與機型齊全（博多站筑紫口旁）。想當下折價買電器，請去 Bic Camera 用券。',link:'https://www.google.com/maps/search/?api=1&query=Yodobashi+Camera+%E5%8D%9A%E5%A4%9A',lt:'博多 Yodobashi 地圖'},
 {n:'SUNDRUG／鶴羽藥妝／大國藥妝',big:'免稅＋約 5–7%',d:'各藥妝連鎖都有自家的訪日客掃碼券，折扣約 5–7%（依金額分級）。天神・博多站周邊分店密集，先比價再決定在哪家湊門檻結帳。',link:'https://watabi.org/articles/japan-discount-coupons-guide',lt:'開啟領券說明頁'},
 {n:'百貨公司旅客優待卡',big:'免稅＋約 5%',d:'博多阪急、岩田屋三越、大丸福岡天神等百貨，服務台憑護照可領訪日旅客優待卡（常見 5%），與退稅併用；精品專櫃多半除外，結帳前先出示詢問。',link:'https://www.google.com/maps/search/?api=1&query=%E5%8D%9A%E5%A4%9A%E9%98%AA%E6%80%A5',lt:'博多阪急地圖'}
];

var CHAINS=[
 {n:'松屋 Matsuya',cat:'foodchain',area:'博多站・天神 多家分店',mins:8,d:'牛丼三巨頭之一，定食與早餐最強：味噌湯免費、早餐定食便宜又有菜。食券機有多國語言，半夜多家分店照常營業，是長程日回來後的保底晚餐。',must:'牛めし＋生野菜套餐、早餐的燒魚定食；期間限定的限定丼常在 X 上被討論',tip:'價格：約 ¥500–900／人；食券機先買票再入座'},
 {n:'すき家 Sukiya',cat:'foodchain',area:'博多站・天神 多家分店',mins:8,d:'分店密度最高、品項最花俏的牛丼連鎖：起司牛丼、蔥溫玉牛丼與季節限定丼輪替快，深夜與清晨都有店開著。',must:'起司牛丼、蔥玉牛丼；限定聯名丼出現時先點再說',tip:'價格：約 ¥500–1,000／人；可刷卡與行動支付'},
 {n:'吉野家 Yoshinoya',cat:'foodchain',area:'博多站・天神 多家分店',mins:8,d:'牛丼的元祖，出餐最快、味道最穩。',must:'牛丼並盛＋味噌湯、朝食的納豆定食',tip:'價格：約 ¥500–900／人'},
 {n:'サイゼリヤ Saizeriya',cat:'foodchain',area:'博多・天神 多家分店',mins:12,d:'義式家庭餐廳的價格破壞者：披薩、義大利麵、烤蝸牛多在 ¥300–500，紅酒便宜到像飲料。',must:'米蘭風肉醬焗飯、辣味雞翅、田園烤蝸牛＋佛卡夏',tip:'價格：約 ¥800–1,500／人就能吃很飽；先到先坐，尖峰要候位'},
 {n:'ガスト Gusto・ジョイフル Joyfull',cat:'foodchain',area:'博多・天神 多家分店',mins:15,d:'家庭餐廳雙雄：Gusto 是全國連鎖、Joyfull 發源於九州。都有飲料吧、兒童與長輩友善菜單、深夜時段。',must:'漢堡排＋飲料吧；Joyfull 的九州在地菜單',tip:'價格：約 ¥900–1,600／人；飲料吧另計'},
 {n:'7-Eleven セブンイレブン',cat:'konbini',area:'全市密集，飯店周邊步行可達',mins:3,d:'三家超商裡食品與 ATM 最強：飯糰、便當、炸物與甜點的週替限定最勤，Seven 銀行 ATM 對外國卡最友善，缺現金先找它。',must:'金色系列便當、現煮咖啡、週替限定甜點；明太子與草莓季飯糰是二月限定',tip:'用法：早餐與宵夜主力；影印、寄物、買票也能在機台辦'},
 {n:'LAWSON ローソン',cat:'konbini',area:'全市密集，博多站・天神多店',mins:3,d:'甜點王：Uchi Café 系列（生乳捲等）水準直逼蛋糕店，炸物からあげクン口味輪替快。看到 Natural LAWSON 或 Lawson Store 100 是不同型態，前者偏健康、後者偏百圓雜貨。',must:'Premium 生乳捲、からあげクン限定口味、現煮咖啡 MACHI café',tip:'用法：甜點補給站；新品多在週二換檔'},
 {n:'FamilyMart ファミリーマート',cat:'konbini',area:'全市密集，博多站・天神多店',mins:3,d:'炸雞 FamiChiki 是三家裡最有名的單品，咖啡與聯名雜貨（襪子、毛巾等自有品牌小物）意外好買，IP 聯名包裝的零食也常出在這家。',must:'FamiChiki、酥脆雞皮零食、聯名甜點與襪子雜貨',tip:'用法：炸物與聯名小物擔當；三家輪流逛才不會漏限定'},
 {n:'LOPIA ロピア 博多 Yodobashi 店',cat:'market',area:'博多站筑紫口・Yodobashi 博多 4F',mins:6,d:'肉舖起家的人氣便宜超市，九州第一家就在博多站旁：生鮮、水果、熟食與大份量肉品價格很有感，甘王草莓整盒買比百貨便宜。熟食披薩與便當是隱藏強項。',must:'甘王草莓、和牛肉片、自製熟食與大披薩；零食散裝先在這裡比價',tip:'營業 10:00–21:00；只收現金（信用卡與電子支付不可），先在 7-Eleven ATM 領好錢'},
 {n:'業務スーパー Gyomu Super',cat:'market',area:'博多半道橋店等（離市中心稍遠）',mins:25,d:'業務用大包裝的價格天花板：冷凍食品、調味料、進口零食以公斤計價。離博多站最近的分店要搭車一段，適合行程有空檔、想掃冷凍與大包裝零食回飯店的人。',must:'冷凍甜點、業務用咖哩與調味料、大包裝零食',tip:'以現金為主；保冷袋自備，買冷凍品先算回飯店的距離'},
 {n:'TRIAL トライアル・コスモス Cosmos',cat:'market',area:'福岡市內多店',mins:20,d:'九州在地的折扣超市與藥妝食品店：TRIAL 多家 24 小時營業、日用品與食品一起便宜；Cosmos 藥妝的食品與飲料常比超商便宜，但不做免稅，自用補給專用。',must:'TRIAL 的熟食與在地零食、Cosmos 的飲料與泡麵整箱價',tip:'定位：自用最便宜、送禮不適合；免稅品請回藥妝專門店買'},
 {n:'ドン・キホーテ Don Quijote 唐吉訶德',cat:'market',area:'中洲店・天神店',mins:12,d:'深夜掃貨王：藥妝、零食、電器、IP 雜貨什麼都有，營業到深夜，2/22 與 2/24 晚回來還能補貨。折扣門檻與券的用法見「購物優惠券」分頁。',must:'零食整盒、藥妝、限定包裝雜貨；先湊滿額門檻再結帳',tip:'店內擁擠、行李大件先寄放飯店；退稅櫃檯排隊要預留時間'},
 {n:'博多阪急＋AMU PLAZA 博多（JR 博多 City）',cat:'dept',area:'博多站直結',mins:5,d:'博多站本體就是購物中心：阪急 B1 食品館買體面伴手禮、AMU PLAZA 服飾雜貨、8F 一帶有角色周邊與書店，雨天從飯店搭地鐵到站就能逛一整天。',must:'阪急 B1 和菓子與季節甜點、AMU 的期間限定 Pop-up（先查雷達表）',tip:'退稅與旅客優待卡見「購物優惠券」分頁'},
 {n:'福岡三越・岩田屋＋ラシック福岡天神',cat:'dept',area:'天神・西鐵福岡（天神）站直結',mins:15,d:'天神的百貨核心：三越與岩田屋是老牌百貨，B1 食品館是買精緻名產與草莓甜點的好地方；三越 8F 的ラシック福岡天神現在是 animate 本店所在地，逛百貨順路上樓一次解決。',must:'食品館的季節限定甜點、8F animate（見 ANIME 類）',tip:'與天神地下街連通，雨天動線最順'},
 {n:'大丸福岡天神＋天神地下街＋ミーナ天神 Mina',cat:'dept',area:'天神',mins:15,d:'大丸是天神南側的百貨主力，連著 600 公尺的天神地下街與平價服飾雜貨的 Mina 天神；從高價到平價一條動線走完，地下街本身就是雨天備案。',must:'地下街的雜貨與藥妝、Mina 的平價服飾與角色雜貨樓層',tip:'地下街店鋪多開到晚上 8–9 點，先查關門時間'},
 {n:'Canal City 博多 キャナルシティ',cat:'dept',area:'博多・住吉（飯店正對面）',mins:3,d:'飯店出門就到：運河水舞秀、拉麵競技場、UNIQLO 與角色商店齊全，還有期間限定的 IP 快閃與舞台活動。第一天暖身與最後一天補逛都靠它。',must:'拉麵競技場晚餐、角色商店與快閃活動（先查官網 Events）',tip:'離飯店最近，買太多也能先拿回房間放'},
 {n:'福岡 PARCO（營業至 2027/2/28）',cat:'dept',area:'天神・地鐵天神站直結',mins:15,d:'天神的年輕商場，本館 7–8F 是角色商店集中地（見 ANIME 類）。已公告 2027/2/28 結束營業，這趟剛好是最後一週，可能有閉館特賣與限定紀念商品，值得專程去道別兼掃貨。',must:'8F 角色商店區、閉館前特賣與紀念商品',tip:'2/28 後就沒有了；人潮預期多，熱門店先查整理券公告',limited:'最後一週'},
 {n:'Yodobashi Camera ヨドバシ 博多',cat:'life',area:'博多站筑紫口旁',mins:6,d:'博多站旁的電器大樓：電器、遊戲、玩具之外，4F 有 LOPIA 超市與百圓商店，一棟就能完成「電器＋超市＋百圓」的補給任務。沒有訪日客折扣券，優勢是點數與齊全度（見優惠券分頁說明）。',must:'遊戲與模型樓層、4F LOPIA 順路掃貨',tip:'買高單價電器先跟 Bic Camera 比完價再決定'},
 {n:'Bic Camera ビックカメラ 博多站・天神',cat:'life',area:'博多站旁／天神',mins:6,d:'電器比價的另一極：有訪日客折扣券可疊免稅（家電類最高 7%），天神店還結合了 ANIME 周邊賣場。買吹風機、美容家電先來這裡問價。',must:'美容家電、相機配件；天神店的周邊賣場順路挖寶',tip:'券的折扣分類見「購物優惠券」分頁'},
 {n:'DAISO ダイソー（含 Threeppy・Standard Products）',cat:'life',area:'博多・天神 多店，大店品項最齊',mins:8,d:'百圓商店的王牌：旅行小物、收納、行李整理全靠它，還有 300 円系列的高質感副牌。行李爆掉時先來買壓縮袋與收納包，比買新行李箱便宜得多。',must:'旅行收納、行李秤、伴手禮分裝袋；九州限定小物偶爾出現',tip:'大店才有副牌專區，導航先選大店'},
 {n:'Seria・Can★Do・3COINS',cat:'life',area:'博多・天神 商場內多店',mins:10,d:'百圓與 300 円雜貨的另外三家：Seria 偏手作與廚房小物、CanDo 偏實用日用品、3COINS 是 ¥300 起的設計雜貨與 IP 聯名常客。逛商場時看到就進去，聯名小物常在這裡先賣完。',must:'3COINS 的 IP 聯名雜貨、Seria 的廚房與手作小物',tip:'聯名多為期間限定，看到先買，不等比價'},
 {n:'Loft・Hands・無印良品・UNIQLO／GU',cat:'life',area:'天神・博多站・Canal City',mins:10,d:'生活選品的穩定盤：Loft 與 Hands 買文具與旅行雜貨、無印買收納與零食、UNIQLO／GU 買臨時保暖衣物（二月糸島與高千穗比想像冷）。發熱衣缺貨時先衝 UNIQLO。',must:'Hands 的旅行用品區、Loft 的文具與角色雜貨',tip:'這些店常與百貨同棟，排在百貨行程裡順路逛'},
 {n:'animate ラシック福岡天神（本店）',cat:'anime',area:'天神・福岡三越 8F',mins:15,d:'2026 年 10 月從 PARCO 搬來的九州最大 animate：漫畫、CD、遊戲、周邊與卡牌一次齊全，同層有 animate Cafe 與有料展覽空間 Space Galleria，聯名檔期都在這裡。營業 10:00–20:00。',must:'先查 Cafe 當期聯名 IP 與 Galleria 展覽；熱門新品先看官方 X 的整理券公告',tip:'西鐵福岡（天神）站直結；這家才是本店，別再導航去 PARCO 找書',ref:'https://www.animate.co.jp/shop/lachic_fukuokatenjin/'},
 {n:'animate 福岡 ANNEX（PARCO 本館 8F）',cat:'anime',area:'天神・福岡 PARCO 本館 8F',mins:15,d:'PARCO 原址改成的周邊專賣店：只賣角色周邊、沒有書籍與影音，適合鎖定 IP 快速掃貨。隨 PARCO 營業到 2027/2/28，這趟是最後機會。',must:'周邊專區的限定品與特典；與本店分工：買書去三越、掃周邊來這裡',tip:'營業依 PARCO 10:00–20:30；2/28 後結束',limited:'至 2/28'},
 {n:'ちいかわらんど 吉伊卡哇樂園 福岡 PARCO 店',cat:'anime',area:'天神・福岡 PARCO 本館 8F（Kiddy Land 內）',mins:15,d:'Chiikawa 官方常設店就在 PARCO 8F 的角色商店區：玩偶、吊飾與福岡・九州造型限定商品最齊。新品期常有限購與整理券，出發前先查官方資訊站。隨 PARCO 到 2027/2/28，去向未定前先當最後一趟逛。',must:'九州造型吊飾與當期新品；先查限購公告再排隊',tip:'常設店與快閃 Pop-up 商品不同，兩邊資訊都要查',limited:'至 2/28',ref:'https://gogojp.tw/fukuoka-chiikawa/'},
 {n:'ポケモンセンター Pokemon Center 福岡',cat:'anime',area:'博多站・博多 Marui 2F',mins:6,d:'已從 AMU PLAZA 搬到博多 Marui 2F 重新開幕：入口是拉帝亞斯與拉帝歐斯，店內有穿拉麵店主服的皮卡丘與卡片對戰空間。離飯店近，排在博多站行程最順。',must:'福岡限定皮卡丘商品、卡牌區；季節活動先查官網',tip:'營業 10:00–21:00；新品開賣日常要整理券',ref:'https://shop.pokemon.co.jp/ja/shop/pokemoncenter-fukuoka'},
 {n:'ONE PIECE 麥わらストア＋JUMP SHOP 等 IP 專賣店',cat:'anime',area:'天神 PARCO 7F／博多站商場',mins:15,d:'PARCO 7F 的航海王官方店與同層角色商店群，加上博多站與天神散布的 JUMP SHOP、Sanrio、Mofusand 等專賣店，構成天神的 IP 逛街帶；各店常有購物特典與期間限定商品。',must:'各店的購物金額特典與九州限定款；先在一樓看樓層圖鎖定目標',tip:'PARCO 部分至 2/28；特典數量有限，先問店員門檻',limited:'部分至 2/28'},
 {n:'めいどりーみん Maidreamin 天神西通店',cat:'maid',area:'天神・大名 2-1-5 SG 大樓 5F',mins:16,d:'全國連鎖女僕咖啡廳的福岡店，50 席、每天 12:00–22:00：進門的歡迎詞、蛋包飯畫圖與萌え咒語都是第一次體驗的標準行程，有英文應對，外國客人友善。',must:'畫圖蛋包飯＋拍立得合照套餐；舞台表演可加購',tip:'成人入場約 ¥880／小時＋1 份餐飲；天神站步行約 5 分',ref:'https://maidreamin.com/shop/detail.html?id=21&title=maidreamin.com'},
 {n:'天神・大名一帶的其他概念咖啡廳',cat:'maid',area:'天神・大名步行圈',mins:16,d:'除了連鎖店，天神與大名還有女僕、男裝、主題系的小型概念咖啡廳散布在各大樓樓上，風格與價位差很多。挑店原則：先看 Google 評分與最新評論、官網有沒有明列價目、是否全席禁菸，再決定。',must:'先從 maidreamin 這種明碼標價的連鎖店入門，再嘗試小店',tip:'小店多只收現金或特定支付，入場前先在樓下看招牌價目'},
 {n:'福岡 PARCO 最終營業週',cat:'limited',area:'天神・福岡 PARCO',mins:15,d:'PARCO 公告 2027/2/28 結束營業，這趟 2/20–2/25 是最後一週：預期有閉館特賣、紀念商品與各店最後活動，animate ANNEX 與ちいかわらんど都在影響範圍內。人潮會多，熱門店請照雷達表先查整理券。',must:'閉館紀念商品與特賣；先鎖定 ANIME 類三家店一次逛完',tip:'把 PARCO 排在 2/21 或 2/23 的天神日，不要拖到 2/25',limited:'2/20–2/28'},
 {n:'animate Cafe＋Space Galleria 聯名檔期',cat:'limited',area:'天神・ラシック福岡天神 8F',mins:15,d:'animate 本店同層的聯名咖啡與展覽空間，IP 檔期輪替制：聯名餐點、隨機特典與有料原畫展是追 IP 的核心行程，但多採抽選或事前預約。這趟的檔期約在 2027 年 1 月公布，照雷達表去查。',must:'當期聯名 IP 的餐點特典與展覽門票；沒抽到就逛同層賣場',tip:'預約開放日先筆記，熱門 IP 當天額滿是常態',limited:'檔期制'},
 {n:'百貨草莓季＋二月季節名產',cat:'limited',area:'博多阪急・三越・大丸 B1 食品館／博多站',mins:8,d:'二月是甘王草莓與梅花季：百貨食品館會有草莓甜點祭與期間限定和菓子，博多站名產街也同步換上季節口味（如 PRESS BUTTER SAND 甘王、伊都きんぐ生銅鑼燒，詳見伴手禮分頁）。',must:'食品館的草莓限定甜點先買先吃，效期短的不帶回台灣',tip:'情人節檔期後段常有巧克力特賣，順路撿便宜',limited:'二月限定'},
 {n:'超商週替限定＋IP 聯名零食',cat:'limited',area:'7-Eleven・LAWSON・FamilyMart 各店',mins:3,d:'最容易漏掉的期間限定其實在超商：每週新品、IP 聯名包裝零食與一番賞常在超商首發，熱門款兩三天就消失。每天回飯店前逛一家，輪流逛三家，成本最低的尋寶行程。',must:'聯名包裝先拍照比價再買；一番賞先看剩餘獎項再抽',tip:'新品多在週二換檔，這趟會遇到 2/23 前後的新檔',limited:'每週換檔'}
];

var OMIYAGE=[
 {n:'博多通りもん（博多通饅頭）',cat:'sweet,fukuoka',price:'小包裝約 ¥400 起／6 個 ¥1,000／12 個 ¥2,000（參考價，以現場為準）',life:'常溫約 3–4 週',where:'博多站 MING・DEITOS、天神百貨、機場（國內線＆國際線免稅店都有，機場最便宜）',d:'明月堂的博多通饅頭，奶油白豆沙餡、濕潤高雅不甜膩，連續多年獲得 Monde Selection 最高金獎，是日本人心中「福岡＝通饅頭」的國民伴手禮，個別包裝好分送。',must:'買 12 個入最划算；機場免稅店是免稅價',gift:'送長輩、同事、老師最安全，接受度最高',bring:'常溫烘焙點心，可帶回台灣；期限以包裝標示為準'},
 {n:'名菓ひよ子（小雞饅頭）',cat:'sweet',price:'5 個 ¥994／10 個 ¥1,620',life:'常溫約 21 天',where:'博多站吉野堂、機場',d:'吉野堂的造型小雞饅頭，黃豆餡香氣足；博多站有 1 號、2 號店不用怕買不到。',must:'經典原味；季節限定口味看到可加買'},
 {n:'鶴乃子（石村萬盛堂）',cat:'sweet,fukuoka',price:'4 個 ¥799（參考價，以現場為準）',life:'常溫約 28 天',where:'博多站、天神百貨、石村萬盛堂本店（博多）',d:'石村萬盛堂的百年名菓，福岡在地人從小吃到大：棉花糖外皮包黃豆沙餡，外型像水煮蛋，口感像雲朵；同店的「祝うてサンド」焦糖夾心餅（6 個 ¥1,620）是新世代人氣款。',must:'鶴乃子＋祝うてサンド各一盒',gift:'送長輩、喜歡和菓子的人；在地人認證的懷舊款',bring:'常溫點心，可帶回台灣；期限以包裝標示為準'},
 {n:'筑紫もち（筑紫餅・如水庵）',cat:'sweet',price:'6 個 ¥1,296',life:'常溫約 20 天',where:'博多站 DEITOS みやげもん市場',d:'麻糬裹黃豆粉、附黑蜜自己淋，吃法有儀式感；JR 博多 City 官方土產清單的常客。',must:'原味黑蜜款'},
 {n:'三日月屋 可頌',cat:'sweet',price:'依口味單顆販售',life:'常溫當日–數日',where:'博多站、福岡機場國內線（有專門店）',d:'福岡人氣牛角可頌專門店，機場國內線買最順路；天然酵母香氣，適合買回飯店當早餐或宵夜。',must:'原味、明太子口味',ref:'https://www.bubu-jp.com/archives/55201'},
 {n:'めんべい 明太子仙貝（山口油屋福太郎）',cat:'mentaiko,fukuoka',price:'2 片×8 袋 ¥860／大盒裝約 ¥1,500 起（參考價，以現場為準）',life:'常溫約 180 天',where:'博多站、機場、唐吉與藥妝也常見（散裝在超市／唐吉較便宜，禮盒在博多站最齊全）',d:'福太郎的明太子仙貝是明太子伴手禮的經典：脆度滿點、越嚼越香。口味有原味、美乃滋、蔥香、九州醬油與福岡限定口味。效期長達半年，是最適合大量分送辦公室的一款。',must:'原味（微辣）與明太奶油口味（不辣）各半',gift:'辦公室分送、同事朋友都適合',bring:'常溫仙貝，可帶回台灣，是怕明太子檢疫麻煩時的首選常溫版'},
 {n:'博多明太えびせんべい（風美庵）',cat:'mentaiko',price:'14 枚 ¥820／27 枚 ¥1,339',life:'常溫',where:'博多站 DEITOS',d:'明太子＋蝦的雙重海味仙貝，下酒一流；同品牌甘王草莓巧克力塔造型可愛可混買。',must:'明太蝦仙貝大盒裝分送最體面'},
 {n:'やまや 明太子罐頭（辛子明太子油漬）',cat:'mentaiko',price:'80g ¥756',life:'常溫約 3 年',where:'博多站 やまや、機場',d:'把明太子做成常溫罐頭：不用冷藏、效期 3 年、重量輕，是「想帶明太子回台灣」最聰明的解法，拌飯拌麵都行。',must:'原味罐頭多買幾罐，自用送禮都方便'},
 {n:'ふくや 味の明太子（新鮮明太子）',cat:'mentaiko,fukuoka',price:'100g ¥1,350（參考價，以現場為準）',life:'冷藏約 15 天',where:'博多站、ふくや各店',d:'明太子創始店ふくや的本格派辛子明太子（生明太子），好吃但要冷藏／冷凍又短效期——只建議買小份、在日本期間吃掉，或離境當天買並全程保冷。',must:'在日本吃：配白飯；在台灣吃請改買罐頭版',gift:'送懂吃的親友小份嚐鮮；怕麻煩的人改送仙貝、香鬆或軟管裝',bring:'生明太子需冷藏／冷凍，帶回台灣要留意檢疫與保存規定，出發前對一次防檢署公告；怕麻煩就買常溫版'},
 {n:'努努雞（努努鶏）',cat:'snack',price:'依盒裝大小',life:'冷凍／冷藏，買後盡快吃',where:'博多站 DEITOS いっぴん通り專櫃',d:'「冰冰吃」的冷炸雞翅是福岡名物宵夜：退冰 5–10 分直接吃，甜辣醬汁＋酥脆外皮配啤酒無敵。定位是買回飯店吃的在地款，不是長效期禮盒。',must:'中盒先試，好吃再回購大盒',ref:'https://www.bubu-jp.com/archives/55201'},
 {n:'酥脆雞皮零食（おつまみ鶏皮）',cat:'snack',price:'平價小包裝',life:'常溫',where:'超市、超商、藥妝、唐吉訶德',d:'博多雞皮串變成常溫零食版，口味多、便宜涮嘴；在超市／唐吉買比禮盒店便宜，適合自用掃貨。',must:'原味鹽味＋明太子口味'},
 {n:'PRESS BUTTER SAND 甘王草莓',cat:'strawberry',price:'依盒裝（九州限定）',life:'常溫約 2–3 週',where:'博多站、福岡機場（國內線＆免稅店熱門款）',d:'東京排隊名店的九州限定口味：奶油夾心餅＋甘王草莓，機場免稅店的熱門補買品，晚班機常缺貨——在博多站看到先買。',must:'甘王草莓口味（九州限定）'},
 {n:'伊都きんぐ 草莓系列',cat:'strawberry',price:'依品項',life:'生銅鑼燒需冷藏、效期短',where:'天神地下街店（可自選搭配）、機場國內線有禮盒款',d:'甘王草莓加工專門店：草莓造型餅乾可愛破表，生銅鑼燒是 11 月下旬–5 月下旬限定，這趟二月正吃得到。',must:'どらきんぐ生（在日本吃）、草莓造型餅乾禮盒（帶回家）'},
 {n:'博多の女（二鶴堂）',cat:'fukuoka,sweet',price:'約 ¥389 起（小包裝參考價，以現場為準）',life:'常溫，期限以包裝標示為準',where:'博多站、天神百貨、機場土產店',d:'二鶴堂的福岡定番銘菓，與通饅頭、鶴乃子並列福岡人最熟的伴手禮之一，小巧好攜帶、好分送。',must:'和通饅頭湊成福岡經典組合，分送不重複',gift:'同事、朋友分送；預算有限時的好選擇',bring:'常溫烘焙點心，可帶回台灣；期限以包裝標示為準',kw:'二鶴堂 博多の女 にかくどう'},
 {n:'甘王草莓夾心餅乾（博多甘王／Sugar Butter Sand Tree）',cat:'fukuoka,strawberry',price:'依品牌與盒裝，以現場為準',life:'常溫約 2–3 週（以包裝標示為準）',where:'博多站、天神百貨、機場（Sugar Butter Sand Tree 在博多站與百貨櫃位）',d:'用福岡甘王草莓做的夾心餅乾有兩條路線：博多甘王草莓夾心餅乾，以及 Sugar Butter Sand Tree（シュガーバターサンドの木）的甘王草莓夾心餅乾，草莓季限定感最強，2 月去剛好是草莓季。',must:'看到甘王口味先買，草莓季過了就換檔',gift:'送年輕同事、喜歡草莓甜點的朋友',bring:'常溫餅乾，可帶回台灣；期限以包裝標示為準',kw:'甘王 あまおう 草莓 夾心餅乾 Sugar Butter Sand Tree シュガーバターサンドの木'},
 {n:'福太郎 明太子香鬆',cat:'fukuoka,mentaiko',price:'以現場為準',life:'常溫，期限以包裝標示為準',where:'博多站福太郎店舖、機場、福太郎各店',d:'福太郎把招牌明太子做成香鬆，灑在白飯、拌麵或做飯糰都方便，是明太子的常溫攜帶版，重量輕、不佔行李。',must:'自用先買一罐試口味，喜歡再多帶',gift:'送喜歡自己下廚、拌飯的朋友',bring:'常溫加工品，可帶回台灣；規定以防檢署公告為準',kw:'福太郎 明太子 香鬆 ふりかけ めんたいこ'},
 {n:'やまや 明太子綜合禮盒「玉手箱」',cat:'fukuoka,mentaiko',price:'以現場為準',life:'依禮盒內容物標示（部分需冷藏）',where:'博多站やまや、天神百貨、機場',d:'やまや把多款明太子製品裝成綜合禮盒「玉手箱」，一次嚐到不同風味，包裝體面，是明太子送禮的升級版。',must:'送重要對象選禮盒；自用選罐頭版較划算',gift:'送長輩、重要客戶、懂吃的親友',bring:'先看內容物保存方式：含需冷藏的生明太子要保冷並留意檢疫，怕麻煩改買罐頭或仙貝',kw:'やまや 玉手箱 明太子 禮盒 めんたいこ'},
 {n:'ふくや tubu tube 明太子（軟管裝）',cat:'fukuoka,mentaiko',price:'以現場為準',life:'依包裝標示保存',where:'博多站ふくや、機場、ふくや各店',d:'ふくや的 tubu tube 把明太子做成軟管裝，單手擠就能用，拌飯、抹吐司、做明太子義大利麵都方便，是社群上很紅的明太子新吃法。',must:'買一支在日本先試，擠在白飯上最對味',gift:'送喜歡料理、愛嚐鮮的年輕朋友',bring:'依包裝標示保存；若為需冷藏款，帶回要保冷並留意檢疫規定，怕麻煩優先選常溫仙貝、香鬆',kw:'ふくや tubu tube 明太子 軟管 めんたいこ'},
 {n:'梅枝餅（やす武）',cat:'fukuoka,sweet',price:'約 ¥1,000 起（盒裝／冷凍版參考價，以現場為準）',life:'現烤當日吃最好；急速冷凍版依包裝標示',where:'太宰府參道やす武本店（現烤現吃）；帶回台灣選急速冷凍版',d:'太宰府參道名店やす武的梅枝餅：糯米餅皮包北海道十勝紅豆餡，現烤現吃外脆內軟。每月 25 日「天神日」有艾草口味、17 日有古代米口味——這趟 2/25 去太宰府剛好遇得到艾草口味。',must:'現烤先吃一顆；要帶回台灣買急速冷凍版',gift:'現烤請同行的人當場吃；冷凍版送家人分享',bring:'現烤不適合長途攜帶；冷凍版可帶回，依包裝標示保冷、回台灣後冷凍保存',kw:'梅枝餅 うめがえもち やす武 太宰府 艾草 よもぎ'},
 {n:'一蘭拉麵禮盒',cat:'fukuoka',price:'依盒裝（人數份）以現場為準',life:'常溫，期限以包裝標示為準',where:'博多站一蘭、機場、一蘭各店（博多站最齊全）',d:'把博多豚骨一蘭拉麵做成在家煮的禮盒，附麵、湯與秘傳辣粉，在台灣也能重現博多拉麵，是福岡必買清單的常客。',must:'先確認盒裝人數份與行李重量再買',gift:'送喜歡拉麵、會自己煮麵的朋友',bring:'常溫乾燥麵禮盒可帶回；內附配料成分先看標示，含肉製品成分有疑慮就走申報櫃檯確認',kw:'一蘭 拉麵 禮盒 豚骨 博多ラーメン'},
 {n:'太宰府天滿宮 學業御守',cat:'omamori',ident:'grad,parent',price:'初穗料約 ¥1,000–¥2,000（2026/10 授與所價籤參考，以現場為準）',life:'御守效力一般以一年為目安，一年後還納（非食品，無保存期限）',where:'太宰府天滿宮授與所（只有神社授與所買得到，機場、百貨買不到）',d:'學問之神菅原道真的總本宮，學業御守最受歡迎：學業錦守、學業和守、學業巾着守、學業鋼守都有，另有學業鉛筆（2B／HB／Mark sheet 對應）適合考生。御守大多飾有梅花圖案。2027 年是道真逝世 1,125 年、25 年一次的式年大祭年。',who:'<b>研究生／考生：</b>適合準備考試、寫論文、口試、申請學校的人——學業錦守、學業和守、學業巾着守、學業鋼守可依喜歡的款式挑一款，學業鉛筆（2B／HB／Mark sheet 對應）適合實際帶進考場用。太宰府祭祀學問之神菅原道真，2027 年是 25 年一次的式年大祭年。<br><b>考生家長／送禮給考生：</b>可以買給正在準備考試的家人、朋友，學業御守＋學業鉛筆成套最實用、也最有祝福感。',must:'考生選學業守＋學業鉛筆成套；2/25 梅花祭當天授與所人潮多，請提早去',gift:'考生、學生、準備考試或證照的人（送禮最熱門的一款）',bring:'可帶回台灣，隨身或托運皆可；不要拆開御守',kw:'太宰府 御守 學業 お守り 学業御守 菅原道真 天滿宮 研究生 考生 論文 口試 申請學校 考生家長 送禮給考生 學業鉛筆 式年大祭'},
 {n:'太宰府天滿宮 梅守・夢守・仕事守',cat:'omamori',ident:'tech,health,travel,oshi',price:'初穗料約 ¥1,000–¥2,000（2026/10 授與所價籤參考，以現場為準）',life:'御守效力一般以一年為目安，一年後還納（非食品，無保存期限）',where:'太宰府天滿宮授與所（只有神社授與所買得到）',d:'太宰府除了學業守，還有健康長壽梅守、梅實守、夢守「叶糸」、仕事守、就職成就御守、金うそ幸せ守、開運御守、心守與交通安全御守，多款飾有梅花圖案，依要送的對象挑一款。',who:'<b>科技業／上班族：</b>仕事守祈求工作順利，適合工程師、PM、想升遷的人；就職成就御守適合正在求職、轉職的人；夢守「叶糸」適合有想達成的目標、專案或夢想的人隨身帶著。<br><b>長輩／家人健康：</b>健康長壽梅守、梅實守、心身健康御守，適合送給父母、長輩，祈求健康長壽、身心安穩。<br><b>常出差／開車族：</b>交通安全御守，適合常出差、通勤或開車的人隨身保平安。<br><b>追星／推し活：</b>開運御守、心守、夢守「叶糸」對應「想達成的目標」——例如抽票中選、推し活躍順利、演唱會當天順利；交通安全御守則對應演唱會遠征平安。神席／良席是抽選運、不是保證，許願時要寫清楚是哪一場、哪一天。',must:'長輩選健康長壽梅守；上班族選仕事守、就職成就御守；追星選開運御守、心守或夢守「叶糸」',gift:'家人長輩、同事、正在找工作或轉職的朋友、追星的推し活朋友',bring:'可帶回台灣；不要拆開御守，一年後可帶回原神社或就近神社還納',kw:'太宰府 御守 梅守 夢守 仕事守 就職 開運 交通安全 お守り 科技業 上班族 工程師 升遷 轉職 求職 夢守 叶糸 健康長壽 梅實守 心身健康御守 長輩 家人健康 出差 開車族 追星 推し活 推活 開運御守 心守 神席 良席 當選祈願 抽票 演唱會 遠征平安 推し'},
 {n:'竈門神社 勾玉御守（結緣）',cat:'omamori',ident:'love,oshi',price:'初穗料以授與所現場為準',life:'御守效力一般以一年為目安，一年後還納（非食品，無保存期限）',where:'竈門神社授與所（太宰府附近，太宰府站轉巴士可達；只有神社買得到）',d:'竈門神社是結緣之神，勾玉御守最具代表性。這裡的結緣不只指男女良緣，也包括家人、朋友與工作的緣分，送禮對象很廣。福岡在地追星最相關的就是這間：2026 年 12 月的當選祈願神社整理把它列為福岡代表。',who:'<b>情侶／想脫單／想拓展人脈：</b>勾玉結緣守適合情侶、想遇良緣、想脫單的人；這裡的結緣不只指男女良緣，也指家人、朋友與工作上的人緣，想拓展人脈、維繫重要關係，或希望在新環境認識好夥伴的人都適合。<br><b>追星／推し活：</b>勾玉結緣守對應「推しとのご縁」——推しとの緣分。追星願望要分三種、不要混在一起：①抽票中選（チケット当選祈願）②抽到神席／好位子（神席祈願、良席祈願，神席就是第一排那種神之席位）③推し活躍順利、演唱會當天順利、遠征平安。就在太宰府天滿宮附近，2/25 去太宰府那天可以順路去。',must:'和太宰府排同一天：上午天滿宮、順路去竈門神社；追星參拜建議抽票前去，把想看的場次寫清楚',gift:'想祈求好緣分的人——朋友、家人、同事都適合；也適合追星、推し活的朋友',bring:'可帶回台灣；不要拆開御守',kw:'竈門神社 結緣 勾玉 御守 縁結び お守り 太宰府 情侶 脫單 人脈 人緣 良緣 結緣守 拓展人脈 追星 推し活 推活 神席 神席祈願 良席 良席祈願 當選祈願 抽票 中選 演唱會 推し ご縁 遠征'},
 {n:'櫛田神社 御守・山笠太鼓破魔矢',cat:'omamori',ident:'biz,travel',price:'初穗料以授與所現場為準',life:'御守效力一般以一年為目安，一年後還納；破魔矢為緣起物（非食品）',where:'櫛田神社授與所：福岡市博多區上川端町 1-41，授與所 9:00–17:00（飯店步行可達）',d:'博多總鎮守、博多祇園山笠發源地的櫛田神社，生意興隆、學業、交通安全御守都很有名；另有山笠太鼓造型的破魔矢，祈求生意繁盛，是很博多風格的緣起物。',who:'<b>商人／創業者／業務：</b>生意興隆御守與山笠太鼓造型破魔矢（祈求生意繁盛），適合開店、創業、做業務、跑客戶的人。櫛田是博多總鎮守，博多商人每月 1 號都會去參拜祈求商運，是很在地的商人信仰。<br><b>常出差／開車族：</b>交通安全御守，適合常出差、開車或騎車通勤的人隨身保平安。',must:'做生意的朋友選破魔矢或生意興隆守；先確認行李放得下破魔矢的長度',gift:'開店、做生意、創業的朋友；家人選交通安全守',bring:'御守可帶回台灣；破魔矢體積較長，先量行李尺寸再請',kw:'櫛田神社 御守 破魔矢 山笠 生意興隆 博多 お守り 商人 創業者 創業 業務 生意 開店 跑客戶 博多總鎮守 交通安全 出差 開車族'},
 {n:'追星・推し活名社備註（不在福岡）',cat:'omamori',ident:'oshi',price:'參考：福德神社鑑賞券當選祈願祈禱個人 ¥5,000／車折神社推し繪馬各 ¥1,200；其餘初穗料依各神社現場為準',life:'御守效力一般以一年為目安，一年後還納（非食品，無保存期限）',where:'不在福岡：東京、京都、靜岡才買得到——這次福岡行程去不了，不要排進行程，留待日後追星遠征再去',d:'追星圈很有名、但不在福岡的神社，先記下來不要跑錯：東京福德神社（富籤守，官方有鑑賞券當選祈願的祈禱，個人 ¥5,000）、東京皆中稻荷神社（金色弓矢型「的中守」，皆中就是全部命中）、東京小網神社（強運厄除，推活聖地，大吉日單日可破萬人參拜）、京都車折神社（芸能神社，推し色可選的推し繪馬 9 色、各 ¥1,200）、靜岡川津來宮神社（2026 年 1 月推出的推し活御守，螢光棒造型、9 款應援色）。',who:'<b>追星／推し活（日後遠征備註）：</b>這張是給日後去東京、京都、靜岡追星時用的名單，這次在福岡買不到實物。福岡這趟請先以竈門神社勾玉結緣守（推しとのご縁）與太宰府開運御守、心守、夢守「叶糸」（想達成的目標）、交通安全御守（遠征平安）為主。',must:'這次福岡行程去不了，不要為了這張卡改行程；日後追星去東京、京都或靜岡再順路參拜',gift:'追星、推し活的朋友（這次只能分享資訊，買不到實物）',bring:'這次買不到，無攜帶問題；日後請回後比照一般御守處理，不要拆開',kw:'追星 推し活 推活 神席 神席祈願 良席 良席祈願 當選祈願 抽票 中選 演唱會 應援色 推し色 螢光棒 福德神社 富籤守 皆中稻荷神社 的中守 小網神社 強運厄除 車折神社 芸能神社 推し繪馬 川津來宮神社 東京 京都 靜岡 不在福岡'}
];

var PHRASES=[
 {cat:'greeting',zh:'您好（白天打招呼）',ja:'こんにちは。',kana:'こんにちは。',romaji:'Konnichiwa.',note:'早上10點到傍晚都用這句，進店、問路開場都適合。'},
 {cat:'greeting',zh:'早安（禮貌版）',ja:'おはようございます。',kana:'おはようございます。',romaji:'Ohayou gozaimasu.',note:'早上對飯店人員、店員用這句，比只說「おはよう」更禮貌。'},
 {cat:'greeting',zh:'晚安（晚上打招呼）',ja:'こんばんは。',kana:'こんばんは。',romaji:'Konbanwa.',note:'天黑後進餐廳、回飯店時用。'},
 {cat:'greeting',zh:'不好意思／請問一下（搭話萬用句）',ja:'すみません。',kana:'すみません。',romaji:'Sumimasen.',note:'整趟最重要的一句：叫店員、問路、借過、道歉都先說這句。'},
 {cat:'greeting',zh:'謝謝您',ja:'ありがとうございます。',kana:'ありがとうございます。',romaji:'Arigatou gozaimasu.',note:'比「ありがとう」更禮貌，對陌生人與店員一律用這句。'},
 {cat:'greeting',zh:'我是台灣人，我不太會說日文',ja:'私は台湾人です。日本語があまり話せません。',kana:'わたしは たいわんじんです。にほんごが あまり はなせません。',romaji:'Watashi wa Taiwan-jin desu. Nihongo ga amari hanasemasen.',note:'先講這句，對方通常會自動放慢速度、改用簡單說法。'},
 {cat:'greeting',zh:'請您說慢一點好嗎？',ja:'ゆっくり話していただけますか？',kana:'ゆっくり はなして いただけますか？',romaji:'Yukkuri hanashite itadakemasu ka?',note:'聽不懂時不要硬猜，用這句請對方放慢。'},
 {cat:'greeting',zh:'請問您會說中文或英文嗎？',ja:'中国語か英語を話せますか？',kana:'ちゅうごくごか えいごを はなせますか？',romaji:'Chuugokugo ka eigo wo hanasemasu ka?',note:'大景點與百貨常有會中文的店員，可以先問問看。'},
 {cat:'greeting',zh:'沒關係，我沒問題',ja:'大丈夫です。',kana:'だいじょうぶです。',romaji:'Daijoubu desu.',note:'對方道歉或確認你是否OK時，回這句就好。'},
 {cat:'restaurant',zh:'我們○位（進餐廳先報人數）',ja:'○人です。お願いします。',kana:'○にんです。おねがいします。',romaji:'○-nin desu. Onegaishimasu.',note:'○換成人數：2人是「ふたり」、11 位是「じゅういちにん」，速查表在下方。'},
 {cat:'restaurant',zh:'我有預約，名字是○○',ja:'予約しています。名前は○○です。',kana:'よやくしています。なまえは ○○です。',romaji:'Yoyaku shite imasu. Namae wa ○○ desu.',note:'訂位姓名記得用護照英文拼音的念法，店員對照訂位表比較快。'},
 {cat:'restaurant',zh:'請給我菜單',ja:'メニューを見せてください。',kana:'めにゅーを みせてください。',romaji:'Menyuu wo misete kudasai.'},
 {cat:'restaurant',zh:'有中文或英文菜單嗎？',ja:'中国語か英語のメニューはありますか？',kana:'ちゅうごくごか えいごの めにゅーは ありますか？',romaji:'Chuugokugo ka eigo no menyuu wa arimasu ka?'},
 {cat:'restaurant',zh:'請問推薦什麼？',ja:'おすすめは何ですか？',kana:'おすすめは なんですか？',romaji:'Osusume wa nan desu ka?',note:'不知道點什麼時問這句，店員通常會指當店招牌。'},
 {cat:'restaurant',zh:'我要這個，一份就好（指著菜單）',ja:'これを一つお願いします。',kana:'これを ひとつ おねがいします。',romaji:'Kore wo hitotsu onegaishimasu.',note:'指著菜單圖片說這句最穩，不用背菜名。'},
 {cat:'restaurant',zh:'請給我水',ja:'お水をください。',kana:'おみずを ください。',romaji:'Omizu wo kudasai.',note:'日本餐廳多半主動給冰水，需要續杯時用這句。'},
 {cat:'restaurant',zh:'可以少辣一點嗎？',ja:'辛さを控えめにしていただけますか？',kana:'からさを ひかえめに していただけますか？',romaji:'Karasa wo hikaeme ni shite itadakemasu ka?'},
 {cat:'restaurant',zh:'結帳，謝謝',ja:'お会計をお願いします。',kana:'おかいけいを おねがいします。',romaji:'Okaikei wo onegaishimasu.',note:'有些店是到櫃檯結帳，說這句店員會指引你。'},
 {cat:'restaurant',zh:'很好吃，謝謝招待',ja:'とても美味しかったです。ごちそうさまでした。',kana:'とても おいしかったです。ごちそうさまでした。',romaji:'Totemo oishikatta desu. Gochisousama deshita.',note:'離開餐廳時說，店員通常會很開心地回應。'},
 {cat:'allergy',zh:'我對○○過敏',ja:'私は○○のアレルギーがあります。',kana:'わたしは ○○の あれるぎーが あります。',romaji:'Watashi wa ○○ no arerugii ga arimasu.',note:'○○可換：えび（蝦）／ピーナッツ（花生）／牛乳（牛奶）／卵（蛋）／小麦（小麥）。過敏是大事，點餐前先講。'},
 {cat:'allergy',zh:'有素食者可以吃的菜單嗎？',ja:'ベジタリアン対応のメニューはありますか？',kana:'べじたりあん たいおうの めにゅーは ありますか？',romaji:'Bejitarian taiō no menyū wa arimasu ka?',note:'在葷食店找素食選項時先用這句；全素（不用蛋奶）或不吃五辛（蔥蒜洋蔥）要再另外跟店家說明，素食分級說明見美食分頁「素食友善」。'},
 {cat:'allergy',zh:'這道菜裡面有○○嗎？',ja:'この料理に○○は入っていますか？',kana:'この りょうりに ○○は はいって いますか？',romaji:'Kono ryouri ni ○○ wa haitte imasu ka?'},
 {cat:'allergy',zh:'可以不要放○○嗎？',ja:'○○を抜いてください。',kana:'○○を ぬいて ください。',romaji:'○○ wo nuite kudasai.',note:'例如不要蔥：ねぎを抜いてください。'},
 {cat:'allergy',zh:'我是素食者，不能吃肉',ja:'私はベジタリアンです。お肉は食べられません。',kana:'わたしは べじたりあんです。おにくは たべられません。',romaji:'Watashi wa bejitarian desu. Oniku wa taberaremasen.',note:'日本高湯常含魚介，嚴格素食可再補一句問高湯。'},
 {cat:'allergy',zh:'我不能吃豬肉／牛肉',ja:'豚肉と牛肉は食べられません。',kana:'ぶたにくと ぎゅうにくは たべられません。',romaji:'Butaniku to gyuuniku wa taberaremasen.'},
 {cat:'allergy',zh:'有不辣的料理嗎？',ja:'辛くない料理はありますか？',kana:'からくない りょうりは ありますか？',romaji:'Karakunai ryouri wa arimasu ka?'},
 {cat:'allergy',zh:'可以做成無麩質的嗎？',ja:'グルテンフリーにできますか？',kana:'ぐるてんふりーに できますか？',romaji:'Guruten furii ni dekimasu ka?'},
 {cat:'transport',zh:'這班車有到○○嗎？',ja:'この電車は○○に行きますか？',kana:'この でんしゃは ○○に いきますか？',romaji:'Kono densha wa ○○ ni ikimasu ka?',note:'上車前在月台先問站務員，最保險。'},
 {cat:'transport',zh:'去○○要在哪一站下車？',ja:'○○へ行くには、どの駅で降りればいいですか？',kana:'○○へ いくには、どの えきで おりれば いいですか？',romaji:'○○ e iku ni wa, dono eki de orireba ii desu ka?'},
 {cat:'transport',zh:'去○○的月台是幾號？',ja:'○○行きのホームは何番ですか？',kana:'○○ゆきの ほーむは なんばんですか？',romaji:'○○ yuki no hoomu wa nanban desu ka?'},
 {cat:'transport',zh:'這班是特急／快速嗎？',ja:'これは特急ですか？快速ですか？',kana:'これは とっきゅうですか？かいそくですか？',romaji:'Kore wa tokkyuu desu ka? Kaisoku desu ka?'},
 {cat:'transport',zh:'車票在哪裡買？',ja:'切符はどこで買えますか？',kana:'きっぷは どこで かえますか？',romaji:'Kippu wa doko de kaemasu ka?'},
 {cat:'transport',zh:'末班車是幾點？',ja:'終電は何時ですか？',kana:'しゅうでんは なんじですか？',romaji:'Shuuden wa nanji desu ka?',note:'深夜夜遊前先確認，才不會被困在天神回不了博多。'},
 {cat:'transport',zh:'我想去博多站，要搭哪條線？',ja:'博多駅に行きたいです。何線に乗ればいいですか？',kana:'はかたえきに いきたいです。なにせんに のれば いいですか？',romaji:'Hakata eki ni ikitai desu. Nanisen ni noreba ii desu ka?'},
 {cat:'transport',zh:'計程車：請載我到這個地址',ja:'この住所までお願いします。',kana:'この じゅうしょまで おねがいします。',romaji:'Kono juusho made onegaishimasu.',note:'把飯店地址畫面一起指給司機看，地址在總覽頁有。'},
 {cat:'transport',zh:'計程車：請在這裡停車',ja:'ここで止めてください。',kana:'ここで とめて ください。',romaji:'Koko de tomete kudasai.'},
 {cat:'direction',zh:'不好意思，○○在哪裡？',ja:'すみません、○○はどこですか？',kana:'すみません、○○は どこですか？',romaji:'Sumimasen, ○○ wa doko desu ka?',note:'問路萬用句，○○換成站名、店名、景點名。'},
 {cat:'direction',zh:'廁所在哪裡？',ja:'お手洗いはどこですか？',kana:'おてあらいは どこですか？',romaji:'Otearai wa doko desu ka?'},
 {cat:'direction',zh:'從這裡走路去會很遠嗎？',ja:'ここから歩いて遠いですか？',kana:'ここから あるいて とおいですか？',romaji:'Koko kara aruite tooi desu ka?'},
 {cat:'direction',zh:'可以在地圖上指給我看嗎？',ja:'地図で教えていただけますか？',kana:'ちずで おしえて いただけますか？',romaji:'Chizu de oshiete itadakemasu ka?',note:'邊說邊打開手機地圖遞過去，對方通常會直接幫你點。'},
 {cat:'direction',zh:'附近有便利商店／藥局嗎？',ja:'近くにコンビニか薬局はありますか？',kana:'ちかくに こんびにか やっきょくは ありますか？',romaji:'Chikaku ni konbini ka yakkyoku wa arimasu ka?'},
 {cat:'direction',zh:'我迷路了',ja:'道に迷いました。',kana:'みちに まよいました。',romaji:'Michi ni mayoimashita.',note:'接著再用「○○はどこですか？」問目的地。'},
 {cat:'direction',zh:'直走就到了嗎？',ja:'まっすぐ行けばいいですか？',kana:'まっすぐ いけば いいですか？',romaji:'Massugu ikeba ii desu ka?'},
 {cat:'shopping',zh:'我可以試穿嗎？',ja:'試着してもいいですか？',kana:'しちゃくしても いいですか？',romaji:'Shichaku shite mo ii desu ka?',note:'拿著衣服對店員說這句，店員會帶你去試衣間。'},
 {cat:'shopping',zh:'有 M 號／其他尺寸嗎？',ja:'Mサイズか、他のサイズはありますか？',kana:'えむさいずか、ほかの さいずは ありますか？',romaji:'Emu saizu ka, hoka no saizu wa arimasu ka?'},
 {cat:'shopping',zh:'有其他顏色嗎？',ja:'他の色はありますか？',kana:'ほかの いろは ありますか？',romaji:'Hoka no iro wa arimasu ka?'},
 {cat:'shopping',zh:'試衣間在哪裡？',ja:'試着室はどこですか？',kana:'しちゃくしつは どこですか？',romaji:'Shichakushitsu wa doko desu ka?'},
 {cat:'shopping',zh:'可以請您幫我搭配衣服嗎？',ja:'コーディネートを手伝っていただけますか？',kana:'こーでぃねーとを てつだって いただけますか？',romaji:'Koodineeto wo tetsudatte itadakemasu ka?',note:'這句是穿搭求助的核心句。日本服飾店店員多半很樂意幫忙搭配，還會主動拿其他單品來試。'},
 {cat:'shopping',zh:'有適合搭配這件的褲子／裙子／外套嗎？',ja:'これに合うボトムスかアウターはありますか？',kana:'これに あう ぼとむすか あうたーは ありますか？',romaji:'Kore ni au botomusu ka autaa wa arimasu ka?',note:'拿著想買的上衣說這句，請店員配下身或外套。'},
 {cat:'shopping',zh:'我在找約會／上班／休閒穿的衣服',ja:'デート用と仕事用、カジュアルな服を探しています。',kana:'でーとようと しごとよう、かじゅあるな ふくを さがしています。',romaji:'Deeto you to shigoto you, kajuaru na fuku wo sagashite imasu.',note:'先講用途，店員搭配會更準，只要其中一種用途時刪掉其他部分即可。'},
 {cat:'shopping',zh:'這件穿在我身上好看嗎？',ja:'これは私に似合いますか？',kana:'これは わたしに にあいますか？',romaji:'Kore wa watashi ni niaimasu ka?',note:'試穿出來後問店員，順便請他建議其他顏色。'},
 {cat:'shopping',zh:'有再便宜一點的嗎？／有折扣嗎？',ja:'もう少し安いものはありますか？割引はありますか？',kana:'もうすこし やすい ものは ありますか？わりびきは ありますか？',romaji:'Mou sukoshi yasui mono wa arimasu ka? Waribiki wa arimasu ka?',note:'日本一般店面不太議價，這句是問有沒有平價替代款或折扣活動，不是殺價。'},
 {cat:'shopping',zh:'我先考慮一下，謝謝',ja:'少し考えます。ありがとうございます。',kana:'すこし かんがえます。ありがとうございます。',romaji:'Sukoshi kangaemasu. Arigatou gozaimasu.',note:'不想買時用這句婉拒，禮貌又不尷尬。'},
 {cat:'shopping',zh:'我要買這個',ja:'これを買います。お願いします。',kana:'これを かいます。おねがいします。',romaji:'Kore wo kaimasu. Onegaishimasu.'},
 {cat:'shopping',zh:'可以幫我包裝成禮物嗎？',ja:'プレゼント用に包んでいただけますか？',kana:'ぷれぜんとように つつんで いただけますか？',romaji:'Purezento you ni tsutsunde itadakemasu ka?'},
 {cat:'hotel',zh:'我要辦理入住，名字是○○',ja:'チェックインをお願いします。名前は○○です。',kana:'ちぇっくいんを おねがいします。なまえは ○○です。',romaji:'Chekkuin wo onegaishimasu. Namae wa ○○ desu.',note:'本團飯店是無人櫃檯公寓式，入住代碼問題也可以用這句開頭再指手機畫面。'},
 {cat:'hotel',zh:'早餐是幾點到幾點？',ja:'朝食は何時から何時までですか？',kana:'ちょうしょくは なんじから なんじまでですか？',romaji:'Choushoku wa nanji kara nanji made desu ka?'},
 {cat:'hotel',zh:'可以寄放行李嗎？',ja:'荷物を預かっていただけますか？',kana:'にもつを あずかって いただけますか？',romaji:'Nimotsu wo azukatte itadakemasu ka?',note:'退房後還要逛街時很好用，先問清楚最晚領回時間。'},
 {cat:'hotel',zh:'房間 Wi-Fi 密碼是什麼？',ja:'部屋のWi-Fiのパスワードは何ですか？',kana:'へやの わいふぁいの ぱすわーどは なんですか？',romaji:'Heya no Wi-Fi no pasuwaado wa nan desu ka?'},
 {cat:'hotel',zh:'可以多給我一條毛巾嗎？',ja:'タオルをもう一枚いただけますか？',kana:'たおるを もう いちまい いただけますか？',romaji:'Taoru wo mou ichimai itadakemasu ka?'},
 {cat:'hotel',zh:'冷氣／熱水好像不能用了',ja:'エアコンとお湯が使えません。',kana:'えあこんと おゆが つかえません。',romaji:'Eakon to oyu ga tsukaemasen.',note:'只要其中一項壞掉，刪掉另一項再說即可。'},
 {cat:'hotel',zh:'退房是幾點？可以延後退房嗎？',ja:'チェックアウトは何時ですか？レイトチェックアウトはできますか？',kana:'ちぇっくあうとは なんじですか？れいとちぇっくあうとは できますか？',romaji:'Chekku auto wa nanji desu ka? Reito chekku auto wa dekimasu ka?'},
 {cat:'payment',zh:'可以刷卡嗎？',ja:'クレジットカードは使えますか？',kana:'くれじっとかーどは つかえますか？',romaji:'Kurejitto kaado wa tsukaemasu ka?',note:'屋台與小店常只收現金，點餐前先問可省尷尬。'},
 {cat:'payment',zh:'請一起結帳／請分開結帳',ja:'一緒にお願いします。／別々にお願いします。',kana:'いっしょに おねがいします。／べつべつに おねがいします。',romaji:'Issho ni onegaishimasu. / Betsubetsu ni onegaishimasu.',note:'用餐前先講清楚一起或分開，店員結帳會順很多。有些店不能分開結，會直接告訴你。'},
 {cat:'payment',zh:'可以免稅嗎？這是我的護照',ja:'免税はできますか？パスポートです。',kana:'めんぜいは できますか？ぱすぽーとです。',romaji:'Menzei wa dekimasu ka? Pasupooto desu.',note:'2027年是先付後退制，結帳先付含稅價，出境再退，流程見購物優惠券頁。'},
 {cat:'payment',zh:'請給我收據',ja:'領収書をください。',kana:'りょうしゅうしょを ください。',romaji:'Ryoushuusho wo kudasai.'},
 {cat:'payment',zh:'可以退貨或換貨嗎？',ja:'返品か交換はできますか？',kana:'へんぴんか こうかんは できますか？',romaji:'Henpin ka koukan wa dekimasu ka?'},
 {cat:'payment',zh:'不好意思，找的錢好像不對',ja:'すみません、お釣りが違うようです。',kana:'すみません、おつりが ちがうようです。',romaji:'Sumimasen, otsuri ga chigau you desu.',note:'用「ようです（好像）」的說法比較委婉，不會像在指責店員。'},
 {cat:'photo',zh:'這裡可以拍照嗎？',ja:'ここで写真を撮ってもいいですか？',kana:'ここで しゃしんを とっても いいですか？',romaji:'Koko de shashin wo totte mo ii desu ka?',note:'神社、美術館、店內先問再拍，有些地方禁止攝影。'},
 {cat:'photo',zh:'可以請您幫我們拍照嗎？',ja:'写真を撮っていただけますか？',kana:'しゃしんを とって いただけますか？',romaji:'Shashin wo totte itadakemasu ka?',note:'邊說邊把手機遞過去，對方通常會幫忙連拍好幾張。'},
 {cat:'photo',zh:'可以跟您合照一張嗎？',ja:'一緒に写真を撮っていただけますか？',kana:'いっしょに しゃしんを とって いただけますか？',romaji:'Issho ni shashin wo totte itadakemasu ka?',note:'女僕咖啡廳等場合要用店家的付費合照服務，不能私下拍，規則見連鎖店頁。'},
 {cat:'photo',zh:'再拍一張，謝謝',ja:'もう一枚お願いします。',kana:'もう いちまい おねがいします。',romaji:'Mou ichimai onegaishimasu.'},
 {cat:'photo',zh:'這裡可以錄影嗎？',ja:'ここで動画を撮ってもいいですか？',kana:'ここで どうがを とっても いいですか？',romaji:'Koko de douga wo totte mo ii desu ka?'},
 {cat:'emergency',zh:'請幫幫我！',ja:'助けてください！',kana:'たすけて ください！',romaji:'Tasukete kudasai!',note:'緊急時大聲說這句，周圍的人會立刻過來協助。'},
 {cat:'emergency',zh:'請幫我叫救護車',ja:'救急車を呼んでください。',kana:'きゅうきゅうしゃを よんで ください。',romaji:'Kyuukyuusha wo yonde kudasai.',note:'日本救護車電話119，火災也是119；警察是110。'},
 {cat:'emergency',zh:'請幫我叫警察',ja:'警察を呼んでください。',kana:'けいさつを よんで ください。',romaji:'Keisatsu wo yonde kudasai.'},
 {cat:'emergency',zh:'我身體不舒服',ja:'気分が悪いです。',kana:'きぶんが わるいです。',romaji:'Kibun ga warui desu.',note:'搭車、排隊時不舒服先講這句，站務員會帶你去休息。'},
 {cat:'emergency',zh:'我受傷了',ja:'けがをしました。',kana:'けがを しました。',romaji:'Kega wo shimashita.'},
 {cat:'emergency',zh:'附近有醫院或藥局嗎？',ja:'近くに病院か薬局はありますか？',kana:'ちかくに びょういんか やっきょくは ありますか？',romaji:'Chikaku ni byouin ka yakkyoku wa arimasu ka?'},
 {cat:'emergency',zh:'我的護照／錢包不見了',ja:'パスポートと財布をなくしました。',kana:'ぱすぽーとと さいふを なくしました。',romaji:'Pasupooto to saifu wo nakushimashita.',note:'先去最近的交番（派出所）報遺失，搭車掉東西也要問車站遺失物中心。只掉一樣時刪掉另一樣再說。'},
 {cat:'emergency',zh:'我想聯絡台灣的辦事處',ja:'台湾の事務所に連絡したいです。',kana:'たいわんの じむしょに れんらくしたいです。',romaji:'Taiwan no jimusho ni renraku shitai desu.',note:'福岡有台北駐福岡經濟文化辦事處，護照遺失時要聯絡他們。'}
];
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
var CATLABEL={shopping:'購物',anime:'ANIME・聖地',nature:'自然',history:'歷史',shrine:'神社',view:'夜景展望',food:'美食'};
/* ---------- 公休日／休店日（2026-12-11 查證官方來源；查不到者明寫未查證，不編造） ---------- */
var CLOSED={"Canal City 博多": "年中無休（個別店鋪可能有店休日）", "博多站 AMU PLAZA・博多阪急": "公休日未查證：2027 年 2 月有無臨時全館休館日尚未公布，出發前請查官方公告", "LaLaport 福岡・1:1 ν鋼彈": "不定休：截至查證時無已公告的 2027 年 2 月休館日，出發前請查官方公告", "天神地下街・PARCO・大丸": "公休日未查證：天神地下街每年 2 月有 1 天休業日、2027 年日期未公布，可能撞到行程任一天；福岡 PARCO 營業至 2/28、2 月休館日未查證；大丸全館休館日未查證，出發前請查官方公告", "櫛田神社": "無休（參拜 4:00–22:00、授與所 9:00–17:00）", "東長寺・博多舊市街散步": "無休（9:00–17:00）", "大濠公園": "公園本身無休；園內日本庭園週一休園——2/22（一）去不了庭園", "福岡塔・百道濱海濱": "休館日僅每年 6 月最終週的週一、週二，2/20–2/25 全開", "中洲屋台街": "無統一公休日，各攤不同、多數週日休——2/21（日）攤數較少", "太宰府天滿宮": "本宮無休；寶物殿週一休館（2/22 休）、菅公歷史館週二・週三休館（2/23、2/24 休）", "柳川遊船・鰻魚蒸籠飯": "遊船年中無休", "糸島・櫻井二見浦": "無休（海岸景點，周邊店鋪各異）", "糸島牡蠣小屋（岐志・船越漁港）": "無統一公休日，須逐店確認；週二定休的店 2/23（二）會休", "宗像大社": "無休（神寶館年中無休）", "門司港懷舊區": "各設施不同：門司港展望室年 4 回不定休、2027 年 2 月是否休館未查證，出發前請查官方公告", "小倉城・小倉市區": "2 月開館（年末休業說法不一，不影響這趟）", "武雄溫泉・武雄神社大楠": "元湯無休；武雄溫泉新館週二休館——2/23（二）新館去不了", "有田陶瓷小鎮": "アリタセラ年中無休；有田陶器公園 2027 年 2 月休園日為 2/4，不在行程內", "豪斯登堡": "園區休業僅 2027/1/12–1/15，2/20–2/25 開園", "長崎哥拉巴園・大浦天主堂": "哥拉巴園年中無休", "長崎和平公園・原爆資料館": "原爆資料館休館日僅 12/29–12/31，行程期間開館（常設展更新是否影響 2 月未查證，出發前查官網）", "稻佐山夜景": "纜車年中無休（惡劣天氣可能停運）", "熊本城": "休園日僅 12/29，行程期間全開", "阿蘇・草千里": "草千里無固定公休日；火山口規制出發前請查官方公告", "上色見熊野座神社": "公休日未查證，出發前請查官方公告", "由布院・金鱗湖與湯之坪街道": "街道無統一公休日，各店不同，須逐店確認", "別府地獄巡禮": "年中無休（7 獄共通）", "高千穗峽": "遊船年中無休（增水時停運）", "高千穗神社・天岩戶神社": "高千穗神社無休；天岩戶神社公休日未查證，出發前請查官方公告", "青島神社": "無休", "櫻島・鹿兒島市區": "櫻島渡輪年中無休（島上各景點各異）", "南藏院・世界最大青銅臥佛": "公休日未查證，出發前請查官方公告", "宮地嶽神社・光之道": "無休", "筥崎宮": "無休（神苑花庭園 2 月亦無休園日）", "住吉神社": "公休日未查證，出發前請查官方公告", "志賀島・志賀海神社": "公休日未查證，出發前請查官方公告", "海の中道海濱公園": "週二休園（週二為祝日時順延至翌平日）——2/23（二・祝日）開園、2/24（三）順延休園去不了", "能古島 Island Park": "年中無休", "糸島・櫻井神社與白絲瀑布": "櫻井神社無休；白絲瀑布 12–3 月週三休園——2/24（三）去不了", "九大之森（篠栗）": "公休日未查證，出發前請查官方公告", "石穴稻荷神社（太宰府）": "公休日未查證，出發前請查官方公告", "如意輪寺・青蛙寺": "無休", "友泉亭公園": "週一休園——2/22（一）去不了", "雁之巢砂丘": "休園日僅年末年始，行程期間全開", "浮羽稻荷神社": "境內無休（御朱印・授與所非常駐）", "戀木神社（筑後）": "無休", "秋月城下町": "城下町散策無休；秋月博物館週一休館——2/22（一）博物館去不了", "八女・星野村茶園": "星野製茶園元旦外年中無休；茶之文化館週二休館但祝日開館——2/23（二・祝日）開館", "清流公園南端エリア・Canal Base（2027/1/9 開幕）": "年中無休（個別店鋪可能臨時休業）", "西日本シティビル（新博多散步點）": "銀行窗口週六日以外的祝日休業——2/23（二・祝日）窗口去不了（大樓內店鋪各異）", "博多寺町・博多千年門": "無統一公休日，各寺不同、多數非一般拝觀，出發前請查官方公告", "福岡市動植物園": "週一休園（週一為祝日時順延至翌平日）——2/22（一）休園、2/23（二・祝日）開園、2/24（三）開園。2/24 不是休園日：順延只發生在「週一本身是祝日」時，2/22 是普通週一，所以不會順延到週三", "Akariya（2/24 全員聚餐）": "公休日未查證，出發前請查官方公告（2/24 聚餐請先訂位確認）", "博多一双 博多駅東本店": "不定休（年末年始營業以官方 SNS 為準）", "博多元気一杯!!": "不定休（湯頭賣完就收）", "元祖赤のれん 節ちゃんラーメン 天神本店": "週二休——2/23（二）去不了（祝日是否營業出發前請查官方公告）", "八ちゃんラーメン": "週日・祝日休——2/21（日）、2/23（二・祝日）去不了", "麺道はなもこし": "週三・週四・週日休——2/21（日）、2/24（三）、2/25（四）去不了", "博多もつ鍋 やま中 本店": "週二休（祝前日・祝日營業）——2/23（二・祝日）有營業", "博多もつ鍋 前田屋 博多店": "無休", "水炊き 博多華味鳥": "中洲本店・祇園店店休日僅年末年始；西中洲店週日休——2/21（日）西中洲店去不了", "博多祇園 鐵なべ餃子": "週日休（祝日不定休）——2/21（日）去不了，2/23 祝日出發前查", "中洲屋台（小金ちゃん 等）": "小金ちゃん週四・週日休（連休時週日營業、週一休）——2/21（日）、2/25（四）去不了；其他屋台各攤不同", "柳川 若松屋／本吉屋 鰻魚蒸籠飯": "若松屋週三・每月第 1・第 3 個週二休（祝日營業）：2027 年 2 月第 1 個週二是 2/2、第 3 個週二是 2/16，都不在行程內，但 2/24（三）休；本吉屋週一休——2/22（一）去不了", "糸島牡蠣小屋（岐志漁港）": "無統一公休日，須逐店確認；週二定休的店 2/23（二）會休", "熊本 馬肉料理・熊本拉麵": "公休日未查證，出發前請查官方公告（依實際選店確認）", "長崎 強棒麵・皿うどん・土耳其飯": "公休日未查證，出發前請查官方公告（依實際選店確認）", "にく屋 肉いち NIKUICHI（博多／藥院）": "店休日僅 12/31、1/1，行程期間全開", "炭火焼肉バル AGITO HIRAO": "週日休——2/21（日）去不了（2026 年 11 月起週一至週六營業）", "博多 鮨 よくばり 魚ト肴 いとおかし": "無固定公休日；週三早上休——2/24（三）早上沒早餐時段，晚上有營業", "稚加榮 本店（料亭）": "店休日以官網公布為準：2027 年 2 月店休日為 2/8、2/15（皆週一），都不在行程內，2/20–2/25 全開", "博多シーフード うお田": "無休", "河太郎 博多店（活烏賊）": "不定休（僅盂蘭盆・新年休），行程期間原則全開", "元祖博多めんたい重": "年中無休", "大地のうどん 博多站地下": "無休（年末年始のみ）", "麺屋兼虎 博多DEITOS店": "無休", "天麩羅處 ひらお": "定休日僅年末年始（12/31–1/2），行程期間全開", "とりかわ大臣／かわ屋（雞皮串）": "とりかわ大臣無休；かわ屋多數分店無休（警固店週三休——2/24 去不了警固店）", "博多ほたる 西中洲本店": "不定休，出發前請查官方公告", "博多炉端 魚男 フィッシュマン": "無休（每天營業）", "博多居酒屋 どげん海": "無休（僅元旦休）", "やさい巻き串 ねじけもん": "春吉店無休；大名店週一休——2/22（一）大名店去不了，依分店確認", "Heart Strings ハート・ストリングス": "週日休——2/21（日）去不了", "ニッカバー 七島": "週一休——2/22（一）去不了", "Bar Oscar": "週日休（週日為祝前日時營業、改週一休）——2/21（日）去不了，2/22（一）有營業", "CITADEL": "2026 年 11 月起無定休日，每天營業", "屋台BAR えびちゃん": "不定休，出發前請查官方 IG／Facebook 公告", "鈴懸 本店（茶舖）": "店休日僅 1/1、1/2，行程期間全開", "茶舗ふりゅう": "週二・週三休——2/23（二）、2/24（三）去不了", "nana’s green tea 福岡PARCO店": "不定休（依福岡 PARCO 休館日），出發前請查官方公告", "抹茶カフェ HACHI 姪浜": "不定休，出發前請查官方公告", "FUK COFFEE（祇園店）": "不定休，出發前請查官方 IG 公告", "フランス菓子 16区": "週一休（祝日營業、翌日休）——2/22（一）去不了；喫茶僅週六日營業", "チョコレートショップ 本店": "週二休（祭日除外）——2/23（二・祝日）有營業", "Prince of the Fruit": "每月公休日在官方 IG 公布，2027 年 2 月日期未查證，出發前請查官方公告", "ジャック Jacques 大濠店": "週一・週二休——2/22（一）、2/23（二）去不了", "白金茶房": "無休", "幸せのパンケーキ 福岡天神店": "不定休，出發前請查官方公告", "NOOICE": "無休", "Pain Stock（箱崎本店／天神店）": "週一・每月第 1・第 3 個週二休：2027 年 2 月第 1 個週二是 2/2、第 3 個週二是 2/16，都不在行程內；行程撞到 2/22（一）休，2/23（二・祝日）有營業", "THE FULL FULL HAKATA": "週二休——2/23（二）去不了（祝日是否營業出發前請查官方公告）", "DACOMECCA 博多店": "不定休，出發前請查官方 IG 公告", "I’m donut? 福岡店": "不定休，出發前請查官方 IG 公告", "天神茶屋 たばねのし": "年中無休", "クレープとエスプレッソと（今泉）": "不定休，出發前請查官方 IG 公告", "伊都きんぐ 天神店（甘王草莓）": "每月第 2 個週二休：2027 年 2 月第 2 個週二是 2/9，不在行程內，2/20–2/25 全開", "氷菓子屋 KOMARU": "不定休，出發前請查官方公告", "おいしい氷屋 天神南店": "週三休——2/24（三）去不了", "REC COFFEE 博多マルイ店": "不定休（依博多マルイ休館日），出發前請查官方公告", "REC COFFEE 薬院駅前店（深夜咖啡）": "無休（年末年始例外）", "豆香洞コーヒー（世界烘焙冠軍）": "週三休——2/24（三）去不了；週四僅賣咖啡豆——2/25（四）喝不到現沖", "FILTER SUPPLY（手沖專門）": "週四休——2/25（四）去不了，排其他天", "Stereo Coffee": "公休日未查證，出發前請查官方公告", "NO COFFEE 平尾本店": "不定休（營業日以官方 IG 公告為準）", "manu coffee マヌコーヒー": "無休（大名店・春吉店・クジラ店皆定休なし）", "Tully's Coffee 福岡": "無固定公休日（依各分店／所在設施公告）", "Starbucks 星巴克 福岡": "無固定公休日（依各分店／所在設施公告）", "藍瓶咖啡 Blue Bottle 福岡天神カフェ": "無固定公休日，每天 8:00–20:00 營業", "藍瓶咖啡 Blue Bottle 博多カフェ": "無固定公休日，每天 8:00–20:00 營業", "FUGLEN FUKUOKA フグレン 福岡": "無固定公休日（不定休），行程期間每天都開", "FUGLEN KEYAKI DŌRI フグレン けやき通り": "無休（定休日無），行程期間每天都開", "Komeda 珈琲店 コメダ": "無固定公休日（依各分店／所在設施公告）", "カフェ ブラジレイロ（福岡最古喫茶）": "週日・祝日休——2/21（日）、2/23（二・祝日）去不了", "Neko Cafe Keurig 大名店": "無休", "Cat Cafe MOCHA 天神大名店": "年中無休", "Neko Cafe Keurig 天神 LOFT 店": "無休（依所在設施公告）", "Samoyed Park 福岡天神店": "無定休日，但會不定期休（狗狗健康因素），出發前請查官方公告", "moffle 福岡天神店": "週一休——2/22（一）去不了，排其他天", "Bichon Frise Island 福岡大名店": "公休日未查證，出發前請查官方公告", "ANELLA CAFE 福岡大濠店": "年中無休", "mipig cafe 福岡天神店": "無休（預約制）", "ふくろうのいるカフェ天神": "無休", "Vegan Ramen YADOKARI": "週日休——2/21（日）去不了", "BUGORO ALL VEGAN": "週一・週二休——2/22（一）、2/23（二）去不了", "Sonu Sonu": "不定休，出發前請查官方 IG 公告", "ちゃぶや咖喱魚 西鉄天神店": "公休日未查證，出發前請查官方公告（依所在商場營業日）", "Evah Dining JR 博多站": "無休（依 JR 博多 City 營業日）", "Plant-based Cafe NICE": "週一休——2/22（一）去不了", "AIGNON": "週日休（連休時最終日休、另每月一次不定休）——2/21（日）去不了", "べじさら食堂": "週一・週二休——2/22（一）、2/23（二）去不了", "Shake Shack 博多店（九州初出店）": "不定休，出發前請查官方公告", "GABBI（明治公園・全日餐廳）": "不定休，出發前請查官方公告", "Land Bageri（明治公園麵包店）": "週一休——2/22（一）去不了，排其他天", "麺屋兼虎 天神本店": "無休", "一蘭 太宰府参道店（合格拉麵）": "年中無休", "博多水炊き とり田 博多本店": "不定休，出發前請查官方公告", "松屋 Matsuya": "無固定公休日（依各分店公告）", "すき家 Sukiya": "無固定公休日（依各分店公告）", "吉野家 Yoshinoya": "無固定公休日（依各分店公告）", "サイゼリヤ Saizeriya": "無固定公休日（依各分店／所在設施公告）", "ガスト Gusto・ジョイフル Joyfull": "無固定公休日（依各分店公告）", "7-Eleven セブンイレブン": "無休（24 小時）", "LAWSON ローソン": "無休（24 小時）", "FamilyMart ファミリーマート": "無休（24 小時為主）", "LOPIA ロピア 博多 Yodobashi 店": "公休日未查證，出發前請查官方公告（依 Yodobashi 博多營業日）", "業務スーパー Gyomu Super": "無固定公休日（依各分店公告）", "TRIAL トライアル・コスモス Cosmos": "無固定公休日（依各分店公告）", "ドン・キホーテ Don Quijote 唐吉訶德": "無固定公休日（依各分店公告，多數深夜營業）", "博多阪急＋AMU PLAZA 博多（JR 博多 City）": "公休日未查證：2027 年 2 月有無臨時全館休館日尚未公布，出發前請查官方公告", "福岡三越・岩田屋＋ラシック福岡天神": "店休日主要為 1/1；2027 年 2 月全館休館日未查證，出發前請查官方公告", "大丸福岡天神＋天神地下街＋ミーナ天神 Mina": "公休日未查證：天神地下街每年 2 月有 1 天休業日、2027 年日期未公布，可能撞到行程任一天；大丸全館休館日未查證，出發前請查官方公告", "Canal City 博多 キャナルシティ": "年中無休（個別店鋪可能有店休日）", "福岡 PARCO（營業至 2027/2/28）": "營業至 2027/2/28 閉館；2 月休館日未查證，出發前請查官方公告", "Yodobashi Camera ヨドバシ 博多": "年中無休", "Bic Camera ビックカメラ 博多站・天神": "無固定公休日（依各分店／所在設施公告）", "DAISO ダイソー（含 Threeppy・Standard Products）": "無固定公休日（依各分店／所在設施公告）", "Seria・Can★Do・3COINS": "無固定公休日（依各分店／所在設施公告）", "Loft・Hands・無印良品・UNIQLO／GU": "無固定公休日（依各分店／所在設施公告）", "animate ラシック福岡天神（本店）": "公休日未查證，出發前請查官方公告（依ラシック福岡天神休館日）", "animate 福岡 ANNEX（PARCO 本館 8F）": "公休日未查證，出發前請查官方公告（依福岡 PARCO 休館日，PARCO 營業至 2/28）", "ちいかわらんど 吉伊卡哇樂園 福岡 PARCO 店": "公休日未查證，出發前請查官方公告（依福岡 PARCO 休館日，PARCO 營業至 2/28）", "ポケモンセンター Pokemon Center 福岡": "無固定公休日（依博多マルイ休館日）", "ONE PIECE 麥わらストア＋JUMP SHOP 等 IP 專賣店": "無固定公休日（依所在設施休館日）", "めいどりーみん Maidreamin 天神西通店": "年中無休", "天神・大名一帶的其他概念咖啡廳": "公休日未查證，出發前請查官方公告（依實際選店確認）", "福岡 PARCO 最終營業週": "營業至 2027/2/28 閉館；2 月休館日未查證，出發前請查官方公告", "animate Cafe＋Space Galleria 聯名檔期": "檔期制活動，非舉辦期間去會撲空；公休日依所在設施公告", "百貨草莓季＋二月季節名產": "檔期制活動，非舉辦期間去會撲空；公休日依各百貨公告", "超商週替限定＋IP 聯名零食": "週替檔期制，非販售期間去會撲空；超商本身無休", "JOYSOUND 博多口駅前店": "無固定公休日", "カラオケまねきねこ 天神大名店": "無固定公休日（24 小時）", "カラオケ館 天神本店": "無固定公休日", "ビッグエコー Big Echo 博多站周邊店": "無固定公休日（依各分店公告）", "ジャンカラ Jankara 天神店": "無固定公休日（24 小時）", "鶴亀湯": "週日休——2/21（日）去不了", "本庄湯": "週三休——2/24（三）去不了", "大徳湯": "週一休——2/22（一）去不了", "みなと温泉 波葉の湯": "年中無休（年數回設備點檢休業）", "博多天然温泉 八百治の湯": "公休日未查證，出發前請查官方公告", "照葉スパリゾート Teruha Spa Resort": "年中無休（維護休館除外）", "SIRUP at Zepp Fukuoka（2/20）": "單日活動：僅 2/20 舉辦，非舉辦日去會撲空", "平井大 at Marine Messe（2/20–2/21）": "限定活動：僅 2/20–2/21 舉辦，非舉辦日去會撲空", "UNICORN at 福岡 Sunpalace（2/23）": "單日活動：僅 2/23 舉辦，非舉辦日去會撲空", "天神 Live House 巡禮：DRUM LOGOS・BEAT STATION・DRUM Be-1": "各場館依當日演出行程，非演出日去會撲空，出發前查月間行程表", "柳橋連合市場": "週日・祝日休——2/21（日）、2/23（二・祝日）去不了，排 2/20、2/24 或 2/25 早上", "唐戶市場（下關）": "週五・週六・週日・祝日海鮮攤最盛（這趟 2/21、2/23 最熱鬧）；平日各店營業不同，非攤市日去攤位少、容易撲空", "旦過市場（小倉）": "無統一公休日，各店不同，部分店有公休日，出發前請查想去店家的官方公告", "舞鶴公園跳蚤市集 Fukuoka City Market": "每月不定期約一次，2027 年 2 月場次日期未公布；非舉辦日去會撲空", "CULTUNE 跳蚤市集 in 舞鶴": "2027/2/21（日）10:00–16:00 舉辦；非舉辦日去會撲空", "唐人町熱鬧市／唐人町跳蚤市集": "每月不定期約一次，2027 年 2 月場次日期未公布；非舉辦日去會撲空", "天神步行者天國跳蚤市集": "舉辦日期不定期，2027 年 2 月場次未公布；非舉辦日去會撲空", "筥崎宮「風之市場」蚤之市": "每月約一次（1 月・9 月除外，多為週日），2027 年 2 月場次日期未公布；非舉辦日去會撲空", "護國神社蚤之市": "2027/2/13–2/14 舉辦（行程前一週，這次碰不到）；非舉辦日去會撲空", "門司港蚤之市": "每月約一次，2027 年 2 月場次日期未公布；非舉辦日去會撲空", "雜餉隈蚤之市": "每月約一次，2027 年 2 月場次日期未公布；非舉辦日去會撲空", "United Cinemas Canal City 13": "無固定公休日（依 Canal City 營業日）", "T・ジョイ博多": "無固定公休日（依 JR 博多 City 營業日）", "TOHO Cinemas 天神・Solaria 館": "無固定公休日（依 Solaria Plaza 營業日）", "kino cinema 天神・KBC Cinema": "無固定公休日（依各館公告）", "中洲屋台＋那珂川河畔（深夜版）": "無統一公休日，各攤不同、多數週日休——2/21（日）攤數較少", "福岡塔夜景": "休館日僅每年 6 月最終週的週一、週二，行程期間全開", "那珂川夜間遊船 River Cruise": "公休日未查證，出發前請查官方公告（班次依天候調整）", "福岡 Open Top Bus 夜景路線": "公休日未查證，出發前請查官方公告（班次依天候調整）", "唐吉訶德中洲店＋一蘭本社總本店（深夜補給線）": "無固定公休日（依各店公告，深夜營業）", "MAPPA EXPO 15th Anniversary（福岡亞洲美術館）": "週三休館（週三為祝日時順延至翌平日）——2/24（三）休館去不了，其餘行程日開館", "名偵探柯南 動畫 30 週年展 福岡會場（JR九州ホール）": "公休日未查證：官方未公布休展日，出發前請查官方公告（2/20–2/21 指定時間預約制）", "福岡市美術館（大濠公園）": "週一休館（週一為祝日時順延至翌平日）——2/22（一）休館，2/23（二・祝日）開館", "福岡市博物館（百道濱）": "週一休館——2/22（一）去不了", "teamLab Forest 福岡": "年中無休（營業時間可能因巨蛋活動調整）", "福岡市科學館（六本松）": "週二休館（週二為祝日時開館、翌平日休館）——2/23（二・祝日）開館、2/24（三）休館去不了", "Marine World 海之中道 水族館": "休館日僅每年 1 月第 3 週一連續 4 天，2/20–2/25 全開", "AMAM DACOTAN 六本松本店": "週三休——2/24（三）去不了", "Pain Stock パンストック 天神店": "週一・每月第 1・第 3 個週二休：2027 年 2 月第 1 個週二是 2/2、第 3 個週二是 2/16，都不在行程內；行程撞到 2/22（一）休", "大濠公園環池一圈": "無休（戶外步道；園內日本庭園週一休，2/22 去不了庭園）", "舞鶴公園・福岡城跡": "無休（戶外公園）", "櫛田神社清晨散步＋博多舊市街": "櫛田神社無休（參拜 4:00–22:00）", "那珂川沿岸（住吉—中洲）": "無休（戶外步道）", "百道濱海濱（ももち浜）": "無休（戶外海濱）", "海之中道海濱公園晨間散策": "週二休園（週二為祝日時順延至翌平日）——2/23（二・祝日）開園、2/24（三）順延休園去不了", "柳橋連合市場早餐": "週日・祝日休——2/21（日）、2/23（二・祝日）去不了", "FUK COFFEE 祇園店": "不定休，出發前請查官方 IG 公告", "大地のうどん 博多站地下（早開烏龍麵）": "無休（年末年始のみ）", "超商晨間補給（飯店周邊）": "無休（24 小時）", "太宰府天滿宮 學業御守": "太宰府天滿宮本宮無休（授與所時間依官網）", "太宰府天滿宮 梅守・夢守・仕事守": "太宰府天滿宮本宮無休（授與所時間依官網）", "竈門神社 勾玉御守（結緣）": "公休日未查證，出發前請查官方公告", "櫛田神社 御守・山笠太鼓破魔矢": "櫛田神社無休（授與所 9:00–17:00）", "追星・推し活名社備註（不在福岡）": "不在福岡，公休日未查證，出發前請查各社官方公告","高千穗峽＋阿蘇・草千里一日遊（2/22 全員已訂）": "高千穗峽遊船年中無休、草千里無固定公休日，2/22 出團不受週一休影響（增水・火口規制以當日公告為準）","高千穗峽・天岩戶・上色見一日遊（KKday 神話線）": "天岩戶・上色見熊野座神社公休日未查證，出發前請查官方公告","高千穗天照鐵道＋上色見一日遊（KKday 鐵道版）": "上色見熊野座神社公休日未查證，出發前請查官方公告","由布院之森列車＋湯布院＋別府地獄一日遊（Klook）": "別府地獄巡禮年中無休；湯之坪街道各店公休不同","太宰府・別府纜車・由布院一日遊（KKday）": "太宰府本宮無休（寶物殿週一休 2/22、菅公歷史館週二三休 2/23・2/24）；別府地獄年中無休","太宰府＋柳川：西鐵暢遊套票（自己去最划算）": "太宰府本宮無休（寶物殿週一休 2/22、菅公歷史館週二三休 2/23・2/24）；柳川遊船年中無休，本吉屋週一休 2/22、若松屋週三休 2/24","熊本城＋阿蘇＋南阿蘇鐵道一日遊（Klook）": "熊本城休園日僅 12/29，行程期間全開","阿蘇＋黑川溫泉／熊本城二選一日遊（KKday）": "熊本城休園日僅 12/29；黑川溫泉各旅館公休未查證，出發前請查官方公告","長崎一日遊：哥拉巴園＋中華街＋稻佐山（Klook／KKday 比較）": "哥拉巴園年中無休；原爆資料館休館日僅 12/29–12/31","北九州一日遊：唐戶市場＋門司港＋皿倉山夜景（Klook）": "唐戶市場週五至週日・祝日攤位最盛，平日去攤位少；門司港展望室年 4 回不定休、2 月未查證","糸島一日遊：白絲瀑布＋二見浦＋森林咖啡（KKday／Klook）": "白絲瀑布 12–3 月週三休園——2/24（三）去不了，糸島排其他天","福岡包車一日遊 10 小時": "依當日排的景點公休日為準，先對照總覽「行程期間公休提醒」","唐吉訶德（驚安殿堂）": "無固定公休日（依各分店公告，多數深夜營業）","Bic Camera": "無固定公休日（依各分店／所在設施公告）","松本清（マツモトキヨシ）": "無固定公休日（依各分店公告）","Yodobashi Camera": "年中無休（博多店）","SUNDRUG／鶴羽藥妝／大國藥妝": "無固定公休日（依各分店公告）","百貨公司旅客優待卡": "公休日未查證：各百貨 2027 年 2 月全館休館日未公布，出發前請查官方公告","BBB POTTERS（藥院）": "不定休（每月店休日在官網公布），出發前請查官方公告","MoMA Design Store 福岡": "不定休（依 ONE FUKUOKA BLDG. 休館日），出發前請查官方公告","中川政七商店 福岡天神店": "不定休（依 ONE FUKUOKA BLDG. 休館日），出發前請查官方公告","天神地下街平價雜貨（Natural Kitchen・salut!）": "依天神地下街休業日：每年 2 月有 1 天休業日、2027 年日期未公布，可能撞到行程任一天，出發前請查官方公告","3COINS+plus mina 天神店": "不定休（依 mina 天神休館日），出發前請查官方公告","Afternoon Tea LIVING 大丸福岡天神店": "公休日未查證：大丸全館休館日未公布，出發前請查官方公告","竹編・工藝小物（使用者推薦）": "公休日未查證：店名待使用者補上，補上後再查證，出發前請查官方公告","mina 天神（UNIQLO・GU）": "不定休（依 mina 天神休館日），出發前請查官方公告","BEAMS 福岡（PARCO 新館）": "不定休（依福岡 PARCO 休館日；PARCO 營業至 2027/2/28），出發前請查官方公告","UNITED ARROWS 福岡店（VIORO）": "不定休（依 VIORO 休館日），出發前請查官方公告","JOURNAL STANDARD 福岡店（PARCO）": "不定休（依福岡 PARCO 休館日；PARCO 營業至 2027/2/28），出發前請查官方公告","SHIPS アミュプラザ博多店": "不定休（依 JR 博多 City 休館日），出發前請查官方公告","TOMORROWLAND ソラリアプラザ店": "不定休（依 Solaria Plaza 休館日），出發前請查官方公告","大名巷弄獨立服飾選貨店": "無統一公休日，各店不同，出發前請查想去店家的官方公告","古着屋 JAM VINTAGE & SELECT 福岡店": "年中無休","西海岸 ANCHOR 大名店": "店休日僅元旦，行程期間全開","Ace in the Hole（大名）": "無休（年末年始例外）","AURA Clothing and Antiques（警固）": "不定休，出發前請查官方公告","TWOFACE FUKUOKA": "無固定公休日（每天營業）","alconne Fukuoka": "週二休——2/23（二・祝日）去不了，排其他天","TideMark（今泉）": "年中無休","Favol 天神店（24 小時無人古著）": "無休（24 小時無人營業）","皿倉山夜景（這次行程期間運休、去不了）": "每週二休（祝日除外）；2027/2/15–2/26 點檢整備全運休——這次行程 2/20–2/25 完全搭不了、山頂去不了","唐戶市場・活きいき馬関街": "馬関街僅週五・六・日・祝日舉辦——這趟 2/21（日）、2/23（二・祝日）有，週一・週三・週四去沒有屋台街","小倉城庭園": "年中無休","THE OUTLETS KITAKYUSHU": "年中無休（個別店鋪可能有店休日）","阿蘇中岳火山口": "無固定公休日，火口見學受噴火警戒與天候規制，出發前請查官方規制情報","大觀峰": "展望台無休；大觀峰茶店無休（年末年始時間可能調整）","水前寺成趣園": "年中無休","櫻之馬場城彩苑": "年末休館（12/29–12/31 前後，依官方公告），行程期間開館","黑川溫泉": "溫泉街無統一公休日，各旅館日歸入浴時間與休館不同，出發前請查官方公告","九州自然野生動物園 African Safari": "年中無休（颱風・積雪可能臨時休園）","宇佐神宮": "無休","九重夢大橋": "無休（強風・濃霧・大雪等惡天候可能入場限制）","久住花公園（冬季休園）": "冬季休園 12/1–2 月底——這次行程期間進不去","天安河原": "無休（河川增水時可能無法參拜）","高千穗天空小火車（あまてらす鐵道）": "每月第 3 個週四維修休園：2027 年 2 月第 3 個週四是 2/18，不在行程內；雨天可能休業","芥屋大門遊覽船（冬季運休）": "遊覽船 4–11 月運航、12–3 月運休——這次行程搭不了，公園步道全年可走","一蘭之森糸島店": "年中無休（可能臨時調整營業時間，出發前請查官方公告）","龍貓森林步道（糸島）": "無休（戶外步道）","眼鏡橋（長崎）": "無休（戶外景點）"};
/* 日系休閒品牌公休日（2026-12-11 對照官方店鋪檢索查證；商場內品牌多依設施休館日，2027 年 2 月休館日未公布者明寫出發前確認） */
Object.assign(CLOSED,{
 'LAKOLE キャナルシティ博多店':'無固定公休日，依 Canal City 博多休館日；2/20–2/25 行程期間原則全開，2027 年 2 月休館日出發前再確認官方公告',
 'niko and... キャナルシティ博多店':'無固定公休日，依 Canal City 博多休館日；2/20–2/25 行程期間原則全開，2027 年 2 月休館日出發前再確認官方公告',
 'HARE 福岡パルコ店':'無固定公休日，依福岡 PARCO 休館日；2/20–2/25 行程期間照常營業、2/25 還逛得到，PARCO 將於 2027/2/28 結束營業，這趟是最後一週',
 'HARE ソラリアプラザ店':'無固定公休日，依 Solaria Plaza 休館日；2/20–2/25 無撞休，2027 年 2 月休館日出發前再確認官方公告',
 'GLOBAL WORK キャナルシティ博多店':'無固定公休日，依 Canal City 博多休館日；2/20–2/25 行程期間原則全開，2027 年 2 月休館日出發前再確認官方公告',
 'LOWRYS FARM ソラリアプラザ店':'無固定公休日，依 Solaria Plaza 休館日；2/20–2/25 無撞休，2027 年 2 月休館日出發前再確認官方公告',
 'studio CLIP ゆめタウン博多店':'無固定公休日，依ゆめタウン博多休館日；營業時間說法不一，2/20–2/25 是否休業出發前再確認官方公告',
 'RAGEBLUE キャナルシティ博多店':'無固定公休日，依 Canal City 博多休館日；2/20–2/25 行程期間原則全開，2027 年 2 月休館日出發前再確認官方公告',
 'Heather ソラリアプラザ店':'無固定公休日，依 Solaria Plaza 休館日；2/20–2/25 無撞休，2027 年 2 月休館日出發前再確認官方公告',
 'JEANASIS ソラリアプラザ店':'無固定公休日，依 Solaria Plaza 休館日；2/20–2/25 無撞休，2027 年 2 月休館日出發前再確認官方公告',
 'AMERICAN HOLIC マークイズ福岡ももち店':'無固定公休日，依 MARK IS 福岡ももち休館日；2/20–2/25 是否休業出發前再確認官方公告',
 'apart by lowrys ソラリアプラザ店':'無固定公休日，依 Solaria Plaza 休館日；2/20–2/25 無撞休，2027 年 2 月休館日出發前再確認官方公告',
 'BAYFLOW ららぽーと福岡店':'無固定公休日，依ららぽーと福岡休館日；2027 年 2 月休館日未公布，出發前再確認官方公告',
 'URBAN RESEARCH 福岡パルコ店':'不定休（官方標示）；2/20–2/25 行程期間照常營業、2/25 還逛得到，PARCO 將於 2027/2/28 結束營業，這趟是最後一週，不定休日期出發前查官方公告',
 'URBAN RESEARCH アミュプラザ博多店':'不定休（官方標示）；2/20–2/25 是否休業未查證，出發前查官方公告',
 'URBAN RESEARCH DOORS ソラリアプラザ天神店':'不定休（官方標示）；2/20–2/25 是否休業未查證，出發前查官方公告',
 'SENSE OF PLACE 天神地下街店':'依天神地下街休業日：每年 2 月有 1 天休業日、2027 年日期未公布，可能撞到行程任一天，出發前請查官方公告',
 'KBF ソラリアプラザ福岡店':'不定休（官方標示）；2/20–2/25 是否休業未查證，出發前查官方公告',
 "FREAK'S STORE 福岡パルコ店":'無固定公休日，依福岡 PARCO 休館日；2/20–2/25 行程期間照常營業、2/25 還逛得到，PARCO 將於 2027/2/28 結束營業，這趟是最後一週',
 'AZUL by moussy ららぽーと福岡店':'無固定公休日，依ららぽーと福岡休館日；2027 年 2 月休館日未公布，出發前再確認官方公告',
 'moussy ソラリアプラザ店':'無固定公休日，依 Solaria Plaza 休館日；2/20–2/25 無撞休，2027 年 2 月休館日出發前再確認官方公告',
 'SLY ソラリアプラザ店':'無固定公休日，依 Solaria Plaza 休館日；2/20–2/25 無撞休，2027 年 2 月休館日出發前再確認官方公告',
 'WEGO 福岡パルコ店':'無固定公休日（官方標示，依福岡 PARCO 休館日）；2/20–2/25 行程期間照常營業、2/25 還逛得到，PARCO 將於 2027/2/28 結束營業，這趟是最後一週',
 'SUPER SPINNS 福岡パルコ店':'無固定公休日，依福岡 PARCO 休館日；2/20–2/25 行程期間照常營業、2/25 還逛得到，PARCO 將於 2027/2/28 結束營業，這趟是最後一週',
 'Green Parks ゆめタウン博多店':'無固定公休日，依ゆめタウン博多休館日；2/20–2/25 是否休業出發前再確認官方公告'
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
  var cls=(v.indexOf('未查證')>=0)?' unknown':(/^(無休|年中無休|無固定公休日|無統一公休日|無定休日|公園本身無休|街道無統一|城下町|櫻井神社無休|高千穗神社無休|櫛田神社無休|太宰府天滿宮本宮無休|休館日僅|定休日僅|店休日僅|園區休業僅|元湯無休|草千里|遊船年中無休|哥拉巴園年中無休|原爆|纜車年中無休|櫻島渡輪|境內無休|星野製茶園|アリタセラ|2 月開館|2026 年 11 月起無定休日|每月第 2 個週二休|每月第 3 個週一店休)/.test(v)?' open':'');
  return '<div class="closed'+cls+'"><b>公休日／休店日：</b>'+closedShort(v)+'</div>';
}
function spotCard(s){
  var MBSPOT={'太宰府天滿宮':'dazaifu','柳川遊船・鰻魚蒸籠飯':'yanagawa','糸島・櫻井二見浦':'itoshima','由布院・金鱗湖與湯之坪街道':'yufuin','別府地獄巡禮':'beppu','門司港懷舊區':'mojiko','熊本城':'kumamoto','高千穗峽':'takachiho','阿蘇・草千里':'aso'};
  var mbBtn=MBSPOT[s.n]?'<button type="button" class="btn sm" onclick="goMustBuy(\''+MBSPOT[s.n]+'\')">到此地必吃必買</button>':'';
  var cats=s.cats.map(function(c){return '<span class="tag">'+CATLABEL[c]+'</span>'}).join('');
  return '<article class="card"><div class="head"><h3>'+s.n+'</h3><span class="area">'+s.pref+'・'+s.area+'</span></div>'
   +'<div>'+(s.niche?'<span class="tag niche">小眾私房</span>':'')+cats+'</div>'
   +(s.warn?'<div class="note"><b>注意：</b>'+s.warn+'</div>':'')
   +'<p class="desc">'+brief(s.d)+'</p>'
   +closedHtml(s.n)
   +'<div class="trans">從博多：'+cleanNote(s.t)+'（約 '+s.mins+' 分）</div>'
   +'<div class="links">'+mbBtn+'<a class="btn sm ghost" target="_blank" rel="noopener" href="'+gDir(s.n+' '+s.pref)+'">Google 路線</a>'
   +'<a class="btn sm ghost" target="_blank" rel="noopener" href="'+gSearch(s.n+' '+s.pref+' 日本')+'">地圖位置</a></div></article>';
}
function foodCard(f){
  var badge=f.b100?'<span class="badge100">Tabelog '+f.b100+'</span> ':'';
  var score=f.score?' <span class="score">Tabelog '+f.score+'</span>':'';
  var cats=(f.cats||[f.cat]).join(',');
  var facts='';
  if(f.facts){facts='<div class="tour-facts">'+slimFacts(f.facts).map(function(x){return '<div class="tf"><b>'+x[0]+'：</b>'+x[1]+'</div>';}).join('')+'</div>';}
  return '<article class="card" data-cats="'+cats+'"><div class="head"><h3>'+f.n+'</h3><span class="area">'+f.area+'</span></div>'
   +'<div>'+badge+score+(f.animal?'<span class="tag">'+f.animal+'</span>':'')+(f.vtag?'<span class="tag">'+f.vtag+'</span>':'')+(f.fixed?'<span class="tag rose">全員固定</span>':'')+'</div>'
   +'<p class="desc">'+brief(f.d,!!f.facts)+'</p>'
   +closedHtml(f.n)
   +(f.must&&cleanNote(f.must)?'<div class="must">招牌：'+cleanNote(f.must)+'</div>':'')
   +facts
   +'<div class="trans">交通：'+cleanNote(f.t)+'（博多出發約 '+f.mins+' 分）</div>'
   +'<div class="links"><a class="btn sm ghost" target="_blank" rel="noopener" href="'+gDir(f.dir||(f.n+' 福岡'))+'">Google 路線</a>'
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
 {n:"Tully's Coffee 福岡",cat:'cafe',cats:['cafe','cafe_chain'],area:'博多・天神（多家分店）',mins:3,d:'已查證福岡有多家分店（官方店鋪頁）：離飯店最近的是 Canal City 博多店（住吉 1-2-25，8:00–21:00），就在飯店旁；博多マルイ店（博多駅中央街 9-1 的 1F）7:00–23:00，早出晚歸最方便；另有西鐵福岡天神站店（天神 2-11-3，8:00–21:00）與 &TEA 博多站 MING 店（9:00–21:00）。',must:'本日咖啡、季節限定拿鐵',t:'Canal City 店飯店步行約 3 分；博多マルイ店 JR 博多站直結'},
 {n:'Starbucks 星巴克 福岡',cat:'cafe',cats:['cafe','cafe_chain'],area:'博多・天神・太宰府',mins:8,d:'福岡分店很多，挑三家有特色的：太宰府天滿宮表參道店（太宰府市宰府 3-2-43，8:00–20:00）是隈研吾設計的木組建築，本身就是景點；JRJP 博多大樓店有 Reserve 吧台，能喝到限定豆的手沖；大濠公園店 7:00–21:00，可搭配晨間散步。',must:'太宰府店木組建築、Reserve 手沖',t:'太宰府店：西鐵太宰府站步行約 4 分；JRJP 店：博多站直結'},
 {n:'藍瓶咖啡 Blue Bottle 福岡天神カフェ',cat:'cafe',cats:['cafe','cafe_specialty','cafe_chain'],area:'天神・警固神社',mins:15,dir:'ブルーボトルコーヒー 福岡天神カフェ 天神2-2-20',d:'ブルーボトルコーヒー（Blue Bottle Coffee）的九州 1 號店，2024 年 2 月 9 日開幕，開在警固神社境內的社務所大樓 1 樓：大片落地窗正對神社庭園，戶外座位也面向神社，是很特別的「神社裡的咖啡廳」。空間設計以「Crossing」為概念，傳統與現代交錯；杯盤用鹿兒島陶器品牌 ONE KILN，還有和福岡麵包店 pain stock、OKUZOE SEIPAN 合作的限定菜單。早上 8 點就開，很適合當天神日的早餐起點。',must:'手沖單品、拿鐵，配 pain stock／OKUZOE SEIPAN 合作的限定麵包',facts:[['地址','中央區天神 2-2-20 警固神社社務所ビル 1 階'],['營業時間','每天 8:00–20:00'],['座位','店內 77 席、屋外 34 席；有 Wi-Fi'],['價格','手沖咖啡 ¥594 起、リエージュワッフル ¥641（福岡縣官方觀光網站 crossroadfukuoka 刊載，含稅）；拿鐵約 ¥690 起、手沖單一產區約 ¥750 起（同品牌 2026 年菜單參考價：博多店實拍手沖 ¥630 起／單一產區 ¥750 起、拿鐵 ¥690／單一產區 ¥810 起，兩店區間相近；2026/12/11 查證參考價，皆含稅，以現場／官網菜單為準，出發前再查）'],['排隊提醒','假日人很多要排隊；內用先拿入口的 RESERVED 牌佔位，再排隊點餐']],t:'西鐵福岡（天神）站步行約 1 分／地鐵天神南站步行約 3 分'},
 {n:'藍瓶咖啡 Blue Bottle 博多カフェ',cat:'cafe',cats:['cafe','cafe_specialty','cafe_chain'],area:'博多站前',mins:3,dir:'ブルーボトルコーヒー 博多カフェ 博多駅前3-1-1',d:'ブルーボトルコーヒー（Blue Bottle Coffee）的九州 2 號店，2026 年 7 月 21 日開幕，就在博多站前：概念是「一杯から広がるつながり」，有博多限定的菜單與商品。通勤、搭車前後最方便，住 Grand Prime、每天從博多出發的人最順路。',must:'博多限定的菜單與商品、手沖單品',facts:[['地址','博多區博多駅前 3-1-1 西日本シティビル 1F'],['營業時間','每天 8:00–20:00'],['座位','室內 91 席；有 Wi-Fi'],['付款','只收無現金支付（現金不可），記得帶信用卡或電子支付'],['價格','手沖 ¥630 起／單一產區 ¥750 起、拿鐵 ¥690／單一產區 ¥810 起、冷萃 ¥671、NOLA ¥671、明太子馬鈴薯吐司 ¥990（博多先行販售）、酪梨吐司 ¥990、早午餐盤 ¥1,650–¥1,870（2026 年 10 月店內實拍菜單，2026/12/11 查證參考價，皆含稅，以現場／官網菜單為準，出發前再查）'],['下午優惠','14:00 後點指定甜點加一杯飲料可折 ¥100']],t:'JR 博多站步行約 1–2 分'},
 {n:'FUGLEN FUKUOKA フグレン 福岡',cat:'cafe',cats:['cafe','cafe_specialty'],area:'博多站東',mins:5,dir:'FUGLEN FUKUOKA フグレン 福岡市博多区博多駅東1-18-33',kw:'FUGLEN フグレン Fuglen 挪威 北歐 奧斯陸 精品咖啡 手沖 雞尾酒 博多駅東',d:'挪威奧斯陸發源的精品咖啡九州第一號店：北歐老件家具空間，白天手沖、晚上變雞尾酒吧，博多站旁早上 7 點就開。',must:'手沖咖啡、夜間雞尾酒',facts:[['地址','博多區博多駅東 1-18-33 博多イーストテラス 1F'],['營業時間','週一至四 7:00–20:00、週五 7:00–22:00、週六日與祝日 8:00–22:00'],['夜間','週五至日與祝日 18:00–22:00 雞尾酒菜單'],['價格','約 ¥1,000–1,999／人，47 席']],t:'JR 博多站步行約 3 分'},
 {n:'FUGLEN KEYAKI DŌRI フグレン けやき通り',cat:'cafe',cats:['cafe','cafe_specialty'],area:'赤坂・櫻坂',mins:28,dir:'FUGLEN KEYAKI DORI フグレン 福岡市中央区赤坂3-10-38',kw:'FUGLEN フグレン Fuglen KEYAKI けやき通り 挪威 北歐 旗艦店 雞尾酒 赤坂 櫻坂',d:'FUGLEN 福岡旗艦店：咖啡、雞尾酒與挪威老件家具一次滿足，週三至六開到半夜 12 點。',must:'手沖咖啡、夜間雞尾酒、挪威老件家具',facts:[['地址','中央區赤坂 3-10-38'],['營業時間','週日至二 7:00–22:00、週三至六 7:00–24:00']],t:'地鐵七隈線櫻坂站步行約 9 分'},
 {n:'Komeda 珈琲店 コメダ',cat:'cafe',cats:['cafe','cafe_chain','cafe_kissaten'],area:'博多站周邊',mins:8,d:'名古屋發祥的老牌連鎖喫茶，以「點飲料送早餐吐司」聞名：11:00 前點飲料就附烤吐司。博多巴士總站店（博多巴士轉運站 3F）7:00–23:00；博多 Riverain 店（下川端町 3-1 的 B2F）7:00–21:00、共 94 席，沙發座寬敞。',must:'早餐時段點飲料送吐司、冰與火（シロノワール）',t:'博多站步行約 3 分（巴士總站店）；Riverain 店地鐵中洲川端站直結'},
 {n:'カフェ ブラジレイロ（福岡最古喫茶）',cat:'cafe',cats:['cafe','cafe_kissaten'],area:'博多・店屋町',mins:12,d:'1934 年創業、福岡現存最古老的喫茶店，自家烘焙咖啡配懷舊洋食。博多區店屋町 1-20，營業 10:00–19:00（最後點餐 18:30），週日與國定假日休——注意這趟 2/21（日）與 2/23（祝日）都吃不到。共 52 席，想體驗老派喫茶文化選這家。',must:'每日限量 15 份的橄欖球形炸肉排（要先預約）、自家烘焙咖啡',t:'地鐵吳服町站步行約 2–3 分'}
);
/* ---------- 動物咖啡廳（2026-12-11 查證：各店官網與店鋪資訊；價格為查證當下參考價，以現場／官網為準） ---------- */
FOODS.push(
 {n:'Neko Cafe Keurig 大名店',cat:'animal_cat',cats:['cafe','animal','animal_cat'],animal:'貓・保護貓',area:'天神・大名',mins:16,dir:'Neko Cafe Keurig 福岡市中央区大名1-10-15',kw:'貓咖 貓咖啡 保護貓 neko cafe 猫カフェ キューリグ',d:'福岡第一家保護貓咖啡廳，2008 年開幕，店內約 30 隻貓，都是等待領養的保護貓——來跟貓玩、喝杯飲料，也是在支持領養。氣氛安靜放鬆，是三家貓咖裡最在地的一家。',facts:[['動物','貓（保護貓，約 30 隻）'],['地址','中央區大名 1-10-15 WATT ビル 1F'],['營業時間','12:00–21:00'],['價格','以官網／現場價目為準（出發前先查）'],['預約','建議出發前先看官網或電話確認，週末與假日容易客滿'],['年齡限制','以官網公告為準']],t:'地鐵天神站／西鐵福岡（天神）站步行約 6 分'},
 {n:'Cat Cafe MOCHA 天神大名店',cat:'animal_cat',cats:['cafe','animal','animal_cat'],animal:'貓',area:'天神・大名',mins:16,dir:'Cat Cafe MOCHA 天神大名店 福岡市中央区大名1-12-6',kw:'貓咖 貓咖啡 mocha 猫カフェ モカ',d:'全國連鎖的人氣貓咖，空間明亮、貓的數量多，還有餵食體驗時段。第一次去貓咖想選不會踩雷的，連鎖店最穩。',facts:[['動物','貓'],['地址','中央區大名 1-12-6 NEO 大名ビル 3F'],['營業時間','10:00–20:00'],['價格','平日 30 分 ¥950 起、假日 ¥1,100 起（2026/12/11 查證參考價，以現場／官網為準）'],['預約','可先查官網預約'],['年齡限制','6 歲以上才能入場']],t:'地鐵天神站／西鐵福岡（天神）站步行約 5 分'},
 {n:'Neko Cafe Keurig 天神 LOFT 店',cat:'animal_cat',cats:['cafe','animal','animal_cat'],animal:'貓・保護貓',area:'今泉・天神 LOFT',mins:17,dir:'Neko Cafe Keurig ロフト 福岡 今泉1-22-21',kw:'貓咖 貓咖啡 保護貓 neko cafe loft 猫カフェ キューリグ',d:'Keurig 的第二家店，開在天神 LOFT（今泉）裡面：逛完 LOFT 直接跟保護貓玩，最適合排在天神逛街日順路去。',facts:[['動物','貓（保護貓）'],['地址','中央區今泉 1-22-21（天神 LOFT 內）'],['營業時間','11:00–20:00'],['價格','30 分 ¥1,050 起（2026/12/11 查證參考價，以現場／官網為準）'],['預約','建議先查官網或電話確認'],['年齡限制','以官網公告為準']],t:'地鐵天神南站步行約 4 分'},
 {n:'Samoyed Park 福岡天神店',cat:'animal_dog',cats:['cafe','animal','animal_dog'],animal:'狗・薩摩耶',area:'今泉',mins:17,dir:'Samoyed Park 福岡天神店 今泉2-5-23',kw:'狗咖 狗咖啡 薩摩耶 samoyed サモエド 犬カフェ',d:'整間店都是雪白蓬鬆的薩摩耶，療癒感滿點，是福岡近期最紅的狗咖之一。可以近距離摸狗、拍照，人氣很高，週末常要排隊。',facts:[['動物','狗（薩摩耶）'],['地址','中央區今泉 2-5-23'],['營業時間','10:00–19:00'],['價格','30 分 ¥1,200 起（2026/12/11 查證參考價，以現場／官網為準）'],['預約','建議先查官網預約方式，週末先約先贏'],['年齡限制','以官網公告為準']],t:'地鐵天神南站步行約 6 分'},
 {n:'moffle 福岡天神店',cat:'animal_dog',cats:['cafe','animal','animal_dog'],animal:'狗・大型犬',area:'天神',mins:15,dir:'moffle 福岡天神店 天神3-16-15',kw:'狗咖 狗咖啡 大型犬 moffle 犬カフェ',d:'主打大型犬的狗咖：黃金獵犬、拉布拉多等大狗狗陪你玩，跟小型犬咖啡廳是完全不同的迫力與療癒感。喜歡大狗的人會想待久一點。',facts:[['動物','狗（大型犬）'],['地址','中央區天神 3-16-15 サンヨービル 1–2F'],['營業時間','10:00–18:00（週一公休）'],['價格','平日 ¥2,500、假日 ¥2,900（2026/12/11 查證參考價，以現場／官網為準）'],['預約','建議先查官網預約；週一公休，去不了，排其他天'],['年齡限制','以官網公告為準']],t:'地鐵天神站步行約 3 分'},
 {n:'Bichon Frise Island 福岡大名店',cat:'animal_dog',cats:['cafe','animal','animal_dog'],animal:'狗・比熊犬',area:'天神・大名',mins:16,dir:'Bichon Frise Island 福岡大名店 大名1-13-15',kw:'狗咖 狗咖啡 比熊 bichon ビション 犬カフェ',d:'整間店都是棉花糖一樣蓬鬆的比熊犬，像走進一座白色小狗島。喜歡小型犬、想拍可愛照片的人選這家。',facts:[['動物','狗（比熊犬）'],['地址','中央區大名 1-13-15'],['營業時間','以官網公告為準（出發前先查）'],['價格','以官網／現場價目為準'],['預約','建議先查官網或電話預約'],['年齡限制','以官網公告為準']],t:'地鐵天神站／西鐵福岡（天神）站步行約 6 分'},
 {n:'ANELLA CAFE 福岡大濠店',cat:'animal_dog',cats:['cafe','animal','animal_dog','animal_cat'],animal:'狗・貓（保護犬貓）',area:'大濠・大手門',mins:20,dir:'ANELLA CAFE 福岡大濠店 大手門3-14-21',kw:'狗咖 貓咖 保護犬 保護貓 anella 犬カフェ 猫カフェ',d:'以保護犬貓為主題的咖啡廳，就在大濠公園旁邊：來店消費就是支持保護動物，還有機會遇到正在等家的狗狗與貓咪。可以跟大濠公園散步排同一段。',facts:[['動物','狗・貓（保護犬貓）'],['地址','中央區大手門 3-14-21'],['營業時間','以官網公告為準（出發前先查）'],['價格','以官網／現場價目為準'],['預約','建議先查官網或電話確認'],['年齡限制','以官網公告為準']],t:'地鐵大濠公園站步行約 5 分'},
 {n:'mipig cafe 福岡天神店',cat:'animal_pig',cats:['cafe','animal','animal_pig'],animal:'小豬・微型豬',area:'天神・大名',mins:16,dir:'mipig cafe 福岡 大名2-1-18',kw:'小豬 微型豬 mipig マイピッグ マイクロブタ ブタカフェ pig',d:'日本第一家微型豬咖啡廳：小豬會自己跑來窩在你腿上睡覺，可愛到犯規。採事前網路預約制，沒預約通常進不去，想去請提早在官網訂位。備案：同品牌 AEON Mall 福岡店（10:30–20:00），天神店排不下時可考慮。',facts:[['動物','小豬（微型豬）'],['地址','中央區大名 2-1-18 BROOM 福岡 5F-C'],['營業時間','10:00–18:00'],['價格','一般 25 分 ¥1,760、55 分 ¥2,310（2026/12/11 查證參考價，以現場／官網為準）'],['預約','事前網路預約制：請先在官網訂好時段'],['年齡限制','以官網公告為準'],['重要提醒','入場前 2 日內到過非洲豬瘟疫區國家、或接觸過其他豬隻的人不能入場——請把 mipig 排在行程第 3 天之後，不要排在剛抵達的前兩天']],t:'地鐵天神站／西鐵福岡（天神）站步行約 5 分'},
 {n:'ふくろうのいるカフェ天神',cat:'animal_owl',cats:['cafe','animal','animal_owl'],animal:'貓頭鷹・刺蝟',area:'今泉',mins:17,dir:'ふくろうのいるカフェ天神 今泉1-13-31',kw:'貓頭鷹 刺蝟 蜜熊 ふくろう owl hedgehog フクロウ ハリネズミ',d:'可以近距離摸貓頭鷹、把刺蝟抱在手心，還有蜜熊等少見的小動物，是這頁最特殊的一家。店很小、氣氛安靜，想去請先預約。',facts:[['動物','貓頭鷹、刺蝟、蜜熊等'],['地址','中央區今泉 1-13-31 プロスペリタ今泉テラス 3F'],['營業時間','平日 13:00–17:00、假日 11:00–17:00'],['價格','50 分 ¥1,980 起（2026/12/11 查證參考價，以現場／官網為準）'],['預約','座位只有 3–5 桌，強烈建議先預約'],['年齡限制','以官網公告為準'],['店內規則','禁止香水入場、禁止對動物開閃光燈；進場先消毒雙手，抱刺蝟、摸貓頭鷹都要聽店員指示']],t:'地鐵天神南站步行約 5 分'}
);
/* ---------- 素食友善（2026-12-11 查證：各店官網與店鋪資訊；價格為查證當下參考價，以現場／官網為準） ---------- */
FOODS.push(
 {n:'Vegan Ramen YADOKARI',cat:'veg_vegan',cats:['veg','veg_vegan','veg_gokun','veg_lacto'],vtag:'全素・無五辛',area:'平尾',mins:22,dir:'Vegan Ramen YADOKARI 平尾3-22-3',kw:'素食 拉麵 vegan yadokari ベジタリアン ヴィーガン ラーメン',d:'博多風全素拉麵專門店：湯頭做成博多拉麵的風格，卻完全不用動物性食材、也不用五辛。除了拉麵，還有素壽司、素炸牡蠣、素唐揚與抹茶豆腐提拉米蘇，是素食者這趟最值得專程去的一家。',facts:[['素食類型','全素 Vegan、無五辛'],['代表菜','博多風全素拉麵、擔擔麵、辣番茄拉麵（另有素壽司、素炸牡蠣、素唐揚、抹茶豆腐提拉米蘇）'],['地址','中央區平尾 3-22-3 平丘ビル 2F'],['營業時間','10:00–15:00（週日公休）'],['價格','單品拉麵 ¥1,400 起、套餐約 ¥3,800（2026/12/11 查證參考價，以現場／官網為準）'],['預約','座位只有十幾個、店主一人掌廚，建議先在 IG 預約']],t:'西鐵平尾站步行約 5 分'},
 {n:'BUGORO ALL VEGAN',cat:'veg_vegan',cats:['veg','veg_vegan','veg_gokun','veg_lacto'],vtag:'全素・可去五辛',area:'博多・住吉',mins:8,dir:'BUGORO ALL VEGAN 住吉4-27-15',kw:'素食 拉麵 vegan bugoro ベジタリアン ヴィーガン',d:'離飯店最近的全素拉麵店，就在住吉：博多風素拉麵與素擔擔麵是招牌，還可以跟店家說去五辛。店很小、出餐慢，時間要抓鬆一點，趕行程的日子不要排。',facts:[['素食類型','全素 Vegan（可去五辛，點餐時先說）'],['代表菜','博多風素拉麵、素擔擔麵'],['地址','博多區住吉 4-27-15'],['營業時間','週三至週五 18:00–21:30、週六日 11:00–21:30（週一、週二公休）'],['價格','博多風素拉麵 ¥1,650、素擔擔麵 ¥1,760、套餐一人約 ¥3,500（含拉麵、甜點、飲料）（2026/12/11 查證參考價，以現場／官網為準）'],['預約','建議出發前先查 IG／官網，確認營業時間與預約方式']],t:'博多站步行約 10 分'},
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
 {n:'Land Bageri（明治公園麵包店）',cat:'dessert_bread_pancake',cats:['dessert_bread_pancake'],area:'博多站前・明治公園',mins:7,dir:'Land Bageri 博多駅前3-24-3 明治公園',kw:'land bageri ランドバゲリ 麵包 パン パンストック pain stock 明治公園 新開店',d:'和 GABBI 同在明治公園店舗棟的麵包店，由福岡麵包天花板 pain stock 的平山主廚監修，洞窟風店內陳列 50–60 種麵包：白天是麵包店（8:00–16:00），晚上變身麵包小酒館（17:00–23:00）。注意週一公休——這趟 2/22（一）去不了，排其他天。',must:'pain stock 監修的招牌麵包（品項依當日出爐為準）、晚上小酒館的麵包配葡萄酒',facts:[['地址','博多區博多駅前 3-24-3 明治公園店舗棟 1F'],['營業時間','麵包 8:00–16:00、小酒館 17:00–23:00（L.O. 食物 22:00／飲料 22:30）；週一公休（2026/12/11 查證官網，出發前再確認）'],['價格','麵包時段一人約 ¥1,500、小酒館約 ¥4,000（官網刊載平均預算，查證當下參考）']],t:'JR 博多站博多口步行約 4 分'},
 {n:'麺屋兼虎 天神本店',cat:'ramen',cats:['ramen'],area:'天神・渡邊通',mins:16,dir:'麺屋兼虎 天神本店 渡辺通4-9-18',kw:'兼虎 けんとら kanetora 沾麵 つけ麺 天神本店',d:'福岡濃厚豚骨魚介沾麵的代表「麺屋兼虎」的本店（博多 DEITOS 店已收錄在本頁，這家是天神本店，別搞混）。豚骨、雞骨、蔬菜與魚介長時間熬煮的沾汁配粗麵，麵量並盛 200g、中盛 300g 同價。店面小、開店前就有人龍，是排隊常態店。',must:'濃厚沾麵、辛辛沾麵（辣度可選）',facts:[['地址','中央區渡辺通 4-9-18 福酒ビル 1F（天神 LOFT 旁）'],['營業時間','平日 10:00–22:00、土日祝 9:45–22:00、無休（2026/12/11 查證官網，出發前再確認）'],['價格','濃厚つけ麺 ¥1,300 起（查證當下參考價，以現場食券機為準）']],t:'地鐵天神南站步行約 3 分／西鐵福岡（天神）站步行約 3 分'},
 {n:'一蘭 太宰府参道店（合格拉麵）',cat:'ramen',cats:['ramen'],area:'太宰府天滿宮表參道',mins:45,dir:'一蘭 太宰府参道店 太宰府市宰府2-6-2',kw:'一蘭 太宰府 合格拉麵 合格ラーメン 五角碗 ごうかく ichiran',d:'全世界只有這一家的一蘭限定店：拉麵用五角形「合格碗」上桌（五角＝合格的日文諧音），碗底有「決定」二字、麵條是通常 2 倍長的 59cm「合格麵」，連椅子都是五角形。2/25 去太宰府參加梅花祭時順路吃，給團裡的考生、研究生討個好彩頭。',must:'太宰府参道店限定「合格ラーメン」（天然豚骨）',facts:[['地址','太宰府市宰府 2-6-2（太宰府天滿宮表參道）'],['營業時間','9:00–19:00（L.O. 18:45）前後、年中無休（2026/12/11 查證官網，實際以官網當日公告為準）'],['座位','味集中吧台 16 席'],['價格','合格ラーメン以現場食券機為準（出發前再確認官網）']],t:'西鐵太宰府站步行約 1 分；博多出發先到天神轉西鐵'},
 {n:'博多水炊き とり田 博多本店',cat:'nabe',cats:['nabe'],area:'川端・博多座旁',mins:12,dir:'とり田 博多本店 下川端町10-5',kw:'とり田 toriden 水炊き 水炊鍋 みずたき',d:'水炊鍋名店「とり田」的博多本店（和已收錄的華味鳥是不同店家）：用整隻雞熬的白濁湯頭是招牌，2 樓有可容納 60 人的大廣間與包廂。午餐時段有較划算的套餐，想正式吃一餐水炊き選這家。',must:'博多水炊き、午餐水炊き套餐、胡麻鯖',facts:[['地址','博多區下川端町 10-5 博多麹屋番ビル 1F'],['營業時間','平日 11:30–16:00／17:00–23:00、土日祝 11:30–23:00（L.O. 22:00），不定休（2026/12/11 查證官網，出發前再確認）'],['價格','午餐套餐約 ¥1,980 起（依當期菜單）；晚餐水炊き一人前約 ¥5,500、套餐 ¥7,700 起（查證當下參考價，以官網菜單為準）']],t:'地鐵中洲川端站步行約 5 分'}
);
/* ---------- 平價大份量・學生食堂（2026-12-11 查證：中京電視「オモウマい店」官方播出頁＋各店公開資訊；價格多為播出／取材當年價，出發前再確認） ---------- */
Object.assign(CLOSED,{
"大和家 YAMATO 魂":"週日＋每月第 2 個週一休——2/21（日）去不了，2/22（一）有開（2027 年 2 月第 2 個週一是 2/8，不在行程內）",
"麺やおの食堂":"週日休——2/21（日）去不了，排其他天",
"博多ラーメン 松尾商店":"不定休（另有週三休的說法，來源衝突），出發前請查官方公告／IG",
"王餃子（中洲）":"週日・祝日休——2/21（日）、2/23（二・祝日）去不了，排其他天晚上",
"中華料理 知味観":"週二＋隔週週一休——2/23（二・祝日）去不了；2/22（一）是否為隔週休未查證，出發前請查官方公告",
"魁龍 博多本店":"無休（湯頭賣完就收）",
"ラーメンファミリー":"週日休——2/21（日）去不了，排其他天",
"屋台まみちゃん":"週日＋雨天休——2/21（日）去不了，下雨天也可能不出攤，出發前請查官方公告",
"ミスタージョージ 空港店":"年中無休",
"北キツネの大好物 福岡タワー店":"週三休——2/24（三）去不了，排其他天",
"とんとん義太郎":"午餐僅週一至週五供應——2/20（六）、2/21（日）沒有午餐，2/22、2/24、2/25 有午餐，2/23（祝日）午餐是否供應未查證，出發前請查官方公告",
"気分上々":"週日休——2/21（日）去不了；午餐僅平日與祝日，2/20（六）只有晚餐，2/23（祝日）有午餐",
"お茶の間食堂 喰い気配":"無休",
"串揚げ角打ち しらすくじら":"不定休，出發前請查官方公告",
"喫茶・お食事の店 ふじ":"週日・祝日休——2/21（日）、2/23（二・祝日）去不了，排平日或 2/20（六）",
"365日暮らしを遊ぶ文具&雑貨店 福岡周船寺店":"店休日僅 12/31、1/1（另有不定休），2/20–2/25 原則全開，出發前請查官方公告",
"Standard Products 博多バスターミナル店":"無休（依博多巴士總站營業日）",
"じぇいず J's style & living（大名）":"公休日未查證：2019 年節目播出時週三休，2026 年現行營業狀態未查證，出發前請查官方公告（若仍週三休，2/24 去不了）",
"大名・赤坂巷弄散步":"無統一公休日，各小店不同，出發前請查想去店家的官方公告",
"POETRY READING":"週日・週一休——2/21（日）、2/22（一）去不了，排 2/20 或 2/23–2/25",
"JIVE CLASSICS":"公休日未查證：僅聚合網站寫週二・週三休，未經官方確認，出發前請查官方公告（若屬實，2/23、2/24 去不了）"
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
document.getElementById('foodCards').innerHTML=FOODS.map(foodCard).join('');

/* ---------- 一日遊・旅行團（2026-12-11 查證 Klook／KKday 商品頁；價格以下訂頁為準） ---------- */
var TOURLABEL={takachiho:'高千穗＋阿蘇',yufuin:'由布院＋別府',dazaifu:'太宰府＋柳川',kumamoto:'熊本＋阿蘇・黑川',nagasaki:'長崎',kitakyushu:'北九州・門司港',itoshima:'糸島',charter:'包車'};
var TOURS=[
 {n:'高千穗峽＋阿蘇・草千里一日遊（2/22 全員已訂）',route:'takachiho',area:'福岡出發・宮崎／熊本',price:'NT$1,456 起／人',platform:'Klook',d:'這就是 2/22 全員固定行程的那一團，不用再訂。阿蘇中嶽、草千里與高千穗峽一次串完，是整趟最經典的山線。Klook 頁面目前公告：阿蘇火山口因事故暫停開放時改往上色見熊野座神社，出發前請再看訂單頁公告。',stops:'阿蘇山／上色見熊野座神社（約 30 分）→ 草千里（約 1 小時，午餐）→ 高千穗峽（約 1 小時）',meet:'07:50 集合、08:00 出發：羅森 福岡東方飯店前（博多站筑紫口）；約 18:00 回博多站筑紫口',lang:'中文／英語導遊',transport:'含遊船選項：有「含遊船拼船／獨享」與「不含遊船」方案，遊船約 ¥4,100–5,100／艘依方案；不含列車',guarantee:'1 人成行、立即確認',cancel:'出發前 24 小時前可免費取消（依訂單方案）',fit:'第一次去高千穗、想一天看火山＋草原＋峽谷的人',unfit:'嚴重暈車、行動不便（峽谷階梯多）的人請先評估',links:[{label:'Klook 訂單／行程頁（已訂這團）',url:'https://www.klook.com/zh-TW/activity/141664-mt-aso-kusasenrigahama-takachiho-gorge-takachiho-river-boat-ride-tour/?dd_referrer='}]},
 {n:'高千穗峽・天岩戶・上色見一日遊（KKday 神話線）',route:'takachiho',area:'福岡出發・宮崎／熊本',price:'NT$1,432–2,863／人',platform:'KKday',d:'KKday 同路線的對照版，重點放在神話：上色見熊野座神社、高千穗峽、高千穗神社。注意 KKday 頁面公告：自 2026/11/30 起因土砂崩塌，天岩戶神社・天安河原暫改高千穗神社，恢復前以下訂頁公告為準。與已訂的 Klook 團路線重疊，只作備案，不要重複訂。',stops:'上色見熊野座神社（約 50 分）→ 高千穗峽（約 2 小時，含午餐）→ 高千穗神社（約 50 分，原天岩戶替代）',meet:'07:50 集合、08:00 出發：JR 博多站筑紫口 Oriental Hotel 一樓 LAWSON 前；約 18:00 回博多站筑紫口',lang:'中文／英文／日文導覽（領隊中文＋日文）',transport:'不含遊船：高千穗遊船需自行預約且停留時間內不一定來得及，商品頁明示不建議加購；不含列車',guarantee:'最少 6 人成團，未成團於出發前 4 天 Email 通知',cancel:'出發前 4 天前免費取消；2–3 天前收 50%；0–1 天不可取消',fit:'想多看神社神話、Klook 滿團時的備案',unfit:'一定要划高千穗船的人（這團不含船且時間緊）',links:[{label:'KKday 高千穗團（商品 32511）',url:'https://www.kkday.com/zh-tw/product/32511-kyushu-chinese-guided-day-tour-from-fukuoka-takachiho-gorge-kamishikimi-kumanoimasu-shrine-amanoiwato-shrine?cid=4353'}]},
 {n:'高千穗天照鐵道＋上色見一日遊（KKday 鐵道版）',route:'takachiho',area:'福岡出發・宮崎／熊本',price:'NT$2,846／人',platform:'KKday',d:'想搭高千穗天照鐵道 Grand Super Kart 的人選這團：從舊鐵橋上俯瞰峽谷，個人很難訂。含田樂午餐與上色見熊野座神社，行程比經典版更長（約 11.5 小時）。',stops:'高千穗天照鐵道（約 30 分）→ 高千穗峽・荒立神社 → 高森田樂午餐 → 上色見熊野座神社',meet:'博多出發（集合時間與地點以下訂頁與行前通知為準，請提前 10 分鐘到）',lang:'英文／日文／韓文／中文導覽（商品頁註明當日可能僅日語導覽，下訂前先向客服確認）',transport:'含列車：高千穗天照鐵道 Super Kart 已含；不含高千穗遊船（停留長但商品頁註明無法登船）',guarantee:'最少 20 人成團，未成團於出發前 10 天 Email 通知',cancel:'出發前 11 天前可免費取消（依商品頁）',fit:'鐵道迷、想拍鐵橋峽谷、能接受長天行程的人',unfit:'怕高（鐵橋高約 105 公尺）、想划船的人',links:[{label:'KKday 天照鐵道團（商品 284498）',url:'https://www.kkday.com/zh-tw/product/284498?srsltid=AY6E96022ZjVetH3DW9CviuNKl2bTtj5YAU4D-MOtyy2qp2sFvy--oQG'}]},
 {n:'由布院之森列車＋湯布院＋別府地獄一日遊（Klook）',route:'yufuin',area:'福岡出發・大分',price:'NT$1,456 起／人',platform:'Klook',d:'由布院人氣第一團，有 A／B 兩線：A 線含由布院之森列車體驗＋海地獄，B 線走別府六大美景。湯布院停留約 2 小時 20 分，時間算充足。選線時先看清楚有沒有含列車，不要訂錯。',stops:'如意輪寺（青蛙寺，約 40 分）→ 由布岳登山口（車覽）→ 湯布院小鎮・湯之坪街道（約 2 小時 20 分）→ 金鱗湖（約 20 分）→ 海地獄（約 30 分）→ 灶地獄（約 30 分）',meet:'08:30 集合：羅森 福岡東方飯店前，找 JRT 導遊旗，提前 10 分鐘到；約 18:30 回同一地點',lang:'中文／英語導遊，另有粵語導遊方案（B 線）',transport:'含列車選項：A 線含由布院之森列車體驗；含海地獄＋灶地獄門票（各 ¥500）；不含遊船',guarantee:'1 人成行、立即確認',cancel:'出發前 24 小時前可免費取消',fit:'鐵道迷、第一次去由布院＋別府想一次打卡的人',unfit:'想在由布院慢慢泡湯住一晚的人（一日遊停留有限）',links:[{label:'Klook 由布院之森團（活動 95611）',url:'https://www.klook.com/zh-TW/activity/95611-beppu-onsen-yufuin-one-day-tour-fukuoka/?clickId=2800561268&spm=SearchResult.SearchResult_LIST'}]},
 {n:'太宰府・別府纜車・由布院一日遊（KKday）',route:'yufuin',area:'福岡出發・大分／福岡',price:'NT$1,465–3,402／人',platform:'KKday',d:'KKday 版走法不同：先太宰府，再別府空中纜車登鶴見岳，最後由布院。回程可選巴士，或加選由布院之森列車自行回博多（導遊不陪搭，會交票並指路）。另可加選和服／浴衣在由布院散步。',stops:'太宰府天滿宮 → 別府空中纜車（自費，停駛改海地獄）→ 由布院湯之坪街道＋金鱗湖（約 2 小時）',meet:'博多站出發（集合時間以下訂頁為準，約早上出發、行程約 9 小時）',lang:'中文／英文／日文導覽（依方案）',transport:'列車為加選：回程由布院之森 15:56 或 17:17 班次，座位有限不保證連坐；纜車票自費；不含遊船',guarantee:'散客拼團，訂購後 1 天內確認（成團人數以下訂頁為準）',cancel:'出發前 4 天前可免費取消',fit:'想同天加太宰府、想搭纜車看別府灣的人',unfit:'不想自費項目太多的人（纜車、門票多為自費，先算總價）',links:[{label:'KKday 由布院別府團（商品 248949）',url:'https://www.kkday.com/zh-tw/product/248949-fukuoka-dazaifu-yufuin-tour-japan?cid=7725&ud1=EM&ud2=brand&ud3=sa&ud4=tw&ud5=20734349279'},{label:'KKday 另一由布院團（商品 21862）',url:'https://www.kkday.com/zh-tw/product/21862-kyushu-day-tour-in-oita-beppu-ropeway-kama-jigoku-yufuin-town-dazaifu-tenmangu-shrine?cid=16758'}]},
 {n:'太宰府＋柳川：西鐵暢遊套票（自己去最划算）',route:'dazaifu',area:'天神出發・福岡近郊',price:'NT$785／人',platform:'KKday 票券',d:'這不是跟團，是自助套票，也是本頁最推薦的太宰府玩法：西鐵往返車票＋柳川遊船＋梅枝餅兌換券三合一，比分開買便宜，時間自己決定。套票自使用日起 2 日內有效，也能拆成兩天慢慢玩。',stops:'西鐵天神／藥院 → 太宰府天滿宮（表參道、梅枝餅）⇄ 西鐵柳川 → 柳川遊船（約 60–70 分）＋鰻魚蒸籠飯',meet:'無集合：到西鐵福岡（天神）站事務室／三越口或藥院站中央閘口兌換實體票後自行出發',lang:'無導遊（自助）；車站與遊船處有中文指引',transport:'含遊船：柳川遊船券已含（限柳川觀光開發的船）；含西鐵觀光列車「旅人」「水都」免加價免預約（班次有限）',guarantee:'非跟團，無成團問題；即買即用，電子憑證寄 Email',cancel:'電子票券，開票後 30 日內須兌換；取消規則以下訂頁為準',fit:'所有人，尤其想省錢、想自己控制停留時間的人',unfit:'完全不想查電車時刻、需要有人全程帶的人（改選包車）',links:[{label:'KKday 太宰府柳川套票（商品 21437）',url:'https://www.kkday.com/zh-tw/product/21437-japan-kyushu-tickets-dazaifu-yanagawa-tour-package?cid=2290'}]},
 {n:'熊本城＋阿蘇＋南阿蘇鐵道一日遊（Klook）',route:'kumamoto',area:'福岡出發・熊本',price:'NT$1,436 起／人',platform:'Klook',d:'一天同時拿下熊本城與阿蘇的團：搭南阿蘇鐵道看山麓田園，再去草千里，最後熊本城。阿蘇火山口目前關閉時改延長草千里時間，以下訂頁公告為準。車程長（單程約 2.5 小時）要有心理準備。',stops:'南阿蘇鐵道（立野→白川水源站）→ 阿蘇火山／草千里 → 熊本城',meet:'福岡出發，集合地點與時間依行前一天 16:00–22:00 寄送的 Email 為準，請提前到',lang:'中文／英語／日語／韓語（依方案分車）',transport:'含列車：南阿蘇鐵道已含；不含遊船；熊本城等門票依方案（下訂前看費用包含）',guarantee:'湊團導覽（成團人數以下訂頁為準）',cancel:'依方案，遲到不退款；免費取消期限以下訂頁為準',fit:'想一次收集熊本城＋阿蘇、喜歡特色列車的人',unfit:'怕長車程的人；只想專心玩熊本市區的人（改搭新幹線自助）',links:[{label:'Klook 熊本阿蘇團（活動 155566）',url:'https://www.klook.com/zh-TW/activity/155566-popular-choice-fukuoka-or-kumamoto-boarding-kyushu-kumamoto-aso-o/'}]},
 {n:'阿蘇＋黑川溫泉／熊本城二選一日遊（KKday）',route:'kumamoto',area:'福岡出發・熊本',price:'NT$1,432–2,045／人',platform:'KKday',d:'KKday 專屬團，一次給兩種結尾：A 方案去熊本城，B 方案去黑川溫泉散策。兩案都有南阿蘇鐵道、阿蘇火山與草千里。想泡溫泉街氣氛選 B，想看名城選 A，下訂時別選錯方案。',stops:'南阿蘇鐵道 → 阿蘇火山・草千里 → A：熊本城／B：黑川溫泉（自由散策，泡湯自費）',meet:'博多站出發，行程約 10 小時（集合時間以下訂頁與行前通知為準）',lang:'中文／英文／日文／韓文導覽',transport:'含列車：南阿蘇鐵道已含；黑川泡湯費自理；不含遊船',guarantee:'1 人成團（商品頁標示）',cancel:'出發前 4 天前可免費取消',fit:'想去黑川溫泉但不想住一晚、或想 A／B 二選一的人',unfit:'呼吸道疾病者不適合近阿蘇火山口（商品頁明示）；黑川只散策不過癮想住一晚的人',links:[{label:'KKday 阿蘇黑川／熊本城團（商品 175701）',url:'https://www.kkday.com/zh-tw/product/175701-kyushu-day-tour-aso-nakadake-volcano-kusasenri-kumamoto-castle-kurokawa-onsen-hakata-japan'}]},
 {n:'長崎一日遊：哥拉巴園＋中華街＋稻佐山（Klook／KKday 比較）',route:'nagasaki',area:'福岡出發・長崎',price:'KKday NT$3,072 起／人；Klook 以下訂頁為準',platform:'Klook／KKday',d:'長崎一天來回很拚，兩家走法完全不同：Klook 是白天團（07:50–17:30）走哥拉巴園＋新地中華街＋路面電車，但導遊只有英語／韓語；KKday 是午后團（13:00–22:20）走原爆資料館＋和平公園＋稻佐山夜景，中文導覽、含纜車。不懂英文又想看夜景選 KKday，想白天逛完早回選 Klook。',stops:'Klook：哥拉巴園→大浦天主堂一帶→新地中華街→眼鏡橋／和平公園（電車自助段）；KKday：原爆資料館→和平公園→哥拉巴園・大浦天主堂→稻佐山夜景',meet:'Klook 07:50 出發（集合以下訂頁為準）；KKday 12:50 集合、13:00 出發：JR 博多站筑紫口 LAWSON 前，約 22:20 回博多站',lang:'Klook：英語／韓語（無中文）；KKday：中文／日文',transport:'含電車／纜車：Klook 含哥拉巴園門票＋路面電車一日券，原爆資料館門票另計；KKday 含原爆資料館門票＋稻佐山往返纜車；兩者皆不含遊船（軍艦島船需另訂）',guarantee:'Klook：1 人成團；KKday：最少 6 人成團',cancel:'Klook：24 小時前免費取消；KKday：11 天前免費取消，之後依天數收手續費',fit:'想一天看長崎精華＋夜景、能接受晚回的人（KKday）',unfit:'隔天早起、怕晚回的人；只會中文又選 Klook 的人（導遊無中文）',links:[{label:'Klook 長崎白天團（活動 231128）',url:'https://www.klook.com/zh-TW/activity/231128-nagasaki-glover-garden-shinchi-chinatown-day-trip-with-tram-ride/?aid=1054'},{label:'KKday 長崎夜景團（商品 152195）',url:'https://www.kkday.com/zh-tw/product/152195-nagasaki-tour-saga-yutoku-inari-shrine-fukuoka-japan'}]},
 {n:'北九州一日遊：唐戶市場＋門司港＋皿倉山夜景（Klook）',route:'kitakyushu',area:'福岡出發・北九州／下關',price:'NT$1,444 起／人',platform:'Klook',d:'晚出發、看夜景收尾的北九州團：唐戶市場吃海鮮、門司港懷舊區散步、元乃隅神社紅鳥居，最後上皿倉山看「百億夜景」。二月是冬令時間 10:00 出發、約 22:00 回。KKday 目前未查到同路線確切商品頁，請在 KKday 站內搜尋關鍵字「北九州 門司港 唐戶市場」再比價，不要用來路不明的連結。',stops:'關門大橋（車覽）→ 唐戶市場（約 1 小時，休業改門司港）→ 門司港懷舊區 → 元乃隅神社（約 1 小時）→ 皿倉山（約 1.5 小時）',meet:'冬季（10/1–4/30）10:00 出發：羅森 福岡東方飯店前；夏季 12:00 出發；約 22:00 回程',lang:'中文／英語導遊',transport:'含渡輪體驗感的海峽行程但以專車為主；皿倉山纜車 ¥1,230 不含需自費，停運改赤間神宮或小倉城；不含列車',guarantee:'出團 1–49 人、立即確認',cancel:'出發前 24 小時前可免費取消',fit:'想吃唐戶海鮮＋看夜景、週末去唐戶最熱鬧的人（本團 2/21 日、2/23 祝最適合）',unfit:'怕晚回、隔天 07:50 要集合的人（不要排在 2/21 晚）',links:[{label:'Klook 北九州團（活動 158362）',url:'https://www.klook.com/zh-TW/activity/158362-kyushu-tour-fukuoka-to-shimonoseki-day-trip-motonosumi-shrine-kok/?clickId=d3436353c2&spm=Activity.YouMayAlsoLike::::Activity_LIST'}]},
 {n:'糸島一日遊：白絲瀑布＋二見浦＋森林咖啡（KKday／Klook）',route:'itoshima',area:'福岡出發・糸島',price:'KKday HK$436 起／人；Klook NT$1,440 起／人',platform:'KKday／Klook',d:'糸島景點分散、巴士班次少，跟團是最省事的去法。KKday 固定線走白絲瀑布、森林咖啡、燒海鮮午餐、花鹽布丁與二見浦，冬季還有限定草莓吃到飽線（團費已含採莓）。Klook 線則把雷山千如寺、宮地嶽神社與柳川遊船選項包進來，想順便搶宮地嶽光之道的人可考慮。',stops:'KKday：白絲瀑布→森林咖啡→濱燒海鮮午餐→又一鹽花鹽布丁／UOVO→櫻井二見浦夫婦岩→椰子樹鞦韆；Klook：雷山千如寺＋糸島海岸（方案不同）',meet:'KKday 08:50 集合、09:00 出發：LAWSON 福岡東方飯店店，約 19:00 回博多站筑紫口；Klook 以下訂頁為準',lang:'KKday：廣東話／普通話／英語；Klook：中文／英語',transport:'不含遊船／列車（全程專車）；KKday 午餐、咖啡、甜點自費，冬季草莓線採莓已含',guarantee:'KKday：最少 7 人成團，頁面標示每日出團；Klook：湊團（以下訂頁為準）',cancel:'KKday：出發前 2 天前免費取消；Klook：以下訂頁為準',fit:'不想自駕又想一天跑完糸島山與海的人、二月想採甘王草莓的人',unfit:'想在糸島慢慢待咖啡廳、自己決定停留時間的人（改包車）',links:[{label:'KKday 糸島團（商品 285427）',url:'https://www.kkday.com/zh-hk/product/285427'},{label:'Klook 糸島＋柳川團（活動 160366）',url:'https://www.klook.com/zh-TW/activity/160366-yanagawa-and-itoshima-scenic-day-tour/'}]},
 {n:'福岡包車一日遊 10 小時',route:'charter',area:'福岡市內接送・九州自訂',price:'Klook NT$12,925 起／台；KKday NT$18,224 起／台',platform:'Klook／KKday 包車',d:'不想被拼團綁住就包一台車：14 座海獅，10 小時、300 公里內自訂路線，飯店接送。適合把糸島、太宰府＋柳川、或熊本客製成一條線。司機不下車陪逛、不是導遊，這點先講清楚。',stops:'自訂，範例：飯店→太宰府→柳川→回飯店；或飯店→糸島牡蠣小屋→二見浦夕陽→回飯店（下訂後給客服確認路線）',meet:'飯店門口接送，出發時間自訂（多為 08:00–10:00 出發，服務至 20:00–22:00 前）',lang:'司機中文／日文（Klook 可選中文、英文、日語司機，依供應商安排）',transport:'不含門票／遊船／列車票（全部自理）；含車資、油費、過路費、停車費依方案，超時費另計（約 ¥5,000–10,000／小時）',guarantee:'私人團，無成團問題；訂單約 24 小時內確認',cancel:'KKday：出發前 4 天前免費取消；Klook：7 天前免費取消的包車方案亦有，依所選商品頁為準',fit:'長輩多、想自己決定停留與集合時間的人',unfit:'想要導遊全程講解的人（包車只有司機，需講解改跟團）',links:[{label:'Klook 九州包車（活動 215220）',url:'https://www.klook.com/zh-TW/activity/215220-kyushu-full-day-private-custom-travel-experience/'},{label:'KKday 福岡包車（商品 144560）',url:'https://www.kkday.com/zh-tw/product/144560'}]}
];
function tourCard(t){
  var links=t.links.map(function(l){return '<a class="btn sm" target="_blank" rel="noopener" href="'+l.url+'">'+l.label+'</a>';}).join('');
  return '<article class="card" data-troute="'+t.route+'"><div class="head"><h3>'+t.n+'</h3><span class="area">'+t.area+'</span></div>'
   +'<div><span class="tag">'+TOURLABEL[t.route]+'</span><span class="tag '+(t.platform.indexOf('KKday')>=0&&t.platform.indexOf('Klook')<0?'kkday':'klook')+'">'+t.platform+'</span>'+(t.n.indexOf('已訂')>=0?'<span class="tag rose">全員已訂</span>':'')+'</div>'
   +'<div class="tour-price">'+t.price+' <small>參考價・以下訂頁為準</small></div>'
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
var CHAINLABEL={foodchain:'連鎖餐飲',konbini:'超商',market:'超市・折扣',dept:'百貨・商場',life:'電器・生活',anime:'ANIME・IP',maid:'女僕咖啡廳',limited:'期間限定'};
function chainCard(c){
  var MBCHAIN={'7-Eleven セブンイレブン':'seven','LAWSON ローソン':'lawson','FamilyMart ファミリーマート':'familymart','ドン・キホーテ Don Quijote 唐吉訶德':'donki','LOPIA ロピア 博多 Yodobashi 店':'lopia','業務スーパー Gyomu Super':'gyomu'};
  var mbBtn=MBCHAIN[c.n]?'<button type="button" class="btn sm" onclick="goMustBuy(\''+MBCHAIN[c.n]+'\')">必買清單</button>':'';
  return '<article class="card" data-hcat="'+c.cat+'"><div class="head"><h3>'+c.n+'</h3><span class="area">'+c.area+'</span></div>'
   +'<div><span class="tag">'+CHAINLABEL[c.cat]+'</span>'+(c.limited?'<span class="tag rose">'+c.limited+'</span>':'')+'</div>'
   +'<p class="desc">'+brief(c.d)+'</p>'
   +closedHtml(c.n)
   +(c.must&&cleanNote(c.must)?'<div class="must">推薦：'+cleanNote(c.must)+'</div>':'')
   +'<div class="trans">'+(c.tip&&cleanNote(c.tip)?cleanNote(c.tip)+'<br>':'')+'從博多約 '+c.mins+' 分</div>'
   +'<div class="links">'+mbBtn+'<a class="btn sm ghost" target="_blank" rel="noopener" href="'+gDir(c.dir||(c.n+' 福岡'))+'">Google 路線</a>'
   +'<a class="btn sm ghost" target="_blank" rel="noopener" href="'+gSearch(c.dir||(c.n+' 福岡'))+'">地圖位置</a></div></article>';
}

/* ---------- 挖寶・選物・古著 ---------- */
var DIGLABEL={zakka:'生活雜貨・選物',fashion:'日系服飾品牌',vintage:'二手古著'};
var DIGS=[
 {n:'BBB POTTERS（藥院）',cat:'zakka',area:'藥院',mins:14,d:'藥院的生活選物店，兩層樓：陶瓷餐具、玻璃器皿、廚房小物與織品，以耐看耐用為選品原則，附設咖啡。地址：福岡市中央區藥院 1-8-8 1F・2F，11:00–19:00，地鐵藥院大通站步行約 3 分。',must:'慢慢挖廚房小物與器皿，適合找竹編、木工類生活小物',tip:'價格帶：小物數百日圓起，器皿數千日圓；店休日每月在官網公布'},
 {n:'MoMA Design Store 福岡',cat:'zakka',area:'天神 ONE FUKUOKA BLDG. 2F',mins:12,d:'2026 年 4 月進駐、九州首間，約 800 種生活雜貨，草間彌生、奈良美智聯名周邊，還有福岡限定櫻坂 AZUL 聯名曲奇罐。地址：天神 1-11-1 ONE FUKUOKA BLDG. 2F，平日 11:00–20:00、土日祝 10:00–20:00，地鐵天神站直結。',must:'福岡限定商品與藝術家聯名小物，送禮不出錯',tip:'價格帶：小物 ¥1,000 前後起；與中川政七商店同棟可一起逛'},
 {n:'中川政七商店 福岡天神店',cat:'zakka',area:'天神 ONE FUKUOKA BLDG. 3F',mins:12,d:'1716 年創業的奈良工藝生活雜貨老舖，九州最大旗艦店：竹編、木工、陶器、織物等傳統工藝生活用品，適合找竹編小物與送禮。地址：天神 1-11-1 ONE FUKUOKA BLDG. 3F，平日 11:00–20:00、土日祝 10:00–20:00。',must:'竹編與織物小物、九州工藝企劃商品',tip:'價格帶：小物 ¥1,000 前後起，工藝品數千日圓；與 MoMA 同棟'},
 {n:'天神地下街平價雜貨（Natural Kitchen・salut!）',cat:'zakka',area:'天神地下街',mins:12,d:'平價日系雜貨挖寶區：Natural Kitchen（1 番街）以 100 日圓均一為主、每月大量上新，salut!（東 2 番街 320 號）主打平價家居雜貨與小家具。兩家皆 10:00–20:00，雨天也能慢慢逛。',must:'季節限定小物售完為止，看到喜歡的先拿',tip:'價格帶：¥100–2,000 為主；地下街 2 月有 1 天休業日，日期未公布'},
 {n:'3COINS+plus mina 天神店',cat:'zakka',area:'mina 天神 B1F',mins:12,d:'300 日圓均一價起的生活雜貨，plus 店型品項更齊：收納、廚房、旅行小物與飾品。地址：天神 4-3-8 mina 天神 B1F，10:00–21:00，地鐵天神站步行約 3 分。',must:'旅行收納與手機周邊，補貨順便挖寶',tip:'價格帶：¥300 起，部分商品 ¥500–1,500'},
 {n:'Afternoon Tea LIVING 大丸福岡天神店',cat:'zakka',area:'大丸福岡天神 本館 3F',mins:12,d:'日系生活雜貨：餐具、織品、香氛與季節雜貨，質感比平價雜貨高一階，適合挑送禮小物。地址：天神 1-4-1 大丸福岡天神店 本館 3F，10:00–19:00。',must:'季節限定餐具與織品',tip:'價格帶：小物 ¥1,000 前後起；同館有 TEAROOM 可休息'},
 {n:'竹編・工藝小物（使用者推薦）',cat:'zakka',area:'待補上',mins:15,d:'使用者之前在一間都是竹編的生活物品店挖了很多寶，店名待使用者補上，先留這個欄位不要亂猜。別府竹細工是大分名產，福岡天神的工藝選物店與博多站伴手禮區也找得到竹編小物。',must:'補上店名後查證地址、營業時間與公休日再更新',tip:'價格帶：依店家而定，出發前再確認官方公告'},
 {n:'mina 天神（UNIQLO・GU）',cat:'fashion',area:'天神 4-3-8',mins:12,d:'九州規模最大的 UNIQLO（1–2F，含 RE.UNIQLO STUDIO）與九州唯一全系列的 GU（3F），同棟還有 Theory、PLST 與 Loft，地下 1 樓到屋頂共 9 層、直通天神地下街。UNIQLO／GU 皆 10:00–20:00，地鐵天神站步行約 3 分。',must:'發熱衣與冬季外套補貨，GU 全系列一次看齊',tip:'價格帶：UNIQLO／GU 一般售價；免稅櫃檯尖峰要排隊'},
 {n:'BEAMS 福岡（PARCO 新館）',cat:'fashion',area:'福岡 PARCO 新館 1–2F',mins:12,d:'日系選貨代表：1F 是 BEAMS F、Brilla per il gusto、Demi-Luxe BEAMS，2F 是 BEAMS、BEAMS PLUS、BEAMS BOY、Ray BEAMS。地址：天神 2-11-1 福岡 PARCO 新館 1–2F，10:00–20:30。注意 PARCO 營業至 2027/2/28，這趟還逛得到。',must:'BEAMS 原創單品與日本限定聯名',tip:'價格帶：中高價位，T 恤數千日圓起'},
 {n:'UNITED ARROWS 福岡店（VIORO）',cat:'fashion',area:'天神 VIORO B1・1F',mins:12,d:'大人感日系選貨：男女裝與自有品牌，2026 年秋天完成改裝。地址：天神 2-10-3 VIORO B1・1F，10:00–20:00，西鐵福岡（天神）站步行約 1 分。',must:'質感基本款與日本品牌選貨',tip:'價格帶：中高價位；VIORO 將改裝為 AMU PLAZA 天神，出發前查公告'},
 {n:'JOURNAL STANDARD 福岡店（PARCO）',cat:'fashion',area:'福岡 PARCO 1–2F',mins:12,d:'休閒日系選貨：1F 女裝、2F 男裝，自有品牌與進口選貨並行。地址：天神 2-11-1 福岡 PARCO 1F（女）・2F（男），10:00–20:30。PARCO 營業至 2027/2/28。',must:'日常休閒單品，價格比 BEAMS 親切一點',tip:'價格帶：中價位，T 恤數千日圓起'},
 {n:'SHIPS アミュプラザ博多店',cat:'fashion',area:'JR 博多 City 3F',mins:5,d:'博多站內的 SHIPS 男女裝，住博多這邊不用跑天神就能逛。地址：博多站中央街 1-1 JR 博多シティ 3F，10:00–20:00。',must:'通勤休閒基本款，離飯店最近的選貨店',tip:'價格帶：中價位'},
 {n:'TOMORROWLAND ソラリアプラザ店',cat:'fashion',area:'Solaria Plaza 1F',mins:12,d:'女裝為主的日系選貨：Ballsey、MACPHEE、DES PRÉS 等自有品牌。地址：天神 2-2-43 ソラリアプラザ 1F，平日 11:00–20:00、土日祝 10:00–20:00。',must:'質感女裝與針織單品',tip:'價格帶：中高價位'},
 {n:'大名巷弄獨立服飾選貨店',cat:'fashion',area:'大名',mins:14,d:'大名巷弄裡散布獨立服飾選貨店，每一家風格都不同，適合慢慢逛、慢慢挖；和古著店同一區，排半天一起走。',must:'不設目標地逛，看到喜歡的店就進去',tip:'價格帶：各店不同；公休日各店不同，出發前查官方 IG'},
 {n:'LAKOLE キャナルシティ博多店',cat:'fashion',area:'Canal City 東館 2F/3F',mins:5,dir:'LAKOLE キャナルシティ博多 福岡市博多区祇園町9-2',src:'使用者喜歡',kw:'LAKOLE ラコレ Adastria 日系休閒 生活雜貨 キャナルシティ',d:'使用者喜歡的品牌。Adastria 旗下生活感休閒品牌，2026/9/4 開幕、品牌最大級約 500 坪兩層樓：2F 女裝／生活雜貨／食品、3F 男裝／生活雜貨，免稅店。地址：博多區祇園町 9-2 Canal City 博多東館 2F/3F，10:00–21:00。就在飯店對面，晚上回飯店前順路逛最方便。',must:'生活雜貨與日常服飾一起挖，雜貨 ¥300 起',tip:'價格帶：服飾單品約 ¥2,000–¥8,000、生活雜貨 ¥300 起；免稅門檻約 ¥5,000 起，依店內標示'},
 {n:'niko and... キャナルシティ博多店',cat:'fashion',area:'Canal City 東館 1F',mins:5,dir:'niko and キャナルシティ博多 福岡市博多区祇園町9-2',src:'使用者喜歡',kw:'niko ニコアンド Adastria 日系休閒 雜貨 キャナルシティ',d:'使用者喜歡的品牌。Adastria 旗下男女裝加雜貨的生活風格店，免稅店。地址：博多區祇園町 9-2 Canal City 博多東館 1F，10:00–21:00，和 LAKOLE 同一棟一次逛完。另有ららぽーと福岡 1F 店。',must:'男女裝、家具雜貨與聯名小物',tip:'價格帶：單品約 ¥2,000–¥8,000；免稅門檻約 ¥5,000 起，依店內標示'},
 {n:'HARE 福岡パルコ店',cat:'fashion',area:'福岡 PARCO 新館 3F',mins:12,dir:'HARE 福岡パルコ 福岡市中央区天神2-11-1',src:'使用者喜歡',kw:'HARE ハレ Adastria 日系休閒 福岡パルコ PARCO 最後一週',d:'使用者喜歡的品牌。Adastria 旗下都會休閒，男女裝都有，免稅店。地址：天神 2-11-1 福岡 PARCO 新館 3F，10:00–20:30，地鐵天神站步行約 3 分。福岡 PARCO 將於 2027/2/28 結束營業，這趟 2/20–2/25 是最後一週、2/25 還逛得到，想逛 PARCO 排這趟不要等下次。',must:'都會感休閒單品，PARCO 最後一週順便逛整棟',tip:'價格帶：單品約 ¥3,000–¥8,000；免稅門檻約 ¥5,000 起，依店內標示'},
 {n:'HARE ソラリアプラザ店',cat:'fashion',area:'Solaria Plaza 3F',mins:12,dir:'HARE ソラリアプラザ 福岡市中央区天神2-2-43',src:'使用者喜歡',kw:'HARE ハレ Adastria 日系休閒 ソラリアプラザ 女裝',d:'使用者喜歡的品牌。2025/5/2 開幕、九州首間 HARE 女裝單獨店。地址：天神 2-2-43 Solaria Plaza 3F，平日 11:00–20:00、土日祝 10:00–20:00。注意平日 11 點才開，早上先逛別的；同棟還有 LOWRYS FARM、DOORS 一次逛完。',must:'女裝單獨店，款式比 PARCO 店集中',tip:'價格帶：單品約 ¥3,000–¥8,000；免稅依店內標示'},
 {n:'GLOBAL WORK キャナルシティ博多店',cat:'fashion',area:'Canal City 東館 2F/3F',mins:5,dir:'GLOBAL WORK キャナルシティ博多 福岡市博多区祇園町9-2',src:'同風格推薦',kw:'GLOBAL WORK グローバルワーク Adastria 日系休閒 キャナルシティ',d:'Adastria 旗下基本款休閒，和 LAKOLE 同在東館 2F/3F、2026/9/4 同日開幕，約 398 坪兩層樓，免稅店。地址：博多區祇園町 9-2 Canal City 博多東館 2F/3F，10:00–21:00。男女裝加童裝，價格比 HARE 親切，適合全團一起補基本款。',must:'平價基本款與機能外套，全團都好買',tip:'價格帶：單品約 ¥2,000–¥6,000；免稅門檻約 ¥5,000 起，依店內標示'},
 {n:'LOWRYS FARM ソラリアプラザ店',cat:'fashion',area:'Solaria Plaza 5F',mins:12,dir:'LOWRYS FARM ソラリアプラザ 福岡市中央区天神2-2-43',src:'同風格推薦',kw:'LOWRYS FARM ローリーズファーム Adastria 日系休閒 女裝 ソラリア',d:'Adastria 旗下女裝休閒，和 HARE 同風格路線。地址：天神 2-2-43 Solaria Plaza 5F，平日 11:00–20:00、土日祝 10:00–20:00。另有アミュエスト博多 B1F 店（10:00–20:00、週六至 21:00），住博多這邊也逛得到。',must:'女裝日常單品，Solaria 一次逛多家',tip:'價格帶：單品約 ¥2,000–¥6,000；免稅依店內標示'},
 {n:'studio CLIP ゆめタウン博多店',cat:'fashion',area:'ゆめタウン博多 1F',mins:25,dir:'studio CLIP ゆめタウン博多 福岡市東区東浜1-1-1',src:'同風格推薦',kw:'studio CLIP スタディオクリップ Adastria 日系休閒 生活雜貨 ゆめタウン博多',d:'Adastria 旗下生活感女裝加雜貨，和 niko and...、LAKOLE 同一味。福岡市內查證到的是ゆめタウン博多 1F 店（東區東浜 1-1-1），從博多站搭巴士約 20 分；營業時間官方與商場說法不一，出發前再確認官方公告。同商場還有 Green Parks，可一次逛兩家；天神・博多市中心沒有分店。',must:'生活雜貨與寬鬆女裝，和 Green Parks 一起逛',tip:'價格帶：單品約 ¥2,000–¥6,000、雜貨小物平價；時間出發前確認'},
 {n:'RAGEBLUE キャナルシティ博多店',cat:'fashion',area:'Canal City 北館 2F',mins:5,dir:'RAGEBLUE キャナルシティ博多 福岡市博多区住吉1-2-1',src:'同風格推薦',kw:'RAGEBLUE レイジブルー Adastria 日系休閒 男裝 キャナルシティ',d:'Adastria 旗下男裝休閒，街頭感比 HARE 強一點。地址：博多區住吉 1-2-1 Canal City 博多北館 2F，10:00–21:00。就在飯店對面，和 LAKOLE、niko and...、GLOBAL WORK 同一晚逛完。',must:'男裝街頭休閒，價格親切',tip:'價格帶：單品約 ¥2,000–¥6,000；免稅依店內標示'},
 {n:'Heather ソラリアプラザ店',cat:'fashion',area:'Solaria Plaza 5F',mins:12,dir:'Heather ソラリアプラザ 福岡市中央区天神2-2-43',src:'同風格推薦',kw:'Heather ヘザー Adastria 日系休閒 女裝 ソラリア',d:'Adastria 旗下年輕女裝，甜美休閒路線。地址：天神 2-2-43 Solaria Plaza 5F，平日 11:00–20:00、土日祝 10:00–20:00，和 LOWRYS FARM 同樓層一次逛。',must:'年輕女裝單品與配件',tip:'價格帶：單品約 ¥2,000–¥5,000；免稅依店內標示'},
 {n:'JEANASIS ソラリアプラザ店',cat:'fashion',area:'Solaria Plaza 4F',mins:12,dir:'JEANASIS ソラリアプラザ 福岡市中央区天神2-2-43',src:'同風格推薦',kw:'JEANASIS ジーナシス Adastria 日系休閒 女裝 ソラリア',d:'Adastria 旗下女裝，俐落中性休閒。地址：天神 2-2-43 Solaria Plaza 4F，平日 11:00–20:00、土日祝 10:00–20:00。另有アミュエスト博多 B1F 店（10:00–20:00、週六至 21:00），博多站也逛得到。',must:'中性俐落女裝，Solaria 與博多站都有店',tip:'價格帶：單品約 ¥2,500–¥6,000；免稅依店內標示'},
 {n:'AMERICAN HOLIC マークイズ福岡ももち店',cat:'fashion',area:'MARK IS 福岡ももち 1F',mins:30,dir:'AMERICAN HOLIC マークイズ福岡ももち 福岡市中央区地行浜2-2-1',src:'同風格推薦',kw:'AMERICAN HOLIC アメリカンホリック STRIPE INTERNATIONAL 日系休閒 女裝 ももち',d:'STRIPE INTERNATIONAL 旗下的平價女裝，風格接近的日系日常休閒路線。地址：中央區地行浜 2-2-1 MARK IS 福岡ももち 1F，10:00–21:00，從博多搭地鐵到唐人町站再步行、或巴士直達約 30 分，可和福岡塔・百道濱排同一天。另有レイリア大橋 1F 店（南區大橋 1-5-1，10:00–21:00）。',must:'平價日常女裝，和百道濱排同一天',tip:'價格帶：單品約 ¥1,500–¥4,000；免稅依店內標示'},
 {n:'apart by lowrys ソラリアプラザ店',cat:'fashion',area:'Solaria Plaza 4F',mins:12,dir:'apart by lowrys ソラリアプラザ 福岡市中央区天神2-2-43',src:'同風格推薦',kw:'apart by lowrys アパートバイローリーズ Adastria 日系休閒 女裝 ソラリア',d:'Adastria 旗下女裝（官方店鋪名 A part by），大人感日常休閒。地址：天神 2-2-43 Solaria Plaza 4F，平日 11:00–20:00、土日祝 10:00–20:00，和 JEANASIS 同樓層。',must:'質感日常女裝，Solaria 順路逛',tip:'價格帶：單品約 ¥3,000–¥7,000；免稅依店內標示'},
 {n:'BAYFLOW ららぽーと福岡店',cat:'fashion',area:'ららぽーと福岡 1F',mins:25,dir:'BAYFLOW ららぽーと福岡 福岡市博多区那珂6-23-1',src:'同風格推薦',kw:'BAYFLOW ベイフロー Adastria 日系休閒 ららぽーと福岡',d:'Adastria 旗下西海岸風休閒，男女裝加雜貨。地址：博多區那珂 6-23-1 ららぽーと福岡 1F，10:00–21:00，從博多站搭巴士約 20 分，去看 ν 鋼彈那天順路逛。另有 MARK IS 福岡ももち 2F 店。',must:'西海岸休閒風，和鋼彈行程同一天',tip:'價格帶：單品約 ¥2,500–¥7,000；免稅依店內標示'},
 {n:'URBAN RESEARCH 福岡パルコ店',cat:'fashion',area:'福岡 PARCO 3F',mins:12,dir:'URBAN RESEARCH 福岡パルコ 福岡市中央区天神2-11-1',src:'同風格推薦',kw:'URBAN RESEARCH アーバンリサーチ 日系休閒 選貨店 福岡パルコ PARCO 最後一週',d:'日系選貨大手，男女裝與自有品牌，官方標示不定休。地址：天神 2-11-1 福岡 PARCO 3F，10:00–20:30。福岡 PARCO 將於 2027/2/28 結束營業，這趟是最後一週、2/25 還逛得到，和 HARE PARCO 店同一棟一次逛。',must:'選貨加自有品牌，PARCO 最後一週必逛',tip:'價格帶：單品約 ¥3,000–¥8,000 起；免稅依店內標示'},
 {n:'URBAN RESEARCH アミュプラザ博多店',cat:'fashion',area:'アミュプラザ博多 4F',mins:5,dir:'URBAN RESEARCH アミュプラザ博多 福岡市博多区博多駅中央街1-1',src:'同風格推薦',kw:'URBAN RESEARCH アーバンリサーチ 日系休閒 選貨店 アミュプラザ博多',d:'博多站內的 URBAN RESEARCH，官方標示不定休。地址：博多駅中央街 1-1 アミュプラザ博多 4F，10:00–20:00，博多站直結，離飯店最近的選貨店之一，轉車空檔就能逛。',must:'不用跑天神，博多站內逛選貨',tip:'價格帶：單品約 ¥3,000–¥8,000 起；免稅依店內標示'},
 {n:'URBAN RESEARCH DOORS ソラリアプラザ天神店',cat:'fashion',area:'Solaria Plaza 3F',mins:12,dir:'URBAN RESEARCH DOORS ソラリアプラザ 福岡市中央区天神2-2-43',src:'同風格推薦',kw:'URBAN RESEARCH DOORS ドアーズ 日系休閒 女裝 ソラリア',d:'URBAN RESEARCH 旗下生活感女裝支線，和 niko and... 同一味，官方標示不定休。地址：天神 2-2-43 Solaria Plaza 3F，平日 11:00–20:00、土日祝 10:00–20:00，和 HARE 同樓層。另有アミュプラザ博多 6F 店（10:00–20:00）。',must:'生活感女裝與雜貨，Solaria 一次逛',tip:'價格帶：單品約 ¥3,000–¥7,000；免稅依店內標示'},
 {n:'SENSE OF PLACE 天神地下街店',cat:'fashion',area:'天神地下街 西3番街',mins:12,dir:'SENSE OF PLACE 天神地下街 福岡市中央区天神2丁目',src:'同風格推薦',kw:'SENSE OF PLACE センスオブプレイス URBAN RESEARCH 日系休閒 女裝 天神地下街',d:'URBAN RESEARCH 旗下平價女裝支線。地址：天神地下街西 3 番街，10:00–20:00，雨天走地下街順路逛。另有アミュエスト博多 B1F 店（2026/2/27 開幕，10:00–20:00）。注意天神地下街每年 2 月有 1 天休業日、2027 年日期未公布。',must:'平價女裝，地下街雨天順路',tip:'價格帶：單品約 ¥2,000–¥5,000；免稅依店內標示'},
 {n:'KBF ソラリアプラザ福岡店',cat:'fashion',area:'Solaria Plaza 4F',mins:12,dir:'KBF ソラリアプラザ 福岡市中央区天神2-2-43',src:'同風格推薦',kw:'KBF ケービーエフ URBAN RESEARCH 日系休閒 女裝 ソラリア',d:'URBAN RESEARCH 旗下女裝，個性休閒路線，官方標示不定休。地址：天神 2-2-43 Solaria Plaza 4F，平日 11:00–20:00、土日祝 10:00–20:00。',must:'個性女裝單品，Solaria 順路逛',tip:'價格帶：單品約 ¥3,000–¥7,000；免稅依店內標示'},
 {n:'FREAK\'S STORE 福岡パルコ店',cat:'fashion',area:'福岡 PARCO 新館 4F',mins:12,dir:'FREAKS STORE 福岡パルコ 福岡市中央区天神2-11-1',src:'同風格推薦',kw:'FREAKS STORE フリークスストア 日系休閒 選貨店 福岡パルコ PARCO 最後一週',d:'美式休閒選貨店（Daytona International，非 URBAN RESEARCH 集團），男女裝，免稅店。地址：天神 2-11-1 福岡 PARCO 新館 4F，10:00–20:30。福岡 PARCO 將於 2027/2/28 結束營業，這趟是最後一週、2/25 還逛得到。另有アミュプラザ博多 4F 店（10:00–20:00），PARCO 閉館後改逛博多站。',must:'美式休閒選貨，PARCO 最後一週逛',tip:'價格帶：單品約 ¥3,000–¥8,000；免稅門檻約 ¥5,000 起，依店內標示'},
 {n:'AZUL by moussy ららぽーと福岡店',cat:'fashion',area:'ららぽーと福岡 2F',mins:25,dir:'AZUL by moussy ららぽーと福岡 福岡市博多区那珂6-23-1',src:'同風格推薦',kw:'AZUL アズール moussy 日系休閒 ららぽーと福岡',d:'moussy 姊妹平價線，男女裝休閒。查證到的福岡分店在ららぽーと福岡 2F（博多區那珂 6-23-1，10:00–21:00），去看 ν 鋼彈那天和 BAYFLOW 一起逛。',must:'平價休閒，和鋼彈行程同一天',tip:'價格帶：單品約 ¥2,000–¥6,000；免稅依店內標示'},
 {n:'moussy ソラリアプラザ店',cat:'fashion',area:'Solaria Plaza 4F',mins:12,dir:'MOUSSY ソラリアプラザ 福岡市中央区天神2-2-43',src:'同風格推薦',kw:'moussy マウジー 日系休閒 女裝 丹寧 ソラリア',d:'丹寧聞名的女裝品牌，免稅店。地址：天神 2-2-43 Solaria Plaza 4F，平日 11:00–20:00、土日祝 10:00–20:00。另有 Canal City OPA 2F 店（住吉 1-2-22），飯店對面也逛得到。',must:'丹寧褲與女裝單品',tip:'價格帶：單品約 ¥3,000–¥8,000；免稅依店內標示'},
 {n:'SLY ソラリアプラザ店',cat:'fashion',area:'Solaria Plaza 4F',mins:12,dir:'SLY ソラリアプラザ 福岡市中央区天神2-2-43',src:'同風格推薦',kw:'SLY スライ 日系休閒 女裝 ソラリア',d:'moussy 同集團女裝，俐落性感休閒，免稅店。地址：天神 2-2-43 Solaria Plaza 4F，平日 11:00–20:00、土日祝 10:00–20:00，和 moussy 同樓層。另有 Canal City OPA 2F 店。',must:'俐落女裝，和 moussy 一起逛',tip:'價格帶：單品約 ¥3,000–¥8,000；免稅依店內標示'},
 {n:'WEGO 福岡パルコ店',cat:'fashion',area:'福岡 PARCO 本館 6F',mins:12,dir:'WEGO 福岡パルコ 福岡市中央区天神2-11-1',src:'同風格推薦',kw:'WEGO ウィゴー 日系休閒 古著風 福岡パルコ PARCO 最後一週',d:'年輕人平價休閒加古著風單品，免稅店，官方標示無固定公休日（依設施休館日）。地址：天神 2-11-1 福岡 PARCO 本館 6F，10:00–20:30。福岡 PARCO 將於 2027/2/28 結束營業，這趟是最後一週、2/25 還逛得到。另有 Canal City 博多北館 2F 店（10:00–21:00），飯店對面也逛得到。',must:'平價年輕單品，PARCO 與 Canal City 都有店',tip:'價格帶：單品約 ¥1,500–¥4,000；免稅依店內標示'},
 {n:'SUPER SPINNS 福岡パルコ店',cat:'fashion',area:'福岡 PARCO 本館 7F',mins:12,dir:'SUPER SPINNS 福岡パルコ 福岡市中央区天神2-11-1',src:'同風格推薦',kw:'SPINNS スピンズ 日系休閒 古著 新品 福岡パルコ PARCO 最後一週',d:'新品加古著的年輕休閒店，和古著分類的大名店家不同味，適合想買平價新品的人。地址：天神 2-11-1 福岡 PARCO 本館 7F，10:00–20:30。福岡 PARCO 將於 2027/2/28 結束營業，這趟是最後一週、2/25 還逛得到，和 WEGO 上下樓一次逛。',must:'平價新品加古著混搭',tip:'價格帶：單品約 ¥1,500–¥4,000；免稅依店內標示'},
 {n:'Green Parks ゆめタウン博多店',cat:'fashion',area:'ゆめタウン博多 1F',mins:25,dir:'Green Parks ゆめタウン博多 福岡市東区東浜1-1-1',src:'同風格推薦',kw:'Green Parks グリーンパークス STRIPE 日系休閒 女裝 ゆめタウン博多',d:'STRIPE INTERNATIONAL 旗下女裝，日常休閒路線。地址：東區東浜 1-1-1 ゆめタウン博多 1F，10:00–21:00，從博多站搭巴士約 20 分，和 studio CLIP 同商場一次逛兩家。天神・博多市中心沒有分店，排半天去ゆめタウン博多再決定。',must:'日常休閒女裝，和 studio CLIP 一起逛',tip:'價格帶：單品約 ¥2,000–¥5,000；免稅依店內標示'},
 {n:'古着屋 JAM VINTAGE & SELECT 福岡店',cat:'vintage',area:'大名 2-9-5',mins:14,d:'全國 20 店、線上 7 萬件，海外古著國內最大規模。地址：大名 2-9-5 グランドビル 1F，11:00–20:00，地下鐵天神站 1 號出口步行約 2 分（官方說法，實際往大名方向）。',must:'量大好挖，古著新手先來這家建立基準',tip:'價格帶：一般古著數千日圓起，vintage 另計'},
 {n:'西海岸 ANCHOR 大名店',cat:'vintage',area:'大名 1-12-5',mins:14,d:'1982 年福岡創業的老舖，國內屈指的大手古著屋，美國、歐洲、日本買付，商品量豐富。地址：大名 1-12-5 アペゼビル 1F，11:00–20:00。',must:'樂團 Tee、軍裝、皮衣等品類齊全',tip:'價格帶：平價到中價位，量大慢慢翻'},
 {n:'Ace in the Hole（大名）',cat:'vintage',area:'大名 1-15-30',mins:14,d:'歐美選貨的女裝古著與選物店，櫃檯有古董首飾，店內像別的世界。地址：大名 1-15-30 天神 MIEZ ビル 202，11:00–20:00。',must:'古董首飾與高品質女裝 vintage',tip:'價格帶：中高價位，一點物為主'},
 {n:'AURA Clothing and Antiques（警固）',cat:'vintage',area:'警固 1-5-1',mins:16,d:'中性古著襯衫、洋裝，還有各國搜集來的擺設飾品與古董雜貨，男女童裝都有。地址：警固 1-5-1 SK ビル 101，12:00–20:00，藥院大通站步行約 5 分。',must:'古著加雜貨一起挖，挑獨特小禮物',tip:'價格帶：中價位；不定休，出發前查官方公告'},
 {n:'TWOFACE FUKUOKA',cat:'vintage',area:'大名 1-11-15',mins:14,d:'美式休閒古著：丹寧、大學 Tee、棒球外套、軍裝與工作服，自有復刻支線 THREEFACE。地址：大名 1-11-15，12:00–20:00。',must:'美式休閒與丹寧，男裝為主',tip:'價格帶：中價位，vintage 丹寧另計'},
 {n:'alconne Fukuoka',cat:'vintage',area:'大名 1-2-41',mins:14,d:'頂級歐洲古著：男女裝、軍裝、工作服、風衣，巴黎買付。地址：大名 1-2-41 ツイン西通り 103，13:00–19:00。週二休，2/23 不要排。',must:'歐洲工作服與風衣，偶有挖寶價',tip:'價格帶：1 萬–3 萬日圓為主，偶有 3,000 日圓左右'},
 {n:'TideMark（今泉）',cat:'vintage',area:'今泉 1-16-12',mins:16,d:'1999 年創業的真 vintage 專門店，美國直買付，丹寧與軍裝為中心。地址：今泉 1-16-12，平日 13:00–20:00、土日 12:00–20:00。',must:'認真找 vintage 丹寧與軍裝的人來這家',tip:'價格帶：偏高，vintage 專門店行情'},
 {n:'Favol 天神店（24 小時無人古著）',cat:'vintage',area:'今泉 1-18-20',mins:16,d:'2025 年開幕的 24 小時無人女裝古著店，試衣間自由使用，現金或 PayPay 付款。地址：今泉 1-18-20 クレスト今泉 106。',must:'深夜也能逛，價格透明不用問店員',tip:'價格帶：¥1,000／¥2,000／¥3,000 三種均一價'}
];
function digCard(c){
  return '<article class="card" data-gcat="'+c.cat+'"><div class="head"><h3>'+c.n+'</h3><span class="area">'+c.area+'</span></div>'
   +'<div><span class="tag">'+DIGLABEL[c.cat]+'</span>'+(c.src?'<span class="tag niche">'+c.src+'</span>':'')+'</div>'
   +'<p class="desc">'+brief(c.d)+'</p>'
   +closedHtml(c.n)
   +(c.must&&cleanNote(c.must)?'<div class="must">推薦：'+cleanNote(c.must)+'</div>':'')
   +'<div class="trans">'+(c.tip&&cleanNote(c.tip)?cleanNote(c.tip)+'<br>':'')+'從博多約 '+c.mins+' 分</div>'
   +'<div class="links"><a class="btn sm ghost" target="_blank" rel="noopener" href="'+gDir(c.dir||(c.n+' 福岡'))+'">Google 路線</a>'
   +'<a class="btn sm ghost" target="_blank" rel="noopener" href="'+gSearch(c.dir||(c.n+' 福岡'))+'">地圖位置</a></div></article>';
}
/* ---------- 電視介紹・隱匿挖寶店（2026-12-11 查證：テレビ西日本「ももち浜ストア」お店情報＋各店公開資訊；查不到者明寫未查證） ---------- */
DIGLABEL.tv='電視介紹・隱匿挖寶店';
DIGS.push(
 {n:'365日暮らしを遊ぶ文具&雑貨店 福岡周船寺店',cat:'tv',area:'西區周船寺',mins:55,dir:'365日暮らしを遊ぶ文具雑貨店 福岡周船寺店 福岡市西区大字千里418-1',src:'ももち浜ストア 2023/3/13 介紹',kw:'ももち浜ストア テレビ西日本 隱匿 穴場 路地裏 365日 文具 雜貨 周船寺 波佐見燒',d:'文具與生活雜貨店，テレビ西日本「ももち浜ストア」2023/3/13 中繼介紹過。地址：西區大字千里 418-1（ハローパーク周船寺內），現行營業 10:00–19:00（節目播出時寫 10:00–20:00，已縮短，以官網為準）。播出時介紹的波佐見燒磁吸湯匙約 ¥1,980 起（2023 年價，現價出發前再確認），還有便當盒、廚房小物等慢慢挖。JR 周船寺站步行約 14 分，離市區較遠，排糸島方向那天順路。',must:'波佐見燒小物、文具與廚房雜貨',tip:'價格帶：小物 ¥600–3,000 前後（2023 年播出價）；店休僅 12/31、1/1，另有不定休'},
 {n:'Standard Products 博多バスターミナル店',cat:'tv',area:'博多巴士總站 5F',mins:3,dir:'Standard Products 博多バスターミナル店 博多駅中央街2-1',src:'ももち浜ストア 2023/2/13 介紹',kw:'ももち浜ストア テレビ西日本 隱匿 穴場 Standard Products ダイソー 今治毛巾 博多バスターミナル',d:'DAISO 旗下生活雜貨品牌，ももち浜ストア 2023/2/13 介紹過，就在博多巴士總站 5F，搭車前後最順路。地址：博多駅中央街 2-1 博多バスターミナル 5F，9:00–21:00，無休。播出時餐具 ¥330、今治毛巾 ¥550（2023 年價，現價出發前再確認），質感比一般百圓店高一階，適合補旅行小物與伴手禮。',must:'今治毛巾、餐具與生活小物',tip:'價格帶：¥330 起（2023 年播出價）；可刷卡'},
 {n:"じぇいず J's style & living（大名）",cat:'tv',area:'大名 1-6-13',mins:16,dir:"じぇいず J's style living 福岡市中央区大名1-6-13",src:'ももち浜ストア「路地裏の名店」2019/4/26 介紹',kw:'ももち浜ストア 路地裏の名店 路地裏 隱匿 穴場 じぇいず 大名 赤坂 4坪 雜貨 小石原燒',d:'大名巷弄裡僅約 4 坪（賣場約 13 平方公尺）的講究雜貨店，ももち浜ストア「路地裏の名店」2019/4/26 介紹過，賣小石原燒器皿、吹製玻璃器等工藝小物（播出時小石原燒器 ¥3,024、酒壺 ¥7,560）。地址：中央區大名 1-6-13 1F，地鐵赤坂站步行約 5 分。注意：2019 年播出時 12:00–19:00、週三休，2026 年現行營業狀態未查證，出發前再確認官方公告，不要直接前往撲空。',must:'小石原燒器皿、玻璃工藝小物',tip:'店面僅約 4 坪；現行營業未查證，先確認再去'},
 {n:'大名・赤坂巷弄散步',cat:'tv',area:'大名・赤坂',mins:15,dir:'福岡市中央区大名 赤坂 巷弄',src:'路地裏散步提醒',kw:'路地裏 隱匿 穴場 大名 赤坂 巷弄 小雜貨店 ももち浜ストア',d:'大名・赤坂巷弄裡有很多 4–5 坪的小雜貨店，沒有招牌、開在二樓或巷弄深處，要慢慢走、慢慢看——這正是ももち浜ストア「路地裏の名店」在拍的福岡。排法：從赤坂站往大名方向鑽巷子，和古著店、獨立選貨店排同一個半天，看到喜歡的門面就進去，不設目標地挖寶。',must:'不設目標地逛巷弄，看到小店就進去',tip:'各店公休日不同、很多只收現金'},
 {n:'POETRY READING',cat:'tv',area:'博多區冷泉町',mins:12,dir:'POETRY READING 福岡市博多区冷泉町10-15',src:'隱匿小店（非節目介紹）',kw:'隱匿 穴場 POETRY READING 冷泉町 生活雜貨 選物 呉服町',d:'冷泉町的生活雜貨選物店，巷弄裡的安靜小店（非電視節目介紹，是同類型的隱匿挖寶補充）。地址：博多區冷泉町 10-15，12:00–19:00，週日・週一休——2/21、2/22 去不了，排 2/20 或 2/23 之後。地鐵吳服町站約 304m，離櫛田神社、川端商店街不遠，可排博多舊市街散步順路。',must:'生活雜貨與選物小物',tip:'價格帶：依商品而定；付款方式未查證，先備現金'},
 {n:'JIVE CLASSICS',cat:'tv',area:'博多區銀天町・雜餉隈',mins:20,dir:'JIVE CLASSICS 福岡市博多区銀天町2-1-4',src:'隱匿小店（非節目介紹）',kw:'隱匿 穴場 JIVE CLASSICS 銀天町 雜餉隈 家具 雜貨 古著 LP',d:'銀天町的家具、雜貨、古著與黑膠唱片小店，70 年代靈魂樂氛圍（非電視節目介紹，是同類型的隱匿挖寶補充）。地址：博多區銀天町 2-1-4，西鐵雜餉隈站步行約 2 分。注意：營業時間僅聚合網站寫 11:00–20:00、週二・週三休，未經官方確認——出發前再確認官方公告／IG，不要直接前往。',must:'家具、雜貨、古著與 LP 唱片',tip:'營業時間未查證，先確認再去；價格帶依商品而定，先備現金'}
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
 {n:'ジャンカラ Jankara 天神店',cat:'karaoke',area:'天神（24 小時）',mins:16,d:'軟性飲料喝到飽直接含在室料裡，深夜總價常是五家中最便宜。Web 可先查空室與預約，不用現場碰運氣。',must:'夜間フリータイム會員約 ¥1,490 起，唱整晚選這個',tip:'平日夜間會員 ¥390／30 分、一般 ¥470／30 分（飲料吧含價）'},
 {n:'鶴亀湯',cat:'sento',area:'博多・住吉（飯店同區）',mins:5,d:'離飯店最近的社區錢湯，就在住吉一帶，走路去泡個湯再回飯店睡覺剛好。老派浴場氛圍，泡完在販賣機買瓶牛奶是標準收尾。',must:'大人 ¥550；15:00–23:30',tip:'週日公休——2/21 去不了，排 2/20、2/22、2/24 晚上；毛巾與盥洗用品自備或現場買',limited:'週日休'},
 {n:'本庄湯',cat:'sento',area:'天神・今泉',mins:16,d:'天神逛街區裡的人氣錢湯，評價高、在地人愛用，逛完 PARCO 與百貨走過來泡湯，動線很順。',must:'大人 ¥550；16:00–24:00，是市區開最晚的錢湯之一',tip:'週三公休——2/24 去不了；天神日排 2/21 或 2/23 晚上',limited:'週三休'},
 {n:'大徳湯',cat:'sento',area:'博多・千代',mins:14,d:'博多區的老字號錢湯，有氣泡浴與電氣浴等傳統設備，從博多站搭車一小段就到，觀光客少、氣氛在地。',must:'大人 ¥550；15:00–24:00',tip:'週一公休——2/22 當晚去不了，改排其他晚上',limited:'週一休'},
 {n:'みなと温泉 波葉の湯',cat:'sento',area:'Bayside Place 博多',mins:18,d:'博多灣邊的天然溫泉大眾湯，有露天與岩盤浴，是市區方便的大型溫浴。看完 Marine Messe 的 Live 走過來剛好。',must:'大人約 ¥1,000–1,150；10:00–23:00（受付至 22:15）',tip:'毛巾等備品齊全可空手去；與平井大演唱會同區可連排'},
 {n:'博多天然温泉 八百治の湯',cat:'sento',area:'博多站博多口 步行 5 分',mins:7,d:'車站旁旅館附設的天然溫泉，早、午分段營業到 24:00，長程日回博多站後直接泡湯解疲勞，不用再轉車。',must:'平日 ¥1,200／土日祝 ¥1,400（入湯稅另計）；6:30–9:30、12:00–24:00',tip:'最後一天離開前想泡湯選這家最近'},
 {n:'照葉スパリゾート Teruha Spa Resort',cat:'sento',area:'東區・Island City',mins:30,d:'九州數一數二大的溫浴度假設施：多種浴池、岩盤浴、漫畫與休息區可以待大半天，雨天或放空日的一日型備案。',must:'從博多・天神有接駁或巴士路線，先查官方交通頁',tip:'設施大、人潮多，週末建議早去；館內餐飲與休息區齊全'},
 {n:'SIRUP at Zepp Fukuoka（2/20）',cat:'live',area:'唐人町・地行濱',mins:30,d:'抵達日當晚的 R&B／Soul 人氣歌手專場，Zepp 是福岡最具代表性的大型 Live House（約 1,500 人）。',must:'18:00 開演；站席 ¥8,800、2F 指定席 ¥9,900',tip:'已開賣，先在官方管道確認海外購票方式',limited:'2/20 限定'},
 {n:'平井大 at Marine Messe（2/20–2/21）',cat:'live',area:'博多碼頭',mins:18,d:'連唱兩天的大場館演唱會，夏威夷風格的療癒系現場。場館旁就是 Bayside，散場可接溫泉或宵夜。',must:'16:00 開演；¥11,000',tip:'一般販售 2026/12/5 起，熱門週六場先搶',limited:'2/20–2/21'},
 {n:'UNICORN at 福岡 Sunpalace（2/23）',cat:'live',area:'博多碼頭',mins:18,d:'祝日夜晚的老牌樂團專場，Sunpalace 是福岡經典的音樂廳場地，座席場不用站整晚。',must:'18:00 開演；¥9,500',tip:'白天排長程的人注意回程時間，提早回市區',limited:'2/23 限定'},
 {n:'天神 Live House 巡禮：DRUM LOGOS・BEAT STATION・DRUM Be-1',cat:'live',area:'天神・大名・親不孝通',mins:16,d:'福岡獨立音樂的心臟地帶，三家步行可互相抵達。2/20 有 Billyrrom（LOGOS）、kurayamisaka（BEAT STATION），2/21 有 the band apart（BEAT STATION），小場次會陸續公布。',must:'出發前一週刷各場館月間行程表，挑當晚最想看的一場',tip:'站席入場多另付飲料費約 ¥600；按整理號入場'},
 {n:'柳橋連合市場',cat:'market',grp:'local',area:'中央區春吉（渡邊通站步行約 4 分）',mins:14,dirq:'柳橋連合市場 福岡',kw:'柳橋 連合市場 博多の台所 博多台所 市場 朝市 海鮮丼',d:'通稱「博多の台所」，有「博多的台所」之稱的老市場，約 120 公尺的拱廊裡擠滿鮮魚、明太子、漬物與食堂，料理人跟主婦都會來買菜，不是觀光伴手禮街那種感覺。早上來吃海鮮丼與市場早餐最對味，拱廊有頂、下小雨也能逛。',addr:'福岡市中央區春吉 1-5-1',hours:'8:00–18:00（各店不一）；週日與祝日公休——這趟 2/21、2/23 去不了，排 2/20、2/24 或 2/25 早上',access:'地鐵七隈線渡邊通站步行約 4 分；從博多站搭地鐵／巴士約 14 分',ticket:'免費入場；購物與飲食另計',must:'食堂的海鮮丼、現炸練物、明太子試吃比價',tip:'先吃早餐再慢慢逛，食材最新鮮的時段是早上',limited:'日祝休'},
 {n:'唐戶市場（下關）',cat:'market',grp:'local',area:'門司港對岸・下關',mins:80,dirq:'唐戶市場 下關',kw:'唐戶市場 海鮮 市場 河豚 壽司 下關',d:'週末限定的河豚與海鮮攤市集：週五、六有「活きいき馬関街」，週日與祝日攤位最盛。可以現買握壽司與炸物到海邊吃，與門司港排同一天最順。',addr:'山口縣下關市唐戶町（唐戶市場）',hours:'週五、六為海鮮攤市集日，週日與祝日攤位最盛；平日以各店營業為主，熱門攤中午前就賣完（各攤時間不一，出發前再確認）',access:'JR 門司港站步行到渡輪口，搭關門汽船約 5 分到唐戶；從博多搭 JR 到門司港約 80 分',ticket:'免費入場；購物與飲食另計',must:'這趟 2/21（日）或 2/23（祝）去最熱鬧',tip:'早上先去市場再逛門司港，順序不要反過來'},
 {n:'旦過市場（小倉）',cat:'market',grp:'local',area:'北九州・小倉',mins:55,dirq:'旦過市場 小倉',kw:'旦過市場 北九州台所 市場 小倉',d:'北九州的台所，百年老市場的拱廊商店街，大學丼與在地小吃有名。排小倉城那天順路吃午餐剛好。',addr:'北九州市小倉北區魚町一帶（旦過市場）',hours:'各店不一，多為白天營業、部分店有公休日，出發前再確認想去的店家',access:'JR 小倉站步行約 8 分，或北九州單軌旦過站下車即達；從博多搭新幹線／特急約 55 分',ticket:'免費入場；購物與飲食另計',must:'市場內小吃邊走邊吃，先查各店公休',tip:'與小倉城、門司港可排同一日北九州線'},
 {n:'舞鶴公園跳蚤市集 Fukuoka City Market',cat:'market',grp:'flea',area:'中央區・舞鶴公園三之丸廣場',mins:20,dirq:'舞鶴公園 福岡',kw:'舞鶴公園市集 跳蚤市集 蚤之市 Fukuoka City Market フリーマーケット 舞鶴',d:'在舞鶴公園三之丸廣場舉辦的跳蚤市集，約 200 攤，二手雜貨、古著、手作與小吃都有，是在地人週末挖寶的場子；旁邊就是福岡城跡與大濠公園，可以排半天。',addr:'福岡市中央區城內 1（舞鶴公園三之丸廣場）',hours:'10:00–16:00；每月不定期、約一個月一次，2027 年 2 月場次日期尚未公布，出發前再確認主辦公告',access:'地鐵機場線大濠公園站或赤坂站步行約 7–10 分；從博多約 20 分',ticket:'免費入場；購物另計',must:'二手挖寶要早到；逛完接大濠公園、福岡城跡半日遊',tip:'日期未確認前先列入雷達，不要為未公布的場次改大行程',limited:'檔期制'},
 {n:'CULTUNE 跳蚤市集 in 舞鶴',cat:'market',grp:'flea',area:'中央區・舞鶴公園',mins:20,dirq:'舞鶴公園 福岡',kw:'CULTUNE 跳蚤市集 蚤之市 舞鶴公園市集 フリーマーケット',d:'在舞鶴公園舉辦的跳蚤市集，在地人擺攤的二手、古著、手工與雜貨為主，氣氛比觀光市集更在地。這場已查到在這趟行程內舉辦，是 2/21 自由日最順的上午行程。',addr:'福岡市中央區城內 1（舞鶴公園，廣場位置以主辦公告為準）',hours:'2027/2/21（日）10:00–16:00（已查到）；主辦若臨時變更，出發前再確認主辦公告',access:'地鐵機場線大濠公園站或赤坂站步行約 7–10 分；從博多約 20 分',ticket:'免費入場；購物另計',must:'2/21 當天行程內，詳見上方在地活動表',tip:'雨天可能延期或取消，出發前一晚看主辦公告',limited:'2/21 限定'},
 {n:'唐人町熱鬧市／唐人町跳蚤市集',cat:'market',grp:'flea',area:'中央區・唐人町商店街',mins:18,dirq:'唐人町商店街 福岡',kw:'唐人町 跳蚤市集 蚤之市 商店街 フリーマーケット',d:'在唐人町商店街拱廊內舉辦的在地跳蚤市集，二手雜貨與在地小攤沿著商店街排開，拱廊有頂、下雨也能逛；逛完可順路吃商店街小吃。',addr:'福岡市中央區唐人町（唐人町商店街拱廊內）',hours:'11:00–17:00；每月不定期、約一個月一次，2027 年 2 月場次日期尚未公布，出發前再確認主辦公告',access:'地鐵機場線唐人町站下車即達商店街；從博多約 18 分',ticket:'免費入場；購物另計',must:'拱廊有頂，雨天備案也可考慮（仍以主辦公告日期為準）',tip:'先確認當月場次日期再排行程',limited:'檔期制'},
 {n:'天神步行者天國跳蚤市集',cat:'market',grp:'flea',area:'中央區・天神',mins:15,dirq:'天神 福岡',kw:'天神 跳蚤市集 蚤之市 步行者天國 フリーマーケット',d:'天神封街做步行者天國時段出現的跳蚤市集，就在市中心，逛街順路挖寶最方便；攤位內容依場次而定，以主辦公告為準。',addr:'福岡市中央區天神一帶（步行者天國路段，依主辦公告）',hours:'10:00–21:00；舉辦日期不定期，2027 年 2 月場次尚未公布，出發前再確認主辦公告',access:'地鐵天神站、西鐵福岡（天神）站下車即達；從博多約 15 分',ticket:'免費入場；購物另計',must:'和天神購物排同一天最順，順路逛即可',tip:'封街時段交通會改道，搭巴士的人先查路線',limited:'檔期制'},
 {n:'筥崎宮「風之市場」蚤之市',cat:'market',grp:'shrine',area:'東區・箱崎（筥崎宮參道）',mins:20,dirq:'筥崎宮 福岡',kw:'筥崎宮 風之市場 蚤之市 蚤の市 箱崎 神社',d:'筥崎宮參道的大型蚤之市「風之市場」，約 220 攤，古物、骨董、手作與小吃沿參道排開，是福岡最具代表性的神社蚤之市之一，規模大、要早到才挖得到好貨。',addr:'福岡市東區箱崎 1 一帶（筥崎宮參道）',hours:'每月一次，9:00 或 10:00 開始到 14:00 前後結束；2027 年 2 月場次日期尚未公布，出發前再確認主辦公告',access:'地鐵箱崎宮前站下車步行 0 分（站前即參道）；或 JR 箱崎站步行約 3 分；從博多約 20 分',ticket:'免費入場；購物另計（參拜自由）',must:'早到是關鍵：開展第一小時好貨最多',tip:'結束時間早（14:00 前後），不要排在下午',limited:'每月一次'},
 {n:'護國神社蚤之市',cat:'market',grp:'shrine',area:'中央區・六本松（護國神社參道）',mins:22,dirq:'福岡縣護國神社 福岡',kw:'護國神社 蚤之市 蚤の市 神社 六本松',d:'福岡縣護國神社參道的人氣蚤之市，古物與手作攤位質感好、很受在地人歡迎。這次場次在 2/13–2/14，是行程前一週——這次碰不到，不用特地排，列在這裡是讓大家知道不用為它改行程。',addr:'福岡市中央區谷 1 一帶（福岡縣護國神社參道）',hours:'2027/2/13–2/14 舉辦（行程前一週，這次碰不到）；其他月份場次出發前再確認主辦公告',access:'地鐵七隈線六本松站步行約 8 分，或大濠公園一帶步行前往；從博多約 22 分',ticket:'免費入場；購物另計（參拜自由）',must:'這次碰不到——不用特地排，知道就好',tip:'不要為了這場改機票或行程',limited:'2/13–2/14・這次碰不到'},
 {n:'門司港蚤之市',cat:'market',grp:'shrine',area:'北九州・門司港懷舊區',mins:65,dirq:'門司港レトロ 北九州',kw:'門司港 蚤之市 蚤の市 門司港懷舊',d:'在門司港懷舊區舉辦的蚤之市，配上明治、大正風格的老建築街景，逛市集兼散步拍照；可與門司港懷舊區、唐戶市場排同一天北九州線。',addr:'北九州市門司區（門司港懷舊區一帶，會場以主辦公告為準）',hours:'每月一次；2027 年 2 月場次日期與時間尚未公布，出發前再確認主辦公告（不要憑空排時間）',access:'JR 門司港站步行約 5 分；從博多搭 JR 約 65 分',ticket:'免費入場；購物另計',must:'先確認場次日期，再決定北九州日排哪天',tip:'日期未公布前不要先訂北九州行程',limited:'每月一次'},
 {n:'雜餉隈蚤之市',cat:'market',grp:'shrine',area:'博多區・銀天町商店街（雜餉隈）',mins:25,dirq:'銀天町商店街 雜餉隈 福岡',kw:'雜餉隈 蚤之市 蚤の市 銀天町 商店街',d:'在雜餉隈銀天町商店街舉辦的蚤之市，在地生活感很濃的商店街市集，觀光客少，適合想看福岡日常街區的人。',addr:'福岡市博多區銀天町一帶（銀天町商店街）',hours:'12:00–18:00；每月一次，2027 年 2 月場次日期尚未公布，出發前再確認主辦公告',access:'西鐵天神大牟田線雜餉隈站下車步行即達商店街；從博多約 25 分',ticket:'免費入場；購物另計',must:'時間是中午到傍晚，適合排下午的空檔',tip:'先確認當月場次日期再去',limited:'每月一次'},
 {n:'United Cinemas Canal City 13',cat:'cinema',area:'Canal City 博多 4F（飯店對面）',mins:3,d:'離飯店最近的大型影城，13 廳有 IMAX 雷射、4DX 與 ScreenX，晚上回飯店前看一場晚場最方便。',must:'大片選 IMAX 或 4DX 廳；先在官網查字幕版場次',tip:'一般 ¥2,000；IMAX 加價約 ¥700、4DX 約 ¥1,000 起（以官網為準）'},
 {n:'T・ジョイ博多',cat:'cinema',area:'JR 博多 City 直結',mins:6,d:'博多站直結的影城，有 Dolby Cinema 廳，動畫電影與話題作的場次多，轉車空檔或雨天躲進來看一場剛好。',must:'動畫劇場版常有入場特典，先查官網公告',tip:'特典數量有限，首週場次先預約劃位'},
 {n:'TOHO Cinemas 天神・Solaria 館',cat:'cinema',area:'天神 Solaria Plaza 7F',mins:15,d:'天神逛街正中心的影城，逛完百貨直接上樓看電影，晚場結束還接得上宵夜與地鐵。',must:'先查 TOHO 的優惠日（每月 1 日等）與晚場優惠',tip:'日片多為日文字幕或無字幕，看不懂日文先選洋片字幕版'},
 {n:'kino cinema 天神・KBC Cinema',cat:'cinema',area:'天神・警固一帶',mins:17,d:'迷你戲院路線：藝術片、獨立電影與動畫小品的選片比大型影城更刁，影迷組的私房行程。',must:'出發前查兩館的月間節目表，常有經典重映',tip:'座位少，熱門場次先線上劃位'},
 {n:'中洲屋台＋那珂川河畔（深夜版）',cat:'night',area:'中洲',mins:12,d:'福岡夜晚的代名詞：約百攤屋台沿那珂川點燈，拉麵、餃子、關東煮配河岸夜景。吃完沿河散步到春吉橋拍照。',must:'18:00 起陸續開攤到凌晨 1–2 點；先看價目表再入座（市府規定要明碼標價）',tip:'多為現金支付；雨天與強風日可能休息'},
 {n:'福岡塔夜景',cat:'night',area:'百道濱',mins:30,d:'展望台開到 22:00，234 公尺高空看博多灣與市區燈火，二月有季節點燈。與福岡市博物館、海濱散步排同區。',must:'日落前半小時上塔，一次收夕陽與夜景',tip:'風大日展望台可能調整營業，先查官網'},
 {n:'那珂川夜間遊船 River Cruise',cat:'night',area:'中洲・天神中央公園旁乘船',mins:14,d:'約 30 分的河上夜遊，從水面看屋台燈火與中洲霓虹，是散步之外的另一種夜景打開方式。',must:'先查當日班次與天候，熱門時段先預約',tip:'冬季河面風大，保暖外套必備'},
 {n:'福岡 Open Top Bus 夜景路線',cat:'night',area:'市役所前發車',mins:16,d:'約 80 分的敞篷巴士夜景行程，經博多站、Bayside、PayPay 巨蛋到福岡塔，還會上都市高速看夜景，懶人式夜遊。',must:'先在官網預約座位，熱門日容易滿席',tip:'二月夜間風冷，坐上層要穿夠保暖'},
 {n:'唐吉訶德中洲店＋一蘭本社總本店（深夜補給線）',cat:'night',area:'中洲',mins:12,d:'深夜最後一站：唐吉營業到深夜可補貨掃零食，一蘭總本店在中洲、營業時間長，吃完拉麵走回飯店剛好結束一天。',must:'唐吉先湊折扣門檻再結帳（見購物券分頁）',tip:'深夜時段熱門拉麵仍可能排隊，抓 30 分彈性'},
 {n:'MAPPA EXPO 15th Anniversary（福岡亞洲美術館）',cat:'rainy',area:'中洲川端・Riverain 7–8F',mins:12,d:'這趟雨天備案的第一名：MAPPA 15 週年大展福岡場（1/30–3/28），鏈鋸人、巨人、咒術的原畫與立體展示，前期展到 3/2。地鐵中洲川端站直通，下雨完全不用撐傘。',must:'一般前賣 ¥2,000（當日 ¥2,200）；週五、六開到 20:00 適合晚場',tip:'週三休館——2/24 不能去；周邊商品區熱門品項先買',limited:'至 3/28',ref:'https://expo.mappa.co.jp/'},
 {n:'名偵探柯南 動畫 30 週年展 福岡會場（JR九州ホール）',cat:'rainy',area:'JR 博多 City 9F（博多站直結）',mins:6,dirq:'JR九州ホール 博多',kw:'柯南 名偵探 名探偵コナン コナン展 conan 30周年 展覽 anime アニメ',d:'「放送 30 週年記念 TV アニメ 名探偵コナン展」福岡會場，開展日 2/20 就是全團抵達當天，地點在博多站直結的 JR 博多 City 9 樓 JR 九州大廳——下雨、太冷或抵達日下午有空檔都能直接去，ANIME 迷必排。展期 2027/2/20–3/22，10:00–18:00（最後入場 17:30）。',must:'僅入場預售 ¥2,000／當日 ¥2,200；附特典（壓克力展示架）預售 ¥5,500／當日 ¥5,700；語音導覽 ¥700（柯南、怪盜基德、安室透、赤井秀一、灰原哀配音）',tip:'2/20–2/21 是指定日期時間預約制（指定券與特典券只有 Lawson Ticket 賣），預售 2026/12/19 10:00 起在 Lawson Ticket、Ticket Pia、asoview 開賣，想開展日去的人請先買好；學生票另有優惠，出發前再確認官方公告',limited:'2/20–3/22',ref:'https://tvconanten-30th.jp'},
 {n:'福岡市美術館（大濠公園）',cat:'rainy',area:'大濠公園',mins:20,d:'前川國男設計的經典美術館，收藏展展到 2027/3/31：達利、巴斯奇亞、草間彌生南瓜都在這。雨天在大濠公園散步改成館內慢逛。',must:'常設收藏 ¥200 級的親民票價，特展另計',tip:'週一休館——2/22 去不了'},
 {n:'福岡市博物館（百道濱）',cat:'rainy',area:'百道濱・福岡塔旁',mins:30,d:'國寶金印「漢委奴國王」常設展示，福岡與東亞交流史一次看懂。可與福岡塔排同一區，雨天晴天都成立。',must:'常設展票價親民，先查特展檔期',tip:'週一休館——2/22 去不了'},
 {n:'teamLab Forest 福岡',cat:'rainy',area:'BOSS E・ZO FUKUOKA 5F（PayPay 巨蛋旁）',mins:30,d:'全室內的沉浸式數位藝術：捕捉收集的森林要用 App 抓動物，運動森林可以跳與爬，是下雨天最有活力的選項。',must:'先在官網預約入場時段，熱門日當天買不到',tip:'穿好活動的鞋，裙裝玩運動區不方便'},
 {n:'福岡市科學館（六本松）',cat:'rainy',area:'六本松',mins:22,d:'互動科學展品與天象儀，展示室和天象儀各 ¥510，大人也能玩半天。六本松一帶有蔦屋書店與咖啡店可接著逛。',must:'天象儀場次先查時刻表，熱門節目先劃位',tip:'週二休館但祝日開館、翌平日休：2/23（二・祝日）開館、2/24（三）休館'},
 {n:'Marine World 海之中道 水族館',cat:'rainy',area:'海之中道',mins:40,d:'九州海洋生物為主的大型水族館，海豚秀與沙丁魚風暴是招牌；與海之中道公園同區，雨勢不大時可連排。',must:'先查表演時刻表安排入館時間',tip:'從博多站搭 JR 香椎線直達海ノ中道站'}
];
/* ---------- 晨間・早起（mbakery 麵包店／mwalk 散步路跑／mfood 早市早餐） ---------- */
ACTS.push(
 {n:'AMAM DACOTAN 六本松本店',cat:'mbakery',area:'六本松（福岡麵包排隊天花板）',mins:25,d:'福岡最有名的排隊麵包店本店，惣菜麵包與明太子法國是招牌，麵包種類多到像麵包博物館。約早上 7:00 開店（以官方公告為準），開店前就有人龍，假日更誇張。',must:'建議開店前 20–30 分鐘到（週末與祝日提早 30–45 分）；熱門的明太子法國、招牌惣菜麵包常在中午前後賣完，下午只剩零星品項',tip:'地鐵七隈線六本松站步行約 5 分；內用區小，多數人外帶去大濠公園吃，兩邊順路'},
 {n:'DACOMECCA 博多店',cat:'mbakery',area:'博多站前（AMAM DACOTAN 姊妹品牌）',mins:7,d:'離飯店與博多站最近的名店選項，不用早起搭車就能排到。炭烤蔬菜與粗腸熱狗麵包是招牌，早上約 7:00 開門（出發前請再確認），趕行程的日子也能先買好帶著走。',must:'平日開店後 30 分鐘內人較少；週末建議開店前 10–15 分鐘到，熱門品項中午前陸續賣完',tip:'博多站博多口步行約 5 分；買完可直接搭車或回飯店，動線最省時'},
 {n:'Pain Stock パンストック 天神店',cat:'mbakery',area:'天神中央公園內',mins:15,d:'福岡麵包代表名店，天神店就開在中央公園裡，買完可以在公園長椅直接開吃。招牌明太子法國外酥內 Q，是許多人心中的福岡第一名。約早上 8:00 開店（出發前請再確認）。',must:'建議開店前 15 分鐘到；明太子法國出爐就被掃貨，常在中午到下午 2 點左右賣完，想買整條請早',tip:'地鐵天神站步行約 8 分；箱崎本店（約早上 8:00 開店）品項更齊，排本店的人要有排 30 分鐘以上的心理準備'},
 {n:'I’m donut? 福岡店',cat:'mbakery',area:'天神南',mins:16,d:'生甜甜圈熱潮的原點品牌，口感濕潤像法式吐司，原味、開心果與福岡感的明太子口味都值得試。約早上 9:00 開店（出發前請再確認），不算太早起也排得到。',must:'平日下午人較少，但熱門口味可能先賣完；想吃齊口味請開店後 1 小時內到，週末先抓排隊 20–30 分',tip:'地鐵天神南站步行約 3 分；甜甜圈不耐放，買了當天吃完，適合當晨間散步的獎勵'},
 {n:'THE FULL FULL HAKATA',cat:'mbakery',area:'櫛田神社前（離飯店最近的排隊店）',mins:7,d:'離飯店只要幾分鐘的百名店麵包店，每天現烤 50 次以上，現烤明太子法國出爐時整間店都是香氣。約早上 9:00 開店（出發前請再確認），適合排在櫛田神社清晨散步之後。',must:'開店前 10 分鐘到幾乎不用等太久；現烤明太子法國整條約 ¥500，熱門時段一出爐就賣完，看到剛出爐先拿',tip:'地鐵櫛田神社前站步行約 3 分；買完步行回飯店只要約 5 分鐘，麵包還是熱的'},
 {n:'大濠公園環池一圈',cat:'mwalk',area:'中央區（福岡晨間運動中心）',mins:20,d:'福岡人晨跑與散步的第一名場地：環池步道一圈約 2 公里，全程平坦舖裝、沿途有距離標示，清晨有大量在地跑者與散步的人，氣氛很好。池邊可順遊福岡市美術館外觀與星巴克。',must:'距離約 2 公里：散步約 30 分鐘、慢跑約 12–18 分鐘；適合散步也適合路跑，新手友善',tip:'路面：平坦舖裝步道，雨後局部微滑；廁所：園內多處；補水：自動販賣機與公園旁 Starbucks；地鐵大濠公園站出站即達'},
 {n:'舞鶴公園・福岡城跡',cat:'mwalk',area:'中央區（大濠公園旁）',mins:22,d:'和大濠公園相鄰的歷史散步區：沿著護城河與石牆上到天守台，可以俯瞰福岡市區與大濠公園，清晨人少、視野最好。可以跟大濠公園環池接成一條 3–4 公里的晨間路線。',must:'園內繞行約 1.5–2.5 公里、40–60 分鐘；以散步為主，部分石階與坡道不適合路跑',tip:'路面：石板、石階與緩坡混合，穿好走的鞋；廁所：園內有公廁；補水：園內販賣機較少，先在大濠公園側買好水'},
 {n:'櫛田神社清晨散步＋博多舊市街',cat:'mwalk',area:'博多舊市街（飯店步行圈）',mins:6,d:'離飯店最近的晨間散步：清晨的櫛田神社幾乎沒有遊客，可以安靜參拜、看巨大的飾り山笠，再沿著博多舊市街散步到川端通商店街，商店街有屋頂、不怕小雨。',must:'全程約 1–1.5 公里、30 分鐘內；純散步路線，節奏慢，適合出發日或集合日前的輕量活動',tip:'路面：平坦好走；廁所：神社境內與商店街有公廁；補水：沿路超商與販賣機多；散步完順路去 FULL FULL 或 FUK COFFEE 吃早餐'},
 {n:'那珂川沿岸（住吉—中洲）',cat:'mwalk',area:'那珂川河畔（飯店出門即達）',mins:5,d:'從飯店旁的住吉沿那珂川往中洲方向的河畔步道，清晨可以看河面晨光與中洲的倒影，折返點彈性、不用搭車，是時間最短的晨間運動選項。',must:'來回約 2–3 公里：散步約 35–45 分鐘、路跑約 15–25 分鐘；平坦直線，適合路跑配速練習',tip:'路面：舖裝河畔步道，橋下與路口要停等紅燈；廁所：沿路較少，先在飯店解決；補水：中洲一帶超商密集'},
 {n:'百道濱海濱（ももち浜）',cat:'mwalk',area:'百道・福岡塔下',mins:30,d:'沿著博多灣的人工海灘步道，清晨看海平面日出、遠眺能古島與福岡塔，海風大但景色是市區第一名。可以跟福岡塔、百道一帶的飯店早餐行程排在一起。',must:'海濱步道單程約 1.5 公里，來回約 3 公里、散步約 50 分鐘；適合散步與輕鬆慢跑',tip:'路面：舖裝步道與沙灘交界，跑步走舖裝段；廁所：海濱公園內有公廁；補水：公園販賣機與附近超商；清晨海風冷，保暖要比市區多一級'},
 {n:'海之中道海濱公園晨間散策',cat:'mwalk',area:'東區・海之中道',mins:40,d:'超大型國營公園的晨間版本：花田、草原與海景步道，園區大到可以走上半天。注意開園時間約早上 9:30（季節不同，出發前請再確認），它比較像「早一點出門的上午行程」，不是早餐前的運動。',must:'園內步道 3 公里以上，可依體力縮短；以散步為主，適合排在自由日的上午，不要排 2/22',tip:'路面：舖裝與草地混合；廁所與補水點園內多處；JR 香椎線海ノ中道站出站即達，從博多約 30 分'},
 {n:'柳橋連合市場早餐',cat:'mfood',area:'中央區春吉',mins:14,d:'「博多的台所」早市早餐：市場約早上 8:00 起各店陸續開門（各店不一），食堂的海鮮丼、在地人排隊的早餐定食、現炸練物都能當早餐，拱廊有頂，下小雨也能逛。',must:'建議 8:30–10:00 到，食材最新鮮、熱門食堂還不用排太久；先吃早餐再慢慢逛市場',tip:'週日與祝日公休——2/21、2/23 去不了，排 2/20、2/24、2/25 早上；地鐵渡邊通站步行約 4 分'},
 {n:'FUK COFFEE 祇園店',cat:'mfood',area:'祇園（離飯店最近的早開咖啡）',mins:8,d:'機場主題的人氣咖啡店，祇園店離飯店最近，約早上 8:00 開門（出發前請再確認）。招牌是冰淇淋布丁配拿鐵，當早餐甜點份量剛好，也是排隊麵包店之外的輕量選項。',must:'開店後 30 分鐘內人最少；假日上午會開始排隊，想內用請早',tip:'地鐵櫛田神社前站步行約 1 分；可以跟櫛田神社清晨散步排在同一條路線'},
 {n:'大地のうどん 博多站地下（早開烏龍麵）',cat:'mfood',area:'博多站地下',mins:6,d:'想吃熱的鹹早餐時的答案：博多站地下早上約 7:00 就開門的烏龍麵（出發前請再確認），招牌是比臉大的牛蒡天婦羅，湯頭清甜，出餐快，吃完直接搭車開始一天行程。',must:'招牌肉ごぼう天うどん；早上通勤時段在地人潮多，但翻桌快，不用久等',tip:'博多站地下街直結；適合長程日出發前快速吃飽'},
 {n:'超商晨間補給（飯店周邊）',cat:'mfood',area:'住吉・博多站周邊',mins:3,d:'最穩定的備案：7-Eleven、LAWSON、FamilyMart 清晨就補滿飯糰、熱咖啡、三明治與優格，集合日（尤其 2/22）或下雨天不想出門排隊時，前一晚先買好、早上在飯店吃完就出發。',must:'推薦組合：鮭魚或明太子飯糰＋熱咖啡＋優格；2/22 集合日請前一晚買好，不要早上臨時找',tip:'三家超商的強項比較在「連鎖店・生活購物」分頁；飯店步行 3 分鐘內就有超商'}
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
   +'<p class="desc">'+brief(c.d,!!(c.addr||c.hours))+'</p>'
   +closedHtml(c.n)
   +facts
   +(c.must&&cleanNote(c.must)?'<div class="must">重點：'+cleanNote(c.must)+'</div>':'')
   +'<div class="trans">'+(c.tip&&cleanNote(c.tip)?cleanNote(c.tip)+'<br>':'')+'從博多約 '+c.mins+' 分</div>'
   +'<div class="links"><a class="btn sm ghost" target="_blank" rel="noopener" href="'+gDir(c.dirq||(c.n+' 福岡'))+'">Google 路線</a>'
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
function omiCard(o){
  return '<article class="card" data-ocat="'+o.cat+'"'+(o.ident?' data-ident="'+o.ident+'"':'')+'><div class="head"><h3>'+o.n+'</h3></div>'
   +'<p class="desc">'+brief(o.d,true)+'</p>'
   +(CLOSED[o.n]?closedHtml(o.n):'')
   +(o.who?'<div class="omi-who"><div class="omi-who-title">適合誰／產業・身分推薦</div><div>'+o.who+'</div></div>':'')
   +(o.must&&cleanNote(o.must)?'<div class="must">挑法：'+cleanNote(o.must)+'</div>':'')
   +'<div class="trans">參考價：<b>'+cleanNote(o.price)+'</b><br>保存：'+cleanNote(o.life)+'<br>哪裡買：'+cleanNote(o.where)+'</div>'
   +'<div class="links"><a class="btn sm ghost" target="_blank" rel="noopener" href="'+gSearch(o.n+' 福岡')+'">地圖搜尋購買點</a></div></article>';
}
document.getElementById('omiCards').innerHTML=OMIYAGE.map(omiCard).join('');
function applyOmiFilter(){
  var visible=0;
  document.querySelectorAll('#omiCards .card').forEach(function(card){
    var catOk=(currentOmiCat==='all'||(','+card.dataset.ocat+',').indexOf(','+currentOmiCat+',')>=0);
    var identOk=(currentOmiIdent==='all'||(card.dataset.ident&&(','+card.dataset.ident+',').indexOf(','+currentOmiIdent+',')>=0));
    var show=catOk&&identOk;
    card.classList.toggle('hidden',!show);
    if(show)visible++;
  });
}
function syncOmiChips(){
  document.querySelectorAll('.omi-chip').forEach(function(x){x.setAttribute('aria-pressed',x.dataset.o===currentOmiCat?'true':'false');});
  document.querySelectorAll('.ident-chip').forEach(function(x){x.setAttribute('aria-pressed',x.dataset.ident===currentOmiIdent?'true':'false');});
}
document.querySelectorAll('.omi-chip').forEach(function(ch){
  ch.addEventListener('click',function(){
    currentOmiCat=ch.dataset.o;
    currentOmiIdent='all';
    syncOmiChips();
    applyOmiFilter();
  });
});
document.querySelectorAll('.ident-chip').forEach(function(ch){
  ch.addEventListener('click',function(){
    currentOmiIdent=ch.dataset.ident;
    currentOmiCat=(currentOmiIdent==='all'?'all':'omamori');
    syncOmiChips();
    applyOmiFilter();
  });
});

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
'福岡':'福岡：住宿基地。太宰府 40 分、柳川 1 小時、糸島與門司港約 1–1.5 小時，當日來回。',
'佐賀':'佐賀：武雄溫泉（特急約 1 小時）、有田燒小鎮。',
'長崎':'長崎：單程約 2 小時，排整日；豪斯登堡有博多直達特急。',
'熊本':'熊本：新幹線約 40 分，熊本城當日來回；阿蘇・草千里在 2/22 一日遊。',
'大分':'大分：由布院特急約 2 小時（由布院之森先劃位），別府地獄同線；巴士考慮 SUNQ PASS。',
'宮崎':'宮崎：高千穗峽在 2/22 一日遊，不建議自行搭車；青島神社太遠先跳過。',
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
  ['元祖本吉屋 鰻魚蒸籠飯','せいろ蒸し發源店，秘傳醬汁拌飯＋炭烤鰻魚二度蒸','せいろ蒸し ¥4,800・定食 ¥5,900','https://www.motoyoshiya.jp/access/','週一休——2/22（一）去不了','food|柳川 若松屋／本吉屋 鰻魚蒸籠飯'],
  ['若松屋 鰻魚蒸籠飯','川下り下船處附近的老店，和本吉屋二選一或都試','','柳川 若松屋 うなぎ','週三休——2/24（三）去不了','food|柳川 若松屋／本吉屋 鰻魚蒸籠飯'],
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
  ['糸島牡蠣小屋 炭烤牡蠣','岐志・船越漁港冬季限定，自己炭烤糸島カキ','牡蠣 1kg 約 ¥1,200–¥1,500（炭代另計）','https://www.crossroadfukuoka.jp/feature/itoshima-kaki','各店不同；週二定休店 2/23 休','food|糸島牡蠣小屋（岐志漁港）'],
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
  ['草千里休息站小吃','2/22 一日遊停留點的輕食與飲料補給','','草千里 売店 軽食','未查證',''],
  ['阿蘇牛奶布丁・優格','在地乳製品小甜點，邊看草原邊吃','','阿蘇 ミルクプリン ヨーグルト','未查證','']
 ]],
 ['紀念品・用品',[
  ['阿蘇ミルク牧場乳製品','起司、奶油與冰淇淋等牧場直營乳製品','','らくのうマザーズ 阿蘇ミルク牧場','週二休——2/23（二）去不了',''],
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
    if(page==='omiyage'){try{currentOmiCat='all';currentOmiIdent='all';}catch(e2){}document.querySelectorAll('.omi-chip').forEach(function(x){x.setAttribute('aria-pressed',x.dataset.o==='all'?'true':'false');});document.querySelectorAll('.ident-chip').forEach(function(x){x.setAttribute('aria-pressed',x.dataset.ident==='all'?'true':'false');});document.querySelectorAll('#omiCards .card').forEach(function(c){c.classList.remove('hidden');});}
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
  var PAGE_LABELS={home:'總覽・每日安排',map:'九州地圖探索',food:'美食（Tabelog）',spots:'景點篩選',tours:'一日遊・旅行團',pass:'交通票券',sim:'上網 eSIM',coupon:'購物優惠券',chains:'連鎖店・生活購物',limited:'期間限定',fun:'娛樂總覽',karaoke:'Karaoke',sento:'錢湯・大眾湯',live:'音樂・Live House',market:'市集・市場',cinema:'電影院',night:'深夜夜遊',morning:'晨間・早起',rainy:'雨天備案',omiyage:'伴手禮',mustbuy:'必吃必買清單',digs:'挖寶・選物・古著',japanese:'實用旅行日文'};
  function sNorm(s){return String(s||'').toLowerCase().replace(/[’‘`]/g,"'").replace(/'/g,'').replace(/[・·]/g,' ').replace(/\s+/g,' ').trim();}
  function snippet(s,n){s=plainText(String(s||'').replace(/<[^>]*>/g,'')).replace(/\s+/g,' ').trim();return s.length>n?s.slice(0,n)+'…':s;}
  /* 中英日同義詞：打 coffee 也找得到「咖啡」、打 sukia 也找得到「すき家」 */
  var SYN=[['coffee','咖啡','cafe','カフェ','喫茶'],['ramen','拉麵','ラーメン','らーめん'],['sukiya','すき家'],['matsuya','松屋'],['yoshinoya','吉野家'],['chiikawa','吉伊卡哇','ちいかわ'],['pokemon','寶可夢','ポケモン','皮卡丘'],['animate','安利美特','アニメイト'],['karaoke','卡拉ok','カラオケ','ktv','唱歌'],['sento','錢湯','銭湯','大眾湯','泡湯'],['onsen','溫泉','温泉','大眾湯'],['esim','sim卡','上網','網卡'],['daiso','大創','ダイソー'],['yodobashi','ヨドバシ'],['biccamera','ビックカメラ'],['donki','唐吉訶德','ドンキ','donquijote'],['maid','女僕','メイド'],['live','演唱會','livehouse','音樂祭'],['market','市集','市場','マルシェ'],['cinema','電影院','電影','映画'],['museum','美術館','博物館','展覽'],['japanese','日文','日本語','日語'],['sumimasen','すみません','不好意思'],['allerg','過敏','アレルギー'],['shichaku','試穿','試着','試衣'],['morning','晨間','早起','早餐','朝食','モーニング','早朝'],['bakery','麵包','パン','ベーカリー'],['run','路跑','散步','跑步','ランニング','さんぽ'],['tour','一日遊','旅行團','跟團','ツアー','日歸'],['klook','客路'],['kkday'],['takachiho','高千穗','高千穂'],['yufuin','由布院','湯布院'],['charter','包車','包車一日遊'],['貓咖','貓咖啡','猫カフェ','neko'],['狗咖','狗咖啡','犬カフェ'],['小豬','微型豬','mipig','マイクロブタ','ブタカフェ'],['薩摩耶','samoyed','サモエド'],['貓頭鷹','ふくろう','フクロウ','owl'],['刺蝟','ハリネズミ','hedgehog'],['動物咖啡廳','動物カフェ','動物'],['比熊','bichon','ビション'],['mocha','モカ'],['keurig','キューリグ'],['moffle','モッフル'],['素食','蔬食','vegan','vegetarian','ベジタリアン','ヴィーガン'],['全素'],['蛋奶素'],['五辛','無五辛','五辛素'],['yadokari'],['bugoro'],['sonu'],['蚤之市','蚤の市','のみのいち','蚤市'],['跳蚤市集','跳蚤','フリーマーケット','跳蚤市場','fleamarket'],['梅花祭','梅まつり','太宰府梅花祭'],['光之道','光の道','ひかりのみち'],['雛祭','ひな祭り','雛まつり','柳川雛祭'],['燈會','灯会','ランタン','長崎燈會','燈籠'],['牡蠣小屋','かき小屋','牡蠣','蠔'],['梅園','梅花','うめ','梅'],['必買','伴手禮','お土産','土產','名產'],['通りもん','通饅頭','とおりもん'],['梅枝餅','うめがえもち'],['明太子','めんたいこ','mentaiko'],['御守','お守り','omamori','御守り'],['學業','学業','學業御守'],['結緣','縁結び','結緣御守'],['御朱印','ご朱印'],['sugarbutter','シュガーバター'],['研究生','考生','論文','口試','申請學校','考生家長','學業鉛筆'],['科技業','上班族','工程師','轉職','求職','升遷','仕事守','就職'],['創業','生意','業務','商人','開店','生意興隆','破魔矢'],['脫單','結緣','人脈','良緣','勾玉','情侶'],['出差','開車族','交通安全'],['長輩','家人健康','健康長壽','梅守','心身健康'],['追星','推し活','推活','神席','神席祈願','良席','良席祈願','當選祈願','抽票','演唱會','應援色','推し色','推し','遠征'],['藍瓶','blue bottle','ブルーボトル','天神藍瓶','博多藍瓶','blue bottle coffee'],['shake shack','シェイクシャック','shakeshack'],['清流公園','seiryu','canal base','キャナルベース','lumina'],['柯南','名偵探','名探偵コナン','conan','コナン'],['gabbi','ガッビ'],['南蔵院','南藏院','涅槃','臥佛','涅槃像','臥佛像'],['九大の森','九大之森','落羽杉'],['志賀島','志賀海神社','金印公園'],['めんたい重','明太子重'],['一雙','一双','いっそう'],['兼虎','けんとら','kanetora'],['千年門','千年门','寺町','承天寺'],['動植物園','動物園','植物園','南公園'],['とり田','toriden'],['一蘭太宰府','合格拉麵','合格ラーメン','五角碗'],['有村竜太朗','有村龍太朗','insa'],['北九州馬拉松','北九州マラソン','馬拉松','マラソン'],['新開店','新店','ニューオープン','新開幕'],['公休','休店','休園','休館','定休日','休業日','公休日','店休日'],['挖寶','古著','vintage','二手','古着','ヴィンテージ'],['雜貨','選物','生活雜貨','zakka','雑貨'],['竹編','竹細工','工藝小物'],['beams','ビームス'],['uniqlo','ユニクロ','優衣庫'],['gu','ジーユー'],['jam','古着屋jam'],['西海岸','nishikaigan','anchor'],['オモウマい店','オモウマ','デカ盛り','大盛り','平價','便宜','大份量','學生食堂'],['ワンコイン','500円','500','一枚硬幣','五百日圓'],['ももち浜ストア','ももち浜','テレビ西日本','路地裏','隱匿','穴場','電視介紹','ヒマつ武士'],['大和家','パワー定食','唐揚丼','とり唐揚丼'],['學生','学生','student'],['知味観','ヤング'],['松尾商店','半炒飯吃到飽','無限半チャーハン']];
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
  SPOTS.forEach(function(s){addEntry(s.n,'spots',s.d,s.pref+' '+s.area+' '+(s.cats||[]).join(' ')+' '+s.t+' '+(s.kw||'')+' '+(s.warn||'')+' 公休日 休店日 休園 休館 '+(CLOSED[s.n]||'公休日未查證'));});
  if(typeof TOURS!=='undefined'){TOURS.forEach(function(t){addEntry(t.n,'tours',t.d,t.area+' '+(TOURLABEL[t.route]||'')+' '+t.platform+' Klook KKday 一日遊 旅行團 跟團 tour '+t.price+' '+t.stops+' '+t.meet);});}
  FOODS.forEach(function(f){addEntry(f.n,'food',f.d,'公休日 休店日 休園 休館 '+(CLOSED[f.n]||'公休日未查證')+' '+f.area+' '+(f.kw||'')+' '+(f.must||'')+' '+f.t+(f.facts?' '+f.facts.map(function(x){return x[0]+' '+x[1];}).join(' '):'')+((f.cats&&f.cats.indexOf('cafe')>=0)?' 咖啡 咖啡廳 cafe coffee コーヒー カフェ 喫茶':'')+((f.cats&&f.cats.indexOf('animal')>=0)?' 動物咖啡廳 動物カフェ animal cafe '+(f.animal||'')+' '+(f.kw||''):'')+((f.cats&&f.cats.indexOf('veg')>=0)?' 素食 蔬食 素食友善 vegan vegetarian ベジタリアン ヴィーガン '+(f.vtag||'')+' '+(f.kw||''):''));});
  CHAINS.forEach(function(c){addEntry(c.n,c.cat==='limited'?'limited':'chains',c.d,'公休日 休店日 休園 休館 '+(CLOSED[c.n]||'公休日未查證')+' '+c.area+' '+(CHAINLABEL[c.cat]||'')+' '+(c.must||'')+' '+(c.tip||''));});
  var ACT_PAGE={karaoke:'karaoke',sento:'sento',live:'live',market:'market',cinema:'cinema',night:'night',rainy:'rainy',mbakery:'morning',mwalk:'morning',mfood:'morning'};ACTS.forEach(function(c){addEntry(c.n,ACT_PAGE[c.cat]||'fun',c.d,'公休日 休店日 休園 休館 '+(CLOSED[c.n]||'公休日未查證')+' '+c.area+' '+(FUNLABEL[c.cat]||'')+' '+(c.must||'')+' '+(c.tip||'')+' '+(c.addr||'')+' '+(c.hours||'')+' '+(c.access||'')+' '+(c.ticket||'')+' '+(c.kw||''));});
  DIGS.forEach(function(c){addEntry(c.n,'digs',c.d,'挖寶 古著 vintage 二手 雜貨 選物 竹編 公休日 休店日 '+(CLOSED[c.n]||'公休日未查證')+' '+c.area+' '+(DIGLABEL[c.cat]||'')+' '+(c.must||'')+' '+(c.tip||'')+' '+(c.kw||'')+' '+(c.src||''));});
  addEntry('天神・博多品牌巡禮路線','digs','Solaria Plaza 一次逛 HARE、LOWRYS FARM、DOORS；福岡 PARCO 一次逛 HARE、URBAN RESEARCH（2027/2/28 閉館、這趟是最後一週）；Canal City 一次逛 LAKOLE、niko and...、GLOBAL WORK；mina 天神逛 UNIQLO、GU','LAKOLE ラコレ niko ニコアンド HARE ハレ GLOBAL WORK LOWRYS FARM URBAN RESEARCH DOORS SENSE OF PLACE FREAKS STORE AZUL moussy WEGO SPINNS 日系休閒品牌 巡禮路線','使用者喜歡的日系休閒品牌＋同風格推薦');
  addEntry('大名古著徒步路線','digs','從天神站出發，大名巷弄步行串連西海岸、TWOFACE、alconne、Ace in the Hole、古着屋 JAM，留半天慢慢逛','古著 vintage 二手 挖寶 大名 徒步路線','大名古著徒步路線');
  addEntry('隱匿挖寶店怎麼找','digs','沒有招牌、開在二樓或巷弄深處是常態，Google Maps 先存好位置、營業時間出發前再確認、很多小店只收現金','ももち浜ストア 路地裏 隱匿 穴場 電視介紹 挖寶 巷弄','隱匿挖寶店怎麼找');
  addEntry('平價大份量・學生食堂','food','オモウマい店介紹的便宜大份店＋ワンコイン午餐：大和家唐揚丼、知味観ヤング、松尾商店半炒飯吃到飽，郊區三家離博多較遠這次不排','オモウマい店 デカ盛り 大盛り ワンコイン 500円 學生 平價 便宜 大份量 學生食堂','平價大份量・學生食堂');
  addEntry('行程期間公休提醒','home','2/20–2/25 每天哪些店家景點公休：2/22 週一休最多、2/24 週三休館多，FILTER SUPPLY 週四休 2/25 去不了','公休 休店 休園 休館 週一休 週四休 公休提醒 撲空','行程期間公休提醒（2/20–2/25）');
  addEntry('太宰府梅花祭','market','2/25 太宰府天滿宮梅花祭：巫女手持梅枝獻舞，境內約 200 種、6,000 株梅，2027 年是 25 年一次的式年大祭年；當天也是天神日，參道梅枝餅有艾草口味','梅花祭 太宰府 梅まつり 在地活動表 2/20-2/25 剛好碰得到','太宰府梅花祭');
  addEntry('長崎燈會','market','2/5–2/21 長崎燈會，2/20–2/21 是這趟行程能碰到的最後兩天，可當天來回，2/20 有皇帝遊行','燈會 長崎灯会 ランタン 在地活動表','長崎燈會');
  addEntry('柳川雛祭','market','2/11–4/3 柳川雛祭，整段行程都在期間內，可排太宰府＋柳川同一天','雛祭 ひな祭り 柳川 在地活動表','柳川雛祭');
  addEntry('宮地嶽神社光之道（在地活動表）','market','2/19–2/28 宮地嶽神社光之道：夕陽落在參道正中央，特別祈願祭期間；2/25 梅花祭後下午也可前往','光之道 光の道 宮地嶽 在地活動表','光之道');
  addEntry('名偵探柯南 動畫 30 週年展 福岡會場','rainy','2027/2/20–3/22 JR 博多 City 9 樓 JR 九州大廳，開展日就是抵達日；預售 ¥2,000／當日 ¥2,200，2/20–2/21 指定時間預約制','柯南 名偵探 名探偵コナン conan 展覽 anime 動畫 30週年','名偵探柯南 動畫 30 週年展 福岡會場（JR九州ホール）');
  addEntry('有村竜太朗（2/24 INSA）','live','2/24 有村竜太朗在天神 INSA 的 Live House 場次，時間與票價以官方公告為準','有村竜太朗 live INSA 音樂場次表 2/24','有村竜太朗');
  addEntry('北九州馬拉松提醒','home','2/21 北九州馬拉松 9:00 起跑：小倉住宿會滿、周邊交通管制，那個週末不要排小倉','北九州マラソン 馬拉松 小倉 交通管制 2/21','北九州馬拉松');
  addEntry('糸島牡蠣小屋','market','冬季限定糸島牡蠣小屋，到 2/28 的週末假日有營業，JR 快速臨時停福吉站','牡蠣小屋 かき小屋 糸島 在地活動表 常態體驗','糸島牡蠣小屋');
  addEntry('舞鶴公園梅園','market','舞鶴公園梅園約 270 株梅，1 月下旬–2 月中旬開花，比太宰府早開，可跟大濠公園、福岡城跡排半天','梅園 梅花 舞鶴公園 在地活動表 常態體驗','舞鶴公園梅園');
  OMIYAGE.forEach(function(o){var identText='';if(o.ident){identText=o.ident.split(',').map(function(k){return (typeof OMI_IDENT_LABELS!=='undefined'&&OMI_IDENT_LABELS[k])?OMI_IDENT_LABELS[k]:k;}).join(' ');}addEntry(o.n,'omiyage',o.d,o.price+' '+o.where+' '+(o.must||'')+' '+(o.gift||'')+' '+(o.bring||'')+' '+(o.kw||'')+' '+String(o.who||'').replace(/<[^>]*>/g,' ')+' '+identText+' 適合誰 產業 身分推薦 伴手禮 必買 お土産'+(o.cat.indexOf('fukuoka')>=0?' 福岡必買特色':'')+(o.cat.indexOf('omamori')>=0?' 神社御守 緣起物 御守 お守り':''));});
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
  document.querySelectorAll('#page-home .day').forEach(function(d){
    var b=d.querySelector('b');if(!b)return;
    addEntry(b.textContent,'home',d.textContent,'每日安排 行程',b.textContent);
  });
  /* 站外已知查詢：站內還沒收錄成卡片、但使用者常查的連鎖品牌 */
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
      if(page==='omiyage'){try{currentOmiCat='all';currentOmiIdent='all';}catch(e2){}document.querySelectorAll('.omi-chip').forEach(function(x){x.setAttribute('aria-pressed',x.dataset.o==='all'?'true':'false');});document.querySelectorAll('.ident-chip').forEach(function(x){x.setAttribute('aria-pressed',x.dataset.ident==='all'?'true':'false');});document.querySelectorAll('#omiCards .card').forEach(function(c){c.classList.remove('hidden');});}
      if(page==='spots'){activeCats.clear();document.querySelectorAll('#catFilters .chip').forEach(function(x){x.setAttribute('aria-pressed','false');});document.getElementById('prefSelect').value='all';document.getElementById('timeSelect').value='999';document.getElementById('spotSearch').value='';renderSpots();}
      if(page==='japanese'){document.querySelectorAll('.jp-chip').forEach(function(x){x.setAttribute('aria-pressed',x.dataset.j==='all'?'true':'false');});if(typeof applyJpFilter==='function')applyJpFilter('all');}
      if(page==='mustbuy'){if(typeof applyMustBuyFilter==='function')applyMustBuyFilter('all');}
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
