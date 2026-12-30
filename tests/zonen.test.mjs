import {test} from 'node:test';
import assert from 'node:assert/strict';
import {buildQuery,parseElements,stateKey,osmUrl,fetchZones,ZONE_LIMIT,ZONE_MIN_ZOOM} from '../app/public/zones.mjs';
import {MapView,pointPosition,viewBBox,project} from '../app/public/map.mjs';

test('Zustände: yes/designated vorhanden, limited eingeschränkt, no nicht vorhanden, alles andere unbekannt',()=>{
 assert.equal(stateKey('yes'),'stateYes');
 assert.equal(stateKey('designated'),'stateYes');
 assert.equal(stateKey('limited'),'stateLimited');
 assert.equal(stateKey('no'),'stateNo');
 assert.equal(stateKey('unknown'),'stateUnknown');
 assert.equal(stateKey(undefined),'stateUnknown');
 assert.equal(stateKey(''),'stateUnknown');
});

test('Abfrage nutzt nur Begrenzungsrahmen, Tag wheelchair und Ergebnisgrenze',()=>{
 const q=buildQuery({south:50.1,west:6.9,north:50.2,east:7.1});
 assert.equal(q,`[out:json][timeout:20];nwr["wheelchair"]["route"!~"^(train|light_rail|subway|tram|bus|trolleybus|coach|monorail|ferry)$"](50.100000,6.900000,50.200000,7.100000);out body center ${ZONE_LIMIT};`);
 assert.ok(!/out[^;]*\btags\b/.test(q),'"out tags" liefert bei Knoten keine Koordinaten');
 assert.ok(!/name|user|uid/i.test(q));
});

test('Antwort wird in Orte übersetzt; Knoten, Wege und Relationen mit Mittelpunkt',()=>{
 const items=parseElements({elements:[
  {type:'node',id:1,lat:50.1,lon:7.0,tags:{wheelchair:'yes',name:'Rathaus'}},
  {type:'way',id:2,center:{lat:50.2,lon:7.1},tags:{wheelchair:'limited'}},
  {type:'relation',id:3,center:{lat:50.3,lon:7.2},tags:{wheelchair:'no',name:'Museum'}},
  {type:'node',id:4,tags:{wheelchair:'yes'}}
 ]});
 assert.equal(items.length,3,'Element ohne Position wird verworfen');
 assert.deepEqual(items.map(i=>i.stateKey),['stateYes','stateLimited','stateNo']);
 assert.equal(items[1].name,'');
 assert.equal(osmUrl(items[2]),'https://www.openstreetmap.org/relation/3');
});

test('Leere oder fehlerhafte Antworten führen nicht zum Absturz',()=>{
 assert.deepEqual(parseElements({}),[]);
 assert.deepEqual(parseElements(null),[]);
 assert.deepEqual(parseElements({elements:[{type:'node',id:1,lat:'x',lon:2}]}),[]);
});

test('Abruf: Fehlerstatus wird als Fehler gemeldet, Ergebnis enthält Kappungshinweis',async()=>{
 const original=globalThis.fetch;
 try{
  globalThis.fetch=async()=>({ok:false,status:429});
  await assert.rejects(fetchZones({south:0,west:0,north:1,east:1},new AbortController().signal,'https://example.test/api'));
  const many={elements:Array.from({length:ZONE_LIMIT},(_,i)=>({type:'node',id:i,lat:50,lon:7,tags:{wheelchair:'yes'}}))};
  globalThis.fetch=async(url)=>{assert.ok(url.startsWith('https://example.test/api?data='));return {ok:true,json:async()=>many};};
  const result=await fetchZones({south:0,west:0,north:1,east:1},new AbortController().signal,'https://example.test/api');
  assert.equal(result.items.length,ZONE_LIMIT);assert.equal(result.capped,true);
 }finally{globalThis.fetch=original;}
});

test('Zoomgrenze für Orte liegt bei 14',()=>{assert.equal(ZONE_MIN_ZOOM,14);});

test('Punktposition: Mitte bleibt Mitte, Weltumbruch wird korrekt berechnet',()=>{
 const center={lat:50,lon:7};
 const mid=pointPosition(50,7,center,12,800,600);
 assert.ok(Math.abs(mid.left-400)<1e-6&&Math.abs(mid.top-300)<1e-6);
 const east=pointPosition(50,7.01,center,12,800,600);assert.ok(east.left>400);
 // Gleicher Ort auf der anderen Seite der Datumsgrenze liegt im Bild nahe der Mitte.
 const wrap=pointPosition(50,-179.999,{lat:50,lon:179.999},12,800,600);
 assert.ok(Math.abs(wrap.left-400)<50,'Weltumbruch: '+wrap.left);
});

test('Sichtrahmen enthält den Mittelpunkt und ist nach Norden begrenzt',()=>{
 const box=viewBBox({lat:50,lon:7},14,800,600);
 assert.ok(box.south<50&&box.north>50&&box.west<7&&box.east>7);
 const p=project(50,7,14);assert.ok(Number.isFinite(p.x));
});

test('Mausrad: zoomt bei geladener Karte, Strg+Rad bleibt beim Browser, ohne Karte scrollt die Seite',()=>{
 const handlers={};globalThis.ResizeObserver=class{observe(){}};
 const map=new MapView({addEventListener:(n,fn)=>handlers[n]=fn,classList:{add(){},remove(){}},querySelectorAll:()=>[],append(){},replaceChildren(){},clientWidth:400,clientHeight:300},{tileUrl:'',onChange(){},onError(){}});
 const event=(extra)=>({deltaY:-100,preventDefault(){this.prevented=true;},...extra});
 const start=map.z;
 const off=event();handlers.wheel(off);assert.equal(map.z,start,'ohne geladene Karte kein Zoom');assert.ok(!off.prevented,'Seite scrollt normal');
 map.enabled=true;
 globalThis.document={createElement:()=>({dataset:{},style:{},addEventListener(){},setAttribute(){}})};
 const ctrl=event({ctrlKey:true});handlers.wheel(ctrl);assert.equal(map.z,start,'Strg+Rad nicht abfangen');assert.ok(!ctrl.prevented);
 const up=event();handlers.wheel(up);assert.equal(map.z,start+1,'Rad nach oben vergrößert');assert.ok(up.prevented);
 handlers.wheel(event({deltaY:100}));assert.equal(map.z,start,'Rad nach unten verkleinert');
 delete globalThis.ResizeObserver;delete globalThis.document;
});
