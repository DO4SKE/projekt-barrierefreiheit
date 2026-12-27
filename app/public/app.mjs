import {MapView,pointPosition,viewBBox} from './map.mjs';
import {ZONE_MIN_ZOOM,fetchZones,osmUrl,stateKey,zoneName} from './zones.mjs';
import {OBSTACLE_ARTEN,OBSTACLE_MIN_ZOOM,fetchObstacles,obstacleLabel} from './obstacles.mjs';
import {createMeldung,naechsterOrt,pixelZuKoordinate,MELDE_MIN_ZOOM} from './meldung.mjs';
const $=s=>document.querySelector(s);
try {
 const [settings,t]=await Promise.all(['settings.json','de.json'].map(async url=>{const r=await fetch('./'+url);if(!r.ok)throw Error();return r.json();}));
 // Maßstab in Worten statt Koordinaten: Zoomstufen gehören zu Alltagsbegriffen.
 const SCALES=[[7,'scaleCountry'],[10,'scaleRegion'],[13,'scaleCity'],[16,'scaleStreets'],[99,'scaleBuildings']];
 const viewText=(z)=>t.view.replace('{scale}',t[SCALES.find(([max])=>z<=max)[1]]).replace('{zoom}',z);
 const STUFE_KEY={yes:'stateYes',limited:'stateLimited',no:'stateNo'};
 const SYMBOLS={stateYes:'✓',stateLimited:'!',stateNo:'✕',stateUnknown:'?'};
 const mapEl=$('#map'), zoneList=$('#zone-list'), zoneStatus=$('#zone-status'), zoneRetry=$('#zone-retry');
 let placesOn=true, markers=[], zoneItems=[], zoneTimer=null, zoneGen=0, zoneBusy=false, zoneWanted=null, zoneCtl=null;
 // Hindernisse (Treppen, Bordsteine, Aufzüge, Rampen, Sperren): eigene Ebene, standardmäßig aus.
 const obstacleToggle=$('#obstacles-toggle'), obstacleBlock=$('#obstacles-block'), obstacleStatus=$('#obstacle-status'), obstacleList=$('#obstacle-list'), obstacleRetry=$('#obstacle-retry'), legendObstacle=$('#legend-obstacle');
 const svg=p=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+p+'</svg>';
 const OBSTACLE_ICONS={steps:svg('<path d="M3 20h6v-5h6v-5h6V4"/>'),crossing:svg('<path d="M5 4v16M12 4v16M19 4v16" stroke-width="4" stroke-linecap="butt"/>'),kerb:svg('<path d="M3 8h9v9h9"/>'),elevator:svg('<path d="M8 20V5M4 9l4-4 4 4M17 4v15M13 15l4 4 4-4"/>'),ramp:svg('<path d="M3 19h18V7z" fill="currentColor"/>'),barrier:svg('<path d="M3 7h18v6H3zM7 13v7M17 13v7M8 13l5-6M14 13l5-6"/>')};
 for(const [art,icon] of Object.entries(OBSTACLE_ICONS))$('#legend-icon-'+art).innerHTML=icon;
 const hiddenKinds=new Set();
 let obstacleMarkers=[], obstaclesOn=false, obstacleTimer=null, obstacleGen=0, obstacleCtl=null;
 const obstacleCache=new Map();
 let statusTimer;
 // Tile failures have their own persistent live region. Position updates must
 // never erase the error, and multiple failed tiles must not repeat its speech.
 let tileError=false;

 let activeZoneHint=null;
 function hideZoneHint(){
  if(!activeZoneHint)return;
  activeZoneHint.tip.hidden=true;activeZoneHint.el.classList.remove('zone-hint-open');activeZoneHint=null;
 }
 function attachZoneHint(el,label){
  const tip=document.createElement('span');tip.className='zone-tooltip';tip.textContent=label;tip.hidden=true;tip.setAttribute('aria-hidden','true');el.append(tip);
  el.addEventListener('pointerenter',e=>{
   if(e.pointerType==='touch')return;
   hideZoneHint();activeZoneHint={el,tip};el.classList.add('zone-hint-open');tip.hidden=false;
   const area=mapEl.getBoundingClientRect();
   tip.style.maxWidth=Math.max(1,Math.min(320,area.width-16))+'px';tip.style.left='50%';tip.style.top='100%';tip.style.bottom='auto';
   const box=tip.getBoundingClientRect();
   const shift=Math.max(area.left+8-box.left,Math.min(0,area.right-8-box.right));
   tip.style.left='calc(50% + '+shift+'px)';
   if(box.bottom>area.bottom-8){tip.style.top='auto';tip.style.bottom='100%';}
  });
  el.addEventListener('pointerleave',()=>{if(activeZoneHint?.el===el)hideZoneHint();});
 }
 document.addEventListener('keydown',e=>{if(e.key==='Escape')hideZoneHint();});

 function clearZones(){
  hideZoneHint();
  // Ergebnisse laufender Abfragen gelten ab jetzt als veraltet.
  zoneGen++;zoneWanted=null;clearTimeout(zoneTimer);
  for(const m of markers)m.el.remove();
  markers=[];zoneItems=[];zoneList.replaceChildren();
 }
 function placeMarkers(){
  hideZoneHint();
  for(const m of [...markers,...obstacleMarkers]){
   const p=pointPosition(m.item.lat,m.item.lon,map.center,map.z,mapEl.clientWidth,mapEl.clientHeight);
   m.el.style.left=p.left+'px';m.el.style.top=p.top+'px';
   m.el.hidden=p.left<0||p.top<0||p.left>mapEl.clientWidth||p.top>mapEl.clientHeight;
  }
 }
 function showZones({items,capped,incomplete}){
  hideZoneHint();
  for(const m of markers)m.el.remove();
  markers=[];zoneList.replaceChildren();
  for(const item of items){
   const el=document.createElement('span');
   el.className='zone zone-'+item.stateKey;el.setAttribute('aria-hidden','true');el.textContent=SYMBOLS[item.stateKey];
   attachZoneHint(el,(item.nutzer?t.nutzerLabel+': ':'')+zoneName(item,t)+': '+t.zoneLabel.replace('{state}',t[item.stateKey]));
   el.style.pointerEvents='auto';
   mapEl.append(el);markers.push({el,item});
   const li=document.createElement('li'),link=document.createElement('a');
   const chip=document.createElement('span');chip.className='chip zone-'+item.stateKey;chip.setAttribute('aria-hidden','true');chip.textContent=SYMBOLS[item.stateKey];
   const prefix=item.nutzer?t.nutzerLabel+': ':'';
   li.append(chip,' ',prefix+zoneName(item,t)+': '+t.zoneLabel.replace('{state}',t[item.stateKey]));
   if(item.type!=='neu'){link.href=osmUrl(item);link.target='_blank';link.rel='noopener';link.textContent=t.zoneOpen;li.append(' ',link);}
   zoneList.append(li);
  }
  placeMarkers();
  const anzahl=items.length?t.zonesCount.replace('{n}',items.length)+(capped?' '+t.zonesCapped:''):'';
  zoneStatus.textContent=incomplete?(anzahl?anzahl+' ':'')+t.zonesIncomplete:(anzahl||t.zonesNone);
  zoneRetry.hidden=!incomplete;
 }
 // Eine Abfrage läuft zu Ende, auch wenn die Karte inzwischen weiterbewegt wurde.
 // Nach fünf Sekunden erscheint ein Hinweis mit „Erneut laden“; die Karte bleibt benutzbar.
 // Danach zählt nur noch die zuletzt gewünschte Ansicht. Bereits geladene Ausschnitte kommen aus dem Speicher.
 const zoneCache=new Map();
 const boxKey=b=>[b.south,b.west,b.north,b.east].map(n=>n.toFixed(3)).join(",");
 function rememberZones(key,result){zoneCache.set(key,result);if(zoneCache.size>20)zoneCache.delete(zoneCache.keys().next().value);}
 async function loadZones(){
  if(!placesOn)return;
  zoneWanted=viewBBox(map.center,map.z,mapEl.clientWidth,mapEl.clientHeight);
  if(zoneBusy)return;
  zoneBusy=true;
  const gen=zoneGen;
  try{
   while(zoneWanted&&gen===zoneGen){
    const box=zoneWanted;zoneWanted=null;
    const key=boxKey(box);
    // Jede Anfrage bekommt eigenen Status: Ladehinweis, nach 5 Sekunden Hinweis, nach 45 Sekunden Fehler.
    zoneStatus.textContent=t.zonesLoading;zoneRetry.hidden=true;
    const slow=setTimeout(()=>{if(gen===zoneGen&&!zoneWanted){zoneStatus.textContent=t.zonesSlow;zoneRetry.hidden=false;}},5000);
    let timedOut=false;
    try{
     let result=zoneCache.get(key);
     if(!result){
      zoneCtl=new AbortController();
      const timer=setTimeout(()=>{timedOut=true;zoneCtl.abort();},45000);
      try{const osm=await fetchZones(box,zoneCtl.signal,settings.overpassUrl,settings.overpassFallbackUrl);result={items:[...osm.items,...await fetchNutzer(box)],capped:osm.capped,incomplete:osm.incomplete};}
      finally{clearTimeout(timer);}
      if(!result.incomplete)rememberZones(key,result);
     }
     if(gen!==zoneGen)return;
     if(zoneWanted)continue;
     showZones(result);
    }catch{
     if(gen!==zoneGen)return;
     if(zoneWanted&&!timedOut)continue;
     zoneWanted=null;
     zoneStatus.textContent=t.zonesError;zoneRetry.hidden=false;
    }finally{
     clearTimeout(slow);
    }
   }
  }finally{
   zoneBusy=false;
   if(zoneWanted)loadZones();
  }
 }
 zoneRetry.onclick=()=>{zoneWanted=viewBBox(map.center,map.z,mapEl.clientWidth,mapEl.clientHeight);zoneCtl?.abort();if(!zoneBusy)loadZones();};

 // Freigegebene Nutzerangaben aus dem Meldedienst. Fehler verhindern nicht die OSM-Orte.
 async function fetchNutzer(box){
  if(!settings.meldeUrl)return [];
  try{
   const q=new URLSearchParams({sued:box.south,nord:box.north,west:box.west,ost:box.east});
   const r=await fetch(settings.meldeUrl+"/api/orte?"+q,{signal:AbortSignal.timeout(8000)});
   if(!r.ok)return [];
   const json=await r.json();
   return (json.orte||[]).map(o=>({type:o.art==="osm"?o.objekt_typ:"neu",id:o.objekt_id,lat:o.lat,lon:o.lon,name:o.name||"",stateKey:STUFE_KEY[o.stufe]||"stateUnknown",nutzer:true,anzahl:o.anzahl}));
  }catch{return [];}
 }

 // Nur bei aktivierter Karte und ausreichend großem Maßstab; Abfragen werden gebündelt.
 function updateZones(){
  if(!placesOn){clearZones();zoneCtl?.abort();zoneRetry.hidden=true;zoneStatus.textContent=t.placesOff;return;}
  if(!map.enabled){clearZones();zoneStatus.textContent='';return;}
  if(map.z<ZONE_MIN_ZOOM){clearZones();zoneStatus.textContent='';return;}
  clearTimeout(zoneTimer);zoneTimer=setTimeout(loadZones,700);
 }

 function clearObstacles(){
  hideZoneHint();obstacleGen++;clearTimeout(obstacleTimer);obstacleCtl?.abort();obstacleCtl=null;
  for(const m of obstacleMarkers)m.el.remove();
  obstacleMarkers=[];obstacleList.replaceChildren();obstacleRetry.hidden=true;
 }
 function showObstacles({items,capped,incomplete}){
  hideZoneHint();
  for(const m of obstacleMarkers)m.el.remove();
  obstacleMarkers=[];obstacleList.replaceChildren();
  for(const item of items){
   const label=obstacleLabel(item,t),icon=OBSTACLE_ICONS[item.art];
   const el=document.createElement('span');
   el.className='zone obstacle obstacle-'+item.art;el.setAttribute('aria-hidden','true');el.innerHTML=icon;
   attachZoneHint(el,label);el.style.pointerEvents='auto';
   mapEl.append(el);obstacleMarkers.push({el,item});
   const li=document.createElement('li'),link=document.createElement('a');
   const chip=document.createElement('span');chip.className='chip obstacle obstacle-'+item.art;chip.setAttribute('aria-hidden','true');chip.innerHTML=icon;
   const text=document.createElement('span');text.textContent=' '+label+' ';
   link.href=osmUrl(item);link.target='_blank';link.rel='noopener';link.textContent=t.zoneOpen;
   li.append(chip);li.append(text);li.append(link);
   obstacleList.append(li);
  }
  placeMarkers();
  const anzahl=items.length?(items.length===1?t.obstaclesCountOne:t.obstaclesCount.replace('{n}',items.length))+(capped?' '+t.obstaclesCapped:''):'';
  obstacleStatus.textContent=incomplete?(anzahl?anzahl+' ':'')+t.obstaclesIncomplete:(anzahl||t.obstaclesNone);
  obstacleRetry.hidden=!incomplete;
 }
 async function loadObstacles(){
  const gen=++obstacleGen;
  obstacleCtl?.abort();const ctl=obstacleCtl=new AbortController();
  const box=viewBBox(map.center,map.z,mapEl.clientWidth,mapEl.clientHeight);
  const key=[box.south,box.west,box.north,box.east].map(n=>n.toFixed(3)).join(',')+'|'+arten().join(',');
  obstacleStatus.textContent=t.obstaclesLoading;obstacleRetry.hidden=true;
  const timer=setTimeout(()=>ctl.abort(),45000);
  try{
   let result=obstacleCache.get(key);
   if(!result){
    result=await fetchObstacles(box,ctl.signal,settings.overpassUrl,settings.overpassFallbackUrl,{arten:arten()});
    if(!result.incomplete){obstacleCache.set(key,result);if(obstacleCache.size>20)obstacleCache.delete(obstacleCache.keys().next().value);}
   }
   if(gen!==obstacleGen)return;
   showObstacles(result);
  }catch{
   if(gen!==obstacleGen)return;
   obstacleStatus.textContent=t.obstaclesError;obstacleRetry.hidden=false;
  }finally{clearTimeout(timer);}
 }
 function arten(){return OBSTACLE_ARTEN.filter(art=>!hiddenKinds.has(art));}
 function updateObstacles(){
  clearTimeout(obstacleTimer);
  if(!obstaclesOn){clearObstacles();obstacleStatus.textContent='';return;}
  if(!arten().length){clearObstacles();obstacleCtl?.abort();obstacleGen++;obstacleRetry.hidden=true;obstacleStatus.textContent=t.obstaclesNoKind;return;}
  if(!map.enabled){clearObstacles();obstacleStatus.textContent=t.obstaclesNoMap;return;}
  if(map.z<OBSTACLE_MIN_ZOOM){clearObstacles();obstacleStatus.textContent=t.obstaclesZoom;return;}
  obstacleTimer=setTimeout(loadObstacles,700);
 }
 obstacleRetry.onclick=()=>loadObstacles();

 const map=new MapView(mapEl,{tileUrl:settings.tileUrl,onChange:(c,z)=>{
  $('#position').textContent=viewText(z);clearTimeout(statusTimer);if(!tileError)statusTimer=setTimeout(()=>{$('#status').textContent=viewText(z);},600);
  placeMarkers();updateZones();updateObstacles();
  if(meldeStandort)meldeStandort.hidden=!(map.enabled&&map.z>=MELDE_MIN_ZOOM);
 },onError:()=>{clearTimeout(statusTimer);if(!tileError){tileError=true;$('#tile-error').textContent=t.error;}}});

 document.title=settings.name;$('#name').textContent=settings.name;
 $('#version').textContent=t.version+' '+settings.version;$('#footer-version').textContent=t.version+' '+settings.version;
 document.querySelectorAll('[data-i18n]').forEach(e=>e.textContent=t[e.dataset.i18n]);
 $('#in').setAttribute('aria-label',t.zoomIn);$('#out').setAttribute('aria-label',t.zoomOut);mapEl.setAttribute('aria-label',t.mapLabel);
 document.querySelector('.map-legend summary')?.setAttribute('aria-roledescription',t.legendRole);
 $('#enable').disabled=false;$('#enable').textContent=t.enable;
 const hint=$('#map-hint');
 const meldeStandort=$('#standort');
 const meldung=createMeldung({settings,t,dialog:$('#meldung'),form:$('#meldung-form'),map,mapEl,storage:localStorage,onErfolg:()=>{zoneCache.clear();if(map.enabled)loadZones();}});
 {
  mapEl.addEventListener('dblclick',e=>{
   // Keine stille Ablehnung: der Grund steht im Statusbereich.
   if(!map.enabled){zoneStatus.textContent=t.meldeKarteZuerst;return;}
   if(map.z<MELDE_MIN_ZOOM){zoneStatus.textContent=t.meldeZoom;return;}
   e.preventDefault();
   const r=mapEl.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
   const hit=naechsterOrt(markers.map(m=>m.item).filter(i=>!i.nutzer),{x,y},map.center,map.z,mapEl.clientWidth,mapEl.clientHeight,pointPosition);
   const pos=pixelZuKoordinate(map.center,map.z,x,y,mapEl.clientWidth,mapEl.clientHeight);
   meldung.oeffnen(pos.lat,pos.lon,hit);
  });
  meldeStandort.onclick=()=>{
   if(!navigator.geolocation){zoneStatus.textContent=t.meldeStandortFehler;return;}
   navigator.geolocation.getCurrentPosition(p=>{
    map.center={lat:p.coords.latitude,lon:p.coords.longitude};map.z=Math.max(map.z,MELDE_MIN_ZOOM);map.render();
    meldung.oeffnen(p.coords.latitude,p.coords.longitude,null);
   },()=>{zoneStatus.textContent=t.meldeStandortFehler;},{enableHighAccuracy:true,timeout:10000,maximumAge:0});
  };
 }
 $('#enable').onclick=()=>{map.enabled=!map.enabled;hint.hidden=map.enabled;tileError=false;$('#tile-error').textContent='';$('#enable').textContent=map.enabled?t.disable:t.enable;$('#enable').setAttribute('aria-pressed',String(map.enabled));map.render();};
 $('#in').onclick=()=>map.zoom(1);$('#out').onclick=()=>map.zoom(-1);$('#home').onclick=()=>map.home();
  const theme=$('#theme');try{theme.value=localStorage.getItem('theme')||'auto';}catch{}
 const apply=()=>{document.documentElement.dataset.theme=theme.value;try{localStorage.setItem('theme',theme.value);}catch{}};
 const placesToggle=$('#places-toggle'), legendPlaces=$('#legend-places');
 try{placesOn=localStorage.getItem('places')!=='off';}catch{}
 placesToggle.checked=placesOn;legendPlaces.hidden=!placesOn;if(!placesOn)zoneStatus.textContent=t.placesOff;
 placesToggle.onchange=()=>{placesOn=placesToggle.checked;try{localStorage.setItem('places',placesOn?'on':'off');}catch{}legendPlaces.hidden=!placesOn;updateZones();};
 try{obstaclesOn=localStorage.getItem('obstacles')==='on';}catch{}
 const kinds=$('#obstacle-kinds');
 try{for(const art of (localStorage.getItem('obstacleHidden')||'').split(','))if(OBSTACLE_ARTEN.includes(art))hiddenKinds.add(art);}catch{}
 for(const art of OBSTACLE_ARTEN){
  const box=$('#obstacle-kind-'+art);box.checked=!hiddenKinds.has(art);$('#kind-icon-'+art).innerHTML=OBSTACLE_ICONS[art];
  box.onchange=()=>{if(box.checked)hiddenKinds.delete(art);else hiddenKinds.add(art);try{localStorage.setItem('obstacleHidden',[...hiddenKinds].join(','));}catch{}clearObstacles();updateObstacles();};
 }
 kinds.hidden=!obstaclesOn;
 obstacleToggle.checked=obstaclesOn;obstacleBlock.hidden=!obstaclesOn;legendObstacle.hidden=!obstaclesOn;
 obstacleToggle.onchange=()=>{obstaclesOn=obstacleToggle.checked;kinds.hidden=!obstaclesOn;try{localStorage.setItem('obstacles',obstaclesOn?'on':'off');}catch{}obstacleBlock.hidden=!obstaclesOn;legendObstacle.hidden=!obstaclesOn;updateObstacles();};
 theme.onchange=apply;apply();map.render();$('#status').textContent=t.ready;
} catch {$('#status').textContent='Anwendung konnte nicht geladen werden. Bitte erneut öffnen.';}
