import * as T from 'three';
import {dayOfYear,declEot,sunAt,solarHour,rowGap} from './sun.js';
import {parseNum,totals,money} from './quote.js';
import {design,report,DEFAULTS,NEED} from './pump.js';
import {parseLatLon,parseKml,kmzText,toMetres} from './kml.js';
const $=id=>document.getElementById(id);
const TYPES={wall:['جدار',3,3,.2,'#d9d2c5','build'],door:['باب',1,2.1,.25,'#7a4b2a','build'],ddoor:['باب مزدوج',1.8,2.2,.25,'#7a4b2a','build'],gate:['باب مستودع',3.5,3,.25,'#8a949c','build'],gdoor:['باب زجاج',1,2.2,.25,'#9aa7b0','build'],gdoor2:['باب زجاج مزدوج',1.8,2.2,.25,'#9aa7b0','build'],window:['شباك',1.2,1,.25,'#7ec8e3','build'],bwindow:['شباك كبير',2.4,1.4,.25,'#7ec8e3','build'],roof:['سقف',6,.2,5,'#b05a43','build'],
roomkit:['غرفة بجدران قابلة للتعديل',4,3,4,'#d9d2c5','ready'],room:['غرفة جاهزة (كتلة)',4,3,4,'#e3d3b5','ready'],house:['بيت (كتلة)',8,3.2,6,'#eadfc8','ready'],
hangar:['هنجر',10,4,15,'#8d99a3','steel'],column:['عمود حديد',.2,3,.2,'#55636e','steel'],beam:['جسر حديد',4,.2,.1,'#55636e','steel'],
solar:['ألواح شمسية',4.6,.8,2.28,'#173a6b','out'],tree:['شجرة',2.5,3.5,2.5,'#4f8a3c','out'],palm:['نخلة',3,5,3,'#3f7d34','out'],fence:['سور حديد',5,1.5,.08,'#3c444b','out'],blockfence:['سور مبني',5,2.5,.2,'#c8b08a','out'],
bed:['سرير مزدوج',1.8,.9,2.1,'#9a86b8','home'],sbed:['سرير مفرد',1,.9,2,'#7d9ac4','home'],bunk:['سرير طابقين',1,1.7,2,'#8d6748','home'],chair:['كرسي',.45,.9,.45,'#a56b3f','home'],ochair:['كرسي مكتب',.6,1,.6,'#333a42','home'],armchair:['كرسي كنب',.9,.9,.85,'#5f8a72','home'],stool:['كرسي بدون ظهر',.4,.5,.4,'#a56b3f','home'],sofa:['كنب ثلاثي',2.2,.85,.9,'#5f8a72','home'],table:['طاولة',1.6,.75,.8,'#8d6748','home'],itable:['طاولة حديد',1.4,.75,.7,'#4b545c','home'],gtable:['طاولة زجاج',1.4,.75,.8,'#b8c2c9','home'],wgtable:['طاولة خشب وزجاج',1.6,.75,.9,'#8d6748','home'],cup:['دولاب',1.8,2.2,.6,'#a9876a','home'],
srect:['مربع / مستطيل',2,.02,2,'#e8b45a','draw'],scircle:['دائرة',2,.02,2,'#e8b45a','draw'],box3:['مكعب',1,1,1,'#7fa7c9','draw'],cylin:['أسطوانة',1,1.5,1,'#7fa7c9','draw'],sphere:['كرة',1.5,1.5,1.5,'#7fa7c9','draw'],cone:['مخروط',1.5,1.8,1.5,'#7fa7c9','draw'],dome:['قبة',4,2,4,'#cdb98f','draw'],pyramid:['هرم',2,1.6,2,'#cdb98f','draw'],poly:['شكل حر',1,.02,1,'#e8b45a','hidden'],
chair2:['كرسي مزدوج',1.15,.9,.55,'#2f6f8f','home'],chair3:['كرسي ثلاثي',1.7,.9,.55,'#2f6f8f','home'],
farm:['حدود المزرعة',1,.02,1,'#2e7d32','hidden'],well:['بئر',1.2,.8,1.2,'#8a8f94','farm'],pump:['مضخة سطحية',1,.6,.6,'#c0392b','farm'],tank:['خزان ماء',4,3,4,'#d7dde2','farm'],vfd:['لوحة تحكم وإنفرتر',.9,1.7,.45,'#d8a31a','farm'],filter:['فلتر ري',1,1.1,.5,'#2e7d9a','farm'],valve:['محبس',.5,.6,.5,'#c0392b','farm'],sprinkler:['رشاش',12,.8,12,'#2196d3','farm'],pivot:['ري محوري',60,3,60,'#7f8c8d','farm'],plot:['قطعة زراعية',20,.04,15,'#7cae4a','farm'],palmrow:['صف نخيل',3,5,3,'#3f7d34','farm'],treerow:['صف أشجار',2.5,3,2.5,'#4f8a3c','farm'],
rack:['رف مستودع',2.7,3,1,'#2f6db5','store'],pallet:['طبلية',1.2,.15,1,'#b98a4e','store'],box:['صندوق',.6,.6,.6,'#c9a06a','store']};
const CATS={draw:'رسم ومجسمات',build:'جدران وفتحات',ready:'غرف وبيوت',steel:'هناجر وحديد',out:'خارجي وشمسي',farm:'المزرعة',home:'أثاث',store:'مستودع'};
const PIPES={line:['خط رسم','#333333',.03,0],main:['ماسورة رئيسية','#1565c0',.14,110],sub:['ماسورة فرعية','#00a5a0',.1,63],drip:['خط تنقيط','#222222',.05,16],cable:['كيبل كهرباء','#e53935',.06,0]};
const DRAW={rect:'رسم مستطيل',circle:'رسم دائرة',free:'رسم حر',polyg:'مضلع بالنقاط'};
const HSTYLE={gable:'هنجر جملون',mono:'هنجر مائل (ميل واحد)',flat:'هنجر مربع (سقف مسطح)'};
const ROOFS={gable:'سقف جملون',mono:'سقف مائل',flat:'سقف مسطح'};
const rstyle=i=>i.rs||'gable',rrise=i=>rstyle(i)==='flat'?0:i.rise??+(i.d*(rstyle(i)==='mono'?.12:.2)).toFixed(2),rarea=i=>rstyle(i)==='gable'?2*i.w*Math.hypot(i.d/2,rrise(i)):rstyle(i)==='mono'?i.w*Math.hypot(i.d,rrise(i)):i.w*i.d;
const hstyle=i=>i.style||'gable',hrise=i=>hstyle(i)==='flat'?0:i.rise??+(i.w*(hstyle(i)==='mono'?.1:.15)).toFixed(2),roofW=i=>hstyle(i)==='gable'?2*Math.hypot(i.w/2,hrise(i)):Math.hypot(i.w,hrise(i));
const ROUND=new Set(['scircle','cylin','sphere','cone','dome']),PULL=new Set(['srect','box3','box','wall','blockfence','plot','scircle','cylin','cone','poly','pyramid','sphere','dome','column','room','house','hangar','tank']);
const SOLAR={wp:550,pw:1.13,pl:2.28,c:4,rr:2,g:1,gx:1,gapx:.5,gapz:1.5,tilt:25,base:.5,margin:.6,sw:20,sd:10};
const LIMS={wp:[50,1000],pw:[.2,3],pl:[.2,3],c:[1,40],rr:[1,8],g:[1,100],gx:[1,40],gapx:[0,20],gapz:[0,20],tilt:[0,60],base:[0,6],margin:[0,10],sw:[0,500],sd:[0,500]},INTS=['c','rr','g','gx'],MAXP=2000;
const pe=i=>i.ori==='land'?{w:i.pl,l:i.pw}:{w:i.pw,l:i.pl};
const MOUNTS={ground:['أرضي ثابت',{base:.5,flush:false}],roof:['سقف مسطح (حامل مائل)',{base:.15,flush:false}],flush:['ملاصق للسقف المائل',{base:0,flush:true}],canopy:['مظلة سيارات / هنجر مرتفع',{base:2.4,flush:false}]};
function autoTilt(mt){const l=Math.abs(site().lat),a=Math.max(10,Math.min(30,Math.round(l)));return mt==='roof'?Math.min(a,15):mt==='canopy'?Math.min(a,10):a}
function solarDims(i){const P=pe(i);const gw=i.c*P.w+(i.c-1)*.02,sl=i.rr*P.l+(i.rr-1)*.02,t=i.tilt*Math.PI/180,gd=sl*Math.cos(t),rise=sl*Math.sin(t),nx=Math.min(i.gx,i.g),nz=Math.ceil(i.g/nx),W=nx*gw+(nx-1)*i.gapx,D=nz*gd+(nz-1)*i.gapz,sW=W+2*i.margin,sD=D+2*i.margin,panels=i.c*i.rr*i.g;
 const fx=Math.max(0,Math.floor((i.sw-2*i.margin+i.gapx)/(gw+i.gapx)+1e-9)),fz=Math.max(0,Math.floor((i.sd-2*i.margin+i.gapz)/(gd+i.gapz)+1e-9));
 return{gw,sl,gd,rise,nx,nz,W,D,sW,sD,panels,glass:panels*P.w*P.l,foot:gw*gd*i.g,need:sW*sD,fx,fz}}
// convert panels saved by the older version (each old row was a separate table)
function upgrade(i){if(i.t==='solar'&&i.wp===undefined)i.wp=SOLAR.wp;if(i.t==='solar'&&i.c===undefined){Object.assign(i,{...SOLAR,c:i.n,rr:1,g:i.r,gx:1,gapz:i.gap??1,tilt:i.tilt??25,base:.4,margin:0});delete i.n;delete i.r;delete i.gap}return i}
const perim=p=>plen([...p,p[0]]),areaText=a=>`${a.toLocaleString('en-US',{maximumFractionDigits:1})} م² = ${(a/10000).toFixed(3)} هكتار = ${(a/1000).toFixed(2)} دونم`;
const ISROW=t=>t==='palmrow'||t==='treerow';
const plen=p=>p.reduce((a,q,i)=>i?a+Math.hypot(q[0]-p[i-1][0],q[1]-p[i-1][1]):0,0);
const label=i=>i.t==='pipe'?PIPES[i.k][0]:i.t==='hangar'?HSTYLE[hstyle(i)]:i.t==='roof'?ROOFS[rstyle(i)]:TYPES[i.t][0];
const OPEN=new Set(['gdoor','gdoor2','door','ddoor','gate','window','bwindow']),WALLS=new Set(['wall','blockfence']),PW=1.13,PL=2.28
const multi=new Set();let multiMode=false,snapOn=true,mark=null,hover=null,lastTyped=null;
function isOn(i){return i===sel||multi.has(i.id)}
const picked=()=>sel?[sel]:S.items.filter(i=>multi.has(i.id));
let S={W:10,D:8,items:[]},sel=null,top=false,hist=[],nid=1;
const R=new T.WebGLRenderer({canvas:$('c'),antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,2));
const scene=new T.Scene();scene.background=new T.Color('#e9eef2');
const hemi=new T.HemisphereLight(0xffffff,0x777066,2);scene.add(hemi);const dl=new T.DirectionalLight(0xffffff,1);dl.position.set(5,12,7);scene.add(dl,dl.target);R.shadowMap.type=T.PCFShadowMap;
const SITE={lat:24.7136,lon:46.6753,tz:3,north:0};let shade=false,sunNow=null;
const pc=new T.PerspectiveCamera(45,1,.5,60000),oc=new T.OrthographicCamera(-1,1,1,-1,.1,1000);
let cam={th:.7,ph:.9,r:18,x:0,z:0};
const floor=new T.Group(),objs=new T.Group();scene.add(floor,objs);
const clear=g=>{g.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});g.clear()};
function cube(g,w,h,d,x,y,z,col){const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshLambertMaterial({color:col}));m.position.set(x,y,z);m.add(new T.LineSegments(new T.EdgesGeometry(m.geometry),new T.LineBasicMaterial({color:0x333333})));g.add(m);return m}

function cyl(g,r1,r2,h,x,y,z,col){const m=new T.Mesh(new T.CylinderGeometry(r1,r2,h,12),new T.MeshLambertMaterial({color:col}));m.position.set(x,y,z);g.add(m);return m}
function glass(m,o){m.material.transparent=true;m.material.opacity=o;return m}
const rad=a=>a*Math.PI/180;
// openings of doors/windows that lie on this wall, in wall-local coordinates
function holes(wl){const c=Math.cos(rad(wl.a)),sn=Math.sin(rad(wl.a)),out=[];for(const o of S.items){if(!OPEN.has(o.t))continue;const dx=o.x-wl.x,dz=o.z-wl.z,u=dx*c+dz*sn,v=-dx*sn+dz*c;
 if(Math.abs(v)>wl.d/2+.15||Math.abs(Math.sin(rad(o.a-wl.a)))>.1)continue;const x0=Math.max(-wl.w/2,u-o.w/2),x1=Math.min(wl.w/2,u+o.w/2),y0=Math.max(0,(o.y||0)-(wl.y||0)),y1=Math.min(wl.h,(o.y||0)-(wl.y||0)+o.h);if(x1-x0>.01&&y1-y0>.01)out.push({x0,x1,y0,y1})}return out}
function wallShape(g,it,c){const hs=holes(it),xs=[...new Set([-it.w/2,it.w/2,...hs.flatMap(q=>[q.x0,q.x1])])].sort((a,b)=>a-b);
 for(let i=0;i<xs.length-1;i++){const a=xs[i],b=xs[i+1],m=(a+b)/2;if(b-a<.001)continue;let y=0;const cut=hs.filter(q=>q.x0<m&&q.x1>m).sort((p,q)=>p.y0-q.y0);
  const seg=(p,q)=>{if(q-p>.001)cube(g,b-a,q-p,it.d,m,(p+q)/2,0,c)};for(const q of cut){seg(y,q.y0);y=Math.max(y,q.y1)}seg(y,it.h)}}
function openShape(g,it,c){const{w,h,d,t}=it,f=.07,win=t.endsWith('window');
 cube(g,f,h,d,-w/2+f/2,h/2,0,c);cube(g,f,h,d,w/2-f/2,h/2,0,c);cube(g,w,f,d,0,h-f/2,0,c);
 if(win){cube(g,w,f,d,0,f/2,0,c);glass(cube(g,w-2*f,h-2*f,.03,0,h/2,0,'#8fd3ee'),.4);cube(g,.05,h,.06,0,h/2,0,c)}
 else if(t.startsWith('gdoor')){const n=t==='gdoor2'?2:1,lw=(w-2*f)/n,lh=h-f;for(let i=0;i<n;i++){const x=-w/2+f+lw*(i+.5),side=n===2&&i===1?-1:1;glass(cube(g,lw-.1,lh-.1,.03,x,lh/2,0,'#a9dcec'),.35);for(const e of[-1,1])cube(g,.05,lh,.06,x+e*(lw/2-.035),lh/2,0,c);for(const y of[.04,lh-.04])cube(g,lw-.02,.07,.06,x,y,0,c);for(const z of[-.08,.08])cube(g,.035,.5,.035,x+side*(lw/2-.16),h*.48,z,'#e8eef2')}}
 else if(t==='gate'){for(let y=.15;y<h-f;y+=.3)cube(g,w-2*f,.27,.05,0,y,0,c)}
 else{const n=t==='ddoor'?2:1,lw=(w-2*f)/n;for(let i=0;i<n;i++){const x=-w/2+f+lw*(i+.5);cube(g,lw-.02,h-f,.06,x,(h-f)/2,0,c);cube(g,.05,.12,.12,x+(i?-1:1)*(lw/2-.12),h*.48,0,'#d8c27a')}}}
function block(g,it,c){const{w,h,d,t}=it;cube(g,w,h,d,0,h/2,0,c);cube(g,w+.2,.18,d+.2,0,h+.09,0,'#a8553f');
 cube(g,.9,2.1,.04,t==='house'?0:-w/4,1.05,d/2+.02,'#7a4b2a');for(const x of t==='house'?[-w*.3,w*.3]:[w/4]){cube(g,1.1,.9,.04,x,1.55,d/2+.02,'#7ec8e3');cube(g,1.1,.9,.04,x,1.55,-d/2-.02,'#7ec8e3')}
 for(const x of[-w/2-.02,w/2+.02])cube(g,.04,.9,1.1,x,1.55,0,'#7ec8e3')}
function bar(g,p,q,k,c){const v=new T.Vector3(...q).sub(new T.Vector3(...p)),m=cube(g,v.length(),k,k,0,0,0,c);m.position.set((p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2);m.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),v.normalize());return m}
function hangarShape(g,it,c){const{w,h,d}=it,st=hstyle(it),rise=hrise(it),n=Math.max(1,Math.ceil(d/5)),hr=st==='mono'?h+rise:h;
 for(let i=0;i<=n;i++){const z=-d/2+d*i/n;cube(g,.2,h,.2,-w/2,h/2,z,c);cube(g,.2,hr,.2,w/2,hr/2,z,c);bar(g,[-w/2,h,z],[w/2,h,z],st==='flat'?.16:.08,c);
  if(st==='gable'){bar(g,[-w/2,h,z],[0,h+rise,z],.14,c);bar(g,[0,h+rise,z],[w/2,h,z],.14,c)}else if(st==='mono'){bar(g,[-w/2,h,z],[w/2,hr,z],.14,c);cube(g,.1,rise,.1,w/2,h+rise/2,z,c)}}
 for(const[x,y]of st==='gable'?[[-w/2,h],[0,h+rise],[w/2,h]]:[[-w/2,h],[0,(h+hr)/2],[w/2,hr]])cube(g,.12,.12,d,x,y,0,c);
 const zinc=it.zinc!==false,zc=it===sel?'#ffb566':'#b4bec6';
 for(const[x0,y0,x1,y1]of st==='gable'?[[-w/2,h,0,h+rise],[0,h+rise,w/2,h]]:[[-w/2,h,w/2,hr]]){const L=Math.hypot(x1-x0,y1-y0),sheet=new T.Group();sheet.position.set((x0+x1)/2,(y0+y1)/2+.1,0);sheet.rotation.z=Math.atan2(y1-y0,x1-x0);const m=cube(sheet,L,.04,d+.3,0,0,0,zc);
  if(zinc){const k=Math.min(80,Math.floor((d+.3)/.5));for(let i=0;i<=k;i++)cube(sheet,L,.05,.07,0,.035,-(d+.3)/2+(d+.3)*i/k,'#d5dde3')}else{glass(m,.25);m.userData.soft=true}g.add(sheet)}
 if(it.sides){const sh=(sw,sd,x,z)=>cube(g,sw,h,sd,x,h/2,z,zc);sh(.04,d,-w/2-.12,0);cube(g,.04,hr,d,w/2+.12,hr/2,0,zc);sh(w,.04,0,-d/2-.12);const door=Math.min(4,w*.6),side=(w-door)/2;for(const x of[-1,1])sh(side,.04,x*(door+side)/2,d/2+.12)}}
function solarShape(g,it,c){const P=pe(it),m=solarDims(it),tl=rad(it.tilt),lite=m.panels>300;
 for(let j=0;j<it.g;j++){const x0=-m.W/2+(j%m.nx)*(m.gw+it.gapx),z=-m.D/2+Math.floor(j/m.nx)*(m.gd+it.gapz)+m.gd/2,table=new T.Group();table.position.set(x0+m.gw/2,it.base+m.rise/2,z);table.rotation.x=tl;
  for(let i=0;i<it.c;i++)for(let k=0;k<it.rr;k++){const x=-m.gw/2+i*(P.w+.02)+P.w/2,pz=-m.sl/2+k*(P.l+.02)+P.l/2;cube(table,P.w,.04,P.l,x,0,pz,c);if(!lite)for(const f of[-.25,0,.25])cube(table,P.w,.005,.012,x,.025,pz+f*P.l,'#9fb3c8')}g.add(table);
  const posts=it.flush?0:Math.max(2,Math.ceil(m.gw/3)+1);for(let i=0;i<posts;i++){const x=x0+.12+(m.gw-.24)*i/(posts-1),zf=z+m.gd/2-.04,zb=z-m.gd/2+.04;if(it.base>.01)cube(g,.07,it.base,.07,x,it.base/2,zf,'#7c858c');cube(g,.07,it.base+m.rise+.01,.07,x,(it.base+m.rise)/2,zb,'#7c858c');bar(g,[x,it.base,zf],[x,it.base+m.rise,zb],.06,'#7c858c')}}
 if(it===sel){const e=new T.LineSegments(new T.EdgesGeometry(new T.PlaneGeometry(m.sW,m.sD)),new T.LineBasicMaterial({color:0xd35400}));e.rotation.x=-Math.PI/2;e.position.y=.04;g.add(e)}}
function roofShape(g,it,c){const{w,h,d}=it,st=rstyle(it),r=rrise(it);
 if(st==='flat'){cube(g,w,h,d,0,h/2,0,c);cube(g,w,.1,.08,0,h+.05,-d/2+.04,c);cube(g,w,.1,.08,0,h+.05,d/2-.04,c);cube(g,.08,.1,d-.16,-w/2+.04,h+.05,0,c);cube(g,.08,.1,d-.16,w/2-.04,h+.05,0,c);return}
 const pl=(z0,y0,z1,y1)=>{const L=Math.hypot(z1-z0,y1-y0),q=new T.Group();q.position.set(0,(y0+y1)/2+h/2,(z0+z1)/2);q.rotation.x=-Math.atan2(y1-y0,z1-z0);cube(q,w,h,L,0,0,0,c);g.add(q)};
 if(st==='gable'){pl(-d/2,0,0,r);pl(0,r,d/2,0);cube(g,w+.04,.06,.22,0,r+h*.95,0,'#8c4535');
  if(it.gab){const ov=.3,zb=Math.max(.1,d/2-ov),yb=r*(1-zb/(d/2)),V=(a,b)=>new T.Vector2(a,b),geo=new T.ExtrudeGeometry(new T.Shape([V(-zb,0),V(zb,0),V(zb,yb),V(0,r),V(-zb,yb)]),{depth:.2,bevelEnabled:false});geo.translate(0,0,-.1);geo.rotateY(-Math.PI/2);for(const sx of[-1,1]){const m=solid(g,geo.clone(),'#d8d2c4');m.position.x=sx*Math.max(0,w/2-ov)}}}else pl(-d/2,0,d/2,r)}
function legs(g,w,d,h,c,k=.05){for(const x of[-1,1])for(const z of[-1,1])cube(g,k,h,k,x*(w/2-k/2),h/2,z*(d/2-k/2),c)}
function bedShape(g,w,d,y,c){cube(g,w,.25,d,0,y+.27,0,'#6e4f38');cube(g,w-.06,.2,d-.06,0,y+.5,0,'#f1ede4');cube(g,w-.04,.06,d*.62,0,y+.62,d*.18,c);
 const n=w>1.4?2:1;for(let i=0;i<n;i++)cube(g,w/n-.2,.12,.35,-w/2+w/n*(i+.5),y+.66,-d/2+.28,'#ffffff')}
const thick=()=>Math.max(1,Math.max(S.W,S.D)/40);
function pipeShape(g,p,c,r,k){const R2=r*thick(),y=k==='cable'?.35:k==='drip'?.08:.18;p.forEach((q,i)=>{cyl(g,R2*1.3,R2*1.3,R2*2.6,q[0],y,q[1],c);if(i)bar(g,[p[i-1][0],y,p[i-1][1]],[q[0],y,q[1]],R2*1.6,c)})}
function flat(g,r,y,c,o){const m=new T.Mesh(new T.CircleGeometry(r,48),new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,side:T.DoubleSide,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=y;m.userData.soft=true;g.add(m)}
function farmShape(g,it,c){const{w,h,d,t}=it;
 if(t==='well'){cyl(g,w/2,w/2,h,0,h/2,0,c);cyl(g,w*.36,w*.36,.02,0,h+.01,0,'#1b4f72');cyl(g,.09,.09,.8,0,h+.4,0,'#1565c0')}
 else if(t==='pump'){cube(g,w,.1,d,0,.05,0,'#555555');cube(g,w*.45,h*.6,d*.6,-w*.2,h*.45,0,c);cube(g,w*.35,h*.75,d*.75,w*.22,h*.5,0,'#37607a')}
 else if(t==='tank'){cyl(g,w/2,w/2,h,0,h/2,0,c);cyl(g,w*.1,w/2,h*.12,0,h*1.06,0,'#9aa5ad');if(it.y>0)for(const x of[-1,1])for(const z of[-1,1])cube(g,.15,it.y,.15,x*w*.3,-it.y/2,z*w*.3,'#55636e')}
 else if(t==='vfd'){cube(g,w,h,d,0,h/2,0,c);cube(g,w*.5,.2,.02,0,h*.72,d/2+.02,'#222222')}
 else if(t==='filter'){for(const x of[-w*.25,w*.25])cyl(g,w*.2,w*.2,h,x,h/2,0,c);bar(g,[-w/2,h*.5,0],[w/2,h*.5,0],.1,'#1565c0')}
 else if(t==='valve'){bar(g,[-w/2,.2,0],[w/2,.2,0],.18,'#1565c0');cube(g,w*.4,.25,d*.4,0,.2,0,c);cyl(g,.03,.03,h-.2,0,(h+.2)/2,0,'#444444');cyl(g,w*.4,w*.4,.05,0,h,0,c)}
 else if(t==='sprinkler'){cyl(g,.06,.06,h,0,h/2,0,'#444444');cyl(g,.18,.18,.14,0,h,0,c);flat(g,w/2,.06,c,.2)}
 else if(t==='pivot'){const r=w/2,k=Math.max(1,Math.ceil(r/15));flat(g,r,.05,'#4caf50',.3);cyl(g,.2,.8,h,0,h/2,0,c);bar(g,[0,h,0],[r,h,0],.3,c);for(let i=1;i<=k;i++){const x=r*i/k;for(const z of[-1.2,1.2])bar(g,[x,h,0],[x,0,z],.2,c)}}
 else if(t==='plot'){cube(g,w,h,d,0,h/2,0,c);const n=Math.min(30,Math.floor(d));for(let i=1;i<n;i++)cube(g,w*.96,.02,.15,0,h+.02,-d/2+d*i/n,'#4e7a2a')}}
const FARM=new Set(['well','pump','tank','vfd','filter','valve','sprinkler','pivot','plot']);
function solid(g,geo,col){const m=new T.Mesh(geo,new T.MeshLambertMaterial({color:col,side:T.DoubleSide}));m.add(new T.LineSegments(new T.EdgesGeometry(geo,25),new T.LineBasicMaterial({color:0x333333})));g.add(m);return m}
function drawShape(g,it,c){const{w,h,d,t}=it;
 if(t==='srect'||t==='box3')return cube(g,w,h,d,0,h/2,0,c);
 if(t==='poly'){const sh=new T.Shape(it.pts.map(p=>new T.Vector2(p[0],-p[1]))),geo=new T.ExtrudeGeometry(sh,{depth:Math.max(.02,h),bevelEnabled:false});geo.rotateX(-Math.PI/2);return solid(g,geo,c)}
 let geo;if(t==='sphere')geo=new T.SphereGeometry(.5,32,20);else if(t==='dome')geo=new T.SphereGeometry(.5,32,12,0,Math.PI*2,0,Math.PI/2);else if(t==='cone')geo=new T.ConeGeometry(.5,1,40);else if(t==='pyramid'){geo=new T.ConeGeometry(Math.SQRT1_2,1,4);geo.rotateY(Math.PI/4)}else geo=new T.CylinderGeometry(.5,.5,1,48);
 if(t==='dome')geo.scale(w,2*h,d);else{geo.scale(w,h,d);geo.translate(0,h/2,0)}solid(g,geo,c)}
function seats(g,it,c){const{w,h,d,t}=it,n=t==='chair2'?2:3,sw=w/n,y=h*.5;for(let i=0;i<n;i++){const x=-w/2+sw*(i+.5);cube(g,sw-.05,.07,d*.85,x,y,.03,c);cube(g,sw-.07,h*.4,.05,x,h*.78,-d/2+.06,c);cube(g,.04,h*.2,.04,x,h*.57,-d/2+.06,'#555e66')}
 bar(g,[-w/2,y-.08,0],[w/2,y-.08,0],.06,'#555e66');for(const x of[-w/2+.08,w/2-.08]){cube(g,.05,y-.08,.05,x,(y-.08)/2,0,'#555e66');cube(g,.06,.04,d*.85,x,.02,0,'#555e66')}for(let i=0;i<=n;i++)cube(g,.04,.04,d*.6,-w/2+sw*i,h*.66,0,'#555e66')}
function tableShape(g,it,c){const{w,h,d,t}=it,ix=w/2-.06,iz=d/2-.06;
 if(t==='itable'){cube(g,w,.025,d,0,h-.013,0,c);for(const x of[-ix,ix]){for(const z of[-iz,iz])cube(g,.045,h-.025,.045,x,(h-.025)/2,z,'#2b3136');cube(g,.035,.035,2*iz,x,h*.2,0,'#2b3136')}cube(g,2*ix,.035,.035,0,h*.2,0,'#2b3136');for(const z of[-iz,iz])cube(g,2*ix,.06,.025,0,h-.056,z,'#2b3136')}
 else if(t==='gtable'){glass(cube(g,w,.025,d,0,h-.013,0,'#a9dcec'),.38);for(const x of[-ix,ix])for(const z of[-iz,iz]){cyl(g,.028,.028,h-.025,x,(h-.025)/2,z,c);cyl(g,.05,.05,.012,x,h-.031,z,c)}glass(cube(g,w*.72,.015,d*.65,0,h*.3,0,'#a9dcec'),.3);for(const z of[-iz,iz])bar(g,[-ix,h*.3,z],[ix,h*.3,z],.025,c)}
 else{const r=Math.min(w,d)*.16;for(const z of[-1,1])cube(g,w,.05,r,0,h-.025,z*(d/2-r/2),c);for(const x of[-1,1])cube(g,r,.05,d-2*r,x*(w/2-r/2),h-.025,0,c);glass(cube(g,w-2*r,.018,d-2*r,0,h-.012,0,'#a9dcec'),.38);for(const x of[-ix,ix])for(const z of[-iz,iz])cube(g,.08,h-.05,.08,x,(h-.05)/2,z,c);cube(g,w*.8,.03,d*.6,0,h*.22,0,c)}}
function farmBounds(g,it,c){const p=it.pts,sh=new T.Shape(p.map(q=>new T.Vector2(q[0],-q[1]))),geo=new T.ShapeGeometry(sh);geo.rotateX(-Math.PI/2);const m=new T.Mesh(geo,new T.MeshBasicMaterial({color:c,transparent:true,opacity:.14,side:T.DoubleSide,depthWrite:false}));m.position.y=.015;m.userData.soft=true;g.add(m);
 const k=thick();p.forEach((a,i)=>{const b=p[(i+1)%p.length];bar(g,[a[0],.05,a[1]],[b[0],.05,b[1]],.12*k,c);cyl(g,.14*k,.14*k,.2*k,a[0],.1*k,a[1],c);
  if(it.fence){const len=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.min(150,Math.ceil(len/3)));for(let j=0;j<n;j++)cube(g,.1,1.5,.1,a[0]+(b[0]-a[0])*j/n,.75,a[1]+(b[1]-a[1])*j/n,'#4a545c');for(const y of[.7,1.4])bar(g,[a[0],y,a[1]],[b[0],y,b[1]],.05,'#4a545c')}})}
function shape(g,it,c){const{w,h,d,t}=it;
 if(t==='farm')return farmBounds(g,it,c);
 if(t==='itable'||t==='gtable'||t==='wgtable')return tableShape(g,it,c);
 if(['srect','scircle','box3','cylin','sphere','cone','dome','pyramid','poly'].includes(t))return drawShape(g,it,c);
 if(t==='chair2'||t==='chair3')return seats(g,it,c);
 if(FARM.has(t))return farmShape(g,it,c);
 if(ISROW(t)){for(let i=0;i<it.n;i++){const one=new T.Group();shape(one,{t:t==='palmrow'?'palm':'tree',w,h,d},c);one.position.x=(i-(it.n-1)/2)*it.gap;g.add(one)}return}
 if(WALLS.has(t))wallShape(g,it,c);else if(OPEN.has(t))openShape(g,it,c);
 else if(t==='room'||t==='house')block(g,it,c);else if(t==='hangar')hangarShape(g,it,c);else if(t==='roof')roofShape(g,it,c);else if(t==='solar')solarShape(g,it,c);
 else if(t==='column'){cube(g,w,h,.03,0,h/2,-d/2+.015,c);cube(g,w,h,.03,0,h/2,d/2-.015,c);cube(g,.03,h,d,0,h/2,0,c);cube(g,w+.15,.03,d+.15,0,.015,0,c)}
 else if(t==='beam'){cube(g,w,.025,d,0,h-.012,0,c);cube(g,w,.025,d,0,.012,0,c);cube(g,w,h,.02,0,h/2,0,c)}
 else if(t==='tree'){cyl(g,w*.06,w*.08,h*.45,0,h*.225,0,'#7a5535');const m=new T.Mesh(new T.IcosahedronGeometry(.5,1),new T.MeshLambertMaterial({color:c,flatShading:true}));m.scale.set(w,h*.65,d);m.position.y=h*.675;g.add(m)}
 else if(t==='palm'){cyl(g,.13,.2,h*.85,0,h*.425,0,'#8a6238');for(let i=0;i<8;i++){const a=i*Math.PI/4;bar(g,[0,h*.85,0],[Math.cos(a)*w*.28,h,Math.sin(a)*d*.28],.1,c);bar(g,[Math.cos(a)*w*.28,h,Math.sin(a)*d*.28],[Math.cos(a)*w/2,h*.8,Math.sin(a)*d/2],.07,c)}}
 else if(t==='fence'){const n=Math.max(1,Math.ceil(w/2));for(let i=0;i<=n;i++)cube(g,.08,h,.08,-w/2+w*i/n,h/2,0,c);for(const y of[h*.2,h*.9])cube(g,w,.05,.04,0,y,0,c);for(let x=-w/2+.15;x<w/2;x+=.15)cube(g,.025,h*.85,.025,x,h*.5,0,c)}
 else if(t==='bed'||t==='sbed'){bedShape(g,w,d,0,c);cube(g,w,h,.08,0,h/2,-d/2+.04,'#6e4f38')}
 else if(t==='bunk'){legs(g,w,d,h,'#6e4f38',.07);bedShape(g,w,d,0,c);bedShape(g,w,d,h-.75,c)}
 else if(t==='chair'){const s=h*.5;legs(g,w,d,s,c);cube(g,w,.06,d,0,s,0,c);cube(g,w,h-s,.05,0,(h+s)/2,-d/2+.025,c)}
 else if(t==='stool'){legs(g,w,d,h-.06,c);cube(g,w,.06,d,0,h-.03,0,c)}
 else if(t==='ochair'){cyl(g,.04,.04,h*.4,0,h*.25,0,'#888888');cube(g,w,.05,.07,0,.05,0,c);cube(g,.07,.05,d,0,.05,0,c);cube(g,w*.85,.09,d*.85,0,h*.47,0,c);cube(g,w*.75,h*.48,.08,0,h*.76,-d*.38,c)}
 else if(t==='sofa'||t==='armchair'){cube(g,w,h*.45,d,0,h*.225,0,c);cube(g,w,h*.55,d*.25,0,h*.72,-d*.375,c);for(const x of[-1,1])cube(g,.18,h*.3,d*.75,x*(w/2-.09),h*.6,d*.125,c)}
 else if(t==='cup'){cube(g,w,h,d,0,h/2,0,c);cube(g,.02,h*.92,.02,0,h/2,d/2+.01,'#333333')}
 else if(t==='rack'){legs(g,w,d,h,c,.08);for(let i=1;i<=4;i++)cube(g,w,.05,d,0,h*i/4-.03,0,it===sel?c:'#e0862f')}
 else if(t==='table'){cube(g,w,.06,d,0,h-.03,0,c);legs(g,w,d,h-.06,c,.07)}
 else cube(g,w,h,d,0,h/2,0,c)}
// stick a door/window onto the nearest wall and align it
function stick(o){let best=null;for(const w of S.items){if(!WALLS.has(w.t))continue;const c=Math.cos(rad(w.a)),s=Math.sin(rad(w.a)),dx=o.x-w.x,dz=o.z-w.z;let u=dx*c+dz*s;const v=-dx*s+dz*c,m=Math.max(0,(w.w-o.w)/2);u=Math.max(-m,Math.min(m,u));
 const dist=Math.hypot(dx*c+dz*s-u,v);if(dist<.8&&(!best||dist<best.dist))best={dist,x:w.x+u*c,z:w.z+u*s,a:w.a,d:w.d}}
 if(best){o.x=best.x;o.z=best.z;o.a=best.a;o.d=best.d+.05}return !!best}
function make(t,x,z,extra){const v=TYPES[t];return{id:nid++,t,w:v[1],h:v[2],d:v[3],x,z,y:t.endsWith('window')?1:0,a:0,...extra}}
function add(t,extra){snap();
 if(t==='roomkit'){const x=cam.x,z=cam.z,m=(w,px,pz,a)=>make('wall',px,pz,{w,a});S.items.push(m(4,x,z-2,0),m(4,x,z+2,0),m(4,x-2,z,90),m(4,x+2,z,90),make('door',x-.8,z+2,{d:.25}),make('window',x+.9,z+2,{d:.25}));sel=null}
 else{sel=make(t,cam.x,cam.z,t==='solar'?{...SOLAR}:ISROW(t)?{n:10,gap:t==='palmrow'?8:4}:{...extra});
  if(OPEN.has(t)){const walls=S.items.filter(i=>WALLS.has(i.t)),dist=w=>Math.hypot(w.x-cam.x,w.z-cam.z);if(walls.length){const w=walls.sort((a,b)=>dist(a)-dist(b))[0];sel.x=w.x;sel.z=w.z;stick(sel)}}
  S.items.push(sel)}
 save();build()}
const roofY=()=>{const w=S.items.filter(i=>i.t==='wall');return w.length?+Math.max(...w.map(i=>(i.y||0)+i.h)).toFixed(2):2.8};
function roofPanels(r){
 const c=site(),st=rstyle(r),H=r.h,Rz=rrise(r),tgt=c.lat>=0?180:0,ang=(a,b)=>Math.abs(((a-b)%360+540)%360-180),n2=v=>+v.toFixed(3);
 const mk=ori=>{ const base={...SOLAR,ori,id:nid++,t:'solar',color:TYPES.solar[4],w:1,h:1,d:1};let it,note='';
 if(st==='flat'){
  const a=((tgt-180+c.north)%360+360)%360,da=((a-r.a)%360+360)%360,r0=da<1||Math.abs(da-180)<1,r9=Math.abs(da-90)<1||Math.abs(da-270)<1,e=.5,m0=Math.min(r.w,r.d)-2*e;
  it={...base,mt:'roof',a,x:r.x,z:r.z,y:n2(r.y+H+.1),tilt:15,base:.15,margin:.1,gapx:.02,gx:1,rr:1,sw:r0?r.w-2*e:r9?r.d-2*e:m0,sd:r0?r.d-2*e:r9?r.w-2*e:m0};
  if(!r0&&!r9)note=' (اتجاه الألواح مائل عن السقف فاستُعمل مستطيل أصغر)';
  it.c=Math.max(1,Math.min(40,Math.floor((it.sw-2*it.margin+.02)/(pe(it).w+.02))));
  const{decl}=declEot(dayOfYear(new Date().getFullYear(),c.lat>=0?12:6,21)),g1={...it,g:1},g=rowGap(c.lat,decl,solarDims(g1).rise,tgt,9,15);it.gapz=g.low?1.5:Math.min(20,Math.ceil(g.gap*20)/20);
  it.g=Math.floor((it.sd-2*it.margin+it.gapz)/(solarDims(g1).gd+it.gapz)+1e-9);
 }else{
  const gab=st==='gable',fd=gab?r.d/2:r.d,al=Math.atan2(Rz,fd),sl=Math.hypot(fd,Rz),azA=((180+r.a-c.north)%360+360)%360;
  const cand=gab?[{f:1,az:azA},{f:-1,az:(azA+180)%360}]:[{f:-1,az:(azA+180)%360}],best=cand.sort((p,q)=>ang(p.az,tgt)-ang(q.az,tgt))[0],f=best.f,zc=gab?f*r.d/4:0,ar=rad(r.a);
  it={...base,mt:'flush',flush:true,tilt:+(al*180/Math.PI).toFixed(1),base:0,margin:0,gapx:.02,gapz:.02,g:1,gx:1,sw:r.w,sd:fd,a:((r.a+(f>0?0:180))%360),x:n2(r.x-zc*Math.sin(ar)),z:n2(r.z+zc*Math.cos(ar))};
  const fitFlush=()=>{it.c=Math.max(1,Math.min(40,Math.floor((r.w-1+.02)/(pe(it).w+.02))));it.rr=Math.floor((sl-.6+.02)/(pe(it).l+.02))};fitFlush();
  if(ang(best.az,tgt)>90)note+=' ⚠ هذا الوجه لا يواجه الجنوب (الأفضل أن تدير السقف 90° أو 180° ثم تعيد المحاولة)';
  if(it.rr>=1){const m=solarDims(it);it.y=n2(r.y+Rz/2+H/2+H/(2*Math.cos(al))+.04-m.rise/2)}
 }
 return{it,note}};
 const A=mk('port'),B=mk('land'),cnt=o=>o.it.rr>=1&&o.it.g>=1?o.it.c*o.it.rr*o.it.g:0,pick=$('rori')?.value||'auto';
 let {it,note}=pick==='port'?A:pick==='land'?B:cnt(B)>cnt(A)?B:A;
 note+=` · رأسي ${cnt(A)} / أفقي ${cnt(B)} لوح، الوضع: ${it.ori==='land'?'أفقي':'رأسي'}`;
 if(it.g<1||it.rr<1)return toast('السقف صغير لوضع ألواح عليه');
 if(it.c*it.rr*it.g>MAXP)return toast('عدد الألواح كبير جداً');
 snap();S.items.push(it);sel=it;save();build();const m=solarDims(it),kw=m.panels*it.wp/1000;
 toast(`وُضع ${m.panels} لوح (${it.wp} واط) = ${kw.toFixed(2)} ك.و ذروة، تتجه ${panelAz(it).toFixed(0)}° (${compassName(panelAz(it))})${note}. جرّب فحص الظل من خصائص الألواح`,5000)}
function autoRoof(){
 const src=picked().filter(i=>i.t==='wall'),items=src.length?src:S.items.filter(i=>i.t==='wall');
 if(!items.length)return toast('ارسم جدراناً أولاً (أو حدّد الجدران التي تريد تسقيفها)');
 const a0=items[0].a||0,c=Math.cos(rad(a0)),s=Math.sin(rad(a0));let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9,top=0;
 for(const i of items){const ca=Math.cos(rad(i.a)),sa=Math.sin(rad(i.a));
  for(const lx of[-i.w/2,i.w/2])for(const lz of[-i.d/2,i.d/2]){const X=i.x+lx*ca-lz*sa,Z=i.z+lx*sa+lz*ca,u=X*c+Z*s,v=-X*s+Z*c;u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v)}
  top=Math.max(top,(i.y||0)+i.h)}
 const ov=.3,uw=u1-u0+2*ov,vd=v1-v0+2*ov,uc=(u0+u1)/2,vc=(v0+v1)/2,X=uc*c-vc*s,Z=uc*s+vc*c,sw=vd>uw,r2=n=>+n.toFixed(2);
 snap();const r=make('roof',r2(X),r2(Z),{y:r2(top),a:sw?(a0+90)%360:a0%360,w:r2(sw?vd:uw),d:r2(sw?uw:vd),rs:'gable',gab:true});S.items.push(r);sel=r;save();build();
 toast(`تم وضع السقف فوق ${items.length} جدار (بروز ${ov*100} سم). غيّر الشكل والميل من الخصائص`,3500)}
let cat='build';
function menu(){$('cats').replaceChildren(...Object.entries(CATS).map(([k,n])=>{const b=document.createElement('button');b.textContent=n;b.className=k===cat?'on':'';b.dataset.k=k;b.onclick=()=>{cat=k;menu()};return b}));
 $('add').replaceChildren(...Object.entries(TYPES).filter(([,v])=>v[5]===cat).map(([t,v])=>{const b=document.createElement('button');b.textContent='+ '+v[0];b.onclick=()=>add(t);return b}));
 if(cat==='farm')$('add').prepend(...Object.entries(PIPES).filter(([k])=>k!=='line').map(([k,v])=>{const b=document.createElement('button');b.textContent='✎ '+v[0];b.className='pipe';b.onclick=()=>startPath(k);return b}));if(cat==='draw')$('add').prepend(...Object.entries(DRAW).map(([k,v])=>{const b=document.createElement('button');b.textContent='✎ '+v;b.className='pipe';b.onclick=()=>startPath(k);return b}));if(cat==='steel'){const first=$('add').firstChild;first.textContent='+ '+HSTYLE.gable;first.after(...['mono','flat'].map(st=>{const b=document.createElement('button');b.textContent='+ '+HSTYLE[st];b.onclick=()=>add('hangar',{style:st});return b}))}if(cat==='build'){const rb=[...$('add').children].find(b=>b.textContent==='+ سقف');if(rb){rb.textContent='+ '+ROOFS.gable;rb.onclick=()=>add('roof',{y:roofY()})}const mk=(txt,fn,cl)=>{const b=document.createElement('button');b.textContent=txt;if(cl)b.className=cl;b.onclick=fn;return b};$('add').append(mk('+ '+ROOFS.mono,()=>add('roof',{rs:'mono',y:roofY()})),mk('+ '+ROOFS.flat,()=>add('roof',{rs:'flat',col:'#bdb7a9',y:roofY()})));$('add').prepend(mk('🏠 سقف تلقائي على الجدران',autoRoof,'on'))}if(cat==='farm'){const b=document.createElement('button');b.textContent='📐 حدود المزرعة ومساحتها';b.className='on farmbtn';b.onclick=()=>startPath('farm');$('add').prepend(b)}$('add').scrollLeft=0}
// drawing pipes and measuring: tap points on the ground
let path=null;const prev=new T.Group();scene.add(prev);
let stroke=null;
function startPath(k){$('sunbar').hidden=true;multi.clear();mark=hover=lastTyped=null;$('tlen').value=$('tang').value='';stroke=null;setPull(false);path={k,pts:[]};sel=null;top=true;$('mode').textContent='عرض 3D';build()}
function endPath(){path=null;build()}
const HINT={farm:'حدود المزرعة: اضغط على أركان الأرض بالترتيب ثم اضغط إنهاء',calib:'ضبط المقياس: اضغط على طرفي مسافة تعرف طولها الحقيقي (قرّب أولاً للدقة)',rect:'مستطيل: اضغط على ركن ثم على الركن المقابل',circle:'دائرة: اضغط على المركز ثم على طرف الدائرة',free:'رسم حر: ارسم بإصبعك أو بالماوس. أغلق الشكل عند نقطة البداية ليصبح سطحاً',polyg:'مضلع: ضع 3 نقاط أو أكثر ثم اضغط إنهاء'};
function drawPath(){typedUi();clear(prev);$('tool').hidden=!path;if(path)$('lib').classList.remove('open');if(!path)return;const m=path.k==='measure';pipeShape(prev,path.pts,m?'#ff00aa':PIPES[path.k]?.[1]||'#d35400',.07,'cable');
 if(DRAW[path.k]||path.k==='calib'||path.k==='farm'){$('tinfo').textContent=HINT[path.k]+(path.k==='farm'&&path.pts.length>2?' · المساحة '+areaText(polyArea(path.pts)):'');$('done').hidden=path.k!=='polyg'&&path.k!=='farm';$('done').textContent=path.k==='farm'?'إنهاء وحساب المساحة':'إنهاء الشكل';return}$('done').textContent='إنهاء الخط';
 $('tinfo').textContent=(m?'قياس':PIPES[path.k][0])+' · اضغط على الأرض لوضع النقاط · الطول '+plen(path.pts).toFixed(1)+' م';$('done').hidden=m}
function tapPoint(e){$('tang').value='';ray(e);const g=gp();if(!g)return;let q=[Math.round(g.x*10)/10,Math.round(g.z*10)/10];
 mark=null;if(snapOn&&!e.altKey){const s2=snapTap(e);if(s2){q=s2;mark=s2}}
 path.pts.push([...q]);if(path.k==='calib'&&path.pts.length===2){const p=path.pts,len=Math.hypot(p[1][0]-p[0][0],p[1][1]-p[0][1]);if(len<cam.r*.01){p.pop();return build()}calLen=len;path=null;build();$('creal').value='';$('cmsg').textContent=`الطول حسب المقياس الحالي: ${len.toFixed(2)} م`;$('cdlg').hidden=false;return}if((path.k==='rect'||path.k==='circle')&&path.pts.length===2)return finishTwo();build()}
function place(it){snap();if(it.t==='farm')S.items.unshift(it);else S.items.push(it);sel=it;path=null;save();build()}
function finishTwo(){const[a,b]=path.pts,dx=Math.abs(b[0]-a[0]),dz=Math.abs(b[1]-a[1]),r=Math.hypot(dx,dz);
 if(path.k==='rect'){if(dx<.1||dz<.1){path.pts.pop();return build()}place(make('srect',(a[0]+b[0])/2,(a[1]+b[1])/2,{w:+dx.toFixed(2),d:+dz.toFixed(2)}))}
 else{if(r<.1){path.pts.pop();return build()}place(make('scircle',a[0],a[1],{w:+(2*r).toFixed(2),d:+(2*r).toFixed(2)}))}}
function makePoly(pts){const xs=pts.map(p=>p[0]),zs=pts.map(p=>p[1]),x=(Math.min(...xs)+Math.max(...xs))/2,z=(Math.min(...zs)+Math.max(...zs))/2;return make('poly',x,z,{pts:pts.map(p=>[+(p[0]-x).toFixed(3),+(p[1]-z).toFixed(3)]),w:Math.max(...xs)-Math.min(...xs),d:Math.max(...zs)-Math.min(...zs)})}
const polyArea=p=>Math.abs(p.reduce((a,q,i)=>{const n=p[(i+1)%p.length];return a+q[0]*n[1]-n[0]*q[1]},0))/2;
function crosses(p){const o=(a,b,c)=>Math.sign((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])),n=p.length;for(let i=0;i<n;i++)for(let j=i+2;j<n;j++){if(!i&&j===n-1)continue;const a=p[i],b=p[(i+1)%n],c=p[j],d=p[(j+1)%n];if(o(a,b,c)*o(a,b,d)<0&&o(c,d,a)*o(c,d,b)<0)return true}return false}
function asLine(pts){const[o]=pts;return{...make('srect',o[0],o[1]),t:'pipe',k:'line',pts:pts.map(p=>[p[0]-o[0],p[1]-o[1]])}}
// freehand stroke
function strokeAdd(e){ray(e);const g=gp();if(!g)return;const q=[g.x,g.z],l=path.pts.at(-1);if(!l||Math.hypot(q[0]-l[0],q[1]-l[1])>cam.r*.008){path.pts.push(q);drawPath();draw()}}
function strokeEnd(){const{from,to}=stroke;stroke=null;const p=path.pts;if(p.length<2){path.pts=[];return build()}
 const closed=p.length>3&&Math.hypot(to.x-from.x,to.y-from.y)<30;let q=p.slice();if(closed)for(let i=0;i<10&&q.length>3&&crosses(q);i++)q.pop();if(closed&&!crosses(q)&&polyArea(q)>.05)place(makePoly(q));else place(asLine(p))}
// push / pull
let pull=false,pd=null;
function setPull(v){pull=v;$('pull').classList.toggle('on',v);$('phint').hidden=!v}
function startPull(e){ray(e);const hit=rc.intersectObjects(objs.children,true).find(h=>h.object.isMesh&&!h.object.userData.soft);if(!hit)return false;const it=owner(hit.object);if(!it||!PULL.has(it.t))return false;if(it.lock){toast('العنصر مقفل');return false}
 const n=hit.face.normal.clone().transformDirection(hit.object.matrixWorld),ang=rad(it.a),c=Math.cos(ang),sn=Math.sin(ang),lx=n.x*c+n.z*sn,lz=-n.x*sn+n.z*c;let face;
 if(Math.abs(n.y)>.35||!['srect','box3','box','wall','blockfence','plot','scircle','cylin'].includes(it.t)){if(n.y<-.9)return false;face='top'}else if(ROUND.has(it.t))face='round';else face=Math.abs(lx)>Math.abs(lz)?(lx>0?'+x':'-x'):(lz>0?'+z':'-z');
 const dir=face==='top'?new T.Vector3(0,1,0):face==='round'?new T.Vector3(n.x,0,n.z).normalize():face[1]==='x'?new T.Vector3(c,0,sn).multiplyScalar(face[0]==='+'?1:-1):new T.Vector3(-sn,0,c).multiplyScalar(face[0]==='+'?1:-1);
 const cm=view(),H=$('v').clientHeight,W=$('v').clientWidth,pr=v=>{const q=v.clone().project(cm);return[q.x*W/2,-q.y*H/2]},a=pr(hit.point),b=pr(hit.point.clone().add(dir));let vx=b[0]-a[0],vy=b[1]-a[1],len=Math.hypot(vx,vy);
 const ppm=top?H/(cam.r*.7):H/(2*Math.tan(Math.PI/8)*cam.r);if(len<ppm*.25){vx=0;vy=-1;len=ppm}else{vx/=len;vy/=len}
 sel=it;pd={it,face,dir,vx,vy,len,x:e.clientX,y:e.clientY,o:{...it},done:false};build();return true}
function movePull(e){const m=((e.clientX-pd.x)*pd.vx+(e.clientY-pd.y)*pd.vy)/pd.len,{it,o,face,dir}=pd,r=v=>Math.round(v*20)/20;if(!pd.done){if(Math.abs(e.clientX-pd.x)+Math.abs(e.clientY-pd.y)<4)return;snap();pd.done=true}
 if(face==='top'){it.h=Math.min(200,Math.max(.02,r(o.h+m)));if(it.t==='sphere')it.w=it.d=it.h;if(it.t==='dome')it.h=Math.max(.1,it.h)}
 else if(face==='round'){const v=Math.min(200,Math.max(.1,r(o.w+2*m)));it.w=it.d=v}
 else{const k=face[1]==='x'?'w':'d',v=Math.min(200,Math.max(.05,r(o[k]+m))),dm=v-o[k];it[k]=v;it.x=o.x+dir.x*dm/2;it.z=o.z+dir.z*dm/2}
 build();$('phint').textContent=face==='top'?`الارتفاع ${it.h.toFixed(2)} م`:face==='round'?`القطر ${it.w.toFixed(2)} م`:`${face[1]==='x'?'العرض':'العمق'} ${(face[1]==='x'?it.w:it.d).toFixed(2)} م`}
const PHINT='رفع/دفع: اسحب وجه الشكل. السطح العلوي للارتفاع، والجانب للمقاس';
function boq(){const n={},len={};const farms=[],sol=[];let panels=0,palms=0,trees=0,area=0,zr=0,zs=0,ra=0,kwp=0;
 for(const i of S.items){if(i.t==='pipe'){if(i.k==='line')continue;const key=PIPES[i.k][0]+(i.dia?' قطر '+i.dia+' مم':'');len[key]=(len[key]||0)+plen(i.pts);continue}
  if(i.t==='roof')ra+=rarea(i);
  if(i.t==='hangar'){if(i.zinc!==false)zr+=roofW(i)*(i.d+.3);if(i.sides)zs+=2*i.d*i.h+2*i.w*i.h-Math.min(4,i.w*.6)*i.h+(hstyle(i)==='mono'?i.d*hrise(i):0)}
  if(i.t==='farm'){farms.push(`- المساحة: ${areaText(polyArea(i.pts))}`,`- المحيط: ${perim(i.pts).toFixed(1)} م${i.fence?' (طول السور)':''}`);continue}
  if(i.t==='solar'){const m=solarDims(i);panels+=m.panels;kwp+=m.panels*(i.wp||SOLAR.wp)/1000;sol.push(`- ${i.g} مجموعة (${i.c}×${i.rr}) لوح ${i.wp||SOLAR.wp} واط ${i.pw}×${i.pl} م (${i.ori==='land'?'أفقي':'رأسي'}، ${(MOUNTS[i.mt]||['مخصص'])[0]})، ميل ${i.tilt}°: ${m.panels} لوح، السطح المطلوب ${m.need.toFixed(1)} م²`)}else if(i.t==='palm')palms++;else if(i.t==='tree')trees++;else if(i.t==='palmrow')palms+=i.n;else if(i.t==='treerow')trees+=i.n;else if(i.t==='plot')area+=i.w*i.d;
  if(!['solar','palm','tree','palmrow','treerow'].includes(i.t))n[label(i)]=(n[label(i)]||0)+1}
 const L=['جدول كميات مبدئي من الرسم',`مساحة الأرض: ${(S.W*S.D).toFixed(0)} م²`];if(area)L.push(`مساحة القطع الزراعية: ${area.toFixed(0)} م²`);if(zr)L.push(`زنك السقف: ${zr.toFixed(0)} م²`);if(ra)L.push(`مساحة الأسقف: ${ra.toFixed(1)} م²`);if(zs)L.push(`زنك الجوانب (بدون مثلثات الواجهتين): ${zs.toFixed(0)} م²`);if(panels)L.push(`الألواح الشمسية: ${panels} لوح، قدرة الحقل ${kwp.toFixed(2)} ك.و ذروة`);if(palms)L.push(`النخيل: ${palms}`);if(trees)L.push(`الأشجار: ${trees}`);
 if(farms.length)L.push('حدود المزرعة:',...farms);if(sol.length)L.push('قواعد الألواح:',...sol);const l=Object.entries(len);if(l.length)L.push('','الأطوال الأفقية (بدون الهالك والنزلات):',...l.map(([k,v])=>`- ${k}: ${v.toFixed(1)} م`));const c=Object.entries(n);if(c.length)L.push('','العناصر:',...c.map(([k,v])=>`- ${k}: ${v}`));return L.join('\n')}
function build(){if(sel)multi.clear();else for(const id of[...multi])if(!S.items.some(i=>i.id===id))multi.delete(id);clear(floor);clear(objs);const pic=S.img&&bg&&bg.tex;if(pic){const m=new T.Mesh(new T.PlaneGeometry(S.W,S.D),new T.MeshBasicMaterial({map:bg.tex,transparent:true,opacity:bg.op,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=-.01;m.renderOrder=-1;floor.add(m)}else cube(floor,S.W,.05,S.D,0,-.03,0,'#cfcac0');
 const p=[];const big=Math.max(S.W,S.D),st=big>600?50:big>200?20:big>60?5:1;for(let x=0;x<=S.W+.001;x+=st)p.push(x-S.W/2,.002,-S.D/2,x-S.W/2,.002,S.D/2);for(let z=0;z<=S.D+.001;z+=st)p.push(-S.W/2,.002,z-S.D/2,S.W/2,.002,z-S.D/2);
 const gg=new T.BufferGeometry();gg.setAttribute('position',new T.Float32BufferAttribute(p,3));if(!pic||bg.grid)floor.add(new T.LineSegments(gg,new T.LineBasicMaterial({color:0x999488})));
 for(const it of S.items){const g=new T.Group();if(it.t==='pipe')pipeShape(g,it.pts,isOn(it)?'#ff8c1a':PIPES[it.k][1],PIPES[it.k][2],it.k);else shape(g,it,isOn(it)?'#ff8c1a':it.col||TYPES[it.t][4]);
  g.position.set(it.x,it.y||0,it.z);g.rotation.y=-it.a*Math.PI/180;g.userData.it=it;objs.add(g)}
 applyShade();drawPath();panel();draw()}
function view(){const w=$('v').clientWidth,h=$('v').clientHeight;R.setSize(w,h,false);if(top){const s=cam.r*.35,a=w/h;Object.assign(oc,{left:-s*a,right:s*a,top:s,bottom:-s});oc.position.set(cam.x,100,cam.z);oc.up.set(0,0,-1);oc.lookAt(cam.x,0,cam.z);oc.updateProjectionMatrix();return oc}
 pc.aspect=w/h;pc.updateProjectionMatrix();pc.position.set(cam.x+cam.r*Math.sin(cam.ph)*Math.sin(cam.th),cam.r*Math.cos(cam.ph),cam.z+cam.r*Math.sin(cam.ph)*Math.cos(cam.th));pc.lookAt(cam.x,0,cam.z);return pc}
function draw(){const cm=view();R.render(scene,cm);drawDims(cm);uiSync()}
// dimension annotations, drawn as an SVG overlay
let dimMode=1;const DIMN=['الأبعاد: مخفية','الأبعاد: المحدد','الأبعاد: الكل'];
function dimLines(it,full){const out=[],y0=it.y||0,a=it.a*Math.PI/180,c=Math.cos(a),n=Math.sin(a),P=(x,y,z)=>[it.x+x*c-z*n,y0+y,it.z+x*n+z*c],add=(p,q,t)=>out.push([p,q,t]),m=v=>(+v.toFixed(2))+' م';
 if(it.t==='pipe'){it.pts.forEach((q,i)=>{if(i){const p=it.pts[i-1];add(P(p[0],.2,p[1]),P(q[0],.2,q[1]),m(Math.hypot(q[0]-p[0],q[1]-p[1])))}});return out}
 if(it.t==='farm'){if(full&&it.pts.length<=24)it.pts.forEach((p,i)=>{const q=it.pts[(i+1)%it.pts.length];add(P(p[0],.1,p[1]),P(q[0],.1,q[1]),m(Math.hypot(q[0]-p[0],q[1]-p[1])))});const r=cam.r*.04;add(P(-r,.1,0),P(r,.1,0),'المساحة '+Math.round(polyArea(it.pts)).toLocaleString('en-US')+' م²');return out}
 if(it.t==='poly'){if(full)it.pts.forEach((p,i)=>{if(it.pts.length>12)return;const q=it.pts[(i+1)%it.pts.length];add(P(p[0],it.h,p[1]),P(q[0],it.h,q[1]),m(Math.hypot(q[0]-p[0],q[1]-p[1])))});if(!full||it.pts.length>12){add(P(-it.w/2,0,it.d/2),P(it.w/2,0,it.d/2),m(it.w));add(P(it.w/2,0,-it.d/2),P(it.w/2,0,it.d/2),m(it.d))}if(it.h>.03){const p=it.pts[0];add(P(p[0],0,p[1]),P(p[0],it.h,p[1]),'ارتفاع '+m(it.h))}return out}
 let w=it.w,d=it.d,h=it.h,hy=0;
 if(it.t==='solar'){const k=solarDims(it);w=k.W;d=k.D;h=it.base+k.rise}
 if(ISROW(it.t))w=(it.n-1)*it.gap+it.w;
 if(it.t==='hangar'){h=it.h+hrise(it);if(hstyle(it)==='mono')add(P(w/2,0,d/2),P(w/2,h,d/2),'العالي '+m(h))}
 if(ROUND.has(it.t))add(P(-w/2,h,0),P(w/2,h,0),'قطر '+m(w));
 else{add(P(-w/2,0,d/2),P(w/2,0,d/2),m(w));if(!WALLS.has(it.t)&&!OPEN.has(it.t)&&it.t!=='fence')add(P(w/2,0,-d/2),P(w/2,0,d/2),m(d))}
 if(it.t==='hangar'&&hstyle(it)!=='gable'){add(P(-w/2,0,d/2),P(-w/2,it.h,d/2),(hstyle(it)==='mono'?'الواطي ':'ارتفاع ')+m(it.h))}else if(h>.05){const x=ROUND.has(it.t)?w/2:-w/2,z=ROUND.has(it.t)?0:d/2;add(P(x,0,z),P(x,h,z),'ارتفاع '+m(h))}
 return out}
function drawDims(cm){const W=$('v').clientWidth,H=$('v').clientHeight,list=[];
 if(path){const p=path.pts;if(path.k!=='free')p.forEach((q,i)=>{if(i)list.push([[p[i-1][0],.2,p[i-1][1]],[q[0],.2,q[1]],Math.hypot(q[0]-p[i-1][0],q[1]-p[i-1][1]).toFixed(2)+' م',true])})}
 else{if(dimMode===2){list.push([[-S.W/2,0,S.D/2],[S.W/2,0,S.D/2],'الأرض '+S.W+' م'],[[S.W/2,0,-S.D/2],[S.W/2,0,S.D/2],'الأرض '+S.D+' م']);for(const i of S.items)if(i!==sel&&list.length<250)list.push(...dimLines(i,false))}
  if(sel&&dimMode)list.push(...dimLines(sel,true).map(l=>[...l,true]))}
 const px=p=>{const v=new T.Vector3(...p);if(!top&&v.clone().applyMatrix4(cm.matrixWorldInverse).z>-.5)return null;v.project(cm);return[(v.x+1)*W/2,(1-v.y)*H/2]},NS='http://www.w3.org/2000/svg',els=[],used=[];
 const el=(t,at)=>{const e=document.createElementNS(NS,t);for(const k in at)e.setAttribute(k,at[k]);els.push(e);return e};
 // selected item first so its labels win when labels would overlap
 for(const[p,q,text,hot]of [...list].sort((a,b)=>!!b[3]-!!a[3])){const a=px(p),b=px(q);if(!a||!b||Math.hypot(a[0]-b[0],a[1]-b[1])<6)continue;const x=(a[0]+b[0])/2,y=(a[1]+b[1])/2;if(x<0||y<0||x>W||y>H||used.some(u=>Math.abs(u[0]-x)<52&&Math.abs(u[1]-y)<15))continue;used.push([x,y]);const cls=hot?'hot':'';
  if(!text.startsWith('المساحة')){el('line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],class:cls});for(const e of[a,b])el('circle',{cx:e[0],cy:e[1],r:2.5,class:cls});}el('text',{x,y:y-3,class:cls}).textContent=text}
 if(shade)compass(cm,el,W);if(mark){const p=px([mark[0],.1,mark[1]]);if(p)el('rect',{x:p[0]-6,y:p[1]-6,width:12,height:12,class:'snapmark'})}$('dim').replaceChildren(...els)}
const save=()=>{try{localStorage.setItem('room3d',JSON.stringify(S))}catch(e){}};
let redo=[];
const snap=()=>{redo=[];hist.push(JSON.stringify(S));if(hist.length>40)hist.shift()};
function panel(){const many=!sel&&multi.size>0;$('p').hidden=!sel&&!many;$('p').classList.toggle('many',many);if(many){const l=picked(),g=l[0]?.gid,one=g&&l.every(i=>i.gid===g);$('nm').textContent=(one?'مجموعة':'تحديد متعدد')+` (${l.length})`+(l.some(i=>i.lock)?' 🔒':'');$('pos').textContent='';$('mgroup').disabled=l.length<2||!!one;$('mungroup').disabled=!l.some(i=>i.gid);const lk=l.every(i=>i.lock);$('mlock').textContent=lk?'🔓 فتح القفل':'🔒 قفل';return}if(!sel)return;
 $('qlock').textContent=sel.lock?'🔓 فتح القفل':'🔒 قفل';for(const e of $('pbody').querySelectorAll('input,button:not(#sopen)'))e.disabled=!!sel.lock;for(const id of['rot','r90','del','sopen'])$(id).disabled=!!sel.lock;$('nm').textContent=label(sel)+(sel.lock?' 🔒':'');const pipe=sel.t==='pipe',row=ISROW(sel.t);$('pipef').hidden=!pipe;$('rowf').hidden=!row;const rf=sel.t==='roof',hg=sel.t==='hangar'||rf;$('hgf').hidden=!hg;if(hg){$('rpanel').style.display=rf?'':'none';$('rori').style.display=rf?'':'none';$('zroof').style.display=rf?'none':'';$('zside').style.display=rf&&rstyle(sel)!=='gable'?'none':'';if(rf){$('zside').textContent=sel.gab?'المثلثات: مملوءة':'المثلثات: مفتوحة';$('hstyle').textContent='الشكل: '+ROOFS[rstyle(sel)].replace('سقف ','');$('risel').hidden=rstyle(sel)==='flat';$('irise').value=rrise(sel)}else{$('hstyle').textContent='الشكل: '+HSTYLE[hstyle(sel)].replace('هنجر ','');$('risel').hidden=hstyle(sel)==='flat';$('irise').value=hrise(sel);$('zroof').textContent=sel.zinc===false?'السقف: شفاف':'السقف: زنك';$('zside').textContent=sel.sides?'الجوانب: زنك':'الجوانب: مفتوحة'}}$('rot').hidden=$('r90').hidden=pipe;
 if(row){$('irn').value=sel.n;$('irg').value=sel.gap}
 if(pipe){$('dims').hidden=$('sun').hidden=true;$('idia').value=sel.dia||'';$('dial').hidden=sel.k==='cable';$('plen').textContent=`الطول ${plen(sel.pts).toFixed(1)} م`;$('pos').textContent='';return}const sun=sel.t==='solar';$('dims').hidden=sun;$('sun').hidden=!sun;if(sun){const m=solarDims(sel);$('cnt').textContent=`اتجاهها ${Math.round(panelAz(sel))}° (${compassName(panelAz(sel))}) · ${m.panels} لوح · السطح المطلوب ${m.sW.toFixed(2)}×${m.sD.toFixed(2)} = ${m.need.toFixed(1)} م²`}
 $('colf').hidden=sel.t==='pipe';$('col').value=sel.col||TYPES[sel.t]?.[4]||'#888888';
 const info=sel.t==='srect'?`المساحة ${(sel.w*sel.d).toFixed(2)} م²`:sel.t==='scircle'?`المساحة ${(Math.PI*sel.w*sel.d/4).toFixed(2)} م²`:sel.t==='poly'?`المساحة ${polyArea(sel.pts).toFixed(2)} م²`:sel.t==='farm'?`المساحة ${areaText(polyArea(sel.pts))} · المحيط ${perim(sel.pts).toFixed(1)} م`:'';$('area').textContent=info;
 const isFarm=sel.t==='farm';if(isFarm){$('dims').hidden=true;$('ffence').textContent=sel.fence?'إخفاء سور الحدود':'إضافة سور حول الحدود'}$('ffence').hidden=!isFarm;
 const free=sel.t==='poly';$('iw').parentElement.hidden=$('id').parentElement.hidden=free;
 for(const k of['w','h','d','y'])$('i'+k).value=sel[k]||0;$('pos').textContent=`بعده عن اليسار ${Math.max(0,sel.x+S.W/2).toFixed(2)} م · عن الأعلى ${Math.max(0,sel.z+S.D/2).toFixed(2)} م (للمركز)`}
const rc=new T.Raycaster(),ground=new T.Plane(new T.Vector3(0,1,0),0);
function ray(e){const b=$('c').getBoundingClientRect();rc.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1),view());scene.updateMatrixWorld()}
const owner=o=>{while(o&&!o.userData.it)o=o.parent;return o?.userData.it};
function pick(){const l=rc.intersectObjects(objs.children,true).filter(h=>h.object.isMesh&&!h.object.userData.soft);return(l.find(h=>!(owner(h.object).t==='hangar'&&owner(h.object).zinc===false))||l[0])?.object}
const gp=()=>rc.ray.intersectPlane(ground,new T.Vector3());
const pts=new Map();let drag=null,moved=0,last=null,two=false;
const cv=$('c');
cv.onpointerdown=e=>{$('ctx').hidden=true;document.activeElement?.blur();cv.focus({preventScroll:true});if(e.pointerType==='mouse'&&e.button!==0){e.preventDefault();cv.setPointerCapture(e.pointerId);mpan={x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,moved:false,button:e.button};return}cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});last=null;if(pts.size>1){two=true;drag=null;pd=null;if(stroke){stroke=null;path.pts=[];drawPath()}return}moved=0;two=false;if(path){if(path.k==='free'){path.pts=[];stroke={from:{x:e.clientX,y:e.clientY},to:{x:e.clientX,y:e.clientY}};strokeAdd(e)}return}if(pull&&startPull(e))return;ray(e);const hit=pick();
 if(hit){const o=owner(hit),g=gp();if(g&&isOn(o)&&!(e.shiftKey||e.ctrlKey||e.metaKey)){const list=picked();if(list.some(i=>i.lock))toast('العنصر مقفل. افتح القفل لتحريكه');else drag={gx:g.x,gz:g.z,list:list.map(i=>[i,i.x,i.z]),done:false,snap:null}}}};
cv.onpointermove=e=>{if(e.pointerType==='mouse')mouse={clientX:e.clientX,clientY:e.clientY};if(mpan){if(!mpan.moved&&Math.hypot(e.clientX-mpan.sx,e.clientY-mpan.sy)<5)return;mpan.moved=true;pan(e.clientX-mpan.x,e.clientY-mpan.y);mpan.x=e.clientX;mpan.y=e.clientY;return draw()}const o=pts.get(e.pointerId);if(!o)return;const dx=e.clientX-o.x,dy=e.clientY-o.y;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(pts.size>1){const[a,b]=[...pts.values()],n={d:Math.hypot(a.x-b.x,a.y-b.y),x:(a.x+b.x)/2,y:(a.y+b.y)/2};if(last&&n.d>0){cam.r=Math.min(15000,Math.max(2,cam.r*last.d/n.d));pan(n.x-last.x,n.y-last.y)}last=n;return draw()}
 if(two)return;if(stroke){stroke.to={x:e.clientX,y:e.clientY};return strokeAdd(e)}if(pd)return movePull(e);moved+=Math.abs(dx)+Math.abs(dy);if(moved<6)return;
 if(drag){ray(e);const g=gp();if(!g)return;if(!drag.done){snap();drag.done=true;drag.snap=dragTargets(drag.list)}const r=v=>Math.round(v*10)/10,[f,fx,fz]=drag.list[0];let mx=r(fx+g.x-drag.gx+S.W/2)-S.W/2-fx,mz=r(fz+g.z-drag.gz+S.D/2)-S.D/2-fz;
  mark=null;if(snapOn&&!e.altKey&&!(drag.list.length===1&&OPEN.has(f.t))){const c=dragSnap(drag.snap,mx,mz);mx=c.x;mz=c.z}
  for(const[i,x0,z0]of drag.list){i.x=x0+mx;i.z=z0+mz;objs.children.find(c=>c.userData.it===i).position.set(i.x,i.y||0,i.z)}panel()}
 else if(top)pan(dx,dy);else{cam.th-=dx*.008;cam.ph=Math.min(1.5,Math.max(.1,cam.ph-dy*.008))}draw()};
function pan(dx,dy){const k=top?cam.r*.7/$('v').clientHeight:cam.r*.0016,th=top?0:cam.th;cam.x-=(dx*Math.cos(th)+dy*Math.sin(th))*k;cam.z-=(-dx*Math.sin(th)+dy*Math.cos(th))*k}
cv.onpointerup=e=>{if(mpan){const m=mpan;mpan=null;if(m.button===2&&!m.moved&&!path)openMenu(e);return}pts.delete(e.pointerId);last=null;if(pts.size||two){if(!pts.size){pd=null;stroke=null}return}if(stroke)return strokeEnd();if(pd){const p=pd;pd=null;$('phint').textContent=PHINT;if(p.done){save();build()}return}if(drag?.done){mark=null;if(drag.list.length===1&&OPEN.has(drag.list[0][0].t))stick(drag.list[0][0]);save();build()}else if(path){if(moved<6&&path.k!=='free')tapPoint(e)}else if(moved<6){ray(e);const hit=pick();tapSelect(owner(pick()),e.shiftKey||e.ctrlKey||e.metaKey);build()}drag=null};
cv.onpointercancel=e=>{mpan=null;pd=null;if(stroke){stroke=null;path.pts=[];build()}pts.delete(e.pointerId);drag=null;last=null};
menu();
for(const k of['w','h','d','y'])$('i'+k).onchange=e=>{const v=parseFloat(e.target.value);if(sel&&isFinite(v)&&v>=(k==='y'?0:.05)&&v<=2000){snap();sel[k]=v;save()}build()};
$('dims3').onclick=()=>{dimMode=(dimMode+1)%3;$('dims3').textContent=DIMN[dimMode];draw()};
$('col').onchange=e=>{if(sel){snap();sel.col=e.target.value;save();build()}};
$('pull').onclick=()=>{const v=!pull;if(path)endPath();setPull(v);$('phint').textContent=PHINT};
// solar mounting settings
const SF=Object.keys(SOLAR);
function sresult(i){const m=solarDims(i),f=v=>v.toFixed(2);return[`ألواح المجموعة الواحدة: ${i.c} × ${i.rr} = ${i.c*i.rr}`,`مجموع الألواح: ${m.panels}`,`وضع اللوح: ${i.ori==='land'?'أفقي':'رأسي'} · القاعدة: ${(MOUNTS[i.mt]||['مخصص'])[0]}`,`قدرة الحقل: ${(m.panels*(i.wp||SOLAR.wp)/1000).toFixed(2)} ك.و ذروة (${i.wp||SOLAR.wp} واط للوح)`,`مساحة الألواح نفسها: ${f(m.glass)} م²`,'',`المجموعة الواحدة: العرض ${f(m.gw)} م، طول الميل ${f(m.sl)} م`,`مسقطها على الأرض: ${f(m.gw)} × ${f(m.gd)} = ${f(m.gw*m.gd)} م²`,`ارتفاعها: من ${f(i.base)} إلى ${f(i.base+m.rise)} م`,'',`مسقط كل المجموعات: ${f(m.foot)} م²`,`ترتيبها: ${m.nz} صف، حتى ${m.nx} مجموعة في الصف`,`القاعدة مع الفراغات: ${f(m.W)} × ${f(m.D)} = ${f(m.W*m.D)} م²`,`السطح المطلوب مع هامش ${f(i.margin)} م: ${f(m.sW)} × ${f(m.sD)} = ${f(m.need)} م²`,'',
 ...(i.sw>0&&i.sd>0?[`السطح المتاح: ${f(i.sw)} × ${f(i.sd)} = ${f(i.sw*i.sd)} م²`,m.sW<=i.sw+1e-9&&m.sD<=i.sd+1e-9?'✅ الترتيب الحالي يتسع هندسياً':'❌ الترتيب الحالي لا يتسع بهذا الاتجاه',`أقصى ما يتسع: ${m.fx*m.fz} مجموعة (${m.fx} بالعرض × ${m.fz} بالعمق) = ${m.fx*m.fz*i.c*i.rr} لوح`]:[]),'','المساحة هندسية فقط: لا تشمل الظل أو العوائق أو تحمل السطح.'].join('\n')}
function sread(){const v={};for(const k of SF){let x=parseFloat($('s-'+k).value);if(!isFinite(x))return null;const[lo,hi]=LIMS[k];x=Math.min(hi,Math.max(lo,x));v[k]=INTS.includes(k)?Math.round(x):x}v.ori=$('s-ori').value;const mt=$('s-mt').value;v.mt=mt;if(mt==='flush')v.flush=true;else if(mt!=='custom'||sel?.flush===undefined)v.flush=false;return v}
function slive(){const v=sread(),over=v&&v.c*v.rr*v.g>MAXP;$('sres').textContent=!v?'أكمل كل الخانات':over?`الحد الأقصى في القاعدة الواحدة ${MAXP} لوح`:sresult(v);$('sapply').disabled=!v||over}
function sfill(v){for(const k of SF)$('s-'+k).value=v[k];$('s-ori').value=v.ori==='land'?'land':'port';$('s-mt').value=v.mt||(v.flush?'flush':'custom');slive()}
$('s-ori').onchange=slive;
$('s-mt').onchange=()=>{const mt=$('s-mt').value,P=MOUNTS[mt];if(P){$('s-base').value=P[1].base;if(mt==='roof'||mt==='canopy'||mt==='ground')$('s-tilt').value=autoTilt(mt)}slive()};
$('s-auto').onclick=()=>{$('s-tilt').value=autoTilt($('s-mt').value);slive()};
for(const k of SF)$('s-'+k).oninput=slive;
$('sopen').onclick=()=>{$('sdlg').hidden=false;sfill(sel);pcUI()};
/* ===== مكتبة الألواح ===== */
const PBASE=[{"m":"AIKO","n":"ABC Stellar (A770-GRH78Dw)","wp":770,"pw":1.303,"pl":2.465,"voc":58.72,"vmp":48.77,"isc":16.64,"imp":15.79,"kg":39.8},{"m":"Astronergy","n":"ASTRO N7 (تقريبي)","wp":625,"pw":1.134,"pl":2.382,"voc":48.8,"vmp":40.4,"isc":16.24,"imp":15.47,"kg":32.5},{"m":"Astronergy","n":"ASTRO N8 (تقريبي)","wp":700,"pw":1.303,"pl":2.384,"voc":48.6,"vmp":40.5,"isc":18.32,"imp":17.28,"kg":38},{"m":"Astronergy","n":"ASTRO N8 (تقريبي)","wp":720,"pw":1.303,"pl":2.384,"voc":49.4,"vmp":41.3,"isc":18.48,"imp":17.43,"kg":38},{"m":"Canadian Solar","n":"HiKu6 (CS6W)","wp":550,"pw":1.134,"pl":2.261,"voc":49.6,"vmp":41.6,"isc":14,"imp":13.22,"kg":27.5},{"m":"Canadian Solar","n":"TOPBiHiKu6 (CS6.2-66TB) (تقريبي)","wp":620,"pw":1.134,"pl":2.382,"voc":48.7,"vmp":40.3,"isc":16.15,"imp":15.38,"kg":32.5},{"m":"Canadian Solar","n":"TOPBiHiKu6 (CS6.2-66TB) (تقريبي)","wp":640,"pw":1.134,"pl":2.382,"voc":49.1,"vmp":40.7,"isc":16.51,"imp":15.72,"kg":32.5},{"m":"Canadian Solar","n":"TOPBiHiKu7 (CS7N)","wp":665,"pw":1.303,"pl":2.384,"voc":45.9,"vmp":38.5,"isc":18.5,"imp":17.28,"kg":37},{"m":"Canadian Solar","n":"TOPBiHiKu7 (CS7N-TB-AG) (تقريبي)","wp":700,"pw":1.303,"pl":2.384,"voc":48.6,"vmp":40.5,"isc":18.32,"imp":17.28,"kg":38},{"m":"Canadian Solar","n":"TOPBiHiKu7 (CS7N-TB-AG) (تقريبي)","wp":720,"pw":1.303,"pl":2.384,"voc":49.4,"vmp":41.3,"isc":18.48,"imp":17.43,"kg":38},{"m":"DAS Solar","n":"N-type G12 (تقريبي)","wp":710,"pw":1.303,"pl":2.384,"voc":49,"vmp":40.9,"isc":18.4,"imp":17.36,"kg":38},{"m":"GCL","n":"N-TOPCon G12 (تقريبي)","wp":720,"pw":1.303,"pl":2.384,"voc":49.4,"vmp":41.3,"isc":18.48,"imp":17.43,"kg":38},{"m":"Huasun","n":"Himalaya G12 HJT","wp":730,"pw":1.303,"pl":2.384,"voc":50.37,"vmp":42.32,"isc":18.35,"imp":17.26,"kg":36.5},{"m":"Huasun","n":"Himalaya G12 HJT","wp":750,"pw":1.303,"pl":2.384,"voc":50.77,"vmp":42.68,"isc":18.71,"imp":17.58,"kg":36.5},{"m":"JA Solar","n":"JAM54S30 (54 خلية)","wp":410,"pw":1.134,"pl":1.722,"voc":37,"vmp":31,"isc":13.9,"imp":13.2,"kg":21},{"m":"JA Solar","n":"DeepBlue 4.0 JAM54D40","wp":440,"pw":1.134,"pl":1.762,"voc":38.6,"vmp":32.4,"isc":14.3,"imp":13.58,"kg":22},{"m":"JA Solar","n":"JAM72S30 (72 خلية)","wp":545,"pw":1.134,"pl":2.279,"voc":49.5,"vmp":41.4,"isc":13.93,"imp":13.17,"kg":27.5},{"m":"JA Solar","n":"DeepBlue 4.0 (JAM72D40)","wp":580,"pw":1.134,"pl":2.278,"voc":52,"vmp":43.6,"isc":14.1,"imp":13.3,"kg":28.6},{"m":"JA Solar","n":"DeepBlue 4.0 Pro (JAM66D45) (تقريبي)","wp":630,"pw":1.134,"pl":2.382,"voc":48.9,"vmp":40.5,"isc":16.33,"imp":15.56,"kg":32.5},{"m":"JA Solar","n":"DeepBlue 4.0 Pro (JAM66D45) (تقريبي)","wp":650,"pw":1.134,"pl":2.382,"voc":49.3,"vmp":40.9,"isc":16.69,"imp":15.89,"kg":32.5},{"m":"JA Solar","n":"DeepBlue 5.0 (JAM66D46) (تقريبي)","wp":700,"pw":1.303,"pl":2.384,"voc":48.6,"vmp":40.5,"isc":18.32,"imp":17.28,"kg":38},{"m":"JA Solar","n":"DeepBlue 5.0 (JAM66D46) (تقريبي)","wp":710,"pw":1.303,"pl":2.384,"voc":49,"vmp":40.9,"isc":18.4,"imp":17.36,"kg":38},{"m":"JA Solar","n":"DeepBlue 5.0 (JAM66D46)","wp":720,"pw":1.303,"pl":2.384,"voc":49,"vmp":41.19,"isc":18.59,"imp":17.48,"kg":38},{"m":"Jinko","n":"Eagle 72 (330 W)","wp":330,"pw":0.992,"pl":1.956,"voc":46.4,"vmp":37.6,"isc":9.3,"imp":8.78,"kg":22.5},{"m":"Jinko","n":"Tiger Neo N-type 54HL4","wp":440,"pw":1.134,"pl":1.722,"voc":38.6,"vmp":32.4,"isc":14.3,"imp":13.58,"kg":21},{"m":"Jinko","n":"Tiger Pro 72HC","wp":545,"pw":1.134,"pl":2.274,"voc":49.7,"vmp":41.8,"isc":13.9,"imp":13.04,"kg":27.5},{"m":"Jinko","n":"Tiger Pro 72HC","wp":550,"pw":1.134,"pl":2.274,"voc":50,"vmp":42.1,"isc":13.95,"imp":13.07,"kg":27.5},{"m":"Jinko","n":"Tiger Neo N-type 72HL4","wp":575,"pw":1.134,"pl":2.278,"voc":51.9,"vmp":43.5,"isc":14,"imp":13.22,"kg":28},{"m":"Jinko","n":"Tiger Neo N-type 72HL4","wp":580,"pw":1.134,"pl":2.278,"voc":52.1,"vmp":43.7,"isc":14.03,"imp":13.28,"kg":28},{"m":"Jinko","n":"Tiger Neo N-type 78HL4","wp":620,"pw":1.134,"pl":2.465,"voc":56.2,"vmp":47.3,"isc":14,"imp":13.1,"kg":31},{"m":"Jinko","n":"Tiger Neo 3.0 (66 خلية) (تقريبي)","wp":650,"pw":1.134,"pl":2.382,"voc":49.3,"vmp":40.9,"isc":16.69,"imp":15.89,"kg":32.5},{"m":"Jinko","n":"Tiger Neo (JKM-66HL5-BDV)","wp":710,"pw":1.303,"pl":2.384,"voc":48.73,"vmp":40.65,"isc":18.53,"imp":17.47,"kg":37.5},{"m":"Jinko","n":"Tiger Neo N-type 66HL4 (210)","wp":715,"pw":1.303,"pl":2.384,"voc":47,"vmp":39.6,"isc":18.9,"imp":18.05,"kg":38},{"m":"Jinko","n":"Tiger Neo (JKM-66HL5-BDV)","wp":720,"pw":1.303,"pl":2.384,"voc":49.04,"vmp":40.89,"isc":18.67,"imp":17.61,"kg":37.5},{"m":"Jinko","n":"Tiger Neo (JKM-66HL5-BDV)","wp":735,"pw":1.303,"pl":2.384,"voc":49.52,"vmp":41.23,"isc":18.88,"imp":17.83,"kg":37.5},{"m":"LONGi","n":"Hi-MO 5m (LR5-72HPH)","wp":540,"pw":1.133,"pl":2.256,"voc":49.5,"vmp":41.65,"isc":13.85,"imp":12.97,"kg":27.5},{"m":"LONGi","n":"Hi-MO 6 (LR5-72HTH)","wp":580,"pw":1.134,"pl":2.278,"voc":52.4,"vmp":44,"isc":13.9,"imp":13.18,"kg":28.5},{"m":"LONGi","n":"Hi-MO 9 (LR8-66HYD)","wp":635,"pw":1.134,"pl":2.382,"voc":49.42,"vmp":40.68,"isc":16.3,"imp":15.61,"kg":32.6},{"m":"LONGi","n":"Hi-MO 9 (LR8-66HYD)","wp":650,"pw":1.134,"pl":2.382,"voc":49.72,"vmp":40.98,"isc":16.54,"imp":15.86,"kg":32.6},{"m":"LONGi","n":"Hi-MO 9 (LR7-72HYD)","wp":660,"pw":1.134,"pl":2.382,"voc":54.42,"vmp":45.07,"isc":15.3,"imp":14.65,"kg":33.5},{"m":"LONGi","n":"Hi-MO 9 (LR8-66HYD)","wp":670,"pw":1.134,"pl":2.382,"voc":50.12,"vmp":41.38,"isc":16.86,"imp":16.19,"kg":32.6},{"m":"Risen","n":"N-TOPCon 66 خلية (تقريبي)","wp":620,"pw":1.134,"pl":2.382,"voc":48.7,"vmp":40.3,"isc":16.15,"imp":15.38,"kg":32.5},{"m":"Risen","n":"Hyper-ion HJT (تقريبي)","wp":720,"pw":1.303,"pl":2.384,"voc":50.19,"vmp":42.14,"isc":18.16,"imp":17.09,"kg":37},{"m":"Risen","n":"Hyper-ion HJT (تقريبي)","wp":740,"pw":1.303,"pl":2.384,"voc":50.55,"vmp":42.5,"isc":18.51,"imp":17.41,"kg":37},{"m":"Seraphim","n":"N-TOPCon G12 (تقريبي)","wp":710,"pw":1.303,"pl":2.384,"voc":49,"vmp":40.9,"isc":18.4,"imp":17.36,"kg":38},{"m":"Suntech","n":"Ultra V (54 خلية)","wp":440,"pw":1.134,"pl":1.762,"voc":38.5,"vmp":32.3,"isc":14.2,"imp":13.6,"kg":21.5},{"m":"Suntech","n":"Ultra V (72 خلية)","wp":550,"pw":1.134,"pl":2.279,"voc":49.8,"vmp":41.7,"isc":13.9,"imp":13.2,"kg":27.5},{"m":"Suntech","n":"Ultra V Pro N-type","wp":580,"pw":1.134,"pl":2.278,"voc":52,"vmp":43.8,"isc":14.1,"imp":13.25,"kg":28.5},{"m":"Suntech","n":"Ultra V Pro (66 خلية) (تقريبي)","wp":620,"pw":1.134,"pl":2.382,"voc":48.7,"vmp":40.3,"isc":16.15,"imp":15.38,"kg":32.5},{"m":"Suntech","n":"Ultra V Pro (STP-D66/Nsh+)","wp":710,"pw":1.303,"pl":2.384,"voc":48.77,"vmp":40.48,"isc":18.48,"imp":17.54,"kg":38.5},{"m":"Suntech","n":"Ultra V Pro (STP-D66/Nsh+)","wp":730,"pw":1.303,"pl":2.384,"voc":49.57,"vmp":41.24,"isc":18.67,"imp":17.7,"kg":38.5},{"m":"Tongwei","n":"TNC 2.0 G12R (تقريبي)","wp":630,"pw":1.134,"pl":2.382,"voc":48.9,"vmp":40.5,"isc":16.33,"imp":15.56,"kg":32.5},{"m":"Tongwei","n":"TNC 2.0 G12 (تقريبي)","wp":710,"pw":1.303,"pl":2.384,"voc":49,"vmp":40.9,"isc":18.4,"imp":17.36,"kg":38},{"m":"Tongwei","n":"TNC 2.0 G12 (تقريبي)","wp":730,"pw":1.303,"pl":2.384,"voc":49.8,"vmp":41.7,"isc":18.56,"imp":17.51,"kg":38},{"m":"Trina","n":"Vertex S+ (54 خلية)","wp":440,"pw":1.134,"pl":1.762,"voc":38.7,"vmp":32.6,"isc":14.3,"imp":13.5,"kg":21.5},{"m":"Trina","n":"Vertex N (NEG19RC.20)","wp":580,"pw":1.134,"pl":2.278,"voc":52.3,"vmp":43.9,"isc":14.08,"imp":13.21,"kg":27.5},{"m":"Trina","n":"Vertex N (NEG19RC.20) (تقريبي)","wp":620,"pw":1.134,"pl":2.382,"voc":48.7,"vmp":40.3,"isc":16.15,"imp":15.38,"kg":32.5},{"m":"Trina","n":"Vertex N (NEG19RC.20) (تقريبي)","wp":635,"pw":1.134,"pl":2.382,"voc":49,"vmp":40.6,"isc":16.42,"imp":15.64,"kg":32.5},{"m":"Trina","n":"Vertex N (NEG21C.20)","wp":700,"pw":1.303,"pl":2.384,"voc":48.6,"vmp":40.5,"isc":18.32,"imp":17.29,"kg":38.3},{"m":"Trina","n":"Vertex N (NEG21C.20)","wp":720,"pw":1.303,"pl":2.384,"voc":49.4,"vmp":41.3,"isc":18.49,"imp":17.44,"kg":38.3},{"m":"Trina","n":"Vertex N (NEG21C.20)","wp":725,"pw":1.303,"pl":2.384,"voc":49.6,"vmp":41.5,"isc":18.54,"imp":17.47,"kg":38.3}];
let PUSER=[];try{PUSER=JSON.parse(localStorage.getItem('panelcat')||'[]').filter(p=>p&&p.wp>0&&p.pw>0&&p.pl>0)}catch(e){}
let PCAT=[];function pcMerge(){PCAT=PBASE.map(p=>({...p}));for(const p of PUSER){const i=PCAT.findIndex(q=>q.m===p.m&&q.n===p.n);if(i>=0)PCAT[i]=p;else PCAT.push(p)}}pcMerge();
function pcParse(t){t=t.trim();let rows=[];
 const pick=(o,ks)=>{for(const k of Object.keys(o))if(ks.includes(k.toLowerCase().trim()))return o[k]};
 const num=x=>{const n=parseFloat(String(x).replace(/[^\d.]/g,''));return isFinite(n)?n:NaN};
 const dim=x=>x>10?x/1000:x;
 let objs=[];
 if(/^[\[{]/.test(t)){let j=JSON.parse(t);if(!Array.isArray(j))j=j.panels||j.items||Object.values(j).find(Array.isArray)||[];objs=j}
 else{const L=t.split(/\r?\n/).filter(x=>x.trim());const sep=L[0].includes('\t')?'\t':L[0].includes(';')?';':',';const hd=L[0].split(sep).map(x=>x.trim().toLowerCase());
  const hasHd=hd.some(x=>/[a-zا-ي]/.test(x)&&isNaN(parseFloat(x)));const names=hasHd?hd:['m','model','wp','w','l'];
  for(const l of L.slice(hasHd?1:0)){const c=l.split(sep).map(x=>x.trim());const o={};names.forEach((n,i)=>o[n]=c[i]);objs.push(o)}}
 for(const o of objs){if(!o||typeof o!=='object')continue;
  const m=pick(o,['m','brand','manufacturer','company','maker','mfr','الشركة','الماركة','الشركة المصنعة'])||'';
  const n=pick(o,['model','name','n','type','الطراز','الموديل','الاسم'])||'';
  let wp=num(pick(o,['wp','watt','watts','power','pmax','p','القدرة','الواط','واط']));
  let w=num(pick(o,['w','width','pw','العرض'])),l=num(pick(o,['l','length','h','height','pl','الطول','الارتفاع']));
  const d=pick(o,['dim','dims','size','dimensions','الأبعاد','المقاس']);
  if(d&&!(w>0&&l>0)){const q=String(d).match(/[\d.]+/g);if(q&&q.length>=2){w=+q[0];l=+q[1]}}
  if(!(wp>0&&w>0&&l>0))continue;w=dim(w);l=dim(l);if(w>l)[w,l]=[l,w];
  if(wp<50||wp>1000||w<.3||w>3||l<.5||l>4)continue;
  rows.push({m:String(m||'—'),n:String(n||wp+'W'),wp:Math.round(wp),pw:+w.toFixed(3),pl:+l.toFixed(3)})}
 return rows}
function pcSave(){pcMerge();try{localStorage.setItem('panelcat',JSON.stringify(PUSER))}catch(e){}}
function pcUI(){const ms=[...new Set(PCAT.map(p=>p.m))].sort();const sm=$('pc-m');const cur=sm.value;
 sm.innerHTML='<option value="">— يدوي —</option>'+ms.map(m=>`<option>${m.replace(/</g,'&lt;')}</option>`).join('');if(ms.includes(cur))sm.value=cur;pcModels()}
function pcModels(){const m=$('pc-m').value;const sn=$('pc-n');sn.innerHTML=m?PCAT.map((p,i)=>[p,i]).filter(([p])=>p.m===m).map(([p,i])=>`<option value="${i}">${p.n.replace(/</g,'&lt;')} — ${p.wp} واط</option>`).join(''):'';sn.disabled=!m;
 $('pc-info').textContent=PCAT.length?`في المكتبة ${PCAT.length} لوح (${PBASE.length} من بصمة الطاقة)`:'';if(m)pcPick()}
function pcPick(){const p=PCAT[+$('pc-n').value];if(!p)return;$('s-wp').value=p.wp;$('s-pw').value=p.pw;$('s-pl').value=p.pl;$('pc-info').textContent=`${p.m} ${p.n}: ${p.wp} واط، ${p.pw}×${p.pl} م`+(p.vmp?` · Vmp ${p.vmp} ف · Voc ${p.voc} ف`:'')+(p.kg?` · ${p.kg} كجم`:'');slive()}

/* ===== تصدير لبصمة الطاقة ===== */
$('xsol').onclick=async()=>{const sols=S.items.filter(i=>i.t==='solar');if(!sols.length)return toast('لا توجد ألواح شمسية في المشروع');
 const st=site(),day=$('sdate').value||new Date().toLocaleDateString('en-CA');const groups=[];let tp=0,tk=0,shadeOk=true;
 for(const i of sols.slice(0,30)){const m=solarDims(i),wp=i.wp||SOLAR.wp,kwp=m.panels*wp/1000;tp+=m.panels;tk+=kwp;
  const g={id:i.id,panels:m.panels,columns:i.c,rows:i.rr,groups:i.g,panel_wp:wp,panel_width_m:i.pw,panel_length_m:i.pl,kwp:+kwp.toFixed(3),tilt_deg:+i.tilt.toFixed(1),azimuth_deg:+panelAz(i).toFixed(1),orientation:i.ori==='land'?'landscape':'portrait',mount_type:i.mt||'custom',mount_type_ar:(MOUNTS[i.mt]||['مخصص'])[0],flush_on_roof:!!i.flush,base_height_m:i.flush?null:i.base,row_gap_m:i.gapz,panel_area_m2:+(m.panels*i.pw*i.pl).toFixed(2),position_m:{x:+i.x.toFixed(2),z:+i.z.toFixed(2),y:+(i.y||0).toFixed(2)}};
  try{const{rows}=await study(i);const day_rows=rows.filter(r=>!r.behind);g.shade={date:day,note:'نسبة نقاط الألواح المظللة لكل ساعة محلية',hours:rows.map(r=>({h:r.h,shaded_pct:r.behind?null:+r.pct.toFixed(1)})),avg_daytime_shaded_pct:day_rows.length?+(day_rows.reduce((a,r)=>a+r.pct,0)/day_rows.length).toFixed(1):null}}catch(e){shadeOk=false}
  groups.push(g)}
 const out={format:'room3d-solar-export',version:1,generator:'مصمم 3D متعدد',exported:new Date().toISOString(),project:S.name||'',site:{lat:st.lat,lon:st.lon,tz:st.tz,north_offset_deg:st.north},totals:{groups:groups.length,panels:tp,kwp:+tk.toFixed(3),panel_models:[...new Set(sols.map(i=>(i.wp||SOLAR.wp)+'W '+i.pw+'x'+i.pl))]},groups:out_g(groups),notes:'تقديرات هندسية أولية. لا تشمل الإنتاج بالكيلوواط ساعة ولا الفواقد؛ تُحسب في بصمة الطاقة.'};
 try{await deliver('solar-export-'+new Date().toISOString().slice(0,10)+'.json',new Blob([JSON.stringify(out,null,1)],{type:'application/json'}));toast(`صُدّر ${tp} لوح = ${tk.toFixed(2)} ك.و`+(shadeOk?'':' (بدون دراسة الظل لبعض المجموعات)'))}catch(e){toast('تعذّر التصدير')}};
function out_g(g){return g}
$('pc-m').onchange=pcModels;$('pc-n').onchange=pcPick;
function pcImport(t){try{const r=pcParse(t);if(!r.length){$('pc-msg').textContent='لم أجد ألواحاً صالحة (يلزم: الشركة، القدرة، العرض، الطول).';return}
 for(const p of r){const i=PUSER.findIndex(q=>q.m===p.m&&q.n===p.n);if(i>=0)PUSER[i]=p;else PUSER.push(p)}pcSave();pcUI();$('pc-msg').textContent=`تم استيراد ${r.length} لوح.`}catch(e){$('pc-msg').textContent='النص غير صالح'}}
$('pc-imp').onclick=()=>pcImport($('pc-txt').value);
$('pc-file').onclick=()=>$('pc-f').click();
$('pc-f').onchange=async e=>{const f=e.target.files[0];if(f){$('pc-txt').value=await f.text();pcImport($('pc-txt').value)}e.target.value=''};
$('pc-clr').onclick=()=>{PUSER=[];pcSave();pcUI();$('pc-msg').textContent='مُسحت الألواح المستوردة، وبقيت ألواح بصمة الطاقة.'};
pcUI();

$('sflip').onclick=()=>{const a=$('s-pw').value;$('s-pw').value=$('s-pl').value;$('s-pl').value=a;slive()};
$('sapply').onclick=()=>{const v=sread();if(!v||!sel)return;snap();Object.assign(sel,v);$('sdlg').hidden=true;save();build()};
$('ssurf').onclick=()=>{const v=sread();if(!v||!sel||!(v.sw>0&&v.sd>0))return;snap();const r=make('srect',sel.x,sel.z,{w:v.sw,d:v.sd,a:sel.a,col:'#bfb8a8'});S.items.unshift(r);if(!$('sapply').disabled)Object.assign(sel,v);sel.y=.02;$('sdlg').hidden=true;save();build()};
$('sclose').onclick=()=>$('sdlg').hidden=true;
$('scopy').onclick=()=>{const t=$('sres').textContent,f=()=>$('smsg').textContent='تعذر النسخ، حدد النص وانسخه يدوياً';navigator.clipboard?navigator.clipboard.writeText(t).then(()=>$('smsg').textContent='تم النسخ',f):f()};
for(const[id,k,lo,hi]of[['irn','n',1,60],['irg','gap',1,30]])$(id).onchange=e=>{let v=parseFloat(e.target.value);if(sel&&isFinite(v)){v=Math.min(hi,Math.max(lo,v));if(k==='n')v=Math.round(v);snap();sel[k]=v;save()}build()};
$('idia').onchange=e=>{const v=parseFloat(e.target.value);if(sel&&v>0&&v<=2000){snap();sel.dia=v;save()}build()};
$('measure').onclick=()=>path?.k==='measure'?endPath():startPath('measure');
$('back').onclick=()=>{if(path.pts.length){path.pts.pop();build()}};
$('cancel').onclick=endPath;
$('done').onclick=()=>{if(path.k==='polyg'||path.k==='farm'){if(path.pts.length<3)return;if(crosses(path.pts)||polyArea(path.pts)<.05){$('tinfo').textContent='أضلاع الشكل متقاطعة. احذف آخر نقطة وأعد وضعها';return}const shp=makePoly(path.pts);if(path.k==='farm')shp.t='farm';return place(shp)}if(!PIPES[path.k]||path.pts.length<2)return;snap();const[o]=path.pts;sel={id:nid++,t:'pipe',k:path.k,dia:PIPES[path.k][3],x:o[0],z:o[1],y:0,a:0,w:1,h:1,d:1,pts:path.pts.map(p=>[p[0]-o[0],p[1]-o[1]])};S.items.push(sel);path=null;save();build()};
$('boq').onclick=()=>{$('bdlg').hidden=false;$('btxt').value=boq();$('bmsg').textContent=''};
$('bclose').onclick=()=>$('bdlg').hidden=true;
$('bcopy').onclick=()=>{$('btxt').select();const f=()=>$('bmsg').textContent='انسخ النص يدوياً';navigator.clipboard?navigator.clipboard.writeText($('btxt').value).then(()=>$('bmsg').textContent='تم النسخ',f):f()};
$('hstyle').onclick=()=>{snap();if(sel.t==='roof'){const k=Object.keys(ROOFS);sel.rs=k[(k.indexOf(rstyle(sel))+1)%k.length];delete sel.rise;save();build();return}const k=Object.keys(HSTYLE);sel.style=k[(k.indexOf(hstyle(sel))+1)%k.length];delete sel.rise;save();build()};
$('irise').onchange=e=>{const v=parseFloat(e.target.value);if(sel&&v>=0&&v<=20){snap();sel.rise=v;save()}build()};
$('ffence').onclick=()=>{snap();sel.fence=!sel.fence;save();build()};
$('zroof').onclick=()=>{snap();sel.zinc=sel.zinc===false;save();build()};
$('rpanel').onclick=()=>{if(sel&&sel.t==='roof')roofPanels(sel)};
$('zside').onclick=()=>{snap();if(sel.t==='roof')sel.gab=!sel.gab;else sel.sides=!sel.sides;save();build()};
$('rot').onclick=()=>{snap();sel.a=(sel.a+15)%360;save();build()};
$('r90').onclick=()=>{snap();sel.a=(sel.a+90)%360;save();build()};
$('dup').onclick=()=>{snap();sel={...sel,id:nid++,x:sel.x+.5,z:sel.z+.5};S.items.push(sel);save();build()};
$('del').onclick=()=>{snap();S.items=S.items.filter(i=>i!==sel);sel=null;save();build()};
const travel=(from,to)=>{if(from.length){to.push(JSON.stringify(S));const q=S.quote,pm=S.pump;S=JSON.parse(from.pop());if(pm)S.pump=pm;else delete S.pump;if(q)S.quote=q;else delete S.quote;sel=null;multi.clear();sync();save();build()}};
$('undo').onclick=()=>travel(hist,redo);
$('redo').onclick=()=>travel(redo,hist);
$('mode').onclick=()=>{top=!top;$('mode').textContent=top?'عرض 3D':'عرض علوي';draw()};
const sync=()=>{$('fw').value=S.W;$('fd').value=S.D};
for(const[id,k]of[['fw','W'],['fd','D']])$(id).onchange=e=>{const v=parseFloat(e.target.value);if(v>=1&&v<=2000){snap();S[k]=v;if(S.img&&bg){const o=k==='W'?'D':'W';S[o]=+(k==='W'?v*bg.h/bg.w:v*bg.w/bg.h).toFixed(2)}fit();save();build()}sync()};
$('walls').onclick=()=>{snap();const{W,D}=S,m=(w,x,z,a)=>({id:nid++,t:'wall',w,h:3,d:.2,x,z,y:0,a});S.items.push(m(W,0,-D/2,0),m(W,0,D/2,0),m(D,-W/2,0,90),m(D,W/2,0,90));save();build()};
$('io').onclick=()=>{$('dlg').hidden=false;$('txt').value=JSON.stringify(S)};
$('close').onclick=()=>$('dlg').hidden=true;
$('copy').onclick=()=>{$('txt').select();navigator.clipboard?.writeText($('txt').value).then(()=>$('msg').textContent='تم النسخ',()=>$('msg').textContent='انسخ النص يدوياً')};
function valid(s){return s&&s.W>0&&s.D>0&&Array.isArray(s.items)&&s.items.every(i=>(Object.hasOwn(TYPES,i.t)||i.t==='pipe'&&Object.hasOwn(PIPES,i.k)&&Array.isArray(i.pts)&&i.pts.every(p=>Number.isFinite(p?.[0])&&Number.isFinite(p?.[1])))&&(!ISROW(i.t)||i.n>=1&&i.n<=60&&i.gap>0)&&['w','h','d','x','z','a'].every(k=>Number.isFinite(i[k]))&&(i.style===undefined||Object.hasOwn(HSTYLE,i.style))&&(i.rise===undefined||i.rise>=0&&i.rise<=20)&&(i.col===undefined||/^#[0-9a-f]{6}$/i.test(i.col))&&(i.t!=='poly'&&i.t!=='farm'||Array.isArray(i.pts)&&i.pts.length>=3&&i.pts.every(p=>Number.isFinite(p?.[0])&&Number.isFinite(p?.[1])))&&(i.t!=='solar'||(i.c===undefined?i.n>=1&&i.n<=40&&i.r>=1&&i.r<=20:SF.every(k=>Number.isFinite(i[k])&&i[k]>=LIMS[k][0]&&i[k]<=LIMS[k][1])&&i.c*i.rr*i.g<=MAXP)))}
function load(s){if(s.geo!==undefined&&!(s.geo&&Number.isFinite(s.geo.lat)&&Number.isFinite(s.geo.lon)&&Math.abs(s.geo.lat)<=85&&Math.abs(s.geo.lon)<=180))delete s.geo;if(s.pump!==undefined&&!(s.pump&&typeof s.pump==='object'&&!Array.isArray(s.pump)))delete s.pump;if(s.quote!==undefined&&!okQuote(s.quote))delete s.quote;if(s.site!==undefined&&!okSite(s.site))delete s.site;multi.clear();s.items.forEach(upgrade);S=s;nid=1+Math.max(0,...S.items.map(i=>i.id||0))}
$('imp').onclick=()=>{try{const s=JSON.parse($('txt').value);if(!valid(s))throw 0;snap();load(s);sel=null;sync();save();build();fit();draw();$('dlg').hidden=true}catch(e){$('msg').textContent='النص غير صالح'}};
try{const s=JSON.parse(localStorage.getItem('room3d'));if(valid(s))load(s)}catch(e){}
sync();fit();{let lw=0;new ResizeObserver(()=>{const w=$('v').clientWidth;if(lw&&Math.abs(w-lw)>80){fit()}lw=w;draw()}).observe($('v'))}build();fit();draw();
function fit(){const a=$('v').clientWidth/$('v').clientHeight||1,t=Math.tan(Math.PI/8),E=Math.hypot(S.W,S.D)/2;cam.r=top?Math.max(S.W/2*1.2/(a*.35),S.D/2*1.2/.35):Math.max(E*1.2/(a*t),E*1.05/t)}

let mpan=null,mouse=null,clip=null;
cv.tabIndex=0;cv.style.outline='none';
cv.oncontextmenu=e=>e.preventDefault();
cv.onpointerleave=()=>mouse=null;
const under=()=>{if(!mouse)return null;ray(mouse);const g=gp();return g&&Math.abs(g.x)<=S.W&&Math.abs(g.z)<=S.D?g:null};
// wheel zoom, keeping the ground point under the cursor in place
cv.addEventListener('wheel',e=>{e.preventDefault();mouse={clientX:e.clientX,clientY:e.clientY};const before=under(),old=cam.r,dy=e.deltaY*(e.deltaMode===1?33:e.deltaMode===2?300:1);
 cam.r=Math.min(15000,Math.max(2,old*Math.exp(Math.max(-300,Math.min(300,dy))*.0015)));if(before){const k=1-cam.r/old;cam.x+=(before.x-cam.x)*k;cam.z+=(before.z-cam.z)*k}draw()},{passive:false});
const clone=o=>JSON.parse(JSON.stringify(o));
// copies keep their grouping but get fresh ids, and are never locked
function fresh(list){const gids=new Map();return list.map(o=>{const it={...clone(o),id:nid++};delete it.lock;if(it.gid){if(!gids.has(it.gid))gids.set(it.gid,nid++);it.gid=gids.get(it.gid)}return it})}
function select(list){multi.clear();if(list.length===1&&!list[0].gid)sel=list[0];else{sel=null;for(const i of list)multi.add(i.id)}}
const copy=()=>{const l=picked();if(l.length)clip={items:clone(l),times:0}};
function remove(){const l=picked(),del=new Set(l.filter(i=>!i.lock));if(!del.size){if(l.length)toast('العنصر مقفل');return}snap();S.items=S.items.filter(i=>!del.has(i));sel=null;multi.clear();save();build();if(del.size<l.length)toast('بقيت العناصر المقفلة')}
function paste(){if(!clip)return;snap();const list=fresh(clip.items),g=under();let dx,dz;
 if(g){const cx=list.reduce((a,i)=>a+i.x,0)/list.length,cz=list.reduce((a,i)=>a+i.z,0)/list.length;dx=Math.round((g.x-cx)*10)/10;dz=Math.round((g.z-cz)*10)/10}else{clip.times++;dx=dz=.5*clip.times}
 for(const i of list){i.x+=dx;i.z+=dz}if(list.length===1&&OPEN.has(list[0].t))stick(list[0]);S.items.push(...list);select(list);save();build()}
addEventListener('keydown',e=>{if(/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName)||!$('dlg').hidden||!$('bdlg').hidden||!$('hdlg').hidden||!$('sdlg').hidden||!$('gdlg').hidden||!$('cdlg').hidden||!$('jdlg').hidden||!$('rdlg').hidden||!$('adlg').hidden||!$('shdlg').hidden||!$('qdlg').hidden||!$('pdlg').hidden||!$('edlg').hidden||!$('vdlg').hidden){if(e.code==='Escape'&&!$('vdlg').hidden)$('v-back').onclick();return}
 if(!$('ctx').hidden){$('ctx').hidden=true;if(e.code==='Escape')return}
 const mod=e.ctrlKey||e.metaKey,k=e.code,go=f=>{e.preventDefault();f()};
 if(path){if(k==='Escape')go(endPath);else if(k==='Enter'&&path.k!=='measure')go(()=>$('done').onclick());else if(k==='Backspace'||(mod&&k==='KeyZ'))go(()=>$('back').onclick());return}
 if(mod){if(k==='KeyY'||(k==='KeyZ'&&e.shiftKey))go(()=>$('redo').onclick());else if(k==='KeyZ')go(()=>$('undo').onclick());else if(k==='KeyV')go(paste);else if(picked().length&&k==='KeyC')go(copy);else if(picked().length&&k==='KeyX')go(()=>{copy();remove()});else if(picked().length&&k==='KeyD')go(()=>$('dup').onclick());return}
 if(!e.altKey&&['BODY','CANVAS',undefined].includes(document.activeElement?.tagName)){const key={Space:'tsel',KeyT:'measure',KeyC:'t-circle',KeyL:'t-polyg',KeyF:'t-free',KeyR:sel?null:'t-rect'}[k];if(key)return go(()=>$(key).onclick());if(k==='KeyZ'&&e.shiftKey)return go(()=>$('tfit').onclick())}
 if(!e.altKey&&k==='KeyM')return go(()=>$('dims3').onclick());
 if(!e.altKey&&k==='KeyP')return go(()=>$('pull').onclick());
 if(!e.altKey&&k==='Escape'&&pull)setPull(false);
 if(!e.altKey&&k==='KeyS')return go(()=>$('tsnap').onclick());
 if(e.altKey||!picked().length)return;
 if(k==='Delete'||k==='Backspace')go(remove);else if(k==='Escape')go(()=>{sel=null;multi.clear();build()});
 else if(k==='KeyR'&&!sel)go(()=>$('mrot').onclick());
 else if(k==='KeyR'&&sel.t!=='pipe')go(()=>{if(!sel.lock)$(e.shiftKey?'r90':'rot').onclick()});
 else if(k.startsWith('Arrow'))go(()=>{const l=picked();if(l.some(i=>i.lock))return toast('العنصر مقفل');if(!e.repeat)snap();const st=e.shiftKey?1:.1,r=v=>Math.round(v*1000)/1000;for(const i of l){if(k==='ArrowLeft')i.x=r(i.x-st);if(k==='ArrowRight')i.x=r(i.x+st);if(k==='ArrowUp')i.z=r(i.z-st);if(k==='ArrowDown')i.z=r(i.z+st)}save();build()})});
$('help').onclick=()=>$('hdlg').hidden=false;
$('hclose').onclick=()=>$('hdlg').hidden=true;

// right-click menu
let menuAt=null;
function openMenu(e){menuAt={clientX:e.clientX,clientY:e.clientY};ray(menuAt);const o=owner(pick());if(!(o&&isOn(o)))tapSelect(o,false,true);build();
 for(const id of['copy','cut','dup','del'])$('x-'+id).disabled=!picked().length;$('x-paste').disabled=!clip;$('x-undo').disabled=!hist.length;$('x-redo').disabled=!redo.length;
 const m=$('ctx');m.hidden=false;m.style.left=Math.max(4,Math.min(menuAt.clientX,innerWidth-m.offsetWidth-4))+'px';m.style.top=Math.max(4,Math.min(menuAt.clientY,innerHeight-m.offsetHeight-4))+'px'}
const act={undo:()=>$('undo').onclick(),redo:()=>$('redo').onclick(),copy,cut:()=>{copy();remove()},paste:()=>{mouse=menuAt;paste()},dup:()=>$('dup').onclick(),del:remove};
for(const[id,f]of Object.entries(act))$('x-'+id).onclick=()=>{$('ctx').hidden=true;f()};
addEventListener('pointerdown',e=>{if(!$('ctx').contains(e.target)&&e.target!==cv)$('ctx').hidden=true});
cv.addEventListener('wheel',()=>$('ctx').hidden=true);

// ground picture (satellite screenshot, plan, photo) kept apart from the project text
let bg=null,calLen=0;
function setPic(src,op,grid,done){const img=new Image();img.onload=()=>{const tex=new T.Texture(img);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=R.capabilities.getMaxAnisotropy();tex.needsUpdate=true;bg?.tex.dispose();bg={src,op,grid,tex,w:img.width,h:img.height};done?.();build()};img.onerror=()=>$('gmsg').textContent='تعذر قراءة الصورة';img.src=src}
function savePic(){try{if(bg)localStorage.setItem('room3dbg',JSON.stringify({src:bg.src,op:bg.op,grid:bg.grid}));else localStorage.removeItem('room3dbg');return true}catch(e){return false}}
function gsync(){const has=!!(S.img&&bg);$('gthumb').hidden=!has;if(has)$('gthumb').src=bg.src;else $('gthumb').removeAttribute('src');for(const id of['gcal','grot','gdel','gop','ggrid'])$(id).disabled=!has;$('gop').value=Math.round((bg?.op??1)*100);$('ggrid').textContent=bg?.grid?'إخفاء الشبكة':'إظهار الشبكة';$('gsize').textContent=has?`مقاس الصورة على الأرض: ${S.W} × ${S.D} م`:'';$('gdel').textContent='إزالة الصورة';delArm=false}
// draw the image (optionally rotated) onto a canvas, at most 2048 px, as JPEG
function shrink(img,turn){const k=Math.min(1,2048/Math.max(img.width,img.height)),w=Math.round(img.width*k),h=Math.round(img.height*k),cn=document.createElement('canvas');cn.width=turn?h:w;cn.height=turn?w:h;const x=cn.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,cn.width,cn.height);if(turn){x.translate(h,0);x.rotate(Math.PI/2)}x.drawImage(img,0,0,w,h);return cn.toDataURL('image/jpeg',.85)}
function stored(){$('gmsg').textContent=savePic()?'':'الصورة كبيرة على ذاكرة المتصفح، ولن تبقى بعد إغلاق الصفحة'}
$('gopen').onclick=()=>{if(path)endPath();$('gmsg').textContent='';gsync();$('gdlg').hidden=false};
$('gclose').onclick=()=>$('gdlg').hidden=true;
$('gfile').onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f)return;$('gmsg').textContent='جاري التحميل…';const url=URL.createObjectURL(f),img=new Image();
 img.onerror=()=>{URL.revokeObjectURL(url);$('gmsg').textContent=/hei[cf]/i.test(f.type+f.name)?'هذه صورة HEIC ولا يقرؤها المتصفح. خذ لقطة شاشة لها واختر اللقطة.':`تعذر قراءة الملف (${f.type||'نوع غير معروف'}). اختر صورة JPG أو PNG، أو خذ لقطة شاشة للصورة.`};
 img.onload=()=>{URL.revokeObjectURL(url);setPic(shrink(img,false),1,false,()=>{S.img=true;S.D=+(S.W*bg.h/bg.w).toFixed(2);hist=[];redo=[];sel=null;top=true;$('mode').textContent='عرض 3D';cam.x=cam.z=0;sync();save();const kept=savePic();$('gmsg').textContent=kept?'':'الصورة كبيرة على ذاكرة المتصفح، ولن تبقى بعد إغلاق الصفحة';gsync();$('gdlg').hidden=true;setTimeout(()=>{fit();draw();toast('ظهرت الصورة. اضبط مقياسها من: القائمة ← صورة بدل الأرض ← ضبط المقياس'+(kept?'':'. الصورة كبيرة ولن تبقى بعد الإغلاق'),7000)})})};img.src=url};
$('gop').oninput=e=>{if(bg){bg.op=e.target.value/100;build()}};
$('gop').onchange=()=>stored();
$('ggrid').onclick=()=>{bg.grid=!bg.grid;stored();gsync();build()};
$('grot').onclick=()=>{const img=bg.tex.image;setPic(shrink(img,true),bg.op,bg.grid,()=>{[S.W,S.D]=[S.D,S.W];hist=[];redo=[];sync();save();stored();gsync();setTimeout(()=>{fit();draw()})})};
let delArm=false;
$('gdel').onclick=()=>{if(!delArm){delArm=true;$('gdel').textContent='اضغط مرة ثانية للتأكيد';return}bg.tex.dispose();bg=null;delete S.img;hist=[];redo=[];save();savePic();gsync();build()};
$('gcal').onclick=()=>{$('gdlg').hidden=true;startPath('calib')};
$('cclose').onclick=()=>$('cdlg').hidden=true;
$('capply').onclick=()=>{const real=parseFloat($('creal').value),k=real/calLen,W=S.W*k,D=S.D*k;if(!(real>0))return $('cmsg').textContent='اكتب الطول الحقيقي بالمتر';if(Math.max(W,D)>2000||Math.min(W,D)<1)return $('cmsg').textContent='الأرض الناتجة خارج الحدود (من 1 إلى 2000 م). تأكد من الرقم';
 snap();S.W=+W.toFixed(2);S.D=+D.toFixed(2);
 // keep everything on the same spot of the picture; traced shapes and lines are resized, ready-made objects keep their real size
 for(const i of S.items){i.x*=k;i.z*=k;if(i.pts)i.pts=i.pts.map(p=>[p[0]*k,p[1]*k]);if(i.t==='poly'||i.t==='farm'||i.t==='srect'||i.t==='scircle'){i.w*=k;i.d*=k}}
 $('cdlg').hidden=true;cam.x=cam.z=0;sync();save();build();fit();draw()};
try{const p=JSON.parse(localStorage.getItem('room3dbg'));if(p&&/^data:image\/jpeg;base64,/.test(p.src))setPic(p.src,p.op,p.grid)}catch(e){}

// projects: saved by name inside this browser
const PKEY='room3dprojects';
function projects(){try{const l=JSON.parse(localStorage.getItem(PKEY));return Array.isArray(l)?l.filter(p=>p&&typeof p.name==='string'&&valid(p.data)):[]}catch(e){return[]}}
function putProjects(l){try{localStorage.setItem(PKEY,JSON.stringify(l));return true}catch(e){return false}}
const picData=()=>S.img&&bg?{src:bg.src,op:bg.op,grid:bg.grid}:null;
const okPic=p=>p&&typeof p.src==='string'&&p.src.startsWith('data:image/jpeg;base64,');
// true when the work on screen is not stored in the saved list
function unsaved(){if(!S.items.length&&!S.img)return false;const p=projects().find(p=>p.name===S.name);return!p||JSON.stringify(p.data)!==JSON.stringify(S)||JSON.stringify(p.pic)!==JSON.stringify(picData())}
let armed=null;
function disarm(){if(armed){armed.b.textContent=armed.text;armed=null}}
// first press asks, second press on the same button runs
function confirmTap(b,need,ask,run){if(!need||armed?.b===b){disarm();return run()}disarm();armed={b,text:b.textContent};b.textContent='تأكيد؟';$('jmsg').textContent=ask}
const say=t=>$('jmsg').textContent=t;
function openProject(data,pic,done){const finish=()=>{load(JSON.parse(JSON.stringify(data)));if(!bg)delete S.img;hist=[];redo=[];sel=null;path=null;setPull(false);cam.x=cam.z=0;sync();save();const kept=savePic();build();fit();draw();done?.(kept)};
 if(data.img&&okPic(pic))setPic(pic.src,pic.op,pic.grid,finish);else{bg?.tex.dispose();bg=null;finish()}}
function list(){const l=projects();$('jlist').replaceChildren(...l.map(p=>{const row=document.createElement('div');row.className='proj';const info=document.createElement('span');info.textContent=`${p.name} — ${p.data.items.length} عنصر${p.pic?' + صورة':''} · ${p.date||''}`;
  const o=document.createElement('button');o.textContent='فتح';o.className='on';o.onclick=()=>confirmTap(o,unsaved(),'العمل الحالي غير محفوظ وسيضيع. اضغط مرة ثانية لفتح المشروع.',()=>openProject(p.data,p.pic,()=>{$('jdlg').hidden=true}));
  const x=document.createElement('button');x.textContent='حذف';x.onclick=()=>confirmTap(x,true,`سيُحذف المشروع "${p.name}" من القائمة نهائياً. اضغط مرة ثانية للتأكيد.`,()=>{putProjects(projects().filter(q=>q.name!==p.name));list();say('تم حذف المشروع من القائمة')});
  row.append(info,o,x);return row}));if(!l.length)$('jlist').textContent='لا توجد مشاريع محفوظة بعد.'}
$('proj').onclick=()=>{if(path)endPath();disarm();say('');$('jname').value=S.name||'';list();$('jdlg').hidden=false};
$('jclose').onclick=()=>{disarm();$('jdlg').hidden=true};
$('jsave').onclick=()=>{const name=$('jname').value.trim();if(!name)return say('اكتب اسم المشروع أولاً');const l=projects();
 confirmTap($('jsave'),name!==S.name&&l.some(p=>p.name===name),'يوجد مشروع بنفس الاسم. اضغط مرة ثانية لاستبداله.',()=>{const old=S.name;S.name=name;const rec={name,date:new Date().toLocaleDateString('en-GB'),data:JSON.parse(JSON.stringify(S)),pic:picData()};
  if(putProjects([rec,...l.filter(p=>p.name!==name)])){save();say('تم حفظ المشروع')}else{S.name=old;say('لم يتم الحفظ: ذاكرة المتصفح ممتلئة أو غير متاحة. احذف مشاريع قديمة، أو انسخ نص المشروع من "نص المشروع".')}list()})};
$('jnew').onclick=()=>confirmTap($('jnew'),unsaved(),'العمل الحالي غير محفوظ وسيضيع. احفظه أولاً، أو اضغط مرة ثانية لبدء مشروع جديد.',()=>openProject({W:10,D:8,items:[]},null,()=>{$('jdlg').hidden=true}));
$('jtext').onclick=()=>{$('jdlg').hidden=true;$('msg').textContent='';$('io').onclick()};
$('jfile').onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f)return;disarm();f.text().then(t=>{let s;try{s=JSON.parse(t);if(!valid(s))throw 0}catch(err){return say('الملف لا يحتوي مشروعاً صالحاً')}
 if(unsaved()){say('العمل الحالي غير محفوظ وسيضيع إذا فتحت الملف.');const b=$('jfileok');b.hidden=false;b.onclick=()=>{b.hidden=true;openProject(s,null,()=>{$('jdlg').hidden=true})}}else openProject(s,null,()=>{$('jdlg').hidden=true})})};
// full reset needs two presses
$('jreset').onclick=()=>confirmTap($('jreset'),true,`تحذير: سيُمسح العمل الحالي وصورة الأرض وكل المشاريع المحفوظة (${projects().length}) ولا يمكن استرجاعها. اضغط مرة ثانية للمسح.`,()=>{try{for(const k of[PKEY,'room3d','room3dbg','room3dprices','room3dcompany'])localStorage.removeItem(k)}catch(e){}clip=null;$('txt').value='';openProject({W:10,D:8,items:[]},null,()=>{$('jname').value='';list();say('تم مسح كل شيء')})});
// one-press save: named projects are updated directly, new ones ask for a name
let toastT;
function toast(t,ms=2500){const n=$('toast');n.textContent=t;n.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>n.hidden=true,ms)}
$('qsave').onclick=()=>{if(path)endPath();if(!S.name){$('proj').onclick();say('اكتب اسم المشروع ثم اضغط حفظ');$('jname').focus();return}
 const rec={name:S.name,date:new Date().toLocaleDateString('en-GB'),data:JSON.parse(JSON.stringify(S)),pic:picData()};
 if(putProjects([rec,...projects().filter(p=>p.name!==S.name)])){save();toast(`تم حفظ "${S.name}"`)}else{$('proj').onclick();say('لم يتم الحفظ: ذاكرة المتصفح ممتلئة أو غير متاحة. احذف مشاريع قديمة، أو انسخ نص المشروع.')}};
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.code==='KeyS'){e.preventDefault();if(['dlg','bdlg','hdlg','sdlg','gdlg','cdlg','jdlg','rdlg','vdlg','adlg','shdlg','qdlg','pdlg','edlg'].every(i=>$(i).hidden)){document.activeElement?.blur();$('qsave').onclick()}}});

// interface: tool rail, menu, library drawer and inspector
const selectTool=()=>{multiMode=false;setPull(false);if(path)endPath();else draw()};
$('tsel').onclick=selectTool;
for(const k of['rect','circle','polyg','free'])$('t-'+k).onclick=()=>path?.k===k?endPath():startPath(k);
$('tfit').onclick=()=>{cam.x=cam.z=0;fit();draw()};
$('menubtn').onclick=()=>$('menu').hidden=!$('menu').hidden;
$('menu').addEventListener('click',e=>{if(e.target.closest('button'))$('menu').hidden=true});
addEventListener('pointerdown',e=>{if(!$('menu').contains(e.target)&&!$('menubtn').contains(e.target))$('menu').hidden=true},true);
$('libbtn').onclick=()=>$('lib').classList.add('open');
$('libclose').onclick=()=>$('lib').classList.remove('open');
$('add').addEventListener('click',e=>{if(e.target.closest('button'))$('lib').classList.remove('open')});
cv.addEventListener('pointerdown',()=>$('lib').classList.remove('open'));
$('ptoggle').onclick=()=>{const o=$('p').classList.toggle('open');$('ptoggle').textContent=o?'الخصائص ▾':'الخصائص ▴'};
function uiSync(){const act=path?(path.k==='measure'?'measure':DRAW[path.k]?'t-'+path.k:null):pull?'pull':multiMode?'tmulti':'tsel';
 for(const id of['tsel','tmulti','pull','measure','t-rect','t-circle','t-polyg','t-free'])$(id).classList.toggle('on',id===act);
 $('pname').textContent=S.name||'مشروع بدون اسم';$('status').textContent=`الأرض ${S.W}×${S.D} م · ${S.items.length} عنصر`}
uiSync();fit();draw();

// ---------- printing and PDF: true-scale plan sheets ----------
// sheet sizes in mm, short side first (ISO 216 A series, ANSI/ASME Y14.1)
const SHEETS={A4:[210,297,'ISO A4'],A3:[297,420,'ISO A3'],A2:[420,594,'ISO A2'],A1:[594,841,'ISO A1'],A0:[841,1189,'ISO A0'],LTR:[215.9,279.4,'ANSI A (Letter)'],ANSIB:[279.4,431.8,'ANSI B (Tabloid)'],ANSIC:[431.8,558.8,'ANSI C'],ANSID:[558.8,863.6,'ANSI D']};
const SCALES=[1,2,5,10,20,25,50,75,100,125,150,200,250,500,750,1000,1250,2000,2500,5000,10000];
const TB={w:180,h:42},LEFT=20,EDGE=10,PAD=8;
// the floor plus anything that reaches past it
function planBounds(){const b=new T.Box3(new T.Vector3(-S.W/2,0,-S.D/2),new T.Vector3(S.W/2,0,S.D/2));objs.updateMatrixWorld(true);b.union(new T.Box3().setFromObject(objs));return{x:(b.min.x+b.max.x)/2,z:(b.min.z+b.max.z)/2,w:b.max.x-b.min.x,d:b.max.z-b.min.z}}
function layout(){const f=SHEETS[$('o-size').value],b=planBounds(),tries=($('o-orient').value==='auto'?['l','p']:[$('o-orient').value]).map(o=>{const W=o==='l'?f[1]:f[0],H=o==='l'?f[0]:f[1],aw=W-LEFT-EDGE-2*PAD,ah=H-2*EDGE-TB.h-2*PAD-6,need=Math.max(b.w*1000/aw,b.d*1000/ah);return{o,W,H,aw,ah,need,fit:SCALES.find(s=>s>=need-1e-9)}});
 const want=$('o-scale').value,best=tries.sort((a,c)=>a.need-c.need)[0],n=want==='auto'?best.fit:+want;return{...best,n,b,ok:!!n&&n>=best.need-1e-9,name:f[2]}}
function pinfo(){const L=layout();$('o-info').textContent=L.ok?`الورقة ${L.name} ${L.W}×${L.H} مم · ${L.o==='l'?'أفقي':'عمودي'} · المقياس 1:${L.n}`:`الرسم لا يتسع بهذا المقياس. أصغر مقياس مناسب: ${L.fit?'1:'+L.fit:'لا يوجد، اختر ورقة أكبر'}`;for(const id of['o-pdf','o-print','o-view'])$(id).disabled=!L.ok}
function snapshot(cm,pw,ph){const wasShade=shade;shade=false;const picks=[...multi];multi.clear();const keep=sel,ratio=R.getPixelRatio(),bgc=scene.background;sel=null;build();clear(prev);scene.background=new T.Color('#ffffff');R.setPixelRatio(1);R.setSize(pw,ph,false);R.render(scene,cm);
 const out=document.createElement('canvas');out.width=pw;out.height=ph;out.getContext('2d').drawImage(R.domElement,0,0);scene.background=bgc;R.setPixelRatio(ratio);sel=keep;shade=wasShade;for(const q of picks)multi.add(q);build();return out}
function newPage(L,dpi){const k=dpi/25.4,cn=document.createElement('canvas');cn.width=Math.round(L.W*k);cn.height=Math.round(L.H*k);const x=cn.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,cn.width,cn.height);x.scale(k,k);x.direction='rtl';return{cn,x,k}}
function txt(x,t,px,py,size,align='center',max,bold){x.font=`${bold?'700 ':''}${size}px system-ui,sans-serif`;x.textAlign=align;x.textBaseline='middle';x.fillStyle='#000';x.fillText(t,px,py,max)}
function rect(x,a,b,c,d,w=.25){x.strokeStyle='#000';x.lineWidth=w;x.strokeRect(a,b,c,d)}
// ISO 5457 style border (20 mm filing margin, 10 mm elsewhere) and an ISO 7200 style title block
function frame(x,L,title,scale,page,pages){rect(x,LEFT,EDGE,L.W-LEFT-EDGE,L.H-2*EDGE,.7);const bx=L.W-EDGE-TB.w,by=L.H-EDGE-TB.h,rh=TB.h/4;rect(x,bx,by,TB.w,TB.h,.5);
 const cell=(cx,cy,cw,ch,head,val)=>{rect(x,cx,cy,cw,ch);txt(x,head,cx+cw-1.5,cy+2.6,2.2,'right',cw-3);txt(x,val,cx+cw/2,cy+ch*.67,3.6,'center',cw-3,true)};
 const v=id=>$(id).value.trim()||' ';
 cell(bx+90,by,90,rh,'المنشأة / المالك',v('o-owner'));cell(bx,by,90,rh,'اسم المشروع',S.name||'مشروع بدون اسم');
 cell(bx+90,by+rh,90,rh,'عنوان اللوحة',title);cell(bx,by+rh,90,rh,'رقم اللوحة',v('o-num'));
 cell(bx+135,by+2*rh,45,rh,'رسم',v('o-by'));cell(bx+90,by+2*rh,45,rh,'التاريخ',new Date().toLocaleDateString('en-GB'));cell(bx+45,by+2*rh,45,rh,'المقياس',scale);cell(bx,by+2*rh,45,rh,'الورقة',`${L.name} · ${page}/${pages}`);
 cell(bx+90,by+3*rh,90,rh,'الاعتماد (الاسم والتوقيع)',' ');cell(bx+45,by+3*rh,45,rh,'الختم',' ');cell(bx,by+3*rh,45,rh,'الوحدة','متر')}
function planPage(L,dpi,page,pages){const P=newPage(L,dpi),{x,k}=P,mpm=1000/L.n,dw=L.b.w*mpm,dh=L.b.d*mpm,cx=LEFT+PAD+L.aw/2,cy=EDGE+PAD+L.ah/2,ox=cx-dw/2,oy=cy-dh/2;
 const rk=Math.min(1,4096/Math.max(dw*k,dh*k)),pw=Math.max(2,Math.round(dw*k*rk)),ph=Math.max(2,Math.round(dh*k*rk));
 const oc2=new T.OrthographicCamera(-L.b.w/2,L.b.w/2,L.b.d/2,-L.b.d/2,.1,5000);oc2.position.set(L.b.x,1000,L.b.z);oc2.up.set(0,0,-1);oc2.lookAt(L.b.x,0,L.b.z);
 x.drawImage(snapshot(oc2,pw,ph),ox,oy,dw,dh);
 const mode=$('o-dims').value,toP=p=>[cx+(p[0]-L.b.x)*mpm,cy+(p[2]-L.b.z)*mpm],used=[];
 if(mode!=='none'){const lines=[[[-S.W/2,0,S.D/2],[S.W/2,0,S.D/2],S.W+' م'],[[S.W/2,0,-S.D/2],[S.W/2,0,S.D/2],S.D+' م']];for(const i of S.items)if(mode==='all'||['farm','hangar','house','room','solar','pipe'].includes(i.t))lines.push(...dimLines(i,true));
  for(const[p,q,text]of lines){if(text.startsWith('المساحة')){const i=toP([(p[0]+q[0])/2,0,(p[2]+q[2])/2]);txt(x,text,i[0],i[1],3,'center',60,true);continue}const a=toP(p),b=toP(q),len=Math.hypot(b[0]-a[0],b[1]-a[1]);if(len<5)continue;const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;if(used.some(u=>Math.abs(u[0]-mx)<13&&Math.abs(u[1]-my)<3.5))continue;used.push([mx,my]);
   x.strokeStyle='#b0005e';x.lineWidth=.18;x.beginPath();x.moveTo(...a);x.lineTo(...b);const nx=-(b[1]-a[1])/len,ny=(b[0]-a[0])/len;for(const e of[a,b]){x.moveTo(e[0]-nx*1.2,e[1]-ny*1.2);x.lineTo(e[0]+nx*1.2,e[1]+ny*1.2)}x.stroke();
   let ang=Math.atan2(b[1]-a[1],b[0]-a[0]);if(ang>Math.PI/2+1e-6)ang-=Math.PI;if(ang<-Math.PI/2+1e-6)ang+=Math.PI;x.save();x.translate(mx,my);x.rotate(ang);x.font='2.6px system-ui,sans-serif';const tw=x.measureText(text).width+1;x.fillStyle='#fffc';x.fillRect(-tw/2,-3.6,tw,3.3);txt(x,text,0,-1.9,2.6);x.restore()}}
 // graphic scale bar keeps the drawing readable if the sheet is resized
 const nice=[.5,1,2,5,10,20,50,100,200,500,1000].reverse().find(m=>m*mpm<=45)||.5,seg=nice*mpm,sx=LEFT+6,sy=L.H-EDGE-8;if(sx+seg<L.W-EDGE-TB.w-3||L.H-EDGE-TB.h-5>oy+dh){const yy=sx+seg<L.W-EDGE-TB.w-3?sy:L.H-EDGE-TB.h-5;for(let i=0;i<4;i++){x.fillStyle=i%2?'#fff':'#000';x.fillRect(sx+seg*i/4,yy,seg/4,1.6)}rect(x,sx,yy,seg,1.6,.2);txt(x,'0',sx,yy+4,2.4);txt(x,nice+' م',sx+seg,yy+4,2.4)}
 if($('o-north').checked){const nx=L.W-EDGE-9,ny=EDGE+13;x.save();x.translate(nx,ny);x.rotate(site().north*Math.PI/180);x.fillStyle='#000';x.beginPath();x.moveTo(0,-7);x.lineTo(3.5,4);x.lineTo(0,1.5);x.lineTo(-3.5,4);x.fill();txt(x,'N',0,8,4,'center',10,true);x.restore()}
 frame(x,L,'مسقط أفقي','1:'+L.n,page,pages);return P.cn}
function viewPage(L,dpi,page,pages){const P=newPage(L,dpi),{x,k}=P,aw=L.W-LEFT-EDGE-2*PAD,ah=L.H-2*EDGE-TB.h-2*PAD,rk=Math.min(1,4096/Math.max(aw*k,ah*k)),cm=new T.PerspectiveCamera(40,aw/ah,.5,60000),span=Math.max(L.b.d,L.b.w*ah/aw,L.b.w*.7),r=span*2.15,th=.7,ph=.9;
 cm.position.set(L.b.x+r*Math.sin(ph)*Math.sin(th),r*Math.cos(ph),L.b.z+r*Math.sin(ph)*Math.cos(th));cm.lookAt(L.b.x,0,L.b.z);x.drawImage(snapshot(cm,Math.round(aw*k*rk),Math.round(ah*k*rk)),LEFT+PAD,EDGE+PAD,aw,ah);frame(x,L,'منظور ثلاثي الأبعاد','بدون مقياس',page,pages);return P.cn}
function tablePages(L,dpi){const rows=boq().split('\n'),per=Math.max(5,Math.floor((L.H-2*EDGE-TB.h-16)/6.5)),n=Math.ceil(rows.length/per);return Array.from({length:n},(_,i)=>(page,pages)=>{const P=newPage(L,dpi),{x}=P;rows.slice(i*per,(i+1)*per).forEach((t,j)=>txt(x,t,L.W-EDGE-8,EDGE+10+j*6.5,3.6,'right',L.W-LEFT-EDGE-16));frame(x,L,'جدول الكميات المبدئي','—',page,pages);return P.cn})}
function makeSheets(maxDpi=200){const L=layout(),dpi=Math.min(maxDpi,4200/(Math.max(L.W,L.H)/25.4)),jobs=[(p,n)=>planPage(L,dpi,p,n)];if($('o-3d').checked)jobs.push((p,n)=>viewPage(L,dpi,p,n));if($('o-boq').checked)jobs.push(...tablePages(L,dpi));
 return{L,pages:jobs.map((j,i)=>j(i+1,jobs.length))}}
// minimal PDF writer: one JPEG per page, page size set exactly in millimetres
async function toPdf(L,pages){const enc=new TextEncoder(),parts=[],offs=[];let size=0;const put=d=>{const b=typeof d==='string'?enc.encode(d):d;parts.push(b);size+=b.length};const obj=(n,body)=>{offs[n]=size;put(`${n} 0 obj\n`);for(const b of body)put(b);put('\nendobj\n')};
 const pt=mm=>(mm*72/25.4).toFixed(3),W=pt(L.W),H=pt(L.H);put('%PDF-1.4\n');obj(1,['<< /Type /Catalog /Pages 2 0 R /ViewerPreferences << /PrintScaling /None >> >>']);obj(2,[`<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_,i)=>`${3+i*3} 0 R`).join(' ')}] >>`]);
 for(let i=0;i<pages.length;i++){const n=3+i*3,cn=pages[i],blob=await new Promise(r=>cn.toBlob(r,'image/jpeg',.92));if(!blob)throw new Error('render');const jpg=new Uint8Array(await blob.arrayBuffer()),body=`q ${W} 0 0 ${H} 0 0 cm /Im0 Do Q`;
  obj(n,[`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im0 ${n+2} 0 R >> >> /Contents ${n+1} 0 R >>`]);obj(n+1,[`<< /Length ${body.length} >>\nstream\n${body}\nendstream`]);obj(n+2,[`<< /Type /XObject /Subtype /Image /Width ${cn.width} /Height ${cn.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`,jpg,'\nendstream'])}
 const xref=size,count=3+pages.length*3;put(`xref\n0 ${count}\n0000000000 65535 f \n`);for(let n=1;n<count;n++)put(String(offs[n]).padStart(10,'0')+' 00000 n \n');put(`trailer\n<< /Size ${count} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);return new Blob(parts,{type:'application/pdf'})}
const hosted=()=>!!window.claude?.use;
// inside the Android app a blob download does nothing: write the file to the app cache and open the share sheet
async function deliver(name,blob){const C=window.Capacitor;if(C?.isNativePlatform?.()){const F=C.Plugins?.Filesystem,Sh=C.Plugins?.Share;if(!F||!Sh)throw new Error('plugins');
  const data=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]);r.onerror=no;r.readAsDataURL(blob)});
  const w=await F.writeFile({path:name,data,directory:'CACHE'});await Sh.share({title:name,files:[w.uri],dialogTitle:'حفظ أو مشاركة الملف'});return}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
async function savePdf(){const note=t=>$('o-msg').textContent=t;note('جاري تجهيز الملف…');await new Promise(r=>setTimeout(r,60));
 try{const{L,pages}=makeSheets(),blob=await toPdf(L,pages),name=`${(S.name||'مخطط').replace(/[\\/:*?"<>|]/g,'-')}-${$('o-size').value}-1-${L.n}.pdf`;
  if(hosted()){const dl=await window.claude.use('downloads');if(!dl)return note('الحفظ غير متاح في هذا العرض. افتح الرابط في المتصفح، أو استخدم ملف البرنامج.');await dl.save({filename:name,data:blob})}
  else{await deliver(name,blob)}
  note(hosted()?'تم حفظ ملف PDF':'تم تجهيز ملف PDF للتنزيل')}
 catch(e){note(e?.code==='declined'?'تم إلغاء الحفظ':e?.code==='host_unavailable'?'هذا التطبيق لا يدعم حفظ الملفات. افتح الرابط في متصفح الجوال أو على الكمبيوتر.':e?.code==='rate_limited'?'انتظر قليلاً ثم حاول مرة ثانية':'تعذر إنشاء الملف. جرب ورقة أصغر.')}}
function printSheets(){const{L,pages}=makeSheets(),area=$('printarea');$('pagecss').textContent=`@page{size:${L.W}mm ${L.H}mm;margin:0}`;
 const imgs=pages.map(cn=>{const i=new Image();i.src=cn.toDataURL('image/jpeg',.92);i.style.width=L.W+'mm';i.style.height=(L.H-.5)+'mm';return i});area.replaceChildren(...imgs);Promise.all(imgs.map(i=>i.decode())).then(()=>window.print())}
$('printbtn').onclick=$('pbtn2').onclick=()=>{if(path)endPath();$('menu').hidden=true;$('o-msg').textContent='';$('o-print').textContent=hosted()?'🖨 للطباعة: احفظ PDF':'🖨 طباعة';$('o-help').textContent=hosted()?'الطباعة المباشرة غير متاحة داخل صفحة الرابط: احفظ PDF ثم افتحه واطبعه.':'';$('rdlg').hidden=false;pinfo()};
for(const id of['o-size','o-orient','o-scale'])$(id).onchange=pinfo;
$('o-pdf').onclick=savePdf;
$('o-print').onclick=()=>hosted()?savePdf():printSheets();
$('o-close').onclick=()=>$('rdlg').hidden=true;
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.code==='KeyP'){e.preventDefault();$('printbtn').onclick()}});

// print preview: the same sheets as the PDF, drawn at screen resolution
const setZoom=z=>{$('v-pages').classList.toggle('zoom',z);$('v-zoom').textContent=z?'🔍 ملاءمة العرض':'🔍 تكبير'};
async function preview(){const note=t=>$('o-msg').textContent=t;note('جاري تجهيز المعاينة…');$('o-view').disabled=true;await new Promise(r=>setTimeout(r,60));
 try{const{L,pages}=makeSheets(Math.min(150,2200/(Math.max(SHEETS[$('o-size').value][0],SHEETS[$('o-size').value][1])/25.4)));
  $('v-pages').replaceChildren(...pages.map((cn,i)=>{const fig=document.createElement('figure'),img=new Image(),cap=document.createElement('figcaption');img.src=cn.toDataURL('image/jpeg',.92);img.alt=cap.textContent=`صفحة ${i+1} من ${pages.length}`;img.onclick=()=>setZoom(!$('v-pages').classList.contains('zoom'));fig.append(img,cap);return fig}));
  $('v-info').textContent=`${L.name} · ${L.o==='l'?'أفقي':'عمودي'} · 1:${L.n} · ${pages.length} صفحة`;$('v-print').textContent=$('o-print').textContent;$('v-msg').textContent='';setZoom(false);note('');$('rdlg').hidden=true;$('vdlg').hidden=false;$('v-pages').scrollTop=0}
 catch(e){note('تعذر تجهيز المعاينة. جرب ورقة أصغر.')}$('o-view').disabled=false}
$('o-view').onclick=preview;
$('v-zoom').onclick=()=>setZoom(!$('v-pages').classList.contains('zoom'));
$('v-back').onclick=()=>{$('vdlg').hidden=true;$('rdlg').hidden=false;$('v-pages').replaceChildren();pinfo()};
// save and print reuse the settings dialog, where progress and errors are shown
$('v-pdf').onclick=()=>{$('v-back').onclick();$('o-pdf').onclick()};
$('v-print').onclick=()=>{$('v-back').onclick();$('o-print').onclick()};

// ---------- selection: several items, groups, locks ----------
const groupOf=i=>i.gid?S.items.filter(j=>j.gid===i.gid):[i];
function tapSelect(o,add,menu){if(multiMode&&!menu)add=true;
 if(!o){if(!add||multiMode){sel=null;multi.clear()}return}
 if(!add)return select(groupOf(o));
 const cur=new Set(picked()),g=groupOf(o),has=g.every(i=>cur.has(i));for(const i of g)has?cur.delete(i):cur.add(i);
 const l=S.items.filter(i=>cur.has(i));sel=null;multi.clear();for(const i of l)multi.add(i.id)}
$('tmulti').onclick=()=>{setPull(false);if(path)endPath();multiMode=!multiMode;if(multiMode){if(sel){multi.add(sel.id);sel=null}toast('اضغط على العناصر لإضافتها أو إزالتها')}build()};
const lockedIn=l=>{if(l.some(i=>i.lock)){toast('بعض العناصر مقفلة. افتح القفل أولاً');return true}return false};
$('mgroup').onclick=()=>{const l=picked();if(l.length<2)return;snap();const g=nid++;for(const i of l)i.gid=g;multiMode=false;save();build();toast('تم التجميع')};
$('mungroup').onclick=()=>{snap();for(const i of picked())delete i.gid;save();build();toast('تم فك التجميع')};
$('mlock').onclick=$('qlock').onclick=()=>{const l=picked();if(!l.length)return;snap();const v=!l.every(i=>i.lock);for(const i of l)v?i.lock=true:delete i.lock;save();build()};
$('dup').onclick=$('mdup').onclick=()=>{const l=picked();if(!l.length)return;snap();const n=fresh(l);for(const i of n){i.x+=.5;i.z+=.5}S.items.push(...n);select(n);save();build()};
$('del').onclick=$('mdel').onclick=remove;
$('mrot').onclick=()=>{const l=picked();if(!l.length||lockedIn(l))return;snap();const b=boundsOf(l),cx=(b.min.x+b.max.x)/2,cz=(b.min.z+b.max.z)/2;for(const i of l){const x=i.x,z=i.z;i.x=+(cx-(z-cz)).toFixed(3);i.z=+(cz+(x-cx)).toFixed(3);i.a=(i.a+90)%360}save();build()};
$('mclear').onclick=()=>{sel=null;multi.clear();multiMode=false;build()};
// real footprint of items (coverage circles and see-through fills are ignored)
function boundsOf(list){objs.updateMatrixWorld(true);const out=new T.Box3(),set=new Set(list);for(const g of objs.children)if(set.has(g.userData.it))g.traverse(o=>{if(o.isMesh&&!o.userData.soft)out.expandByObject(o)});return out}

// ---------- smart snapping ----------
function snapPts(i){const a=i.a*Math.PI/180,c=Math.cos(a),n=Math.sin(a),P=(x,z)=>[i.x+x*c-z*n,i.z+x*n+z*c],ring=p=>p.flatMap((q,k)=>{const r=p[(k+1)%p.length];return[q,[(q[0]+r[0])/2,(q[1]+r[1])/2]]});
 if(i.t==='pipe')return i.pts.map(p=>P(...p));
 if(i.t==='poly'||i.t==='farm')return ring(i.pts).map(p=>P(...p));
 if(ROUND.has(i.t)||['sprinkler','pivot','tank','well','palm','tree'].includes(i.t))return[[0,0],[i.w/2,0],[-i.w/2,0],[0,i.w/2],[0,-i.w/2]].map(p=>P(...p));
 let w=i.w,d=i.d;if(i.t==='solar'){const m=solarDims(i);w=m.W;d=m.D}if(ISROW(i.t))w=(i.n-1)*i.gap+i.w;
 const box=ring([[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]]);return[[0,0],...(WALLS.has(i.t)||i.t==='fence'?[[-w/2,0],[w/2,0]]:[]),...box].map(p=>P(...p))}
const floorPts=()=>[[-S.W/2,-S.D/2],[S.W/2,-S.D/2],[S.W/2,S.D/2],[-S.W/2,S.D/2]];
const pxPerM=()=>{const H=$('v').clientHeight;return top?H/(cam.r*.7):H/(2*Math.tan(Math.PI/8)*cam.r)};
function snapTap(e){const cm=view(),b=cv.getBoundingClientRect(),all=[...floorPts(),...path.pts,...S.items.flatMap(snapPts)];let best=16,out=null;
 for(const p of all){const v=new T.Vector3(p[0],0,p[1]).project(cm);if(v.z>1)continue;const d=Math.hypot((v.x+1)/2*b.width+b.left-e.clientX,(1-v.y)/2*b.height+b.top-e.clientY);if(d<best){best=d;out=[p[0],p[1]]}}return out}
function dragTargets(list){const moving=new Set(list.map(l=>l[0])),others=S.items.filter(i=>!moving.has(i)),edges=l=>{const b=boundsOf(l);return b.isEmpty()?null:b};
 const xs=[-S.W/2,S.W/2],zs=[-S.D/2,S.D/2];for(const i of others.slice(0,300)){if(i.t==='farm'||i.t==='pipe')continue;const b=edges([i]);if(b){xs.push(b.min.x,b.max.x);zs.push(b.min.z,b.max.z)}}
 const walls=list.every(([i])=>WALLS.has(i.t)||i.t==='fence'),ends=i=>snapPts(i).slice(0,3);
 return{pts:[...floorPts(),...others.flatMap(i=>walls&&(WALLS.has(i.t)||i.t==='fence')?ends(i):snapPts(i))],mine:list.length<40?list.flatMap(([i])=>walls?ends(i):snapPts(i)):[],box:edges([...moving]),xs,zs}}
// corner-to-corner first, otherwise line up edges on each axis
function dragSnap(t,mx,mz){const tol=11/pxPerM();let best=tol,hit=null;
 for(const[x,z]of t.mine)for(const q of t.pts){const dx=q[0]-x-mx,dz=q[1]-z-mz;if(Math.abs(dx)>best||Math.abs(dz)>best)continue;const d=Math.hypot(dx,dz);if(d<best){best=d;hit=[dx,dz,q]}}
 if(hit){mark=hit[2];return{x:mx+hit[0],z:mz+hit[1]}}
 if(t.box){const axis=(m,lo,hi,list)=>{let b=tol,d=0;for(const e of[lo+m,hi+m])for(const v of list)if(Math.abs(v-e)<b){b=Math.abs(v-e);d=v-e}return m+d};return{x:axis(mx,t.box.min.x,t.box.max.x,t.xs),z:axis(mz,t.box.min.z,t.box.max.z,t.zs)}}return{x:mx,z:mz}}
$('tsnap').onclick=()=>{snapOn=!snapOn;mark=null;$('tsnap').textContent=snapOn?'🧲 التقاط: مفعّل':'🧲 التقاط: متوقف';draw()};

// ---------- typing exact sizes while drawing ----------
const LINEAR=k=>k!=='free'&&k!=='calib'&&k!=='rect'&&k!=='circle';
// default direction: toward the mouse, else a right angle from the last segment
function autoAngle(){const p=path.pts,l=p.at(-1);if(hover&&Math.hypot(hover[0]-l[0],hover[1]-l[1])>.05)return Math.round(Math.atan2(-(hover[1]-l[1]),hover[0]-l[0])*180/Math.PI/15)*15;
 if(lastTyped!==null)return(lastTyped+90)%360;if(p.length>1){const a=p.at(-2);return Math.round(Math.atan2(-(l[1]-a[1]),l[0]-a[0])*180/Math.PI)+90}return 0}
function typedUi(){const on=!!path&&path.pts.length>0&&path.k!=='free'&&path.k!=='calib';$('typed').hidden=!on;if(!on)return;const k=path.k;$('l-len').firstChild.textContent=k==='rect'?'العرض م':k==='circle'?'نصف القطر م':'الطول م';$('l-ang').hidden=k==='circle';$('l-ang').firstChild.textContent=k==='rect'?'العمق م':'الزاوية°';$('tang').placeholder=LINEAR(k)?autoAngle():'';$('angtip').hidden=!LINEAR(k)}
function addTyped(){if(!path?.pts.length)return;const len=parseFloat($('tlen').value),second=parseFloat($('tang').value),l=path.pts.at(-1),r=v=>+v.toFixed(3),sx=hover&&hover[0]<l[0]?-1:1,sz=hover&&hover[1]<l[1]?-1:1;if(!(len>0&&len<=2000))return toast('اكتب الطول بالمتر');
 if(path.k==='rect'){if(!(second>0&&second<=2000))return toast('اكتب العمق بالمتر');path.pts.push([r(l[0]+sx*len),r(l[1]+sz*second)])}
 else if(path.k==='circle')path.pts.push([r(l[0]+len),l[1]]);
 else{const ang=isFinite(second)?second:autoAngle();lastTyped=ang;path.pts.push([r(l[0]+len*Math.cos(ang*Math.PI/180)),r(l[1]-len*Math.sin(ang*Math.PI/180))])}
 $('tlen').value=$('tang').value='';hover=mark=null;
 if(path.k==='rect'||path.k==='circle')return finishTwo();
 const n=path.pts.at(-1);if(Math.abs(n[0]-cam.x)>cam.r*.2||Math.abs(n[1]-cam.z)>cam.r*.25){cam.x=n[0];cam.z=n[1]}build()}
$('tadd').onclick=addTyped;
for(const id of['tlen','tang'])$(id).onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();addTyped()}};
cv.addEventListener('pointermove',e=>{if(!path||e.pointerType!=='mouse'||pts.size)return;ray(e);const g=gp();if(!g)return;hover=[g.x,g.z];mark=snapOn&&!e.altKey&&path.k!=='free'?snapTap(e):null;if(path.pts.length&&LINEAR(path.k))$('tang').placeholder=autoAngle();draw()});

// ---------- array copy ----------
function arrayPlan(){const l=picked(),b=boundsOf(l),w=b.max.x-b.min.x,d=b.max.z-b.min.z,num=id=>parseFloat($(id).value),nx=Math.round(num('a-nx')),nz=Math.round(num('a-nz')),gx=num('a-gx'),gz=num('a-gz');
 const ok=l.length&&nx>=1&&nz>=1&&nx<=100&&nz<=100&&gx>=0&&gz>=0&&gx<=500&&gz<=500,total=ok?nx*nz:0,added=(total-1)*l.length;return{l,w,d,nx,nz,gx,gz,ok:ok&&total>1&&added<=600&&S.items.length+added<=2000,total,added,sx:$('a-dx').value==='-1'?-1:1,sz:$('a-dz').value==='-1'?-1:1}}
function arrayInfo(){const p=arrayPlan();$('a-apply').disabled=!p.ok;$('a-info').textContent=p.ok?`النتيجة: ${p.total} نسخة (مع الأصل) · المساحة الكلية ${(p.nx*p.w+(p.nx-1)*p.gx).toFixed(2)} × ${(p.nz*p.d+(p.nz-1)*p.gz).toFixed(2)} م`:p.added>600?'العدد كبير. الحد 600 عنصر جديد في المرة الواحدة':'اكتب أعداداً صحيحة (أكثر من نسخة واحدة) ومسافات موجبة'}
$('qarr').onclick=$('marr').onclick=()=>{if(!picked().length)return;$('adlg').hidden=false;arrayInfo()};
for(const id of['a-nx','a-nz','a-gx','a-gz','a-dx','a-dz'])$(id).oninput=arrayInfo;
$('a-close').onclick=()=>$('adlg').hidden=true;
$('a-apply').onclick=()=>{const p=arrayPlan();if(!p.ok)return;snap();const all=[...p.l];
 for(let j=0;j<p.nz;j++)for(let i=0;i<p.nx;i++){if(!i&&!j)continue;const c=fresh(p.l);for(const it of c){it.x=+(it.x+p.sx*i*(p.w+p.gx)).toFixed(3);it.z=+(it.z+p.sz*j*(p.d+p.gz)).toFixed(3)}S.items.push(...c);all.push(...c)}
 $('adlg').hidden=true;sel=null;multi.clear();for(const i of all)multi.add(i.id);multiMode=false;save();build();toast(`تمت إضافة ${p.added} عنصر. استخدم "تجميع" لتحريكها معاً`)};

// ---------- backup files (with the ground picture) ----------
async function saveFile(name,blob){try{if(hosted()){const dl=await window.claude.use('downloads');if(!dl)return say('التنزيل غير متاح في هذا العرض. استخدم "نص المشروع".');await dl.save({filename:name,data:blob})}else{await deliver(name,blob)}say(hosted()?'تم حفظ الملف':'تم تجهيز الملف للتنزيل')}
 catch(e){say(e?.code==='declined'?'تم إلغاء الحفظ':e?.code==='rate_limited'?'انتظر قليلاً ثم حاول مرة ثانية':'تعذر حفظ الملف هنا. جرب من متصفح آخر أو استخدم "نص المشروع".')}}
const fileName=n=>n.replace(/[\\/:*?"<>|]/g,'-'),stamp=()=>new Date().toLocaleDateString('en-CA'),jsonBlob=o=>new Blob([JSON.stringify(o)],{type:'application/json'});
$('jdown').onclick=()=>{disarm();const name=$('jname').value.trim()||S.name||'مشروع';saveFile(`${fileName(name)}-${stamp()}.json`,jsonBlob({app:'room-designer',data:{...S,name},pic:picData()}))};
$('jall').onclick=()=>{disarm();const l=projects();if(!l.length)return say('لا توجد مشاريع محفوظة. احفظ مشروعك أولاً.');saveFile(`نسخة-احتياطية-${stamp()}.json`,jsonBlob({app:'room-designer',projects:l,prices:stored2('room3dprices'),company:stored2('room3dcompany')}))};
$('jfile').onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f)return;disarm();$('jfileok').hidden=true;f.text().then(t=>{let o;try{o=JSON.parse(t)}catch(err){return say('الملف غير صالح')}
 if(o?.app==='room-designer'&&Array.isArray(o.projects)){restorePrices(o);const have=projects(),inc=o.projects.filter(p=>p&&typeof p.name==='string'&&valid(p.data));if(!inc.length)return say('لا توجد مشاريع صالحة في الملف');
  // never overwrite: a clashing name gets a new one
  const added=[];for(const p of inc){const same=have.find(q=>q.name===p.name);if(same&&JSON.stringify(same.data)===JSON.stringify(p.data)&&JSON.stringify(same.pic)===JSON.stringify(p.pic))continue;let name=p.name,n=2;while([...have,...added].some(q=>q.name===name))name=`${p.name} (${n++})`;added.push({name,date:String(p.date||''),data:{...p.data,name},pic:okPic(p.pic)?p.pic:null})}
  if(!added.length)return say('كل مشاريع الملف موجودة عندك');if(!putProjects([...added,...have]))return say('لم تتم الاستعادة: ذاكرة المتصفح لا تكفي');list();return say(`تمت استعادة ${added.length} مشروع إلى القائمة`)}
 const data=o?.app==='room-designer'?o.data:o,pic=o?.app==='room-designer'&&okPic(o.pic)?o.pic:null;if(!valid(data))return say('الملف لا يحتوي مشروعاً صالحاً');
 const run=()=>openProject(data,pic,()=>{$('jdlg').hidden=true});
 if(unsaved()){say('العمل الحالي غير محفوظ وسيضيع إذا فتحت الملف.');const b=$('jfileok');b.hidden=false;b.onclick=()=>{b.hidden=true;run()}}else run()})};
uiSync();

// ---------- sun and shade ----------
function okSite(v){return!!v&&[['lat',-66,66],['lon',-180,180],['tz',-12,14],['north',-360,360]].every(([k,a,b])=>Number.isFinite(v[k])&&v[k]>=a&&v[k]<=b)}
function site(){return S.site||SITE}
function compassName(az){return['شمال','شمال شرقي','شرق','جنوب شرقي','جنوب','جنوب غربي','غرب','شمال غربي'][Math.round(az/45)%8]}
// panels face the low edge (local +z); screen up is -z and "north" turns clockwise from it
function panelAz(i){return((180+i.a-site().north)%360+360)%360}
const ymd=()=>{const v=($('sdate').value||new Date().toLocaleDateString('en-CA')).split('-').map(Number);return v};
function sunFor(clock){const[y,m,d]=ymd(),{decl,eot}=declEot(dayOfYear(y,m,d)),c=site();return sunAt(c.lat,decl,solarHour(clock,c.lon,c.tz,eot))}
// unit vector toward the sun in drawing coordinates
function sunVec(p){const b=(p.az+site().north)*Math.PI/180,a=p.alt*Math.PI/180;return new T.Vector3(Math.sin(b)*Math.cos(a),Math.sin(a),-Math.cos(b)*Math.cos(a))}
let catcher=null;
function sceneBox(){const b=new T.Box3(new T.Vector3(-S.W/2,0,-S.D/2),new T.Vector3(S.W/2,.1,S.D/2));if(S.items.length)b.union(boundsOf(S.items));return b}
function applyShade(){const on=shade;R.shadowMap.enabled=on;dl.castShadow=on;
 if(catcher){scene.remove(catcher);catcher.geometry.dispose();catcher.material.dispose();catcher=null}
 objs.traverse(o=>{if(o.isMesh){const solid=!o.userData.soft&&!o.material.transparent;o.castShadow=on&&solid;o.receiveShadow=on&&solid}});
 floor.traverse(o=>{if(o.isMesh)o.receiveShadow=false});
 if(!on){hemi.intensity=2;dl.intensity=1;dl.position.set(5,12,7);dl.target.position.set(0,0,0);scene.background=new T.Color('#e9eef2');return}
 const b=sceneBox(),size=b.getSize(new T.Vector3());catcher=new T.Mesh(new T.PlaneGeometry(size.x+2,size.z+2),new T.ShadowMaterial({opacity:.42,depthWrite:false}));catcher.rotation.x=-Math.PI/2;const c=b.getCenter(new T.Vector3());catcher.position.set(c.x,.012,c.z);catcher.receiveShadow=true;scene.add(catcher);
 const map=Math.min(innerWidth<900?2048:4096,R.capabilities.maxTextureSize);if(dl.shadow.mapSize.x!==map){dl.shadow.mapSize.set(map,map);dl.shadow.map?.dispose();dl.shadow.map=null}
 aimSun()}
function aimSun(){const clock=+$('stime').value,p=sunFor(clock),up=p.alt>0;sunNow=p;const b=sceneBox(),c=b.getCenter(new T.Vector3()),r=b.getSize(new T.Vector3()).length()/2+1,v=sunVec({az:p.az,alt:Math.max(p.alt,1)});
 dl.target.position.copy(c);dl.position.copy(c).addScaledVector(v,r*2);dl.target.updateMatrixWorld();const k=dl.shadow.camera;Object.assign(k,{left:-r,right:r,top:r,bottom:-r,near:.1,far:r*4});k.updateProjectionMatrix();dl.shadow.bias=-.0004;dl.shadow.normalBias=Math.min(.08,r/1500);
 dl.castShadow=up;dl.intensity=up?2.1:0;hemi.intensity=up?1.25:.7;if(catcher)catcher.visible=up;scene.background=new T.Color(up?'#e9eef2':'#8c96a3');
 const hh=Math.floor(clock),mm=String(Math.round((clock-hh)*60)).padStart(2,'0');$('sinfo').textContent=up?`الساعة ${hh}:${mm} · ارتفاع الشمس ${p.alt.toFixed(0)}° · اتجاهها ${p.az.toFixed(0)}° (${compassName(p.az)})`:`الساعة ${hh}:${mm} · الشمس تحت الأفق`}
function compass(cm,el,W){const n=sunVec({az:0,alt:0}),c=new T.Vector3(cam.x,0,cam.z),pr=v=>{const q=v.clone().project(cm);return[q.x*W/2,-q.y*$('v').clientHeight/2]},a=pr(c),b=pr(c.clone().addScaledVector(n,cam.r*.05)),len=Math.hypot(b[0]-a[0],b[1]-a[1])||1,dx=(b[0]-a[0])/len,dy=(b[1]-a[1])/len,ox=W-34,oy=108;
 el('circle',{cx:ox,cy:oy,r:24,class:'cmpbg'});el('polygon',{points:`${ox+dx*18},${oy+dy*18} ${ox-dy*6},${oy+dx*6} ${ox+dy*6},${oy-dx*6}`,class:'cmpn'});el('text',{x:ox-dx*12,y:oy-dy*12+4,class:'cmpt'}).textContent='N'}
let playT=null;
function stopPlay(){clearInterval(playT);playT=null;$('splay').textContent='▶ تشغيل'}
function closeShade(){stopPlay();shade=false;$('sunbar').hidden=true;$('tshade').classList.remove('on');build()}
function siteFill(){const c=site();for(const k of['lat','lon','tz','north'])$('g-'+k).value=c[k]}
$('tshade').onclick=()=>{if(shade&&!$('sunbar').hidden)return closeShade();if(path)endPath();const first=!shade;shade=true;if(!$('sdate').value)$('sdate').value=new Date().toLocaleDateString('en-CA');siteFill();$('sunbar').hidden=false;$('lib').classList.remove('open');$('tshade').classList.add('on');if(first)build()};
$('sclose2').onclick=closeShade;
const retime=()=>{if(shade){aimSun();draw()}};
$('stime').oninput=retime;
$('sdate').onchange=()=>retime();
for(const b of document.querySelectorAll('[data-day]'))b.onclick=()=>{$('sdate').value=`${ymd()[0]}-${b.dataset.day}`;retime()};
$('splay').onclick=()=>{if(playT)return stopPlay();$('splay').textContent='⏸ إيقاف';playT=setInterval(()=>{let t=+$('stime').value+.25;if(t>19)t=5;$('stime').value=t;retime()},180)};
for(const k of['lat','lon','tz','north'])$('g-'+k).onchange=e=>{const c={...site(),[k]:parseFloat(e.target.value)};if(!okSite(c)){toast('قيمة خارج الحدود');return siteFill()}snap();S.site=c;save();build()};

// ---------- shade study for one panel base ----------
function samplePoints(base){const m=solarDims(base),tl=base.tilt*Math.PI/180,per=Math.max(1,Math.floor(Math.sqrt(900/m.panels))),a=base.a*Math.PI/180,c=Math.cos(a),n=Math.sin(a),world=(x,y,z)=>new T.Vector3(base.x+x*c-z*n,(base.y||0)+y,base.z+x*n+z*c),out=[],step=Math.max(1,Math.ceil(m.panels/900));let count=0;
 for(let j=0;j<base.g;j++){const x0=-m.W/2+(j%m.nx)*(m.gw+base.gapx),zc=-m.D/2+Math.floor(j/m.nx)*(m.gd+base.gapz)+m.gd/2;for(let i=0;i<base.c;i++)for(let k=0;k<base.rr;k++){if(count++%step)continue;for(let u=0;u<per;u++)for(let v=0;v<per;v++){const x=x0+i*(pe(base).w+.02)+pe(base).w*(u+.5)/per,s=-m.sl/2+k*(pe(base).l+.02)+pe(base).l*(v+.5)/per,lift=.06;
   out.push(world(x,base.base+m.rise/2-s*Math.sin(tl)+lift*Math.cos(tl),zc+s*Math.cos(tl)+lift*Math.sin(tl)))}}}
 const normal=new T.Vector3(-Math.sin(tl)*n,Math.cos(tl),Math.sin(tl)*c);return{pts:out,normal}}
async function study(base){const was=shade;const{pts:smp,normal}=samplePoints(base);objs.updateMatrixWorld(true);const blockers=[];objs.traverse(o=>{if(o.isMesh&&!o.userData.soft&&!o.material.transparent)blockers.push(o)});const ray2=new T.Raycaster(),rows=[];
 for(let h=6;h<=18;h++){const p=sunFor(h);if(p.alt<=3){continue}const dir=sunVec(p);if(dir.dot(normal)<=0){rows.push({h,behind:true});continue}let hit=0;for(const q of smp){ray2.set(q,dir);ray2.far=Infinity;if(ray2.intersectObjects(blockers,false).length)hit++}rows.push({h,pct:100*hit/smp.length});$('sh-out').textContent=`جاري الفحص… ${h}:00`;await new Promise(r=>setTimeout(r,0))}
 return{rows,n:smp.length}}
let studied=null;
function shInfo(){const i=studied,c=site(),from=+$('sh-from').value,to=+$('sh-to').value,[y]=ymd(),[m,d]=$('sh-day').value.split('-').map(Number),{decl}=declEot(dayOfYear(y,m,d)),rise=solarDims(i).rise,ok=from>=5&&to<=19&&from<to,g=ok?rowGap(c.lat,decl,rise,panelAz(i),from,to):null;
 $('sh-face').textContent=`الألواح تتجه ${panelAz(i).toFixed(0)}° (${compassName(panelAz(i))})`;$('sh-apply').disabled=!ok||g.low||g.gap>20;
 $('sh-gap').textContent=!ok?'حدد فترة صحيحة بين 5 و19':g.low?'الشمس منخفضة جداً في جزء من الفترة. ضيّق الفترة.':`الفراغ المقترح بين الصفوف: ${(Math.ceil(g.gap*20-1e-9)/20).toFixed(2)} م (الحالي ${i.gapz} م)\nفرق ارتفاع الصف الواحد: ${rise.toFixed(2)} م`+(i.g<=i.gx?'\nالقاعدة الحالية صف واحد؛ الفراغ يؤثر عند وجود أكثر من صف.':'');return ok&&!g.low?Math.ceil(g.gap*20-1e-9)/20:null}
$('sh-open').onclick=()=>{if(!sel||sel.t!=='solar')return;studied=sel;if(!$('sdate').value)$('sdate').value=new Date().toLocaleDateString('en-CA');$('sh-out').textContent='';$('sh-date').textContent=$('sdate').value;$('sh-sdate').value=$('sdate').value;$('shdlg').hidden=false;shInfo()};
for(const id of['sh-day','sh-from','sh-to'])$(id).oninput=shInfo;
$('sh-sdate').onchange=e=>{if(e.target.value){$('sdate').value=e.target.value;$('sh-out').textContent='';shInfo()}};
$('sh-apply').onclick=()=>{const g=shInfo(),i=studied;if(g===null||!S.items.includes(i))return;if(i.lock)return toast('القاعدة مقفلة');snap();i.gapz=g;save();build();shInfo();$('sh-out').textContent='تم تطبيق الفراغ على القاعدة'};
$('sh-south').onclick=()=>{const i=studied;if(i.lock)return toast('القاعدة مقفلة');snap();const target=site().lat>=0?180:0;i.a=((target-180+site().north)%360+360)%360;save();build();shInfo();$('sh-out').textContent=''};
let studying=false;
$('sh-run').onclick=async()=>{if(studying)return;studying=true;$('sh-run').disabled=true;const base=studied;try{const{rows,n}=await study(base);const lines=rows.map(r=>`${String(r.h).padStart(2,'0')}:00   ${r.behind?'الشمس خلف مستوى الألواح':r.pct<.5?'✅ لا ظل':`⚠️ مظلل ${r.pct.toFixed(0)}%`}`);
  $('sh-out').textContent=lines.length?`نسبة نقاط الألواح المظللة يوم ${$('sdate').value} (بالتوقيت المحلي):\n${lines.join('\n')}\n\nفحص ${n} نقطة من العناصر المرسومة فقط.`:'الشمس منخفضة طوال ساعات الفحص'}catch(e){$('sh-out').textContent='تعذر إكمال الفحص'}studying=false;$('sh-run').disabled=false};
$('sh-close').onclick=()=>$('shdlg').hidden=true;
$('sh-view').onclick=()=>{$('shdlg').hidden=true;if(!shade||$('sunbar').hidden)$('tshade').onclick()};

// ---------- price quote ----------
function okQuote(q){return!!q&&typeof q==='object'&&!Array.isArray(q)&&!!q.lines&&typeof q.lines==='object'&&Array.isArray(q.custom)&&q.custom.every(c=>c&&typeof c==='object')}
function stored2(k){try{const v=JSON.parse(localStorage.getItem(k));return v&&typeof v==='object'&&!Array.isArray(v)?v:{}}catch(e){return{}}}
function store2(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}
// restoring a backup only fills what is missing, current prices win
function restorePrices(o){for(const[k,v]of[['room3dprices',o.prices],['room3dcompany',o.company]])if(v&&typeof v==='object'&&!Array.isArray(v))store2(k,{...v,...stored2(k)})}
const ltr=t=>'⁦'+t+'⁩',num=v=>+(+v).toFixed(2),dimTxt=(...v)=>ltr(v.map(num).join('×'));
function quoteRows(){const m=new Map(),add=(name,unit,qty,off)=>{const key='a:'+name+'|'+unit,r=m.get(key);if(r)r.qty+=qty;else m.set(key,{key,name,unit,qty,off:!!off})};
 for(const i of S.items){const t=i.t;
  if(t==='pipe'){if(i.k!=='line')add(PIPES[i.k][0]+(i.dia?` قطر ${i.dia} مم`:''),'م',plen(i.pts));continue}
  if(t==='farm'){if(i.fence)add('سور محيط المزرعة','م',perim(i.pts));continue}
  if(t==='solar'){const k=solarDims(i);add(`لوح شمسي ${i.wp||SOLAR.wp} واط ${dimTxt(i.pw,i.pl)} م`,'لوح',k.panels);add('هيكل تثبيت الألواح الشمسية','لوح',k.panels);continue}
  if(t==='roof'){add(`${label(i)} ${dimTxt(i.w,i.d)} م`,'م²',rarea(i));continue}
  if(t==='hangar'){add(`${label(i)} ${dimTxt(i.w,i.d)} م بارتفاع ${num(i.h)} م (الهيكل)`,'م²',i.w*i.d);if(i.zinc!==false)add('زنك سقف الهنجر','م²',roofW(i)*(i.d+.3));if(i.sides)add('زنك جوانب الهنجر (بدون مثلثات الواجهتين)','م²',2*i.d*i.h+2*i.w*i.h-Math.min(4,i.w*.6)*i.h+(hstyle(i)==='mono'?i.d*hrise(i):0));continue}
  if(WALLS.has(t)||t==='fence'){add(`${label(i)} بارتفاع ${num(i.h)} م`,'م',i.w);continue}
  if(t==='palm'||t==='tree'){add(t==='palm'?'نخلة':'شجرة','عدد',1);continue}
  if(ISROW(t)){add(t==='palmrow'?'نخلة':'شجرة','عدد',i.n);continue}
  if(t==='plot'){add('تجهيز قطعة زراعية','م²',i.w*i.d,true);continue}
  const cat=TYPES[t][5];if(t==='box3'||cat==='draw'||cat==='hidden'){add(label(i),'عدد',1,true);continue}
  add(OPEN.has(t)||['tank','room','house','roomkit','column','beam'].includes(t)?`${label(i)} ${t==='column'?`بارتفاع ${num(i.h)} م`:t==='beam'?`بطول ${num(i.w)} م`:OPEN.has(t)?dimTxt(i.w,i.h)+' م':dimTxt(i.w,i.d,i.h)+' م'}`:label(i),'عدد',1)}
 return[...m.values()].map(r=>({...r,qty:+r.qty.toFixed(2)}))}
const TERMS='الأسعار بالريال السعودي.\nالكميات مبدئية من الرسم وتعتمد بعد المعاينة في الموقع.\nمدة التنفيذ:\nطريقة الدفع:\nالضمان:';
const today=()=>new Date().toLocaleDateString('en-CA');
function quote(){if(!S.quote){const d=new Date(),p=n=>String(n).padStart(2,'0');S.quote={lines:{},custom:[],client:'',num:`Q-${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`,date:today(),days:'15',disc:'',discPct:false,vat:false,rate:'15',terms:stored2('room3dcompany').terms??TERMS,plan:true}}return S.quote}
// merged view of every line: automatic ones from the drawing, then the typed ones
function quoteLines(){const Q=quote(),book=stored2('room3dprices'),out=[];
 for(const r of quoteRows()){const e=Object.hasOwn(Q.lines,r.key)?Q.lines[r.key]:(Q.lines[r.key]={});if(!Object.hasOwn(e,'price')&&Object.hasOwn(book,r.key))e.price=String(book[r.key]);
  out.push({auto:r,e,name:e.name??r.name,unit:e.unit??r.unit,qty:e.qty??String(r.qty),price:e.price??'',off:e.off??r.off})}
 for(const e of Q.custom)out.push({e,name:e.name??'',unit:e.unit??'',qty:e.qty??'1',price:e.price??'',off:!!e.off});return out}
// splits ticked lines into printable ones and ones that still need attention
function quoteCheck(){const good=[],bad=[];for(const l of quoteLines()){if(l.off)continue;const q=parseNum(l.qty),p=parseNum(l.price);if(!String(l.name).trim()||!(q>0)||p===null||!(p>=0))bad.push(l);else good.push({name:String(l.name).trim(),unit:String(l.unit),qty:q,price:p})}
 const Q=quote(),d=parseNum(Q.disc),r=parseNum(Q.rate),errs=[];if(Number.isNaN(d)||Q.discPct&&d>100)errs.push('قيمة الخصم غير صحيحة');if(Q.vat&&(r===null||!(r>=0&&r<=100)))errs.push('نسبة الضريبة غير صحيحة');
 const t=totals(good,d>0?d:0,Q.discPct,Q.vat,r>0?r:0);if(!Q.discPct&&d>0&&d*100>t.sub+.5)errs.push('الخصم أكبر من المجموع');return{good,bad,errs,t}}
function quoteSums(){const{good,bad,errs,t}=quoteCheck(),Q=quote(),rows=[['المجموع',t.sub]];if(t.discount)rows.push(['الخصم',-t.discount],['بعد الخصم',t.net]);if(Q.vat)rows.push([`ضريبة القيمة المضافة ${Q.rate}%`,t.vat]);rows.push(['الإجمالي المطلوب',t.total]);
 $('q-sum').replaceChildren(...rows.map(([a,b])=>{const d=document.createElement('div'),x=document.createElement('span'),y=document.createElement('b');x.textContent=a;y.textContent=`${ltr(money(b))} ر.س`;d.append(x,y);return d}));
 const w=[];if(bad.length)w.push(`${bad.length} بند محدد ينقصه سعر أو كمية أو اسم. أكمله، أو ألغ تحديده. (اكتب 0 إذا كان مشمولاً)`);w.push(...errs);if(!good.length&&!bad.length)w.push('لا توجد بنود محددة');$('q-warn').textContent=w.join('\n');$('q-skip').hidden=!bad.length;
 $('q-view').disabled=$('q-pdf').disabled=!!(bad.length||errs.length||!good.length)}
function lineTotal(el,l){const q=parseNum(l.qty),p=parseNum(l.price);el.textContent=q>=0&&p>=0&&q!==null&&p!==null?`${ltr(money(Math.round(q*p*100+1e-7)))} ر.س`:'—'}
function quoteList(){const nodes=quoteLines().map(l=>{const box=document.createElement('div');box.className='qline'+(l.off?' off':'');const top=document.createElement('div'),bottom=document.createElement('div'),sum=document.createElement('span');sum.className='qsum';top.className=bottom.className='qrow';
  const chk=document.createElement('input');chk.type='checkbox';chk.checked=!l.off;chk.setAttribute('aria-label','تضمين البند');chk.onchange=()=>{l.e.off=l.off=!chk.checked;box.classList.toggle('off',l.off);save();quoteSums()};
  const field=(k,title,cls,numeric)=>{const w=document.createElement('label'),i=document.createElement('input');w.className=cls;i.value=l[k];i.maxLength=numeric?16:140;if(numeric)i.inputMode='decimal';const mark=()=>i.classList.toggle('err',!!numeric&&Number.isNaN(parseNum(i.value)));mark();
   i.oninput=()=>{l[k]=l.e[k]=i.value;mark();if(k==='price'&&l.auto){const b=stored2('room3dprices'),v=parseNum(i.value);if(v>=0&&v!==null)b[l.auto.key]=v;else delete b[l.auto.key];store2('room3dprices',b)}lineTotal(sum,l);save();quoteSums()};if(title){const c=document.createElement('span');c.textContent=title;w.append(c)}else i.setAttribute('aria-label','البيان');w.append(i);return w};
  top.append(chk,field('name','','qname'));
  if(!l.auto){const x=document.createElement('button');x.textContent='🗑';x.title='حذف البند';x.onclick=()=>{const c=quote().custom;c.splice(c.indexOf(l.e),1);save();quoteList()};top.append(x)}
  bottom.append(field('qty','الكمية','qq',true),field('unit','الوحدة','qu'),field('price','سعر الوحدة','qp',true),sum);box.append(top,bottom);
  if(l.auto&&l.e.qty!==undefined&&l.e.qty!==String(l.auto.qty)){const r=document.createElement('button');r.className='qreset';r.textContent=`↺ الرجوع لكمية الرسم: ${l.auto.qty}`;r.onclick=()=>{delete l.e.qty;save();quoteList()};box.append(r)}
  lineTotal(sum,l);return box});
 $('q-lines').replaceChildren(...nodes);if(!nodes.length)$('q-lines').textContent='لا توجد بنود. ارسم عناصر، أو أضف بنداً من عندك.';quoteSums()}
const QF={'qc-name':'name','qc-phone':'phone','qc-address':'address','qc-vatno':'vatno'};
function quoteOpen(){if(path)endPath();$('menu').hidden=true;$('bdlg').hidden=true;const Q=quote(),C=stored2('room3dcompany');for(const[id,k]of Object.entries(QF))$(id).value=C[k]??'';for(const k of['client','num','date','days','disc','rate','terms'])$('q-'+k).value=Q[k]??'';$('q-disctype').value=Q.discPct?'pct':'sar';$('q-vat').checked=!!Q.vat;$('q-plan').checked=!!Q.plan;$('q-rate').disabled=!Q.vat;$('q-msg').textContent='';quoteList();$('qdlg').hidden=false;save()}
$('qopen').onclick=$('b-quote').onclick=quoteOpen;
for(const[id,k]of Object.entries(QF))$(id).oninput=()=>store2('room3dcompany',{...stored2('room3dcompany'),[k]:$(id).value});
for(const k of['client','num','date','days','disc','rate','terms'])$('q-'+k).oninput=()=>{quote()[k]=$('q-'+k).value;if(k==='terms')store2('room3dcompany',{...stored2('room3dcompany'),terms:$('q-terms').value});save();quoteSums()};
$('q-disctype').onchange=()=>{quote().discPct=$('q-disctype').value==='pct';save();quoteSums()};
$('q-vat').onchange=()=>{quote().vat=$('q-vat').checked;$('q-rate').disabled=!quote().vat;save();quoteSums()};
$('q-plan').onchange=()=>{quote().plan=$('q-plan').checked;save()};
for(const b of document.querySelectorAll('[data-add]'))b.onclick=()=>{const[name,unit]=b.dataset.add.split('|');quote().custom.push({name,unit,qty:'1',price:''});save();quoteList();const last=$('q-lines').lastElementChild;last.scrollIntoView({block:'center'});last.querySelector(name?'.qp input':'.qname input').focus()};
$('q-skip').onclick=()=>{for(const l of quoteCheck().bad)for(const m of quoteLines())if(m.e===l.e)m.e.off=true;save();quoteList()};
$('q-close').onclick=()=>$('qdlg').hidden=true;

// the quote sheet: A4 portrait
function wrap(x,text,max,size,bold){x.font=`${bold?'700 ':''}${size}px system-ui,sans-serif`;const out=[];for(const para of String(text).split('\n')){let line='';for(let word of para.split(' ')){const t=line?line+' '+word:word;if(x.measureText(t).width<=max){line=t;continue}if(line)out.push(line);while(x.measureText(word).width>max&&word.length>1){let n=word.length-1;while(n>1&&x.measureText(word.slice(0,n)).width>max)n--;out.push(word.slice(0,n));word=word.slice(n)}line=word}out.push(line)}return out}
function quoteSheets(dpi){const Q=quote(),C=stored2('room3dcompany'),{good,t}=quoteCheck(),W=210,H=297,M=12,right=W-M,L={W,H},pages=[];let P,x,y;
 const COLS=[['م',9],['البيان',83],['الوحدة',15],['الكمية',20],['سعر الوحدة',28],['الإجمالي',31]];
 const fresh=()=>{P=newPage(L,dpi);x=P.x;pages.push(P.cn);y=M},line=(a,b,c,d,w=.2,col='#555')=>{x.strokeStyle=col;x.lineWidth=w;x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke()},say2=(s,px,py,size=3.4,al='right',max,bold)=>txt(x,s,px,py,size,al,max,bold);
 const row=(cells,h,head)=>{if(head){x.fillStyle='#e9ecef';x.fillRect(M,y,W-2*M,h)}let r=right;cells.forEach((c,i)=>{const w=COLS[i][1];rect(x,r-w,y,w,h,.15);const ls=Array.isArray(c)?c:[c];ls.forEach((s,j)=>i===1&&!head?say2(s,r-1.8,y+h/2+(j-(ls.length-1)/2)*4.4,3.3,'right',w-3):say2(s,r-w/2,y+h/2+(j-(ls.length-1)/2)*4.4,head?3.2:3.3,'center',w-2,head));r-=w});y+=h};
 const header=()=>row(COLS.map(c=>c[0]),8,true),room=(need,table)=>{if(y+need>H-M-8){fresh();say2(`عرض سعر ${ltr(Q.num)} (تابع)`,right,y+3,3.6,'right',150,true);y+=9;if(table)header()}};
 fresh();say2(C.name||'',right,y+4,6,'right',120,true);let cy=y+11;for(const s of[C.address,C.phone&&`هاتف: ${ltr(C.phone)}`,Q.vat&&C.vatno&&`الرقم الضريبي: ${ltr(C.vatno)}`])if(s){say2(s,right,cy,3.4,'right',120);cy+=5}
 say2('عرض سعر',M,y+5,8,'left',60,true);const days=parseNum(Q.days),end=days>0&&Q.date?new Date(Date.parse(Q.date+'T12:00:00Z')+Math.round(days)*864e5).toISOString().slice(0,10):'',dm=v=>ltr(v.split('-').reverse().join('/'));
 let ly=y+13;for(const s of[`رقم العرض: ${ltr(Q.num)}`,Q.date&&`التاريخ: ${dm(Q.date)}`,end&&`ساري حتى: ${dm(end)}`])if(s){x.direction='rtl';say2(s,M,ly,3.4,'left',70);ly+=5}
 y=Math.max(cy,ly)+1;line(M,y,right,y,.6,'#000');y+=6;say2(`العميل: ${Q.client||''}`,right,y,4,'right',186,true);y+=6;say2(`المشروع: ${S.name||'—'}`,right,y,3.6,'right',186);y+=6;header();
 good.forEach((l,i)=>{const names=wrap(x,l.name,COLS[1][1]-3.6,3.3),h=Math.max(7,names.length*4.4+2.6);room(h,true);row([String(i+1),names,l.unit,ltr(num(l.qty).toLocaleString('en-US')),l.price===0?'مشمول':ltr(money(Math.round(l.price*100+1e-7))),l.price===0?'—':ltr(money(Math.round(l.qty*l.price*100+1e-7)))],h)});
 const sums=[['المجموع',t.sub]];if(t.discount)sums.push([Q.discPct?`الخصم ${Q.disc}%`:'الخصم',-t.discount],['بعد الخصم',t.net]);if(Q.vat)sums.push([`ضريبة القيمة المضافة ${Q.rate}%`,t.vat]);sums.push(['الإجمالي المطلوب',t.total]);
 room(sums.length*7.5+6);y+=3;sums.forEach(([a,b],i)=>{const last=i===sums.length-1;if(last){x.fillStyle='#e9ecef';x.fillRect(M,y,100,7.5)}rect(x,M,y,100,7.5,last?.45:.15);say2(a,M+98,y+3.75,last?4:3.4,'right',55,last);say2(`${ltr(money(b))} ر.س`,M+2,y+3.75,last?4:3.4,'left',42,last);y+=7.5});
 if(Q.terms.trim()){y+=7;room(14);say2('الشروط والملاحظات',right,y,3.8,'right',120,true);y+=6;for(const s of wrap(x,Q.terms.trim(),W-2*M,3.3)){room(5);x.direction='rtl';say2(s,right,y,3.3,'right',W-2*M);y+=4.8}}
 room(30);y+=12;say2('مقدم العرض (الاسم والتوقيع والختم)',right,y,3.4,'right',90);say2('موافقة العميل (الاسم والتوقيع)',M+75,y,3.4,'right',75);line(right-75,y+14,right,y+14);line(M,y+14,M+75,y+14);
 let plan=null,skipped=false;if(Q.plan&&S.items.length){const ids=['o-size','o-orient','o-scale','o-dims','o-owner'],keep=ids.map(i=>$(i).value);$('o-size').value='A4';$('o-orient').value='p';$('o-scale').value='auto';$('o-dims').value='main';$('o-owner').value=C.name||'';const lay=layout();if(lay.ok)plan=planPage(lay,dpi,pages.length+1,pages.length+1);else skipped=true;ids.forEach((i,k)=>$(i).value=keep[k])}
 pages.forEach((cn,i)=>{const c=cn.getContext('2d'),n=pages.length+(plan?1:0);c.direction='rtl';txt(c,`صفحة ${i+1} من ${n}`,W/2,H-6,2.8);txt(c,'هذا عرض سعر وليس فاتورة ضريبية',right,H-6,2.6,'right')});
 if(plan)pages.push(plan);return{L,pages,skipped}}
const SKIPPED='تعذر إرفاق المسقط: الرسم أكبر من أن يتسع له ورق A4';
async function quotePdf(){const note=m=>$('q-msg').textContent=m;if($('q-pdf').disabled)return;note('جاري تجهيز الملف…');await new Promise(r=>setTimeout(r,60));
 try{const{L,pages,skipped}=quoteSheets(200),blob=await toPdf(L,pages),name=fileName(`عرض-سعر-${quote().client||S.name||''}-${quote().num}`)+'.pdf';
  if(hosted()){const dl=await window.claude.use('downloads');if(!dl)return note('الحفظ غير متاح في هذا العرض. افتح الرابط في المتصفح، أو استخدم ملف البرنامج.');await dl.save({filename:name,data:blob})}else{await deliver(name,blob)}
  note((hosted()?'تم حفظ ملف PDF':'تم تجهيز ملف PDF للتنزيل')+(skipped?`. ${SKIPPED}`:''))}
 catch(e){note(e?.code==='declined'?'تم إلغاء الحفظ':e?.code==='host_unavailable'?'هذا التطبيق لا يدعم حفظ الملفات. افتح الرابط في متصفح الجوال أو على الكمبيوتر.':e?.code==='rate_limited'?'انتظر قليلاً ثم حاول مرة ثانية':'تعذر إنشاء الملف')}}
$('q-pdf').onclick=quotePdf;
// the print preview window is shared; remember who opened it so "back" returns there
let fromQuote=false;
const planBack=$('v-back').onclick,planPdf=$('v-pdf').onclick,planPrint=$('v-print').onclick;
$('o-view').onclick=()=>{fromQuote=false;$('v-print').hidden=false;preview()};
$('q-view').onclick=async()=>{$('q-msg').textContent='جاري تجهيز المعاينة…';await new Promise(r=>setTimeout(r,60));
 try{const{pages,skipped}=quoteSheets(150);$('v-pages').replaceChildren(...pages.map((cn,i)=>{const fig=document.createElement('figure'),img=new Image(),cap=document.createElement('figcaption');img.src=cn.toDataURL('image/jpeg',.92);img.alt=cap.textContent=`صفحة ${i+1} من ${pages.length}`;img.onclick=()=>setZoom(!$('v-pages').classList.contains('zoom'));fig.append(img,cap);return fig}));
  fromQuote=true;$('v-info').textContent=`عرض سعر · ISO A4 · ${pages.length} صفحة${skipped?' · '+SKIPPED:''}`;$('v-print').hidden=true;$('v-msg').textContent='';setZoom(false);$('q-msg').textContent='';$('qdlg').hidden=true;$('vdlg').hidden=false;$('v-pages').scrollTop=0}catch(e){$('q-msg').textContent='تعذر تجهيز المعاينة'}};
$('v-back').onclick=()=>{if(!fromQuote)return planBack();$('vdlg').hidden=true;$('v-pages').replaceChildren();$('qdlg').hidden=false};
$('v-pdf').onclick=()=>{if(!fromQuote)return planPdf();$('v-back').onclick();quotePdf()};

// ---------- solar pumping calculator ----------
const PKEYS=['depth','casing','stat','dyn','yieldDay','demand','tankH','tankD','testQ','setting',...Object.keys(DEFAULTS)];
let pres=null;
function pumpInput(){const o={};for(const k of PKEYS){const raw=$('p-'+k).value.trim(),neg=k==='cold'&&/^[-−]/.test(raw),v=parseNum(neg?raw.slice(1):raw),n=neg&&v!==null?-v:v;o[k]=n===null?'':Number.isNaN(n)?NaN:n}return o}
function pumpRun(){const o=pumpInput(),bad=Object.keys(o).filter(k=>Number.isNaN(o[k]));for(const k of PKEYS)$('p-'+k).classList.toggle('err',bad.includes(k));
 const r=bad.length?{errors:['صحح الخانات المحددة بالأحمر (أرقام موجبة فقط)']}:design(o);
 pres=r.errors.length?null:r;$('p-errors').textContent=r.errors.join('\n');for(const id of['p-copy','p-pdf','p-array','p-toquote'])$(id).disabled=!pres;$('p-msg').textContent='';
 if(!pres){$('p-cards').replaceChildren();$('p-warn').textContent='';$('p-report').textContent='';return}
 $('p-cards').replaceChildren(...[['التدفق',`${r.Q.toFixed(1)} م³/س`],['الرفع الكلي',`${r.tdh.toFixed(0)} م`],['المحرك',`${r.motor} ك.و`],['محول VFD',`${r.vfd??'—'} ك.و`],['الألواح',`${r.panels} لوح (${r.series}×${r.strings})`],['قدرة الحقل',`${r.kwp.toFixed(1)} ك.و.ذ`],['ماسورة الرفع',r.pipeName],['كابل الغاطس',r.cable?`3×${r.cable} مم²`:'—']].map(([a,b])=>{const d=document.createElement('div'),x=document.createElement('small'),y=document.createElement('b');x.textContent=a;y.textContent=b;d.append(x,y);return d}));
 $('p-warn').textContent=r.warnings.map(w=>'⚠️ '+w).join('\n\n');$('p-report').textContent=report({...r,warnings:[]})}
function pumpFill(values){for(const k of PKEYS)$('p-'+k).value=values?.[k]??DEFAULTS[k]??''}
const pumpSave=()=>{const o={};for(const k of PKEYS)o[k]=$('p-'+k).value;S.pump=o;save();pumpRun()};
for(const k of PKEYS)$('p-'+k).oninput=pumpSave;
$('popen').onclick=()=>{if(path)endPath();$('menu').hidden=true;pumpFill(S.pump);$('pdlg').hidden=false;pumpRun()};
$('p-sample').onclick=()=>{pumpFill({depth:200,casing:14,stat:120,dyn:150,yieldDay:300,demand:170,tankH:8,tankD:10});pumpSave()};
$('p-close').onclick=()=>$('pdlg').hidden=true;
const pumpTitle=()=>`دراسة مبدئية لضخ شمسي — ${S.name||'بدون اسم'} — ${today()}`;
$('p-copy').onclick=()=>{const t=pumpTitle()+'\n\n'+report(pres);const done=()=>$('p-msg').textContent='تم النسخ';const manual=()=>{const r=document.createRange();$('p-report').textContent=t;r.selectNodeContents($('p-report'));getSelection().removeAllRanges();getSelection().addRange(r);$('p-msg').textContent='النص محدد، انسخه'};navigator.clipboard?navigator.clipboard.writeText(t).then(done,manual):manual()};
function pumpSheets(dpi){const W=210,H=297,M=14,pages=[];let P,y;const fresh=()=>{P=newPage({W,H},dpi);pages.push(P.cn);y=M};fresh();
 txt(P.x,pumpTitle(),W-M,y+3,5,'right',W-2*M,true);y+=12;
 for(const raw of report(pres).split('\n')){if(!raw){y+=2.5;continue}const head=['تنبيهات:','المعطيات','الهيدروليك','المضخة والمحرك','الألواح','الحمايات والكابلات','إعدادات VFD الابتدائية','افتراضات يجب التحقق منها'].includes(raw);const ls=wrap(P.x,raw,W-2*M,head?4.2:3.4,head);
  if(y+ls.length*5.2+(head?9:0)>H-M-6)fresh();for(const l of ls){P.x.direction='rtl';txt(P.x,l,W-M,y+2.6,head?4.2:3.4,'right',W-2*M,head);y+=head?6.4:5.2}}
 pages.forEach((cn,i)=>{const c=cn.getContext('2d');c.direction='rtl';txt(c,`صفحة ${i+1} من ${pages.length} · تقديرات أولية تحتاج مراجعة مهندس مختص`,W/2,H-7,2.8)});return{L:{W,H},pages}}
$('p-pdf').onclick=async()=>{const note=m=>$('p-msg').textContent=m;note('جاري تجهيز الملف…');await new Promise(r=>setTimeout(r,60));
 try{const{L,pages}=pumpSheets(200),blob=await toPdf(L,pages),name=fileName(`دراسة-ضخ-${S.name||''}-${today()}`)+'.pdf';if(hosted()){const dl=await window.claude.use('downloads');if(!dl)return note('الحفظ غير متاح في هذا العرض');await dl.save({filename:name,data:blob})}else{await deliver(name,blob)}note(hosted()?'تم حفظ ملف PDF':'تم تجهيز ملف PDF للتنزيل')}
 catch(e){note(e?.code==='declined'?'تم إلغاء الحفظ':'تعذر حفظ الملف هنا. استخدم نسخ النص.')}};
// one tilted row per string, facing the equator, spaced for no shading 9-15 on 21 December
$('p-array').onclick=()=>{const r=pres,c=site(),a=(((c.lat>=0?180:0)-180+c.north)%360+360)%360,{decl}=declEot(dayOfYear(new Date().getFullYear(),c.lat>=0?12:6,21)),it={...SOLAR,id:nid++,t:'solar',x:0,y:0,z:0,a,w:1,h:1,d:1,color:TYPES.solar[4],c:r.series,rr:1,g:r.strings,gx:1,wp:r.v.pw||SOLAR.wp};
 const g=rowGap(c.lat,decl,solarDims(it).rise,c.lat>=0?180:0,9,15);if(!g.low)it.gapz=Math.min(20,Math.ceil(g.gap*20)/20);snap();S.items.push(it);sel=it;const m=solarDims(it);let grown=false;if(!S.img)for(const[k,need]of[['W',m.sW],['D',m.sD]])if(need+2>S[k]){S[k]=Math.ceil(need+2);grown=true}if(grown)sync();save();build();fit();draw();$('pdlg').hidden=true;
 toast(`أضيفت ${r.panels} لوح في ${r.strings} صفوف. السطح المطلوب ${m.W.toFixed(1)}×${m.D.toFixed(1)} م`+(grown?`. كبّرت الأرض إلى ${S.W}×${S.D} م`:m.sW>S.W||m.sD>S.D?'، وهو أكبر من صورة الأرض الحالية':''))};
$('p-toquote').onclick=()=>{const r=pres,Q=quote(),hp=Math.round(r.motor/.746),lines=[[`مضخة غاطسة ${r.Q.toFixed(0)} م³/س عند رفع ${r.tdh.toFixed(0)} م`,'عدد',1],[`محرك غاطس ${r.motor} ك.و (${hp} حصان) ${r.v.volts} فولت ${r.v.hz} هرتز`,'عدد',1],[`محول ضخ شمسي VFD ${r.vfd} ك.و، حد دخل ${r.v.vfdMax} فولت`,'عدد',1],[`ماسورة رفع ${r.pipeName}`,'م',r.setting],[`كابل غاطس 3×${r.cable??'—'} مم² مع الأرضي`,'م',Math.ceil(r.cableLen)]];
 if(r.box)lines.push([`صندوق تجميع DC ${r.box} مداخل مع الفيوزات ومانع الصواعق`,'عدد',1]);if(r.isoA)lines.push([`قاطع DC ${r.isoA} أمبير 1000 فولت`,'عدد',1]);if(r.cableLen>100)lines.push(['فلتر du/dt لمخرج المحول','عدد',1]);if(r.sleeve)lines.push(['قميص تبريد للمحرك','عدد',1]);
 if(!S.items.some(i=>i.t==='solar'))lines.push([`لوح شمسي ${r.v.pw} واط`,'لوح',r.panels]);
 // lines from an earlier run are replaced, typed prices are kept when the description is unchanged
 const old=Q.custom.filter(c=>c.pump);Q.custom=Q.custom.filter(c=>!c.pump);for(const[name,unit,qty]of lines){const was=old.find(c=>c.name===name&&c.unit===unit);Q.custom.push({name,unit,qty:String(qty),price:was?.price??'',pump:true})}
 save();$('pdlg').hidden=true;quoteOpen()};

// ---------- Google Earth ----------
let kmlFound=[];
const here=()=>S.geo||site();
function earthLinks(){const c=site(),ll=`${c.lat},${c.lon}`;$('e-earth').href=`https://earth.google.com/web/search/${ll}`;$('e-maps').href=`https://www.google.com/maps/@?api=1&map_action=map&center=${ll}&zoom=18&basemap=satellite`;$('e-cur').textContent=`الموقع الحالي: ⁦${ll}⁩`}
function earthOpen(){if(path)endPath();$('menu').hidden=true;$('gdlg').hidden=true;earthLinks();$('e-msg').textContent='';$('e-kmsg').textContent='';kmlFound=[];kmlList();$('edlg').hidden=false}
$('eopen').onclick=$('g-earth').onclick=earthOpen;
$('e-close').onclick=()=>$('edlg').hidden=true;
for(const id of['e-earth','e-maps'])$(id).addEventListener('click',()=>$('e-msg').textContent='إذا لم تفتح الصفحة، انسخ الإحداثيات وابحث عنها داخل قوقل إيرث.');
$('e-copy').onclick=()=>{const t=`${site().lat}, ${site().lon}`,fail=()=>{$('e-where').value=t;$('e-where').select();$('e-msg').textContent='النص محدد، انسخه'};navigator.clipboard?navigator.clipboard.writeText(t).then(()=>$('e-msg').textContent='تم نسخ الإحداثيات',fail):fail()};
$('e-set').onclick=()=>{const raw=$('e-where').value,p=parseLatLon(raw);if(!p)return $('e-msg').textContent=/goo\.gl|app\.goo/i.test(raw)?'الرابط المختصر لا يحمل الإحداثيات. افتحه، ثم اضغط مطولاً على الموقع في الخريطة وانسخ الإحداثيات.':'لم أتعرف على الإحداثيات. مثال: \u206624.7136, 46.6753\u2069';
 snap();S.site={...site(),...p};save();earthLinks();$('e-msg').textContent='تم ضبط الموقع، وتستخدمه أيضاً حسابات الشمس والظل'};
const POINTS=['well','pump','tank','palm','tree','house','column'];
function featureSize(f){if(f.kind==='point')return'نقطة';const o=f.pts[0],q=f.pts.map(p=>toMetres(o,p));return f.kind==='poly'?`مضلع · ${areaText(polyArea(q))} · محيطه ${perim(q).toFixed(0)} م`:`خط · طوله ${plen(q).toFixed(1)} م`}
function choices(f){if(f.kind==='poly')return[['farm','حدود مزرعة (مع المساحة)'],['poly','شكل / قطعة مرسومة'],['','تجاهل']];
 if(f.kind==='line')return[...Object.entries(PIPES).map(([k,v])=>['pipe:'+k,v[0]]),['','تجاهل']];return[...POINTS.filter(k=>TYPES[k]).map(k=>['item:'+k,TYPES[k][0]]),['','تجاهل']]}
function guess(f){const n=f.name;if(f.kind==='poly')return'farm';if(f.kind==='line')return/كيبل|كابل|cable/i.test(n)?'pipe:cable':/تنقيط|drip/i.test(n)?'pipe:drip':/فرع/.test(n)?'pipe:sub':/ماسور|انبوب|أنبوب|pipe/i.test(n)?'pipe:main':'pipe:line';
 const k=[[/بئر|بير|well/i,'well'],[/مضخ|pump/i,'pump'],[/خزان|tank/i,'tank'],[/نخل|palm/i,'palm'],[/شجر|tree/i,'tree'],[/بيت|منزل|غرف|house/i,'house']].find(([re])=>re.test(n));return k?'item:'+k[1]:''}
function kmlList(){$('e-list').replaceChildren(...kmlFound.map(f=>{const d=document.createElement('div'),t=document.createElement('b'),m=document.createElement('small'),sl=document.createElement('select');d.className='qline';t.textContent=f.name||'بدون اسم';m.textContent=featureSize(f);for(const[v,l]of choices(f)){const o=document.createElement('option');o.value=v;o.textContent=l;sl.append(o)}sl.value=f.as;sl.onchange=()=>f.as=sl.value;d.append(t,m,sl);return d}));$('e-add').hidden=!kmlFound.length}
$('e-file').onchange=async e=>{const file=e.target.files[0];e.target.value='';if(!file)return;const note=m=>$('e-kmsg').textContent=m;kmlFound=[];kmlList();note('جاري قراءة الملف…');
 try{if(file.size>1e7)return note('الملف أكبر من 10 ميجابايت');const buf=await file.arrayBuffer(),zip=new Uint8Array(buf,0,Math.min(2,buf.byteLength)),text=zip[0]===80&&zip[1]===75?await kmzText(buf):new TextDecoder().decode(buf),list=parseKml(text);
  if(!list.length)return note('لم أجد في الملف مضلعاً أو خطاً أو نقطة');if(list.length>200||list.reduce((a,f)=>a+f.pts.length,0)>5000)return note('الملف كبير جداً. صدّر موقعك فقط (أقل من 200 عنصر).');
  kmlFound=list.map(f=>({...f,as:''}));for(const f of kmlFound)f.as=guess(f);kmlList();note(`وجدت ${list.length} عنصر. اختر نوع كل عنصر ثم اضغط "أضف إلى الرسم".`)}
 catch(err){note('تعذر قراءة الملف. تأكد أنه KML أو KMZ من قوقل إيرث')}};
$('e-add').onclick=()=>{const note=m=>$('e-kmsg').textContent=m,use=kmlFound.filter(f=>f.as);if(!use.length)return note('اختر نوع عنصر واحد على الأقل');
 if(S.img)return note('أزل صورة الأرض أولاً (من نافذة صورة بدل الأرض)، لأن مقاسها وموضعها لا يطابقان إحداثيات الملف.');
 const every=use.flatMap(f=>f.pts),mid=k=>(Math.min(...every.map(p=>p[k]))+Math.max(...every.map(p=>p[k])))/2,origin=S.geo||{lat:+mid('lat').toFixed(7),lon:+mid('lon').toFixed(7)},hadItems=S.items.length>0&&!S.geo,
  th=site().north*Math.PI/180,xz=p=>{const[e1,n1]=toMetres(origin,p);return[+(e1*Math.cos(th)+n1*Math.sin(th)).toFixed(2),+(e1*Math.sin(th)-n1*Math.cos(th)).toFixed(2)]},flat=every.map(xz),
  needW=Math.ceil(2*Math.max(...flat.map(p=>Math.abs(p[0])))+10),needD=Math.ceil(2*Math.max(...flat.map(p=>Math.abs(p[1])))+10);
 if(needW>2000||needD>2000)return note(`الموقع واسع (${needW}×${needD} م). حد البرنامج 2000 م. صدّر المزرعة وحدها، أو ابدأ مشروعاً جديداً إذا كان هذا موقعاً آخر.`);
 snap();const made=[],farms=[];let skipped=0;
 for(const f of use){const q=f.pts.map(xz),[kind,k]=f.as.split(':');
  if(kind==='farm'||kind==='poly'){if(polyArea(q)<.05||crosses(q)){skipped++;continue}const it=makePoly(q);if(kind==='farm'){it.t='farm';farms.push(it)}else made.push(it)}
  else if(kind==='pipe'){const[o]=q;made.push({id:nid++,t:'pipe',k,dia:PIPES[k][3],x:o[0],z:o[1],y:0,a:0,w:1,h:1,d:1,pts:q.map(p=>[+(p[0]-o[0]).toFixed(2),+(p[1]-o[1]).toFixed(2)])})}
  else made.push(make(k,q[0][0],q[0][1]))}
 if(!made.length&&!farms.length){S=JSON.parse(hist.pop());return note('لم يضف شيء: أضلاع المضلع متقاطعة أو صغيرة جداً')}
 S.items.unshift(...farms);S.items.push(...made);S.W=Math.max(S.W,needW);S.D=Math.max(S.D,needD);if(!S.geo){S.geo=origin;S.site={...site(),lat:+origin.lat.toFixed(6),lon:+origin.lon.toFixed(6)}}
 sel=null;multi.clear();kmlFound=[];kmlList();cam.x=cam.z=0;top=true;$('mode').textContent='عرض 3D';sync();save();build();fit();draw();$('edlg').hidden=true;
 toast(`أضيف ${made.length+farms.length} عنصر بمقاسه الحقيقي`+(skipped?`، وتُرك ${skipped} (أضلاعه متقاطعة)`:'')+(hadItems?'. عناصرك السابقة لم ترتبط بالإحداثيات: انقلها إلى مكانها':''),6000)};
