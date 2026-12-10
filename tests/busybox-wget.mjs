// Execute inside each AMD64 image, --network none, UID 65534. No host ports.
import net from 'node:net';
import {spawn,execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const baseline=process.env.PB_EXPECT_VULNERABLE==='1';
const requests=[];
const sockets=new Set();
const server=net.createServer(socket=>{
  sockets.add(socket); socket.on('close',()=>sockets.delete(socket)); socket.on('error',()=>{});
  let data='';
  socket.on('data',chunk=>{data+=chunk.toString('latin1');if(data.includes('\r\n\r\n')){requests.push(data);socket.end('HTTP/1.1 200 OK\r\nContent-Length: 2\r\nConnection: close\r\n\r\nok');}});
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin=`http://127.0.0.1:${server.address().port}`;
const env={...process.env};for(const k of Object.keys(env))if(/proxy/i.test(k))delete env[k];
async function wget(url){
  const start=requests.length;
  const child=spawn('/bin/busybox',['wget','-q','-T','2','-t','1','-O','-',url],{env});
  let out='',err='';child.stdout.on('data',b=>out+=b);child.stderr.on('data',b=>err+=b);
  const timer=setTimeout(()=>child.kill('SIGKILL'),5000);
  const code=await new Promise((resolve,reject)=>{child.on('error',reject);child.on('close',resolve);});clearTimeout(timer);
  return {code,out,err,requests:requests.slice(start)};
}
const results=[];
try{
  for(const path of ['/normal?x=1','/encoded%20space','/encoded%0D%0AX-Test%3Avalue']){
    const r=await wget(origin+path);assert.equal(r.code,0);assert.equal(r.out,'ok');assert.equal(r.requests.length,1);assert(r.requests[0].startsWith(`GET ${path} HTTP/1.1\r\n`));results.push({case:path,result:'valid URL preserved'});
  }
  const attack='/probe\r\nX-PB-Injected: yes';
  const r=await wget(origin+attack);
  if(baseline){assert.equal(r.code,0);assert(r.requests.some(wire=>wire.includes('\r\nX-PB-Injected: yes')));results.push({case:'CRLF',result:'injection reproduced in unpatched reference'});}
  else{
    for(const [name,path] of [['CRLF',attack],['CR','/probe\rInjected'],['LF','/probe\nInjected'],['TAB','/probe\tInjected'],['C0','/probe\x01Injected'],['SPACE','/probe injected']]){
      const bad=name==='CRLF'?r:await wget(origin+path);assert.notEqual(bad.code,0,name);assert.equal(bad.requests.length,0,name+' must be rejected before connecting');assert.match(bad.err,/Unencoded control character/);results.push({case:name,result:'rejected before request'});
    }
    assert.equal(execFileSync('/bin/busybox',['ash','-c','printf shell-ok'],{encoding:'utf8'}),'shell-ok');
  }
  console.log('BUSYBOX_REGRESSION_JSON='+JSON.stringify({baseline,uid:process.getuid(),results}));
}finally{for(const socket of sockets)socket.destroy();await new Promise(r=>server.close(r));}
