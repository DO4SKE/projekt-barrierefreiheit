import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createApp} from '../services/meldungen/server.mjs';
import {oeffneSqlite} from '../services/meldungen/speicher/sqlite.mjs';
import {mitNutzerangaben,bewerte} from '../app/public/obstacles.mjs';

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
