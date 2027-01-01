import {ohnePlz,zeigeAnschrift} from './zones.mjs';
// Suchfeld: fragt nur beim Absenden den eigenen Server. Treffer werden als Text eingesetzt.
export function createSucheUi({t,box,map,mapEl,ansage}){
 const form=box.querySelector('form'),feld=box.querySelector('input'),status=box.querySelector('[data-suche-status]'),liste=box.querySelector('ul');
 let lauf=0;
 const melde=text=>{zeigeAnschrift(status,text);};
 box.hidden=false;
 form.addEventListener('submit',async e=>{
  e.preventDefault();
  const nr=++lauf,q=feld.value.trim();
  liste.replaceChildren();
  if(!map.enabled)return melde(t.meldeKarteZuerst);
  if(q.length<2)return melde(t.sucheKurz);
  melde(t.sucheLaeuft);
  try{
   const r=await fetch('./suche?'+new URLSearchParams({q}),{signal:AbortSignal.timeout(15000)});
   if(!r.ok)throw Error();
   const {treffer}=await r.json();
   if(nr!==lauf)return;
   melde(treffer.length?treffer.length+' '+t.sucheTreffer:t.sucheNichts);
   for(const ziel of treffer){
    const li=document.createElement('li'),knopf=document.createElement('button');
    knopf.type='button';knopf.textContent=ziel.name;
    if(ohnePlz(ziel.name)!==ziel.name)knopf.setAttribute('aria-label',ohnePlz(ziel.name));
    knopf.onclick=()=>{
     if(!map.enabled)return melde(t.meldeKarteZuerst);
     map.center={lat:ziel.lat,lon:ziel.lon};map.z=17;map.render();
     liste.replaceChildren();melde(ziel.name);ansage(ohnePlz(ziel.name));mapEl.focus();
    };
    li.append(knopf);liste.append(li);
   }
  }catch{if(nr===lauf)melde(t.sucheFehler);}
 });
}
