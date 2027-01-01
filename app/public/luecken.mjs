// „Hier fehlen Angaben“: Einträge in OpenStreetMap, denen eine für die Barrierefreiheit wichtige Angabe fehlt.
// Was in OpenStreetMap gar nicht eingetragen ist, kann diese Ansicht nicht zeigen.
import {clean,entfernung,fetchOverpass,parseElements} from './zones.mjs';
import {aufzuegeEinmal} from './aufzuege.mjs';

export const LUECKEN_MIN_ZOOM=16;
export const LUECKEN_LIMIT=400;
export const LUECKEN_ARTEN=['uebergang','gesundheit','toilette','aufzug','haltestelle','laden'];
export const LUECKEN_ANFANGS=['uebergang','gesundheit','toilette','aufzug'];
// So nah an einem Übergang zählt ein eigens eingetragener Bordstein als Angabe zu diesem Übergang.
const BORD_NAH=12, HALT_NAH=10;
const KEINE_RECHTE='["access"!~"^(private|no)$"]';
const LOKALE='restaurant|cafe|fast_food|pub|bar|ice_cream|bank|post_office|townhall|library|cinema|theatre|community_centre|social_facility';

export function buildLueckenQuery({south,west,north,east},arten=LUECKEN_ANFANGS){
 const kasten=r=>[south-r,west-r,north+r,east+r].map(n=>n.toFixed(6)).join(',');
 const box='('+kasten(0)+');',teile={
  uebergang:`node["highway"="crossing"]["crossing"!="no"]${box}node["barrier"="kerb"][!"kerb"][!"kerb:height"]${box}node["kerb"~"^(yes|unknown)$"][!"kerb:height"]${box}`,
  gesundheit:`nwr["amenity"~"^(doctors|dentist|pharmacy|hospital|clinic)$"][!"wheelchair"]${box}nwr["healthcare"][!"wheelchair"]${box}`,
  toilette:`nwr["amenity"="toilets"][!"wheelchair"]${KEINE_RECHTE}${box}`,
  aufzug:`nwr["highway"="elevator"]${KEINE_RECHTE}${box}`,
  haltestelle:`nwr["highway"="bus_stop"]${box}nwr["public_transport"="platform"]${box}`,
  laden:`nwr["shop"]["shop"!~"^(no|vacant)$"][!"wheelchair"]${box}nwr["amenity"~"^(${LOKALE})$"][!"wheelchair"]${box}nwr["office"="government"][!"wheelchair"]${box}nwr["tourism"~"^(hotel|museum)$"][!"wheelchair"]${box}`};
 const bord=arten.includes('uebergang')?`node["kerb"](${kasten(0.0002)});out body 1500;`:'';
 return `[out:json][timeout:25];(${arten.map(a=>teile[a]).join('')});out body center ${LUECKEN_LIMIT};${bord}`;
}

function artVon(g){
 if(clean(g.highway)==='crossing')return 'uebergang';
 if(clean(g.highway)==='elevator')return 'aufzug';
 if(clean(g.highway)==='bus_stop'||clean(g.public_transport)==='platform')return 'haltestelle';
 if(clean(g.amenity)==='toilets')return 'toilette';
 if(clean(g.healthcare)||/^(doctors|dentist|pharmacy|hospital|clinic)$/.test(clean(g.amenity)))return 'gesundheit';
 if(clean(g.shop)||clean(g.amenity)||clean(g.office)||clean(g.tourism))return 'laden';
 return clean(g.barrier)==='kerb'||clean(g.kerb)?'uebergang':'';
}
const genau=g=>Boolean(clean(g['kerb:height'])||clean(g.kerb)&&!['yes','unknown'].includes(clean(g.kerb)));
const hat=(g,...k)=>k.some(x=>clean(g[x]));

function fehltAm(i,bordsteine){
 const g=i.tags;
 if(i.art!=='uebergang')return [...(i.art==='aufzug'&&!hat(g,'door:width','maxwidth:physical','maxwidth','width')?['tuerbreite']:[]),...(hat(g,'wheelchair')?[]:['rollstuhl'])];
 if(clean(g.highway)!=='crossing')return ['bordsteinArt'];
 // Oft sind die Bordsteine beiderseits der Straße eigene Punkte; ihre Angaben gelten für den Übergang mit.
 const nah=bordsteine.filter(b=>b.id!==i.id&&entfernung(b,i)<=BORD_NAH).map(b=>b.tags);
 const teile=[];
 if(!genau(g)&&!hat(g,'kerb:left','kerb:right')&&!nah.some(genau))teile.push('bordstein');
 if(!hat(g,'tactile_paving')&&!nah.some(b=>hat(b,'tactile_paving')))teile.push('leitstreifen');
 if((clean(g.crossing)==='traffic_signals'||clean(g['crossing:signals'])==='yes')&&!hat(g,'traffic_signals:sound'))teile.push('ton');
 return teile;
}

export function parseLuecken(json,arten=LUECKEN_ANFANGS){
 const einmal=new Map();
 for(const e of json?.elements??[])einmal.set(e.type+'/'+e.id,e);
 const elemente=[...einmal.values()],lage=new Map(parseElements({elements:elemente}).map(p=>[p.type+'/'+p.id,p]));
 let alle=elemente.filter(e=>lage.has(e.type+'/'+e.id)).map(e=>({...lage.get(e.type+'/'+e.id),stateKey:undefined,tags:e.tags??{},art:artVon(e.tags??{})}));
 const bordsteine=alle.filter(i=>clean(i.tags.kerb));
 alle=aufzuegeEinmal(alle,i=>i.art==='aufzug');
 // Haltestelle und Wartefläche an derselben Stelle sind ein Ort; die Angabe an einem von beiden genügt.
 const masten=alle.filter(i=>clean(i.tags.highway)==='bus_stop'),flaechen=alle.filter(i=>i.art==='haltestelle'&&!masten.includes(i));
 const beisammen=(a,liste)=>liste.filter(b=>entfernung(a,b)<=HALT_NAH);
 return alle.filter(i=>{
  if(!arten.includes(i.art))return false;
  if(i.art==='uebergang'&&clean(i.tags.highway)!=='crossing'&&genau(i.tags))return false;
  if(i.art!=='haltestelle')return true;
  return masten.includes(i)?!beisammen(i,flaechen).some(f=>hat(f.tags,'wheelchair')):!beisammen(i,masten).length;
 }).map(i=>({...i,fehlt:fehltAm(i,bordsteine)})).filter(i=>i.fehlt.length);
}

export function lueckeLabel(i,t){
 const l=t.luecke,g=i.tags,uebergang=clean(g.crossing),arten=t.zoneArt,wort=Object.hasOwn(arten,i.kind)?arten[i.kind]:l.art[i.art];
 let kopf;
 if(i.art==='uebergang')kopf=clean(g.highway)!=='crossing'?t.hindernis.kerb:Object.hasOwn(t.hindernisUebergang,uebergang)?t.hindernisUebergang[uebergang]:t.hindernis.crossing;
 else if(i.art==='aufzug'){const n=i.name||clean(g.description);kopf=!n?l.art.aufzug:/^(Aufzug|Lift)\b/i.test(n)?n:l.art.aufzug+' '+n;}
 else{
  const art=i.art==='haltestelle'||i.art==='toilette'?l.art[i.art]:wort,name=i.name||i.ersatzname;
  kopf=!name?art:name.toLowerCase().includes(art.toLowerCase())?name:name+', '+art;
 }
 return kopf[0].toUpperCase()+kopf.slice(1)+'. '+l.esFehlt+' '+i.fehlt.map(f=>l.fehlt[f]).join(', ');
}
// Übergabe an eine Karten-App auf dem Handy, z. B. Every Door (RFC 5870).
export function geoLink(i){return 'geo:'+i.lat.toFixed(6)+','+i.lon.toFixed(6)+'?z=19';}

// Editor der OpenStreetMap-Webseite, geht auch am PC und für jede Art von Eintrag.
export function bearbeitenUrl(i){return `https://www.openstreetmap.org/edit?${i.type}=${i.id}`;}
// Nicht jede App kann jeden Eintrag bearbeiten: Every Door zeigt z. B. keine Aufzüge.
const APPS={uebergang:'StreetComplete',haltestelle:'StreetComplete',aufzug:'Vespucci',gesundheit:'Every Door',toilette:'Every Door',laden:'Every Door'};
export function passendeApp(i){return APPS[i.art];}

// „Habe ich ergänzt“: blendet genau diese Lücke auf diesem Gerät drei Tage aus. Fehlt danach noch etwas, kommt sie wieder.
export const ERGAENZT_TAGE=3;
export function ergaenztListe(storage,jetzt=Date.now){
 const KEY='gapsDone',name=i=>i.type+'/'+i.id+':'+i.fehlt.join('+');
 let liste={};
 try{const g=JSON.parse(storage.getItem(KEY)||'{}');for(const [k,bis] of Object.entries(g))if(Number.isFinite(bis)&&bis>jetzt())liste[k]=bis;}catch{}
 const sichern=()=>{try{storage.setItem(KEY,JSON.stringify(liste));}catch{}};
 return {
  hat:i=>(liste[name(i)]??0)>jetzt(),
  merken(i){liste[name(i)]=jetzt()+ERGAENZT_TAGE*86400000;sichern();},
  leeren(){liste={};sichern();}
 };
}
export function fetchLuecken(bbox,signal,url,reserve,arten,optionen){
 return fetchOverpass(buildLueckenQuery(bbox,arten),signal,url,reserve,optionen).then(({json,incomplete})=>{
  // Die zusätzlich geladenen Bordsteine zählen nicht zur Obergrenze.
  const n=(json?.elements??[]).filter(e=>artVon(e.tags??{})&&!(clean(e.tags?.kerb)&&clean(e.tags?.highway)!=='crossing')).length;
  return {items:parseLuecken(json,arten),capped:n>=LUECKEN_LIMIT,incomplete};
 });
}
