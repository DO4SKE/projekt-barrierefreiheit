import {readFile} from 'node:fs/promises';
const scan=JSON.parse(await readFile(process.argv[2],'utf8'));
const reviews=JSON.parse((await readFile(new URL('../docs/security/REVIEW.json',import.meta.url),'utf8')).replace(/^\uFEFF/,''));
if(!Array.isArray(scan.matches)||!scan.descriptor?.version||!scan.distro?.name||scan.descriptor?.db?.status?.valid!==true)throw Error('Incomplete scanner evidence');
const counts={Critical:0,High:0,Medium:0,Low:0,Negligible:0,Unknown:0};
const actionable={...counts};
const findings=scan.matches.map(({vulnerability:v,artifact:a,matchDetails})=>{
 counts[v.severity]=(counts[v.severity]||0)+1;
 const review=reviews.find(r=>r.id===v.id&&r.package===a.name&&r.installed===a.version&&['not_affected','fixed'].includes(r.status));
 if(!review)actionable[v.severity]=(actionable[v.severity]||0)+1;
 return {id:v.id,severity:v.severity,package:a.name,installed:a.version,fix:v.fix,url:v.dataSource,type:a.type,locations:a.locations,matchDetails,review:review||null};
});
const evidence={scanner:{name:scan.descriptor.name,version:scan.descriptor.version,db:scan.descriptor.db.status,timestamp:scan.descriptor.timestamp},distro:scan.distro,source:{type:scan.source.type,imageID:scan.source.target.imageID,manifestDigest:scan.source.target.manifestDigest,architecture:scan.source.target.architecture},counts,actionable,findings,ignoredMatches:scan.ignoredMatches?.length||0};
console.log('SECURITY_EVIDENCE_JSON='+JSON.stringify(evidence));
if(actionable.Critical||actionable.High)throw Error('Unreviewed High/Critical findings require review; no automatic suppression');
