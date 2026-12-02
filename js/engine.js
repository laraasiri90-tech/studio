// Design engine: element sizes (measured with the real fonts), scoring criteria, reference solutions.
(function(){
const {FONTS}=window.DATA;
const M=6, MINFS=3.2, LARGE=6, SAFE=.13;
const FS={title:8,sub:4.6,det:3.6,cta:4.4,item:4,price:4};
const ROLE={title:'عنوان',sub:'عنوان فرعي',det:'تفاصيل',cta:'زر',item:'اسم صنف',price:'سعر'};
const SR={text:[.5,2.2],icon:[.4,2],sticker:[.4,2],photo:[.5,1.8],shape:[.5,1.5]};
const clone=o=>JSON.parse(JSON.stringify(o));
const cl=v=>Math.max(0,Math.min(100,v));
const Hof=lv=>100*(lv.ratio||1);
const ar=n=>Math.round(n).toLocaleString('ar-EG');
const ar1=n=>(Math.round(n*10)/10).toLocaleString('ar-EG');
const cpx=e=>Math.round(FS[e.role]*e.s*10.8); // Canva font size on a 1080px-wide design
// pixel photo (original drawing)
const PICS={cake:{avg:'#F6D8E2',svg:(()=>{const R=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;let s=R(0,0,50,35,'#F9E3EA');for(let y=2;y<35;y+=6)for(let x=(y%4?2:5);x<50;x+=6)s+=R(x,y,1,1,'#F2CBD8');
 s+=R(8,27,34,3,'#FFFFFF')+R(10,30,30,1,'#E7C9D3')+R(13,12,24,15,'#F3D2A2')+R(13,16,24,2,'#E8B7C6')+R(13,21,24,2,'#E8B7C6')+R(13,12,24,3,'#FFF7F0')+R(13,25,24,2,'#D9AE7D')+R(15,15,3,1,'#FFFFFF')+R(22,15,3,1,'#FFFFFF')+R(29,15,3,1,'#FFFFFF')+R(22,7,6,5,'#D12B63')+R(23,6,4,1,'#D12B63')+R(24,5,2,1,'#5F8450')+R(23,8,1,1,'#F7A8BF')+R(26,10,1,1,'#F7A8BF')+R(37,13,2,13,'#E9C597');
 return `<svg viewBox="0 0 50 35" preserveAspectRatio="none" shape-rendering="crispEdges">${s}</svg>`})()},
 latte:{avg:'#D9C2A6',ar:1.5,sx:.25,sy:.58,svg:(()=>{const R=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;let s=R(0,0,60,40,'#EADBC8')+R(36,2,20,20,'#F6EEDF')+R(36,2,20,1,'#D9C2A6')+R(45,2,1,20,'#D9C2A6')+R(36,12,20,1,'#D9C2A6');
  s+=R(0,28,60,12,'#B08A6E')+R(0,28,60,1,'#C99F7E')+R(0,34,60,1,'#9C7A60')+R(48,18,8,10,'#C98F6B')+R(47,17,10,2,'#A87250')+R(49,10,2,8,'#7FA06B')+R(52,8,2,9,'#9CBD86')+R(46,12,3,2,'#7FA06B')+R(53,13,4,2,'#7FA06B');
  s+=R(5,28,20,2,'#FDF8EE')+R(6,30,18,1,'#D9C2A6')+R(9,17,12,11,'#FDF8EE')+R(9,17,12,1,'#E7D8C3')+R(10,18,10,3,'#C98F6B')+R(13,18,2,1,'#FDF8EE')+R(15,18,2,1,'#FDF8EE')+R(14,19,2,1,'#FDF8EE')+R(21,20,3,1,'#FDF8EE')+R(23,20,1,5,'#FDF8EE')+R(21,24,3,1,'#FDF8EE')+R(10,26,10,2,'#E7D8C3');
  s+=R(12,12,1,3,'#FFFFFF')+R(15,10,1,4,'#FFFFFF')+R(18,12,1,3,'#FFFFFF')+R(30,30,6,3,'#7A4F2E')+R(31,29,4,1,'#8A5A3B');
  return `<svg viewBox="0 0 60 40" preserveAspectRatio="none" shape-rendering="crispEdges">${s}</svg>`})()},
 raccoon:{avg:'#B9AE98',svg:(()=>{const R=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;let s=R(0,0,40,40,'#D8CFBF');for(let y=6;y<40;y+=6)s+=R(0,y,40,1,'#C4B9A5');
  s+=R(8,6,6,7,'#6B6258')+R(26,6,6,7,'#6B6258')+R(10,8,2,3,'#E8B7C6')+R(28,8,2,3,'#E8B7C6')+R(7,11,26,20,'#8E8478')+R(9,30,22,4,'#8E8478')+R(9,15,22,7,'#2E2A30')+R(13,16,4,4,'#FFFFFF')+R(23,16,4,4,'#FFFFFF')+R(14,17,2,2,'#2E2A30')+R(24,17,2,2,'#2E2A30');
  s+=R(14,22,12,9,'#EDE6DA')+R(18,23,4,3,'#2E2A30')+R(17,28,6,1,'#6B6258')+R(9,13,22,2,'#EDE6DA')+R(28,30,6,6,'#C98F6B')+R(29,31,1,1,'#6B4A30')+R(32,33,1,1,'#6B4A30')+R(30,34,1,1,'#6B4A30')+R(5,34,30,6,'#3E5068')+R(4,36,32,4,'#3E5068')+R(15,36,10,2,'#E2C478');
  return `<svg viewBox="0 0 40 40" preserveAspectRatio="none" shape-rendering="crispEdges">${s}</svg>`})()},
 desert:{avg:'#E2AE80',svg:(()=>{const R=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;let s='';['#F7D9B4','#F6CCA2','#F3BE90','#F0B07E','#EDA36F'].forEach((c,i)=>s+=R(0,i*7,60,7,c));
  s+=R(40,12,8,8,'#FCEBC8')+R(39,14,10,4,'#FCEBC8')+R(6,26,14,14,'#8C5A3C')+R(4,30,4,10,'#8C5A3C')+R(9,22,8,4,'#8C5A3C')+R(12,30,3,6,'#EDA36F')+R(0,38,60,22,'#E3A86B')+R(0,36,22,4,'#E3A86B')+R(30,40,30,4,'#D9925A')+R(0,46,60,14,'#D9925A')+R(10,48,40,2,'#E8B27A')+R(0,54,60,6,'#C98450');
  return `<svg viewBox="0 0 60 60" preserveAspectRatio="none" shape-rendering="crispEdges">${s}</svg>`})()}};
// pixel lookup: parse each photo's rects once
for(const k in PICS){const P=PICS[k],vb=P.svg.match(/viewBox="0 0 (\d+) (\d+)"/);P.vw=+vb[1];P.vh=+vb[2];P.rects=[...P.svg.matchAll(/x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)" fill="(#[0-9A-Fa-f]{6})"/g)].map(m=>[+m[1],+m[2],+m[3],+m[4],m[5]])}
function picAt(P,u,v){const x=u*P.vw,y=v*P.vh;for(let i=P.rects.length-1;i>=0;i--){const r=P.rects[i];if(x>=r[0]&&x<r[0]+r[2]&&y>=r[1]&&y<r[1]+r[3])return r[4]}return P.avg}
// crop window of a photo inside its frame (normalised image coords)
function cropWin(e){const P=PICS[e.pic],c=e.crop||{z:1,cx:.5,cy:.5},ia=P.ar||1,fa=e.bw/e.bh;let fw,fh;if(ia>=fa){fh=1/c.z;fw=fa/(ia*c.z)}else{fw=1/c.z;fh=ia/(fa*c.z)}return {fw,fh,l:c.cx-fw/2,t:c.cy-fh/2}}
// ── measuring with real fonts
const mctx=document.createElement('canvas').getContext('2d');
const mcache=new Map();
function wt(e){const f=FONTS[e.font]||FONTS.Alexandria,w=f.w;return e.wt||(['det','item'].includes(e.role)?w[0]:w[w.length-1])}
function metrics(font,w,txt){const k=font+'|'+w+'|'+txt;let m=mcache.get(k);if(m)return m;
 mctx.font=`${w} 100px "${font}", Tahoma, sans-serif`;mctx.direction='rtl';
 const t=mctx.measureText(txt),s=mctx.measureText('أبجد هوز حطي كلمن');
 m={w:t.width/100,a:Math.max(s.actualBoundingBoxAscent||70,t.actualBoundingBoxAscent||0)/100,d:Math.max(s.actualBoundingBoxDescent||25,t.actualBoundingBoxDescent||0)/100};
 mcache.set(k,m);return m}
function dims(e){
 if(e.kind==='text'){const fs=FS[e.role]*e.s,m=metrics(e.font,wt(e),e.txt);e.fs=fs;
  if(e.role==='cta'){e.w=m.w*fs+fs*2.4;e.h=fs*1.9}else{e.w=m.w*fs+fs*.3;e.h=fs*(m.a+m.d+.3)}}
 else{e.w=e.bw*e.s;e.h=e.bh*e.s}
 return e}
function box(e){const l=e.anc==='r'?e.x-e.w:e.anc==='l'?e.x:e.x-e.w/2;return {l,r:l+e.w,t:e.y,b:e.y+e.h,cx:l+e.w/2,cy:e.y+e.h/2}}
const area=(a,b)=>Math.max(0,Math.min(a.r,b.r)-Math.max(a.l,b.l))*Math.max(0,Math.min(a.b,b.b)-Math.max(a.t,b.t));
// ── colour
function hex(c){c=c.replace('#','');return [0,2,4].map(i=>parseInt(c.substr(i,2),16)/255)}
function lum(c){const [r,g,b]=hex(c).map(v=>v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4));return .2126*r+.7152*g+.0722*b}
function ratio(a,b){const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
function fg(e,lv){if(e.kind==='text'){if(e.role==='cta')return e.col||lv.bg;return e.col||(['sub','price'].includes(e.role)?lv.acc:lv.ink)}return e.col||lv.ink}
function mix(a,b,t){const x=hex(a),y=hex(b);return '#'+x.map((v,i)=>Math.round((v*t+y[i]*(1-t))*255).toString(16).padStart(2,'0')).join('')}
function bgAt(list,lv,i,px,py){for(let j=i-1;j>=0;j--){const o=list[j];if(o.kind!=='shape'&&o.kind!=='photo')continue;const ob=box(dims(o));if(px>=ob.l&&px<=ob.r&&py>=ob.t&&py<=ob.b){let c;if(o.kind==='shape')c=o.fill;else{const P=PICS[o.pic];let u=(px-ob.l)/o.w,v=(py-ob.t)/o.h;if(o.crop){const w=cropWin(o);u=w.l+u*w.fw;v=w.t+v*w.fh}c=(u<0||u>1||v<0||v>1)?'#000000':picAt(P,u,v)}const op=o.op==null?1:o.op;return op>=1?c:mix(c,bgAt(list,lv,j,px,py),op)}}return lv.bg}
// worst background under the element: sample a grid across it, return the colour with the lowest contrast
function under(e,list,lv){if(e.kind==='text'&&e.role==='cta')return e.fill||lv.ink;const b=box(e),i=list.indexOf(e),f=fg(e,lv);let worst=null,wr=99;
 for(let a=0;a<7;a++)for(let q=0;q<3;q++){const c=bgAt(list,lv,i,b.l+e.w*(.08+.84*a/6),b.t+e.h*(.25+.25*q)),r=ratio(f,c);if(r<wr){wr=r;worst=c}}return worst||lv.bg}
function need(e){return e.kind==='text'?(e.fs>=LARGE?3:4.5):3}
// ── criteria
const mood=(lv,f)=>Math.max(...(FONTS[f]?FONTS[f].mood:[]).map(k=>lv.mood[k]!=null?lv.mood[k]:lv.mood._),lv.mood._);
const usedFonts=c=>[...new Set(c.texts.map(e=>e.font))];
const CR={
 align:{label:'محاذاة على خط واحد',q:'لو رسمنا خط طولي، كم عنصر يمر فيه؟',t:()=>'نختار محاذاة وحدة لكل العناصر: يمين أو وسط أو يسار، كلها صح.',
  fn(c){const m=c.m;if(m.length<2)return {v:100};const sp=f=>Math.max(...m.map(f))-Math.min(...m.map(f));
   const modes=[['الوسط',sp(e=>box(e).cx),'cx'],['اليمين',sp(e=>box(e).r),'r'],['اليسار',sp(e=>box(e).l),'l']].sort((a,b)=>a[1]-b[1]);
   const k=modes[0][2],avg=m.reduce((s,e)=>s+box(e)[k],0)/m.length;
   return {v:100-Math.max(0,modes[0][1]-1.5)*7,how:modes[0][0],why:'العناصر مو على خط واحد، فالعين تتنقّل بينها وما ترتاح.',
    marks:[{t:'vline',x:avg,guide:1},...m.map(e=>({t:'seg',x:box(e)[k],y1:e.y-1.5,y2:e.y+e.h+1.5}))]}}},
 space:{label:'مسافات متساوية',q:'قارن المسافة بين أول عنصرين مع المسافة قبل آخر عنصر.',t:()=>'«رتّب المسافات» يساويها مثل Tidy up، ويثبّت أول وآخر عنصر.',
  fn(c){const m=c.m;if(m.length<3)return {v:100};const g=m.slice(1).map((e,i)=>e.y-box(m[i]).b);const dev=Math.max(...g)-Math.min(...g);
   return {v:(100-Math.max(0,dev-2)*5)*(Math.min(...g)<1?.5:1),gaps:g,why:Math.min(...g)<1?'فيه عناصر لازقة في بعض أو راكبة على بعض.':'المسافات بين العناصر مختلفة، فيبان التصميم عشوائي.',
    marks:m.slice(1).flatMap((e,i)=>{const t=box(m[i]).b,b=e.y;return b>t?[{t:'band',l:22,r:78,y1:t,y2:b},{t:'tag',x:86,y:(t+b)/2,txt:ar(g[i])}]:[{t:'tag',x:86,y:b,txt:'متلاصق'}]})}}},
 margin:{label:'هوامش آمنة',q:'وش أقرب عنصر لحافة التصميم؟',t:i=>i.out?`نبعد «${i.out.name}» عن الحافة بالأسهم أو المحاذاة أو التصغير.`:'نخلي كل شي داخل الخط المتقطع.',
  fn(c){const H=c.H,viol=e=>{const b=box(e);return Math.max(0,M-b.l,b.r-(100-M),M-b.t,b.b-(H-M))};
   const out=c.list.filter(e=>!e.deco&&viol(e)>.01).sort((a,b)=>viol(b)-viol(a));
   return {v:100-(out[0]?viol(out[0]):0)*20,out:out[0],why:out[0]?`«${out[0].name}» قريب من حافة التصميم، وممكن ينقص في الجوال.`:'',
    marks:[{t:'rect',l:M,r:100-M,y1:M,y2:H-M,dash:1,nofill:1},...out.map(e=>({t:'box',e}))]}}},
 clutter:{label:'بدون زحمة',q:'فيه شي يغطي على شي أهم منه؟',t:()=>'نحذف الملصق أو نبعده عن النصوص.',
  fn(c){const crowd=c.st.map(d=>{let o=null,a=0;c.list.forEach(x=>{if(x!==d){const v=area(box(d),box(x));if(v>a){a=v;o=x}}});return {d,o,r:a/(d.w*d.h)}}).filter(x=>x.r>0);
   return {v:100-crowd.reduce((s,x)=>s+x.r,0)*120-Math.max(0,c.st.length-1)*20,why:crowd[0]?`«${crowd[0].d.name}» راكب على «${crowd[0].o.name}». الأقل أفضل.`:c.st.length>1?'فيه أكثر من ملصق، وكل واحد يسرق انتباه.':'',
    marks:[...c.st.map(e=>({t:'box',e})),...crowd.map(x=>({t:'box',e:x.o,dash:1}))]}}},
 hier:{label:'العنوان هو الأكبر',q:'وش أول كلمة تشوفها العين؟ هل هي العنوان؟',t:i=>i.big?`نكبّر العنوان، أو نصغّر «${i.big.name}» اللي ينافسه.`:'نكبّر العنوان شوي.',
  fn(c){const ti=c.texts.find(e=>e.role==='title');if(!ti)return {v:100};const oth=c.texts.filter(e=>e!==ti);const big=oth.sort((a,b)=>b.fs-a.fs)[0];if(!big)return {v:100};
   const r=ti.fs/big.fs;return {v:r>=1.25?100:r>=1.05?70:25,big,why:`«${big.name}» حجمه ${ar(cpx(big))} والعنوان ${ar(cpx(ti))}، فالقارئ ما يعرف من وين يبدأ.`,
    marks:[{t:'box',e:ti},{t:'box',e:big,dash:1},{t:'tagAt',e:ti,txt:'حجم '+ar(cpx(ti))},{t:'tagAt',e:big,txt:'حجم '+ar(cpx(big))}]}}},
 readable:{label:'كل الكلام ينقرى',q:'وش أصغر نص في التصميم؟ نقدر نقراه من الجوال؟',t:i=>i.small?`نكبّر «${i.small.name}» لين حجم ${ar(Math.ceil(MINFS*10.8))} أو أكثر.`:'',
  fn(c){const sm=c.texts.filter(e=>e.fs<MINFS).sort((a,b)=>a.fs-b.fs);const s=sm[0];
   return {v:s?100-(MINFS-s.fs)*120:100,small:s,why:s?`«${s.name}» حجمه ${ar(cpx(s))} بس، وفي الجوال بيطلع صغير مرة.`:'',marks:sm.flatMap(e=>[{t:'box',e},{t:'tagAt',e,txt:'حجم '+ar(cpx(e))}])}}},
 fill:{label:'يملا المساحة',q:'كم من التصميم فاضي فوق وتحت؟',t:()=>'نكبّر العناصر ونوزّعها على الطول، بدون ما نطلع من الهوامش.',
  fn(c){const m=c.m;const t=Math.min(...m.map(e=>e.y)),b=Math.max(...m.map(e=>box(e).b));const span=(b-t)/(c.H-2*M);
   return {v:(span-.35)/.4*100,why:`المحتوى ماخذ ${ar(span*100)}٪ من الطول بس، والباقي فراغ.`,marks:[{t:'band',l:0,r:100,y1:0,y2:t,soft:1},{t:'band',l:0,r:100,y1:b,y2:c.H,soft:1},{t:'tag',x:50,y:Math.max(4,t/2),txt:'فاضي'}]}}},
 visible:{label:'كل شي باين',q:'فيه عنصر في لوحة الطبقات ما نشوفه في التصميم؟',t:i=>i.hit?`نحدد «${i.hit.o.name}» ونرجعه للخلف لين يصير تحت «${i.hit.e.name}».`:'',
  fn(c){const L=c.list,hits=[];L.forEach((e,i)=>{if(e.deco)return;const b=box(e);let cov=0,by=null;for(let j=i+1;j<L.length;j++){const o=L[j];if((o.kind!=='shape'&&o.kind!=='photo')||(o.op!=null&&o.op<.7))continue;const r=area(b,box(o))/(e.w*e.h);if(r>cov){cov=r;by=o}}if(cov>.02)hits.push({e,o:by,r:cov})});
   hits.sort((a,b)=>b.r-a.r);const tot=hits.reduce((s,h)=>s+Math.min(1,h.r),0);
   return {v:100-tot*55,hit:hits[0],why:hits[0]?`«${hits[0].o.name}» فوق «${hits[0].e.name}» ومغطّيه.`:'',marks:hits.flatMap(h=>[{t:'box',e:h.e},{t:'box',e:h.o,dash:1}])}}},
 contrast:{label:'تباين يكفي للقراءة',q:'لو قلّلنا سطوع الجوال، أي نص يختفي أول؟',t:i=>i.low?`نغيّر لون «${i.low.name}» للون أغمق من ألوان العسل، ونراقب رقم التباين.`:'',
  fn(c){const L=c.list.filter(e=>e.kind==='text'||e.kind==='icon');const r=L.map(e=>{const k=ratio(fg(e,c.lv),under(e,c.list,c.lv)),n=need(e);return {e,k,n,v:k>=n?100:cl((k-1)/(n-1)*100)}});
   const low=r.filter(x=>x.k<x.n).sort((a,b)=>a.v-b.v);const avg=r.reduce((s,x)=>s+x.v,0)/r.length;
   return {v:avg*.6+(low[0]?low[0].v:100)*.4,low:low[0]&&low[0].e,why:low[0]?`«${low[0].e.name}» تباينه ${ar1(low[0].k)} والمطلوب ${ar1(low[0].n)} على الأقل.`:'',marks:low.flatMap(x=>[{t:'box',e:x.e},{t:'tagAt',e:x.e,txt:ar1(x.k)+':١'}])}}},
 mood:{label:'الخط يناسب الشخصية',q:'لو شفنا العنوان بدون صور، يذكّرنا بالعميل؟',t:i=>i.ti?`نجرّب للعنوان خط ${i.tags} من قائمة الخطوط.`:'',
  fn(c){const ti=c.texts.find(e=>e.role==='title');if(!ti)return {v:100};const v=mood(c.lv,ti.font);const good=Object.keys(FONTS).filter(f=>mood(c.lv,f)>=100).map(f=>FONTS[f].tags[0]);
   return {v,ti,tags:[...new Set(good)].slice(0,2).join(' أو '),why:v>=100?'':`خط «${ti.font}» ${FONTS[ti.font].tags.join(' و')}، وشخصية العميل غير كذا.`,marks:[{t:'box',e:ti},{t:'tagAt',e:ti,txt:ti.font}]}}},
 bodyread:{label:'خط النصوص مقروء',q:'أي سطر صعب نقراه بسرعة؟',t:()=>'للسطور الصغيرة نختار خط عليه وسم «مقروء».',
  fn(c){const b=c.texts.filter(e=>e.role!=='title');if(!b.length)return {v:100};const r=b.map(e=>({e,v:(FONTS[e.font]?FONTS[e.font].body:.5)*100}));const bad=r.filter(x=>x.v<100).sort((a,x)=>a.v-x.v);
   return {v:r.reduce((s,x)=>s+x.v,0)/r.length,why:bad[0]?`«${bad[0].e.name}» بخط «${bad[0].e.font}»، وهذا خط عناوين مو للسطور الصغيرة.`:'',marks:bad.flatMap(x=>[{t:'box',e:x.e},{t:'tagAt',e:x.e,txt:x.e.font}])}}},
 fonts:{label:'خطين يكفون',q:'كم خط مختلف في التصميم؟',t:()=>'نختار خط للعنوان وخط وحد لباقي النصوص.',
  fn(c){const u=usedFonts(c),n=u.length;return {v:n<=2?100:n===3?60:n===4?30:10,why:n>2?`فيه ${ar(n)} خطوط: ${u.join('، ')}.`:'',marks:c.texts.map(e=>({t:'tagAt',e,txt:e.font}))}}},
 consist:{label:'العناصر المتشابهة بنفس النمط',q:'قارن الصف الأول بالباقي: نفس الخط والحجم واللون؟',t:()=>'نحدد العنصر المضبوط، ثم «نسخ النمط»، ثم نلمس اللي نبيه يصير مثله.',
  fn(c){const g={};c.texts.filter(e=>e.grp).forEach(e=>(g[e.grp]=g[e.grp]||[]).push(e));const key=e=>[e.font,Math.round(e.s*20),fg(e,c.lv)].join('|');let tot=0,n=0,bad=[];
   Object.values(g).forEach(a=>{const cnt={};a.forEach(e=>cnt[key(e)]=(cnt[key(e)]||0)+1);const best=Object.entries(cnt).sort((x,y)=>y[1]-x[1])[0];tot+=a.length>1?(best[1]-1)/(a.length-1):1;n++;a.forEach(e=>{if(key(e)!==best[0])bad.push(e)})});
   return {v:n?tot/n*100:100,why:bad[0]?`«${bad[0].name}» مختلف عن باقي مجموعته.`:'',marks:bad.map(e=>({t:'box',e}))}}},
 iconmeaning:{label:'الأيقونة تعبّر عن المعنى',q:'لو غطّينا النص، نفهم الخدمة من الأيقونة؟',t:i=>i.bad?`نبحث عن أيقونة لـ«${i.lbl}» بكلمة تعبّر عن المعنى.`:'',
  fn(c){const sl=c.lv.slots,ic=c.list.filter(e=>e.slot);const r=ic.map(e=>({e,v:(sl[e.slot]||{})[e.ico]||0}));const bad=r.filter(x=>x.v<100).sort((a,b)=>a.v-b.v);
   const lbl=bad[0]?(c.list.find(x=>x.id==='l'+bad[0].e.id.slice(1))||{}).txt:'';
   return {v:r.reduce((s,x)=>s+x.v,0)/r.length,bad:bad[0],lbl,why:bad[0]?`أيقونة «${lbl}» ما توصل المعنى.`:'',marks:bad.map(x=>({t:'box',e:x.e}))}}},
 iconstyle:{label:'الأيقونات بنفس الأسلوب',q:'كل الأيقونات خطوط؟ ولا فيه وحدة معبّاة؟',t:()=>'نستبدل المختلفة بأيقونة خطية من نفس المجموعة.',
  fn(c){const ic=c.list.filter(e=>e.kind==='icon');const cnt={};ic.forEach(e=>cnt[e.sty]=(cnt[e.sty]||0)+1);const best=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0];const odd=ic.filter(e=>e.sty!==best[0]);
   return {v:odd.length?Math.max(0,100-odd.length/ic.length*180):100,why:odd[0]?`«${odd[0].name}» معبّاة والباقي خطوط.`:'',marks:odd.map(e=>({t:'box',e}))}}},
 prox:{label:'اللي يخص بعض قريب من بعض',q:'لو غمّضنا عيوننا نص غمضة، كم مجموعة نشوف؟',t:i=>i.bad?`نقرّب «${i.bad.name}» من مجموعته، ونبعد المجموعات عن بعض أكثر.`:'',
  fn(c){const m=c.m.filter(e=>e.blk);if(m.length<3)return {v:100};const g=m.slice(1).map((e,i)=>({gap:e.y-box(m[i]).b,same:e.blk===m[i].blk,a:m[i],b:e}));const inn=g.filter(x=>x.same),out=g.filter(x=>!x.same);
   const mi=Math.max(...inn.map(x=>x.gap)),mo=Math.min(...out.map(x=>x.gap));const r=mo>0?mi/mo:2;const bad=inn.sort((a,b)=>b.gap-a.gap)[0];
   return {v:(1-(r-.5)/.5)*100*(Math.min(...g.map(x=>x.gap))<.3?.5:1),bad:bad&&bad.b,why:r>.5?'المسافة داخل المجموعة قريبة من المسافة بين المجموعات، فالعين ما تعرف وش يخص وش.':'',
    marks:g.flatMap(x=>{const t=box(x.a).b,b=x.b.y;return b>t?[{t:'band',l:22,r:78,y1:t,y2:b,soft:x.same?1:0},{t:'tag',x:86,y:(t+b)/2,txt:x.same?'داخل':'بين'}]:[]})}}},
 focus:{label:'بدون زوايد',q:'لو حذفنا هذا العنصر، العميل بيخسر معلومة؟',t:i=>i.x?`«${i.x.name}» ما يضيف معلومة. نحذفه.`:'',
  fn(c){const x=c.list.filter(e=>!e.main&&!e.deco);return {v:100-x.length*16,x:x[0],why:x[0]?`فيه ${ar(x.length)} عناصر زيادة تزاحم الرسالة، منها «${x[0].name}».`:'',marks:x.map(e=>({t:'box',e}))}}},
 white:{label:'مساحة بيضاء تتنفس',q:'كم من التصميم مليان؟ وين ترتاح العين؟',t:()=>'نحذف أو نصغّر لين يصير فيه فراغ مريح حول العناصر.',
  fn(c){const a=c.list.filter(e=>!e.deco).reduce((s,e)=>s+e.w*e.h,0)/(100*c.H);return {v:100-(a-.3)/.25*100,why:`العناصر مغطية ${ar(a*100)}٪ من التصميم، والعين ما تلقى مكان ترتاح فيه.`}}},
 cover:{label:'الصورة تعبّي الإطار',q:'فيه طرف فاضي داخل إطار الصورة؟',t:()=>'نكبّر الصورة داخل الإطار أو نرجّعها للمنتصف لين يختفي الفراغ.',
  fn(c){const p=c.list.find(e=>e.crop);if(!p)return {v:100};const w=cropWin(p),o=Math.max(0,-w.l,w.l+w.fw-1,-w.t,w.t+w.fh-1);return {v:100-o*500,why:o>0?'فيه جزء من الإطار فاضي، لأن الصورة طالعة منه.':'',marks:o>0?[{t:'box',e:p}]:[]}}},
 subject:{label:'الموضوع في مكان قوي',q:'وين الكوب؟ مقصوص؟ ولا ضايع في الطرف؟',t:i=>i.out?'نحرّك الصورة داخل الإطار لين يبان الكوب كامل.':'نكبّر شوي ونحط الكوب قريب من تقاطع خطوط الأثلاث.',
  fn(c){const p=c.list.find(e=>e.crop);if(!p)return {v:100};const P=PICS[p.pic],w=cropWin(p),u=(P.sx-w.l)/w.fw,v=(P.sy-w.t)/w.fh;const b=box(p);
   const out=u<.12||u>.88||v<.12||v>.88;const d=Math.min(...[[1/3,1/3],[2/3,1/3],[1/3,2/3],[2/3,2/3]].map(([a,q])=>Math.hypot(u-a,v-q)));const zoom=p.crop.z>=1.25?1:.75;
   return {v:out?0:(d<=.07?100:100-(d-.07)/.25*100)*zoom,out,why:out?'الكوب مقصوص أو لازق في طرف الإطار.':zoom<1?'الكوب صغير وسط الصورة، نقرّب عليه شوي.':'الكوب بعيد عن خطوط الأثلاث.',
    marks:[1/3,2/3].flatMap(k=>[{t:'rect',l:b.l+k*p.w,r:b.l+k*p.w,y1:b.t,y2:b.b,dash:1,nofill:1},{t:'rect',l:b.l,r:b.r,y1:b.t+k*p.h,y2:b.t+k*p.h,dash:1,nofill:1}]).concat(out?[]:[{t:'tag',x:b.l+u*p.w,y:b.t+v*p.h,txt:'الكوب'}])}}},
 keepphoto:{label:'الصورة لسا باينة',q:'لو شفنا البوست من بعيد، نعرف إنها صحراء؟',t:()=>'نخفّف الطبقة الغامقة شوي، نص الشفافية تقريباً يكفي.',
  fn(c){const o=c.list.find(e=>e.kind==='shape'&&e.op!=null);if(!o)return {v:100};return {v:o.op<=.6?100:100-(o.op-.6)/.3*100,why:o.op>.6?`الطبقة الغامقة ${ar(o.op*100)}٪، غطّت الصحراء.`:''}}},
 accent:{label:'اللون المميز للأهم بس',q:'كم عنصر لونه أحمر؟ وأي واحد لازم يكون أحمر؟',t:i=>i.x?`نحدد «${i.x.name}» ونغيّر لونه للون هادي من ألوان التصميم.`:'',
  fn(c){const A=c.lv.acc.toLowerCase(),uses=e=>[(e.kind==='text'||e.kind==='icon')&&fg(e,c.lv),e.fill].some(x=>x&&x.toLowerCase()===A);const hero=c.list.find(e=>e.hero),x=c.list.filter(e=>!e.hero&&uses(e));
   return {v:(hero&&uses(hero)?100:30)-x.length*20,x:x[0],why:x.length?`فيه ${ar(x.length+1)} عناصر بنفس الأحمر، فالنقطة ما عادت مميزة.`:'',marks:x.map(e=>({t:'box',e}))}}},
 order:{label:'الأهم فوق، والأقل تحت',q:'لو قريناه من فوق لتحت، نعرف القصة بالترتيب الصح؟',t:i=>i.bad?`نطلّع «${i.bad.name}» فوق، أو ننزّل اللي قبله.`:'',
  fn(c){const m=c.m.filter(e=>e.pri);let inv=0,bad=null;for(let i=0;i<m.length;i++)for(let j=i+1;j<m.length;j++)if(m[i].pri>m[j].pri){inv++;if(!bad)bad=m[j]}
   return {v:100-inv*14,bad,why:bad?`«${bad.name}» أهم من اللي فوقه، بس مكانه تحت.`:'',marks:m.map(e=>({t:'tagAt',e,txt:ar(e.pri)}))}}},
 herosize:{label:'الصورة كبيرة وواضحة',q:'من بعيد، نقدر نتعرف على المتهم؟',t:()=>'نكبّر صورة المتهم من الزاوية لين تصير تقريباً نص عرض البوستر.',
  fn(c){const p=c.list.find(e=>e.kind==='photo'&&e.main);if(!p)return {v:100};return {v:(p.w-18)/(42-18)*100,why:p.w<42?`الصورة عرضها ${ar(p.w)}٪ من البوستر بس.`:'',marks:p.w<42?[{t:'box',e:p}]:[]}}},
 safe:{label:'داخل المنطقة الآمنة',q:'وش اللي ممكن يختفي تحت اسم الحساب أو زر الرد؟',t:i=>i.out?`ننزّل «${i.out.name}» أو نرفعه لين يصير داخل المنطقة الآمنة.`:'',
  fn(c){const H=c.H,t=H*SAFE,b=H*(1-SAFE),viol=e=>{const x=box(e);return Math.max(0,M-x.l,x.r-(100-M),t-x.t,x.b-b)};const out=c.m.filter(e=>viol(e)>.01).sort((a,x)=>viol(x)-viol(a));
   return {v:100-(out[0]?viol(out[0]):0)*6,out:out[0],why:out[0]?`«${out[0].name}» داخل المنطقة اللي تغطيها أزرار الستوري.`:'',marks:out.map(e=>({t:'box',e}))}}}
};
function evaluate(list,lv){
 list.forEach(dims);const H=Hof(lv);
 const c={list,lv,H,m:list.filter(e=>e.main).sort((a,b)=>a.y-b.y),st:list.filter(e=>e.kind==='sticker'),texts:list.filter(e=>e.kind==='text')};
 const p={},info={};let tw=0,ts=0;
 for(const id in lv.checks){const r=CR[id].fn(c);r.v=Math.round(cl(r.v));p[id]=r.v;info[id]=r;tw+=lv.checks[id];ts+=r.v*lv.checks[id]}
 const base=[];for(const id of ['readable','contrast'])if(lv.checks[id]==null&&c.texts.length){const r=CR[id].fn(c);r.v=Math.round(cl(r.v));if(r.v<60){p[id]=r.v;info[id]=r;base.push(id)}}
 const CRIT=['contrast','readable','visible'],block=CRIT.find(k=>p[k]!=null&&p[k]<60)||Object.keys(p).filter(k=>p[k]<40).sort((a,b)=>p[a]-p[b])[0];let total=ts/tw;if(block)total=Math.min(total,59);
 return {total,p,info,block,base,how:info.align&&info.align.how}}
// ── reference solution
function fitW(e){const max=100-2*M;dims(e);let g=0;while(e.w>max&&e.s>SR[e.kind][0]&&g++<40){e.s=Math.round((e.s-.05)*100)/100;dims(e)}}
const STEP={
 unsticker:L=>L.filter(e=>e.kind!=='sticker'),
 sizes:L=>{L.forEach(e=>{if(e.kind==='text'&&e.role!=='title')e.s=1;if(e.kind==='icon')e.s=Math.max(1,e.s)});const ti=L.find(e=>e.role==='title');if(ti){ti.s=1;dims(ti);ti.s=Math.max(1,Math.min(1.8,Math.round(70/ti.w*20)/20))}L.forEach(fitW);return L},
 fitw:L=>{L.forEach(fitW);return L},
 scaleUp:L=>{L.forEach(e=>{e.s=Math.round(e.s*1.35*20)/20;fitW(e)});return L},
 center:L=>{L.forEach(e=>{if(e.main){e.x=50;delete e.anc}});return L},
 stack:(L,lv)=>{const H=Hof(lv),m=L.filter(e=>e.main).sort((a,b)=>a.y-b.y);m.forEach(dims);const top=lv.story?H*SAFE+2:M+3,bot=lv.story?H*(1-SAFE)-2:H-M-3;
  const sum=m.reduce((s,e)=>s+e.h,0),gap=(bot-top-sum)/(m.length-1);let y=top;m.forEach(e=>{e.y=y;y+=e.h+gap});return L},
 layers:L=>{const k=e=>e.kind==='shape'?0:e.kind==='photo'?1:2;return L.map((e,i)=>[e,i]).sort((a,b)=>k(a[0])-k(b[0])||a[1]-b[1]).map(x=>x[0])},
 fonts:(L,lv)=>{L.forEach(e=>{if(e.kind==='text')e.font=e.role==='title'?lv.best.title:lv.best.body});return L},
 contrast:(L,lv)=>{L.forEach(e=>{if(e.kind!=='text'&&e.kind!=='icon')return;if(e.role==='cta'){e.fill=lv.pal[0];e.col='#FFFFFF';return}const bg=under(e,L,lv);e.col=lv.pal.slice().sort((a,b)=>ratio(b,bg)-ratio(a,bg))[e.role==='title'?1:0];if(ratio(e.col,bg)<need(dims(e)))e.col=lv.pal[0]});return L},
 icons:(L,lv)=>{L.forEach(e=>{if(e.slot){e.ico=Object.keys(lv.slots[e.slot])[0];e.sty='line'}});return L},
 groupstack:(L,lv)=>{const H=Hof(lv),m=L.filter(e=>e.main).sort((a,b)=>a.y-b.y);m.forEach(dims);const top=M+3,bot=H-M-3,inner=1.5,sum=m.reduce((s,e)=>s+e.h,0);
  const nb=m.slice(1).filter((e,i)=>e.blk!==m[i].blk).length,ni=m.length-1-nb,gap=(bot-top-sum-ni*inner)/nb;let y=top;m.forEach((e,i)=>{if(i)y+=e.blk===m[i-1].blk?inner:gap;e.y=y;y+=e.h});return L},
 accentfix:(L,lv)=>{L.forEach(e=>{if(e.hero)return;if(e.role==='cta'){e.fill=lv.ink;e.col='#FFFFFF'}else if(e.kind==='text')e.col=lv.ink});return L},
 policesize:L=>{L.forEach(e=>{if(e.role==='title')e.s=1.5;else if(e.kind==='photo')e.s=1.8;else e.s=1});L.forEach(fitW);return L},
 order:L=>{const m=L.filter(e=>e.main&&e.pri).sort((a,b)=>a.pri-b.pri);m.forEach((e,i)=>e.y=i*10);return L},
 unextra:L=>L.filter(e=>e.main||e.deco),
 crop:(L,lv)=>{const p=L.find(e=>e.crop),P=PICS[p.pic];p.crop.z=1.4;const w=cropWin(p);let l=P.sx-w.fw/3,t=P.sy-w.fh*(P.sy>.5?2/3:1/3);l=Math.max(0,Math.min(1-w.fw,l));t=Math.max(0,Math.min(1-w.fh,t));p.crop.cx=l+w.fw/2;p.crop.cy=t+w.fh/2;return L},
 overlay:L=>{L.find(e=>e.op!=null).op=.6;return L},
 ctafix:L=>{const c=L.find(e=>e.role==='cta');c.fill='#1E1A2E';c.col='#FFFFFF';return L},
 copystyle:L=>{const g={};L.forEach(e=>{if(e.grp){if(!g[e.grp])g[e.grp]=e;else{const s=g[e.grp];e.font=s.font;e.s=s.s;if(s.col)e.col=s.col;else delete e.col}}});return L}
};
function solve(lv){let L=clone(lv.start);(lv.solve||[]).forEach(k=>{L=STEP[k](L,lv)||L});L.forEach(dims);return L}
window.ENG={STEP,cropWin,mix,M,MINFS,SAFE,FS,ROLE,SR,PICS,CR,clone,cl,ar,ar1,cpx,Hof,dims,box,wt,fg,under,ratio,need,evaluate,solve,fitW,clearCache:()=>mcache.clear()};
})();
