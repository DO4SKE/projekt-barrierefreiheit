// Orte mit Angabe zur Rollstuhlnutzung aus OpenStreetMap (Tag wheelchair).
// Orte ohne diesen Tag werden nicht angezeigt; sie gelten nicht als barrierefrei.
export const ZONE_MIN_ZOOM=14;
export const ZONE_LIMIT=150;

const STATE_KEYS={yes:'stateYes',designated:'stateYes',limited:'stateLimited',no:'stateNo'};
export function stateKey(value){return STATE_KEYS[value]??'stateUnknown';}

export function buildQuery({south,west,north,east}){
 const box=[south,west,north,east].map(n=>n.toFixed(6)).join(',');
 return `[out:json][timeout:20];nwr["wheelchair"](${box});out center ${ZONE_LIMIT};`;
}

export function parseElements(json){
 return (json?.elements??[]).map(e=>{
  const lat=e.lat??e.center?.lat, lon=e.lon??e.center?.lon;
  if(typeof lat!=='number'||typeof lon!=='number')return null;
  const value=e.tags?.wheelchair;
  return {type:e.type,id:e.id,lat,lon,name:e.tags?.name??'',stateKey:stateKey(value)};
 }).filter(Boolean);
}

export function osmUrl(item){return `https://www.openstreetmap.org/${item.type}/${item.id}`;}

export async function fetchZones(bbox,signal,overpassUrl){
 const response=await fetch(overpassUrl+'?data='+encodeURIComponent(buildQuery(bbox)),{signal});
 if(!response.ok)throw Error('overpass '+response.status);
 const json=await response.json();
 if(json?.error)throw Error('overpass refused');
 const items=parseElements(json);
 return {items,capped:items.length>=ZONE_LIMIT};
}
