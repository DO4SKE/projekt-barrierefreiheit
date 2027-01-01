import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {createSuche} from './suche.mjs';
import {createAufzuege} from './aufzuege.mjs';
const root = new URL('./public/', import.meta.url);
// Adressen aus App-Optionen: Umgebungsvariable (das Dockerfile setzt sie aus /data/options.json; auch leer gilt sie
// als maßgeblich), sonst direkt /data/options.json. Nur http:// und https:// ohne Leerzeichen sind gültig.
//  - MELDE_URL / "melde_url": Meldedienst. Ohne gültige URL kann der Meldedialog nur angesehen werden.
//  - OVERPASS_URL / "overpass_url": eigener Overpass-Server. Er wird zuerst gefragt, overpass-api.de dient als Reserve.
function readUrl(envName, optionKey, env) {
  let raw = env[envName] || '';
  let optionsError = false;
  if (env[envName] === undefined) {
    try { raw = JSON.parse(readFileSync(env.OPTIONS_FILE || '/data/options.json', 'utf8'))[optionKey] || ''; }
    catch (e) { optionsError = e.code !== 'ENOENT'; }
  }
  raw = String(raw).trim().replace(/\/+$/, '');
  let url = '';
  if (raw && !/\s/.test(raw)) {
    try { url = ['http:', 'https:'].includes(new URL(raw).protocol) ? raw : ''; } catch { url = ''; }
  }
  return {url, optionsError, ungueltig: Boolean(raw) && !url};
}
export function readMeldeUrl(env=process.env) { return readUrl('MELDE_URL', 'melde_url', env); }
export function readOverpassUrl(env=process.env) {
  const r = readUrl('OVERPASS_URL', 'overpass_url', env);
  if (r.url) { const u = new URL(r.url); if (u.pathname === '/') r.url = u.origin + '/api/interpreter'; }
  return r;
}
// SUCH_URL / "such_url": Nominatim-Suchadresse. Leer = keine Suche.
export function readSuchUrl(env=process.env) { return readUrl('SUCH_URL', 'such_url', env); }
const SUCH_URL = readSuchUrl().url;
// Zugang zur Bahn-Schnittstelle FaSta: FASTA_CLIENT_ID / "fasta_client_id" und FASTA_API_KEY / "fasta_api_key".
// Er wird nie an den Browser geschickt und nie ausgegeben. Fehlt ein Teil, bleibt der Aufzugszustand unbekannt.
export function readFasta(env=process.env) {
  let optionen = {};
  if (env.FASTA_CLIENT_ID === undefined || env.FASTA_API_KEY === undefined) {
    try { optionen = JSON.parse(readFileSync(env.OPTIONS_FILE || '/data/options.json', 'utf8')); } catch { optionen = {}; }
  }
  const clientId = String(env.FASTA_CLIENT_ID ?? optionen.fasta_client_id ?? '').trim();
  const apiKey = String(env.FASTA_API_KEY ?? optionen.fasta_api_key ?? '').trim();
  const gueltig = [clientId, apiKey].every(v => /^[\x21-\x7e]+$/.test(v));
  return {zugang: gueltig ? {clientId, apiKey} : null, unvollstaendig: !gueltig && Boolean(clientId || apiKey)};
}
const fastaInfo = readFasta();
const meldeInfo = readMeldeUrl();
const MELDE_URL = meldeInfo.url;
const MELDE_ORIGIN = MELDE_URL ? new URL(MELDE_URL).origin : '';
const overpassInfo = readOverpassUrl();
const OVERPASS_URL = overpassInfo.url;
const OVERPASS_ORIGIN = OVERPASS_URL ? new URL(OVERPASS_URL).origin : '';
const files = {'/':'index.html','/index.html':'index.html','/app.mjs':'app.mjs','/map.mjs':'map.mjs','/zones.mjs':'zones.mjs','/obstacles.mjs':'obstacles.mjs','/meldung.mjs':'meldung.mjs','/suche.mjs':'suche.mjs','/aufzuege.mjs':'aufzuege.mjs','/parken.mjs':'parken.mjs','/luecken.mjs':'luecken.mjs','/style.css':'style.css','/de.json':'de.json','/settings.json':'settings.json','/favicon.svg':'favicon.svg','/impressum.html':'impressum.html','/datenschutz.html':'datenschutz.html','/favicon-32.png':'favicon-32.png','/apple-touch-icon.png':'apple-touch-icon.png'};
const types={html:'text/html; charset=utf-8',mjs:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',json:'application/json; charset=utf-8',svg:'image/svg+xml',png:'image/png'};
export function allowedPeer(address) { return address === '172.30.32.2' || address === '::ffff:172.30.32.2'; }
export function createServer({ingress=false,suchUrl=SUCH_URL,suche=suchUrl?createSuche(suchUrl):null,aufzuege=fastaInfo.zugang?createAufzuege(fastaInfo.zugang):null}={}) {
 return http.createServer(async(req,res)=>{
  const headers={'X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','Content-Security-Policy':`default-src 'self'; img-src 'self' https://tile.openstreetmap.org; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self' https://overpass-api.de ${OVERPASS_ORIGIN} ${MELDE_ORIGIN}; object-src 'none'; base-uri 'self'; form-action 'none'`};
  const send=(status,body,type='text/plain; charset=utf-8')=>{res.writeHead(status,{...headers,'Content-Type':type});res.end(req.method==='HEAD'?undefined:body);};
  if(ingress && !allowedPeer(req.socket.remoteAddress)) return send(403,'Zugriff nur via Home Assistant Ingress.');
  if(!['GET','HEAD'].includes(req.method)) return send(405,'Nur lesender Zugriff.');
  let pathname;
  try {pathname=new URL(req.url,'http://localhost').pathname;}
  catch {return send(400,'Fehlerhaftes Anfrageziel.');}
  if(pathname==='/health') return send(200,'ok');
  if(pathname==='/suche'&&suche&&req.method==='GET'){
    const r=await suche(new URL(req.url,'http://localhost').searchParams.get('q'));
    return send(r.status,JSON.stringify(r.body),types.json);
  }
  if(pathname==='/adresse'&&suche?.adresse&&req.method==='GET'){
    const p=new URL(req.url,'http://localhost').searchParams;
    const r=await suche.adresse(p.get('lat'),p.get('lon'));
    return send(r.status,JSON.stringify(r.body),types.json);
  }
  if(pathname==='/aufzuege'&&aufzuege&&req.method==='GET'){
    const r=await aufzuege(Object.fromEntries(new URL(req.url,'http://localhost').searchParams));
    headers['Cache-Control']='no-store';
    return send(r.status,JSON.stringify(r.body),types.json);
  }
  const file=files[pathname];
  if(!file) return send(404,'Nicht gefunden.');
  try {
    let body=await readFile(new URL(file,root));
    if(file==='settings.json'&&(MELDE_URL||OVERPASS_URL||suche||aufzuege)){const settings=JSON.parse(body);if(aufzuege)settings.aufzuege=true;if(suche)settings.suche=true;if(suche?.adresse)settings.adresse=true;if(MELDE_URL)settings.meldeUrl=MELDE_URL;if(OVERPASS_URL){settings.overpassFallbackUrl=settings.overpassUrl;settings.overpassUrl=OVERPASS_URL;}body=JSON.stringify(settings,null,2);}
    send(200,body,types[file.split('.').pop()]);
  }
  catch {send(500,'Datei konnte nicht geladen werden.');}
 });
}
if(process.argv[1] && fileURLToPath(import.meta.url)===process.argv[1]) {
 const server=createServer({ingress:process.env.HA_INGRESS==='1'});
 console.log('Melde-URL: '+(MELDE_URL?'gesetzt':'nicht gesetzt')+(meldeInfo.ungueltig?' (Eintrag ungültig, nur http:// oder https:// erlaubt)':'')+(meldeInfo.optionsError?' (App-Optionen nicht lesbar)':'')+'.');
 console.log('Eigener Overpass-Server: '+(OVERPASS_URL?'gesetzt':'nicht gesetzt')+(overpassInfo.ungueltig?' (Eintrag ungültig, nur http:// oder https:// erlaubt)':'')+(overpassInfo.optionsError?' (App-Optionen nicht lesbar)':'')+'.');
 console.log('Zugang zur Bahn-Schnittstelle (Aufzüge): '+(fastaInfo.zugang?'gesetzt':'nicht gesetzt')+(fastaInfo.unvollstaendig?' (Client-ID oder API-Key fehlt oder enthält ungültige Zeichen)':'')+'.');
 server.listen(Number(process.env.PORT||8099),process.env.HOST||'127.0.0.1',()=>console.log('Projekt Barrierefreiheit: Webserver gestartet.'));
 for(const signal of ['SIGINT','SIGTERM']) process.on(signal,()=>server.close(()=>process.exit(0)));
}
