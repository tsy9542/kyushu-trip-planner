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
 {n:'中洲屋台街',pref:'福岡',area:'中洲',cats:['food'],type:'food',mins:12,lat:33.592,lng:130.4045,d:'那珂川畔的屋台一條街，拉麵、餃子、關東煮、明太子玉子燒，晚餐後續攤的氣氛組行程。現金為主、座位少，11 人請分攤到不同攤。',t:'<b>步行</b>：飯店約 10 分；地鐵中洲川端站旁'},
 {n:'太宰府天滿宮',pref:'福岡',area:'太宰府',cats:['shrine','history'],type:'spot',mins:40,lat:33.5215,lng:130.5351,d:'學問之神菅原道真長眠地，全國天滿宮總本社；表參道吃梅枝餅、隈研吾設計的星巴克，旁邊還有九州國立博物館。2 月正值梅花季。',t:'<b>西鐵</b>：天神站搭特急約 30 分（經二日市轉乘）到太宰府站，步行 5 分。博多出發先地鐵到天神'},
 {n:'柳川遊船・鰻魚蒸籠飯',pref:'福岡',area:'柳川',cats:['nature','history','food'],type:'spot',mins:60,lat:33.163,lng:130.405,d:'水鄉柳川搭どんこ船約 70 分聽船夫唱歌，下船吃名物鰻魚蒸籠飯；冬天船上有暖桌（2 月限定體驗）。',t:'<b>西鐵</b>：天神站搭特急約 50 分到西鐵柳川站，步行約 5 分到乘船處'},
 {n:'糸島・櫻井二見浦',pref:'福岡',area:'糸島',cats:['nature','shrine'],type:'spot',mins:70,lat:33.642,lng:130.198,d:'海上白色鳥居＋夫婦岩，福岡最代表性的夕陽景點；搭配糸島半島的海景咖啡與牡蠣小屋排成一日。',t:'<b>JR＋巴士</b>：博多站搭筑肥線約 40 分到筑前前原，轉昭和巴士約 25 分「櫻井」下車。班次少，人多建議包車'},
 {n:'糸島牡蠣小屋（岐志・船越漁港）',pref:'福岡',area:'糸島',cats:['food','nature'],type:'food',mins:75,lat:33.617,lng:130.178,d:'冬季限定的炭烤牡蠣小屋，現烤牡蠣、帆立貝配海景，2 月正當季，是糸島一日的午餐主角。',t:'<b>JR＋巴士／開車</b>：筑前前原站轉巴士或計程車；多數人會與二見浦包在同一天包車行程'},
 {n:'宗像大社',pref:'福岡',area:'宗像',cats:['shrine','history'],type:'spot',mins:55,lat:33.831,lng:130.515,d:'世界遺產「神宿之島」的信仰中心，日本最古老的神社之一，神寶館收藏沖之島出土國寶。',t:'<b>JR＋巴士</b>：博多站搭鹿兒島本線約 45 分到東鄉站，轉巴士約 10 分'},
 {n:'門司港懷舊區',pref:'福岡',area:'北九州',cats:['history','view'],type:'spot',mins:75,lat:33.945,lng:130.962,d:'明治・大正洋樓群與關門海峽，舊門司稅關、國際友好紀念圖書館、燒咖哩；可順遊對岸下關唐戶市場（船程 5 分，週末最熱鬧）。',t:'<b>JR</b>：博多站搭特急／快速約 70 分直達門司港站，出站即達'},
 {n:'小倉城・小倉市區',pref:'福岡',area:'北九州',cats:['history','shopping'],type:'spot',mins:55,lat:33.884,lng:130.874,d:'北九州門戶：小倉城、旦過市場、北九州市立美術館分館一帶，常與門司港排同一天。',t:'<b>JR</b>：博多站搭新幹線約 17 分或特急約 50 分到小倉站，步行約 10 分'},
 {n:'武雄溫泉・武雄神社大楠',pref:'佐賀',area:'武雄',cats:['shrine','history','nature'],type:'spot',mins:80,lat:33.193,lng:130.023,d:'往長崎途中的順遊點：1300 年歷史溫泉街、武雄市圖書館、樹齡 3000 年的大楠神木。',t:'<b>JR</b>：博多站搭特急約 60–70 分到武雄溫泉站（往長崎會在此轉乘西九州新幹線）'},
 {n:'有田陶瓷小鎮',pref:'佐賀',area:'有田',cats:['history','shopping'],type:'spot',mins:100,lat:33.183,lng:129.884,d:'日本磁器發源地，有田燒老街、九州陶瓷文化館，適合喜歡器皿與手作的人小眾一日遊。',t:'<b>JR</b>：博多站搭特急約 80 分到有田站'},
 {n:'豪斯登堡',pref:'長崎',area:'佐世保',cats:['nature','view','shopping'],type:'spot',mins:110,lat:33.085,lng:129.788,d:'重現荷蘭街景的大型主題樂園，運河、花季與夜間燈光秀（冬季燈飾正美），親子與拍照組首選。',t:'<b>JR</b>：博多站搭特急「豪斯登堡號」約 1 小時 50 分直達；JR Pass 可用，另有含門票的套票方案'},
 {n:'長崎哥拉巴園・大浦天主堂',pref:'長崎',area:'長崎市',cats:['history'],type:'spot',mins:130,lat:33.0,lng:129.87,lat2:32.734,lng2:129.869,d:'幕末外國人居留地：哥拉巴故居洋樓群與日本最古老教會大浦天主堂（國寶），俯瞰長崎港。',t:'<b>JR</b>：博多站搭特急接西九州新幹線約 2 小時到長崎站，轉路面電車到大浦天主堂站'},
 {n:'長崎和平公園・原爆資料館',pref:'長崎',area:'長崎市',cats:['history'],type:'spot',mins:135,lat:32.775,lng:129.863,d:'和平祈念像與原爆資料館，理解長崎歷史的重要一站，建議與哥拉巴園排同一天的一北一南。',t:'<b>JR＋電車</b>：長崎站搭路面電車約 15 分到和平公園站'},
 {n:'稻佐山夜景',pref:'長崎',area:'長崎市',cats:['view','nature'],type:'spot',mins:140,lat:32.753,lng:129.849,d:'「世界新三大夜景」之一，纜車上山看長崎港灣燈火；長崎一日遊的收尾，趕末班新幹線回博多前先查好時間。',t:'<b>纜車</b>：長崎站搭巴士約 10 分到纜車站，搭長崎纜車上山'},
 {n:'熊本城',pref:'熊本',area:'熊本市',cats:['history'],type:'spot',mins:55,lat:32.806,lng:130.705,d:'日本三名城之一，震後修復中的天守已重新開放；旁邊城彩苑可吃熊本鄉土小吃、買伴手禮。',t:'<b>新幹線</b>：博多站搭九州新幹線約 40 分到熊本站，轉路面電車／巴士約 10 分'},
 {n:'阿蘇・草千里',pref:'熊本',area:'阿蘇',cats:['nature'],type:'spot',mins:150,lat:32.884,lng:131.052,d:'活火山前的遼闊草原與放牧馬群。本團 2/22 一日遊已包含此地（火山口暫停開放時改上色見熊野座神社），自由日不需重複排。',t:'<b>一日遊巴士</b>：2/22 Klook 團已安排；自行前往需 JR＋巴士轉乘約 2.5 小時，不建議'},
 {n:'上色見熊野座神社',pref:'熊本',area:'阿蘇高森',cats:['shrine','anime','nature'],type:'spot',mins:160,lat:32.845,lng:131.158,d:'石燈籠參道與穿岩「穿戶岩」的神秘神社，被視為《螢火之森》《夏目友人帳》的氛圍聖地；2/22 團可能改往此處。',t:'<b>一日遊巴士</b>：隨 2/22 Klook 團；大眾運輸極不便，不建議自往'},
 {n:'由布院・金鱗湖與湯之坪街道',pref:'大分',area:'由布院',cats:['nature','shopping','food'],type:'spot',mins:130,lat:33.263,lng:131.355,d:'溫泉小鎮散步：晨霧金鱗湖、湯之坪街道的雜貨與甜點、B-speak 蛋糕捲；可當日來回，也可只泡足湯。',t:'<b>JR 特急</b>：博多站搭「由布院之森」約 2 小時直達由布院站（熱門列車務必先劃位）；高速巴士約 2.5 小時是 SUNQ PASS 選項'},
 {n:'別府地獄巡禮',pref:'大分',area:'別府',cats:['nature'],type:'spot',mins:140,lat:33.316,lng:131.478,d:'海地獄、血之池地獄等七大地獄溫泉景觀，搭配別府站前足湯；與由布院同線，時間夠可排同一天或擇一。',t:'<b>JR 特急</b>：博多站搭特急約 2 小時到別府站，轉巴士巡地獄'},
 {n:'高千穗峽',pref:'宮崎',area:'高千穗',cats:['nature','shrine'],type:'spot',mins:200,lat:32.708,lng:131.301,d:'阿蘇熔岩形成的峽谷與真名井瀑布，可划船穿峽。本團 2/22 一日遊已包含，不需另外安排。',t:'<b>一日遊巴士</b>：2/22 Klook 團已安排（自行前往單程近 4 小時，不建議）'},
 {n:'高千穗神社・天岩戶神社',pref:'宮崎',area:'高千穗',cats:['shrine','history'],type:'spot',mins:200,lat:32.708,lng:131.302,d:'日本神話「天孫降臨」之地：夫婦杉、夜神樂（冬季夜間演出）與天照大神躲藏的天岩戶傳說地。隨 2/22 團或參加含神社版本的一日遊最方便。',t:'<b>一日遊巴士</b>：隨團前往；夜神樂需另外安排住宿高千穗一晚'},
 {n:'青島神社',pref:'宮崎',area:'宮崎市',cats:['shrine','nature'],type:'spot',mins:240,lat:31.802,lng:131.472,d:'整座青島被「鬼之洗衣板」奇岩環繞的海島神社，結緣著名。距離遠，建議與高千穗分開、或列入下次南九州之旅。',t:'<b>JR</b>：博多出發單程約 4 小時以上，本趟不建議當日來回'},
 {n:'櫻島・鹿兒島市區',pref:'鹿兒島',area:'鹿兒島',cats:['nature','history'],type:'spot',mins:150,lat:31.58,lng:130.658,d:'活火山櫻島與仙巖園、黑豬肉美食。新幹線單程約 1.5 小時，當日來回可行但緊湊，且需全九州版 Pass 才涵蓋熊本以南。',t:'<b>新幹線</b>：博多站搭九州新幹線約 1.5 小時到鹿兒島中央站，轉巴士／渡輪遊櫻島'},
 {n:'南藏院・世界最大青銅臥佛',pref:'福岡',area:'篠栗',cats:['shrine','history'],type:'spot',mins:35,lat:33.621,lng:130.571,niche:1,ref:'https://gofunit.com/%e7%a6%8f%e5%b2%a1%e6%99%af%e9%bb%9e/',d:'長 41 公尺的巨大涅槃臥佛，是二訪旅人票選的福岡近郊私房第一名；境內清幽、不用人擠人。注意服裝規定：肩與膝要遮蓋、刺青要遮蔽，入內要脫鞋。',t:'<b>JR</b>：博多站搭篠栗線約 25 分到城戶南藏院前站，步行約 5 分'},
 {n:'宮地嶽神社・光之道',pref:'福岡',area:'福津',cats:['shrine','view','nature'],type:'spot',mins:50,lat:33.779,lng:130.488,niche:1,ref:'https://www.crossroadfukuoka.jp/feature/miyajidake',d:'參道筆直通向玄界灘，一年只有 2 月下旬與 10 月下旬夕陽會對準參道形成「光之道」——這趟 2/20–2/25 剛好在期間內！還有日本第一大的注連繩、大太鼓、大鈴。光之道期間下午要先領整理券，請提早到。',t:'<b>JR</b>：博多站搭鹿兒島本線約 25 分到福間站，轉西鐵巴士約 8 分「宮地嶽神社前」下車'},
 {n:'筥崎宮',pref:'福岡',area:'東區箱崎',cats:['shrine','history'],type:'spot',mins:20,lat:33.614,lng:130.424,d:'日本三大八幡宮之一，「敵國降伏」御朱印很有名，樓門是重要文化財；市區內就能到的千年神社，9 月放生大祭最熱鬧。',t:'<b>JR／地鐵</b>：箱崎宮前站步行約 3 分；博多站搭 JR 約 10 分'},
 {n:'住吉神社',pref:'福岡',area:'博多住吉',cats:['shrine','history'],type:'spot',mins:12,lat:33.585,lng:130.412,niche:1,d:'全國住吉神社的起源地之一，就在飯店與博多站之間；境內有相撲土俵與力士像，在地人晨間散步的安靜角落。',t:'<b>步行</b>：飯店約 10 分；博多站約 8 分'},
 {n:'志賀島・志賀海神社',pref:'福岡',area:'東區志賀島',cats:['shrine','nature','history'],type:'spot',mins:65,lat:33.669,lng:130.311,niche:1,ref:'https://portal.tabisaki.gift/features/fukuoka-hidden-gems/',d:'金印「漢委奴國王」出土地的海島，海神總本社志賀海神社＋環島海景；與海の中道可排同一天，開車或騎車環島最舒服。',t:'<b>巴士／船</b>：博多站搭西鐵巴士約 50 分；或博多碼頭搭船約 30 分到志賀島'},
 {n:'海の中道海濱公園',pref:'福岡',area:'東區',cats:['nature'],type:'spot',mins:40,lat:33.661,lng:130.362,d:'超大國營公園：花田、草原、動物區，2 月底有水仙與早櫻；親子組與放空組的好去處，可與志賀島連遊。',t:'<b>JR</b>：博多站搭香椎線約 30 分到海ノ中道站，出站即達'},
 {n:'能古島 Island Park',pref:'福岡',area:'西區能古島',cats:['nature','view'],type:'spot',mins:55,lat:33.608,lng:130.303,niche:1,d:'搭船 10 分就到的離島花園，四季花海＋博多灣景色，在地人週末野餐地；遊客相對少，步調很慢。',t:'<b>船</b>：地鐵到姪濱站轉巴士到能古渡船場，搭船約 10 分'},
 {n:'糸島・櫻井神社與白絲瀑布',pref:'福岡',area:'糸島內陸',cats:['shrine','nature'],type:'spot',mins:75,lat:33.629,lng:130.192,niche:1,d:'糸島不只有海邊：黑田藩ゆかり的櫻井神社、森林裡的白絲瀑布（白糸の滝）是內陸私房線，夏天流水麵、冬天清幽。',t:'<b>JR＋巴士</b>：筑前前原站轉巴士；景點分散，包車最有效率'},
 {n:'九大之森（篠栗）',pref:'福岡',area:'篠栗',cats:['nature'],type:'spot',mins:45,lat:33.625,lng:130.538,niche:1,ref:'https://fukuoka-discovery.com/blog/fukuoka-hidden-gems/',d:'九州大學演習林裡的秘境：蒲田池水邊落羽杉像走進吉卜力場景，IG 秘境照熱點；可與南藏院排同一個半天。',t:'<b>JR＋步行</b>：篠栗線到篠栗站後步行／計程車約 15 分，園區步道約 40 分一圈'},
 {n:'石穴稻荷神社（太宰府）',pref:'福岡',area:'太宰府',cats:['shrine'],type:'spot',mins:48,lat:33.516,lng:130.527,niche:1,ref:'https://portal.tabisaki.gift/features/fukuoka-hidden-gems/',d:'太宰府天滿宮旁邊幾乎沒人知道的稻荷神社：紅色鳥居隧道＋巨岩洞窟，氣氛神秘；去太宰府那天順路 15 分就到。',t:'<b>西鐵</b>：太宰府站步行約 12 分'},
 {n:'如意輪寺・青蛙寺',pref:'福岡',area:'小郡',cats:['shrine','history'],type:'spot',mins:50,lat:33.428,lng:130.574,niche:1,d:'境內有 5,000 隻以上青蛙石像的「かえる寺」，祈求平安歸來；夏天風鈴祭很美，二月則是安靜版。',t:'<b>西鐵</b>：天神搭西鐵約 35 分到三澤站，步行約 10 分'},
 {n:'友泉亭公園',pref:'福岡',area:'城南區',cats:['history','nature'],type:'spot',mins:28,lat:33.569,lng:130.375,niche:1,ref:'https://fukuoka-discovery.com/blog/fukuoka-hidden-gems/',d:'黑田藩主的回遊式日本庭園，在茶室喝抹茶看池景，在地人私藏的慢活景點，離大濠公園不遠可連遊。',t:'<b>巴士</b>：博多站搭西鐵巴士約 25 分「友泉亭」下車'},
 {n:'雁之巢砂丘',pref:'福岡',area:'東區奈多',cats:['nature','view'],type:'spot',mins:42,lat:33.673,lng:130.447,niche:1,ref:'https://japantrip.tw/fukuoka/p/gannosu-sakyu/',d:'被稱為「福岡大峽谷」的海蝕沙崖秘境，婚紗熱門拍點；沒有任何設施，要穿好走的鞋、查潮汐、天黑前離開。',t:'<b>JR</b>：香椎線到雁ノ巣站步行約 8 分到海岸入口，再沿沙灘走約 25 分'},
 {n:'浮羽稻荷神社',pref:'福岡',area:'うきは',cats:['shrine','view'],type:'spot',mins:95,lat:33.347,lng:130.801,niche:1,d:'91 座紅色鳥居沿山坡排到山頂，俯瞰筑後平原；うきは還有水果與老街，是筑後小旅行代表。',t:'<b>JR</b>：博多站搭久大本線約 70 分到うきは站，轉計程車約 8 分'},
 {n:'戀木神社（筑後）',pref:'福岡',area:'筑後市',cats:['shrine'],type:'spot',mins:75,lat:33.201,lng:130.476,niche:1,d:'全日本少見專拜「戀愛之神」的神社，境內滿滿愛心造型，情侶與求良緣的人的私房點。',t:'<b>JR</b>：鹿兒島本線到羽犬塚站，步行約 15 分'},
 {n:'秋月城下町',pref:'福岡',area:'朝倉秋月',cats:['history','nature'],type:'spot',mins:85,lat:33.464,lng:130.696,niche:1,d:'「筑前小京都」：黑門、杉之馬場老街與城跡，遊客比太宰府少很多，適合喜歡老街散步的人。',t:'<b>巴士</b>：西鐵甘木站轉甘木觀光巴士約 20 分；自駕最方便'},
 {n:'八女・星野村茶園',pref:'福岡',area:'八女星野',cats:['nature','food'],type:'spot',mins:110,lat:33.254,lng:130.762,niche:1,d:'八女茶與玉露的故鄉：茶畑梯田、茶之文化館可體驗抹茶；是抹茶控的「產地聖地巡禮」，建議自駕或參加茶鄉行程。',t:'<b>開車／巴士</b>：博多出發自駕約 1.5 小時；大眾運輸班次少，請先查堀川巴士'}
];
/* fix Nagasaki glover coords */
SPOTS.forEach(function(s){if(s.lat2){s.lat=s.lat2;s.lng=s.lng2;delete s.lat2;delete s.lng2;}});

var FOODS=[
 {n:'Akariya（2/24 全員聚餐）',cat:'local',area:'博多區',mins:10,d:'2/24 晚餐聚餐地點，11 人請提前訂位確認大桌／包廂。從飯店步行或短程計程車可達。',t:'飯店出發步行約 15 分／計程車約 5 分',fixed:true},
 {n:'博多一双 博多駅東本店',cat:'ramen',area:'博多站東',mins:8,score:'3.72',b100:'拉麵 WEST 百名店 2025',d:'泡系豚骨的代表，湯頭濃郁帶細緻泡沫，博多站走路可達，自由日午餐首選。',must:'豚骨拉麵＋替玉、餃子',t:'博多站筑紫口步行約 8 分'},
 {n:'博多元気一杯!!',cat:'ramen',area:'博多區下吳服町',mins:12,score:'3.74',b100:'拉麵 WEST 百名店 2025',d:'超濃厚豚骨拉麵名店，門口掛藍色水桶表示營業中；座位少，建議避開尖峰。',t:'地鐵吳服町站步行約 5 分'},
 {n:'元祖赤のれん 節ちゃんラーメン 天神本店',cat:'ramen',area:'天神・大名',mins:18,score:'3.67',b100:'拉麵 WEST 百名店 2025',d:'1946 年創業的博多拉麵原點之一，平打細麵＋清爽豚骨，天神逛街順路吃。',t:'地鐵天神站步行約 6 分'},
 {n:'八ちゃんラーメン',cat:'ramen',area:'博多區白金',mins:15,score:'3.71',b100:'拉麵 WEST 百名店 2025',d:'深夜食堂系的濃厚豚骨，深受在地人喜愛，適合晚餐後想再吃一碗的人。',t:'地鐵渡邊通站步行約 7 分'},
 {n:'麺道はなもこし',cat:'ramen',area:'藥院',mins:18,score:'3.69',b100:'拉麵 WEST 百名店 2025',d:'小店精緻路線，雞白湯與自家製麵口碑極高，座位少、常排隊，請預留時間。',t:'地鐵藥院大通站步行約 3 分'},
 {n:'博多もつ鍋 やま中 本店',cat:'nabe',area:'大橋',mins:25,d:'もつ鍋味噌口味的代表名店（Tabelog 高評價），只用九州產牛腸；本店在大橋，赤坂也有分店。11 人請先訂位。',t:'西鐵大橋站步行約 10 分；或選赤坂店地鐵赤坂站旁'},
 {n:'博多もつ鍋 前田屋 博多店',cat:'nabe',area:'博多站前',mins:10,d:'博多站旁的人氣もつ鍋，味噌湯底＋和牛牛腸，午餐也能訂位，對團體最方便的鍋物選擇。Dcard 福岡美食文的常客。',must:'味噌もつ鍋、收尾雜炊或強棒麵、生馬肉刺身',ref:'https://www.dcard.tw/@a1988lice/post/260117017',t:'博多站步行約 5 分'},
 {n:'水炊き 博多華味鳥',cat:'nabe',area:'中洲／博多站',mins:12,d:'福岡另一名物「水炊き」雞肉鍋代表店，湯頭清甜，適合不吃內臟的團員；中洲本店與博多站周邊都有分店。',t:'地鐵中洲川端站步行約 5 分（中洲本店）'},
 {n:'博多祇園 鐵なべ餃子',cat:'local',area:'祇園',mins:10,d:'熱鐵鍋一口餃子是博多下酒名物，皮脆餡多汁；小店座位少，建議分組前往。',t:'地鐵祇園站步行約 3 分'},
 {n:'中洲屋台（小金ちゃん 等）',cat:'local',area:'中洲',mins:12,d:'屋台體驗本身就是行程：燒拉麵、明太玉子燒、關東煮。只收現金或少量電子支付，人多請分攤不同攤位。',t:'飯店步行約 10 分'},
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
 {n:'博多居酒屋 どげん海',cat:'izakaya',cats:['izakaya','seafood'],area:'祇園',mins:10,score:'3.49',d:'玄界灘活魚＋糸島直送食材，離飯店近、Tabelog 預約人氣榜前段班，團體聚餐的備案好選擇。',must:'活魚刺身拼盤、糸島蔬菜天婦羅',t:'地鐵櫛田神社前站步行約 6 分'},
 {n:'やさい巻き串 ねじけもん',cat:'izakaya',cats:['izakaya'],area:'大名／春吉',mins:18,score:'3.39',d:'蔬菜捲串專門店：生菜、番茄、蔥等蔬菜用豚肉捲起來烤，清爽不膩，女生團員接受度最高。',must:'生菜捲、半熟蛋捲、明太子起司捲',t:'地鐵天神南站步行約 8 分'},
 {n:'Heart Strings ハート・ストリングス',cat:'bar',cats:['bar'],area:'中洲',mins:14,score:'3.85',b100:'BAR 百名店 2022',d:'中洲老牌本格 BAR，Tabelog 中洲酒吧排行第一；深色木質＋爵士樂，想體驗日式調酒文化選這家。',must:'Mojito（被食記稱為感動級）、菲力牛排三明治',t:'地鐵中洲川端站步行約 6 分',ref:'https://goodxssss.com/zh-hk/fukuoka-nightlife-15-best-bars-hk/'},
 {n:'ニッカバー 七島',cat:'bar',cats:['bar'],area:'中洲',mins:14,score:'3.76',b100:'BAR 百名店 2022',d:'Nikka 威士忌主題的老舖酒吧，價格比 Heart Strings 親切，適合威士忌愛好者安靜喝一杯。',must:'Nikka 系列威士忌純飲、季節水果調酒',t:'地鐵中洲川端站步行約 6 分'},
 {n:'Bar Oscar',cat:'bar',cats:['bar'],area:'大名',mins:20,d:'50 Best Discovery 推介、30 年資歷調酒師坐鎮，福岡最具代表性的經典酒吧之一（週日、週二公休要注意）。',must:'經典 Gin Tonic、Blue Moon、當季水果調酒',t:'地鐵赤坂站步行約 7 分',ref:'https://www.esquirehk.com/lifestyle/fukuoka-best-bar-to-go'},
 {n:'CITADEL',cat:'bar',cats:['bar'],area:'大名',mins:20,d:'前衛實驗派：100 多種自家浸泡酒（麻婆豆腐 Vodka、義大利麵 Gin 都真的有），Espresso Martini 是招牌。',must:'Espresso Martini、自家浸泡酒純飲比較組',t:'地鐵赤坂站步行約 8 分',ref:'https://www.esquirehk.com/lifestyle/fukuoka-best-bar-to-go'},
 {n:'屋台BAR えびちゃん',cat:'bar',cats:['bar','local'],area:'天神（日本銀行前）',mins:16,d:'把酒吧搬進屋台的福岡限定體驗：調酒師老闆在屋台吧檯調酒，招牌關東煮用牛尾高湯，是觀光局也推薦的話題屋台。',must:'招牌關東煮（白菜必點）、屋台限定調酒',t:'地鐵天神站 12 號出口步行約 3 分',ref:'https://gofukuoka.jp/zh-tw/articles/detail/d150ee30-3a6a-493f-8a73-b655a1e6a8b1'},
 {n:'鈴懸 本店（茶舖）',cat:'dessert_matcha',cats:['dessert_matcha','dessert_pudding_cake'],area:'上川端・中洲川端',mins:12,d:'博多百年和菓子老舖，本店附設茶舖；逛櫛田神社、川端商店街時順路的質感休息點。',must:'抹茶巴菲、鈴懸餅、草莓大福（季節）',t:'地鐵中洲川端站步行約 3 分',ref:'https://www.naruhodo-fukuoka.com/matcha-sweets'},
 {n:'茶舗ふりゅう',cat:'dessert_matcha',cats:['dessert_matcha'],area:'博多區',mins:12,d:'日本茶專門店的品茶空間：用八女星野抹茶做的甜點與拿鐵，抹茶控的深度行程。',must:'抹茶巧克力蛋糕（ガトーショコラ）、濃厚抹茶拿鐵、星野抹茶薄茶',t:'地鐵櫛田神社前站步行約 8 分',ref:'https://chakatsu.com/shop/fukuoka_matcha/'},
 {n:'nana’s green tea 福岡PARCO店',cat:'dessert_matcha',cats:['dessert_matcha','dessert_ice'],area:'天神 PARCO B1',mins:15,d:'逛天神累了最方便的抹茶補給站：連鎖品質穩定，巴菲份量足，PARCO 樓上就是ANIME樓層可連逛。',must:'抹茶生巧克力巴菲、抹茶白玉拿鐵',t:'地鐵天神站直結 PARCO 新館 B1',ref:'https://fukuokainsider.com/article/fukuoka_matcha/'},
 {n:'抹茶カフェ HACHI 姪浜',cat:'dessert_matcha',cats:['dessert_matcha','dessert_pudding_cake'],area:'姪浜',mins:35,d:'抹茶專門咖啡館：用木枡裝的抹茶提拉米蘇是招牌畫面；排能古島或西區行程時順路。',must:'枡裝抹茶提拉米蘇、抹茶巴菲、抹茶阿芙佳朵',t:'JR 姪浜站南口步行約 8 分',ref:'https://vokka.jp/17726/'},
 {n:'FUK COFFEE（祇園店）',cat:'dessert_pudding_cake',cats:['dessert_pudding_cake','dessert_ice'],area:'祇園',mins:8,d:'機場主題咖啡品牌，離飯店最近的祇園店是排隊名店；大濠公園 Parks 店人較少、品質一樣。',must:'冰淇淋布丁（プリン＋冰淇淋）是被推爆的招牌、拿鐵拉花',t:'地鐵櫛田神社前站步行約 1 分',ref:'https://lizzzstyle.tw/fuk-coffee/'},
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
 {n:'松本清（マツモトキヨシ）',big:'免稅＋3%／5%／7%',d:'滿 ¥10,000 折 3%、滿 ¥30,000 折 5%、滿 ¥50,000 折 7%，效期至 2027/3/31。用官網券頁讓店員掃 QR，截圖不收；11 人集中一單最容易衝到 7% 門檻。',link:'https://watabi.org/articles/japan-discount-coupons-guide',lt:'開啟領券說明頁'},
 {n:'Yodobashi Camera',big:'無訪日客優惠券',d:'誠實提醒：Yodobashi 沒有官方觀光客折扣券，網路流傳的折扣碼多為舊資料。它的優勢是退稅＋點數還原與機型齊全（博多站筑紫口旁）。想當下折價買電器，請去 Bic Camera 用券。',link:'https://www.google.com/maps/search/?api=1&query=Yodobashi+Camera+%E5%8D%9A%E5%A4%9A',lt:'博多 Yodobashi 地圖'},
 {n:'SUNDRUG／鶴羽藥妝／大國藥妝',big:'免稅＋約 5–7%',d:'各藥妝連鎖都有自家的訪日客掃碼券，折扣約 5–7%（依金額分級）。天神・博多站周邊分店密集，先比價再決定在哪家湊門檻結帳。',link:'https://watabi.org/articles/japan-discount-coupons-guide',lt:'開啟領券說明頁'},
 {n:'百貨公司旅客優待卡',big:'免稅＋約 5%',d:'博多阪急、岩田屋三越、大丸福岡天神等百貨，服務台憑護照可領訪日旅客優待卡（常見 5%），與退稅併用；精品專櫃多半除外，結帳前先出示詢問。',link:'https://www.google.com/maps/search/?api=1&query=%E5%8D%9A%E5%A4%9A%E9%98%AA%E6%80%A5',lt:'博多阪急地圖'}
];

var CHAINS=[
 {n:'松屋 Matsuya',cat:'foodchain',area:'博多站・天神 多家分店',mins:8,d:'牛丼三巨頭之一，定食與早餐最強：味噌湯免費、早餐定食便宜又有菜。食券機有多國語言，半夜多家分店照常營業，是長程日回來後的保底晚餐。',must:'牛めし＋生野菜套餐、早餐的燒魚定食；期間限定的限定丼常在 X 上被討論',tip:'價格：約 ¥500–900／人；食券機先買票再入座'},
 {n:'すき家 Sukiya',cat:'foodchain',area:'博多站・天神 多家分店',mins:8,d:'分店密度最高、品項最花俏的牛丼連鎖：起司牛丼、蔥溫玉牛丼與季節限定丼輪替快，深夜與清晨都有店開著。',must:'起司牛丼、蔥玉牛丼；限定聯名丼出現時先點再說',tip:'價格：約 ¥500–1,000／人；可刷卡與行動支付'},
 {n:'吉野家 Yoshinoya',cat:'foodchain',area:'博多站・天神 多家分店',mins:8,d:'牛丼的元祖，出餐最快、味道最穩。想用最短時間解決一餐、或團員口味保守時選它不會錯。',must:'牛丼並盛＋味噌湯、朝食的納豆定食',tip:'價格：約 ¥500–900／人'},
 {n:'サイゼリヤ Saizeriya',cat:'foodchain',area:'博多・天神 多家分店',mins:12,d:'義式家庭餐廳的價格破壞者：披薩、義大利麵、烤蝸牛多在 ¥300–500，紅酒便宜到像飲料。座位多、適合大團體分桌慢慢吃，是 11 人聚餐的便宜備案。',must:'米蘭風肉醬焗飯、辣味雞翅、田園烤蝸牛＋佛卡夏',tip:'價格：約 ¥800–1,500／人就能吃很飽；先到先坐，尖峰要候位'},
 {n:'ガスト Gusto・ジョイフル Joyfull',cat:'foodchain',area:'博多・天神 多家分店',mins:15,d:'家庭餐廳雙雄：Gusto 是全國連鎖、Joyfull 發源於九州。都有飲料吧、兒童與長輩友善菜單、深夜時段，分組自由日想坐久一點聊天選這類。',must:'漢堡排＋飲料吧；Joyfull 的九州在地菜單',tip:'價格：約 ¥900–1,600／人；飲料吧另計'},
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
 {n:'めいどりーみん Maidreamin 天神西通店',cat:'maid',area:'天神・大名 2-1-5 SG 大樓 5F',mins:16,d:'全國連鎖女僕咖啡廳的福岡店，50 席、每天 12:00–22:00：進門的歡迎詞、蛋包飯畫圖與萌え咒語都是第一次體驗的標準行程，有英文應對，外國客人友善。',must:'畫圖蛋包飯＋拍立得合照套餐；舞台表演可加購',tip:'成人入場約 ¥880／小時＋1 份餐飲；天神站步行約 5 分；11 人先預約確認',ref:'https://maidreamin.com/shop/detail.html?id=21&title=maidreamin.com'},
 {n:'天神・大名一帶的其他概念咖啡廳',cat:'maid',area:'天神・大名步行圈',mins:16,d:'除了連鎖店，天神與大名還有女僕、男裝、主題系的小型概念咖啡廳散布在各大樓樓上，風格與價位差很多。挑店原則：先看 Google 評分與最新評論、官網有沒有明列價目、是否全席禁菸，再決定。',must:'先從 maidreamin 這種明碼標價的連鎖店入門，再嘗試小店',tip:'小店多只收現金或特定支付，入場前先在樓下看招牌價目'},
 {n:'福岡 PARCO 最終營業週',cat:'limited',area:'天神・福岡 PARCO',mins:15,d:'PARCO 公告 2027/2/28 結束營業，這趟 2/20–2/25 是最後一週：預期有閉館特賣、紀念商品與各店最後活動，animate ANNEX 與ちいかわらんど都在影響範圍內。人潮會多，熱門店請照雷達表先查整理券。',must:'閉館紀念商品與特賣；先鎖定 ANIME 類三家店一次逛完',tip:'把 PARCO 排在 2/21 或 2/23 的天神日，不要拖到 2/25',limited:'2/20–2/28'},
 {n:'animate Cafe＋Space Galleria 聯名檔期',cat:'limited',area:'天神・ラシック福岡天神 8F',mins:15,d:'animate 本店同層的聯名咖啡與展覽空間，IP 檔期輪替制：聯名餐點、隨機特典與有料原畫展是追 IP 的核心行程，但多採抽選或事前預約。這趟的檔期約在 2027 年 1 月公布，照雷達表去查。',must:'當期聯名 IP 的餐點特典與展覽門票；沒抽到就逛同層賣場',tip:'預約開放日先筆記，熱門 IP 當天額滿是常態',limited:'檔期制'},
 {n:'百貨草莓季＋二月季節名產',cat:'limited',area:'博多阪急・三越・大丸 B1 食品館／博多站',mins:8,d:'二月是甘王草莓與梅花季：百貨食品館會有草莓甜點祭與期間限定和菓子，博多站名產街也同步換上季節口味（如 PRESS BUTTER SAND 甘王、伊都きんぐ生銅鑼燒，詳見伴手禮分頁）。',must:'食品館的草莓限定甜點先買先吃，效期短的不帶回台灣',tip:'情人節檔期後段常有巧克力特賣，順路撿便宜',limited:'二月限定'},
 {n:'超商週替限定＋IP 聯名零食',cat:'limited',area:'7-Eleven・LAWSON・FamilyMart 各店',mins:3,d:'最容易漏掉的期間限定其實在超商：每週新品、IP 聯名包裝零食與一番賞常在超商首發，熱門款兩三天就消失。每天回飯店前逛一家，輪流逛三家，成本最低的尋寶行程。',must:'聯名包裝先拍照比價再買；一番賞先看剩餘獎項再抽',tip:'新品多在週二換檔，這趟會遇到 2/23 前後的新檔',limited:'每週換檔'}
];

var OMIYAGE=[
 {n:'博多通りもん（博多通饅頭）',cat:'sweet',price:'6 個 ¥1,000／12 個 ¥2,000',life:'常溫約 3–4 週',where:'博多站 MING・DEITOS、機場（國內線＆國際線免稅店都有）',d:'明月堂的牛奶白豆沙饅頭，日本人心中「福岡＝通饅頭」的國民伴手禮，濕潤高雅、不甜膩，送長輩最安全。',must:'買 12 個入最划算；機場免稅店是免稅價'},
 {n:'名菓ひよ子（小雞饅頭）',cat:'sweet',price:'5 個 ¥994／10 個 ¥1,620',life:'常溫約 21 天',where:'博多站吉野堂、機場',d:'吉野堂的造型小雞饅頭，黃豆餡香氣足；博多站有 1 號、2 號店不用怕買不到。',must:'經典原味；季節限定口味看到可加買'},
 {n:'鶴乃子（石村萬盛堂）',cat:'sweet',price:'4 個 ¥799',life:'常溫約 28 天',where:'博多站、石村萬盛堂本店（博多）',d:'棉花糖包紅豆餡的百年名菓，口感像雲朵；同店的「祝うてサンド」焦糖夾心餅（6 個 ¥1,620）是新世代人氣款。',must:'鶴乃子＋祝うてサンド各一盒'},
 {n:'筑紫もち（筑紫餅・如水庵）',cat:'sweet',price:'6 個 ¥1,296',life:'常溫約 20 天',where:'博多站 DEITOS みやげもん市場',d:'麻糬裹黃豆粉、附黑蜜自己淋，吃法有儀式感；JR 博多 City 官方土產清單的常客。',must:'原味黑蜜款'},
 {n:'三日月屋 可頌',cat:'sweet',price:'依口味單顆販售',life:'常溫當日–數日',where:'博多站、福岡機場國內線（有專門店）',d:'福岡人氣牛角可頌專門店，機場國內線買最順路；天然酵母香氣，適合買回飯店當早餐或宵夜。',must:'原味、明太子口味',ref:'https://www.bubu-jp.com/archives/55201'},
 {n:'めんべい 明太子仙貝（山口油屋福太郎）',cat:'mentaiko',price:'2 片×8 袋 ¥860',life:'常溫約 180 天',where:'博多站、機場、唐吉與藥妝也常見',d:'明太子伴手禮的經典：脆度滿點、越嚼越香。效期長達半年，是最適合大量分送辦公室的一款。',must:'原味（微辣）與明太奶油口味（不辣）各半'},
 {n:'博多明太えびせんべい（風美庵）',cat:'mentaiko',price:'14 枚 ¥820／27 枚 ¥1,339',life:'常溫',where:'博多站 DEITOS',d:'明太子＋蝦的雙重海味仙貝，下酒一流；同品牌甘王草莓巧克力塔造型可愛可混買。',must:'明太蝦仙貝大盒裝分送最體面'},
 {n:'やまや 明太子罐頭（辛子明太子油漬）',cat:'mentaiko',price:'80g ¥756',life:'常溫約 3 年',where:'博多站 やまや、機場',d:'把明太子做成常溫罐頭：不用冷藏、效期 3 年、重量輕，是「想帶明太子回台灣」最聰明的解法，拌飯拌麵都行。',must:'原味罐頭多買幾罐，自用送禮都方便'},
 {n:'ふくや 味の明太子（新鮮明太子）',cat:'mentaiko',price:'100g ¥1,350',life:'冷藏約 15 天',where:'博多站、ふくや各店',d:'明太子創始店的本格派鮮明太子，好吃但要冷藏又短效期——只建議買小份、在日本期間吃掉，或離境當天買並全程保冷。',must:'在日本吃：配白飯；在台灣吃請改買罐頭版'},
 {n:'努努雞（努努鶏）',cat:'snack',price:'依盒裝大小',life:'冷凍／冷藏，買後盡快吃',where:'博多站 DEITOS いっぴん通り專櫃',d:'「冰冰吃」的冷炸雞翅是福岡名物宵夜：退冰 5–10 分直接吃，甜辣醬汁＋酥脆外皮配啤酒無敵。定位是買回飯店吃的在地款，不是長效期禮盒。',must:'中盒先試，好吃再回購大盒',ref:'https://www.bubu-jp.com/archives/55201'},
 {n:'酥脆雞皮零食（おつまみ鶏皮）',cat:'snack',price:'平價小包裝',life:'常溫',where:'超市、超商、藥妝、唐吉訶德',d:'博多雞皮串變成常溫零食版，口味多、便宜涮嘴；在超市／唐吉買比禮盒店便宜，適合自用掃貨。',must:'原味鹽味＋明太子口味'},
 {n:'PRESS BUTTER SAND 甘王草莓',cat:'strawberry',price:'依盒裝（九州限定）',life:'常溫約 2–3 週',where:'博多站、福岡機場（國內線＆免稅店熱門款）',d:'東京排隊名店的九州限定口味：奶油夾心餅＋甘王草莓，機場免稅店的熱門補買品，晚班機常缺貨——在博多站看到先買。',must:'甘王草莓口味（九州限定）'},
 {n:'伊都きんぐ 草莓系列',cat:'strawberry',price:'依品項',life:'生銅鑼燒需冷藏、效期短',where:'天神地下街店（可自選搭配）、機場國內線有禮盒款',d:'甘王草莓加工專門店：草莓造型餅乾可愛破表，生銅鑼燒是 11 月下旬–5 月下旬限定，這趟二月正吃得到。',must:'どらきんぐ生（在日本吃）、草莓造型餅乾禮盒（帶回家）'}
];

/* ---------- render helpers ---------- */
var CATLABEL={shopping:'購物',anime:'ANIME・聖地',nature:'自然',history:'歷史',shrine:'神社',view:'夜景展望',food:'美食'};
function ytSearch(q){return 'https://www.youtube.com/results?search_query='+encodeURIComponent(q+' shorts');}
function dcSearch(q){return 'https://www.dcard.tw/search?query='+encodeURIComponent(q);}
function igSearch(q){return 'https://www.google.com/search?q='+encodeURIComponent('site:instagram.com OR site:threads.net '+q);}
function socialRow(name,ref){
  var h='<div class="social-links"><span class="small" style="align-self:center">心得：</span>';
  if(ref)h+='<a target="_blank" rel="noopener" href="'+ref+'">精選文章</a>';
  h+='<a target="_blank" rel="noopener" href="'+dcSearch(name+' 福岡')+'">Dcard</a>';
  h+='<a target="_blank" rel="noopener" href="'+ytSearch(name+' 福岡')+'">YouTube Shorts</a>';
  h+='<a target="_blank" rel="noopener" href="'+igSearch(name+' 福岡')+'">IG・Threads</a></div>';
  return h;
}
function typeTag(t){return t==='food'?'<span class="tag blue">美食</span>':(t==='shop'?'<span class="tag rose">購物</span>':'<span class="tag">景點</span>');}
function spotCard(s){
  var cats=s.cats.map(function(c){return '<span class="tag">'+CATLABEL[c]+'</span>'}).join('');
  return '<article class="card"><div class="head"><h3>'+s.n+'</h3><span class="area">'+s.pref+'・'+s.area+'</span></div>'
   +'<div>'+typeTag(s.type)+(s.niche?'<span class="tag niche">小眾私房</span>':'')+cats+'</div>'
   +'<p class="desc">'+s.d+'</p>'
   +'<div class="trans">從博多：'+s.t+'<br>約 '+s.mins+' 分</div>'
   +socialRow(s.n.replace(/・.*/,''),s.ref)
   +'<div class="links"><a class="btn sm ghost" target="_blank" rel="noopener" href="'+gDir(s.n+' '+s.pref)+'">Google 路線</a>'
   +'<a class="btn sm ghost" target="_blank" rel="noopener" href="'+gSearch(s.n+' '+s.pref+' 日本')+'">地圖位置</a></div></article>';
}
function foodCard(f){
  var badge=f.b100?'<span class="badge100">Tabelog '+f.b100+'</span> ':'';
  var score=f.score?' <span class="score">Tabelog '+f.score+'</span>':'';
  var cats=(f.cats||[f.cat]).join(',');
  return '<article class="card" data-cats="'+cats+'"><div class="head"><h3>'+f.n+'</h3><span class="area">'+f.area+'</span></div>'
   +'<div>'+badge+score+(f.fixed?'<span class="tag rose">全員固定</span>':'')+'</div>'
   +'<p class="desc">'+f.d+'</p>'
   +(f.must?'<div class="must">網友激推：'+f.must+'</div>':'')
   +'<div class="trans">交通：'+f.t+'（博多出發約 '+f.mins+' 分）</div>'
   +socialRow(f.n.replace(/（.*?）/g,''),f.ref)
   +'<div class="links"><a class="btn sm ghost" target="_blank" rel="noopener" href="'+gDir(f.n+' 福岡')+'">Google 路線</a>'
   +'<a class="btn sm ghost" target="_blank" rel="noopener" href="https://tabelog.com/search/?q='+encodeURIComponent(f.n.replace(/（.*?）/g,''))+'">Tabelog 查店</a></div></article>';
}
document.getElementById('foodCards').innerHTML=FOODS.map(foodCard).join('');
/* chains render + filter */
var CHAINLABEL={foodchain:'連鎖餐飲',konbini:'超商',market:'超市・折扣',dept:'百貨・商場',life:'電器・生活',anime:'ANIME・IP',maid:'女僕咖啡廳',limited:'期間限定'};
function chainCard(c){
  return '<article class="card" data-hcat="'+c.cat+'"><div class="head"><h3>'+c.n+'</h3><span class="area">'+c.area+'</span></div>'
   +'<div><span class="tag">'+CHAINLABEL[c.cat]+'</span>'+(c.limited?'<span class="tag rose">'+c.limited+'</span>':'')+'</div>'
   +'<p class="desc">'+c.d+'</p>'
   +(c.must?'<div class="must">推薦：'+c.must+'</div>':'')
   +(c.tip?'<div class="trans">'+c.tip+'<br>從博多約 '+c.mins+' 分</div>':'<div class="trans">從博多約 '+c.mins+' 分</div>')
   +socialRow(c.n.replace(/（.*?）/g,'').replace(/ .* /,''),c.ref)
   +'<div class="links"><a class="btn sm ghost" target="_blank" rel="noopener" href="'+gDir(c.n+' 福岡')+'">Google 路線</a>'
   +'<a class="btn sm ghost" target="_blank" rel="noopener" href="'+gSearch(c.n+' 福岡')+'">地圖位置</a></div></article>';
}
document.getElementById('chainCards').innerHTML=CHAINS.filter(function(c){return c.cat!=='limited';}).map(chainCard).join('');
document.getElementById('limitedCards').innerHTML=CHAINS.filter(function(c){return c.cat==='limited'||c.limited;}).map(chainCard).join('');
document.getElementById('limitedCount').textContent='共 '+CHAINS.filter(function(c){return c.cat==='limited'||c.limited;}).length+' 項有期限的項目（含常設店的限定商品與特典，檔期以官方公告為準）';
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
 {n:'大徳湯',cat:'sento',area:'博多・千代',mins:14,d:'博多區的老字號錢湯，有氣泡浴與電氣浴等傳統設備，從博多站搭車一小段就到，觀光客少、氣氛在地。',must:'大人 ¥550；15:00–24:00',tip:'週一公休——2/22 團體遊當晚去不了，改排其他晚上',limited:'週一休'},
 {n:'みなと温泉 波葉の湯',cat:'sento',area:'Bayside Place 博多',mins:18,d:'博多灣邊的天然溫泉大眾湯，有露天與岩盤浴，是万葉の湯閉館後市區最方便的大型溫浴。看完 Marine Messe 的 Live 走過來剛好。',must:'大人約 ¥1,000–1,150；10:00–23:00（受付至 22:15）',tip:'毛巾等備品齊全可空手去；與平井大演唱會同區可連排'},
 {n:'博多天然温泉 八百治の湯',cat:'sento',area:'博多站博多口 步行 5 分',mins:7,d:'車站旁旅館附設的天然溫泉，早、午分段營業到 24:00，長程日回博多站後直接泡湯解疲勞，不用再轉車。',must:'平日 ¥1,200／土日祝 ¥1,400（入湯稅另計）；6:30–9:30、12:00–24:00',tip:'最後一天離開前想泡湯選這家最近'},
 {n:'照葉スパリゾート Teruha Spa Resort',cat:'sento',area:'東區・Island City',mins:30,d:'九州數一數二大的溫浴度假設施：多種浴池、岩盤浴、漫畫與休息區可以待大半天，雨天或放空日的一日型備案。',must:'從博多・天神有接駁或巴士路線，先查官方交通頁',tip:'設施大、人多，週末建議早去；館內餐飲與休息區齊全'},
 {n:'SIRUP at Zepp Fukuoka（2/20）',cat:'live',area:'唐人町・地行濱',mins:30,d:'抵達日當晚的 R&B／Soul 人氣歌手專場，Zepp 是福岡最具代表性的大型 Live House（約 1,500 人）。',must:'18:00 開演；站席 ¥8,800、2F 指定席 ¥9,900',tip:'已開賣，先在官方管道確認海外購票方式',limited:'2/20 限定'},
 {n:'平井大 at Marine Messe（2/20–2/21）',cat:'live',area:'博多碼頭',mins:18,d:'連唱兩天的大場館演唱會，夏威夷風格的療癒系現場，情侶與輕鬆派團員會愛。場館旁就是 Bayside，散場可接溫泉或宵夜。',must:'16:00 開演；¥11,000',tip:'一般販售 2026/12/5 起，熱門週六場先搶',limited:'2/20–2/21'},
 {n:'UNICORN at 福岡 Sunpalace（2/23）',cat:'live',area:'博多碼頭',mins:18,d:'祝日夜晚的老牌樂團專場，Sunpalace 是福岡經典的音樂廳場地，座席場不用站整晚。',must:'18:00 開演；¥9,500',tip:'白天排長程的人注意回程時間，提早回市區',limited:'2/23 限定'},
 {n:'天神 Live House 巡禮：DRUM LOGOS・BEAT STATION・DRUM Be-1',cat:'live',area:'天神・大名・親不孝通',mins:16,d:'福岡獨立音樂的心臟地帶，三家步行可互相抵達。2/20 有 Billyrrom（LOGOS）、kurayamisaka（BEAT STATION），2/21 有 the band apart（BEAT STATION），小場次會陸續公布。',must:'出發前一週刷各場館月間行程表，挑當晚最想看的一場',tip:'站席入場多另付飲料費約 ¥600；按整理號入場'},
 {n:'柳橋連合市場',cat:'market',area:'中央區春吉（渡邊通站步行約 4 分）',mins:14,d:'有「博多的台所」之稱的老市場，約 120 公尺的拱廊裡擠滿鮮魚、明太子、漬物與食堂，早上來吃海鮮丼與市場早餐最對味，拱廊有頂、下小雨也能逛。',must:'食堂的海鮮丼、現炸練物、明太子試吃比價',tip:'8:00–18:00（各店不一）；週日與祝日公休，2/21、2/23 去不了，排 2/20 早上或平日',limited:'日祝休'},
 {n:'唐戶市場（下關）',cat:'market',area:'門司港對岸・下關',mins:80,d:'週末限定的河豚與海鮮攤市集：週五、六有「活きいき馬関街」，週日與祝日攤位最盛。可以現買握壽司與炸物到海邊吃，與門司港排同一天最順。',must:'這趟 2/21（日）或 2/23（祝）去最熱鬧；從門司港搭船 5 分',tip:'熱門攤中午前就賣完，早上先去市場再逛門司港'},
 {n:'旦過市場（小倉）',cat:'market',area:'北九州・小倉',mins:55,d:'北九州的台所，百年老市場的拱廊商店街，大學丼與在地小吃有名。排小倉城那天順路吃午餐剛好。',must:'市場內小吃邊走邊吃，先查各店公休',tip:'與小倉城、門司港可排同一日北九州線'},
 {n:'週末市集雷達：護國神社蚤の市・天神一帶 Marche',cat:'market',area:'六本松・天神（依檔期）',mins:20,d:'福岡的週末市集多為不定期檔期制：護國神社蚤の市（古物與手作）、公園與商場前的 Marche 農夫市集都值得碰運氣。出發前查「福岡 蚤の市 2027年2月」「福岡 マルシェ」與各場地官網，有對上日期就排進那天的上午。',must:'蚤の市要帶現金與環保袋，好貨都在開展第一小時',tip:'檔期未公布前先列入雷達，不要為未確認的市集改大行程',limited:'檔期制'},
 {n:'United Cinemas Canal City 13',cat:'cinema',area:'Canal City 博多 4F（飯店對面）',mins:3,d:'離飯店最近的大型影城，13 廳有 IMAX 雷射、4DX 與 ScreenX，晚上回飯店前看一場晚場最方便。',must:'大片選 IMAX 或 4DX 廳；先在官網查字幕版場次',tip:'一般 ¥2,000；IMAX 加價約 ¥700、4DX 約 ¥1,000 起（以官網為準）'},
 {n:'T・ジョイ博多',cat:'cinema',area:'JR 博多 City 直結',mins:6,d:'博多站直結的影城，有 Dolby Cinema 廳，動畫電影與話題作的場次多，轉車空檔或雨天躲進來看一場剛好。',must:'動畫劇場版常有入場特典，先查官網公告',tip:'特典數量有限，首週場次先預約劃位'},
 {n:'TOHO Cinemas 天神・Solaria 館',cat:'cinema',area:'天神 Solaria Plaza 7F',mins:15,d:'天神逛街正中心的影城，逛完百貨直接上樓看電影，晚場結束還接得上宵夜與地鐵。',must:'先查 TOHO 的優惠日（每月 1 日等）與晚場優惠',tip:'日片多為日文字幕或無字幕，看不懂日文先選洋片字幕版'},
 {n:'kino cinema 天神・KBC Cinema',cat:'cinema',area:'天神・警固一帶',mins:17,d:'迷你戲院路線：藝術片、獨立電影與動畫小品的選片比大型影城更刁，影迷組的私房行程。',must:'出發前查兩館的月間節目表，常有經典重映',tip:'座位少，熱門場次先線上劃位'},
 {n:'中洲屋台＋那珂川河畔（深夜版）',cat:'night',area:'中洲',mins:12,d:'福岡夜晚的代名詞：約百攤屋台沿那珂川點燈，拉麵、餃子、關東煮配河岸夜景。11 人請分攤到不同攤，吃完沿河散步到春吉橋拍照。',must:'18:00 起陸續開攤到凌晨 1–2 點；先看價目表再入座（市府規定要明碼標價）',tip:'多為現金支付；雨天與強風日可能休息'},
 {n:'福岡塔夜景',cat:'night',area:'百道濱',mins:30,d:'展望台開到 22:00，234 公尺高空看博多灣與市區燈火，二月有季節點燈。與福岡市博物館、海濱散步排同區。',must:'日落前半小時上塔，一次收夕陽與夜景',tip:'風大日展望台可能調整營業，先查官網'},
 {n:'那珂川夜間遊船 River Cruise',cat:'night',area:'中洲・天神中央公園旁乘船',mins:14,d:'約 30 分的河上夜遊，從水面看屋台燈火與中洲霓虹，是散步之外的另一種夜景打開方式。',must:'先查當日班次與天候，熱門時段先預約',tip:'冬季河面風大，保暖外套必備'},
 {n:'福岡 Open Top Bus 夜景路線',cat:'night',area:'市役所前發車',mins:16,d:'約 80 分的敞篷巴士夜景行程，經博多站、Bayside、PayPay 巨蛋到福岡塔，還會上都市高速看夜景，懶人式夜遊。',must:'先在官網預約座位，熱門日容易滿席',tip:'二月夜間風冷，坐上層要穿夠保暖'},
 {n:'唐吉訶德中洲店＋一蘭本社總本店（深夜補給線）',cat:'night',area:'中洲',mins:12,d:'深夜最後一站：唐吉營業到深夜可補貨掃零食，一蘭總本店在中洲、營業時間長，吃完拉麵走回飯店剛好結束一天。',must:'唐吉先湊折扣門檻再結帳（見購物券分頁）',tip:'深夜時段熱門拉麵仍可能排隊，抓 30 分彈性'},
 {n:'MAPPA EXPO 15th Anniversary（福岡亞洲美術館）',cat:'rainy',area:'中洲川端・Riverain 7–8F',mins:12,d:'這趟雨天備案的第一名：MAPPA 15 週年大展福岡場（1/30–3/28），鏈鋸人、巨人、咒術的原畫與立體展示，前期展到 3/2。地鐵中洲川端站直通，下雨完全不用撐傘。',must:'一般前賣 ¥2,000（當日 ¥2,200）；週五、六開到 20:00 適合晚場',tip:'週三休館——2/24 不能去；周邊商品區熱門品項先買',limited:'至 3/28',ref:'https://expo.mappa.co.jp/'},
 {n:'福岡市美術館（大濠公園）',cat:'rainy',area:'大濠公園',mins:20,d:'前川國男設計的經典美術館，收藏展展到 2027/3/31：達利、巴斯奇亞、草間彌生南瓜都在這。雨天在大濠公園散步改成館內慢逛。',must:'常設收藏 ¥200 級的親民票價，特展另計',tip:'週一休館——2/22 去不了'},
 {n:'福岡市博物館（百道濱）',cat:'rainy',area:'百道濱・福岡塔旁',mins:30,d:'國寶金印「漢委奴國王」常設展示，福岡與東亞交流史一次看懂。可與福岡塔排同一區，雨天晴天都成立。',must:'常設展票價親民，先查特展檔期',tip:'週一休館——2/22 去不了'},
 {n:'teamLab Forest 福岡',cat:'rainy',area:'BOSS E・ZO FUKUOKA 5F（PayPay 巨蛋旁）',mins:30,d:'全室內的沉浸式數位藝術：捕捉收集的森林要用 App 抓動物，運動森林可以跳與爬，是下雨天最有活力的選項。',must:'先在官網預約入場時段，熱門日當天買不到',tip:'穿好活動的鞋，裙裝玩運動區不方便'},
 {n:'福岡市科學館（六本松）',cat:'rainy',area:'六本松',mins:22,d:'互動科學展品與天象儀，展示室和天象儀各 ¥510，大人也能玩半天。六本松一帶有蔦屋書店與咖啡店可接著逛。',must:'天象儀場次先查時刻表，熱門節目先劃位',tip:'休館日多為週二，2/23 祝日行程先查官網'},
 {n:'Marine World 海之中道 水族館',cat:'rainy',area:'海之中道',mins:40,d:'九州海洋生物為主的大型水族館，海豚秀與沙丁魚風暴是招牌；與海之中道公園同區，雨勢不大時可連排。',must:'先查表演時刻表安排入館時間',tip:'從博多站搭 JR 香椎線直達海ノ中道站'}
];
var FUNLABEL={karaoke:'Karaoke',sento:'錢湯・大眾湯',live:'Live・音樂祭',market:'市集・市場',cinema:'電影院',night:'深夜夜遊',rainy:'雨天備案'};
function funCard(c){
  return '<article class="card" data-gcat="'+c.cat+'"><div class="head"><h3>'+c.n+'</h3><span class="area">'+c.area+'</span></div>'
   +'<div><span class="tag">'+FUNLABEL[c.cat]+'</span>'+(c.limited?'<span class="tag rose">'+c.limited+'</span>':'')+'</div>'
   +'<p class="desc">'+c.d+'</p>'
   +(c.must?'<div class="must">重點：'+c.must+'</div>':'')
   +(c.tip?'<div class="trans">'+c.tip+'<br>從博多約 '+c.mins+' 分</div>':'<div class="trans">從博多約 '+c.mins+' 分</div>')
   +socialRow(c.n.replace(/（.*?）/g,'').replace(/ at .*/,'').replace(/：.*/,'').replace(/＋.*/,'').replace(/・.*/,'')||c.n,c.ref)
   +'<div class="links"><a class="btn sm ghost" target="_blank" rel="noopener" href="'+gDir(c.n+' 福岡')+'">Google 路線</a>'
   +'<a class="btn sm ghost" target="_blank" rel="noopener" href="'+gSearch(c.n+' 福岡')+'">地圖位置</a></div></article>';
}
document.getElementById('funCards').innerHTML=ACTS.filter(function(c){return ['karaoke','sento','live','market','cinema'].indexOf(c.cat)>=0;}).map(funCard).join('');
document.getElementById('nightCards').innerHTML=ACTS.filter(function(c){return c.cat==='night';}).map(funCard).join('');
document.getElementById('nightCount').textContent='共 '+ACTS.filter(function(c){return c.cat==='night';}).length+' 個深夜去處';
document.getElementById('rainyCards').innerHTML=ACTS.filter(function(c){return c.cat==='rainy';}).map(funCard).join('');
document.getElementById('rainyCount').textContent='共 '+ACTS.filter(function(c){return c.cat==='rainy';}).length+' 個室內備案';
function applyFunFilter(f){
  var shown=0;
  document.querySelectorAll('#funCards .card').forEach(function(card){
    var ok=(f==='all'||card.dataset.gcat===f);
    card.classList.toggle('hidden',!ok); if(ok)shown++;
  });
  document.getElementById('funCount').textContent=(f==='all'?'全部共 ':'此分類共 ')+shown+' 項';
  document.getElementById('funEmpty').classList.toggle('hidden',shown>0);
}
document.querySelectorAll('.fun-chip').forEach(function(ch){
  ch.addEventListener('click',function(){
    document.querySelectorAll('.fun-chip').forEach(function(x){x.setAttribute('aria-pressed','false')});
    ch.setAttribute('aria-pressed','true');
    applyFunFilter(ch.dataset.g);
  });
});
applyFunFilter('all');

document.getElementById('couponGrid').innerHTML=COUPONS.map(function(c){
  return '<div class="coupon"><h3>'+c.n+'</h3><div class="big">'+c.big+'</div><p class="desc" style="font-size:.9rem">'+c.d+'</p><a class="btn sm" target="_blank" rel="noopener" href="'+c.link+'">'+c.lt+'</a></div>';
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

/* omiyage render + filter */
function omiCard(o){
  return '<article class="card" data-ocat="'+o.cat+'"><div class="head"><h3>'+o.n+'</h3></div>'
   +'<p class="desc">'+o.d+'</p>'
   +(o.must?'<div class="must">挑法：'+o.must+'</div>':'')
   +'<div class="trans">參考價：<b>'+o.price+'</b><br>保存：'+o.life+'<br>哪裡買：'+o.where+'</div>'
   +socialRow(o.n.replace(/（.*?）/g,''),o.ref)
   +'<div class="links"><a class="btn sm ghost" target="_blank" rel="noopener" href="'+gSearch(o.n+' 福岡')+'">地圖搜尋購買點</a></div></article>';
}
document.getElementById('omiCards').innerHTML=OMIYAGE.map(omiCard).join('');
document.querySelectorAll('.omi-chip').forEach(function(ch){
  ch.addEventListener('click',function(){
    document.querySelectorAll('.omi-chip').forEach(function(x){x.setAttribute('aria-pressed','false')});
    ch.setAttribute('aria-pressed','true');
    var f=ch.dataset.o;
    document.querySelectorAll('#omiCards .card').forEach(function(card){
      card.classList.toggle('hidden',!(f==='all'||card.dataset.ocat===f));
    });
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
    if(q&&s.n.indexOf(q)<0&&s.area.indexOf(q)<0)return false;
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
  if(sum===0)adv='北部九州 3 日券官網價 ¥14,000：合計超過 ¥14,000 且長程集中在連續 3 天內，才值得買。';
  else if(sum<14000)adv='合計未達 ¥14,000 → 不建議買 JR Pass，單買車票較划算（市區用信用卡感應封頂 ¥640／日）。';
  else if(sum<21000)adv='合計超過北部 3 日券 ¥14,000 → 若這些長程能集中在連續 3 天，買「北部九州 3 日券」划算；分散在 4–5 天則考慮北部 5 日券 ¥16,000。';
  else adv='合計很高 → 若含鹿兒島請買全九州版；若都在北部，北部 5 日券 ¥16,000 通常已足夠，請再確認每趟日期是否落在同一連續區間。';
  document.getElementById('calcAdvice').textContent=adv;
}
document.querySelectorAll('.trip').forEach(function(t){t.addEventListener('change',calc);});calc();

/* ---------- map ---------- */
var mapDone=false, currentPref='all';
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
  document.getElementById('mapEl').style.display='none';
  document.getElementById('mapFallback').style.display='block';
  renderPlaceList();
}
function initMap(){
  renderPlaceList();
  if(mapDone)return; mapDone=true;
  try{
    var list=filteredPlaces();
    var places=list.map(function(s){return {label:s.n,lat:s.lat,lng:s.lng,venue:s.n,locality:s.area,region:s.pref};});
    var rows=Array.prototype.slice.call(document.querySelectorAll('#placeList [data-row]'));
    if(window.MapHelpers&&MapHelpers.mountPlaceListMap){
      var h=MapHelpers.mountPlaceListMap(document.getElementById('mapEl'),{places:places,rows:rows,baseStyle:'light'},showFallback);
      if(!h){showFallback();}
    }else{showFallback();}
  }catch(e){showFallback();}
}
/* prefecture schematic */
var PREFINFO={'all':'目前顯示：全部縣市。從博多出發，福岡縣內多在 1 小時內；熊本約 40 分（新幹線）、長崎約 2 小時、由布院約 2 小時、高千穗建議參加一日遊團。',
'福岡':'福岡：住宿基地。市區景點步行＋地鐵可達；太宰府 40 分、柳川 1 小時、糸島與門司港約 1–1.5 小時，全部可當日來回。',
'佐賀':'佐賀：武雄溫泉是往長崎的中途站（特急約 1 小時），有田燒小鎮適合器皿愛好者。',
'長崎':'長崎：單程約 2 小時，建議一早就出發排整日；豪斯登堡有博多直達特急。買 JR 北部版 Pass 的人這趟最容易回本。',
'熊本':'熊本：新幹線只要約 40 分，熊本城可當日來回；阿蘇・草千里已含在 2/22 團體一日遊。',
'大分':'大分：由布院特急約 2 小時（由布院之森要先劃位），別府地獄巡禮同線；用高速巴士則考慮 SUNQ PASS。',
'宮崎':'宮崎：高千穗峽已含在 2/22 團體一日遊（巴士來回），不建議自行搭車前往；青島神社太遠，本趟先pass。',
'鹿兒島':'鹿兒島：新幹線約 1.5 小時可到櫻島與市區，但只有全九州版 Pass 涵蓋熊本以南，單買來回約 ¥23,900，請先試算。'};
function selectPref(pref){
  currentPref=pref;
  document.querySelectorAll('#kyushuMap .pref-g').forEach(function(x){x.setAttribute('aria-pressed',x.dataset.pref===pref?'true':'false')});
  document.getElementById('prefAllBtn').setAttribute('aria-pressed',pref==='all'?'true':'false');
  document.getElementById('prefInfo').textContent=PREFINFO[currentPref]||'';
  mapDone=false;
  document.getElementById('mapEl').style.display='block';
  document.getElementById('mapFallback').style.display='none';
  document.getElementById('mapEl').innerHTML='';
  initMap();
}
document.querySelectorAll('#kyushuMap .pref-g').forEach(function(g){
  g.addEventListener('click',function(){selectPref(g.dataset.pref);});
  g.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();selectPref(g.dataset.pref);}});
});
document.getElementById('prefAllBtn').addEventListener('click',function(){selectPref('all');});

/* ---------- 全站檢索（標題右邊區塊）：搜尋所有分頁的卡片與章節，點結果直接跳頁定位 ---------- */
(function(){
  var input=document.getElementById('siteSearchInput');
  var box=document.getElementById('searchResults');
  var clearBtn=document.getElementById('siteSearchClear');
  var wrap=document.getElementById('siteSearch');
  if(!input||!box)return;
  var PAGE_LABELS={home:'總覽・每日安排',map:'九州地圖探索',food:'美食（Tabelog）',spots:'景點篩選',pass:'交通票券',sim:'上網 eSIM／SIM 卡',coupon:'購物優惠券',chains:'連鎖店・生活購物',limited:'期間限定',fun:'娛樂',night:'深夜夜遊',rainy:'雨天備案',omiyage:'伴手禮'};
  function sNorm(s){return String(s||'').toLowerCase().replace(/[’‘`]/g,"'").replace(/'/g,'').replace(/[・·]/g,' ').replace(/\s+/g,' ').trim();}
  function snippet(s,n){s=String(s||'').replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim();return s.length>n?s.slice(0,n)+'…':s;}
  /* 中英日同義詞：打 coffee 也找得到「咖啡」、打 sukia 也找得到「すき家」 */
  var SYN=[['coffee','咖啡','cafe','カフェ','喫茶'],['ramen','拉麵','ラーメン','らーめん'],['sukiya','すき家'],['matsuya','松屋'],['yoshinoya','吉野家'],['chiikawa','吉伊卡哇','ちいかわ'],['pokemon','寶可夢','ポケモン','皮卡丘'],['animate','安利美特','アニメイト'],['karaoke','卡拉ok','カラオケ','ktv','唱歌'],['sento','錢湯','銭湯','大眾湯','泡湯'],['onsen','溫泉','温泉','大眾湯'],['esim','sim卡','上網','網卡'],['daiso','大創','ダイソー'],['yodobashi','ヨドバシ'],['biccamera','ビックカメラ'],['donki','唐吉訶德','ドンキ','donquijote'],['maid','女僕','メイド'],['live','演唱會','livehouse','音樂祭'],['market','市集','市場','マルシェ'],['cinema','電影院','電影','映画'],['museum','美術館','博物館','展覽']];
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
    INDEX.push({title:title,page:page,snip:snippet(snip,110),hay:sNorm(title+' '+(extra||'')+' '+snip),targetTitle:targetTitle||title});
  }
  SPOTS.forEach(function(s){addEntry(s.n,'spots',s.d,s.pref+' '+s.area+' '+(s.cats||[]).join(' ')+' '+s.t);});
  FOODS.forEach(function(f){addEntry(f.n,'food',f.d,f.area+' '+(f.must||'')+' '+f.t);});
  CHAINS.forEach(function(c){addEntry(c.n,c.cat==='limited'?'limited':'chains',c.d,c.area+' '+(CHAINLABEL[c.cat]||'')+' '+(c.must||'')+' '+(c.tip||''));});
  ACTS.forEach(function(c){addEntry(c.n,c.cat==='night'?'night':(c.cat==='rainy'?'rainy':'fun'),c.d,c.area+' '+(FUNLABEL[c.cat]||'')+' '+(c.must||'')+' '+(c.tip||''));});
  OMIYAGE.forEach(function(o){addEntry(o.n,'omiyage',o.d,o.price+' '+o.where+' '+(o.must||''));});
  COUPONS.forEach(function(c){addEntry(c.n,'coupon',c.d,c.big);});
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
  var KNOWN_EXT=[
    {keys:['tully','タリーズ'],title:"Tully's Coffee",desc:'站內尚未收錄成推薦卡片。福岡有 Tully’s Coffee 分店，點此直接用 Google Maps 查看博多・天神一帶的分店、營業時間與路線。'}
  ];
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
      if(page==='chains'){document.querySelectorAll('.chain-chip').forEach(function(x){x.setAttribute('aria-pressed',x.dataset.h==='all'?'true':'false');});applyChainFilter('all');}
      if(page==='fun'){document.querySelectorAll('.fun-chip').forEach(function(x){x.setAttribute('aria-pressed',x.dataset.g==='all'?'true':'false');});applyFunFilter('all');}
      if(page==='omiyage'){document.querySelectorAll('.omi-chip').forEach(function(x){x.setAttribute('aria-pressed',x.dataset.o==='all'?'true':'false');});document.querySelectorAll('#omiCards .card').forEach(function(c){c.classList.remove('hidden');});}
      if(page==='spots'){activeCats.clear();document.querySelectorAll('#catFilters .chip').forEach(function(x){x.setAttribute('aria-pressed','false');});document.getElementById('prefSelect').value='all';document.getElementById('timeSelect').value='999';document.getElementById('spotSearch').value='';renderSpots();}
    }catch(err){}
  }
  function headingOf(el){
    var h=el.querySelector('h3,h2,.v,b');return h?h.textContent:'';
  }
  function findTarget(entry){
    var pg=document.getElementById('page-'+entry.page);if(!pg)return null;
    var nt=sNorm(entry.targetTitle);if(!nt)return null;
    var cands=pg.querySelectorAll('.card,.day,.fcard,.coupon,section.block');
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
