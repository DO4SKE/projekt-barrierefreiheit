import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
const root = new URL('./public/', import.meta.url);
const files = {'/':'index.html','/index.html':'index.html','/app.mjs':'app.mjs','/map.mjs':'map.mjs','/style.css':'style.css','/de.json':'de.json','/settings.json':'settings.json'};
const types={html:'text/html; charset=utf-8',mjs:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',json:'application/json; charset=utf-8'};
export function allowedPeer(address) { return address === '172.30.32.2' || address === '::ffff:172.30.32.2'; }
export function createServer({ingress=false}={}) {
 return http.createServer(async(req,res)=>{
  const headers={'X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','Content-Security-Policy':"default-src 'self'; img-src 'self' https://tile.openstreetmap.org; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'"};
  const send=(status,body,type='text/plain; charset=utf-8')=>{res.writeHead(status,{...headers,'Content-Type':type});res.end(req.method==='HEAD'?undefined:body);};
  if(ingress && !allowedPeer(req.socket.remoteAddress)) return send(403,'Zugriff nur via Home Assistant Ingress.');
  if(!['GET','HEAD'].includes(req.method)) return send(405,'Nur lesender Zugriff.');
  let pathname;
  try {pathname=new URL(req.url,'http://localhost').pathname;}
  catch {return send(400,'Fehlerhaftes Anfrageziel.');}
  if(pathname==='/health') return send(200,'ok');
  const file=files[pathname];
  if(!file) return send(404,'Nicht gefunden.');
  try { const body=await readFile(new URL(file,root)); send(200,body,types[file.split('.').pop()]); }
  catch {send(500,'Datei konnte nicht geladen werden.');}
 });
}
if(process.argv[1] && fileURLToPath(import.meta.url)===process.argv[1]) {
 const server=createServer({ingress:process.env.HA_INGRESS==='1'});
 server.listen(Number(process.env.PORT||8099),process.env.HOST||'127.0.0.1',()=>console.log('Projekt Barrierefreiheit: Webserver gestartet.'));
 for(const signal of ['SIGINT','SIGTERM']) process.on(signal,()=>server.close(()=>process.exit(0)));
}
