// Google Earth helpers: read coordinates typed or pasted by the user, read KML / KMZ files, project to metres.
const digits=s=>String(s).replace(/[٠-٩]/g,d=>d.charCodeAt(0)-1632).replace(/[۰-۹]/g,d=>d.charCodeAt(0)-1776).replace(/٫/g,'.').replace(/،/g,',').replace(/[‎‏⁦-⁩]/g,'');
const okLL=(lat,lon)=>Number.isFinite(lat)&&Number.isFinite(lon)&&Math.abs(lat)<=66&&Math.abs(lon)<=180?{lat:+lat.toFixed(6),lon:+lon.toFixed(6)}:null;
export function parseLatLon(raw){let s=digits(raw).trim();try{s=decodeURIComponent(s)}catch(e){}
 const N='(-?\\d{1,3}(?:\\.\\d+)?)';
 // links: the pin position wins over the map centre
 for(const re of[`!3d${N}!4d${N}`,`[?&](?:q|query|ll|center|destination)=(?:loc:)?${N}\\s*,\\s*\\+?${N}`,`/(?:search|place)/${N}\\s*,\\s*\\+?${N}`,`@${N},${N}`]){const m=s.match(new RegExp(re));if(m)return okLL(+m[1],+m[2])}
 if(/https?:/i.test(s))return null;
 // degrees minutes seconds, as Google Earth shows them: 24°42'49"N 46°40'31"E
 const dms=[...s.matchAll(/(\d{1,3})\s*°\s*(\d{1,2})\s*['′’]\s*(\d{1,2}(?:\.\d+)?)\s*(?:["″”]|'')\s*([NSEW])/gi)];
 if(dms.length===2){const v={};for(const m of dms){const h=m[4].toUpperCase(),x=(+m[1]+m[2]/60+m[3]/3600)*(h==='S'||h==='W'?-1:1);v[h==='N'||h==='S'?'lat':'lon']=x}return okLL(v.lat,v.lon)}
 const m=s.match(/^\(?\s*(-?\d{1,2}(?:\.\d+)?)\s*°?\s*([NS])?\s*[, ]\s*(-?\d{1,3}(?:\.\d+)?)\s*°?\s*([EW])?\s*\)?$/i);
 return m?okLL(+m[1]*(/s/i.test(m[2]||'')?-1:1),+m[3]*(/w/i.test(m[4]||'')?-1:1)):null}
export function parseKml(text){const doc=new DOMParser().parseFromString(text,'application/xml');if(doc.getElementsByTagName('parsererror').length)throw new Error('xml');
 const all=(n,tag)=>[...n.getElementsByTagNameNS('*',tag)],coords=n=>{const c=all(n,'coordinates')[0];if(!c)return[];return c.textContent.trim().split(/\s+/).map(t=>t.split(',').map(Number)).filter(a=>a.length>=2&&Number.isFinite(a[0])&&Number.isFinite(a[1])&&Math.abs(a[1])<=85&&Math.abs(a[0])<=180).map(([lon,lat])=>({lat,lon}))};
 const out=[];for(const pm of all(doc,'Placemark')){const name=([...pm.children].find(c=>c.localName==='name')?.textContent||'').trim().slice(0,60);
  for(const g of all(pm,'Polygon')){const outer=all(g,'outerBoundaryIs')[0],p=outer?coords(outer):[];if(p.length>2&&p[0].lat===p.at(-1).lat&&p[0].lon===p.at(-1).lon)p.pop();if(p.length>=3)out.push({kind:'poly',name,pts:p})}
  for(const g of all(pm,'LineString')){const p=coords(g);if(p.length>=2)out.push({kind:'line',name,pts:p})}
  for(const g of all(pm,'Point')){const p=coords(g);if(p.length)out.push({kind:'point',name,pts:[p[0]]})}}
 return out}
// a KMZ is a zip; take doc.kml, or else the first .kml inside it
export async function kmzText(buffer){const b=new DataView(buffer),u8=new Uint8Array(buffer);let e=-1;for(let i=u8.length-22;i>=Math.max(0,u8.length-65557);i--)if(b.getUint32(i,true)===0x06054b50){e=i;break}if(e<0)throw new Error('zip');
 let p=b.getUint32(e+16,true);const files=[];for(let n=b.getUint16(e+10,true);n>0;n--){if(b.getUint32(p,true)!==0x02014b50)throw new Error('zip');const nl=b.getUint16(p+28,true),name=new TextDecoder().decode(u8.subarray(p+46,p+46+nl));
  files.push({name,method:b.getUint16(p+10,true),size:b.getUint32(p+20,true),full:b.getUint32(p+24,true),at:b.getUint32(p+42,true)});p+=46+nl+b.getUint16(p+30,true)+b.getUint16(p+32,true)}
 const f=files.find(f=>/(^|\/)doc\.kml$/i.test(f.name))||files.find(f=>/\.kml$/i.test(f.name));if(!f||f.full>2e7)throw new Error('zip');
 const start=f.at+30+b.getUint16(f.at+26,true)+b.getUint16(f.at+28,true),data=u8.subarray(start,start+f.size);if(f.method===0)return new TextDecoder().decode(data);if(f.method!==8||typeof DecompressionStream==='undefined')throw new Error('zip');
 return new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text()}
// metres east and north of an origin (accurate to a few parts in ten thousand over a few km)
export function toMetres(o,p){const f=o.lat*Math.PI/180,mLat=111132.92-559.82*Math.cos(2*f)+1.175*Math.cos(4*f),mLon=111412.84*Math.cos(f)-93.5*Math.cos(3*f);return[(p.lon-o.lon)*mLon,(p.lat-o.lat)*mLat]}
