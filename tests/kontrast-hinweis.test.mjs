import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const read=p=>readFile(new URL('../app/public/'+p,import.meta.url),'utf8');

function luminance(hex){
 const c=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=0.03928?v/12.92:((v+0.055)/1.055)**2.4);
 return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2];
}
function ratio(a,b){const x=luminance(a),y=luminance(b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05);}
function tokens(block){return Object.fromEntries([...block.matchAll(/--([\w-]+):(#[0-9a-f]{6})/gi)].map(m=>[m[1],m[2]]));}

test('Kontrast in Hell und Dunkel erfüllt WCAG AA (Text 4,5:1, Umrisse 3:1)',async()=>{
 const css=await read('style.css');
 const light=tokens(css.match(/:root\{([^}]*)\}/)[1]);
 const dark=tokens(css.match(/:root\[data-theme=dark\]\{([^}]*)\}/)[1]);
 for(const [name,t] of [['hell',light],['dunkel',dark]]){
  assert.ok(ratio(t.fg,t.bg)>=4.5,name+': Text auf Hintergrund');
  assert.ok(ratio(t.fg,t.panel)>=4.5,name+': Text auf Fläche');
  assert.ok(ratio(t.link,t.bg)>=4.5,name+': Link');
  assert.ok(ratio(t.border,t.bg)>=3,name+': Rand');
 }
});

test('Leere Karte zeigt einen Hinweis, der beim Laden verschwindet',async()=>{
 const html=await read('index.html'),app=await read('app.mjs');
 assert.ok(html.includes('id="map-hint"'));
 assert.ok(html.indexOf('id="map-hint"')<html.indexOf('id="map"'),'Hinweis vor der Karte im Lesefluss');
 assert.ok(app.includes("hint.hidden=map.enabled"));
});

test('Ansicht steht nur einmal sichtbar unter der Karte',async()=>{
 const html=await read('index.html');
 assert.ok(/<output id="position" class="sr-only"/.test(html),'Positionsausgabe nur für Screenreader');
});

test("Ampelfarben: Zeichen auf Farbe 4,5:1, Rand der Form 3:1 gegen Hintergrund",async()=>{
 const css=await read("style.css");
 const light=tokens(css.match(/:root\{([^}]*)\}/)[1]);
 const dark=tokens(css.match(/:root\[data-theme=dark\]\{([^}]*)\}/)[1]);
 for(const [name,t] of [["hell",light],["dunkel",dark]]){
  for(const s of ["ok","warn","no","unk"]){
   assert.ok(ratio(t[s+"-fg"],t[s])>=4.5,name+" "+s+": Zeichen auf Farbe");
   assert.ok(ratio(t.fg,t.bg)>=3,name+" "+s+": Rand auf Hintergrund");
  }
 }
});
