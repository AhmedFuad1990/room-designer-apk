// Money and input helpers for the price quote. Amounts are kept in halalas to avoid float drift.
export function parseNum(v){const s=String(v??'').trim().replace(/[٠-٩]/g,d=>d.charCodeAt(0)-1632).replace(/[۰-۹]/g,d=>d.charCodeAt(0)-1776).replace(/٫/g,'.').replace(/٬/g,',');
 if(s==='')return null;if(!/^(\d{1,3}(,\d{3})+|\d+)?(\.\d*)?$/.test(s)||!/\d/.test(s))return NaN;const n=Number(s.replace(/,/g,''));return n<=1e10?n:NaN}
export const halalas=x=>Math.round(x*100+1e-7);
export function totals(lines,disc,discPct,vatOn,rate){const sub=lines.reduce((a,l)=>a+halalas(l.qty*l.price),0),raw=discPct?Math.round(sub*Math.min(disc,100)/100):halalas(disc),discount=Math.max(0,Math.min(sub,raw)),net=sub-discount,vat=vatOn?Math.round(net*rate/100):0;return{sub,discount,net,vat,total:net+vat}}
export const money=h=>(h/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
