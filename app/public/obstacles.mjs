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

// Bewertung je Profil. Fehlende Angaben ergeben „unknown“, nie „ok“.
export const PROFILE=['wheelchair','power','scooter','walker','vision'];
// Bordstein in cm, Steigung in Prozent, Breite in cm.
export const BORD_STANDARD={gruen:1,rot:3,steigGruen:6,steigRot:10,breiteGruen:90,breiteRot:70};
// OSM-Längen: ohne Einheit Meter. Unplausibles gilt als unbekannt.
function meter(v,max){
 const m=/^([0-9]+(?:[.,][0-9]+)?)\s*(mm|cm|m)?$/.exec(txt(v));
 if(!m)return null;
 const n=Number(m[1].replace(',','.'))/({mm:1000,cm:100}[m[2]]??1);
 return n<=max?n:null;
}
const prozent=v=>{const m=/^-?([0-9]+(?:[.,][0-9]+)?)\s*%$/.exec(txt(v));return m?Number(m[1].replace(',','.')):null;};
const RANG={unknown:0,ok:1,warn:2,no:3};
const urteil=(stufe,...gruende)=>({stufe,gruende});

export function bewerte(item,profil,grenzen=BORD_STANDARD){
 const tags=item.tags,art=item.art,kerb=txt(tags.kerb);
 grenzen={...BORD_STANDARD,...grenzen};
 if(!PROFILE.includes(profil))return null;
 // Freigegebene Nutzerangaben gehen den OSM-Angaben vor.
 if(item.gemeldet==='weg')return urteil('unknown','nutzerWeg');
 if(item.db?.zustand==='INACTIVE'&&profil!=='vision')return urteil('no','aufzugAus');
 if((item.gemeldet==='defekt'||item.meldeTyp==='elevator_broken')&&item.bestaetigt===false)return profil==='vision'?urteil('unknown','keineRegel'):urteil('warn','aufzugUnbestaetigt');
 if(item.gemeldet==='defekt'||item.meldeTyp==='elevator_broken')return profil==='vision'?urteil('unknown','keineRegel'):urteil('no','aufzugDefekt');
 if(item.meldeTyp==='construction')return urteil('warn','nutzerBaustelle');
 if(item.meldeTyp==='barrier')return urteil('warn','nutzerSperre');
 if(profil==='vision')return bewerteSehen(tags,art,kerb);
 const teile=[];
 if(art==='crossing'||art==='kerb'||(art==='ramp'&&kerb)){
  const h=meter(tags['kerb:height'],0.5);
  if(h!==null){const cm=Math.round(h*1000)/10;return urteil(cm<=grenzen.gruen?'ok':cm>grenzen.rot?'no':'warn','hoehe');}
  if(txt(tags.ramp)==='yes')return urteil('ok','bordRampe');
  if(kerb==='flush'||kerb==='no')return urteil('ok','bordEben');
  if(kerb==='lowered')return urteil('warn','bordAbgesenkt');
  if(kerb==='raised')return urteil('no','bordHoch');
  return urteil('unknown','ohneAngabe');
 }
 if(txt(tags.wheelchair)==='no')return urteil('no','rollstuhlNein');
 if(art==='steps'){
  const r=txt(tags['ramp:wheelchair']);
  if(r==='yes')return urteil('warn','rampeDa');
  if(r!=='no'&&txt(tags.ramp)==='yes')return urteil('unknown','rampeUnklar');
  return urteil('no','keineRampe');
 }
 const breite=meter(tags['door:width']||tags['maxwidth:physical']||tags.maxwidth||tags.width,30);
 const cmBreit=breite===null?null:Math.round(breite*100);
 if(cmBreit!==null&&cmBreit<grenzen.breiteGruen)teile.push([cmBreit<grenzen.breiteRot?'no':'warn','schmal']);
 if(art==='ramp'){
  const s=prozent(tags.incline),q=prozent(tags['incline:across']);
  if(s!==null)teile.push([s<=grenzen.steigGruen?'ok':s<=grenzen.steigRot?'warn':'no','steigung']);
  if(q!==null&&q>2.5)teile.push(['warn','quer']);
 }else if(cmBreit!==null&&cmBreit>=grenzen.breiteGruen)teile.push(['ok','breitGenug']);
 if(!teile.length)return urteil('unknown','ohneAngabe');
 const stufe=teile.reduce((a,[b])=>RANG[b]>RANG[a]?b:a,'unknown');
 return urteil(stufe,...teile.filter(([b])=>b===stufe).map(([,g])=>g));
}

function bewerteSehen(tags,art,kerb){
 const leit=txt(tags.tactile_paving),ton=txt(tags['traffic_signals:sound']);
 if(art==='steps'){
  const hand=['handrail','handrail:left','handrail:right','handrail:both'].some(k=>txt(tags[k])==='yes');
  return hand&&leit==='yes'?urteil('ok','treppeGesichert'):urteil('warn','treppeVorsicht');
 }
 if(art!=='crossing'&&art!=='kerb')return urteil('unknown','keineRegel');
 const gruende=[];
 if((kerb==='flush'||kerb==='no')&&leit!=='yes')gruende.push('kanteFehlt');
 if(art==='crossing'){
  const ampel=txt(tags.crossing)==='traffic_signals'||txt(tags['crossing:signals'])==='yes';
  if(leit==='no')gruende.push('leitFehlt');
  if(ampel&&ton==='no')gruende.push('tonFehlt');
  if(gruende.length)return urteil('warn',...gruende);
  if(leit==='yes'&&(!ampel||['yes','locate','walk'].includes(ton)))return urteil('ok','orientierung');
  return urteil('unknown','ohneAngabe');
 }
 if(gruende.length)return urteil('warn',...gruende);
 if(leit==='yes'||kerb==='raised'||kerb==='lowered')return urteil('ok','orientierung');
 return urteil('unknown','ohneAngabe');
}

const jaNein=(v,ja,nein)=>v==='yes'?ja:v==='no'?nein:'';

// Beschreibung in Worten, aus den Texten in de.json zusammengesetzt.
export function obstacleLabel(item,t,profil=''){
 // Beim Sehprofil entfallen Angaben, die nur Räder betreffen.
 const raeder=profil!=='vision';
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
  if(raeder&&(txt(tags.ramp)==='yes'||txt(tags['ramp:wheelchair'])==='yes'))parts.push(teil.mitRampe);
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
 if(raeder&&['elevator','ramp','barrier','steps'].includes(item.art)){
  const w=txt(tags.wheelchair);
  const text=w==='yes'?teil.rollstuhlJa:w==='no'?teil.rollstuhlNein:w==='limited'?teil.rollstuhlEingeschraenkt:'';
  if(text)parts.push(text);
 }
 const name=txt(tags.name);
 const kopf=item.meldeTyp?t.typ[item.meldeTyp]:name?haupt+' „'+name+'“':haupt;
 const hinweis=item.gemeldet?t.gemeldet[item.gemeldet]:item.meldeTyp?t.nutzerLabel:'',zusatz=hinweis?meldeZusatz(item,t):[];
 return [kopf,...parts,...(hinweis?[hinweis,...zusatz]:[])].join(', ');
}

// Wie sicher und wie alt eine Nutzermeldung ist. Ältere Meldedienste liefern nur geprüfte Meldungen ohne Datum.
export function meldeZusatz(item,t){
 const teile=[];
 if(item.widerspruch)teile.push(t.meldeWiderspruch);else if(item.bestaetigt===false)teile.push(t.meldeUnbestaetigt);
 const tag=new Date(item.gemeldetAm??NaN);
 if(!Number.isNaN(tag.getTime()))teile.push(t.meldeDatum.replace('{d}',tag.toLocaleDateString('de-DE',{day:'numeric',month:'long'})));
 return teile;
}

export async function fetchObstacles(bbox,signal,overpassUrl,fallbackUrl,optionen={}){
 const arten=optionen.arten??OBSTACLE_ARTEN;
 const {json,incomplete}=await fetchOverpass(buildObstacleQuery(bbox,arten),signal,overpassUrl,fallbackUrl,optionen);
 const alle=parseObstacles(json);
 const items=alle.filter(i=>arten.includes(i.art));
 return {items,capped:alle.length>=OBSTACLE_LIMIT,incomplete};
}

// Art und Merkmale eines von Nutzern gemeldeten neuen Hindernisses.
const GEMELDET={kerb_high:['kerb',{kerb:'raised'}],steps_no_ramp:['steps',{ramp:'no'}],barrier:['barrier',{}],construction:['barrier',{}],elevator_broken:['elevator',{}]};

const herkunft=m=>({bestaetigt:m.bestaetigt??true,widerspruch:Boolean(m.widerspruch),gemeldetAm:m.gemeldet??''});

// Freigegebene Nutzerangaben in die OSM-Hindernisse einfügen, ohne die Eingabe zu verändern.
export function mitNutzerangaben(items,meldungen,arten=OBSTACLE_ARTEN){
 const liste=items.map(i=>{
  const m=meldungen.find(m=>m.art==='osm'&&m.objekt_typ===i.type&&Number(m.objekt_id)===i.id);
  // „Läuft“ an einem Aufzug macht ihn nicht grün: Der Zustand gilt danach wieder als unbekannt.
  return m&&!(i.art==='elevator'&&m.angabe==='da')?{...i,gemeldet:m.angabe,...herkunft(m)}:i;
 });
 for(const m of meldungen){
  if(m.art!=='neu'||m.angabe!=='da'||!Object.hasOwn(GEMELDET,m.typ))continue;
  const [art,tags]=GEMELDET[m.typ];
  if(arten.includes(art))liste.push({type:'neu',id:m.schluessel,lat:m.lat,lon:m.lon,art,tags,meldeTyp:m.typ,...herkunft(m)});
 }
 return liste;
}
