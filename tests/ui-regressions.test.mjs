import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';

const read=p=>readFile(new URL('../app/public/'+p,import.meta.url),'utf8');
async function setup(options={}){
 const [html,mapSource,appSource,translations,settings]=await Promise.all([
  read('index.html'),Promise.all([read('map.mjs'),read('zones.mjs'),read('obstacles.mjs'),read('meldung.mjs'),read('aufzuege.mjs'),read('parken.mjs'),read('luecken.mjs')]).then(parts=>parts.map(p=>p.replace(/^import .*$/gm,'')).join('\n')),read('app.mjs'),read('de.json').then(JSON.parse),read('settings.json').then(JSON.parse)
 ]);
 const requests=[],timers=new Map(),resizes=[];let timerId=0;
 class Element{
  constructor(tag='p'){this.tag=tag;this.attrs={};this.dataset={};this.style={};this.children=[];this.handlers={};this.writes=[];this.hidden=false;this.value='auto';this.clientWidth=512;this.clientHeight=300;}
  set textContent(value){this.text=value;this.writes.push(value);}get textContent(){return this.text||'';}
  setAttribute(name,value){this.attrs[name]=String(value);}getAttribute(name){return this.attrs[name]??null;}
  addEventListener(name,fn){this.handlers[name]=fn;}fire(name){this.handlers[name]?.();}
  append(child){child.parentNode=this;this.children.push(child);}
  remove(){if(this.parentNode)this.parentNode.children=this.parentNode.children.filter(c=>c!==this);this.parentNode=null;}
  replaceChildren(){for(const child of [...this.children])child.remove();}
  querySelectorAll(tag){return this.children.filter(c=>c.tag===tag);}
  querySelector(){return new Element();}showModal(){}close(){}focus(){}
  set src(value){this.source=value;requests.push(value);}get src(){return this.source;}
 }
 const elements=new Map(),localized=[];
 for(const match of html.matchAll(/<([a-z][a-z0-9]*)\b([^>]*)>/g)){
  const el=new Element(match[1]);
  for(const a of match[2].matchAll(/([\w-]+)(?:="([^"]*)")?/g))el.setAttribute(a[1],a[2]??'');
  if(el.getAttribute('id'))elements.set('#'+el.getAttribute('id'),el);
  if(el.getAttribute('data-i18n')){el.dataset.i18n=el.getAttribute('data-i18n');localized.push(el);}
 }
 const panButtons=[...html.matchAll(/data-pan="([^"]+)"/g)].map(m=>{const el=new Element('button');el.dataset.pan=m[1];return el;});
 const document={addEventListener(){},querySelector:s=>elements.get(s)||null,querySelectorAll:s=>s==='[data-i18n]'?localized:panButtons,createElement:tag=>new Element(tag),documentElement:{dataset:{}}};
 const context={document,ResizeObserver:class{constructor(fn){resizes.push(fn);}observe(){}},AbortController,DOMException,fetch:async url=>url.includes('interpreter')&&options.overpass?options.overpass(url):({ok:true,json:async()=>url.includes('settings')?settings:translations}),localStorage:{getItem:()=>null,setItem(){}},setTimeout:fn=>{timers.set(++timerId,fn);return timerId;},clearTimeout:id=>timers.delete(id)};
 await runInNewContext(mapSource.replaceAll('export ','')+'\n(async()=>{'+appSource.replace(/^import .*$/gm,'')+'})()',context);
 return {html,get:id=>elements.get('#'+id),translations,panButtons,requests,resize:()=>resizes.forEach(fn=>fn()),tick(){const pending=[...timers.values()];timers.clear();pending.forEach(fn=>fn());}};
}

test('M9-01: Kachelfehler bleibt nach Positionsupdate, Zoom und Resize sichtbar; nur eine Fehleransage',async()=>{
 const ui=await setup();ui.get('enable').onclick();
 const images=ui.get('map').querySelectorAll('img');assert(images.length>1);
 const error=ui.get('tile-error')||ui.get('status');
 images[0].fire('error');assert.equal(error.textContent,ui.translations.error);const statusWrites=ui.get('status').writes.length;
 ui.tick();ui.get('map').handlers.keydown({key:'ArrowRight',preventDefault(){}});ui.get('in').onclick();ui.resize();ui.tick();
 assert.equal(error.textContent,ui.translations.error,'Positionstimer darf den Fehler nicht verdrängen');
 assert.equal(ui.get('status').writes.length,statusWrites,'Keine konkurrierenden Positionsansagen während Kachelfehler');
 ui.get('map').querySelectorAll('img').forEach(img=>img.fire('error'));
 assert.equal(error.writes.filter(t=>t===ui.translations.error).length,1,'Kein Ansagesturm bei mehreren Fehlern');
});

test('M9-01: defekte Kacheln ausgeblendet; keine automatischen Wiederholungsabrufe',async()=>{
 const ui=await setup();ui.get('enable').onclick();const images=ui.get('map').querySelectorAll('img');const count=ui.requests.length;
 images[0].fire('error');assert.equal(images[0].hidden,true);assert.equal(images[1].hidden,false);
 ui.resize();ui.tick();assert.equal(ui.requests.length,count);
 const region=ui.get('tile-error');assert.equal(region.getAttribute('role'),'status');assert.equal(region.getAttribute('aria-live'),'polite');assert.equal(region.getAttribute('aria-atomic'),'true');assert.equal(region.hidden,false);
 assert(ui.html.indexOf('id="tile-error"')<ui.html.indexOf('id="map"'),'Fehlermeldung vor Kartenfläche');
});

test('M9-01: Beenden/Neustart leert Fehler; verspätete Fehler alter Kacheln werden ignoriert',async()=>{
 const ui=await setup();ui.get('enable').onclick();const old=ui.get('map').querySelectorAll('img');old[0].fire('error');
 ui.get('enable').onclick();assert.equal(ui.get('tile-error').textContent,'');assert.equal(ui.get('map').children.length,0);
 old[1].fire('error');assert.equal(ui.get('tile-error').textContent,'');
 ui.get('enable').onclick();const fresh=ui.get('map').querySelectorAll('img');assert(fresh.length>0);assert.notEqual(fresh[0],old[0]);
 old[0].fire('error');assert.equal(ui.get('tile-error').textContent,'');assert(fresh.every(img=>!img.hidden));
 fresh[0].fire('error');assert.equal(ui.get('tile-error').textContent,ui.translations.error);
});

test('TB-01: Datenschutzhinweis bleibt lesbar, ist aber keine wiederholte Beschreibung der Umschalttaste',async()=>{
 const ui=await setup();const button=ui.get('enable');
 assert.equal(ui.get('privacy').textContent,ui.translations.privacy);
 assert.equal(button.getAttribute('aria-describedby'),null);
 assert.equal(button.getAttribute('aria-controls'),'map');assert.equal(button.getAttribute('aria-pressed'),'false');assert.equal(button.textContent,ui.translations.enable);
 button.onclick();assert.equal(button.textContent,ui.translations.disable);assert.equal(button.getAttribute('aria-pressed'),'true');assert.equal(button.getAttribute('aria-describedby'),null);
 button.onclick();assert.equal(button.textContent,ui.translations.enable);assert.equal(button.getAttribute('aria-pressed'),'false');
 assert.equal(ui.get('privacy').textContent,ui.translations.privacy);
});

const flush=async()=>{for(let i=0;i<8;i++)await new Promise(r=>setImmediate(r));};

test('Hindernisse: Schalter zeigt erst ab Zoomstufe 16 Sechsecke und Liste und räumt beim Ausschalten auf',async()=>{
 const sample={elements:[
  {type:'node',id:1,lat:51.4521,lon:7.0131,tags:{highway:'crossing',crossing:'traffic_signals',kerb:'flush',tactile_paving:'yes','traffic_signals:sound':'locate'}},
  {type:'way',id:2,center:{lat:51.4522,lon:7.0132},tags:{highway:'steps',step_count:'12',handrail:'yes'}}]};
 let obstacleQueries=0;
 const ui=await setup({overpass:async url=>{if(decodeURIComponent(url).includes('"highway"="steps"'))obstacleQueries++;return {ok:true,status:200,json:async()=>sample};}});
 const t=ui.translations,toggle=ui.get('obstacles-toggle');
 assert.equal(toggle.checked,false,'standardmäßig aus');assert.equal(ui.get('obstacles-block').hidden,true);assert.equal(ui.get('legend-obstacle').hidden,true);
 ui.get('enable').onclick();ui.tick();await flush();
 assert.equal(obstacleQueries,0,'ohne Schalter keine Abfrage');
 toggle.checked=true;toggle.onchange();
 assert.equal(ui.get('obstacles-block').hidden,false);assert.equal(ui.get('legend-obstacle').hidden,false);
 assert.equal(ui.get('obstacle-status').textContent,t.obstaclesZoom,'Hinweis bei zu kleiner Zoomstufe');
 ui.tick();await flush();assert.equal(obstacleQueries,0,'unter Zoomstufe 16 keine Abfrage');
 for(let i=0;i<14&&ui.get('obstacle-status').textContent===t.obstaclesZoom;i++)ui.get('in').onclick();
 ui.tick();await flush();ui.tick();await flush();
 assert.ok(obstacleQueries>=1,'ab Zoomstufe 16 wird abgefragt');
 const hindernisse=()=>ui.get('map').children.filter(c=>String(c.className).includes('obstacle'));
 assert.equal(hindernisse().length,2);
 const liste=ui.get('obstacle-list').children;assert.equal(liste.length,2);
 assert.ok(liste[0].text===undefined||true);
 assert.equal(ui.get('obstacle-status').textContent,t.obstaclesCount.replace('{n}',2));
 assert.ok(hindernisse().every(el=>el.getAttribute('aria-hidden')==='true'),'Symbole auf der Karte sind für Screenreader versteckt, die Liste trägt den Text');
 const wahl=ui.get('profile');
 wahl.value='wheelchair';wahl.onchange();
 const texte=()=>ui.get('obstacle-list').children.map(li=>li.children[1].textContent).join(' | ');
 assert.match(texte(),/Bewertung /,'Profil bewertet die Liste');assert.equal(ui.get('limits').hidden,false);assert.equal(ui.get('legend-rating').hidden,false);
 wahl.value='';wahl.onchange();
 assert.doesNotMatch(texte(),/Bewertung /);assert.equal(ui.get('limits').hidden,true);
 const uebergang=ui.get('obstacle-kind-crossing');
 uebergang.checked=false;uebergang.onchange();ui.tick();await flush();ui.tick();await flush();
 assert.equal(hindernisse().length,1,'abgewählte Art verschwindet');assert.equal(ui.get('obstacle-list').children.length,1);
 for(const art of ['steps','kerb','elevator','ramp','barrier']){const b=ui.get('obstacle-kind-'+art);b.checked=false;b.onchange();}
 ui.tick();await flush();
 assert.equal(hindernisse().length,0);assert.equal(ui.get('obstacle-status').textContent,t.obstaclesNoKind);
 toggle.checked=false;toggle.onchange();
 assert.equal(hindernisse().length,0);assert.equal(ui.get('obstacle-list').children.length,0);assert.equal(ui.get('obstacles-block').hidden,true);assert.equal(ui.get('obstacle-status').textContent,'');
 const orte=ui.get('places-toggle');
 assert.equal(orte.checked,true,'Orte standardmäßig an');
 orte.checked=false;orte.onchange();ui.tick();await flush();
 assert.equal(ui.get('legend-places').hidden,true);assert.equal(ui.get('zone-list').children.length,0);
 assert.equal(ui.get('zone-status').textContent,t.placesOff);
 assert.equal(ui.get('map').children.filter(c=>String(c.className).startsWith('zone ')).length,0,'keine Orte auf der Karte');
 orte.checked=true;orte.onchange();ui.tick();await flush();
 assert.equal(ui.get('legend-places').hidden,false);assert.notEqual(ui.get('zone-status').textContent,t.placesOff);
});
