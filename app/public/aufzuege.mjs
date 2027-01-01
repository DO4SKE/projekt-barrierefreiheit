// Aufzüge: Lage aus OpenStreetMap, dazu an Bahnhöfen der DB InfraGO der aktuelle Zustand (über den eigenen Server).
import {clean,entfernung,fetchOverpass,vorlesetext} from './zones.mjs';
import {meldeZusatz} from './obstacles.mjs';

export const AUFZUG_LIMIT=200;
// Höchstens so weit (Meter) dürfen ein OSM- und ein Bahn-Eintrag desselben Aufzugs auseinanderliegen.
export const AUFZUG_NAH=15;

export function buildElevatorQuery({south,west,north,east}){
 const box=[south,west,north,east].map(n=>n.toFixed(6)).join(',');
 return `[out:json][timeout:20];nwr["highway"="elevator"](${box});out body center ${AUFZUG_LIMIT};`;
}
export function parseElevators(json){
 const punkte=(json?.elements??[]).map(e=>({type:e.type,id:e.id,lat:e.lat??e.center?.lat,lon:e.lon??e.center?.lon,art:'elevator',tags:e.tags??{}}));
 return punkte.filter(i=>typeof i.lat==='number'&&typeof i.lon==='number');
}

// In OpenStreetMap ist ein Aufzug oft doppelt eingetragen: als Punkt und als Raum (Fläche) am selben Fleck.
// Ein Punkt und eine Fläche, die praktisch aufeinanderliegen, gelten als ein Aufzug; der Punkt bleibt, die Angaben beider zählen.
export const AUFZUG_DECKUNG=3;
export function aufzuegeEinmal(items,istAufzug=i=>i.art==='elevator'){
 const punkte=items.filter(i=>i.type==='node'&&istAufzug(i)),ersatz=new Map(),weg=new Set();
 for(const flaeche of items){
  if(!['way','relation'].includes(flaeche.type)||!istAufzug(flaeche))continue;
  const p=punkte.filter(x=>!ersatz.has(x)&&x.stateKey===flaeche.stateKey&&entfernung(x,flaeche)<=AUFZUG_DECKUNG).sort((x,y)=>entfernung(x,flaeche)-entfernung(y,flaeche))[0];
  if(!p)continue;
  const quelle=p.gemeldet?p:flaeche,{gemeldet,bestaetigt,widerspruch,gemeldetAm,meldeObjekt}=quelle;
  ersatz.set(p,{...p,...(p.tags?{tags:{...flaeche.tags,...p.tags}}:{}),...(gemeldet?{gemeldet,bestaetigt,widerspruch,gemeldetAm,meldeObjekt:meldeObjekt??{type:quelle.type,id:quelle.id}}:{})});
  weg.add(flaeche);
 }
 return items.filter(i=>!weg.has(i)).map(i=>ersatz.get(i)??i);
}

// Bahn- und OSM-Eintrag werden nur zusammengelegt, wenn sie gegenseitig die nächsten sind und jeder andere Kandidat
// mindestens doppelt so weit weg liegt. So bekommt kein Aufzug den Zustand des Nachbarn.
export function aufzuegeZusammen(osm,bahn){
 osm=aufzuegeEinmal(osm);
 const db=bahn.map(({nr,lat,lon,...rest})=>({type:'db',id:nr,lat,lon,art:'elevator',tags:{},db:rest}));
 const eindeutig=(a,liste)=>{
  if(a.lat===null)return null;
  const [erster,zweiter]=liste.filter(b=>b.lat!==null).map(b=>[entfernung(a,b),b]).sort((x,y)=>x[0]-y[0]);
  return erster&&erster[0]<=AUFZUG_NAH&&(!zweiter||zweiter[0]>=2*erster[0]&&zweiter[0]-erster[0]>=3)?erster[1]:null;
 };
 const vergeben=new Set();
 const items=db.map(d=>{
  const o=eindeutig(d,osm);
  if(!o||eindeutig(o,db)!==d)return d;
  vergeben.add(o);
  return {...o,db:d.db};
 });
 return [...items,...osm.filter(o=>!vergeben.has(o))];
}

const nutzerDefekt=i=>i.gemeldet==='defekt'||i.meldeTyp==='elevator_broken';
// Zeichen am Symbol; ohne Angabe der Bahn bleibt der Zustand unbekannt.
export function aufzugStufe(i){
 if(i.db?.zustand==='INACTIVE')return 'no';
 if(i.db?.zustand==='ACTIVE')return nutzerDefekt(i)?'warn':'ok';
 return !nutzerDefekt(i)?'unknown':i.bestaetigt===false?'warn':'no';
}
const meterAngabe=v=>/^\d+([.,]\d+)?$/.test(v)?v.replace('.',',')+' m':v.replace('.',',');
// „0;-1“ → „Ebenen -1 und 0“; hilft beim Unterscheiden, wenn weder Gleis noch Name eingetragen ist.
function ebenen(v,a){
 const e=[...new Set(clean(v).split(';').map(Number))].sort((x,y)=>x-y);
 if(e.length<2||!e.every(Number.isInteger))return '';
 const reihe=e.length>2&&e.at(-1)-e[0]===e.length-1;
 return a.ebenen.replace('{v}',reihe?e[0]+' bis '+e.at(-1):e.slice(0,-1).join(', ')+' und '+e.at(-1));
}
// uhrzeit: Zeitpunkt der Bahn-Angabe, z. B. „14:05“; leer, wenn es keine gültige gibt.
export function aufzugLabel(i,t,uhrzeit=''){
 const a=t.aufzug,g=i.tags,teile=[];
 const name=i.db?i.db.beschreibung:clean(g.name)||clean(g.description);
 teile.push([/^(Aufzug|Lift)\b/i.test(name)?name:a.name+(name?' '+name:''),i.db?.bahnhof].filter(Boolean).join(', '));
 const stockwerke=name?'':ebenen(g.level,a);if(stockwerke)teile.push(stockwerke);
 const zustand=i.db?.zustand;
 if(zustand==='ACTIVE')teile.push(a.ACTIVE);
 else if(zustand==='INACTIVE'){
  const grund=i.db.grund.toLowerCase();
  teile.push(a.INACTIVE+(Object.hasOwn(a.gruende,grund)?', '+a.gruende[grund]:''));
 }else teile.push(a.UNKNOWN);
 if(uhrzeit&&(zustand==='ACTIVE'||zustand==='INACTIVE'))teile.push(a.stand.replace('{z}',uhrzeit));
 if(i.lat===null)teile.push(a.ohneLage);
 const nutzer=nutzerDefekt(i)?a.nutzerDefekt:i.gemeldet==='weg'?a.nutzerWeg:'';
 if(nutzer)teile.push([nutzer,...meldeZusatz(i,t)].join(', '));
 const tuer=clean(g['door:width']),kabine=clean(g.width),r=clean(g.wheelchair);
 if(tuer)teile.push(a.tuer.replace('{v}',meterAngabe(tuer)));
 if(kabine)teile.push(a.breite.replace('{v}',meterAngabe(kabine)));
 if(Object.hasOwn(a.rollstuhl,r))teile.push(a.rollstuhl[r]);
 if(!i.db&&clean(g.operator))teile.push(a.betreiber.replace('{b}',clean(g.operator)));
 return teile.join('. ');
}
// „Gleis 3/4“ und „Gleis 2+4“ lesen Screenreader sonst als Bruch vor, „Hbf“ als Buchstaben.
export function sprechAufzug(text){
 return vorlesetext(String(text)
  .replace(/\b(\d{1,3}|[A-Z])(?:\s*[/+]\s*(?:\d{1,3}|[A-Z])\b)+/g,m=>{const x=m.split(/[/+]/).map(s=>s.trim());return x.slice(0,-1).join(', ')+' und '+x.at(-1);})
  .replace(/\bHbf\b/g,'Hauptbahnhof').replace(/\bBf\b/g,'Bahnhof').replace(/\bBstg\b\.?/g,'Bahnsteig'));
}
export function fetchElevators(bbox,signal,url,reserve,optionen){
 return fetchOverpass(buildElevatorQuery(bbox),signal,url,reserve,optionen).then(({json,incomplete})=>({items:parseElevators(json),capped:(json?.elements??[]).length>=AUFZUG_LIMIT,incomplete}));
}
// Zustand der Bahn vom eigenen Server. Fehler werden als Art gemeldet, damit die OSM-Aufzüge trotzdem erscheinen.
export async function fetchBahn(bbox,signal){
 try{
  const q=new URLSearchParams({sued:bbox.south.toFixed(5),west:bbox.west.toFixed(5),nord:bbox.north.toFixed(5),ost:bbox.east.toFixed(5)});
  const r=await fetch('./aufzuege?'+q,{signal,cache:'no-store'});
  const json=await r.json();
  if(!r.ok||!Array.isArray(json.aufzuege))return {aufzuege:[],fehler:json.fehler||'dienst',stand:''};
  return {aufzuege:json.aufzuege,fehler:json.fehler||'',stand:json.veraltet?'':json.stand};
 }catch(e){if(signal?.aborted)throw e;return {aufzuege:[],fehler:'dienst',stand:''};}
}
