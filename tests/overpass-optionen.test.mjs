import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdtemp} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {parseElements,zoneName,fetchZones} from '../app/public/zones.mjs';

const t=JSON.parse(await readFile(new URL('../app/public/de.json',import.meta.url),'utf8'));
const box={south:51.4,west:6.8,north:51.5,east:6.9};
const el=tags=>({type:'node',id:1,lat:1,lon:2,tags:{wheelchair:'yes',...tags}});
const label=(tags,type='node')=>zoneName(parseElements({elements:[{...el(tags),type,center:{lat:1,lon:2}}]})[0],t);

test('Beschriftung: Name, Marke, Betreiber, Art, sonst „Ohne Namensangabe“',()=>{
 assert.equal(label({name:'Café Sonne',brand:'X'}),'Café Sonne');
 assert.equal(label({brand:'DHL Packstation',ref:'157',amenity:'parcel_locker'}),'DHL Packstation 157');
 assert.equal(label({brand:'Reisebank',ref:'00001232',amenity:'atm'}),'Reisebank','interne Kennungen werden nicht angezeigt');
 assert.equal(label({operator:'Stadtwerke',amenity:'x'}),'Stadtwerke');
 assert.equal(label({amenity:'parcel_locker'}),'Packstation');
 assert.equal(label({amenity:'pharmacy',highway:'footway'}),'Apotheke','amenity hat Vorrang vor highway');
 assert.equal(label({}),t.zoneNoName);
});

test('Beschriftung: Wege, Haltestellen, Eingänge, Wegweiser',()=>{
 assert.equal(label({highway:'footway',indoor:'yes',tactile_paving:'yes'}),'Fußweg');
 assert.equal(label({highway:'elevator'}),'Aufzug');
 assert.equal(label({railway:'platform'}),'Bahnsteig');
 assert.equal(label({entrance:'staircase'}),'Eingang');
 assert.equal(label({type:'destination_sign',destination:'Gleis 2+4'},'relation'),'Wegweiser nach Gleis 2+4');
 assert.equal(label({type:'multipolygon',destination:'X'},'relation'),t.zoneNoName,'destination zählt nur bei Wegweisern');
 assert.equal(label({highway:'living_street'}),'living street','unbekannte Werte: ohne Präfix, Leerzeichen statt Unterstrich');
 assert.equal(label({amenity:'constructor'}),'constructor','keine Treffer in geerbten Objekteigenschaften');
});

const HAUPT='https://haupt.example.test/api/interpreter',ERSATZ='https://ersatz.example.test/api/interpreter';
const antwort=(json,status=200)=>({ok:status<400,status,json:async()=>json});
const gut=n=>({elements:Array.from({length:n},(_,i)=>el({amenity:'pharmacy',ref:String(i)})).map((e,i)=>({...e,id:i+1}))});
const teil=n=>({...gut(n),remark:'runtime error: Query timed out in "query" at line 1 after 20 seconds.'});
async function mit(map,fn){
 const alt=globalThis.fetch,urls=[];
 globalThis.fetch=async(u,o)=>{
  const k=u.startsWith(HAUPT)?'haupt':'ersatz';urls.push(k);const v=map[k];
  if(typeof v==='function')return v(o);
  if(v instanceof Error)throw v;
  return antwort(v);
 };
 try{return {r:await fn(),urls};}finally{globalThis.fetch=alt;}
}
const hang=ms=>o=>new Promise((res,rej)=>{const id=setTimeout(()=>res(antwort(gut(1))),ms);o.signal.addEventListener('abort',()=>{clearTimeout(id);rej(new DOMException('abort','AbortError'));});});

test('Overpass: Reserve bei Fehler, Fehlerstatus, Fehlervermerk und Zeitüberschreitung',async()=>{
 let x=await mit({haupt:new TypeError('x'),ersatz:gut(2)},()=>fetchZones(box,undefined,HAUPT,ERSATZ));
 assert.deepEqual(x.urls,['haupt','ersatz']);assert.equal(x.r.items.length,2);assert.equal(x.r.incomplete,false);
 for(const status of [429,503]){x=await mit({haupt:()=>antwort({},status),ersatz:gut(1)},()=>fetchZones(box,undefined,HAUPT,ERSATZ));assert.deepEqual(x.urls,['haupt','ersatz']);}
 x=await mit({haupt:teil(2),ersatz:gut(5)},()=>fetchZones(box,undefined,HAUPT,ERSATZ));
 assert.equal(x.r.items.length,5);assert.equal(x.r.incomplete,false);
 x=await mit({haupt:hang(300),ersatz:gut(3)},()=>fetchZones(box,undefined,HAUPT,ERSATZ,{primaryTimeout:30}));
 assert.deepEqual(x.urls,['haupt','ersatz']);assert.equal(x.r.items.length,3);
});

test('Overpass: langsamer Hauptserver darf gewinnen, Teilergebnisse werden gekennzeichnet',async()=>{
 let x=await mit({haupt:hang(120),ersatz:new TypeError('x')},()=>fetchZones(box,undefined,HAUPT,ERSATZ,{primaryTimeout:30}));
 assert.equal(x.r.items.length,1,'Hauptserver wird nicht nach der Frist abgebrochen');
 x=await mit({haupt:teil(3),ersatz:teil(1)},()=>fetchZones(box,undefined,HAUPT,ERSATZ));
 assert.equal(x.r.items.length,3);assert.equal(x.r.incomplete,true);
 x=await mit({haupt:teil(2),ersatz:new TypeError('x')},()=>fetchZones(box,undefined,HAUPT,ERSATZ));
 assert.equal(x.r.incomplete,true);
});

test('Overpass: ohne Reserve kein zweiter Versuch; Abbruch durch den Nutzer schaltet nicht um',async()=>{
 await assert.rejects(()=>mit({haupt:new TypeError('x')},()=>fetchZones(box,undefined,HAUPT)));
 const x=await mit({haupt:new TypeError('x')},()=>fetchZones(box,undefined,HAUPT)).catch(e=>e);
 assert.ok(x instanceof Error);
 const ctl=new AbortController();
 const res=await mit({haupt:hang(500),ersatz:hang(500)},()=>{const p=fetchZones(box,ctl.signal,HAUPT,ERSATZ,{primaryTimeout:200});setTimeout(()=>ctl.abort(),20);return p.catch(e=>e);});
 assert.equal(res.r.name,'AbortError');assert.deepEqual(res.urls,['haupt']);
});

async function serverMit(env,optionen){
 const dir=await mkdtemp(join(tmpdir(),'opt-')),datei=join(dir,'options.json');
 await writeFile(datei,optionen);
 for(const k of ['MELDE_URL','OVERPASS_URL'])delete process.env[k];
 Object.assign(process.env,{OPTIONS_FILE:datei},env);
 const m=await import('../app/server.mjs?'+Math.random());
 const srv=m.createServer();await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const res=await fetch('http://127.0.0.1:'+srv.address().port+'/settings.json');
 const out={settings:await res.json(),csp:res.headers.get('content-security-policy')};srv.close();
 for(const k of ['MELDE_URL','OVERPASS_URL','OPTIONS_FILE'])delete process.env[k];
 return out;
}
const API='https://overpass-api.de/api/interpreter';

test('App-Optionen: eigener Overpass-Server zuerst, overpass-api.de als Reserve',async()=>{
 let r=await serverMit({},'{}');
 assert.equal(r.settings.overpassUrl,API);assert.equal(r.settings.overpassFallbackUrl,'');
 assert.ok(!r.csp.includes('private.coffee'));
 r=await serverMit({},'{"overpass_url":"http://192.0.2.10:8080/"}');
 assert.equal(r.settings.overpassUrl,'http://192.0.2.10:8080/api/interpreter');
 assert.equal(r.settings.overpassFallbackUrl,API);assert.ok(r.csp.includes('http://192.0.2.10:8080'));
 r=await serverMit({},'{"overpass_url":"https://op.example.test/api/interpreter","melde_url":"https://m.example.test"}');
 assert.equal(r.settings.overpassUrl,'https://op.example.test/api/interpreter');assert.equal(r.settings.meldeUrl,'https://m.example.test');
});

test('App-Optionen: ungültige Einträge werden verworfen, Umgebungsvariable ist maßgeblich',async()=>{
 for(const bad of ['x y','ftp://192.0.2.10','192.0.2.10:8080','javascript:alert(1)']){
  const r=await serverMit({},JSON.stringify({overpass_url:bad}));
  assert.equal(r.settings.overpassUrl,API,bad);assert.equal(r.settings.overpassFallbackUrl,'',bad);
 }
 let r=await serverMit({OVERPASS_URL:''},'{"overpass_url":"http://192.0.2.10:8080"}');
 assert.equal(r.settings.overpassUrl,API,'leere Umgebungsvariable gilt');
 r=await serverMit({OVERPASS_URL:'http://192.0.2.77:8080'},'{"overpass_url":"http://192.0.2.10:8080"}');
 assert.equal(r.settings.overpassUrl,'http://192.0.2.77:8080/api/interpreter');
});

test('Dockerfile: Optionen werden als Wert gelesen und nie als Befehl ausgeführt',async()=>{
 const docker=await readFile(new URL('../app/Dockerfile',import.meta.url),'utf8');
 const cmd=JSON.parse(docker.split('CMD ')[1].trim())[3];
 assert.ok(cmd.includes('MELDE_URL=$(node -e')&&cmd.includes('OVERPASS_URL=$(node -e'));
 assert.ok(!/eval|\|\s*sh\b/.test(cmd));
 assert.ok(docker.includes('1.37.0-r35')&&!docker.includes('backport'),'Wächter für BusyBox ab r35, kein Backport mehr');
});
