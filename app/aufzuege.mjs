// Zustand der Aufzüge an Bahnhöfen der DB InfraGO (Schnittstelle FaSta im DB API Marketplace, CC BY 4.0).
// Der Zugang bleibt auf diesem Server. Die Liste aller Aufzüge wird für alle Nutzer gemeinsam gehalten und nur
// erneuert, wenn jemand Aufzüge ansieht. Die Bahn erfährt so weder Nutzer noch Kartenausschnitt.
export const FASTA='https://apis.deutschebahn.com/db-api-marketplace/apis/fasta/v2';
export const ABSTAND=5*60_000;       // so oft wird höchstens neu gefragt
export const WIEDERHOLEN=60_000;     // nach einem Fehler
export const GUELTIG=15*60_000;      // so lange gilt der letzte Zustand bei Aussetzern weiter
const NAMEN_JE_MINUTE=20, NAMEN_WARTEN=5000;
const ZUSTAENDE=['ACTIVE','INACTIVE'];
const text=v=>typeof v==='string'?v.replace(/\s+/g,' ').trim().slice(0,200):'';
const zahl=(v,max)=>typeof v==='number'&&Number.isFinite(v)&&Math.abs(v)<=max&&v!==0?v:null;

function lies(json){
 if(!Array.isArray(json))throw Error('format');
 const liste=json.filter(f=>f?.type==='ELEVATOR'&&f.equipmentnumber!=null).map(f=>{
  const lat=zahl(f.geocoordY,90),lon=zahl(f.geocoordX,180);
  return {nr:String(f.equipmentnumber),station:f.stationnumber??null,beschreibung:text(f.description),
   zustand:ZUSTAENDE.includes(f.state)?f.state:'UNKNOWN',grund:text(f.stateExplanation),
   lat:lat===null||lon===null?null:lat,lon:lat===null||lon===null?null:lon};
 });
 if(!liste.length)throw Error('leer');
 return liste;
}

export function createAufzuege({clientId,apiKey,fetchImpl=fetch,jetzt=Date.now,basis=FASTA,log=console.log,warten=NAMEN_WARTEN}){
 let liste=null,stand=0,naechste=0,laufend=null,fehler='';
 const namen=new Map(),namenOffen=new Map(),namenPause=new Map();let fenster=0,anzahl=0;

 async function hole(pfad){
  // Weiterleitungen werden nicht verfolgt, damit der Zugang nie an eine andere Adresse geht.
  const r=await fetchImpl(basis+pfad,{headers:{'DB-Client-Id':clientId,'DB-Api-Key':apiKey,Accept:'application/json'},redirect:'error',signal:AbortSignal.timeout(15000)});
  if(!r.ok){const e=Error('status '+r.status);e.status=r.status;throw e;}
  return r.json();
 }
 function erneuern(){
  if(laufend)return laufend;
  if(jetzt()<naechste)return Promise.resolve();
  laufend=(async()=>{
   try{
    liste=lies(await hole('/facilities?type=ELEVATOR'));
    stand=jetzt();naechste=stand+ABSTAND;
    if(fehler)log('Aufzüge: Bahn-Schnittstelle antwortet wieder.');
    fehler='';
   }catch(e){
    const neu=[401,403].includes(e.status)?'zugang':'dienst';
    naechste=jetzt()+(neu==='zugang'||e.status===429?ABSTAND:WIEDERHOLEN);
    // Nur die Art des Fehlers, nie der Zugang selbst.
    if(neu!==fehler)log('Aufzüge: '+(neu==='zugang'?'Zugangsdaten abgelehnt (Status '+e.status+').':'keine gültige Antwort der Bahn-Schnittstelle'+(e.status?' (Status '+e.status+').':'.')));
    fehler=neu;
   }finally{laufend=null;}
  })();
  return laufend;
 }
 // Bahnhofsnamen stehen nicht in der Liste und werden je Bahnhof einmal geholt.
 function holeName(nr){
  if(namen.has(nr)||(namenPause.get(nr)??0)>jetzt())return null;
  if(namenOffen.has(nr))return namenOffen.get(nr);
  if(jetzt()-fenster>60_000){fenster=jetzt();anzahl=0;}
  if(anzahl>=NAMEN_JE_MINUTE)return null;
  anzahl++;
  const p=hole('/stations/'+encodeURIComponent(nr)).then(s=>{const n=text(s?.name);if(!n)throw Error('name');namen.set(nr,n);})
   .catch(()=>{namenPause.set(nr,jetzt()+10*60_000);}).finally(()=>namenOffen.delete(nr));
  namenOffen.set(nr,p);
  return p;
 }

 return async function aufzuege({sued,west,nord,ost}){
  const box=[sued,west,nord,ost].map(v=>/^-?\d+(\.\d+)?$/.test(String(v??''))?Number(v):NaN);
  const [s,w,n,o]=box;
  if(box.some(v=>!Number.isFinite(v))||s>=n||w>=o||n-s>1||o-w>1.5)return {status:400,body:{fehler:'eingabe'}};
  await erneuern();
  if(!liste)return {status:502,body:{fehler:fehler||'dienst'}};
  const veraltet=jetzt()-stand>GUELTIG;
  const imBild=liste.filter(a=>a.lat!==null&&a.lat>=s&&a.lat<=n&&a.lon>=w&&a.lon<=o);
  // Aufzüge ohne Koordinaten erscheinen in der Liste, sobald ein anderer Aufzug desselben Bahnhofs im Bild ist.
  const bahnhoefe=new Set(imBild.map(a=>a.station).filter(x=>x!==null));
  const treffer=[...imBild,...liste.filter(a=>a.lat===null&&bahnhoefe.has(a.station))];
  const offen=veraltet?[]:[...bahnhoefe].map(holeName).filter(Boolean);
  if(offen.length){let t;await Promise.race([Promise.all(offen),new Promise(r=>{t=setTimeout(r,warten);})]);clearTimeout(t);}
  return {status:200,body:{stand:new Date(stand).toISOString(),veraltet,fehler:veraltet?fehler||'dienst':'',
   aufzuege:treffer.map(({station,...a})=>({...a,bahnhof:namen.get(station)??'',...(veraltet?{zustand:'UNKNOWN',grund:''}:{})}))}};
 };
}
