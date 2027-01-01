import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createApp} from '../services/meldungen/server.mjs';
import {oeffneSqlite} from '../services/meldungen/speicher/sqlite.mjs';
import {mitNutzerangaben,bewerte,obstacleLabel} from '../app/public/obstacles.mjs';
import {vorlesetext} from '../app/public/zones.mjs';
import {sprechAufzug,aufzugLabel,aufzugStufe,aufzuegeEinmal} from '../app/public/aufzuege.mjs';
import {antworten} from '../app/public/meldung.mjs';
import {readFileSync} from 'node:fs';

test('Hindernis: Freigabe erst ab drei Meldern, Admin kann entfernen',async()=>{
 const speicher=oeffneSqlite(join(mkdtempSync(join(tmpdir(),'h-')),'t.sqlite'));
 const admin='a'.repeat(40),app=createApp({speicher,pepper:'p'.repeat(40),adminToken:admin,origin:''});
 await new Promise(r=>app.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+app.address().port;
 const melden=n=>fetch(base+'/api/hindernisse',{method:'POST',body:JSON.stringify({token:String(n).repeat(24),art:'neu',typ:'kerb_high',lat:51.45,lon:7.01})});
 const frei=async()=>(await(await fetch(base+'/api/hindernisse?sued=51.4&nord=51.5&west=7&ost=7.1')).json()).hindernisse;
 try{
  assert.equal((await melden(1)).status,201);await melden(2);assert.equal((await frei()).length,0);
  await melden(3);const [h]=await frei();assert.equal(h.typ,'kerb_high');
  assert.equal((await fetch(base+'/admin')).status,200);assert.equal((await fetch(base+'/admin/hindernisse')).status,401);
  await fetch(base+'/admin/hindernisse/'+encodeURIComponent(h.schluessel),{method:'POST',headers:{Authorization:'Bearer '+admin},body:'{"aktion":"ablehnen"}'});
  assert.equal((await frei()).length,0);
 }finally{app.close();await speicher.schliessen();}
});

test('Nutzerangaben in den Hindernissen und Profilen',()=>{
 const osm=[{type:'node',id:5,lat:1,lon:1,art:'elevator',tags:{}}];
 const liste=mitNutzerangaben(osm,[{art:'osm',objekt_typ:'node',objekt_id:5,angabe:'defekt'},{art:'neu',typ:'steps_no_ramp',angabe:'da',schluessel:'x',lat:1,lon:1}]);
 assert.equal(bewerte(liste[0],'wheelchair').stufe,'no');assert.equal(bewerte(liste[1],'wheelchair').stufe,'no');
 assert.equal(osm[0].gemeldet,undefined);
});

test('Vorlesen: Datum als Wort',()=>{
 assert.equal(sprechAufzug('Aufzug Gleis 2+4. Laut Nutzerangabe defekt, gemeldet am 1. Januar'),'Aufzug Gleis 2 und 4. Laut Nutzerangabe defekt, gemeldet am ersten Januar');
 for(const [n,w] of [[3,'dritten'],[7,'siebten'],[20,'zwanzigsten'],[21,'einundzwanzigsten'],[30,'dreißigsten'],[31,'einunddreißigsten']])assert.equal(vorlesetext('am '+n+'. März'),'am '+w+' März');
 assert.equal(vorlesetext('am 32. Mai, am 1. Gleis'),'am 32. Mai, am 1. Gleis');
});

test('Anzeige: unbestätigt, Datum, Baustelle und passende Antwortknöpfe',()=>{
 const t=JSON.parse(readFileSync(new URL('../app/public/de.json',import.meta.url),'utf8'));
 const lift={type:'node',id:5,lat:1,lon:1,art:'elevator',tags:{}},m=(mehr={})=>({art:'osm',objekt_typ:'node',objekt_id:5,angabe:'defekt',bestaetigt:false,widerspruch:false,gemeldet:'2027-01-01T10:00:00.000Z',...mehr});
 const [a]=mitNutzerangaben([lift],[m()]);
 assert.equal(aufzugLabel(a,t),'Aufzug. Zustand unbekannt. Laut Nutzerangabe defekt, unbestätigt, gemeldet am 1. Januar');
 assert.equal(aufzugStufe(a),'warn');assert.equal(bewerte(a,'power').stufe,'warn');
 const [b]=mitNutzerangaben([lift],[m({bestaetigt:true})]);assert.equal(aufzugStufe(b),'no');assert.equal(bewerte(b,'power').stufe,'no');
 assert.match(aufzugLabel(mitNutzerangaben([lift],[m({widerspruch:true})])[0],t),/widersprechen sich/);
 const [c]=mitNutzerangaben([lift],[m({angabe:'da',bestaetigt:true})]);assert.equal(c.gemeldet,undefined,'„läuft“ macht nicht grün');assert.equal(antworten(c,t),null);
 assert.deepEqual(antworten(a,t).map(([n,x])=>[n,x.angabe,x.objekt_id]),[['Immer noch defekt','defekt',5],['Läuft wieder','da',5]]);
 const way={...lift,type:'way',id:9},[z]=aufzuegeEinmal([lift,...mitNutzerangaben([way],[m({objekt_typ:'way',objekt_id:9})])]);
 assert.equal(antworten(z,t)[1][1].objekt_id,9,'Antwort geht an den gemeldeten Eintrag');
 const [n]=mitNutzerangaben([],[{art:'neu',typ:'construction',angabe:'da',schluessel:'x',lat:1,lon:1,bestaetigt:true,gemeldet:'2027-01-01T10:00:00.000Z'}]);
 assert.match(obstacleLabel(n,t),/^Baustelle, Nutzerangabe, gemeldet am 1\. Januar$/);assert.deepEqual(antworten(n,t).map(x=>[x[0],x[1].angabe]),[['Ist noch da','da'],['Ist weg','weg']]);
});
