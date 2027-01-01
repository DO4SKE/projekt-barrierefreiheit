// Behindertenparkplätze aus OpenStreetMap: einzelne Plätze und Parkplätze mit eingetragenen Behindertenplätzen.
import {clean,entfernung,fetchOverpass} from './zones.mjs';

export const PARKEN_LIMIT=300;
// Einzelplätze mit gleichen Angaben und höchstens diesem Abstand werden zu einem Eintrag zusammengefasst.
export const PARKEN_NAH=12;

export function buildParkingQuery({south,west,north,east}){
 const box=[south,west,north,east].map(n=>n.toFixed(6)).join(','),art='nwr["amenity"~"^(parking|parking_space)$"]';
 return `[out:json][timeout:20];(${art}["capacity:disabled"]["capacity:disabled"!~"^(no|0|unknown)$"](${box});${art}["parking_space"="disabled"](${box});${art}["disabled"="designated"](${box});${art}["access:disabled"="designated"](${box}););out body center ${PARKEN_LIMIT};`;
}
const ganzeZahl=v=>/^[1-9]\d{0,3}$/.test(clean(v))?Number(v):null;
const LAGE=new Set(['underground','multi-storey','street_side','lane','on_kerb','half_on_kerb']);

export function parseParking(json){
 const gesehen=new Set(),einzeln=[],anlagen=[];
 for(const e of json?.elements??[]){
  const lat=e.lat??e.center?.lat,lon=e.lon??e.center?.lon,g=e.tags??{},key=e.type+'/'+e.id;
  if(typeof lat!=='number'||typeof lon!=='number'||gesehen.has(key))continue;
  gesehen.add(key);
  const cap=clean(g['capacity:disabled']);
  const nur=clean(g.parking_space)==='disabled'||clean(g.disabled)==='designated'||clean(g['access:disabled'])==='designated';
  if(!nur&&(!cap||['no','0','unknown'].includes(cap)))continue;
  const platz=clean(g.amenity)==='parking_space';
  // Ein einzelner Platz zählt ohne weitere Angabe als einer; bei Anlagen bleibt die Anzahl sonst unbekannt.
  const anzahl=ganzeZahl(cap)??(nur?ganzeZahl(g.capacity):null)??(platz?1:null);
  (platz||nur?einzeln:anlagen).push({type:e.type,id:e.id,lat,lon,tags:g,anzahl,nur:platz||nur});
 }
 return [...gruppiere(einzeln),...anlagen];
}
const ANGABEN=['access','fee','fee:disabled','maxstay','maxstay:disabled','description','wheelchair:description','name','parking','opening_hours'];
const merkmal=i=>ANGABEN.map(k=>clean(i.tags[k])).join('|');
function gruppiere(items){
 const offen=[...items].sort((a,b)=>a.id-b.id),gruppen=[];
 while(offen.length){
  const gruppe=[offen.shift()],art=merkmal(gruppe[0]);
  for(const g of gruppe)for(let i=0;i<offen.length;){
   if(merkmal(offen[i])===art&&entfernung(g,offen[i])<=PARKEN_NAH)gruppe.push(offen.splice(i,1)[0]);else i++;
  }
  const mitte=k=>gruppe.reduce((s,g)=>s+g[k],0)/gruppe.length;
  gruppen.push({...gruppe[0],lat:mitte('lat'),lon:mitte('lon'),anzahl:gruppe.some(g=>g.anzahl===null)?null:gruppe.reduce((s,g)=>s+g.anzahl,0)});
 }
 return gruppen;
}

function dauer(v,p){
 if(['no','none','unlimited'].includes(v))return p.ohneHoechstdauer;
 const m=/^(\d+(?:[.,]\d+)?)\s*(h|hours?|min|minutes?|days?)$/i.exec(v);
 if(!m)return p.hoechstdauer.replace('{d}',v);
 const art=m[2][0].toLowerCase(),[eins,viele]=p.einheit[art];
 return p.hoechstdauer.replace('{d}',m[1].replace('.',',')+' '+(Number(m[1].replace(',','.'))===1?eins:viele));
}
export function parkplatzLabel(i,t){
 const p=t.parkplatz,g=i.tags,teile=[],name=clean(g.name),n=i.anzahl;
 if(i.nur)teile.push((n===null?p.ohneAnzahl:n===1?p.eins:p.viele.replace('{n}',n))+(name?' „'+name+'“':''));
 else teile.push(p.anlage+(name?' „'+name+'“':'')+' '+(n===null?p.mitUnbekannt:n===1?p.mitEins:p.mit.replace('{n}',n)));
 const lage=clean(g.parking);
 if(LAGE.has(lage))teile.push(p.lage[lage]);
 const zugang=clean(g.access);
 if(zugang==='private'||zugang==='no')teile.push(p.privat);
 if(zugang==='customers')teile.push(p.kunden);
 const gebuehr=clean(g['fee:disabled'])||clean(g.fee);
 if(gebuehr==='yes')teile.push(clean(g['fee:disabled'])?p.gebuehr:p.gebuehrAllgemein);
 if(gebuehr==='no')teile.push(p.frei);
 const halt=clean(g['maxstay:disabled'])||clean(g.maxstay);
 if(halt)teile.push(dauer(halt,p));
 const zeiten=clean(g.opening_hours);
 if(zeiten)teile.push(zeiten==='24/7'?t.wcImmer:t.wcZeiten+' '+zeiten);
 const hoehe=clean(g.maxheight);
 if(/^\d+([.,]\d+)?( ?m)?$/.test(hoehe))teile.push(p.hoehe.replace('{v}',hoehe.replace(/ ?m$/,'').replace('.',',')+' m'));
 return [...teile,...new Set([g['wheelchair:description'],g.description].map(clean).filter(Boolean))].join('. ');
}
export function fetchParking(bbox,signal,url,reserve,optionen){
 return fetchOverpass(buildParkingQuery(bbox),signal,url,reserve,optionen).then(({json,incomplete})=>({items:parseParking(json),capped:(json?.elements??[]).length>=PARKEN_LIMIT,incomplete}));
}
