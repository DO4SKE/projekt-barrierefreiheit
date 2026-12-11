export const LIMIT=85.05112878;
export function project(lat,lon,z) {
 const size=256*2**z, phi=Math.max(-LIMIT,Math.min(LIMIT,lat))*Math.PI/180;
 return {x:(lon+180)/360*size,y:(1-Math.asinh(Math.tan(phi))/Math.PI)/2*size};
}
export function unproject(x,y,z) {
 const size=256*2**z;
 return {lon:((x/size*360)%360+360)%360-180,lat:Math.atan(Math.sinh(Math.PI*(1-2*Math.max(0,Math.min(size,y))/size)))*180/Math.PI};
}
export function zoomLevel(z) {return Math.max(2,Math.min(19,z));}
export function visibleTiles(center,z,width,height) {
 const p=project(center.lat,center.lon,z), n=2**z, tiles=[];
 for(let y=Math.max(0,Math.floor((p.y-height/2)/256));y<=Math.min(n-1,Math.floor((p.y+height/2)/256));y++)
 for(let x=Math.floor((p.x-width/2)/256);x<=Math.floor((p.x+width/2)/256);x++) tiles.push({x:(x%n+n)%n,y,left:x*256-p.x+width/2,top:y*256-p.y+height/2,key:z+'/'+x+'/'+y});
 return tiles;
}
export class MapView {
 constructor(element,{tileUrl,onChange,onError}) {
  this.el=element;this.url=tileUrl;this.onChange=onChange;this.onError=onError;this.center={lat:51.1657,lon:10.4515};this.z=6;this.enabled=false;
  element.addEventListener('keydown',e=>{if(e.ctrlKey||e.altKey||e.metaKey)return;const moves={ArrowLeft:[-100,0],ArrowRight:[100,0],ArrowUp:[0,-100],ArrowDown:[0,100]};if(moves[e.key]){e.preventDefault();this.pan(...moves[e.key]);}else if(['+','-','='].includes(e.key)){e.preventDefault();this.zoom(e.key==='-'?-1:1);}});
  element.addEventListener('pointerdown',e=>{if(e.isPrimary && e.button===0){this.drag={x:e.clientX,y:e.clientY,id:e.pointerId};element.setPointerCapture(e.pointerId);}});
  element.addEventListener('pointermove',e=>{if(this.drag?.id===e.pointerId){const dx=this.drag.x-e.clientX,dy=this.drag.y-e.clientY;this.drag={x:e.clientX,y:e.clientY,id:e.pointerId};this.pan(dx,dy);}});
  for(const name of ['pointerup','pointercancel','lostpointercapture']) element.addEventListener(name,()=>{this.drag=null;});
  new ResizeObserver(()=>this.render()).observe(element);
 }
 pan(dx,dy){const p=project(this.center.lat,this.center.lon,this.z);this.center=unproject(p.x+dx,p.y+dy,this.z);this.render();}
 zoom(delta){this.z=zoomLevel(this.z+delta);this.render();}
 render(){
  if(this.enabled){
   const tiles=visibleTiles(this.center,this.z,this.el.clientWidth,this.el.clientHeight), wanted=new Set(tiles.map(t=>t.key));
   for(const img of this.el.querySelectorAll('img')) if(!wanted.has(img.dataset.key))img.remove();
   for(const tile of tiles){let img=[...this.el.querySelectorAll('img')].find(i=>i.dataset.key===tile.key);if(!img){img=document.createElement('img');img.alt='';img.draggable=false;img.dataset.key=tile.key;img.width=256;img.height=256;img.addEventListener('error',()=>{if(!this.enabled||img.parentNode!==this.el)return;img.hidden=true;this.onError();});this.el.append(img);img.src=this.url.replace('{z}',this.z).replace('{x}',tile.x).replace('{y}',tile.y);}img.style.left=tile.left+'px';img.style.top=tile.top+'px';}
  } else this.el.replaceChildren();
  this.onChange(this.center,this.z);
 }
}
