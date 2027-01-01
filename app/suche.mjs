// Orts- und Adresssuche über Nominatim, nur beim Absenden. Regeln für den öffentlichen Dienst
// (https://operations.osmfoundation.org/policies/nominatim/): höchstens eine Anfrage je Sekunde für alle Nutzer
// zusammen, Kennung der Anwendung, Ergebnisse zwischenspeichern, keine Vorschläge beim Tippen.
export const KENNUNG='ProjektBarrierefreiheit/0.8.2 (+https://github.com/DO4SKE/projekt-barrierefreiheit)';
// Die Bremse gilt nur für den öffentlichen Dienst. Ein eigener oder gebuchter Server wird ohne Warteschlange gefragt.
export const OEFFENTLICH='nominatim.openstreetmap.org';
// Kurze Anschrift aus den Adressteilen von Nominatim: „Straße Hausnummer“ und „PLZ Ort“.
function anschrift(a={}){
 const strasse=a.road||a.pedestrian||a.footway||a.path||a.square||'';
 const ort=a.city||a.town||a.village||a.municipality||'';
 return {strasse:strasse?[strasse,a.house_number].filter(Boolean).join(' '):'',ort,plzOrt:[a.postcode,ort].filter(Boolean).join(' ')};
}
// Kurzer Treffer: Name, Straße mit Hausnummer, PLZ und Ort. Ohne Adressteile bleibt die lange Zeile.
export function kurzName(t){
 if(!t.address)return String(t.display_name);
 const {strasse,ort,plzOrt}=anschrift(t.address);
 const name=String(t.name||''),teile=[name];
 // Ist der Name selbst die Straße, steht die Hausnummer gleich dabei.
 if(name&&strasse.startsWith(name))teile[0]=strasse;else teile.push(strasse);
 teile.push(plzOrt===name?'':plzOrt);
 // Bei Städten und Gebieten ohne Straße und PLZ hilft das Bundesland beim Unterscheiden.
 if(!strasse&&(!plzOrt||plzOrt===ort))teile.push(t.address.state);
 return [...new Set(teile.filter(Boolean))].join(', ')||String(t.display_name);
}
// Gleiche Kurznamen an verschiedenen Orten bekommen den Stadtteil dazu, damit die Auswahl unterscheidbar bleibt.
function unterscheidbar(liste){
 return liste.map(t=>({name:t.zusatz&&liste.some(v=>v!==t&&v.name===t.name)?t.name+' ('+t.zusatz+')':t.name,lat:t.lat,lon:t.lon}));
}
// Die Rückwärtssuche liegt bei Nominatim neben der Suche: …/search → …/reverse.
function reverseUrl(url){
 const u=new URL(url);
 if(!/\/search(\.php)?$/.test(u.pathname))return '';
 u.pathname=u.pathname.replace(/search(\.php)?$/,'reverse$1');
 return u.href;
}
export function createSuche(url,{fetchImpl=fetch,abstand=1100}={}){
 const gebremst=new URL(url).hostname.replace(/\.$/,'')===OEFFENTLICH;
 const cache=new Map();let kette=Promise.resolve(),wartend=0,letzte=0;
 // Suche und Rückwärtssuche teilen sich Zwischenspeicher, Warteschlange und Bremse.
 async function frage(key,ziel,auswerten){
  if(cache.has(key))return {status:200,body:cache.get(key)};
  if(gebremst&&wartend>=5)return {status:429,body:{fehler:'ausgelastet'}};
  wartend++;
  const anfrage=async()=>{
   if(cache.has(key))return {status:200,body:cache.get(key)};
   const rest=letzte+abstand-Date.now();
   if(gebremst&&rest>0)await new Promise(r=>setTimeout(r,rest));
   letzte=Date.now();
   try{
    const r=await fetchImpl(ziel,{headers:{'User-Agent':KENNUNG,'Accept-Language':'de'},signal:AbortSignal.timeout(8000)});
    if(!r.ok)return {status:502,body:{fehler:'dienst'}};
    const body=auswerten(await r.json());
    cache.set(key,body);
    if(cache.size>200)cache.delete(cache.keys().next().value);
    return {status:200,body};
   }catch{return {status:502,body:{fehler:'dienst'}};}
  };
  const lauf=gebremst?kette.then(anfrage):anfrage();
  if(gebremst)kette=lauf;
  try{return await lauf;}finally{wartend--;}
 }
 async function suche(text){
  const q=String(text??'').trim().replace(/\s+/g,' ');
  if(q.length<2||q.length>200)return {status:400,body:{fehler:'eingabe'}};
  const ziel=new URL(url);
  ziel.search=new URLSearchParams({q,format:'jsonv2',limit:'10',addressdetails:'1'});
  return frage('q:'+q.toLowerCase(),ziel,json=>({treffer:unterscheidbar(json.map(t=>({name:kurzName(t),zusatz:t.address?.suburb||t.address?.city_district||'',lat:Number(t.lat),lon:Number(t.lon)})).filter(t=>Number.isFinite(t.lat)&&Number.isFinite(t.lon))
    // Gleichnamige Treffer am selben Fleck (wenige hundert Meter) sind für die Auswahl doppelt.
    .filter((t,i,alle)=>!alle.slice(0,i).some(v=>v.name===t.name&&Math.abs(v.lat-t.lat)<0.005&&Math.abs(v.lon-t.lon)<0.008))
    .slice(0,5))}));
 }
 // Nächstgelegene Adresse zu einem Punkt, nur auf Knopfdruck für ein einzelnes WC (keine Massenabfragen).
 const reverse=reverseUrl(url);
 if(reverse)suche.adresse=async function(lat,lon){
  const gueltig=(v,max)=>/^-?\d+(\.\d+)?$/.test(String(v??''))&&Math.abs(Number(v))<=max;
  if(!gueltig(lat,90)||!gueltig(lon,180))return {status:400,body:{fehler:'eingabe'}};
  const punkt={lat:Number(lat).toFixed(6),lon:Number(lon).toFixed(6)};
  const ziel=new URL(reverse);
  ziel.search=new URLSearchParams({...punkt,format:'jsonv2',zoom:'18',addressdetails:'1',layer:'address'});
  return frage('r:'+punkt.lat+','+punkt.lon,ziel,json=>{
   const {strasse,plzOrt}=anschrift(json.address);
   return {adresse:[strasse,plzOrt].filter(Boolean).join(', ')};
  });
 };
 return suche;
}
