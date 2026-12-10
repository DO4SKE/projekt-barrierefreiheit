import {readFile} from 'node:fs/promises';
const scan=JSON.parse(await readFile(process.argv[2],'utf8'));
if(!Array.isArray(scan.matches)||!scan.descriptor?.version||!scan.distro?.name)throw Error('Incomplete scanner evidence');
const counts={Critical:0,High:0,Medium:0,Low:0,Negligible:0,Unknown:0};
const findings=scan.matches.map(({vulnerability:v,artifact:a})=>{
 counts[v.severity]=(counts[v.severity]||0)+1;
 return {id:v.id,severity:v.severity,package:a.name,installed:a.version,fix:v.fix,url:v.dataSource};
});
const evidence={scanner:scan.descriptor,distro:scan.distro,source:scan.source,counts,findings,ignoredMatches:scan.ignoredMatches?.length||0};
console.log('SECURITY_EVIDENCE_JSON='+JSON.stringify(evidence));
if(counts.Critical||counts.High)throw Error('High/Critical findings require review; no automatic suppression');
