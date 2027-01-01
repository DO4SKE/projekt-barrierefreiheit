import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const read=p=>readFile(new URL('../app/public/'+p,import.meta.url),'utf8');

test('Jeder data-i18n-Schlüssel existiert in de.json und hat Text',async()=>{
 const html=await read('index.html'),de=JSON.parse(await read('de.json'));
 const keys=[...html.matchAll(/data-i18n="([^"]+)"/g)].map(m=>m[1]);
 assert.ok(keys.length>=15,'zu wenige Texte ausgelagert: '+keys.length);
 for(const key of keys){assert.ok(typeof de[key]==='string'&&de[key].length>0,'fehlt: '+key);}
});

test('Jeder Eintrag in de.json wird tatsächlich verwendet',async()=>{
 const sources=(await read('index.html'))+(await read('app.mjs'))+(await read('map.mjs'))+(await read('zones.mjs'))+(await read('obstacles.mjs'))+(await read('meldung.mjs'))+(await read('suche.mjs'))+(await read('aufzuege.mjs'))+(await read('parken.mjs'))+(await read('luecken.mjs'));
 const de=JSON.parse(await read('de.json'));
 for(const key of Object.keys(de))assert.ok(sources.includes(key),'ungenutzt: '+key);
});

test('Versionsnummer steht nur in settings.json, nicht fest im HTML',async()=>{
 const html=await read('index.html');
 assert.doesNotMatch(html,/\d+\.\d+\.\d+/);
});

test('Sichtbare Texte sind nicht im HTML hart codiert (außer Rechtshinweis und Noscript)',async()=>{
 const html=await read('index.html');
 const body=html.slice(html.indexOf('<body'));
 const hardcoded=body.replace(/<[^>]+>/g,'\n').split('\n').map(s=>s.trim()).filter(Boolean);
 // Projektname wird aus settings.json gesetzt; Rechtshinweis und Noscript bleiben im HTML.
 // Attributionszeile (© / ODbL) ist gesetzlich vorgeschrieben und bleibt im HTML.
 const allowed=['+','−','✓','!','✕','?','·','©','ODbL','OpenStreetMap-Mitwirkende','Projekt Barrierefreiheit','Für die interaktive Karte ist JavaScript erforderlich.'];
 for(const line of hardcoded)assert.ok(allowed.some(a=>line===a||line.startsWith(a)),'hart codiert: '+line);
});
