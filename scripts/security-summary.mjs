import {readFile} from 'node:fs/promises';
const scan=JSON.parse(await readFile(process.argv[2],'utf8'));
if(!Array.isArray(scan.matches)||!scan.descriptor?.version||!scan.distro?.name||scan.descriptor?.db?.status?.valid!==true)throw Error('Incomplete scanner evidence');
const counts={Critical:0,High:0,Medium:0,Low:0,Negligible:0,Unknown:0};
const findings=scan.matches.map(({vulnerability:v,artifact:a})=>{
 counts[v.severity]=(counts[v.severity]||0)+1;
 return {id:v.id,severity:v.severity,package:a.name,installed:a.version,fix:v.fix,url:v.dataSource,type:a.type,locations:a.locations,matchDetails:scan.matches.find(m=>m.artifact===a&&m.vulnerability===v)?.matchDetails};
});
const evidence={scanner:{name:scan.descriptor.name,version:scan.descriptor.version,db:scan.descriptor.db.status,timestamp:scan.descriptor.timestamp},distro:scan.distro,source:{type:scan.source.type,imageID:scan.source.target.imageID,manifestDigest:scan.source.target.manifestDigest,architecture:scan.source.target.architecture},counts,findings,ignoredMatches:scan.ignoredMatches?.length||0};
console.log('SECURITY_EVIDENCE_JSON='+JSON.stringify(evidence));
if(counts.Critical||counts.High)throw Error('High/Critical findings require review; no automatic suppression');
