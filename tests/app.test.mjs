import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer,allowedPeer} from '../app/server.mjs';
import {project,unproject,zoomLevel,visibleTiles,MapView,LIMIT} from '../app/public/map.mjs';
const read=p=>readFile(new URL('../'+p,import.meta.url),'utf8');
test('Mercator-Rückrechnung, Pole, Datumsgrenze und Zoomgrenzen',()=>{
 for(const c of [{lat:0,lon:0},{lat:51.1657,lon:10.4515},{lat:-75,lon:-179.9}]){const p=project(c.lat,c.lon,8),r=unproject(p.x,p.y,8);assert.ok(Math.abs(r.lat-c.lat)<1e-8);assert.ok(Math.abs(r.lon-c.lon)<1e-8);}
 assert.ok(Number.isFinite(project(90,0,19).y));assert.ok(unproject(0,-500,5).lat<=LIMIT+1e-8);assert.equal(unproject(256*4,512,2).lon,-180);assert.equal(zoomLevel(100),19);assert.equal(zoomLevel(-5),2);
});
test('Sichtbare Kacheln ohne Vorabruf, gültige Indizes und Weltumbruch',()=>{
 for(const lon of [-180,0,180]){const tiles=visibleTiles({lat:0,lon},3,800,400);assert.ok(tiles.length<=20);assert.ok(tiles.every(t=>t.x>=0&&t.x<8&&t.y>=0&&t.y<8));assert.ok(tiles.every(t=>t.left<800&&t.left+256>=0));}
 assert.ok(visibleTiles({lat:85,lon:0},2,400,400).every(t=>t.y>=0));
});
test('Tastatur, Zeiger, Zoom und inaktiver Kartenabruf',()=>{
 const handlers={};let cleared=0;let changes=0;
 globalThis.ResizeObserver=class{observe(){}};
 const element={addEventListener:(n,fn)=>handlers[n]=fn,setPointerCapture(){},replaceChildren:()=>cleared++,clientWidth:400,clientHeight:300};
 const map=new MapView(element,{tileUrl:'',onChange:()=>changes++,onError(){}});
 map.render();assert.equal(cleared,1);assert.equal(map.enabled,false);
 const start=map.center.lon;let prevented=false;handlers.keydown({key:'ArrowRight',preventDefault(){prevented=true;}});assert.ok(map.center.lon>start);assert.ok(prevented);
 handlers.keydown({key:'+',preventDefault(){}});assert.equal(map.z,7);
 handlers.pointerdown({isPrimary:true,button:0,pointerId:1,clientX:100,clientY:100});
 const before=map.center.lon;handlers.pointermove({pointerId:1,clientX:200,clientY:100});assert.ok(map.center.lon<before);
 handlers.pointercancel();assert.equal(map.drag,null);assert.ok(changes>=4);delete globalThis.ResizeObserver;
});
test('Ingress erlaubt nur tatsächlichen Supervisor-Peer',()=>{
 assert.ok(allowedPeer('172.30.32.2'));assert.ok(allowedPeer('::ffff:172.30.32.2'));for(const ip of ['127.0.0.1','::1','172.30.32.3',undefined])assert.equal(allowedPeer(ip),false);
});
async function withServer(ingress,fn){const s=createServer({ingress});await new Promise(r=>s.listen(0,'127.0.0.1',r));try{await fn('http://127.0.0.1:'+s.address().port);}finally{await new Promise(r=>s.close(r));}}
test('HTTP: alle Ressourcen, MIME, relative Ingress-Pfade und Sicherheit',()=>withServer(false,async base=>{
 for(const p of ['/','/app.mjs','/map.mjs','/zones.mjs','/obstacles.mjs','/meldung.mjs','/style.css','/de.json','/settings.json','/health']){const r=await fetch(base+p);assert.equal(r.status,200,p);assert.equal(r.headers.get('x-content-type-options'),'nosniff');assert.ok(r.headers.get('content-security-policy').includes("script-src 'self'"));}
 assert.match((await fetch(base+'/app.mjs')).headers.get('content-type'),/javascript/);
 const html=await(await fetch(base)).text();assert.ok(html.includes('src="./app.mjs"'));assert.ok(!html.includes('src="/'));assert.ok(!html.includes('href="/'));
 assert.equal((await fetch(base,{method:'HEAD'})).status,200);assert.equal(await(await fetch(base,{method:'HEAD'})).text(),'');
 for(const method of ['POST','PUT','PATCH','DELETE'])assert.equal((await fetch(base,{method})).status,405);
 for(const p of ['/server.mjs','/config.yaml','/.env','/missing','/%2e%2e/server.mjs'])assert.equal((await fetch(base+p)).status,404);
}));
test('Ingress: gefälschte Proxy-Header umgehen die Sperre nicht',()=>withServer(true,async base=>{
 const r=await fetch(base,{headers:{'X-Forwarded-For':'172.30.32.2','X-Ingress-Path':'/spoof'}});assert.equal(r.status,403);
}));
test('Versionen, minimale App-Rechte und grundlegende UI-Verträge',async()=>{
 const settings=JSON.parse(await read('app/public/settings.json'));const pkg=JSON.parse(await read('package.json'));const config=await read('app/config.yaml');assert.equal(settings.version,pkg.version);assert.ok(config.includes('version: "'+pkg.version+'"'));assert.ok(config.includes('ingress: true'));assert.ok(config.includes('- amd64'));
 assert.doesNotMatch(config,/^(ports|host_network|privileged|map|hassio_api|homeassistant_api):/m);
 const html=await read('app/public/index.html');for(const token of ['lang="de"','name="viewport"','aria-live="polite"','tabindex="0"','OpenStreetMap-Mitwirkende','id="theme"','disabled'])assert.ok(html.includes(token),token);
 const css=await read('app/public/style.css');assert.ok(css.includes('prefers-color-scheme:dark'));assert.ok(css.includes(':focus-visible'));assert.ok(css.includes('min-height:2.75rem'),'Mindestgröße der Bedienelemente: 2,75 rem, das sind mindestens 44 px bei Grundschrift 16 px und wächst mit der Schrift');
});

test('S6-Start übernimmt Containerumgebung vor dem Benutzerwechsel',async()=>{
 const docker=await read('app/Dockerfile');
 const cmd=JSON.parse(docker.split('CMD ')[1].trim());
 assert.deepEqual(cmd.slice(0,3),['/command/with-contenv','/bin/sh','-c']);
 assert.ok(cmd[3].includes('exec /usr/bin/s6-setuidgid nobody node server.mjs'));
 for(const name of ['MELDE_URL','OVERPASS_URL','melde_url','overpass_url'])assert.ok(cmd[3].includes(name),name);
 assert.ok(!cmd[3].includes('\n'));
 assert.ok(docker.includes('ENV HA_INGRESS=1 HOST=0.0.0.0 PORT=8099'));
});

test('Browser- und Hilfsmittel-Tastenkombinationen bleiben unverändert',()=>{
 const handlers={};globalThis.ResizeObserver=class{observe(){}};
 const map=new MapView({addEventListener:(n,fn)=>handlers[n]=fn},{tileUrl:'',onChange(){},onError(){}});
 for(const mod of ['ctrlKey','altKey','metaKey'])for(const key of ['=','+','-','ArrowRight']){
  const original=JSON.stringify(map.center),z=map.z;
  handlers.keydown({key,[mod]:true,preventDefault(){assert.fail('Browser-Shortcut abgefangen');}});
  assert.equal(map.z,z);assert.equal(JSON.stringify(map.center),original);
 }delete globalThis.ResizeObserver;
});
import {runInNewContext} from 'node:vm';

test('Oberfläche startet und wechselt Theme auch bei gesperrtem Browserspeicher',async()=>{
 const source=(await read('app/public/app.mjs')).replace(/^import .*$/gm,'');
 const elements=new Map();const get=selector=>{if(!elements.has(selector))elements.set(selector,{value:'auto',textContent:'',dataset:{},setAttribute(){},addEventListener(){},querySelector:get,querySelectorAll:()=>[],showModal(){},close(){},focus(){},append(){},replaceChildren(){}});return elements.get(selector);};
 const translations=JSON.parse(await read('app/public/de.json'));let renders=0;
 const context={vorlesetext:x=>x,sprechAufzug:x=>x,fetchElevators:async()=>({items:[]}),fetchParking:async()=>({items:[]}),LUECKEN_ARTEN:['uebergang'],LUECKEN_ANFANGS:['uebergang'],LUECKEN_MIN_ZOOM:16,ZONE_MIN_ZOOM:14,ergaenztListe:()=>({}),PROFILE:['wheelchair','power','scooter','walker','vision'],BORD_STANDARD:{gruen:1,rot:3},OBSTACLE_ARTEN:['steps','crossing','kerb','elevator','ramp','barrier'],document:{querySelector:get,querySelectorAll:()=>[],addEventListener(){},documentElement:{dataset:{}}},fetch:async url=>({ok:true,json:async()=>url.includes('settings')?{name:'Projekt Barrierefreiheit',version:'0.1.0',tileUrl:''}:translations}),MapView:class{render(){renders++;}},createMeldung:()=>({oeffnen(){}}),localStorage:{getItem(){throw Error('blocked');},setItem(){throw Error('blocked');}},setTimeout:()=>0,clearTimeout(){}};
 await runInNewContext('(async()=>{'+source+'})()',context);
 assert.equal(get('#enable').disabled,false);assert.equal(get('#status').textContent,translations.ready);assert.equal(renders,1);
 get('#theme').value='dark';get('#theme').onchange();assert.equal(context.document.documentElement.dataset.theme,'dark');
});

import http from 'node:http';
test('Ungültige rohe Anfrageziele liefern 400 und lassen den Server erreichbar',()=>withServer(false,async base=>{
 for(const path of ['//[','http://[','//%']){
  const status=await new Promise((resolve,reject)=>{
   const req=http.request({hostname:'127.0.0.1',port:new URL(base).port,path,method:'GET'},res=>{res.resume();res.on('end',()=>resolve(res.statusCode));});
   req.setTimeout(1500,()=>req.destroy(Error('Request timed out')));req.on('error',reject);req.end();
  });
  assert.equal(status,400,path);assert.equal((await fetch(base+'/health')).status,200);
 }
}));
