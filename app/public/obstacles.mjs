// Hindernisse aus OpenStreetMap: Treppen, Bordsteine, Übergänge, Aufzüge, Rampen und Sperren.
// Reine Beschreibung der vorhandenen Angaben, keine Bewertung. Abfrage wie bei den Orten über Overpass.
import {fetchOverpass} from './zones.mjs';

export const OBSTACLE_MIN_ZOOM=16;
export const OBSTACLE_LIMIT=300;
const SPERREN='bollard|cycle_barrier|turnstile|gate|lift_gate|kissing_gate|chain|block|stile';

export const OBSTACLE_ARTEN=['steps','crossing','kerb','elevator','ramp','barrier'];

// Nur die gewählten Arten abfragen, damit die Obergrenze nicht von abgewählten Arten aufgebraucht wird.
export function buildObstacleQuery(bbox,arten=OBSTACLE_ARTEN){
 const box=[bbox.south,bbox.west,bbox.north,bbox.east].map(n=>n.toFixed(6)).join(',');
 const teile={steps:'nwr["highway"="steps"]',crossing:'node["highway"="crossing"]',kerb:'node["kerb"]',
  elevator:'nwr["highway"="elevator"]',ramp:'nwr["ramp"="yes"]',barrier:`nwr["barrier"~"^(${SPERREN})$"]`};
 return `[out:json][timeout:25];(`+arten.map(art=>teile[art]+`(${box});`).join('')+`);out body center ${OBSTACLE_LIMIT};`;
}

const txt=v=>String(v??'').trim();

// Art des Hindernisses; die Reihenfolge entscheidet bei mehreren Angaben am selben Objekt.
export function obstacleArt(tags){
 if(txt(tags.highway)==='steps')return 'steps';
 if(txt(tags.highway)==='elevator')return 'elevator';
 if(txt(tags.highway)==='crossing')return 'crossing';
 if(new RegExp('^('+SPERREN+')$').test(txt(tags.barrier)))return 'barrier';
 if(txt(tags.ramp)==='yes')return 'ramp';
 if(txt(tags.kerb))return 'kerb';
 return '';
}

export function parseObstacles(json){
 const seen=new Set(),items=[];
 for(const e of json?.elements??[]){
  const lat=e.lat??e.center?.lat, lon=e.lon??e.center?.lon;
  if(typeof lat!=='number'||typeof lon!=='number')continue;
  const tags=e.tags??{};
  const art=obstacleArt(tags);
  if(!art)continue;
  const key=e.type+'/'+e.id;
  if(seen.has(key))continue;
  seen.add(key);
  items.push({type:e.type,id:e.id,lat,lon,art,tags});
 }
 return items;
}

const jaNein=(v,ja,nein)=>v==='yes'?ja:v==='no'?nein:'';

// Beschreibung in Worten, aus den Texten in de.json zusammengesetzt.
export function obstacleLabel(item,t){
 const tags=item.tags,teil=t.hindernisTeil??{},parts=[];
 const nachschlagen=(tabelle,wert,standard)=>Object.hasOwn(tabelle??{},wert)?tabelle[wert]:standard;
 const kerb=txt(tags.kerb);
 const kerbText=kerb?nachschlagen(t.hindernisBordstein,kerb,''):'';
 let haupt;
 if(item.art==='steps'){
  haupt=t.hindernis.steps;
  const n=txt(tags.step_count);
  if(n)parts.push(n==='1'?teil.stufe1:teil.stufen.replace('{n}',n));
  const hand=['handrail','handrail:left','handrail:right','handrail:both'].map(k=>txt(tags[k]));
  if(hand.includes('yes'))parts.push(teil.handlaufJa);
  else if(hand.includes('no'))parts.push(teil.handlaufNein);
  if(txt(tags.ramp)==='yes'||txt(tags['ramp:wheelchair'])==='yes')parts.push(teil.mitRampe);
 }else if(item.art==='crossing'){
  haupt=nachschlagen(t.hindernisUebergang,txt(tags.crossing),t.hindernis.crossing);
  if(kerbText)parts.push(kerbText);
 }else if(item.art==='kerb'){
  haupt=kerbText||t.hindernis.kerb;
 }else if(item.art==='elevator'){
  haupt=t.hindernis.elevator;
 }else if(item.art==='ramp'){
  haupt=t.hindernis.ramp;
  const inc=txt(tags.incline);if(inc)parts.push(teil.steigung.replace('{v}',inc));
 }else{
  haupt=nachschlagen(t.hindernisSperre,txt(tags.barrier),t.hindernis.barrier);
 }
 const hoehe=txt(tags['kerb:height']);if(hoehe)parts.push(teil.kantenhoehe.replace('{v}',hoehe));
 if(item.art==='crossing'||item.art==='kerb'){
  const leit=jaNein(txt(tags.tactile_paving),teil.leitstreifenJa,teil.leitstreifenNein);if(leit)parts.push(leit);
  const ton=txt(tags['traffic_signals:sound']);
  if(['yes','locate','walk'].includes(ton))parts.push(teil.ton);else if(ton==='no')parts.push(teil.keinTon);
  const vib=jaNein(txt(tags['traffic_signals:vibration']),teil.vibration,teil.keineVibration);if(vib)parts.push(vib);
 }
 if(item.art==='barrier'||item.art==='ramp'){
  const breite=txt(tags.maxwidth)||txt(tags.width);if(breite)parts.push(teil.breite.replace('{v}',breite));
 }
 if(['elevator','ramp','barrier','steps'].includes(item.art)){
  const w=txt(tags.wheelchair);
  const text=w==='yes'?teil.rollstuhlJa:w==='no'?teil.rollstuhlNein:w==='limited'?teil.rollstuhlEingeschraenkt:'';
  if(text)parts.push(text);
 }
 const name=txt(tags.name);
 const kopf=name?haupt+' „'+name+'“':haupt;
 return [kopf,...parts].join(', ');
}

export async function fetchObstacles(bbox,signal,overpassUrl,fallbackUrl,optionen={}){
 const arten=optionen.arten??OBSTACLE_ARTEN;
 const {json,incomplete}=await fetchOverpass(buildObstacleQuery(bbox,arten),signal,overpassUrl,fallbackUrl,optionen);
 const alle=parseObstacles(json);
 const items=alle.filter(i=>arten.includes(i.art));
 return {items,capped:alle.length>=OBSTACLE_LIMIT,incomplete};
}
