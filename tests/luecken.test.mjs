import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {bearbeitenUrl,passendeApp,LUECKEN_ARTEN,buildLueckenQuery,ergaenztListe,geoLink,lueckeLabel,parseLuecken} from '../app/public/luecken.mjs';
const t=JSON.parse(await readFile(new URL('../app/public/de.json',import.meta.url),'utf8'));
let id=0;
const n=(tags,lat=51,lon=7,type='node')=>({type,id:++id,...(type==='node'?{lat,lon}:{center:{lat,lon}}),tags});
const texte=(e,arten=LUECKEN_ARTEN)=>parseLuecken({elements:e},arten).map(i=>lueckeLabel(i,t));

test('Lücken: Abfrage nur für gewählte Arten, Klammern ausgeglichen',()=>{
 const box={south:51,west:7,north:51.01,east:7.01},q=buildLueckenQuery(box,LUECKEN_ARTEN);
 assert.equal((q.match(/\(/g)||[]).length,(q.match(/\)/g)||[]).length);assert.ok(!/;;/.test(q));
 const a=buildLueckenQuery(box,['aufzug']);assert.ok(a.includes('elevator')&&!/crossing|shop|kerb/.test(a));
});
test('Lücken: Übergang, auch mit eigens eingetragenen Bordsteinen daneben',()=>{
 assert.deepEqual(texte([n({highway:'crossing',crossing:'traffic_signals'})]),['Ampel-Übergang. Es fehlt: Bordstein, Leitstreifen, Tonsignal']);
 assert.deepEqual(texte([n({highway:'crossing',crossing:'zebra',kerb:'lowered'})]),['Zebrastreifen. Es fehlt: Leitstreifen']);
 assert.deepEqual(texte([n({highway:'crossing',kerb:'flush',tactile_paving:'no'})]),[],'„nein“ ist eine Angabe');
 assert.deepEqual(texte([n({highway:'crossing'}),n({barrier:'kerb',kerb:'lowered',tactile_paving:'yes'},51.00005)]),[],'Bordstein 6 Meter daneben zählt');
 assert.deepEqual(texte([n({highway:'crossing'}),n({barrier:'kerb',kerb:'lowered',tactile_paving:'yes'},51.0003)]),['Übergang. Es fehlt: Bordstein, Leitstreifen']);
 assert.deepEqual(texte([n({barrier:'kerb'}),n({kerb:'yes'},51.01),n({kerb:'raised'},51.02)]),['Bordstein. Es fehlt: Art des Bordsteins','Bordstein. Es fehlt: Art des Bordsteins']);
});
test('Lücken: Orte, Aufzüge und Haltestellen',()=>{
 assert.deepEqual(texte([n({amenity:'pharmacy',name:'Apotheke am Markt'}),n({amenity:'dentist',name:'Dr. Muster'}),n({healthcare:'physiotherapist'}),n({amenity:'toilets'}),n({shop:'mobile_phone',name:'Funk'})]),
  ['Apotheke am Markt. Es fehlt: Rollstuhl-Angabe','Dr. Muster, Zahnarztpraxis. Es fehlt: Rollstuhl-Angabe','Praxis. Es fehlt: Rollstuhl-Angabe','Toilette. Es fehlt: Rollstuhl-Angabe','Funk, Laden oder Einrichtung. Es fehlt: Rollstuhl-Angabe']);
 // Punkt und Raum desselben Aufzugs: die Angaben beider zählen.
 assert.deepEqual(texte([n({highway:'elevator',description:'Aufzug Gleis 2+4'}),n({highway:'elevator',wheelchair:'yes'},51,7,'way')]),['Aufzug Gleis 2+4. Es fehlt: Türbreite']);
 assert.deepEqual(texte([n({highway:'bus_stop',name:'Markt'}),n({public_transport:'platform'},51.00003)]),['Markt, Haltestelle. Es fehlt: Rollstuhl-Angabe']);
 assert.deepEqual(texte([n({highway:'bus_stop',name:'Markt'}),n({public_transport:'platform',wheelchair:'yes'},51.00003)]),[]);
 assert.deepEqual(texte([n({shop:'bakery'})],['toilette']),[]);
});
test('Lücken: passende App und Editor je Eintrag',()=>{
 for(const a of LUECKEN_ARTEN)assert.ok(passendeApp({art:a}));
 assert.equal(passendeApp({art:'aufzug'}),'Vespucci');
 assert.equal(bearbeitenUrl({type:'way',id:7}),'https://www.openstreetmap.org/edit?way=7');
});
test('Lücken: „Habe ich ergänzt“ gilt drei Tage und nur für genau diese Lücke',()=>{
 const m=new Map(),speicher={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};let zeit=1000;
 const i={type:'node',id:5,lat:51,lon:7,fehlt:['bordstein','leitstreifen']},l=ergaenztListe(speicher,()=>zeit);
 assert.equal(l.hat(i),false);l.merken(i);assert.equal(l.hat(i),true);assert.equal(ergaenztListe(speicher,()=>zeit).hat(i),true,'bleibt nach Neuladen');
 assert.equal(l.hat({...i,fehlt:['leitstreifen']}),false,'Rest der Lücke erscheint wieder');
 zeit+=3*86400000;assert.equal(l.hat(i),false);l.merken(i);l.leeren();assert.equal(l.hat(i),false);
 assert.equal(ergaenztListe({getItem(){throw Error();},setItem(){throw Error();}}).hat(i),false);
 assert.equal(geoLink(i),'geo:51.000000,7.000000?z=19');
});
