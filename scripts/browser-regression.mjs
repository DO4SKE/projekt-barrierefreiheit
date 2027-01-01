// Real Chromium DOM/network regression. All fixture traffic stays on loopback;
// no OSM requests, published ports, browser extensions or sandbox bypass.
import http from 'node:http';
import {spawn} from 'node:child_process';
import {mkdtemp,realpath,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,dirname,basename} from 'node:path';
import assert from 'node:assert/strict';
import {createServer} from '../app/server.mjs';
import {readFile} from 'node:fs/promises';

const settings=JSON.parse(await readFile(new URL('../app/public/settings.json',import.meta.url),'utf8'));
const translations=JSON.parse(await readFile(new URL('../app/public/de.json',import.meta.url),'utf8'));
const harness=String.raw`<!doctype html><meta charset="utf-8"><iframe id="app" src="/" title="Local test fixture"></iframe><pre id="result">running</pre><script>
(async()=>{
 const result=document.getElementById('result'),checks=[];
 const check=(value,label)=>{if(!value)throw Error(label);checks.push(label);};
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 const until=async fn=>{for(let n=0;n<150;n++){if(fn())return;await wait(25);}throw Error('Timed out waiting for fixture state');};
 try{
  const frame=document.getElementById('app');await until(()=>frame.contentDocument?.getElementById('enable')?.disabled===false);
  const doc=frame.contentDocument,get=id=>doc.getElementById(id),button=get('enable');
  check(!button.hasAttribute('aria-describedby'),'TB-01: no repeated privacy description');
  check(get('privacy').textContent.length>50,'Privacy remains readable');
  check(button.getAttribute('aria-pressed')==='false','Initial toggle state');
  const error=get('tile-error');check(error?.getAttribute('aria-live')==='polite'&&error.getAttribute('aria-atomic')==='true','Persistent polite error region');
  check(Boolean(error.compareDocumentPosition(get('map'))&Node.DOCUMENT_POSITION_FOLLOWING),'Error precedes map');
  let announcements=0;
  const observer=new frame.contentWindow.MutationObserver(records=>{if(error.textContent)announcements+=records.length;});
  observer.observe(error,{childList:true});
  button.click();check(button.getAttribute('aria-pressed')==='true','Active toggle state');
  await until(()=>error.textContent.length>0);await wait(800);
  const message=error.textContent;
  get('map').dispatchEvent(new frame.contentWindow.KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));get('in').click();frame.style.width='430px';await wait(800);
  check(error.textContent===message,'M9-01: error survives position/zoom/resize');
  const broken=[...get('map').querySelectorAll('img')];await until(()=>broken.every(img=>img.complete));
  check(broken.length>0&&broken.every(img=>img.hidden&&getComputedStyle(img).display==='none'),'Broken images hidden');
  check(announcements===1,'Only one error announcement across failing tiles');
  button.click();check(error.textContent===''&&get('map').children.length===0,'Stop clears error and tiles');
  broken[0].dispatchEvent(new frame.contentWindow.Event('error'));check(error.textContent==='','Detached late error ignored');
  await fetch('/__fixture/recover');button.click();
  await until(()=>{const imgs=[...get('map').querySelectorAll('img')];return imgs.length>0&&imgs.every(img=>img.complete&&img.naturalWidth>0);});
  broken[0].dispatchEvent(new frame.contentWindow.Event('error'));await wait(700);
  check(error.textContent===''&&[...get('map').querySelectorAll('img')].every(img=>!img.hidden),'Recovery and stale-session protection');
  observer.disconnect();result.dataset.status='passed';result.dataset.result=encodeURIComponent(JSON.stringify({checks,userAgent:navigator.userAgent,errorText:message}));
 }catch(error){result.dataset.status='failed';result.dataset.result=encodeURIComponent(JSON.stringify({checks,error:error.message}));}
})();
</script>`;
let recovered=false,requests=0;
const app=createServer();
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost');
 const send=(status,body,type)=>{res.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store'});res.end(body);};
 if(url.pathname==='/browser-regression.html')return send(200,harness,'text/html; charset=utf-8');
 if(url.pathname==='/settings.json')return send(200,JSON.stringify({...settings,tileUrl:'/__fixture/tiles/{z}/{x}/{y}.svg'}),'application/json');
 if(url.pathname==='/__fixture/recover'){recovered=true;return send(200,'ok','text/plain');}
 if(url.pathname.startsWith('/__fixture/tiles/')){requests++;return recovered?send(200,'<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><rect width="256" height="256" fill="green"/></svg>','image/svg+xml'):send(404,'fixture: missing tile','text/plain');}
 app.emit('request',req,res);
});
const tempRoot=await realpath(tmpdir());const profile=await mkdtemp(join(tempRoot,'pb-ui-'));
await new Promise(r=>server.listen(0,'127.0.0.1',r));
try{
 const browser=process.env.CHROME_BIN||'google-chrome';
 const env={...process.env};for(const key of Object.keys(env))if(/proxy/i.test(key))delete env[key];
 const child=spawn(browser,['--headless','--disable-gpu','--disable-background-networking','--disable-component-update','--disable-sync','--no-first-run','--no-default-browser-check','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost','--user-data-dir='+profile,'--dump-dom','--virtual-time-budget=12000',`http://127.0.0.1:${server.address().port}/browser-regression.html`],{env,windowsHide:true});
 let output='',errors='';child.stdout.on('data',b=>output+=b);child.stderr.on('data',b=>errors+=b);
 const timeout=setTimeout(()=>child.kill(),45000);
 let code;try{code=await new Promise((resolve,reject)=>{child.on('error',reject);child.on('close',resolve);});}finally{clearTimeout(timeout);}
 const encoded=output.match(/data-result="([^"]+)"/)?.[1];
 assert(encoded,'No browser result; exit '+code+'; '+errors.slice(-2500));
 const result=JSON.parse(decodeURIComponent(encoded));
 assert(output.includes('data-status="passed"'),JSON.stringify(result));assert.equal(code,0);
 assert.equal(result.errorText,translations.error);assert(requests>0);console.log('BROWSER_REGRESSION_JSON='+JSON.stringify({...result,fixtureRequests:requests,externalTileRequests:0}));
}finally{
 await new Promise(r=>server.close(r));
 // Only delete the exact temporary browser profile created above, never a user profile.
 const resolved=await realpath(profile);assert.equal(dirname(resolved),tempRoot);assert(basename(resolved).startsWith('pb-ui-'));
 await rm(resolved,{recursive:true,force:true,maxRetries:5,retryDelay:200});
}
