import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createSuche} from '../app/suche.mjs';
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
