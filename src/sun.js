// Solar position (NOAA / Spencer series). Pure functions, angles in degrees.
export const D2R=Math.PI/180;
export function dayOfYear(y,m,d){return Math.round((Date.UTC(y,m-1,d)-Date.UTC(y,0,1))/864e5)+1}
export function declEot(n){const B=2*Math.PI*(n-1)/365,c=Math.cos,s=Math.sin;return{
 eot:229.18*(.000075+.001868*c(B)-.032077*s(B)-.014615*c(2*B)-.040849*s(2*B)),
 decl:(.006918-.399912*c(B)+.070257*s(B)-.006758*c(2*B)+.000907*s(2*B)-.002697*c(3*B)+.00148*s(3*B))/D2R}}
// solar time in hours -> altitude and azimuth (clockwise from true north)
export function sunAt(lat,decl,solarHour){const p=lat*D2R,d=decl*D2R,H=15*(solarHour-12)*D2R,sa=Math.sin(p)*Math.sin(d)+Math.cos(p)*Math.cos(d)*Math.cos(H),alt=Math.asin(Math.max(-1,Math.min(1,sa)))/D2R,
 az=(Math.atan2(Math.sin(H),Math.cos(H)*Math.sin(p)-Math.tan(d)*Math.cos(p))/D2R+180+360)%360;return{alt,az}}
export const solarHour=(clock,lon,tz,eot)=>clock+(4*(lon-15*tz)+eot)/60;
// clear distance needed between equal rows on flat ground so the front row casts no shadow
// on the next one during [from,to] solar hours. rise = height difference of one tilted row.
export function rowGap(lat,decl,rise,panelAz,from,to){let gap=0,low=false;for(let t=from;t<=to+1e-9;t+=1/12){const s=sunAt(lat,decl,t);if(s.alt<=2){low=true;continue}const k=Math.cos((s.az-panelAz)*D2R);if(k>0)gap=Math.max(gap,rise*k/Math.tan(s.alt*D2R))}return{gap,low}}
