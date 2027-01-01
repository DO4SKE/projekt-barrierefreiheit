import {test} from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {readFile} from 'node:fs/promises';
import {createAufzuege,ABSTAND,GUELTIG,WIEDERHOLEN} from '../app/aufzuege.mjs';
import {createServer,readFasta} from '../app/server.mjs';
import {aufzuegeEinmal,aufzuegeZusammen,aufzugLabel,aufzugStufe,buildElevatorQuery,parseElevators,sprechAufzug} from '../app/public/aufzuege.mjs';
import {buildParkingQuery,parkplatzLabel,parseParking} from '../app/public/parken.mjs';
import {bewerte} from '../app/public/obstacles.mjs';

const t=JSON.parse(await readFile(new URL('../app/public/de.json',import.meta.url),'utf8'));
const box={sued:'51.42',west:'6.77',nord:'51.44',ost:'6.79'};
const anlage=(nr,mehr={})=>({equipmentnumber:nr,type:'ELEVATOR',stationnumber:1374,description:'zu Gleis 3/4 Abschnitt B/C',state:'INACTIVE',stateExplanation:'under construction',geocoordX:6.776,geocoordY:51.43,...mehr});
function dienst({liste=[anlage(10356106)],name='Duisburg Hbf'}={}){
 const s={zeit:1_000_000,rufe:[],log:[],status:200,liste};
 s.fetch=async(url,o)=>{
  s.rufe.push({url:String(url),o});
  if(s.status instanceof Error)throw s.status;
  if(s.status!==200)return {ok:false,status:s.status,json:async()=>({})};
  return {ok:true,status:200,json:async()=>String(url).includes('/stations/')?{stationnumber:1374,name}:s.liste};
 };
 s.frage=createAufzuege({clientId:'kennung',apiKey:'geheim',fetchImpl:s.fetch,jetzt:()=>s.zeit,log:x=>s.log.push(x)});
 s.listen=()=>s.rufe.filter(r=>r.url.includes('/facilities')).length;
 return s;
}

test('Bahn: Zustand, Grund und Bahnhof; Zugang nur im Kopf und ohne Weiterleitung',async()=>{
 const s=dienst(),r=await s.frage(box);
 assert.equal(r.status,200);assert.equal(r.body.veraltet,false);
 assert.deepEqual(r.body.aufzuege,[{nr:'10356106',beschreibung:'zu Gleis 3/4 Abschnitt B/C',zustand:'INACTIVE',grund:'under construction',lat:51.43,lon:6.776,bahnhof:'Duisburg Hbf'}]);
 for(const {url,o} of s.rufe){assert.ok(!url.includes('geheim'));assert.ok(!/51\.4|6\.7/.test(url),'kein Kartenausschnitt an die Bahn');assert.equal(o.headers['DB-Api-Key'],'geheim');assert.equal(o.redirect,'error');}
});

test('Bahn: gemeinsame Antwort, höchstens alle fünf Minuten eine Abfrage',async()=>{
 const s=dienst();
 await Promise.all(Array.from({length:60},()=>s.frage(box)));assert.equal(s.listen(),1);
 s.zeit+=ABSTAND-1;await s.frage(box);assert.equal(s.listen(),1);
 s.zeit+=1;await s.frage(box);assert.equal(s.listen(),2);
 assert.equal(s.rufe.filter(r=>r.url.includes('/stations/')).length,1,'Bahnhofsname nur einmal');
});

test('Bahn: Aussetzer bis 15 Minuten überbrückt, danach unbekannt, später wieder aktuell',async()=>{
 const s=dienst();const stand=(await s.frage(box)).body.stand;
 s.status=503;s.zeit+=ABSTAND;
 let r=await s.frage(box);assert.equal(r.body.aufzuege[0].zustand,'INACTIVE');assert.equal(r.body.stand,stand,'Uhrzeit der letzten gültigen Antwort');
 await s.frage(box);assert.equal(s.listen(),2,'nach Fehler nicht sofort wieder fragen');
 s.zeit=1_000_000+GUELTIG+1;r=await s.frage(box);
 assert.equal(r.body.veraltet,true);assert.equal(r.body.fehler,'dienst');assert.equal(r.body.aufzuege[0].zustand,'UNKNOWN');assert.equal(r.body.aufzuege[0].grund,'');
 s.status=200;s.zeit+=WIEDERHOLEN;r=await s.frage(box);assert.equal(r.body.veraltet,false);assert.equal(r.body.aufzuege[0].zustand,'INACTIVE');
});

test('Bahn: abgelehnter Zugang, unbrauchbare Antwort und falscher Ausschnitt',async()=>{
 let s=dienst();s.status=401;let r=await s.frage(box);
 assert.deepEqual([r.status,r.body.fehler],[502,'zugang']);assert.ok(s.log.length===1&&!s.log.join().includes('geheim'));
 for(const liste of [{},[],[{type:'ESCALATOR',equipmentnumber:1}]]){s=dienst({liste});r=await s.frage(box);assert.deepEqual([r.status,r.body.fehler],[502,'dienst']);}
 for(const b of [{},{...box,sued:'x'},{...box,nord:'60'},{...box,sued:'52'}]){s=dienst();assert.equal((await s.frage(b)).status,400);assert.equal(s.rufe.length,0);}
});

test('Bahn: fremder Zustand ist unbekannt; Aufzug ohne Lage kommt über seinen Bahnhof mit',async()=>{
 const s=dienst({liste:[anlage(1,{state:'XY'}),anlage(2,{geocoordX:undefined}),anlage(3,{geocoordX:undefined,stationnumber:9}),anlage(4,{geocoordY:50})]});
 const r=await s.frage(box);
 assert.deepEqual(r.body.aufzuege.map(a=>[a.nr,a.zustand,a.lat]),[['1','UNKNOWN',51.43],['2','INACTIVE',null]]);
});

test('Zugang: nur vollständig gültig; Server gibt ihn nicht heraus',async()=>{
 const env=(a,b)=>({FASTA_CLIENT_ID:a,FASTA_API_KEY:b});
 assert.deepEqual(readFasta(env(' a ','b\n')).zugang,{clientId:'a',apiKey:'b'});
 assert.deepEqual(readFasta(env('a','')),{zugang:null,unvollstaendig:true});
 assert.deepEqual(readFasta(env('','')),{zugang:null,unvollstaendig:false});
 const s=dienst(),hol=async(aufzuege,pfad)=>{const srv=createServer({aufzuege}).listen(0,'127.0.0.1');await once(srv,'listening');try{const r=await fetch('http://127.0.0.1:'+srv.address().port+pfad);return [r.status,await r.text()];}finally{srv.close();}};
 const [status,text]=await hol(s.frage,'/settings.json');
 assert.equal(status,200);assert.equal(JSON.parse(text).aufzuege,true);assert.ok(!/geheim|kennung/.test(text));
 const q='/aufzuege?'+new URLSearchParams(box);
 assert.equal((await hol(s.frage,q))[0],200);assert.equal((await hol(null,q))[0],404);
 assert.equal(JSON.parse((await hol(null,'/settings.json'))[1]).aufzuege,undefined);
});

const db=(nr,lat,lon,mehr={})=>({nr,lat,lon,beschreibung:'zu Gleis 3/4 Abschnitt B/C',bahnhof:'Duisburg Hbf',zustand:'INACTIVE',grund:'under construction',...mehr});
const osm=(id,lat,lon,tags={})=>({type:'node',id,lat,lon,art:'elevator',tags});
test('Aufzug: nur eindeutige Paare werden zusammengelegt',()=>{
 assert.ok(buildElevatorQuery({south:1,west:2,north:3,east:4}).includes('out body center'));
 assert.equal(parseElevators({elements:[{type:'way',id:1,center:{lat:1,lon:2}},{type:'way',id:2}]}).length,1);
 let r=aufzuegeZusammen([osm(1,51.43,6.776)],[db('a',51.43005,6.776)]);
 assert.equal(r.length,1);assert.equal(r[0].type,'node');assert.equal(r[0].db.zustand,'INACTIVE');
 r=aufzuegeZusammen([osm(1,51.43,6.776)],[db('a',51.43005,6.776),db('b',51.42995,6.776)]);assert.equal(r.length,3,'zwei Kandidaten: nichts raten');
 r=aufzuegeZusammen([osm(1,51.43,6.776)],[db('a',51.4305,6.776)]);assert.equal(r.length,2,'zu weit');
 r=aufzuegeZusammen([osm(1,51.43,6.776)],[db('a',null,null)]);assert.equal(r.length,2);
});
// Echte Einträge aus OpenStreetMap (Mülheim (Ruhr) Hbf, 01.01.2027, © OpenStreetMap-Mitwirkende, ODbL); Bahn-Lage angenommen.
const MH={elements:[
 {type:'node',id:9234961985,lat:51.430549,lon:6.8863929,tags:{description:'Aufzug Gleis 2+4',highway:'elevator',level:'0;-1',wheelchair:'yes'}},
 {type:'node',id:9234961986,lat:51.4303846,lon:6.8863912,tags:{description:'Aufzug Gleis 1+3',highway:'elevator',level:'0;-1',wheelchair:'yes'}},
 {type:'node',id:9445084327,lat:51.431399,lon:6.8865332,tags:{highway:'elevator',level:'0;1',wheelchair:'yes'}},
 {type:'node',id:9445084328,lat:51.4312778,lon:6.8863743,tags:{highway:'elevator',level:'0;1',wheelchair:'yes'}},
 {type:'way',id:314271986,center:{lat:51.430549,lon:6.8863929},tags:{highway:'elevator',level:'0;-1',wheelchair:'yes'}},
 {type:'way',id:314422538,center:{lat:51.431399,lon:6.8865331},tags:{highway:'elevator',level:'0;1',wheelchair:'yes',fee:'no'}},
 {type:'way',id:326053737,center:{lat:51.4312778,lon:6.8863743},tags:{highway:'elevator',level:'0;1',wheelchair:'yes'}}]};
test('Aufzug: Mülheim Hbf – zwei Aufzüge der Bahn und zwei städtische, keiner doppelt',()=>{
 const osm=parseElevators(MH);assert.equal(osm.length,7);
 assert.deepEqual(aufzuegeEinmal(osm).map(i=>i.id),[9234961985,9234961986,9445084327,9445084328]);
 assert.equal(aufzuegeEinmal(osm)[2].tags.fee,'no','Angaben beider Einträge');
 const r=aufzuegeZusammen(osm,[db('a',51.43137,6.88655,{beschreibung:'zu Gleis 5/6'}),db('b',51.4313,6.88635,{beschreibung:'zu Gleis 1/2',zustand:'ACTIVE'})]);
 assert.equal(r.length,4);assert.deepEqual(r.map(i=>[i.id,i.db?.beschreibung]),[[9445084327,'zu Gleis 5/6'],[9445084328,'zu Gleis 1/2'],[9234961985,undefined],[9234961986,undefined]]);
 assert.equal(sprechAufzug(aufzugLabel(r[2],t)),'Aufzug Gleis 2 und 4. Zustand unbekannt. Rollstuhlgeeignet');
 // Liegt die Bahn-Angabe genau zwischen zwei Aufzügen, wird nichts geraten.
 assert.equal(aufzuegeZusammen(osm,[db('a',51.43134,6.88645)]).length,5);
});
test('Aufzug: Meldung zur Fläche bleibt erhalten; benachbarte Aufzüge und andere Arten bleiben getrennt',()=>{
 const w={type:'way',id:5,lat:51.43,lon:6.776,art:'elevator',tags:{},gemeldet:'defekt'};
 assert.equal(aufzuegeEinmal([osm(1,51.43,6.776),w])[0].gemeldet,'defekt');
 assert.equal(aufzuegeEinmal([osm(1,51.43,6.776),{...w,lat:51.43005}]).length,2);
 assert.equal(aufzuegeEinmal([osm(1,51.43,6.776),osm(2,51.43,6.776)]).length,2);
 assert.equal(aufzuegeEinmal([osm(1,51.43,6.776),{...w,art:'steps'}]).length,2);
 assert.equal(aufzugLabel(osm(1,1,2,{level:'0;-1'}),t),'Aufzug. Ebenen -1 und 0. Zustand unbekannt');
 assert.equal(aufzugLabel(osm(1,1,2,{level:'-1;0;1;2'}),t),'Aufzug. Ebenen -1 bis 2. Zustand unbekannt');
});
test('Aufzug: Beschreibung, Ansage, Zeichen und Bewertung',()=>{
 const d=d=>aufzuegeZusammen([],[db('a',1,2,d)])[0],aus=d();
 const l=aufzugLabel(aus,t,'04:26');
 assert.equal(l,'Aufzug zu Gleis 3/4 Abschnitt B/C, Duisburg Hbf. Außer Betrieb, Bauarbeiten. Stand 04:26 Uhr');
 assert.equal(sprechAufzug(l),'Aufzug zu Gleis 3 und 4 Abschnitt B und C, Duisburg Hauptbahnhof. Außer Betrieb, Bauarbeiten. Stand 4 Uhr 26');
 assert.equal(sprechAufzug('Gleis 10/11/12'),'Gleis 10, 11 und 12');
 assert.ok(!aufzugLabel(d({grund:'not available'}),t,'04:26').includes('available'));
 assert.equal(aufzugLabel(osm(1,1,2,{'door:width':'0.9',wheelchair:'yes'}),t,'04:26'),'Aufzug. Zustand unbekannt. Türbreite 0,9 m. Rollstuhlgeeignet');
 assert.deepEqual([aus,d({zustand:'ACTIVE'}),d({zustand:'UNKNOWN'}),{...d({zustand:'ACTIVE'}),gemeldet:'defekt'},{...osm(1,1,2),gemeldet:'defekt'}].map(aufzugStufe),['no','ok','unknown','warn','no']);
 assert.deepEqual(bewerte(aus,'power'),{stufe:'no',gruende:['aufzugAus']});
 assert.equal(bewerte(d({zustand:'ACTIVE'}),'power').stufe,'unknown','„in Betrieb“ heißt nicht „passt“');
});

const platz=(id,lat,tags={})=>({type:'node',id,lat,lon:7,tags:{amenity:'parking_space',parking_space:'disabled',...tags}});
const park=(...e)=>parseParking({elements:e});
test('Behindertenparkplätze: Auswahl, Anzahl und Zusammenfassen',()=>{
 const q=buildParkingQuery({south:1,west:2,north:3,east:4});assert.ok(q.includes('capacity:disabled')&&q.endsWith('out body center 300;'));
 let r=park(platz(1,51),platz(2,51.00005),platz(3,51.0001),platz(3,51.0001));assert.equal(r.length,1);assert.equal(r[0].anzahl,3);assert.equal(parkplatzLabel(r[0],t),'3 Behindertenparkplätze');
 assert.equal(park(platz(1,51),platz(2,51.00005,{access:'private'})).length,2,'verschiedene Angaben bleiben getrennt');
 assert.equal(park(platz(1,51),platz(2,51.001)).length,2);
 const p=(c,m={})=>({type:'way',id:9,center:{lat:51,lon:7},tags:{amenity:'parking','capacity:disabled':c,...m}});
 assert.equal(park(p('no'),p('0')).length,0);
 assert.equal(parkplatzLabel(park(p('2',{name:'Mitte',parking:'underground'}))[0],t),'Parkplatz „Mitte“ mit 2 Behindertenparkplätzen. Tiefgarage');
 assert.equal(parkplatzLabel(park(p('yes'))[0],t),'Parkplatz mit Behindertenparkplätzen, Anzahl unbekannt');
});
test('Behindertenparkplätze: Gebühr, Höchstparkdauer, Zugang, Beschreibung',()=>{
 const l=tags=>parkplatzLabel(park(platz(1,51,tags))[0],t);
 assert.equal(l({fee:'yes',maxstay:'2 hours',access:'customers',description:'Am Eingang'}),'Behindertenparkplatz. Nur für Kunden. Parkplatz allgemein gebührenpflichtig. Höchstparkdauer 2 Stunden. Am Eingang');
 assert.equal(l({fee:'yes','fee:disabled':'no','maxstay:disabled':'1 h'}),'Behindertenparkplatz. Kostenlos. Höchstparkdauer 1 Stunde');
});
