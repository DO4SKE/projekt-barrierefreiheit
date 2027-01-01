// Orte mit Angabe zur Rollstuhlnutzung aus OpenStreetMap (Tag wheelchair).
// Orte ohne diesen Tag werden nicht angezeigt; sie gelten nicht als barrierefrei.
export const ZONE_MIN_ZOOM=14;
export const ZONE_LIMIT=150;
// Reserveserver, falls der erste Overpass-Server nicht antwortet (Fehler, Fehlerantwort oder Zeitüberschreitung).
// Standardmäßig keiner; die App-Einstellung overpassFallbackUrl trägt ihn ein.
export const OVERPASS_FALLBACK='';
export const PRIMARY_TIMEOUT=10000;

const STATE_KEYS={yes:'stateYes',designated:'stateYes',limited:'stateLimited',no:'stateNo'};
export function stateKey(value){return STATE_KEYS[value]??'stateUnknown';}

export function buildQuery({south,west,north,east}){
 const box=[south,west,north,east].map(n=>n.toFixed(6)).join(',');
 return `[out:json][timeout:20];nwr["wheelchair"]["route"!~"^(${OEPNV})$"](${box});out body center ${ZONE_LIMIT};`;
}

export const clean=v=>String(v??'').trim();
// Arten (amenity), bei denen die Nummer aus ref zur Beschriftung gehört, weil sie am Objekt steht.
const REF_ANZEIGEN=new Set(['parcel_locker']);

// Art des Objekts für die Beschriftung. amenity, shop, tourism, leisure und office zählen nur mit dem Wert
// (z. B. "pharmacy"), die übrigen Schlüssel mit Präfix (z. B. "highway=footway"), weil sich ihre Werte überschneiden.
function artWert(tags){
 for(const key of['amenity','shop','tourism','leisure','office']){const v=clean(tags[key]);if(v)return v;}
 for(const key of['highway','railway','public_transport','entrance','building']){const v=clean(tags[key]);if(v)return key+'='+v;}
 if(clean(tags.type)==='destination_sign')return 'type=destination_sign';
 return '';
}

// Linien öffentlicher Verkehrsmittel sind keine Orte; ob die Toilette im Fahrzeug funktioniert, ist dort unbekannt.
const OEPNV='train|light_rail|subway|tram|bus|trolleybus|coach|monorail|ferry';
const keinVerkehrsmittel=e=>!new RegExp('^('+OEPNV+')$').test(e.tags?.route??'');

export function parseElements(json){
 return (json?.elements??[]).filter(keinVerkehrsmittel).map(e=>{
  const lat=e.lat??e.center?.lat, lon=e.lon??e.center?.lon;
  if(typeof lat!=='number'||typeof lon!=='number')return null;
  const tags=e.tags??{};
  const value=tags.wheelchair;
  const brand=clean(tags.brand), ref=clean(tags.ref);
  // Ersatzbeschriftung ohne name: Marke, bei Packstationen mit der aufgedruckten Nummer, sonst Betreiber.
  // Andere Kennungen (ref) sind oft interne Nummern, die am Objekt nicht stehen, und bleiben weg.
  const ersatzname=brand?(ref&&REF_ANZEIGEN.has(clean(tags.amenity))?brand+' '+ref:brand):clean(tags.operator);
  return {type:e.type,id:e.id,lat,lon,name:clean(tags.name),ersatzname,kind:artWert(tags),ziel:clean(tags.type)==='destination_sign'?clean(tags.destination):'',stateKey:stateKey(value)};
 }).filter(Boolean);
}

// Beschriftung: name, sonst Marke plus Nummer, sonst Betreiber, sonst Art des Objekts, sonst "Ohne Namen".
export function zoneName(item,t){
 const arten=t.zoneArt??{};
 const art=!item.kind?'':Object.hasOwn(arten,item.kind)?arten[item.kind]
  :item.kind.startsWith('entrance=')&&Object.hasOwn(arten,'entrance=*')?arten['entrance=*']
  :item.kind.slice(item.kind.indexOf('=')+1).replace(/_/g,' ');
 const wegweiser=item.ziel&&t.zoneWegweiser?t.zoneWegweiser.replace('{ziel}',item.ziel):'';
 return item.name||item.ersatzname||wegweiser||art||t.zoneNoName;
}

export function osmUrl(item){return `https://www.openstreetmap.org/${item.type}/${item.id}`;}

// Overpass vermerkt Überlastung oder Zeitüberschreitung manchmal nur im Feld "remark" und liefert trotzdem
// einen Teil der Treffer. Solche Antworten gelten als unvollständig.
const FEHLERVERMERK=/runtime error|timed out|out of memory|dispatcher/i;

async function holeVon(url,query,signal,timeout){
 const ctl=new AbortController();
 const onAbort=()=>ctl.abort();
 if(signal){if(signal.aborted)ctl.abort();else signal.addEventListener('abort',onAbort,{once:true});}
 const timer=timeout?setTimeout(()=>ctl.abort(),timeout):0;
 try{
  const response=await fetch(url+'?data='+encodeURIComponent(query),{signal:ctl.signal});
  if(!response.ok)throw Error('overpass '+response.status);
  const json=await response.json();
  if(json?.error)throw Error('overpass refused');
  return {json,unvollstaendig:FEHLERVERMERK.test(String(json?.remark??''))};
 }finally{clearTimeout(timer);signal?.removeEventListener('abort',onAbort);}
}

function aufbereiten(json,incomplete){
 const items=parseElements(json);
 return {items,capped:items.length>=ZONE_LIMIT,incomplete};
}

// Der Hauptserver läuft, solange die Karte wartet. Fällt er aus, liefert er einen Fehler oder ist er nach
// primaryTimeout noch nicht fertig, startet zusätzlich der Ersatzserver. Die erste vollständige Antwort gewinnt,
// der andere Abruf wird abgebrochen. Gibt es nur unvollständige Antworten, gilt die mit mehr Treffern (incomplete).
// Bricht der Aufrufer selbst ab (signal), wird sofort abgebrochen.
// Liefert {json,incomplete}; gilt für Orte und für Hindernisse.
export function fetchOverpass(query,signal,overpassUrl,fallbackUrl=OVERPASS_FALLBACK,{primaryTimeout=PRIMARY_TIMEOUT}={}){
 const hatErsatz=Boolean(fallbackUrl)&&fallbackUrl!==overpassUrl;
 const anzahl=r=>(r.json?.elements??[]).length;
 return new Promise((resolve,reject)=>{
  const ctlA=new AbortController(), ctlB=new AbortController();
  let fertig=false, offen=0, teil=null, fehler=null, ersatzGestartet=false, timer=0;
  const ende=fn=>{if(fertig)return;fertig=true;clearTimeout(timer);signal?.removeEventListener('abort',onAbort);ctlA.abort();ctlB.abort();fn();};
  const onAbort=()=>ende(()=>reject(new DOMException('Aborted','AbortError')));
  if(signal?.aborted)return reject(new DOMException('Aborted','AbortError'));
  signal?.addEventListener('abort',onAbort,{once:true});
  const abschluss=()=>{if(fertig||offen>0)return;ende(()=>teil?resolve({json:teil.json,incomplete:true}):reject(fehler));};
  const ersatz=()=>{if(fertig||!hatErsatz||ersatzGestartet)return;ersatzGestartet=true;start(fallbackUrl,ctlB,false);};
  function start(url,ctl,haupt){
   offen++;
   holeVon(url,query,ctl.signal,0).then(r=>{
    offen--;if(fertig)return;
    if(!r.unvollstaendig)return ende(()=>resolve({json:r.json,incomplete:false}));
    if(!teil||anzahl(r)>anzahl(teil))teil=r;
    if(haupt)ersatz();
    abschluss();
   },e=>{
    offen--;if(fertig)return;
    fehler=e;
    if(haupt)ersatz();
    abschluss();
   });
  }
  start(overpassUrl,ctlA,true);
  if(hatErsatz)timer=setTimeout(ersatz,primaryTimeout);
 });
}

export function fetchZones(bbox,signal,overpassUrl,fallbackUrl=OVERPASS_FALLBACK,optionen={}){
 return fetchOverpass(buildQuery(bbox),signal,overpassUrl,fallbackUrl,optionen).then(({json,incomplete})=>aufbereiten(json,incomplete));
}

// Rollstuhl-WCs: eigene Abfrage, damit sie nicht in der Grenze für Orte untergehen.
export const WC_LIMIT=100;
export function buildToiletQuery({south,west,north,east},lokale=false){
 const box=[south,west,north,east].map(n=>n.toFixed(6)).join(',');
 return `[out:json][timeout:20];(nwr["amenity"="toilets"]["wheelchair"]["route"!~"^(${OEPNV})$"](${box});${lokale?`nwr["toilets:wheelchair"="yes"]["route"!~"^(${OEPNV})$"](${box});`:''});out body center ${WC_LIMIT};`;
}
export function parseToilets(json){
 return (json?.elements??[]).filter(keinVerkehrsmittel).map(e=>{
  const lat=e.lat??e.center?.lat, lon=e.lon??e.center?.lon, tags=e.tags??{};
  if(typeof lat!=='number'||typeof lon!=='number')return null;
  const wc=tags.amenity==='toilets';
  const wert=wc?tags.wheelchair:tags['toilets:wheelchair'];
  const stufe={yes:'ok',designated:'ok',limited:'warn',no:'no'}[wert]??'unknown';
  return {type:e.type,id:e.id,lat,lon,tags,wc,stufe};
 }).filter(Boolean);
}
export function hatEuroschluessel(item){return clean(item.tags.centralkey)==='eurokey'||clean(item.tags['toilets:centralkey'])==='eurokey';}
// Die WC-Filter lassen sich kombinieren. „Geeignet“ heißt nur die grün markierten.
export function passtZuFiltern(item,{frei,geeignet,euro}){
 return !(frei&&gebuehrenpflichtig(item))&&!(geeignet&&item.stufe!=='ok')&&!(euro&&!hatEuroschluessel(item));
}
export function toiletLabel(item,t){
 const g=item.tags, name=clean(g.name), teile=[];
 teile.push(item.wc?t.wcName+(name?' '+name:''):t.wcIn.replace('{name}',name||clean(g.brand)||clean(g.operator)||t.zoneNoName));
 teile.push(t.wcStufe[item.stufe]);
 if(!item.wc)teile.push(t.wcNurGaeste);
 if(hatEuroschluessel(item))teile.push(t.wcEurokey);
 if(g.access==='customers')teile.push(t.wcKunden);
 if(g.access==='private'||g.access==='no')teile.push(t.wcPrivat);
 if(item.wc&&g.fee==='yes')teile.push(t.wcGebuehr);
 if(item.wc&&g.fee==='no')teile.push(t.wcFrei);
 // „24/7“ lesen Screenreader als Bruch vor.
 const zeiten=item.wc?clean(g.opening_hours):'';
 if(zeiten)teile.push(zeiten==='24/7'?t.wcImmer:t.wcZeiten+' '+zeiten);
 // Freitext aus OpenStreetMap, z. B. wo es den Schlüssel gibt.
 const texte=[g['toilets:wheelchair:description'],item.wc?g['wheelchair:description']:'',item.wc?g.description:''].map(clean).filter(Boolean);
 return [...teile,...new Set(texte)].join('. ').replace(/\b24\/7\b/g,t.wcImmerText);
}
// Anschrift aus den addr-Angaben in OpenStreetMap; leer, wenn weder Straße noch Ortsteil ohne Straße eingetragen ist.
export function toiletAddress(tags){
 const strasse=clean(tags['addr:street'])||clean(tags['addr:place']);
 if(!strasse)return '';
 return [[strasse,clean(tags['addr:housenumber'])].filter(Boolean).join(' '),[clean(tags['addr:postcode']),clean(tags['addr:city'])].filter(Boolean).join(' ')].filter(Boolean).join(', ');
}
// Vorgelesen wird eine Anschrift ohne Postleitzahl: Screenreader sprechen sie sonst als große Zahl aus.
export function ohnePlz(text){return String(text).replace(/\b\d{5}\s+(?=\p{L})/gu,'');}
// Uhrzeiten und Wochentagskürzel so, wie man sie spricht: „8.00 bis 16.00 Uhr“ → „8 bis 16 Uhr“.
const TAGE={Mo:'Montag',Di:'Dienstag',Tu:'Dienstag',Mi:'Mittwoch',We:'Mittwoch',Do:'Donnerstag',Th:'Donnerstag',Fr:'Freitag',Sa:'Samstag',So:'Sonntag',Su:'Sonntag',PH:'Feiertag'};
const TAG='(Mo|Di|Tu|Mi|We|Do|Th|Fr|Sa|So|Su|PH)', ZEIT='\\b([01]?\\d|2[0-4])([.:])([0-5]\\d)';
const uhr=(h,m)=>Number(h)+' Uhr'+(m==='00'?'':' '+Number(m));
export function sprechZeiten(text){
 return String(text)
  .replace(new RegExp('\\b'+TAG+'\\s*-\\s*'+TAG+'\\b','g'),(_,a,b)=>TAGE[a]+' bis '+TAGE[b])
  .replace(new RegExp('\\b'+TAG+'(?=\\s+(?:off\\b|\\d{1,2}:\\d\\d))','g'),(_,a)=>TAGE[a])
  .replace(/((?:tag|woch)) off\b/g,'$1 geschlossen')
  // Zeitspanne: nur mit „Uhr“ oder Doppelpunkt, damit Preise wie „2.50-3.00 Euro“ bleiben.
  .replace(new RegExp(ZEIT+'(?:\\s*Uhr)?\\s*(?:-|–|bis)\\s*'+ZEIT+'(\\s*Uhr\\b)?','g'),(alles,h1,t1,m1,h2,t2,m2,wort)=>
    wort||t1===':'&&t2===':'?(m1==='00'?Number(h1):uhr(h1,m1))+' bis '+uhr(h2,m2):alles)
  .replace(new RegExp(ZEIT+'(\\s*Uhr\\b)?','g'),(alles,h,trenner,m,wort)=>wort||trenner===':'?uhr(h,m):alles);
}
// „am 1. Januar“ → „am ersten Januar“: Screenreader übergehen sonst den Punkt.
const ORDNUNG=['ersten','zweiten','dritten','vierten','fünften','sechsten','siebten','achten','neunten','zehnten','elften','zwölften','dreizehnten','vierzehnten','fünfzehnten','sechzehnten','siebzehnten','achtzehnten','neunzehnten','zwanzigsten',
 ...['ein','zwei','drei','vier','fünf','sechs','sieben','acht','neun'].map(z=>z+'undzwanzigsten'),'dreißigsten','einunddreißigsten'];
export function sprechDatum(text){
 return String(text).replace(/\bam (\d{1,2})\. (?=Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember)/g,(alles,n)=>ORDNUNG[n-1]?'am '+ORDNUNG[n-1]+' ':alles);
}
export function vorlesetext(text){return sprechDatum(sprechZeiten(ohnePlz(text)));}
// Am Bildschirm der volle Text, für den Screenreader die gesprochene Fassung.
export function zeigeAnschrift(el,text,kurz=vorlesetext(text)){
 if(kurz===text){el.textContent=text;return;}
 const sicht=document.createElement('span'),sprech=document.createElement('span');
 sicht.setAttribute('aria-hidden','true');sicht.textContent=text;
 sprech.className='sr-only';sprech.textContent=kurz;
 el.textContent='';el.append(sicht);el.append(sprech);
}
// Gebührenpflichtig nur, wenn es so eingetragen ist; WCs ohne Angabe bleiben sichtbar.
export function gebuehrenpflichtig(item){return (item.wc?item.tags.fee:item.tags['toilets:fee'])==='yes';}
// Luftlinie in Metern, für die kurzen Abstände im Kartenausschnitt genau genug.
export function entfernung(a,b){
 const grad=Math.PI/180, x=(b.lon-a.lon)*grad*Math.cos((a.lat+b.lat)/2*grad), y=(b.lat-a.lat)*grad;
 return Math.hypot(x,y)*6371000;
}
export function meterText(m){return m<995?Math.round(m/10)*10+' m':(m/1000).toFixed(1).replace('.',',')+' km';}
export function fetchToilets(bbox,signal,overpassUrl,fallbackUrl=OVERPASS_FALLBACK,lokale=false){
 return fetchOverpass(buildToiletQuery(bbox,lokale),signal,overpassUrl,fallbackUrl).then(({json,incomplete})=>({items:parseToilets(json).filter(i=>lokale||i.wc),capped:(json?.elements??[]).length>=WC_LIMIT,incomplete}));
}
