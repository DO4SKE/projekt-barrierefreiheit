import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createSuche,kurzName} from '../app/suche.mjs';
import {toiletAddress,ohnePlz,gebuehrenpflichtig,entfernung,meterText,toiletLabel,sprechZeiten,passtZuFiltern} from '../app/public/zones.mjs';
import {createServer} from '../app/server.mjs';

test('Suche: Kennung, Zwischenspeicher, Abstand, Eingabeprüfung',async()=>{
 const zeiten=[];
 const s=createSuche('https://nominatim.openstreetmap.org/search',{abstand:200,fetchImpl:async(u,o)=>{zeiten.push(Date.now());assert.match(o.headers['User-Agent'],/ProjektBarrierefreiheit/);return {ok:true,json:async()=>[{display_name:'Essen',lat:'51.45',lon:'7.01'}]};}});
 const [a,b]=await Promise.all([s('Essen'),s('Bochum')]);
 assert.equal(a.body.treffer[0].lat,51.45);assert.equal(b.status,200);
 assert.ok(zeiten[1]-zeiten[0]>=190);
 await s('  essen ');assert.equal(zeiten.length,2);
 assert.equal((await s('a')).status,400);
});

test('Server: /suche nur, wenn eingerichtet',async()=>{
 for(const [suche,status] of [[null,404],[async()=>({status:200,body:{treffer:[]}}),200]]){
  const app=createServer({suche,suchUrl:''});await new Promise(r=>app.listen(0,'127.0.0.1',r));
  try{assert.equal((await fetch('http://127.0.0.1:'+app.address().port+'/suche?q=Essen')).status,status);}finally{app.close();}
 }
});

test('Suche: eigener Server ohne Bremse, 60 gleichzeitige Anfragen',async()=>{
 let n=0;
 const s=createSuche('http://192.0.2.5/search',{fetchImpl:async()=>{n++;return {ok:true,json:async()=>[]};}});
 const start=Date.now();
 const alle=await Promise.all(Array.from({length:60},(_,i)=>s('Ort '+i)));
 assert.ok(alle.every(r=>r.status===200));assert.equal(n,60);assert.ok(Date.now()-start<1000);
});

test('Suche: gleichnamige Treffer am selben Ort erscheinen einmal, entfernte bleiben',async()=>{
 const t=(display_name,lat)=>({display_name,lat:String(lat),lon:'7.01'});
 const s=createSuche('http://192.0.2.5/search',{fetchImpl:async()=>({ok:true,json:async()=>[t('Hbf',51.451),t('Markt',51.46),t('Hbf',51.4512),t('Hbf',52.5)]})});
 assert.deepEqual((await s('Hbf')).body.treffer.map(x=>x.lat),[51.451,51.46,52.5]);
});

test('Suche: kurze Treffer mit Straße, PLZ und Ort; Stadtteil bei gleichen Namen',async()=>{
 const adr={road:'Am Hauptbahnhof',postcode:'45127',city:'Essen',state:'Nordrhein-Westfalen'};
 assert.equal(kurzName({name:'Essen Hauptbahnhof',display_name:'lang',address:adr}),'Essen Hauptbahnhof, Am Hauptbahnhof, 45127 Essen');
 assert.equal(kurzName({name:'',address:{road:'Markt',house_number:'3',town:'Kettwig'}}),'Markt 3, Kettwig');
 assert.equal(kurzName({name:'Essen',address:{city:'Essen',state:'Nordrhein-Westfalen'}}),'Essen, Nordrhein-Westfalen');
 assert.equal(kurzName({display_name:'lang'}),'lang');
 const t=(suburb,lat)=>({name:'Markt',lat:String(lat),lon:'7.01',address:{road:'Markt',city:'Essen',suburb}});
 const s=createSuche('http://192.0.2.5/search',{fetchImpl:async()=>({ok:true,json:async()=>[t('Kettwig',51.36),t('Borbeck',51.47)]})});
 assert.deepEqual((await s('Markt')).body.treffer.map(x=>x.name),['Markt, Essen (Kettwig)','Markt, Essen (Borbeck)']);
});

test('Adresse: Rückwärtssuche nur auf Anfrage, mit Bremse, Zwischenspeicher und Prüfung',async()=>{
 const rufe=[];
 const s=createSuche('https://nominatim.openstreetmap.org/search',{abstand:200,fetchImpl:async u=>{rufe.push([Date.now(),u.pathname]);return {ok:true,json:async()=>u.pathname==='/reverse'?{address:{road:'Markt',house_number:'1',postcode:'45127',city:'Essen'}}:[]};}});
 const [,a]=await Promise.all([s('Essen'),s.adresse('51.45','7.01')]);
 assert.equal(a.body.adresse,'Markt 1, 45127 Essen');
 assert.deepEqual(rufe.map(r=>r[1]),['/search','/reverse']);assert.ok(rufe[1][0]-rufe[0][0]>=190);
 await s.adresse('51.450000','7.01');assert.equal(rufe.length,2);
 assert.equal((await s.adresse('91','7')).status,400);
 assert.equal((await s.adresse(null,'7')).status,400);
 assert.equal(createSuche('http://192.0.2.5/api').adresse,undefined);
});

test('WC-Adresse aus OpenStreetMap',()=>{
 assert.equal(toiletAddress({'addr:street':'Markt','addr:housenumber':'1','addr:postcode':'45127','addr:city':'Essen'}),'Markt 1, 45127 Essen');
 assert.equal(toiletAddress({'addr:city':'Essen'}),'');
});

test('Vorlesen: Anschrift ohne Postleitzahl',()=>{
 assert.equal(ohnePlz('Am Hauptbahnhof 10, 45127 Essen'),'Am Hauptbahnhof 10, Essen');
 assert.equal(ohnePlz('45127, Essen'),'45127, Essen');
 assert.equal(ohnePlz('Hausnummer 12345'),'Hausnummer 12345');
});

test('WCs: Gebührenfilter und Entfernung',()=>{
 assert.equal(gebuehrenpflichtig({wc:true,tags:{fee:'yes'}}),true);
 assert.equal(gebuehrenpflichtig({wc:true,tags:{}}),false);
 assert.equal(gebuehrenpflichtig({wc:false,tags:{fee:'yes'}}),false,'Eintritt eines Lokals ist keine WC-Gebühr');
 assert.ok(Math.abs(entfernung({lat:51,lon:7},{lat:51.001,lon:7})-111)<2);
 assert.equal(meterText(123),'120 m');assert.equal(meterText(1240),'1,2 km');
});

test('WCs: 24/7 wird ausgeschrieben',()=>{
 const t={wcName:'Toilette',wcStufe:{ok:'geeignet'},wcImmer:'Rund um die Uhr geöffnet',wcImmerText:'rund um die Uhr',wcZeiten:'Geöffnet:'};
 assert.equal(toiletLabel({wc:true,stufe:'ok',tags:{opening_hours:'24/7',description:'Schlüssel 24/7'}},t),'Toilette. geeignet. Rund um die Uhr geöffnet. Schlüssel rund um die Uhr');
});

test('Vorlesen: Uhrzeiten und Wochentage',()=>{
 for(const [roh,gesprochen] of [
  ['Montag bis Donnerstag: 8.00 bis 16.00 Uhr Freitag: 8.00 bis 14.00 Uhr','Montag bis Donnerstag: 8 bis 16 Uhr Freitag: 8 bis 14 Uhr'],
  ['Mo-Fr 06:00-22:00; Sa 09:30-18:00; PH off','Montag bis Freitag 6 bis 22 Uhr; Samstag 9 Uhr 30 bis 18 Uhr; Feiertag geschlossen'],
  ['ab 7.15 Uhr','ab 7 Uhr 15'],
  ['Kosten 2.50-3.00 Euro. So 2 Türen','Kosten 2.50-3.00 Euro. So 2 Türen'],
 ])assert.equal(sprechZeiten(roh),gesprochen);
});

test('WC-Filter lassen sich kombinieren',()=>{
 const wc=(stufe,tags={})=>({wc:true,stufe,tags});
 const aus={frei:false,geeignet:false,euro:false};
 assert.equal(passtZuFiltern(wc('no',{fee:'yes'}),aus),true);
 assert.equal(passtZuFiltern(wc('warn'),{...aus,geeignet:true}),false);
 assert.equal(passtZuFiltern(wc('unknown'),{...aus,geeignet:true}),false);
 assert.equal(passtZuFiltern(wc('ok',{centralkey:'eurokey'}),{frei:true,geeignet:true,euro:true}),true);
 assert.equal(passtZuFiltern(wc('ok'),{...aus,euro:true}),false);
 assert.equal(passtZuFiltern(wc('ok',{centralkey:'eurokey',fee:'yes'}),{frei:true,geeignet:true,euro:true}),false);
});
