// Load mapping code only when a visitor opens the map tab.
const GuideMap = (() => {
  let assets, map, active, timeout, resize, markers = [], generation = 0;
  const el = id => document.getElementById(id);
  function loadLibrary(){
    if(assets) return assets;
    function resource(tag, file, hash){
      return new Promise((resolve,reject)=>{
        const element=document.createElement(tag);
        const url='https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.'+file;
        element.integrity='sha256-'+hash;
        element.crossOrigin='anonymous';
        element.onload=resolve; element.onerror=reject;
        if(tag==='link'){element.rel='stylesheet';element.href=url}
        else element.src=url;
        document.head.append(element);
      })
    }
    assets=Promise.all([
      resource('link','css','p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY='),
      resource('script','js','20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=')
    ]).catch(error=>{assets=null;throw error});
    return assets;
  }
  function remove(){
    clearTimeout(timeout);
    resize?.disconnect();
    if(map){map.remove();map=null}
    markers=[];active=null;
  }
  function select(i,fromList){
    if(!map || !markers[i])return;
    const list=el('placeList'), item=markers[i];
    if(active){
      active.row.classList.remove('map-selected');
      active.marker.getElement()?.classList.remove('selected');
      active.marker.setZIndexOffset(0);
    }
    item.row.classList.add('map-selected');
    item.marker.getElement()?.classList.add('selected');
    item.marker.setZIndexOffset(1000);
    active=item;
    if(fromList){
      el('mapWrap').scrollIntoView({block:'center'});
      map.setView(item.marker.getLatLng(),Math.max(map.getZoom(),14),{animate:false});
      item.marker.openPopup();
    }else{
      list.scrollTop=Math.max(0,list.scrollTop+item.row.getBoundingClientRect().top-list.getBoundingClientRect().top-5);
    }
  }
  function overview(){
    if(!map||!markers.length)return;
    map.closePopup();
    map.fitBounds(markers.map(m=>m.marker.getLatLng()),{padding:[23,23],maxZoom:13,animate:false});
  }
  async function show(places){
    const id=++generation;
    remove();
    const wrap=el('mapWrap'),loading=el('mapLoading'),fallback=el('mapFallback');
    const rows=Array.from(el('placeList').querySelectorAll('[data-row]'));
    wrap.hidden=false;fallback.style.display='none';loading.classList.remove('hidden');
    function unavailable(){
      if(id!==generation)return;
      generation++;remove();wrap.hidden=true;fallback.style.display='block';
      rows.forEach(row=>{const b=row.querySelector('.locate');if(b)b.hidden=true; row.style.cursor='auto'});
    }
    timeout=setTimeout(unavailable,12000);
    try{
      await loadLibrary();
      if(id!==generation)return;
      const L=window.L;
      map=L.map(el('mapEl'),{scrollWheelZoom:false,zoomControl:true,minZoom:5,maxZoom:19});
      const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
        attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom:19
      });
      let loaded=false;
      tiles.on('tileload',()=>{
        if(id!==generation)return;
        loaded=true;clearTimeout(timeout);loading.classList.add('hidden');
      });
      tiles.on('load',()=>{if(!loaded)unavailable()});
      markers=places.map((p,i)=>{
        const row=rows[i], popup=document.createElement('div');
        const title=document.createElement('strong');title.textContent=p.n;
        const directions=row.querySelector('a').cloneNode(true);
        directions.className='map-link';directions.removeAttribute('onclick');directions.textContent='在 Google 地圖查看路線 ↗';
        popup.append(title,directions);
        const marker=L.marker([p.lat,p.lng],{title:p.n,alt:p.n,icon:L.divIcon({
          html:String(i+1),className:'guide-pin',iconSize:[30,30],iconAnchor:[15,15],popupAnchor:[0,-15]
        })}).addTo(map).bindPopup(popup,{maxWidth:230});
        marker.on('click',()=>select(i,false));
        const locate=document.createElement('button');locate.className='btn sm ghost locate';
        locate.type='button';locate.textContent='看位置';locate.setAttribute('aria-label','在地圖查看 '+p.n);
        row.querySelector('a').after(locate);
        row.addEventListener('click',e=>{if(id===generation&&!e.target.closest('a'))select(i,true)});
        return {row,marker};
      });
      overview();tiles.addTo(map);
      el('mapFit').onclick=overview;
      if(window.ResizeObserver){
        resize=new ResizeObserver(()=>{if(id===generation&&wrap.offsetWidth)map?.invalidateSize({pan:false})});
        resize.observe(wrap);
      }
    }catch{unavailable()}
  }
  return {show,refresh(){map?.invalidateSize({pan:false})}};
})();
