// Orts- und Adresssuche über Nominatim, nur beim Absenden. Regeln für den öffentlichen Dienst
// (https://operations.osmfoundation.org/policies/nominatim/): höchstens eine Anfrage je Sekunde für alle Nutzer
// zusammen, Kennung der Anwendung, Ergebnisse zwischenspeichern, keine Vorschläge beim Tippen.
export const KENNUNG='ProjektBarrierefreiheit/0.7.0 (+https://github.com/DO4SKE/projekt-barrierefreiheit)';
// Die Bremse gilt nur für den öffentlichen Dienst. Ein eigener oder gebuchter Server wird ohne Warteschlange gefragt.
export const OEFFENTLICH='nominatim.openstreetmap.org';
export function createSuche(url,{fetchImpl=fetch,abstand=1100}={}){
 const gebremst=new URL(url).hostname.replace(/\.$/,'')===OEFFENTLICH;
 const cache=new Map();let kette=Promise.resolve(),wartend=0,letzte=0;
 return async function suche(text){
  const q=String(text??'').trim().replace(/\s+/g,' ');
  if(q.length<2||q.length>200)return {status:400,body:{fehler:'eingabe'}};
  const key=q.toLowerCase();
  if(cache.has(key))return {status:200,body:{treffer:cache.get(key)}};
  if(gebremst&&wartend>=5)return {status:429,body:{fehler:'ausgelastet'}};
  wartend++;
  const anfrage=async()=>{
   if(cache.has(key))return {status:200,body:{treffer:cache.get(key)}};
   const rest=letzte+abstand-Date.now();
   if(gebremst&&rest>0)await new Promise(r=>setTimeout(r,rest));
   letzte=Date.now();
   try{
    const ziel=new URL(url);
    ziel.search=new URLSearchParams({q,format:'jsonv2',limit:'10'});
    const r=await fetchImpl(ziel,{headers:{'User-Agent':KENNUNG,'Accept-Language':'de'},signal:AbortSignal.timeout(8000)});
    if(!r.ok)return {status:502,body:{fehler:'dienst'}};
    const treffer=(await r.json()).map(t=>({name:String(t.display_name),lat:Number(t.lat),lon:Number(t.lon)})).filter(t=>Number.isFinite(t.lat)&&Number.isFinite(t.lon))
     // Gleichnamige Treffer am selben Fleck (wenige hundert Meter) sind für die Auswahl doppelt.
     .filter((t,i,alle)=>!alle.slice(0,i).some(v=>v.name===t.name&&Math.abs(v.lat-t.lat)<0.005&&Math.abs(v.lon-t.lon)<0.008))
     .slice(0,5);
    cache.set(key,treffer);
    if(cache.size>200)cache.delete(cache.keys().next().value);
    return {status:200,body:{treffer}};
   }catch{return {status:502,body:{fehler:'dienst'}};}
  };
  const lauf=gebremst?kette.then(anfrage):anfrage();
  if(gebremst)kette=lauf;
  try{return await lauf;}finally{wartend--;}
 };
}
