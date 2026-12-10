import {readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {execFileSync,spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const inventory = () => readFileSync('/lib/apk/db/installed','utf8').trim().split('\n\n').map(record => Object.fromEntries(record.split('\n').filter(l=>/^[PV]:/.test(l)).map(l=>[l[0],l.slice(2)]))).sort((a,b)=>a.P.localeCompare(b.P));
const before=inventory();
const dateCases=[
  ['UTC','1999-1-2 3:4:5Z'],['UTC','1999-1-2 3:4:5 +0600'],['UTC','1999-1-2 3:4:5 -0600'],
  ...['2021-03-28 00:59:59 +0000','2021-03-28 01:00:01 +0000','2021-10-31 00:00:01 +0000','2021-10-31 01:00:01 +0000'].map(d=>['GMT0BST,M3.5.0/1,M10.5.0/2',d])
];
const dateResults=()=>dateCases.map(([TZ,input])=>{
  const r=spawnSync('/bin/busybox',['date','-d',input],{encoding:'utf8',env:{...process.env,TZ}});
  if(r.error)throw r.error;
  return {TZ,input,status:r.status,stdout:r.stdout,stderr:r.stderr};
});
const originalDate=dateResults();
const related=p=>p.P==='busybox'||p.P.startsWith('busybox-')||p.P==='ssl_client';
const selected=before.filter(related);
assert(selected.some(p=>p.P==='busybox'));
assert(selected.every(p=>p.V==='1.37.0-r32'),'Upstream changed: review/rebase backport instead of overriding newer security updates');
const applets=execFileSync('/bin/busybox',['--list'],{encoding:'utf8'});
const packages=selected.map(p=>`/tmp/backport-apks/${p.P}-1.37.0-r32001.apk`);
for(const file of packages) assert(readdirSync('/tmp/backport-apks').includes(file.split('/').pop()));
execFileSync('/sbin/apk',['--keys-dir','/tmp/backport-keys','add','--no-network',...packages],{stdio:'inherit'});
const after=inventory();
assert.deepEqual(after,before.map(p=>related(p)?{...p,V:'1.37.0-r32001'}:p),'Package names and all unrelated versions must stay unchanged');
assert.equal(execFileSync('/bin/busybox',['--list'],{encoding:'utf8'}),applets,'Preserve Alpine applet set');
assert.deepEqual(dateResults(),originalDate,'All upstream date-timezone inputs must behave exactly like the official original');
const hashes=Object.fromEntries(['/bin/busybox','/usr/bin/ssl_client'].map(p=>[p,createHash('sha256').update(readFileSync(p)).digest('hex')]));
writeFileSync('/usr/share/doc/projekt-barrierefreiheit-busybox/installed.json',JSON.stringify({version:'1.37.0-r32001',packages:selected.map(p=>p.P),hashes,appletCount:applets.trim().split('\n').length,dateCompatibility:{identical:true,originalDate}},null,2)+'\n');
console.log('BACKPORT_INSTALLED_JSON='+readFileSync('/usr/share/doc/projekt-barrierefreiheit-busybox/installed.json','utf8').replaceAll('\n',''));
