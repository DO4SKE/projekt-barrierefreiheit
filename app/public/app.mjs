import {MapView} from './map.mjs';
const $=s=>document.querySelector(s);
try {
 const [settings,t]=await Promise.all(['settings.json','de.json'].map(async url=>{const r=await fetch('./'+url);if(!r.ok)throw Error();return r.json();}));
 document.title=settings.name;$('#name').textContent=settings.name;$('#version').textContent='Version '+settings.version;
 document.querySelectorAll('[data-i18n]').forEach(e=>e.textContent=t[e.dataset.i18n]);
 let statusTimer;
 // Tile failures have their own persistent live region. Position updates must
 // never erase the error, and multiple failed tiles must not repeat its speech.
 let tileError=false;
 const map=new MapView($('#map'),{tileUrl:settings.tileUrl,onChange:(c,z)=>{$('#position').textContent='Mittelpunkt: '+c.lat.toFixed(4)+'°, '+c.lon.toFixed(4)+'° · Zoom '+z;clearTimeout(statusTimer);if(!tileError)statusTimer=setTimeout(()=>{$('#status').textContent='Kartenausschnitt: '+$('#position').textContent;},600);},onError:()=>{clearTimeout(statusTimer);if(!tileError){tileError=true;$('#tile-error').textContent=t.error;}}});
 $('#enable').disabled=false;$('#enable').textContent=t.enable;
 $('#enable').onclick=()=>{map.enabled=!map.enabled;tileError=false;$('#tile-error').textContent='';$('#enable').textContent=map.enabled?t.disable:t.enable;$('#enable').setAttribute('aria-pressed',String(map.enabled));map.render();};
 $('#in').onclick=()=>map.zoom(1);$('#out').onclick=()=>map.zoom(-1);
 document.querySelectorAll('[data-pan]').forEach(b=>b.onclick=()=>map.pan(...b.dataset.pan.split(',').map(Number)));
 const theme=$('#theme');try{theme.value=localStorage.getItem('theme')||'auto';}catch{}
 const apply=()=>{document.documentElement.dataset.theme=theme.value;try{localStorage.setItem('theme',theme.value);}catch{}};
 theme.onchange=apply;apply();map.render();$('#status').textContent=t.ready;
} catch {$('#status').textContent='Anwendung konnte nicht geladen werden. Bitte erneut öffnen.';}
