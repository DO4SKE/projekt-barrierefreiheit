import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const html=await readFile(new URL('../app/public/index.html',import.meta.url),'utf8');
const css=await readFile(new URL('../app/public/style.css',import.meta.url),'utf8');

test('Oberfläche: Einleitung, Karte, dann Bedienung und Orte untereinander',()=>{
 const reihenfolge=['class="panel panel-top"','id="map-title"','id="enable"','class="stage"','id="map"','class="panel panel-bottom"','id="controls-title"','id="zones-title"','id="zone-list"','<dialog id="meldung"'].map(k=>[html.indexOf(k),k]);
 for(const [pos,k] of reihenfolge)assert.ok(pos>=0,k+' fehlt');
 assert.deepEqual(reihenfolge.map(r=>r[0]),reihenfolge.map(r=>r[0]).slice().sort((a,b)=>a-b),'Reihenfolge der Bereiche');
 assert.equal((html.match(/id="map"/g)||[]).length,1);
});

test('Oberfläche: einspaltig auf allen Breiten, Textblöcke begrenzt',()=>{
 assert.match(css,/\.layout\{display:flex;flex-direction:column/);
 assert.ok(!/grid-template-columns/.test(css.match(/\.layout\{[^}]*\}/)[0]),'keine Spalten im Layout');
 assert.ok(!/@media\(max-width:820px\)\{\.layout/.test(css),'keine eigene Umschaltung mehr nötig');
 assert.match(css,/\.panel\{[^}]*max-width:60rem/);
});

test('Oberfläche: Schrift wächst mit der Fensterbreite und folgt der Browsergröße',()=>{
 const m=css.match(/html\{font-size:clamp\(([^,]+),calc\(([^)]+)\),([^)]+)\)\}/);
 assert.ok(m,'html font-size mit clamp');
 assert.match(m[1],/rem$/);assert.match(m[3],/rem$/);assert.match(m[2],/rem.*vw/);
 assert.ok(parseFloat(m[1])>=1.125,'Mindestgröße mindestens 18 px');
});

test('Oberfläche: Mindestgrößen der Bedienelemente wachsen mit (rem statt 44 px)',()=>{
 assert.ok(!/44px/.test(css),'keine festen 44 px mehr');
 for(const regel of [/button,select\{[^}]*min-height:2\.75rem/,/\.zoom-btn\{width:2\.75rem;height:2\.75rem/,/\.radio\{[^}]*min-height:2\.75rem/])assert.match(css,regel);
});

test('Oberfläche: Karte darf auf großen Bildschirmen höher werden',()=>{
 const m=css.match(/#map\{height:clamp\((\d+)px,(\d+)vh,(\d+)px\)/);
 assert.ok(m);assert.ok(Number(m[3])>=1200,'Obergrenze mindestens 1200 px');
});

test('Oberfläche: Datenschutzhinweis unter „Karte“ ist so groß wie der Einleitungssatz',()=>{
 const intro=css.match(/\.intro\{[^}]*font-size:([\d.]+rem)/);
 const privacy=css.match(/#privacy\{[^}]*font-size:([\d.]+rem)/);
 assert.ok(intro&&privacy);
 assert.equal(privacy[1],intro[1]);
 assert.ok(html.includes('id="privacy"'));
});
