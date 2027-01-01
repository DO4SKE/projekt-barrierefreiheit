import {MapView,pointPosition,viewBBox,zoomLevel} from './map.mjs';
import {toiletLabel,toiletAddress,vorlesetext,passtZuFiltern,entfernung,meterText,ohnePlz,zeigeAnschrift,fetchToilets,ZONE_MIN_ZOOM,fetchZones,osmUrl,stateKey,zoneName} from './zones.mjs';
import {mitNutzerangaben,PROFILE,BORD_STANDARD,bewerte,OBSTACLE_ARTEN,OBSTACLE_MIN_ZOOM,fetchObstacles,obstacleLabel} from './obstacles.mjs';
import {aufzuegeEinmal,aufzugLabel,aufzugStufe,aufzuegeZusammen,fetchBahn,fetchElevators,sprechAufzug} from './aufzuege.mjs';
import {fetchParking,parkplatzLabel} from './parken.mjs';
import {LUECKEN_ANFANGS,LUECKEN_ARTEN,LUECKEN_MIN_ZOOM,bearbeitenUrl,passendeApp,ergaenztListe,fetchLuecken,geoLink,lueckeLabel} from './luecken.mjs';
import {createSucheUi} from './suche.mjs';
import {antworten,sendeMeldung,createMeldung,naechsterOrt,pixelZuKoordinate,MELDE_MIN_ZOOM} from './meldung.mjs';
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
 const hiddenKinds=new Set(), bordGrenzen={};
 let profil='', letzteHindernisse=null;
 const ZEICHEN={ok:'✓',warn:'!',no:'✕',unknown:'?'};
 const grenzen=()=>({...BORD_STANDARD,...bordGrenzen[profil]});
 const badge=urteil=>{const b=document.createElement('span');b.className='mark mark-'+urteil.stufe;b.textContent=ZEICHEN[urteil.stufe];return b;};
 const adressen=new Map();
 const wcFilter={frei:false,geeignet:false,euro:false};
 let wcMarkers=[], wcLokale=false, wcOn=true, wcTimer=null, wcGen=0, wcCtl=null;
 let obstacleMarkers=[], obstaclesOn=false, obstacleTimer=null, obstacleGen=0, obstacleCtl=null;
 const obstacleCache=new Map();
 let statusTimer;
 // Tile failures have their own persistent live region. Position updates must
 // never erase the error, and multiple failed tiles must not repeat its speech.
 let tileError=false;

 let activeZoneHint=null;
 const hinweise=new WeakMap();
 function hideZoneHint(){
  if(!activeZoneHint)return;
  activeZoneHint.tip.hidden=true;activeZoneHint.el.classList.remove('zone-hint-open');activeZoneHint=null;
 }
 // offen merkt sich das Objekt, dessen Feld offen ist: Neuzeichnen und Nachladen ersetzen die Symbole.
 let offen=null;
 // Nur schließen, wenn das Symbol zum offenen Feld entfernt wurde; andere Ebenen lassen es stehen.
 function hintAufraeumen(){if(activeZoneHint&&!activeZoneHint.el.isConnected)hideZoneHint();}
 function schliesseHint(){offen=null;hideZoneHint();}
 function showZoneHint(el,tip){
  hideZoneHint();activeZoneHint={el,tip};offen={key:hinweise.get(el)?.key,z:map.z};el.classList.add('zone-hint-open');tip.hidden=false;
  const area=mapEl.getBoundingClientRect();
  tip.style.maxWidth=Math.max(1,Math.min(320,area.width-16))+'px';tip.style.left='50%';tip.style.top='100%';tip.style.bottom='auto';
  const box=tip.getBoundingClientRect();
  const shift=Math.max(area.left+8-box.left,Math.min(0,area.right-8-box.right));
  tip.style.left='calc(50% + '+shift+'px)';
  if(box.bottom>area.bottom-8){tip.style.top='auto';tip.style.bottom='100%';}
 }
 // Antippen (Touch/Stift): Die Karte fängt den Zeiger ein, deshalb wird das Loslassen an der Karte ausgewertet.
 // Wer dabei schiebt, bewegt nur die Karte; Tippen daneben schließt das Infofeld.
 let tipp=null;
 mapEl.addEventListener('pointerdown',e=>{
  if(e.pointerType==='mouse'){tipp=null;return;}
  tipp={x:e.clientX,y:e.clientY,id:e.pointerId,ziel:hinweise.get(e.target.closest('.zone,.wc,.obstacle,.punkt')??e.target.parentElement)};
 });
 mapEl.addEventListener('pointermove',e=>{if(tipp?.id===e.pointerId&&Math.hypot(e.clientX-tipp.x,e.clientY-tipp.y)>10){tipp=null;schliesseHint();}});
 mapEl.addEventListener('pointercancel',()=>{tipp=null;});
 mapEl.addEventListener('pointerup',e=>{
  if(tipp?.id!==e.pointerId)return;
  const z=tipp.ziel;tipp=null;
  if(!z||activeZoneHint&&offen?.key===z.key)schliesseHint();else showZoneHint(z.el,z.tip);
 });
 function attachZoneHint(el,label,key){
  const tip=document.createElement('span');tip.className='zone-tooltip';tip.textContent=label;tip.hidden=true;tip.setAttribute('aria-hidden','true');el.append(tip);
  hinweise.set(el,{el,tip,key});
  // War das Feld dieses Objekts offen, öffnet es wieder, sobald das neue Symbol auf der Karte liegt.
  Promise.resolve().then(()=>{if(offen&&offen.key===key&&offen.z===map.z&&el.isConnected&&!el.hidden)showZoneHint(el,tip);});
  el.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')showZoneHint(el,tip);});
  el.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch'&&activeZoneHint?.el===el)schliesseHint();});
 }
 document.addEventListener('keydown',e=>{if(e.key==='Escape')schliesseHint();});

 function clearZones(){
  // Ergebnisse laufender Abfragen gelten ab jetzt als veraltet.
  zoneGen++;zoneWanted=null;clearTimeout(zoneTimer);
  for(const m of markers)m.el.remove();hintAufraeumen();
  markers=[];zoneItems=[];zoneList.replaceChildren();
 }
 function placeMarkers(){
  const vorher=activeZoneHint;hideZoneHint();
  for(const m of [...markers,...obstacleMarkers,...wcMarkers,...aufzuege.marken(),...parken.marken(),...luecken.marken()]){
   const p=pointPosition(m.item.lat,m.item.lon,map.center,map.z,mapEl.clientWidth,mapEl.clientHeight);
   m.el.style.left=p.left+'px';m.el.style.top=p.top+'px';
   m.el.hidden=p.left<0||p.top<0||p.left>mapEl.clientWidth||p.top>mapEl.clientHeight;
  }
  if(vorher&&offen?.z===map.z&&vorher.el.isConnected&&!vorher.el.hidden)showZoneHint(vorher.el,vorher.tip);
 }
 // Ein Live-Bereich ohne Rolle „status“: gleiche Meldung wird nicht wiederholt.
 function ansage(text){const el=$('#ansage');if(el.textContent!==text)el.textContent=text;}
 // Adresse je WC: aus OpenStreetMap, sonst auf Knopfdruck die nächstgelegene vom Suchdienst.
 function adresseAn(li,item){
  const zeile=text=>{const el=document.createElement('span');el.className='wc-adresse';zeigeAnschrift(el,text);el.tabIndex=-1;return el;};
  const osm=toiletAddress(item.tags), key=item.type+'/'+item.id;
  if(osm)return li.append(zeile(t.wcAdresseOsm.replace('{a}',osm)));
  if(!settings.adresse)return;
  if(adressen.has(key))return li.append(zeile(adressen.get(key)));
  const knopf=document.createElement('button');
  knopf.type='button';knopf.className='wc-adresse';knopf.textContent=t.wcAdresse;
  knopf.onclick=async()=>{
   if(knopf.getAttribute('aria-disabled')==='true')return;
   knopf.setAttribute('aria-disabled','true');knopf.textContent=t.wcAdresseLaeuft;
   try{
    const r=await fetch('./adresse?'+new URLSearchParams({lat:item.lat.toFixed(6),lon:item.lon.toFixed(6)}),{signal:AbortSignal.timeout(15000)});
    if(!r.ok)throw Error();
    const {adresse}=await r.json();
    const text=adresse?t.wcAdresseNah.replace('{a}',adresse):t.wcAdresseNichts;
    adressen.set(key,text);
    const el=zeile(text), fokus=document.activeElement===knopf;
    knopf.replaceWith(el);if(fokus)el.focus();else ansage(ohnePlz(text));
   }catch{knopf.removeAttribute('aria-disabled');knopf.textContent=t.wcAdresse;ansage(t.wcAdresseFehler);li.append(fehler);}
  };
  const fehler=zeile(t.wcAdresseFehler);
  knopf.addEventListener('click',()=>fehler.remove());
  li.append(knopf);
 }
 function showZones({items,capped,incomplete}){
  for(const m of markers)m.el.remove();hintAufraeumen();
  markers=[];zoneList.replaceChildren();
  if(wcOn)items=items.filter(i=>i.kind!=='toilets'||i.nutzer);
  items=aufzuegeEinmal(items,i=>i.kind==='highway=elevator'&&!i.nutzer);
  if(aufzuege.an())items=items.filter(i=>i.kind!=='highway=elevator'||i.nutzer);
  for(const item of items){
   const el=document.createElement('span');
   el.className='zone zone-'+item.stateKey;el.setAttribute('aria-hidden','true');el.textContent=SYMBOLS[item.stateKey];
   attachZoneHint(el,(item.nutzer?t.nutzerLabel+': ':'')+zoneName(item,t)+': '+t.zoneLabel.replace('{state}',t[item.stateKey]),'ort:'+item.type+'/'+item.id);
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
  const hinweis=[capped?t.zonesMore:'',incomplete?t.zonesIncomplete:''].filter(Boolean).join(' ');
  zoneStatus.textContent=hinweis||(items.length?'':t.zonesNone);
  ansage(hinweis);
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
    const slow=setTimeout(()=>{if(gen===zoneGen&&!zoneWanted){zoneStatus.textContent=t.zonesSlow;ansage(t.zonesSlow);zoneRetry.hidden=false;}},5000);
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
     zoneStatus.textContent=t.zonesError;ansage(t.zonesError);zoneRetry.hidden=false;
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
  obstacleGen++;clearTimeout(obstacleTimer);obstacleCtl?.abort();obstacleCtl=null;
  for(const m of obstacleMarkers)m.el.remove();hintAufraeumen();
  obstacleMarkers=[];obstacleList.replaceChildren();obstacleRetry.hidden=true;
 }
 function showObstacles({items,capped,incomplete}){
  letzteHindernisse={items,capped,incomplete};
  // Die eigene Ebene zeigt Aufzüge mit Zustand; doppelt sollen sie nicht erscheinen.
  items=aufzuegeEinmal(items);
  if(aufzuege.an())items=items.filter(i=>i.art!=='elevator');
  const fokus=fokusMerken(obstacleList);
  for(const m of obstacleMarkers)m.el.remove();hintAufraeumen();
  obstacleMarkers=[];obstacleList.replaceChildren();
  for(const item of items){
   const urteil=bewerte(item,profil,grenzen()),icon=OBSTACLE_ICONS[item.art];
   let label=obstacleLabel(item,t,profil);
   if(urteil)label+='. '+t.bewertungWort+' '+t.bewertung[urteil.stufe]+': '+urteil.gruende.map(g=>t.grund[g]).join(', ');
   const el=document.createElement('span');
   el.className='zone obstacle obstacle-'+item.art;el.setAttribute('aria-hidden','true');el.innerHTML=icon;
   if(urteil)el.append(badge(urteil));
   attachZoneHint(el,label,'hindernis:'+item.type+'/'+item.id);el.style.pointerEvents='auto';
   mapEl.append(el);obstacleMarkers.push({el,item});
   const li=document.createElement('li'),link=document.createElement('a');
   const chip=document.createElement('span');chip.className='chip obstacle obstacle-'+item.art;chip.setAttribute('aria-hidden','true');chip.innerHTML=icon;if(urteil)chip.append(badge(urteil));
   const text=document.createElement('span');zeigeAnschrift(text,' '+label+' ');
   li.append(chip);li.append(text);
   if(item.type!=='neu'){link.href=osmUrl(item);link.target='_blank';link.rel='noopener';link.textContent=t.zoneOpen;li.append(link);}
   li.dataset.key=item.type+'/'+item.id;text.tabIndex=-1;antwortKnoepfe(li,item,text);
   obstacleList.append(li);
  }
  fokus($('#obstacles-title'));placeMarkers();
  const anzahl=items.length?(items.length===1?t.obstaclesCountOne:t.obstaclesCount.replace('{n}',items.length))+(capped?' '+t.obstaclesCapped:''):'';
  obstacleStatus.textContent=incomplete?(anzahl?anzahl+' ':'')+t.obstaclesIncomplete:(anzahl||t.obstaclesNone);
  ansage(incomplete?t.obstaclesIncomplete:capped?t.obstaclesCapped:'');
  obstacleRetry.hidden=!incomplete;
 }
 // Liste wird neu aufgebaut: Lag der Fokus darin, springt er zum selben Eintrag, sonst zur Überschrift.
 function fokusMerken(liste){
  const aktiv=document.activeElement;
  if(!aktiv||!liste.contains?.(aktiv))return ()=>{};
  const key=aktiv.closest('li')?.dataset.key;
  return titel=>{const li=[...liste.children].find(x=>x.dataset.key===key);(li?.querySelector('[tabindex="-1"]')??titel).focus();};
 }
 // „Ist noch da“ und „Ist weg“ an Nutzermeldungen, bei Aufzügen „Immer noch defekt“ und „Läuft wieder“.
 function antwortKnoepfe(li,item,ziel){
  const wahl=settings.meldeUrl?antworten(item,t):null;
  if(!wahl)return null;
  const box=document.createElement('div');box.className='row antworten';
  const meldung=document.createElement('span');
  let laeuft=false;
  for(const [name,body] of wahl){
   const b=document.createElement('button');b.type='button';b.textContent=name;
   b.onclick=async()=>{
    if(laeuft)return;
    laeuft=true;meldung.textContent=t.meldeSende;
    const r=await sendeMeldung({meldeUrl:settings.meldeUrl,storage:localStorage,t,pfad:'/api/hindernisse',body});
    const text=r.ok?t.antwortDank:r.text;
    laeuft=false;meldung.textContent=text;ansage(text);
    if(!r.ok&&!r.weg)return;
    // Erst die Rückmeldung, dann die Liste auffrischen.
    ziel.focus({preventScroll:true});box.replaceChildren(meldung);box.dataset.fertig='1';
    setTimeout(()=>{updateObstacles();aufzuege.aktualisieren();},2500);
   };
   box.append(b);
  }
  box.append(meldung);li.append(box);
  return box;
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
   // Nutzerangaben werden nicht zwischengespeichert, damit neue Freigaben gleich erscheinen.
   const meldungen=await fetchNutzerHindernisse(box);
   if(gen!==obstacleGen)return;
   showObstacles({...result,items:mitNutzerangaben(result.items,meldungen,arten())});
  }catch{
   if(gen!==obstacleGen)return;
   obstacleStatus.textContent=t.obstaclesError;ansage(t.obstaclesError);obstacleRetry.hidden=false;
  }finally{clearTimeout(timer);}
 }
 async function fetchNutzerHindernisse(box){
  if(!settings.meldeUrl)return [];
  try{
   const q=new URLSearchParams({sued:box.south,nord:box.north,west:box.west,ost:box.east});
   const r=await fetch(settings.meldeUrl+'/api/hindernisse?'+q,{signal:AbortSignal.timeout(8000)});
   return r.ok?(await r.json()).hindernisse||[]:[];
  }catch{return [];}
 }
 function arten(){return OBSTACLE_ARTEN.filter(art=>!hiddenKinds.has(art));}
 function updateObstacles(){
  clearTimeout(obstacleTimer);
  if(!obstaclesOn){clearObstacles();obstacleStatus.textContent='';return;}
  if(!arten().length){clearObstacles();obstacleCtl?.abort();obstacleGen++;obstacleRetry.hidden=true;obstacleStatus.textContent=t.obstaclesNoKind;ansage(t.obstaclesNoKind);return;}
  if(!map.enabled){clearObstacles();obstacleStatus.textContent=t.obstaclesNoMap;ansage(t.obstaclesNoMap);return;}
  if(map.z<OBSTACLE_MIN_ZOOM){clearObstacles();obstacleStatus.textContent=t.obstaclesZoom;ansage(t.obstaclesZoom);return;}
  obstacleTimer=setTimeout(loadObstacles,700);
 }
 obstacleRetry.onclick=()=>loadObstacles();

 function clearToilets(){
  wcGen++;clearTimeout(wcTimer);wcCtl?.abort();
  for(const m of wcMarkers)m.el.remove();hintAufraeumen();
  wcMarkers=[];$('#wc-list').replaceChildren();$('#wc-retry').hidden=true;
 }
 function showToilets({items,capped,incomplete}){
  clearToilets();
  const alle=items.length;
  items=items.filter(i=>passtZuFiltern(i,wcFilter));
  const weg=alle-items.length, mitte=map.center;
  // Das nächste WC zur Kartenmitte steht oben.
  items=[...items].sort((a,b)=>entfernung(mitte,a)-entfernung(mitte,b));
  for(const item of items){
   const label=toiletLabel(item,t);
   const marke=()=>{const b=document.createElement('span');b.className='mark mark-'+item.stufe;b.textContent=ZEICHEN[item.stufe];return b;};
   const el=document.createElement('span');el.className=item.wc?'wc':'wc wc-lokal';el.setAttribute('role','img');el.setAttribute('aria-label',vorlesetext(label));el.textContent=t.wcKurz;el.append(marke());
   attachZoneHint(el,label,'wc:'+item.type+'/'+item.id);el.style.pointerEvents='auto';
   mapEl.append(el);wcMarkers.push({el,item});
   const li=document.createElement('li'),chip=document.createElement('span'),link=document.createElement('a');
   chip.className=item.wc?'wc wc-chip':'wc wc-chip wc-lokal';chip.setAttribute('aria-hidden','true');chip.textContent=t.wcKurz;chip.append(marke());
   link.href=osmUrl(item);link.target='_blank';link.rel='noopener';link.textContent=t.zoneOpen;
   const weit=t.wcEntfernung.replace('{m}',meterText(entfernung(mitte,item)));
   const text=document.createElement('span');zeigeAnschrift(text,weit+'. '+label);
   li.append(chip,' ',text,' ',link);
   const zeigen=document.createElement('button');
   zeigen.type='button';zeigen.className='wc-zeigen';zeigen.textContent=t.wcZeigen;
   zeigen.onclick=()=>aufKarteZeigen(item,vorlesetext(label),wcMarkers);
   li.append(zeigen);adresseAn(li,item);$('#wc-list').append(li);
  }
  placeMarkers();
  const hinweis=[capped?t.wcMore:'',incomplete?t.wcIncomplete:''].filter(Boolean).join(' ');
  $('#wc-status').textContent=[hinweis,weg?(weg===1?t.wcAusgeblendetEins:t.wcAusgeblendet.replace('{n}',weg)):''].filter(Boolean).join(' ')||(items.length?'':t.wcNone);ansage(hinweis);
  $('#wc-retry').hidden=!incomplete;
 }
 // Karte auf das WC zentrieren und seine Beschreibung öffnen; sie bleibt auch nach dem Nachladen offen.
 function aufKarteZeigen(item,gesprochen,marken){
  if(!map.enabled)return;
  map.center={lat:item.lat,lon:item.lon};map.z=Math.max(map.z,17);map.render();
  const m=marken.find(x=>x.item.type===item.type&&x.item.id===item.id);
  if(m)showZoneHint(m.el,m.el.querySelector('.zone-tooltip'));
  mapEl.scrollIntoView({block:'center'});mapEl.focus({preventScroll:true});ansage(gesprochen);
 }
 async function loadToilets(){
  const gen=wcGen, status=$('#wc-status');
  wcCtl=new AbortController();const ctl=wcCtl, ende=setTimeout(()=>ctl.abort(),45000);
  try{
   const result=await fetchToilets(viewBBox(map.center,map.z,mapEl.clientWidth,mapEl.clientHeight),ctl.signal,settings.overpassUrl,settings.overpassFallbackUrl,wcLokale);
   if(gen===wcGen)showToilets(result);
  }catch{
   if(gen===wcGen){status.textContent=t.wcError;ansage(t.wcError);$('#wc-retry').hidden=false;}
  }finally{clearTimeout(ende);}
 }
 function filterZeigen(){for(const name of Object.keys(wcFilter))$('#wc-'+name+'-box').hidden=!wcOn;}
 function updateToilets(){
  const status=$('#wc-status');
  $('#wc-block').hidden=!wcOn;$('#wc-lokale-box').hidden=!wcOn;filterZeigen();$('#legend-wc-lokal').hidden=!wcOn||!wcLokale;
  if(!wcOn||!map.enabled||map.z<ZONE_MIN_ZOOM){clearToilets();status.textContent='';return;}
  clearTimeout(wcTimer);wcCtl?.abort();wcGen++;
  status.textContent=t.wcLoading;
  wcTimer=setTimeout(loadToilets,700);
 }
 // Ebene mit eigenen Symbolen und Liste (Aufzüge, Behindertenparkplätze), wie die WCs auch mit TalkBack antippbar.
 // laden(box,signal) liefert {items,hinweis,fehler}; erneuern: Abstand in ms, in dem eine offene Ansicht neu lädt.
 function punktEbene({id,speicher,laden,label,sprechen=vorlesetext,zeichne,leer,texte,erneuern=0,minZoom=ZONE_MIN_ZOOM,zusatz=()=>{},beimZeigen=()=>{},beimSchalten=()=>{}}){
  const el=s=>$('#'+id+'-'+s), toggle=el('toggle'), status=el('status'), liste=el('list'), nochmal=el('retry');
  let an=false, marken=[], zeilen=[], letzte=null, timer=null, wieder=null, gen=0, ctl=null;
  const schluessel=i=>i.type+'/'+i.id;
  function leeren(){
   for(const m of marken)m.el.remove();hintAufraeumen();
   marken=[];zeilen=[];letzte=null;liste.replaceChildren();nochmal.hidden=true;
  }
  function stoppen(){gen++;clearTimeout(timer);clearTimeout(wieder);ctl?.abort();}
  const text=(item,mitte,l)=>(item.lat===null?'':t.wcEntfernung.replace('{m}',meterText(entfernung(mitte,item)))+'. ')+l;
  function zeile(item,mitte){
   const li=document.createElement('li'),chip=document.createElement('span'),inhalt=document.createElement('span');
   chip.setAttribute('aria-hidden','true');li.append(chip);li.append(inhalt);
   if(['node','way','relation'].includes(item.type)){
    const link=document.createElement('a');link.href=osmUrl(item);link.target='_blank';link.rel='noopener';link.textContent=t.zoneOpen;
    li.append(' ');li.append(link);
   }
   const z={key:schluessel(item),item,inhalt,chip,marke:null};
   if(item.lat!==null){
    const m=document.createElement('span');m.setAttribute('role','img');
    z.marke={el:m,item};
    zeichne(m,item);attachZoneHint(m,'',id+':'+z.key);z.tip=hinweise.get(m).tip;m.style.pointerEvents='auto';
    mapEl.append(m);marken.push(z.marke);
    const knopf=document.createElement('button');
    knopf.type='button';knopf.className='wc-zeigen';knopf.textContent=t.wcZeigen;
    knopf.onclick=()=>aufKarteZeigen(z.item,sprechen(label(z.item)),marken);
    li.append(knopf);
   }
   zusatz(li,item);
   li.dataset.key=z.key;inhalt.tabIndex=-1;z.li=li;
   fuellen(z,item,mitte);liste.append(li);zeilen.push(z);
  }
  // Nur Texte und Zeichen austauschen: so verliert TalkBack beim Auffrischen nicht die Stelle in der Liste.
  function fuellen(z,item,mitte){
   const l=label(item);z.item=item;
   zeichne(z.chip,item);z.chip.className+=' punkt-chip';
   const voll=text(item,mitte,l);zeigeAnschrift(z.inhalt,voll,sprechen(voll));
   // Antwortknöpfe nur erneuern, wenn sich an der Meldung etwas geändert hat.
   const stand=[item.gemeldet,item.meldeTyp,item.bestaetigt,item.widerspruch,item.gemeldetAm].join('|');
   if(stand!==z.stand||z.antwort?.dataset.fertig){if(z.antwort?.contains?.(document.activeElement))z.inhalt.focus({preventScroll:true});z.antwort?.remove();z.antwort=antwortKnoepfe(z.li,item,z.inhalt);z.stand=stand;}
   if(!z.marke)return;
   z.marke.item=item;
   const offenKlasse=z.marke.el.classList?.contains('zone-hint-open');
   zeichne(z.marke.el,item);z.tip.textContent=l;z.marke.el.append(z.tip);
   if(offenKlasse)z.marke.el.classList.add('zone-hint-open');
   z.marke.el.setAttribute('aria-label',sprechen(l));
  }
  function zeigen(ergebnis){
   const mitte=map.center;
   const weit=i=>i.lat===null?Infinity:entfernung(mitte,i);
   const items=[...ergebnis.items].sort((a,b)=>weit(a)-weit(b)||0);
   if(items.length===zeilen.length&&items.length&&items.every((i,n)=>zeilen[n].key===schluessel(i)&&(i.lat===null)===(zeilen[n].item.lat===null)))items.forEach((i,n)=>fuellen(zeilen[n],i,mitte));
   else{const fokus=fokusMerken(liste);leeren();for(const i of items)zeile(i,mitte);fokus(el('title'));}
   letzte=ergebnis;placeMarkers();
   status.textContent=[ergebnis.hinweis,items.length?'':leer,ergebnis.fuss].filter(Boolean).join(' ');if(ergebnis.hinweis)ansage(ergebnis.hinweis);
   nochmal.hidden=!ergebnis.fehler;
  }
  async function holen(){
   const g=gen;ctl=new AbortController();const c=ctl,ende=setTimeout(()=>c.abort(),45000);
   try{
    const ergebnis=await laden(viewBBox(map.center,map.z,mapEl.clientWidth,mapEl.clientHeight),c.signal);
    if(g===gen)zeigen(ergebnis);
   }catch{
    if(g===gen){leeren();status.textContent=texte.fehler;ansage(texte.fehler);nochmal.hidden=false;}
   }finally{
    clearTimeout(ende);
    if(erneuern&&g===gen)wieder=setTimeout(()=>{if(g===gen&&!document.hidden)holen();},erneuern);
   }
  }
  function aktualisieren(){
   stoppen();
   if(!an){leeren();status.textContent='';return;}
   if(!map.enabled||map.z<minZoom){
    leeren();const grund=map.enabled?texte.zoom:texte.karte;
    status.textContent=grund;ansage(grund);return;
   }
   if(!zeilen.length)status.textContent=texte.laedt;
   timer=setTimeout(holen,700);
  }
  const sichtbar=()=>{el('block').hidden=!an;$('#legend-'+id).hidden=!an;beimZeigen(an);};
  nochmal.onclick=aktualisieren;
  if(erneuern)document.addEventListener('visibilitychange',()=>{if(!document.hidden&&an)aktualisieren();});
  return {
   an:()=>an, marken:()=>marken, aktualisieren,
   neuZeichnen(){if(letzte)zeigen(letzte);},
   start(){
    try{an=localStorage.getItem(speicher)==='on';}catch{}
    toggle.checked=an;sichtbar();
    zeichne($('#legend-'+id+'-symbol'),null);$('#legend-'+id+'-symbol').className+=' punkt-chip';
    toggle.onchange=()=>{an=toggle.checked;try{localStorage.setItem(speicher,an?'on':'off');}catch{}sichtbar();aktualisieren();beimSchalten();};
   }
  };
 }
 // Je Ausschnitt nur eine Overpass-Abfrage, auch wenn die Ansicht regelmäßig auffrischt.
 function mitSpeicher(hole,dazu=()=>''){
  const gemerkt=new Map();
  return async(box,signal)=>{
   const key=boxKey(box)+dazu();
   if(gemerkt.has(key))return gemerkt.get(key);
   const r=await hole(box,signal,settings.overpassUrl,settings.overpassFallbackUrl);
   if(!r.incomplete){gemerkt.set(key,r);if(gemerkt.size>20)gemerkt.delete(gemerkt.keys().next().value);}
   return r;
  };
 }
 const zeichen=stufe=>{const b=document.createElement('span');b.className='mark mark-'+stufe;b.textContent=ZEICHEN[stufe];return b;};
 const osmAufzuege=mitSpeicher(fetchElevators), osmParken=mitSpeicher(fetchParking);
 let bahnStand='';
 const aufzuege=punktEbene({id:'aufzug',speicher:'elevators',leer:t.aufzugLeer,erneuern:settings.aufzuege?5*60000:0,sprechen:sprechAufzug,
  texte:{fehler:t.aufzugFehler,zoom:t.aufzugZoom,karte:t.aufzugKarte,laedt:t.aufzugLaedt},
  async laden(box,signal){
   const [osm,bahn,meldungen]=await Promise.all([osmAufzuege(box,signal).catch(()=>null),settings.aufzuege?fetchBahn(box,signal):null,fetchNutzerHindernisse(box)]);
   if(signal.aborted||!osm&&!bahn?.aufzuege.length)throw Error();
   bahnStand=bahn?.stand?new Date(bahn.stand).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'}):'';
   const hinweis=[bahn?.fehler==='zugang'?t.aufzugZugang:bahn?.fehler?t.aufzugBahnFehler:'',!osm||osm.incomplete?t.aufzugUnvollstaendig:'',osm?.capped?t.aufzugMehr:''].filter(Boolean).join(' ');
   return {items:aufzuegeZusammen(mitNutzerangaben(osm?.items??[],meldungen,['elevator']),bahn?.aufzuege??[]),hinweis,fuss:bahn?t.aufzugNurBahn:t.aufzugOhneBahn,fehler:Boolean(bahn?.fehler)||!osm||osm.incomplete};
  },
  label(item){
   const urteil=obstaclesOn?bewerte(item,profil,grenzen()):null;
   return aufzugLabel(item,t,bahnStand)+(urteil?'. '+t.bewertungWort+' '+t.bewertung[urteil.stufe]+': '+urteil.gruende.map(g=>t.grund[g]).join(', '):'');
  },
  zeichne(el,item){el.className='punkt punkt-aufzug';el.innerHTML=OBSTACLE_ICONS.elevator;if(item)el.append(zeichen(aufzugStufe(item)));},
  beimSchalten(){updateZones();if(obstaclesOn)updateObstacles();}
 });
 const parken=punktEbene({id:'parken',speicher:'parking',leer:t.parkenLeer,
  texte:{fehler:t.parkenFehler,zoom:t.parkenZoom,karte:t.parkenKarte,laedt:t.parkenLaedt},
  async laden(box,signal){
   const r=await osmParken(box,signal);
   return {items:r.items,hinweis:[r.incomplete?t.parkenUnvollstaendig:'',r.capped?t.parkenMehr:''].filter(Boolean).join(' '),fuss:'',fehler:r.incomplete};
  },
  label:item=>parkplatzLabel(item,t),
  zeichne(el,item){
   el.className='punkt punkt-parken';el.textContent=t.parkenKurz;
   if(item?.anzahl>1){const n=document.createElement('span');n.className='mark mark-zahl';n.textContent=String(Math.min(item.anzahl,99));el.append(n);}
  }
 });
 // „Hier fehlen Angaben“: Lücken in OpenStreetMap, um sie z. B. mit Every Door zu ergänzen.
 const LUECKEN_ICON=svg('<path d="M4 20l1-5L16 4l4 4L9 19zM14 6l4 4"/>');
 const lueckenAn=new Set(LUECKEN_ANFANGS), ergaenzt=ergaenztListe(localStorage);
 const gewaehlteLuecken=()=>LUECKEN_ARTEN.filter(a=>lueckenAn.has(a));
 const osmLuecken=mitSpeicher((box,signal,url,reserve)=>fetchLuecken(box,signal,url,reserve,gewaehlteLuecken()),()=>'|'+gewaehlteLuecken().join(','));
 // geo:-Links öffnen nur am Handy oder Tablet eine Karten-App.
 const mitKartenApp=globalThis.matchMedia?.('(pointer: coarse)').matches??false;
 const luecken=punktEbene({id:'luecken',speicher:'gaps',leer:t.lueckenLeer,minZoom:LUECKEN_MIN_ZOOM,
  texte:{fehler:t.lueckenFehler,zoom:t.lueckenZoom,karte:t.lueckenKarte,laedt:t.lueckenLaedt},
  async laden(box,signal){
   if(!gewaehlteLuecken().length)return {items:[],hinweis:t.lueckenKeineArt,fuss:'',fehler:false};
   const r=await osmLuecken(box,signal),items=r.items.filter(i=>!ergaenzt.hat(i)),weg=r.items.length-items.length;
   $('#luecken-zurueck').hidden=!weg;
   return {items,hinweis:[r.incomplete?t.lueckenUnvollstaendig:'',r.capped?t.lueckenMehr:''].filter(Boolean).join(' '),fuss:weg?(weg===1?t.lueckenWegEins:t.lueckenWeg.replace('{n}',weg)):'',fehler:r.incomplete};
  },
  label:item=>lueckeLabel(item,t),
  zeichne(el){el.className='punkt punkt-luecke';el.innerHTML=LUECKEN_ICON;},
  zusatz(li,item){
   const box=document.createElement('div');box.className='antworten';
   if(mitKartenApp){
    const tipp=document.createElement('p');tipp.textContent=t.lueckenGehtMit.replace('{app}',passendeApp(item));li.append(tipp);
    const a=document.createElement('a');a.className='knopf';a.href=geoLink(item);a.textContent=t.lueckenApp;box.append(a);
   }
   const web=document.createElement('a');web.className='knopf';web.href=bearbeitenUrl(item);web.target='_blank';web.rel='noopener';web.textContent=t.lueckenBearbeiten;box.append(web);
   const b=document.createElement('button');b.type='button';b.textContent=t.lueckenErgaenzt;
   b.onclick=()=>{
    ergaenzt.merken(item);ansage(t.lueckenGemerkt);
    // Weiter beim nächsten Eintrag, damit man die Liste der Reihe nach abarbeiten kann.
    (li.nextElementSibling??li.previousElementSibling)?.querySelector('[tabindex="-1"]')?.focus();
    luecken.aktualisieren();
   };
   box.append(b);li.append(box);
  },
  beimZeigen(an){$('#luecken-arten').hidden=!an;if(!an)$('#luecken-zurueck').hidden=true;}
 });
 $('#luecken-zurueck').onclick=()=>{ergaenzt.leeren();$('#luecken-title').focus();luecken.aktualisieren();};
 try{const g=localStorage.getItem('gapKinds');if(typeof g==='string'){lueckenAn.clear();for(const a of g.split(','))if(LUECKEN_ARTEN.includes(a))lueckenAn.add(a);}}catch{}
 for(const a of LUECKEN_ARTEN){
  const feld=$('#luecken-art-'+a);feld.checked=lueckenAn.has(a);
  feld.onchange=()=>{if(feld.checked)lueckenAn.add(a);else lueckenAn.delete(a);try{localStorage.setItem('gapKinds',gewaehlteLuecken().join(','));}catch{}luecken.aktualisieren();};
 }
 // Letzter Kartenausschnitt: bleibt nur in diesem Browser und ist abschaltbar.
 let merken=true;
 try{merken=localStorage.getItem('rememberView')!=='off';}catch{}
 function merkeAusschnitt(){
  if(!merken||!map.enabled)return;
  try{localStorage.setItem('view',JSON.stringify({lat:map.center.lat,lon:map.center.lon,z:map.z}));}catch{}
 }
 const map=new MapView(mapEl,{tileUrl:settings.tileUrl,onChange:(c,z)=>{
  $('#position').textContent=viewText(z);clearTimeout(statusTimer);if(!tileError)statusTimer=setTimeout(()=>{$('#status').textContent=viewText(z);},600);
  merkeAusschnitt();placeMarkers();updateZones();updateObstacles();updateToilets();aufzuege.aktualisieren();parken.aktualisieren();luecken.aktualisieren();
  if(meldeStandort)meldeStandort.hidden=!(map.enabled&&map.z>=MELDE_MIN_ZOOM);
  mapEl.classList?.toggle('mitte',map.enabled&&map.z>=MELDE_MIN_ZOOM);
 },onError:()=>{clearTimeout(statusTimer);if(!tileError){tileError=true;$('#tile-error').textContent=t.error;}}});

 document.title=settings.name;$('#name').textContent=settings.name;
 $('#version').textContent=t.version+' '+settings.version;$('#footer-version').textContent=t.version+' '+settings.version;
 document.querySelectorAll('[data-i18n]').forEach(e=>e.textContent=t[e.dataset.i18n]);
 $('#in').setAttribute('aria-label',t.zoomIn);$('#out').setAttribute('aria-label',t.zoomOut);mapEl.setAttribute('aria-label',t.mapLabel);
 document.querySelector('.map-legend summary')?.setAttribute('aria-roledescription',t.legendRole);
 $('#enable').disabled=false;$('#enable').textContent=t.enable;
 const hint=$('#map-hint');
 const meldeStandort=$('#standort');
 const meldung=createMeldung({settings,t,dialog:$('#meldung'),form:$('#meldung-form'),map,mapEl,storage:localStorage,onErfolg:()=>{zoneCache.clear();if(map.enabled){loadZones();updateObstacles();aufzuege.aktualisieren();}}});
 {
  // Gemeinsam für Doppelklick und Knopf. Der Knopf ist der Weg für TalkBack und Tastatur.
  const meldenBei=(x,y)=>{
   // Keine stille Ablehnung: der Grund steht im Statusbereich.
   if(!map.enabled){zoneStatus.textContent=t.meldeKarteZuerst;ansage(t.meldeKarteZuerst);return;}
   if(map.z<MELDE_MIN_ZOOM){zoneStatus.textContent=t.meldeZoom;ansage(t.meldeZoom);return;}
   const hit=naechsterOrt(markers.map(m=>m.item).filter(i=>!i.nutzer),{x,y},map.center,map.z,mapEl.clientWidth,mapEl.clientHeight,pointPosition);
   const pos=pixelZuKoordinate(map.center,map.z,x,y,mapEl.clientWidth,mapEl.clientHeight);
   const hindernis=naechsterOrt([...obstacleMarkers,...aufzuege.marken()].map(m=>m.item).filter(i=>!['neu','db'].includes(i.type)),{x,y},map.center,map.z,mapEl.clientWidth,mapEl.clientHeight,pointPosition);
   meldung.oeffnen(pos.lat,pos.lon,hit,hindernis);
  };
  mapEl.addEventListener('dblclick',e=>{
   e.preventDefault();
   const r=mapEl.getBoundingClientRect();meldenBei(e.clientX-r.left,e.clientY-r.top);
  });
  $('#melden-mitte').onclick=()=>meldenBei(mapEl.clientWidth/2,mapEl.clientHeight/2);
  meldeStandort.onclick=()=>{
   if(!navigator.geolocation){zoneStatus.textContent=t.meldeStandortFehler;ansage(t.meldeStandortFehler);return;}
   navigator.geolocation.getCurrentPosition(p=>{
    map.center={lat:p.coords.latitude,lon:p.coords.longitude};map.z=Math.max(map.z,MELDE_MIN_ZOOM);map.render();
    meldung.oeffnen(p.coords.latitude,p.coords.longitude,null);
   },()=>{zoneStatus.textContent=t.meldeStandortFehler;ansage(t.meldeStandortFehler);},{enableHighAccuracy:true,timeout:10000,maximumAge:0});
  };
 }
 $('#enable').onclick=()=>{map.enabled=!map.enabled;hint.hidden=map.enabled;tileError=false;$('#tile-error').textContent='';$('#enable').textContent=map.enabled?t.disable:t.enable;$('#enable').setAttribute('aria-pressed',String(map.enabled));map.render();};
 if(settings.suche)createSucheUi({t,box:$('#suche'),map,mapEl,ansage});
 $('#in').onclick=()=>map.zoom(1);$('#out').onclick=()=>map.zoom(-1);$('#home').onclick=()=>map.home();
  const theme=$('#theme');try{theme.value=localStorage.getItem('theme')||'auto';}catch{}
 const apply=()=>{document.documentElement.dataset.theme=theme.value;try{localStorage.setItem('theme',theme.value);}catch{}};
 const placesToggle=$('#places-toggle'), legendPlaces=$('#legend-places');
 try{placesOn=localStorage.getItem('places')!=='off';}catch{}
 placesToggle.checked=placesOn;legendPlaces.hidden=!placesOn;if(!placesOn)zoneStatus.textContent=t.placesOff;
 placesToggle.onchange=()=>{placesOn=placesToggle.checked;try{localStorage.setItem('places',placesOn?'on':'off');}catch{}legendPlaces.hidden=!placesOn;updateZones();};
 const wcToggle=$('#wc-toggle');$('#legend-wc-symbol').textContent=t.wcKurz;
 try{wcOn=localStorage.getItem('toilets')!=='off';}catch{}
 // Je Filter ein Häkchen; die Wahl bleibt im Browser gespeichert.
 for(const [name,speicher] of [['frei','toiletsFree'],['geeignet','toiletsSuitable'],['euro','toiletsEurokey']]){
  const feld=$('#wc-'+name);
  try{wcFilter[name]=localStorage.getItem(speicher)==='on';}catch{}
  feld.checked=wcFilter[name];
  feld.onchange=()=>{wcFilter[name]=feld.checked;try{localStorage.setItem(speicher,feld.checked?'on':'off');}catch{}clearToilets();updateToilets();};
 }
 filterZeigen();
 const lokale=$('#wc-lokale');
 try{wcLokale=localStorage.getItem('toiletsInside')==='on';}catch{}
 lokale.checked=wcLokale;$('#wc-lokale-box').hidden=!wcOn;$('#legend-wc-lokal').hidden=!wcOn||!wcLokale;$('#legend-wc-lokal-symbol').textContent=t.wcKurz;
 lokale.onchange=()=>{wcLokale=lokale.checked;try{localStorage.setItem('toiletsInside',wcLokale?'on':'off');}catch{}clearToilets();updateToilets();};
 wcToggle.checked=wcOn;$('#wc-block').hidden=!wcOn;$('#legend-wc').hidden=!wcOn;
 $('#wc-retry').onclick=updateToilets;
 wcToggle.onchange=()=>{wcOn=wcToggle.checked;try{localStorage.setItem('toilets',wcOn?'on':'off');}catch{}$('#legend-wc').hidden=!wcOn;updateToilets();updateZones();};
 try{obstaclesOn=localStorage.getItem('obstacles')==='on';}catch{}
 const wahl=$('#profile'), bewertungBox=$('#rating-box'), grenzBox=$('#limits'), gruen=$('#limit-green'), rot=$('#limit-red');
 try{profil=localStorage.getItem('profile')||'';const g=JSON.parse(localStorage.getItem('bordLimits')||'{}');for(const p of PROFILE)for(const k of Object.keys(BORD_STANDARD))if(Number.isFinite(g?.[p]?.[k]))(bordGrenzen[p]??={})[k]=g[p][k];}catch{}
 const felder={gruen,rot,steigGruen:$('#limit-slope-green'),steigRot:$('#limit-slope-red'),breiteGruen:$('#limit-width-green'),breiteRot:$('#limit-width-red')};
 if(!PROFILE.includes(profil))profil='';
 const profilZeigen=()=>{wahl.value=profil;grenzBox.hidden=!profil||profil==='vision';for(const [k,feld] of Object.entries(felder))feld.value=String(grenzen()[k]);$('#legend-rating').hidden=!profil;};
 const neuZeichnen=()=>{if(obstaclesOn&&obstacleList.children.length&&letzteHindernisse)showObstacles(letzteHindernisse);aufzuege.neuZeichnen();};
 wahl.onchange=()=>{profil=PROFILE.includes(wahl.value)?wahl.value:'';try{localStorage.setItem('profile',profil);}catch{}$('#limit-error').hidden=true;profilZeigen();neuZeichnen();};
 const speichern=()=>{
  const g={};
  for(const [k,feld] of Object.entries(felder))g[k]=feld.value===''?NaN:Number(feld.value);
  const gueltig=Object.values(g).every(v=>v>=0&&v<=300)&&g.rot>=g.gruen&&g.steigRot>=g.steigGruen&&g.breiteRot<=g.breiteGruen;
  $('#limit-error').hidden=gueltig;
  if(!gueltig)return;
  bordGrenzen[profil]=g;try{localStorage.setItem('bordLimits',JSON.stringify(bordGrenzen));}catch{}neuZeichnen();
 };
 for(const feld of Object.values(felder))feld.onchange=speichern;
 profilZeigen();
 bewertungBox.hidden=!obstaclesOn;
 const kinds=$('#obstacle-kinds');
 try{for(const art of (localStorage.getItem('obstacleHidden')||'').split(','))if(OBSTACLE_ARTEN.includes(art))hiddenKinds.add(art);}catch{}
 for(const art of OBSTACLE_ARTEN){
  const box=$('#obstacle-kind-'+art);box.checked=!hiddenKinds.has(art);$('#kind-icon-'+art).innerHTML=OBSTACLE_ICONS[art];
  box.onchange=()=>{if(box.checked)hiddenKinds.delete(art);else hiddenKinds.add(art);try{localStorage.setItem('obstacleHidden',[...hiddenKinds].join(','));}catch{}clearObstacles();updateObstacles();};
 }
 kinds.hidden=!obstaclesOn;
 obstacleToggle.checked=obstaclesOn;obstacleBlock.hidden=!obstaclesOn;legendObstacle.hidden=!obstaclesOn;
 obstacleToggle.onchange=()=>{obstaclesOn=obstacleToggle.checked;kinds.hidden=!obstaclesOn;bewertungBox.hidden=!obstaclesOn;try{localStorage.setItem('obstacles',obstaclesOn?'on':'off');}catch{}obstacleBlock.hidden=!obstaclesOn;legendObstacle.hidden=!obstaclesOn;updateObstacles();aufzuege.neuZeichnen();};
 aufzuege.start();parken.start();luecken.start();$('#quelle-bahn').hidden=!settings.aufzuege;
 theme.onchange=apply;apply();
 const merkenFeld=$('#merken');merkenFeld.checked=merken;
 merkenFeld.onchange=()=>{merken=merkenFeld.checked;try{localStorage.setItem('rememberView',merken?'on':'off');if(!merken)localStorage.removeItem('view');}catch{}merkeAusschnitt();};
 if(merken)try{
  const v=JSON.parse(localStorage.getItem('view'));
  if(Number.isFinite(v?.lat)&&Number.isFinite(v?.lon)&&Number.isInteger(v?.z)){map.center={lat:v.lat,lon:v.lon};map.z=zoomLevel(v.z);}
 }catch{}
 map.render();$('#status').textContent=t.ready;
} catch {$('#status').setAttribute?.('role','alert');$('#status').textContent='Anwendung konnte nicht geladen werden. Bitte erneut öffnen.';}
