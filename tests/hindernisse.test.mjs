import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {OBSTACLE_MIN_ZOOM,OBSTACLE_LIMIT,buildObstacleQuery,parseObstacles,obstacleLabel,fetchObstacles} from '../app/public/obstacles.mjs';

const t=JSON.parse(await readFile(new URL('../app/public/de.json',import.meta.url),'utf8'));
const html=await readFile(new URL('../app/public/index.html',import.meta.url),'utf8');
const appSource=await readFile(new URL('../app/public/app.mjs',import.meta.url),'utf8');
const box={south:51.45,west:7.012,north:51.4525,east:7.0165};
const knoten=(id,tags,extra={})=>({type:'node',id,lat:51.451,lon:7.014,tags,...extra});
const label=(tags,art)=>{const item=parseObstacles({elements:[knoten(1,tags)]})[0];assert.ok(item,'nicht erkannt: '+JSON.stringify(tags));if(art)assert.equal(item.art,art);return obstacleLabel(item,t);};

test('Hindernisse: Abfrage deckt die fünf Arten ab und liefert Koordinaten',()=>{
 const q=buildObstacleQuery(box);
 for(const teil of ['"highway"="steps"','"highway"="crossing"','node["kerb"]','"highway"="elevator"','"ramp"="yes"','"barrier"~'])assert.ok(q.includes(teil),teil);
 assert.ok(q.includes('(51.450000,7.012000,51.452500,7.016500)'));
 assert.ok(q.endsWith(`out body center ${OBSTACLE_LIMIT};`));
 assert.ok(!/out[^;]*\btags\b/.test(q),'"out tags" liefert bei Knoten keine Koordinaten');
 assert.equal(OBSTACLE_MIN_ZOOM,16);assert.equal(OBSTACLE_LIMIT,300);
});

test('Hindernisse: Auswertung erkennt Arten, Flächen mit Mittelpunkt, ignoriert Doppelte und Unbrauchbares',()=>{
 const items=parseObstacles({elements:[
  knoten(1,{highway:'crossing',crossing:'traffic_signals'}),
  {type:'way',id:2,center:{lat:51.4512,lon:7.0141},tags:{highway:'steps',step_count:'12'}},
  knoten(3,{highway:'elevator'}),
  knoten(4,{barrier:'bollard'}),
  knoten(5,{kerb:'lowered'}),
  knoten(6,{highway:'footway',ramp:'yes'}),
  knoten(1,{highway:'crossing'}),
  {type:'node',id:7,tags:{highway:'steps'}},
  knoten(8,{highway:'footway'}),
  knoten(9,{barrier:'fence'}),
 ]});
 assert.deepEqual(items.map(i=>i.art),['crossing','steps','elevator','barrier','kerb','ramp']);
 assert.equal(items[1].lat,51.4512);
});

test('Hindernisse: Beschreibung in Worten (Ampel mit Leitstreifen, Tonsignal und Vibration)',()=>{
 assert.equal(label({highway:'crossing',crossing:'traffic_signals',kerb:'flush',tactile_paving:'yes','traffic_signals:sound':'locate','traffic_signals:vibration':'yes',wheelchair:'yes',bicycle:'yes'},'crossing'),
  'Ampel-Übergang, Bordstein bündig, Leitstreifen vorhanden, Tonsignal, Vibration');
 assert.equal(label({highway:'crossing',crossing:'uncontrolled',kerb:'raised','kerb:height':'6 cm',tactile_paving:'no'}),'Übergang ohne Ampel, Bordstein erhöht, Kantenhöhe 6 cm, kein Leitstreifen');
 assert.equal(label({highway:'crossing',crossing:'island'}),'Übergang','unbekannte Übergangsart: nur „Übergang“');
 assert.equal(label({highway:'crossing',crossing:'traffic_signals','traffic_signals:sound':'no','traffic_signals:vibration':'no'}),'Ampel-Übergang, kein Tonsignal, keine Vibration');
});

test('Hindernisse: Beschreibung von Treppe, Bordstein, Aufzug, Rampe und Sperre',()=>{
 assert.equal(label({highway:'steps',step_count:'12',handrail:'yes'},'steps'),'Treppe, 12 Stufen, Handlauf vorhanden');
 assert.equal(label({highway:'steps',step_count:'1','handrail:left':'no'}),'Treppe, 1 Stufe, kein Handlauf');
 assert.equal(label({highway:'steps','ramp:wheelchair':'yes',wheelchair:'limited'}),'Treppe, mit Rampe, eingeschränkt rollstuhlgeeignet');
 assert.equal(label({kerb:'lowered',tactile_paving:'yes'},'kerb'),'Bordstein abgesenkt, Leitstreifen vorhanden');
 assert.equal(label({kerb:'both'},'kerb'),'Bordstein');
 assert.equal(label({highway:'elevator',name:'Süd',wheelchair:'yes'},'elevator'),'Aufzug „Süd“, rollstuhlgeeignet');
 assert.equal(label({highway:'footway',ramp:'yes',incline:'6%',width:'1.5'},'ramp'),'Rampe, Steigung 6%, Breite 1.5');
 assert.equal(label({barrier:'cycle_barrier',maxwidth:'0.9'},'barrier'),'Drängelgitter, Breite 0.9');
 assert.equal(label({barrier:'gate',wheelchair:'no'}),'Tor, nicht rollstuhlgeeignet');
});

test('Hindernisse: Texte für alle Arten und Werte vorhanden',()=>{
 for(const k of ['steps','crossing','kerb','elevator','ramp','barrier'])assert.ok(t.hindernis[k],k);
 for(const k of Object.keys(t.hindernisTeil))assert.ok(t.hindernisTeil[k],k);
 for(const k of ['obstaclesToggle','obstaclesTitle','obstaclesZoom','obstaclesError','obstaclesIncomplete','obstacleLegend'])assert.ok(t[k],k);
});

const HAUPT='https://haupt.example.test/api/interpreter',ERSATZ='https://ersatz.example.test/api/interpreter';
async function mitFetch(map,fn){
 const alt=globalThis.fetch,urls=[];
 globalThis.fetch=async u=>{const k=u.startsWith(HAUPT)?'haupt':'ersatz';urls.push(k);const v=map[k];if(v instanceof Error)throw v;return {ok:true,status:200,json:async()=>v};};
 try{return {r:await fn(),urls};}finally{globalThis.fetch=alt;}
}
const elemente=n=>({elements:Array.from({length:n},(_,i)=>knoten(i+1,{highway:'steps'}))});

test('Hindernisse: gleicher Abrufweg wie bei den Orten (Reserve, Begrenzung, Teilergebnis)',async()=>{
 let x=await mitFetch({haupt:new TypeError('x'),ersatz:elemente(3)},()=>fetchObstacles(box,undefined,HAUPT,ERSATZ));
 assert.deepEqual(x.urls,['haupt','ersatz']);assert.equal(x.r.items.length,3);assert.equal(x.r.capped,false);assert.equal(x.r.incomplete,false);
 x=await mitFetch({haupt:elemente(OBSTACLE_LIMIT)},()=>fetchObstacles(box,undefined,HAUPT));
 assert.equal(x.r.capped,true);
 x=await mitFetch({haupt:{...elemente(2),remark:'runtime error: Query timed out in "query" at line 1 after 25 seconds.'}},()=>fetchObstacles(box,undefined,HAUPT));
 assert.equal(x.r.incomplete,true);
});

test('Oberfläche: Hindernis-Ebene ist standardmäßig aus und in Bedienung, Liste und Legende vorhanden',()=>{
 assert.match(html,/<input type="checkbox" id="obstacles-toggle">/);
 assert.ok(!/id="obstacles-toggle"[^>]*checked/.test(html));
 assert.match(html,/<section class="block" id="obstacles-block"[^>]*\bhidden\b/);
 assert.match(html,/<li id="legend-obstacle" hidden>/);
 for(const id of ['obstacle-status','obstacle-list','obstacle-retry'])assert.ok(html.includes('id="'+id+'"'),id);
 assert.ok(appSource.includes("localStorage.getItem('obstacles')==='on'"),'nur eine ausdrückliche frühere Wahl schaltet die Ebene ein');
 assert.ok(/obstaclesOn=false/.test(appSource));
});

test('Abfrage enthält nur die gewählten Arten',async()=>{
 const {buildObstacleQuery}=await import('../app/public/obstacles.mjs');
 const q=buildObstacleQuery({south:1,west:2,north:3,east:4},['elevator']);
 assert.match(q,/elevator/);assert.doesNotMatch(q,/steps|crossing|kerb|ramp|barrier/);
});

test('Bewertung: Bordstein, Treppe, Sehprofil; Fehlendes ist nie „ok“',async()=>{
 const {bewerte}=await import('../app/public/obstacles.mjs');
 const s=(art,tags,p='wheelchair',g)=>bewerte({art,tags},p,g).stufe;
 assert.equal(s('kerb',{kerb:'flush'}),'ok');
 assert.equal(s('kerb',{kerb:'lowered'}),'warn');
 assert.equal(s('kerb',{kerb:'raised'}),'no');
 assert.equal(s('kerb',{kerb:'lowered','kerb:height':'0.01'}),'ok');
 assert.equal(s('kerb',{'kerb:height':'4 cm'}),'no');
 assert.equal(s('kerb',{'kerb:height':'4 cm'},'power',{gruen:2,rot:6}),'warn');
 assert.equal(s('kerb',{'kerb:height':'3'}),'unknown');
 assert.equal(s('crossing',{}),'unknown');
 assert.equal(s('steps',{}),'no');
 assert.equal(s('steps',{'ramp:wheelchair':'yes'}),'warn');
 assert.equal(s('ramp',{width:'2'}),'unknown');
 assert.equal(s('ramp',{incline:'8%'}),'warn');
 assert.equal(s('elevator',{}),'unknown');
 assert.equal(s('crossing',{crossing:'traffic_signals',tactile_paving:'yes','traffic_signals:sound':'yes',kerb:'flush'},'vision'),'ok');
 assert.equal(s('crossing',{kerb:'flush'},'vision'),'warn');
 assert.equal(bewerte({art:'kerb',tags:{}},''),null);
});

test('Sehprofil: Beschreibung ohne Rollstuhl- und Rampenangaben',async()=>{
 const {obstacleLabel}=await import('../app/public/obstacles.mjs');
 const {readFile}=await import('node:fs/promises');
 const t=JSON.parse(await readFile(new URL('../app/public/de.json',import.meta.url),'utf8'));
 const item={art:'steps',tags:{wheelchair:'no',ramp:'yes',handrail:'yes'}};
 assert.match(obstacleLabel(item,t),/rollstuhl/i);
 assert.doesNotMatch(obstacleLabel(item,t,'vision'),/rollstuhl|rampe/i);
});

test('Begrenzte Ortsliste wird ohne Zahl gemeldet',async()=>{
 const {readFile}=await import('node:fs/promises');
 const lies=p=>readFile(new URL('../app/public/'+p,import.meta.url),'utf8');
 assert.match(await lies('app.mjs'),/capped\?t\.zonesMore/);
 assert.doesNotMatch(JSON.parse(await lies('de.json')).zonesMore,/[0-9]/);
});

test('Rollstuhl-WC: Abfrage, Stufe und Beschreibung mit Schlüsselhinweis',async()=>{
 const {buildToiletQuery,parseToilets,toiletLabel}=await import('../app/public/zones.mjs');
 const {readFile}=await import('node:fs/promises');
 const t=JSON.parse(await readFile(new URL('../app/public/de.json',import.meta.url),'utf8'));
 const box={south:1,west:2,north:3,east:4};
 assert.doesNotMatch(buildToiletQuery(box),/toilets:wheelchair/,'Lokale sind anfangs aus');
 assert.match(buildToiletQuery(box,true),/toilets:wheelchair/);
 const [wc,lokal]=parseToilets({elements:[{type:'way',id:1,center:{lat:1,lon:2},tags:{amenity:'toilets',wheelchair:'yes',description:'Schlüssel am Schalter',opening_hours:'24/7'}},{type:'node',id:2,lat:1,lon:2,tags:{amenity:'restaurant',name:'Beispiel',wheelchair:'no','toilets:wheelchair':'yes'}}]});
 assert.equal(wc.stufe,'ok');assert.match(toiletLabel(wc,t),/geeignet.*Rund um die Uhr geöffnet.*Schlüssel am Schalter/);
 assert.equal(lokal.stufe,'ok');assert.match(toiletLabel(lokal,t),/WC in: Beispiel.*nur für Gäste/);
});
