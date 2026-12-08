// Preliminary solar pumping design. Pure function; every assumption is an input or listed here.
const MOTORS=[1.5,2.2,3,4,5.5,7.5,9.2,11,13,15,18.5,22,26,30,37,45,55,75,92,110],VFDS=[1.5,2.2,4,5.5,7.5,11,15,18.5,22,30,37,45,55,75,90,110,132];
const PIPE=[['1¼"',35.1],['1½"',40.9],['2"',52.5],['2½"',62.7],['3"',77.9],['4"',102.3],['5"',128.2],['6"',154.1],['8"',202.7]];
// copper section mm² and a conservative current rating in A
const CABLE=[[4,30],[6,39],[10,54],[16,73],[25,95],[35,117],[50,141],[70,179],[95,216],[120,249],[150,285],[185,324]];
const FUSE=[10,12,15,16,20,25,30,32,40],SWITCH=[32,63,100,125,160,200,250,315,400],BOX=[2,4,6,8,10,12,16,20,24];
const up=(list,v)=>list.find(x=>x>=v-1e-9);
export const DEFAULTS={hours:7,pumpEff:60,motorEff:83,pf:.84,volts:380,hz:60,C:120,fittings:10,surface:20,pw:585,voc:52,vmp:43.4,isc:14.3,tcVoc:.25,tcVmp:.3,hot:70,cold:0,vfdMax:900,factor:1.3};
export const NEED={depth:'عمق البئر',casing:'قطر التغليف',stat:'منسوب الماء الساكن',dyn:'منسوب الماء عند الضخ',yieldDay:'إنتاجية البئر',demand:'الاحتياج اليومي',tankH:'ارتفاع الخزان',tankD:'بعد الخزان'};
const LIMITS={depth:[5,1500],casing:[4,40],stat:[1,1400],dyn:[1,1400],yieldDay:[1,100000],demand:[1,100000],tankH:[0,200],tankD:[0,20000],testQ:[0,5000],setting:[0,1500],hours:[1,12],pumpEff:[20,90],motorEff:[50,97],pf:[.5,1],volts:[200,700],hz:[50,60],C:[60,150],fittings:[0,40],surface:[0,500],pw:[100,900],voc:[20,100],vmp:[15,90],isc:[3,25],tcVoc:[0,.6],tcVmp:[0,.6],hot:[40,90],cold:[-20,25],vfdMax:[300,1500],factor:[1,2]};
export function design(input){const v={...DEFAULTS},errors=[];for(const[k,x]of Object.entries(input))if(x!==null&&x!==undefined&&x!=='')v[k]=+x;
 for(const k in NEED)if(!Number.isFinite(v[k]))errors.push(`أدخل ${NEED[k]}`);
 for(const[k,[a,b]]of Object.entries(LIMITS))if(v[k]!==undefined&&!(v[k]>=a&&v[k]<=b))errors.push(`قيمة غير منطقية: ${NEED[k]||k} (المسموح ${a} إلى ${b})`);
 if(errors.length)return{errors};
 if(v.dyn<v.stat)errors.push('منسوب الماء عند الضخ يجب أن يكون أعمق من الساكن (أرقام العمق من سطح الأرض)');
 if(v.dyn>=v.depth)errors.push('منسوب الضخ أعمق من البئر');
 const setting=v.setting>0?v.setting:Math.min(Math.round(v.dyn+18),v.depth-5);
 if(setting<=v.dyn)errors.push('عمق تركيب المضخة يجب أن يكون تحت منسوب الماء عند الضخ');if(setting>=v.depth)errors.push('عمق تركيب المضخة يجب أن يكون أقل من عمق البئر');
 if(v.vmp>=v.voc)errors.push('Vmp يجب أن يكون أقل من Voc');if(errors.length)return{errors};
 const Q=v.demand/v.hours,qs=Q/3600,[pipeName,id]=PIPE.find(([,d])=>qs/(Math.PI*(d/1000)**2/4)<=1.6)||PIPE.at(-1),d=id/1000,velocity=qs/(Math.PI*d*d/4),pipeLen=setting+v.tankH+v.tankD,
  friction=10.67*qs**1.852/(v.C**1.852*d**4.8704)*pipeLen*(1+v.fittings/100),tdh=v.dyn+v.tankH+friction,hyd=Q*tdh/367,shaft=hyd/(v.pumpEff/100),motor=up(MOTORS,shaft*1.15);
 if(!motor)return{errors:['القدرة المطلوبة أكبر من نطاق هذه الحاسبة']};
 const vfd=up(VFDS,motor*1.15),eta=v.motorEff/100,amps=motor*1000/(Math.sqrt(3)*v.volts*eta*v.pf),
  vocCold=v.voc*(1+v.tcVoc/100*(25-v.cold)),vmpHot=v.vmp*(1-v.tcVmp/100*(v.hot-25)),needV=1.41*v.volts*1.05,nMin=Math.ceil(needV/vmpHot),nMax=Math.floor(v.vfdMax/vocCold),stringOk=nMin<=nMax,series=stringOk?nMin:nMax;
 if(series<1)return{errors:['حد جهد المحول أقل من جهد لوح واحد']};
 const target=motor/eta*v.factor,strings=Math.ceil(target*1000/(series*v.pw)-1e-9),panels=series*strings,kwp=panels*v.pw/1000,
  fuse=strings>=3?up(FUSE,v.isc*1.56):null,isoA=up(SWITCH,strings*v.isc*1.25),dcCable=CABLE.find(c=>c[1]>=strings*v.isc*1.56)?.[0],box=strings>=2?up(BOX,strings):null;
 const cableLen=setting+v.surface,drop=s=>{const sin=Math.sqrt(1-v.pf**2);return Math.sqrt(3)*amps*(.0214/s*v.pf+.00008*sin)*cableLen/v.volts*100},cab=CABLE.find(([s,a])=>a>=amps*1.25&&drop(s)<=3),cable=cab?.[0],cableDrop=cable?drop(cable):null;
 // water velocity past the motor decides whether a cooling sleeve is needed
 const motorOD=motor<=45?.142:.191,casingID=v.casing*.0254*.955,cooling=casingID>motorOD?qs/(Math.PI*(casingID**2-motorOD**2)/4):null,sleeve=cooling!==null&&cooling<.152;
 // frequency below which the pump cannot lift water, assuming shut-off head is 1.25 x duty head
 const minHz=v.hz*Math.sqrt((v.stat+v.tankH)/(1.25*tdh)),dcKW=hyd/(v.pumpEff/100)/eta/.97,energy=dcKW*v.hours,
  safeRate=v.yieldDay/24,testOk=v.testQ>=Q*.999,safeVolume=Math.min(v.demand,safeRate*v.hours);
 const warnings=[];
 if(v.demand>v.yieldDay)warnings.push('الاحتياج اليومي أكبر من إنتاجية البئر.');
 if(!testOk&&Q>safeRate+1e-9)warnings.push(`أهم نقطة: التصميم يسحب ${Q.toFixed(1)} م³/ساعة. إذا كانت إنتاجية ${v.yieldDay} م³ محسوبة على 24 ساعة فالبئر يعطي ${safeRate.toFixed(1)} م³/ساعة فقط، أي نحو ${safeVolume.toFixed(0)} م³ في ${v.hours} ساعات. لا تعتمد التصميم قبل تجربة ضخ تثبت أن المنسوب يستقر عند ${v.dyn} م مع هذا التدفق. ${v.testQ>0?`(تدفق التجربة المدخل ${v.testQ} م³/ساعة أقل من المطلوب)`:''}`);
 if(!stringOk)warnings.push(`لا يوجد عدد ألواح على التوالي يناسب المحرك وحد المحول ${v.vfdMax} فولت: يلزم ${nMin} على الأقل، والحد يسمح بـ${nMax}. اختر محولاً بحد جهد أعلى أو لوحاً آخر.`);
 if(sleeve)warnings.push(`يلزم قميص تبريد (Flow sleeve) للمحرك: سرعة الماء حوله في تغليف ${v.casing} بوصة نحو ${cooling.toFixed(2)} م/ث، والمطلوب 0.15 م/ث على الأقل لمحرك 6 بوصة أو 8 بوصة.`);
 if(cooling===null)warnings.push('قطر التغليف لا يتسع للمحرك المقدر.');
 if(!cable)warnings.push('لا يوجد مقطع كابل مفرد مناسب. ادرس جهداً أعلى أو كابلين.');if(!isoA||!dcCable||strings>=2&&!box||!vfd)warnings.push('بعض المقاسات خارج جداول الحاسبة.');
 return{errors,v,setting,Q,pipeName,id,velocity,pipeLen,friction,tdh,hyd,shaft,motor,vfd,amps,vocCold,vmpHot,needV,nMin,nMax,stringOk,series,strings,panels,kwp,stringVoc:series*vocCold,stringVmp:series*vmpHot,fuse,isoA,dcCable,box,cableLen,cable,cableDrop,cooling,sleeve,minHz,dcKW,energy,safeRate,safeVolume,testOk,warnings}}
export function report(r){const v=r.v,f=(x,n=1)=>(+x).toFixed(n),L=[];const sec=(t,...rows)=>L.push('',t,...rows.filter(Boolean));
 if(r.warnings.length)L.push('تنبيهات:',...r.warnings.map(w=>'⚠️ '+w));
 sec('المعطيات',`البئر ${v.depth} م، التغليف ${v.casing} بوصة`,`الماء الساكن ${v.stat} م، وعند الضخ ${v.dyn} م`,`الإنتاجية ${v.yieldDay} م³/يوم، والاحتياج ${v.demand} م³/يوم`,`الخزان: ارتفاع ${v.tankH} م، وبعده ${v.tankD} م`);
 sec('الهيدروليك',`ساعات الضخ: ${v.hours}`,`التدفق المطلوب: ${f(r.Q)} م³/ساعة (${f(r.Q/3.6,2)} لتر/ث)`,`عمق تركيب المضخة: ${r.setting} م${v.setting>0?'':' (مقترح مبدئياً)'}`,`ماسورة الرفع: ${r.pipeName} (قطر داخلي ${r.id} مم)، السرعة ${f(r.velocity,2)} م/ث`,`فاقد الاحتكاك والوصلات: ${f(r.friction)} م على طول ${f(r.pipeLen,0)} م`,`الرفع الكلي: ${f(r.tdh)} م = ${v.dyn} + ${v.tankH} + ${f(r.friction)}`);
 sec('المضخة والمحرك',`القدرة الهيدروليكية: ${f(r.hyd)} ك.و، وقدرة العمود: ${f(r.shaft)} ك.و`,`المحرك المقترح: ${r.motor} ك.و (${f(r.motor/.746,0)} حصان)، ${v.volts} فولت ثلاثي`,`التيار التقريبي: ${f(r.amps,0)} أمبير (المرجع لوحة المحرك)`,`محول الضخ VFD: ${r.vfd??'—'} ك.و، وحد دخله ${v.vfdMax} فولت`,`المضخة: تختار من منحنى المصنع عند ${f(r.Q,0)} م³/س ورفع ${f(r.tdh,0)} م`);
 sec('الألواح',`اللوح: ${v.pw} واط، Voc ${v.voc}، Vmp ${v.vmp}، Isc ${v.isc}`,`المصفوفة: ${r.series} على التوالي × ${r.strings} على التوازي = ${r.panels} لوح (${f(r.kwp)} ك.و.ذ)`,`Voc البارد للسلسلة: ${f(r.stringVoc,0)} فولت (حد المحول ${v.vfdMax})`,`Vmp الساخن: ${f(r.stringVmp,0)} فولت (المطلوب ${f(r.needV,0)} على الأقل)`,`طاقة الضخ اليومية المطلوبة من الألواح: نحو ${f(r.energy,0)} ك.و.س`);
 sec('الحمايات والكابلات',r.fuse&&`فيوز لكل سلسلة: ${r.fuse} أمبير gPV بجهد 1000 فولت (لا يتجاوز حد فيوز اللوح)`,r.box&&`صندوق تجميع: ${r.box} مداخل مع مانع صواعق DC بجهد 1000 فولت`,r.isoA&&`قاطع DC: ${r.isoA} أمبير بجهد 1000 فولت على الأقل`,r.dcCable&&`كابل DC الرئيسي: ${r.dcCable} مم² (راجع المسافة)`,'كابل السلاسل: 6 مم² شمسي',r.cable&&`كابل الغاطس: 3×${r.cable} مم² نحاس + أرضي، طول ${f(r.cableLen,0)} م، هبوط الجهد ${f(r.cableDrop)}%`,r.cableLen>100&&`فلتر du/dt أو ملف حثي على مخرج المحول: بتيار لا يقل عن تيار المحول`,r.sleeve&&'قميص تبريد للمحرك');
 sec('إعدادات VFD الابتدائية',`جهد المحرك وتردده وتياره: من لوحة المحرك (المفترض ${v.volts} فولت، ${v.hz} هرتز)`,`أدنى تردد: لا يقل عن 30 هرتز لحماية المحرك. المضخة لا ترفع الماء غالباً تحت نحو ${f(r.minHz,0)} هرتز (تقدير)، فاضبطه من منحنى المضخة`,'التسارع: الوصول إلى 30 هرتز خلال ثانية أو أقل حسب تعليمات مصنع المحرك',`MPPT: مفعل. جهد البدء والنوم يضبطان حسب دليل المحول وVoc السلسلة`,`الجفاف: فصل عند نحو ${f(r.amps*.65,0)} أمبير (65%) مع تأخير إعادة تشغيل، ويعاير ميدانياً. حساس منسوب في البئر أفضل`,`زيادة التيار: حسب تيار لوحة المحرك`,'عوامة الخزان: على مدخل الإيقاف','أرقام البارامترات تختلف بين الشركات: المرجع دليل المحول نفسه');
 sec('افتراضات يجب التحقق منها',`كفاءة المضخة ${v.pumpEff}%، المحرك ${v.motorEff}%، معامل المواسير C=${v.C}، وصلات +${v.fittings}%`,`معامل المصفوفة ${v.factor} من دخل المحرك، حرارة الخلية بين ${v.cold} و${v.hot} مئوية`,`المسافة من المحول إلى فوهة البئر ${v.surface} م`,'إنتاج الشتاء قد يقل عن المطلوب: يلزم محاكاة بمنحنى المضخة وبيانات الإشعاع','حرارة ماء البئر: إذا زادت عن 30 مئوية فراجع مصنع المحرك','تجربة ضخ للبئر ومراجعة مهندس مختص قبل الشراء والتنفيذ');
 return L.join('\n').trim()}
