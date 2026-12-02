// Screens, editor, pickers, quiz, results.
{
const {FONTS,CATS,GIFTS,LEVELS,TIP,FORMATS}=window.DATA;
const E=window.ENG,{M,ar,ar1,clone,box,dims,cpx,Hof}=E;
const PASS=60,WEAK=40;
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const IC=(n,cls='i')=>`<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${LU[n]||''}</svg>`;
const ICON=(n,stroke,fill)=>`<svg viewBox="0 0 24 24" fill="${fill||'none'}" stroke="${stroke}" stroke-width="${fill?1.5:2}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${LU[n]||''}</svg>`;
const TYPE={text:['type','نص'],icon:['shapes','أيقونة'],sticker:['sticker','ملصق زينة'],shape:['square','شكل'],photo:['image','صورة']};
const badge=e=>`<span class="badge b-${e.kind}">${IC(TYPE[e.kind][0])}${TYPE[e.kind][1]}${e.kind==='text'?' · '+E.ROLE[e.role]:''}</span>`;
const byId=id=>LEVELS.find(l=>l.id===id);
const inCat=c=>LEVELS.filter(l=>l.cat===c);
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||(save&&save.set&&save.set.motion==='calm');
// ── save (v3, migrates v2)
let save={done:{},items:[],sound:true,cg:{},last:0};
try{let s=JSON.parse(localStorage.getItem('studio-v3')||'null');
 if(!s){const o=JSON.parse(localStorage.getItem('studio-v2')||'null');if(o&&o.done){s={done:{},items:o.items||[],sound:o.sound!==false,cg:{},last:0};for(const k in o.done)if(byId(k))s.done[k]={best:o.done[k].best,gold:!!o.done[k].gold,final:o.done[k].final||null,t:Date.now()}}}
 if(s&&s.done)save=Object.assign(save,s)}catch(e){}
save.set=Object.assign({vol:2,bright:100,time:'auto',theme:'light',size:1,motion:'full',lang:'ar'},save.set||{});
const persist=()=>{save.ts=Date.now();try{localStorage.setItem('studio-v3',JSON.stringify(save))}catch(e){}CLOUD.push()};
const freshSave=()=>({done:{},items:[],sound:save.sound,cg:{},last:0,set:save.set,seen:save.seen});
// ── cloud save (claude.ai account) + backup code
// merge two saves without losing anything: best result per request, all studio pieces
function mergeSave(a,b){const m=Object.assign({},a,{done:Object.assign({},a.done),items:[...new Set([...(a.items||[]),...(b.items||[])])],cg:Object.assign({},b.cg||{},a.cg||{})});
 for(const k in b.done||{}){if(!byId(k))continue;const x=m.done[k],y=b.done[k];if(!x||(y.best||0)>(x.best||0)||(x.skip&&!y.skip))m.done[k]=y}
 m.last=Math.max(a.last||0,b.last||0);m.ts=Math.max(a.ts||0,b.ts||0);return m}
const same=(a,b)=>JSON.stringify({d:a.done,i:a.items})===JSON.stringify({d:b.done,i:b.items});
function adopt(c,msg){const m=mergeSave(save,c);m.set=save.set;m.sound=save.sound;m.seen=save.seen;const changed=!same(m,save);save=m;try{localStorage.setItem('studio-v3',JSON.stringify(save))}catch(e){}
 if(changed){applySet();if(!$('s-title').hidden)title();else if(!$('s-studio').hidden)studio();if(msg)toast(msg)}return changed}
const CFG=window.STUDIO_CFG||{};
const CLOUD={kind:null,state:'local',user:null,busy:false,again:false,t:0,sb:null,ref:null,
 async init(){try{if(CFG.supabaseUrl&&CFG.supabaseKey)await this.initSB();else await this.initClaude()}catch(e){this.state='local'}updSaveNote();updAcct()},
 // claude.ai artifact: per-person private doc (works for the owner's organization)
 async initClaude(){if(!window.claude||!claude.use)return;const [db,user]=await Promise.all([claude.use('db'),claude.use('user')]);if(!db||!user)return;const id=await user.id();if(!id)return;
  const ref=db.doc('data/users/'+id+'/progress');const snap=await Promise.race([ref.get(),new Promise((_,r)=>setTimeout(()=>r(0),10000))]);this.kind='claude';this.ref=ref;this.state='cloud';
  const d=snap.exists&&snap.data();if(d&&d.json){adopt(JSON.parse(d.json),'رجّعنا تقدمنا المحفوظ.');if(!same(save,JSON.parse(d.json)))this.push()}else if(Object.keys(save.done).length)this.push()},
 // standalone site: Supabase account (email code)
 loadLib(){return window.supabase?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='js/vendor/supabase.js';s.onload=ok;s.onerror=no;document.head.appendChild(s)})},
 async initSB(){this.kind='sb';await this.loadLib();this.sb=supabase.createClient(CFG.supabaseUrl,CFG.supabaseKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
  this.sb.auth.onAuthStateChange((ev,ses)=>{const u=ses&&ses.user||null,was=this.user&&this.user.id;this.user=u;this.state=u?'cloud':'local';if(u&&u.id!==was)this.pull();updSaveNote();updAcct()});
  const {data}=await this.sb.auth.getSession();this.user=data.session&&data.session.user||null;this.state=this.user?'cloud':'local';if(this.user)await this.pull()},
 async pull(){if(!this.user)return;const {data,error}=await this.sb.from('progress').select('data').eq('user_id',this.user.id).maybeSingle();if(error)return;
  if(data&&data.data&&data.data.done){adopt(data.data,'رجّعنا تقدمنا من الحساب.');if(!same(save,data.data))this.push()}else if(Object.keys(save.done).length)this.push()},
 push(){if(this.state!=='cloud')return;clearTimeout(this.t);this.t=setTimeout(()=>this.write(),1200)},
 async write(){if(this.busy){this.again=true;return}this.busy=true;try{
   if(this.kind==='claude')await this.ref.set({json:JSON.stringify(save),ts:save.ts||Date.now()});
   else if(this.kind==='sb'&&this.user){const {error}=await this.sb.from('progress').upsert({user_id:this.user.id,data:save,updated_at:new Date().toISOString()});if(error)throw error}
  }catch(e){if(this.kind==='claude'&&e&&e.code==='invalid_argument'){this.ref=null;this.state='local'}}
  this.busy=false;updSaveNote();if(this.again){this.again=false;this.write()}},
 async sendCode(email){const {error}=await this.sb.auth.signInWithOtp({email,options:{shouldCreateUser:true}});if(error)throw error},
 async verify(email,token){const {error}=await this.sb.auth.verifyOtp({email,token,type:'email'});if(error)throw error},
 async google(){const {error}=await this.sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname}});if(error)throw error},
 async wipe(){clearTimeout(this.t);const {error}=await this.sb.from('progress').delete().eq('user_id',this.user.id);if(error)throw error;await this.sb.auth.signOut();this.user=null;this.state='local'},
 async signOut(){await this.write();await this.sb.auth.signOut();this.user=null;this.state='local'}};
function updSaveNote(){const n=$('save-note');if(!n)return;n.textContent=CLOUD.state==='cloud'?(CLOUD.kind==='sb'?`تقدمنا يتحفظ تلقائياً في الحساب (${CLOUD.user.email})، ويرجع من أي جهاز.`:'تقدمنا يتحفظ تلقائياً في الحساب، ويرجع لو فتحنا اللعبة من جهاز ثاني بنفس الحساب.'):CLOUD.kind==='sb'?'تقدمنا محفوظ في هذا الجهاز. نسجّل دخول بالإيميل عشان ينحفظ في الحساب ويرجع من أي جهاز.':'تقدمنا يتحفظ في هذا الجهاز بس. عشان ننقله لجهاز ثاني أو نحميه من المسح، ناخذ رمز الحفظ.'}
function updAcct(){const b=$('acct-bar');if(b)b.hidden=!(CLOUD.kind==='sb'&&!CLOUD.user&&Object.keys(save.done).length>0);
 const sn=$('t-savenote');if(sn&&CLOUD.kind==='sb')sn.textContent='التقدم ينحفظ في هذا المتصفح، ولما نسجّل دخول ينحفظ في حسابنا ويرجع من أي جهاز.';const t=$('t-acct');if(t){t.hidden=CLOUD.kind!=='sb';t.innerHTML=CLOUD.user?`${IC('cloud-upload')} مسجّلين بـ <b dir="ltr">${esc(CLOUD.user.email||'')}</b>، والتقدم يتحفظ في الحساب.`:`${IC('user')} لعبنا قبل من جهاز ثاني؟ <button class="linkbtn" data-acct>نسجّل دخول</button> ويرجع تقدمنا.`}}
const okMail=m=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m);
function acctSheet(){const u=CLOUD.user;openSheet(`<div class="sheet-h"><h2>${IC('user')}حسابي</h2><button class="xbtn" data-close aria-label="إغلاق">${IC('x')}</button></div><div class="sets">`+(u?
 `<p>مسجّلين بإيميل <b dir="ltr">${esc(u.email||'')}</b>. كل تقدمنا يتحفظ تلقائياً ويرجع من أي جهاز.</p><div class="row"><button class="btn alt" id="ac-out">${IC('log-out')} نسجّل خروج</button><button class="btn alt" id="ac-del">${IC('trash-2')} نحذف بياناتي</button></div>`:
 (CFG.google?`<div class="row"><button class="btn gbtn" id="ac-google"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.6 12.2c0-.8-.1-1.5-.2-2.2H12v4.2h5.9a5 5 0 0 1-2.2 3.3v2.7h3.6c2.1-1.9 3.3-4.8 3.3-8z"/><path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.7c-1 .7-2.2 1-3.7 1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.8A11 11 0 0 0 12 23z"/><path fill="#FBBC05" d="M5.8 14.1a6.6 6.6 0 0 1 0-4.2V7.1H2.1a11 11 0 0 0 0 9.8z"/><path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.6l3.2-3.2A11 11 0 0 0 2.1 7.1l3.7 2.8C6.7 7.3 9.1 5.4 12 5.4z"/></svg> نكمل بحساب قوقل</button></div><p class="note or">أو بالإيميل</p>`:'')+`<p>نكتب الإيميل ويوصلنا رمز من ٦ أرقام. ما نحتاج كلمة مرور.</p><label class="lbl" for="ac-mail">الإيميل</label><input id="ac-mail" type="email" inputmode="email" autocomplete="email" dir="ltr" placeholder="name@example.com">
 <div class="row"><button class="btn" id="ac-send">${IC('mail')} نرسل الرمز</button></div>
 <div id="ac-step2" hidden><label class="lbl" for="ac-code">الرمز اللي وصل الإيميل</label><input id="ac-code" inputmode="numeric" autocomplete="one-time-code" dir="ltr" maxlength="10" placeholder="123456"><div class="row"><button class="btn" id="ac-ok">${IC('check')} ندخل</button></div></div>
 <p class="note">نستخدم الإيميل بس عشان نحفظ تقدمنا في اللعبة، وما نرسل عليه أي شي ثاني.</p>`)+`<p class="note" id="ac-msg" role="status"></p></div>`,async ev=>{const msg=t=>$('ac-msg').textContent=t;
  if(ev.target.closest('#ac-send')){const m=$('ac-mail').value.trim();if(!okMail(m)){msg('نتأكد من كتابة الإيميل.');return}ev.target.closest('button').disabled=true;msg('نرسل…');
   try{await CLOUD.sendCode(m);$('ac-step2').hidden=false;$('ac-code').focus();msg('أرسلنا الرمز. لو ما وصل خلال دقيقة نشيّك على مجلد الرسائل غير المرغوبة.')}catch(e){msg(/rate|seconds/i.test(e.message||'')?'انتظر دقيقة قبل ما نرسل رمز ثاني.':'ما قدرنا نرسل الرمز. نتأكد من الإيميل ونجرب مرة ثانية.')}ev.target.closest('button').disabled=false}
  if(ev.target.closest('#ac-ok')){const m=$('ac-mail').value.trim(),c=$('ac-code').value.replace(/\D/g,'');if(c.length<6){msg('الرمز ٦ أرقام.');return}msg('نتحقق…');
   try{await CLOUD.verify(m,c);closeSheet();toast('سجّلنا الدخول. تقدمنا صار محفوظ في الحساب.');SND.win()}catch(e){msg('الرمز غلط أو انتهى. نطلب رمز جديد.')}}
  if(ev.target.closest('#ac-del')){const b=ev.target.closest('button');if(!b.dataset.sure){b.dataset.sure=1;b.lastChild.textContent=' متأكدين؟ نضغط مرة ثانية';msg('بنحذف تقدمنا المحفوظ في الحساب نهائياً. اللي في هذا الجهاز يبقى.');return}
   try{await CLOUD.wipe();closeSheet();toast('حذفنا بياناتنا من الحساب وسجّلنا خروج.')}catch(e){msg('ما قدرنا نحذف الحين. نجرب بعدين.')}}
  if(ev.target.closest('#ac-google')){msg('نفتح قوقل…');try{await CLOUD.google()}catch(e){msg('ما قدرنا نفتح قوقل. نجرب بالإيميل.')}}
  if(ev.target.closest('#ac-out')){await CLOUD.signOut();closeSheet();toast('سجّلنا الخروج. التقدم باقي في هذا الجهاز وفي الحساب.')}})}
function toast(t){let el=$('toast');if(!el){el=document.createElement('div');el.id='toast';el.className='toast';el.setAttribute('role','status');document.body.appendChild(el)}el.textContent=t;el.classList.remove('on');void el.offsetWidth;el.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove('on'),3200)}
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s)};
async function exportCode(){const js=JSON.stringify(save);try{if(window.CompressionStream){const z=new Uint8Array(await new Response(new Blob([js]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer());return 'STZ1.'+b64(z)}}catch(e){}return 'STJ1.'+b64(new TextEncoder().encode(js))}
async function importCode(code){code=(code||'').replace(/\s+/g,'');const m=code.match(/^(STZ1|STJ1)\.([A-Za-z0-9+/=]+)$/);if(!m)throw 0;const bin=Uint8Array.from(atob(m[2]),c=>c.charCodeAt(0));let js;
 if(m[1]==='STZ1'){if(!window.DecompressionStream)throw 0;js=await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('deflate'))).text()}else js=new TextDecoder().decode(bin);
 const s=JSON.parse(js);if(!s||typeof s.done!=='object'||!Array.isArray(s.items))throw 0;for(const k in s.done)if(!byId(k))delete s.done[k];s.items=s.items.filter(k=>typeof k==='string');s.set=Object.assign({},save.set,s.set||{});return s}
const VER=(window.STUDIO_CFG&&STUDIO_CFG.ver)||'1.7',NEWS=[
 {v:'1.7',d:'٢ ديسمبر ٢٠٢٦',items:['حسابات: نسجّل بالإيميل ويتحفظ تقدمنا ويرجع من أي جهاز.','نقدر نثبّت اللعبة على الجوال مثل التطبيق، وأي تحديث جديد يوصلنا تلقائياً.','لو لعبنا قبل التسجيل، تقدمنا ينضم للحساب وما يضيع شي.']},
 {v:'1.6',d:'٢ ديسمبر ٢٠٢٦',items:['الفحص صار أدق: أي نص ما ينقرى فوق الصورة أو صغير مرة ما يتسلّم، حتى لو باقي التصميم ممتاز.','خطوط المحاذاة والملاحظات صارت تظهر على كل الجوالات، وخط المنتصف يلقط أسهل باللمس.','ترتيب جديد للاستوديو: الحامل جنب الشباك، والقطة على السجادة.','رمز الحفظ: ننقل تقدمنا لأي جهاز من الإعدادات.']},
 {v:'1.5',d:'١ ديسمبر ٢٠٢٦',items:['فئة جديدة «طلبات غريبة»: قطة تدوّر على نقطتها الحمراء، وشرطي يبي بوستر «مطلوب».','شريط علوي أنظف، وأيقونات بدل الرموز.','إعدادات: السطوع، الأصوات، وقت الاستوديو، المظهر الداكن، حجم الواجهة.']}];
function newsSheet(){openSheet(`<div class="sheet-h"><h2>${IC('sparkles')}الجديد في الاستوديو</h2><button class="xbtn" data-close aria-label="إغلاق">${IC('x')}</button></div><div class="sets news">${NEWS.map(n=>`<h3>الإصدار <span class="pix">${n.v}</span> <span class="note">${n.d}</span></h3><ul>${n.items.map(t=>`<li>${t}</li>`).join('')}</ul>`).join('')}</div><div class="row"><button class="btn" data-close>يلا نكمل</button></div>`)}
function checkNews(){if(save.seen===VER)return;const old=save.seen,had=Object.keys(save.done).length;save.seen=VER;persist();if(had&&old!==VER)setTimeout(newsSheet,400)}
// installable site + updates
let instEv=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();instEv=e});
const isIOS=()=>/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
function installSheet(){const ios=isIOS();openSheet(`<div class="sheet-h"><h2>${IC('smartphone')}نثبّت اللعبة على الجوال</h2><button class="xbtn" data-close aria-label="إغلاق">${IC('x')}</button></div><div class="sets">`+(standalone()?'<p>اللعبة مثبّتة على هذا الجهاز.</p>':
 ios?`<p>تصير أيقونة على الشاشة الرئيسية، وتفتح كاملة بدون شريط المتصفح، وتقدمنا ما ينمسح.</p><ol class="steps"><li>نفتح الرابط في <b>سفاري</b>.</li><li>نضغط زر المشاركة ${IC('share')} تحت.</li><li>نختار <b>«إضافة إلى الشاشة الرئيسية»</b>.</li></ol>`:
 instEv?`<p>تصير أيقونة على الشاشة الرئيسية، وتفتح كاملة بدون شريط المتصفح.</p><div class="row"><button class="btn" id="in-go">${IC('download')} نثبّتها الحين</button></div>`:`<p>من قائمة المتصفح ${IC('ellipsis-vertical')} نختار <b>«تثبيت التطبيق»</b> أو <b>«إضافة إلى الشاشة الرئيسية»</b>.</p>`)+'</div>',async ev=>{if(ev.target.closest('#in-go')&&instEv){instEv.prompt();await instEv.userChoice;instEv=null;closeSheet()}})}
function updateBar(reg){let b=$('upd-bar');if(b)return;b=document.createElement('div');b.id='upd-bar';b.className='updbar px';b.setAttribute('role','status');b.innerHTML=`${IC('sparkles')}<p>فيه نسخة جديدة من الاستوديو.</p><button class="btn" id="upd-go">نحدّث الحين</button>`;document.body.appendChild(b);
 $('upd-go').onclick=()=>{b.querySelector('button').disabled=true;const w=reg.waiting;if(w)w.postMessage('skip');else location.reload()}}
function initSW(){if(!CFG.site||!('serviceWorker' in navigator)||(location.protocol!=='https:'&&location.hostname!=='localhost'))return;let reloading=false;
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(reloading)return;reloading=true;location.reload()});
 navigator.serviceWorker.register('sw.js').then(reg=>{const watch=w=>w&&w.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)updateBar(reg)});
  if(reg.waiting&&navigator.serviceWorker.controller)updateBar(reg);reg.addEventListener('updatefound',()=>watch(reg.installing));
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)reg.update().catch(()=>{})});setInterval(()=>reg.update().catch(()=>{}),30*60*1000)}).catch(()=>{})}
async function keepStorage(){try{if(navigator.storage&&navigator.storage.persist&&!(await navigator.storage.persisted()))await navigator.storage.persist()}catch(e){}}
function saveSheet(){openSheet(`<div class="sheet-h"><h2>${IC('save')}حفظ التقدم</h2><button class="xbtn" data-close aria-label="إغلاق">${IC('x')}</button></div>
 <div class="sets"><p class="note" id="save-note"></p>
 <h3>رمز الحفظ</h3><p>ننسخ الرمز ونحتفظ فيه بالملاحظات أو نرسله لنفسنا. يرجّع كل التصاميم والسمعة وقطع الاستوديو.</p>
 <div class="row"><button class="btn" id="sv-copy">${IC('copy')} ننسخ رمز الحفظ</button></div>
 <h3>نرجّع تقدم محفوظ</h3><textarea id="sv-in" rows="3" dir="ltr" spellcheck="false" aria-label="الصق رمز الحفظ هنا" placeholder="الصق رمز الحفظ هنا"></textarea>
 <div class="row"><button class="btn alt" id="sv-load">${IC('upload')} نرجّع التقدم</button></div><p class="note" id="sv-msg" role="status"></p></div>`,async ev=>{
  if(ev.target.closest('#sv-copy')){const c=await exportCode();let ok=false;try{await navigator.clipboard.writeText(c);ok=true}catch(e){}const t=$('sv-in');t.value=c;if(!ok){t.focus();t.select()}$('sv-msg').textContent=ok?'نسخنا الرمز. نحفظه في مكان آمن.':'ما قدرنا ننسخ تلقائياً، الرمز ظاهر في المربع ومحدد، ننسخه يدوي.';SND.pick()}
  if(ev.target.closest('#sv-load')){try{const s=await importCode($('sv-in').value);const n=Object.keys(s.done).length;save=s;persist();applySet();closeSheet();studio();toast(`رجّعنا التقدم: ${ar(n)} طلب.`);SND.win()}catch(e){$('sv-msg').textContent='الرمز ناقص أو غلط. ننسخه كامل ونجرب مرة ثانية.';SND.oops()}}});updSaveNote()}
// ── sound (generated)
let AC=null;
function tone(f,d,type='square',v=.04,when=0){if(!save.sound||!save.set.vol)return;v*=[0,.45,1,1.8][save.set.vol];try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const t=AC.currentTime+when,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d)}catch(e){}}
const SND={pick:()=>tone(880,.05),tool:()=>tone(620,.06,'triangle',.06),check:()=>{tone(523,.08,'triangle',.06);tone(659,.08,'triangle',.06,.08)},oops:()=>tone(220,.18,'triangle',.07),win:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.14,'triangle',.07,i*.09))};
// ── settings
const ST=()=>({time:save.set.time==='auto'?undefined:save.set.time});
function applySet(){const s=save.set,r=document.documentElement;r.dataset.theme=s.theme;r.classList.toggle('calm',s.motion==='calm');r.style.setProperty('--bright',s.bright/100);document.querySelector('.wrap').style.zoom=s.size;save.sound=s.vol>0}
function setSheet(){const s=save.set;const seg=(k,opts)=>`<div class="seg" role="group">${opts.map(([v,l,dis])=>`<button data-k="${k}" data-v="${v}" aria-pressed="${String(s[k])===String(v)}"${dis?' disabled':''}>${l}</button>`).join('')}</div>`;
 openSheet(`<div class="sheet-h"><h2>${IC('settings')}الإعدادات</h2><button class="xbtn" data-close aria-label="إغلاق">${IC('x')}</button></div>
 <div class="sets"><h3>الأصوات</h3>${seg('vol',[[0,'بدون'],[1,'منخفض'],[2,'متوسط'],[3,'عالي']])}
 <h3>السطوع <span class="pix" id="brv">${ar(s.bright)}٪</span></h3><input type="range" id="bright" min="70" max="115" step="5" value="${s.bright}" aria-label="السطوع">
 <h3>وقت الاستوديو</h3>${seg('time',[['auto','حسب ساعتي'],['day','نهار'],['dusk','عصر'],['night','ليل']])}
 <h3>مظهر الواجهة</h3>${seg('theme',[['light','فاتح'],['dark','داكن']])}
 <h3>حجم الواجهة</h3>${seg('size',[[1,'عادي'],[1.12,'كبير'],[1.25,'أكبر']])}
 <h3>الحركة</h3>${seg('motion',[['full','كاملة'],['calm','هادية']])}
 <h3>اللغة</h3>${seg('lang',[['ar','العربية'],['en','English · قريباً',1]])}
 <p class="note">التصاميم داخل اللعبة عربية لأنها تعلّم كانفا للمصممين العرب.</p>
 <h3>التنقل والتقدم</h3><div class="row"><button class="btn alt" id="set-home">${IC('house')} الشاشة الرئيسية</button>${CLOUD.kind==='sb'?`<button class="btn alt" data-acct>${IC('user')} ${CLOUD.user?'حسابي':'تسجيل الدخول'}</button>`:''}<button class="btn alt" id="set-save">${IC('save')} حفظ التقدم</button>${CFG.site?`<button class="btn alt" id="set-install">${IC('smartphone')} نثبّتها على الجوال</button>`:''}<button class="btn alt" id="set-news">${IC('sparkles')} الجديد</button><button class="btn alt" id="set-reset">${IC('trash-2')} نبدأ من جديد</button></div><p class="note">الإصدار <span class="pix">${VER}</span></p></div>`,ev=>{
  const b=ev.target.closest('[data-k]');if(b&&!b.disabled){const k=b.dataset.k,v=b.dataset.v;s[k]=['vol','size'].includes(k)?+v:v;applySet();persist();SND.pick();
   b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));if(k==='time'||k==='theme')refreshScenes();return}
  if(ev.target.closest('#set-save')){closeSheet();saveSheet();return}if(ev.target.closest('#set-news')){closeSheet();newsSheet();return}if(ev.target.closest('#set-install')){closeSheet();installSheet();return}if(ev.target.closest('#set-reset')){closeSheet();$('reset').click();return}if(ev.target.closest('#set-home')){closeSheet();title()}});
 $('bright').addEventListener('input',e=>{s.bright=+e.target.value;$('brv').textContent=ar(s.bright)+'٪';applySet();persist()})}
function refreshScenes(){if(!$('s-studio').hidden)drawRoom();else if(!$('s-title').hidden)$('scene0').innerHTML=SCENE(save.items,ST())+'<img class="owner" src="img/px-owner.png" alt="">'}
document.addEventListener('click',ev=>{if(ev.target.closest('[data-settings]')){SND.pick();setSheet()}if(ev.target.closest('[data-acct]')){SND.pick();if($('modal').hidden)acctSheet();else{closeSheet();acctSheet()}}});
// ── screens
const SCREENS=['s-title','s-studio','s-talk','s-game','s-quiz','s-mini','s-done'];
function show(id){SCREENS.forEach(s=>$(s).hidden=s!==id);closeSheet();window.scrollTo(0,0)}
function sayIn(face,img,boxId,txt){if(face)$(img).src='img/'+face+'.webp';const m=$(boxId);m.textContent=txt;m.classList.remove('pop');void m.offsetWidth;m.classList.add('pop')}
// ── unlocking
const good=id=>!!(save.done[id]&&save.done[id].best>=PASS);
const passed=id=>good(id)||!!(save.done[id]&&save.done[id].skip);
const trusted=()=>!Object.values(save.done).some(d=>!d.skip)||rep()>=PASS;
const catOpen=ci=>ci===0||inCat(CATS[ci].id).some(l=>save.done[l.id])||(trusted()&&inCat(CATS[ci-1].id).some(l=>passed(l.id)));
const lvOpen=lv=>{if(save.done[lv.id])return true;const ci=CATS.findIndex(c=>c.id===lv.cat);if(!catOpen(ci)||!trusted())return false;const a=inCat(lv.cat),i=a.indexOf(lv);return i===0||passed(a[i-1].id)};
const AVH=(av,cls)=>AVATAR(av,{cls:cls||'avs'});
const RANKS=[[0,0,'استوديو ناشئ'],[3,70,'استوديو معروف'],[8,78,'استوديو مطلوب'],[13,86,'استوديو مشهور']];
const rank=()=>{const n=Object.keys(save.done).filter(good).length,r=rep();let k=RANKS[0];RANKS.forEach(x=>{if(n>=x[0]&&r>=x[1])k=x});return k[2]};
const canvasDone=()=>LEVELS.filter(l=>!l.kind&&save.done[l.id]&&save.done[l.id].final);
// ── painting a design
function paint(el,lv,list,o={}){
 list.forEach(dims);const H=Hof(lv),r=lv.ratio||1;
 el.style.setProperty('--cbg',lv.bg);el.style.aspectRatio=`100 / ${H}`;
 if(o.fit&&r>1){el.style.width=(100/r)+'%';el.style.marginInline='auto'}
 let h=o.live?'<div class="guide" id="guide"></div>':'';
 for(const e of list){const b=box(e);let cls='el',st=`left:${b.l}cqw;top:${b.t}cqw;width:${e.w}cqw;height:${e.h}cqw;`,inner='';
  if(e.kind==='text'){cls+=' t';st+=`font-family:'${e.font}',Tahoma,sans-serif;font-size:${e.fs}cqw;font-weight:${E.wt(e)};color:${E.fg(e,lv)};`;if(e.role==='cta'){cls+=' cta';st+=`background:${e.fill||lv.ink};`}inner=esc(e.txt)}
  else if(e.kind==='icon'){const c=E.fg(e,lv);inner=e.sty==='fill'?ICON(e.ico,c,c):ICON(e.ico,c)}
  else if(e.kind==='sticker')inner=ICON(e.ico,'#fff',e.fill);
  else if(e.kind==='shape'){cls+=' shape';st+=`background:${e.fill};border-radius:${(e.r||0)*e.s}cqw;${e.op!=null?`opacity:${e.op};`:''}`}
  else if(e.kind==='photo'){if(e.crop){const w=E.cropWin(e);cls+=' crop';inner=`<div class="cimg" style="width:${100/w.fw}%;height:${100/w.fh}%;left:${-w.l/w.fw*100}%;top:${-w.t/w.fh*100}%">${E.PICS[e.pic].svg}</div>`}else inner=E.PICS[e.pic].svg}
  h+=`<div class="${cls}${o.live&&o.sel===e.id?' sel':''}" data-id="${e.id}"${o.live?` tabindex="0" role="button" aria-label="${esc(TYPE[e.kind][1]+': '+e.name)}"`:''} style="${st}">${inner}</div>`}
 if(o.live&&lv.story)h+=`<div class="safeband" style="top:0;height:${H*E.SAFE}cqw"><span style="bottom:3px">منطقة تغطيها أزرار الستوري</span></div><div class="safeband" style="top:${H*(1-E.SAFE)}cqw;height:${H*E.SAFE}cqw"><span style="top:3px">منطقة تغطيها أزرار الستوري</span></div>`;
 if(o.live){const s=o.sel&&!o.paint&&list.find(e=>e.id===o.sel);if(s){const b=box(s);[['tl',b.l,b.t],['tr',b.r,b.t],['bl',b.l,b.b],['br',b.r,b.b]].forEach(([k,x,y])=>h+=`<span class="hd ${k}" data-h="${k}" style="left:${x}cqw;top:${y}cqw"></span>`)}
  h+=`<div class="marks" id="marks" aria-hidden="true"></div>`}
 el.innerHTML=h}
// ── title
function title(){$('scene0').innerHTML=SCENE(save.items,ST())+'<img class="owner" src="img/px-owner.png" alt="">';$('t-cats').innerHTML=CATS.map(c=>`<li>${c.name}</li>`).join('');
 const has=Object.keys(save.done).length;$('start').textContent=has?'نكمل':'ابدأ';$('reset').hidden=!has;show('s-title')}
$('start').onclick=()=>{SND.win();studio()};
$('reset').onclick=()=>openSheet('<div class="sheet-h"><h2>نبدأ من جديد؟</h2></div><p>بننسى كل التصاميم المسلّمة وقطع الاستوديو. ما نقدر نرجعها بعدين.</p><div class="row"><button class="btn alt" data-close>لا، نكمل</button><button class="btn" id="m-yes">نعم، من جديد</button></div>',ev=>{if(ev.target.closest('#m-yes')){save=freshSave();persist();closeSheet();applySet();title();toast('بدأنا من جديد.')}});
// ── studio
const OWNER_TIPS=['المحاذاة الثابتة أهم من نوعها: يمين أو وسط أو يسار، المهم وحدة.','المسافات المتساوية تخلي العين تمشي بهدوء.','العنوان لازم يكون أكبر نص، عشان القارئ يعرف من وين يبدأ.','خط للعناوين وخط للنصوص، وغالباً هذا يكفي.','قبل ما نسلّم، نقلّل سطوع الجوال ونشوف: الكلام لسا ينقرى؟','الأيقونات من نفس العيلة تخلي التصميم يتكلم بصوت واحد.','الرجوع لطلب قديم بعد كم يوم يثبّت المهارة أكثر من تكرارها اليوم.'];
function rep(){const v=Object.values(save.done).filter(d=>!d.skip);return v.length?v.reduce((s,d)=>s+d.best,0)/v.length:0}
function sceneHTML(){
 const nx=LEVELS.find(l=>lvOpen(l)&&!save.done[l.id]),dim=!trusted(),fresh=save.fresh;save.fresh=null;
 let h=SCENE(save.items,{...ST(),newreq:!!nx,dim,fresh,visitor:nx?AVATAR(nx.av,{nobg:1}):null})+`<img class="owner${dim?' sad':''}" src="img/px-owner.png" alt="">`;
 const wall=canvasDone().filter(l=>good(l.id)).sort((a,b)=>(save.done[b.id].t||0)-(save.done[a.id].t||0)).slice(0,3),gold=save.items.includes('gold');
 for(let i=0;i<3;i++){const lv=wall[i],left=6+i*17;if(lv){const d=save.done[lv.id];h+=`<button class="frame${gold?' gold':''}" data-pf="${lv.id}" style="left:${left}%" aria-label="تصميم ${esc(lv.client)}، ${ar(d.best)}٪">${d.gold?`<span class="ribbon">${IC('star')}</span>`:''}<div class="canvas mini"></div><span class="pct">${ar(d.best)}٪</span></button>`}else h+=`<div class="frame empty" style="left:${left}%">مكان لتصميمنا</div>`}
 h+=`<button class="hot" id="hot-board" style="left:33%;top:40%;width:12%;height:14.5%" aria-label="${nx?'لوحة الطلبات: فيه طلب جديد':'لوحة الطلبات'}"></button>`;
 if(nx)h+=`<button class="hot" id="hot-visit" data-lv="${nx.id}" style="left:75%;top:13%;width:12%;height:24%" aria-label="${esc(nx.person)} عند الشباك"></button>`;
 h+=`<button class="hot" id="hot-owner" style="right:5%;bottom:5.5%;width:20%;height:53%" aria-label="صاحبة الاستوديو"></button>`;
 return h}
function drawRoom(){$('scene').innerHTML=sceneHTML();$('scene').querySelectorAll('[data-pf]').forEach(f=>{const lv=byId(f.dataset.pf);paint(f.querySelector('.canvas'),lv,clone(save.done[lv.id].final),{fit:1})})}
function studio(){updAcct();
 drawRoom();
 const tr=trusted();
 $('map').innerHTML=(canvasDone().length?`<button class="client pfbar" id="pf-open">${IC('images')}<span class="tx"><b>ملف الأعمال</b><small>كل التصاميم اللي سلّمناها</small></span><span class="tagp">${ar(canvasDone().length)}</span></button>`:'')+(tr?'':`<div class="px warnbox"><h3>${IC('lock')} سمعة الاستوديو تحت ٦٠٪</h3><p>العملاء الجدد مترددين، فالطلبات الجديدة متوقفة. نرجع لتصاميمنا الضعيفة ونحسّنها، وأول ما ترجع السمعة ٦٠٪ يرجعون.</p></div>`)+
  CATS.map((c,ci)=>{const a=inCat(c.id),n=a.filter(l=>good(l.id)).length,op=catOpen(ci);
  return `<div class="px cat${op?'':' lav'}"><div class="cat-h"><h3>${c.name}</h3><span class="pix">${ar(n)} من ${ar(a.length)}</span></div><p class="note">${c.desc}</p>`+
   (op?`<div class="clients">${a.map(l=>{const d=save.done[l.id],o=lvOpen(l),sk=d&&d.skip,weak=d&&!sk&&d.best<PASS,due=d&&!sk&&!weak&&Date.now()-(d.t||0)>1728e5;return `<button class="client${weak?' weak':''}" data-lv="${l.id}"${o?'':' disabled'}>${AVH(l.av,'av')}<span class="tx"><b>${esc(l.client)}<span class="skill">${l.skill}</span>${due?'<span class="skill due">وقت المراجعة</span>':''}</b><small>${sk?'تخطّيناه. نرجع له متى ما حبينا.':weak?'العميل ما رضي. نحسّنه؟':o?esc(l.req):tr?'يفتح بعد الطلب اللي قبله':'متوقف لين ترجع السمعة'}</small></span><span class="tagp ${sk?'skip':weak?'bad':d?'done':o?'new':''}">${sk?'تخطّينا':d?ar(d.best)+'٪':o?'جديد':'مقفل'}</span></button>`}).join('')}</div>`
   :`<div class="lockrow">${IC('lock')}<span>${tr?`يفتح بعد أول تسليم ناجح في «${CATS[ci-1].name}»`:'متوقف لين ترجع السمعة ٦٠٪'}</span></div>`)+'</div>'}).join('')+
  (canvasDone().some(l=>good(l.id))?`<button class="client" id="chal"><span class="av star">${IC('star')}</span><span class="tx"><b>تحدي اختياري</b><small>نعيد طلب مسلّم بدون تلميحات، ونوصل ٨٥٪ أو أكثر عشان نفتح قطعة للاستوديو</small></span><span class="tagp">اختياري</span></button>`:'')+
  '<p class="note" style="margin:0 4px">قريباً: الهوية البصرية، والعروض التقديمية.</p>';
 const r=rep();$('rep-bar').style.width=r+'%';$('rep-bar').parentNode.classList.toggle('low',!tr);$('rep-v').textContent=ar(r)+'٪';$('skills-v').textContent=rank();
 const n=Object.keys(save.done).length,nx=LEVELS.find(l=>lvOpen(l)&&!save.done[l.id]),weak=LEVELS.find(l=>save.done[l.id]&&!save.done[l.id].skip&&!good(l.id)),DAY=864e5,due=LEVELS.find(l=>good(l.id)&&Date.now()-(save.done[l.id].t||0)>2*DAY);
 const away=save.last&&Date.now()-save.last>36e5*20;
 const other=nx&&LEVELS.find(l=>lvOpen(l)&&!save.done[l.id]&&l.cat!==nx.cat);
 sayIn(!tr?'h-oops':n?'h-point':'h-welcome','st-face','st-msg',!n?'أهلاً في الاستوديو! لوحة الطلبات فيها ثمان فئات، نبدأ بالأساسيات. شوفوا الشباك، أول عميل وصل!':
  !tr?`سمعتنا نزلت لـ ${ar(r)}٪ والعملاء صاروا يترددون. نبدأ بطلب ${weak?weak.client:'ضعيف'} ونرفعه فوق ٦٠٪.`:
  weak?`${weak.person} ما ${weak.masc?'رضي':'رضيت'} على تسليمنا. لو حسّناه ترجع سمعتنا ترتفع.`:
  due?`مرّ أكثر من يومين على طلب ${due.client}. نراجعه بسرعة؟ الرجوع بعد فترة يثبّت المهارة أكثر من التكرار في نفس اليوم.`:
  away&&canvasDone().length?'رجعتوا! قبل الطلبات الجديدة، نعيد واحد من تصاميمنا القديمة في التحدي؟ الرجوع بعد فترة يثبّت المهارة.':
  other&&n>=2?`عندنا ${nx.person} عند الشباك، وطلب من ${other.client} في فئة ثانية. التنويع بين المهارات يقوّيها.`:
  nx?`${nx.person} ${nx.masc?'ينتظر':'تنتظر'} عند الشباك! ${nx.masc?'طلبه':'طلبها'}: ${nx.skill}.`:'سلّمنا كل الطلبات. نقدر نحسّن نسبنا، أو نجرب التحدي الاختياري.');
 sndBtn();
 save.last=Date.now();persist();
 show('s-studio')}
$('scene').addEventListener('click',ev=>{
 const v=ev.target.closest('#hot-visit');if(v){SND.pick();openTalk(v.dataset.lv,false);return}
 if(ev.target.closest('#hot-board')){SND.pick();$('map').scrollIntoView({behavior:reduced()?'auto':'smooth',block:'start'});return}
 if(ev.target.closest('#hot-owner')){SND.pick();sayIn('h-think','st-face','st-msg',OWNER_TIPS[Math.floor(Math.random()*OWNER_TIPS.length)]);return}
 const f=ev.target.closest('[data-pf]');if(f){SND.pick();portfolioItem(f.dataset.pf)}});
$('map').onclick=ev=>{if(ev.target.closest('.warnbox'))return;if(ev.target.closest('#pf-open')){SND.pick();openPf();return}const b=ev.target.closest('[data-lv]');if(b&&!b.disabled){SND.pick();const d=save.done[b.dataset.lv];openTalk(b.dataset.lv,false,!!(d&&!d.skip));return}
 if(ev.target.closest('#chal')){SND.pick();const c=canvasDone().filter(l=>good(l.id)),lv=c.find(l=>!save.done[l.id].gold)||c[0];openTalk(lv.id,true)}};
const sndBtn=()=>{const b=$('snd');b.innerHTML=IC(save.sound?'volume-2':'volume-x');b.setAttribute('aria-label',save.sound?'الصوت يشتغل، نضغط عشان نطفيه':'الصوت مطفي، نضغط عشان نشغّله');b.setAttribute('aria-pressed',String(!save.sound))};
$('snd').onclick=()=>{save.set.vol=save.set.vol?0:2;applySet();persist();sndBtn();SND.pick()};
document.querySelectorAll('[data-home]').forEach(b=>b.onclick=()=>{SND.pick();b.closest('#s-studio')?title():studio()});
const openPf=()=>{SND.pick();const c=canvasDone();openSheet(`<div class="sheet-h"><h2>ملف الأعمال</h2><button class="xbtn" data-close aria-label="إغلاق">${IC('x')}</button></div><p class="note">كل تصميم سلّمناه بأفضل نسبة.</p><div class="pgrid">${c.map(l=>`<button data-pi="${l.id}"><div class="pv"><div class="canvas mini" style="width:100%"></div></div><span>${esc(l.client)} · <b class="pix">${ar(save.done[l.id].best)}٪</b>${save.done[l.id].gold?IC('star','i sm'):''}</span></button>`).join('')}</div>`,ev=>{const b=ev.target.closest('[data-pi]');if(b)portfolioItem(b.dataset.pi)});
 $('modal-in').querySelectorAll('[data-pi]').forEach(b=>{const lv=byId(b.dataset.pi);paint(b.querySelector('.canvas'),lv,clone(save.done[lv.id].final),{fit:1})})};
function portfolioItem(id){const lv=byId(id),d=save.done[id];openSheet(`<div class="sheet-h"><h2>${esc(lv.client)}</h2><button class="xbtn" data-close aria-label="إغلاق">${IC('x')}</button></div><p class="note">${esc(lv.req)} · ${lv.skill}</p><div class="viewbox" style="margin:10px 0"><div class="canvas mini" id="pf-cv" style="box-shadow:0 0 0 3px var(--line);width:${lv.ratio?'56%':'100%'}"></div></div><p>أفضل نسبة: <b class="pix" style="font-size:22px">${ar(d.best)}٪</b>${d.gold?' · شارة التحدي':''}</p><div class="row"><button class="btn alt" data-close>نرجع</button><button class="btn" id="pf-play">نحسّنه</button></div>`,ev=>{if(ev.target.closest('#pf-play')){closeSheet();openTalk(id,false,true)}});paint($('pf-cv'),lv,clone(d.final))}
// ── sheets
let sheetClick=null,sheetBack=null;
function openSheet(html,onClick){sheetBack=document.activeElement;$('modal-in').innerHTML=html;$('modal').hidden=false;sheetClick=onClick||null;const f=$('modal-in').querySelector('input,button');if(f)f.focus()}
function closeSheet(){if($('modal').hidden)return;$('modal').hidden=true;$('modal-in').innerHTML='';sheetClick=null;if(sheetBack&&sheetBack.isConnected)try{sheetBack.focus()}catch(e){}}
$('modal').addEventListener('click',ev=>{if(ev.target===$('modal')||ev.target.closest('[data-close]')){closeSheet();return}if(sheetClick)sheetClick(ev)});
// ── talk
let L=null,challenge=false,talkQ=[],talkI=0,typer=null;
function openTalk(id,ch,replay){
 L=byId(id);challenge=!!ch;$('scene2').innerHTML=SCENE(save.items,ST())+'<img class="owner" src="img/px-owner.png" alt="">';
 const me='صاحبة الاستوديو',first=!Object.keys(save.done).length;
 talkQ=(replay||ch)&&!L.kind?[{who:me,me:1,t:ch?`تحدي! نعيد طلب ${L.client} بدون تلميحات. لو وصلنا ٨٥٪ نفتح قطعة جديدة للاستوديو.`:`نرجع لطلب ${L.client} ونحاول نرفع النسبة. نبدأ من المسودة الأصلية.`}]:
  [...L.talk.map(t=>({who:L.kind?me:`${L.person} · ${L.role}`,me:!!L.kind,t})),
   ...(L.kind?[]:[{who:me,me:1,t:`${L.masc?'أبشر':'أبشري'} يا ${L.person}! نصلّحه ونرجع لك.`}]),
   ...(L.intro?[{who:me,me:1,t:L.intro}]:[]),
   ...(first?[{who:me,me:1,t:'الطريقة لنا: نصلّح بالأدوات اللي نبيها، ونفحص متى ما حبينا. من ٦٠٪ نقدر نسلّم، وكل ما رفعنا النسبة انبسط العميل أكثر.'}]:[])];
 talkI=0;$('t-ref').href=L.ref;show('s-talk');step()}
function step(){const q=talkQ[talkI];$('t-who').textContent=q.who;$('t-por').innerHTML=q.me?'<img src="img/h-welcome.webp" alt="">':AVH(L.av,'avbig');
 $('t-next').textContent=talkI===talkQ.length-1?'نبدأ الشغل':'التالي';
 clearInterval(typer);const el=$('t-line');let k=0;const txt=q.t;
 if(reduced()){el.textContent=txt;return}
 el.textContent='';typer=setInterval(()=>{k+=2;el.textContent=txt.slice(0,k);if(k%6===0)tone(700+Math.random()*120,.02,'square',.015);if(k>=txt.length)clearInterval(typer)},28)}
$('t-next').onclick=()=>{const el=$('t-line'),txt=talkQ[talkI].t;if(el.textContent.length<txt.length){clearInterval(typer);el.textContent=txt;return}SND.pick();if(talkI<talkQ.length-1){talkI++;step()}else L.kind?startQuiz():startGame()};
// ── game state
let fails=0,START,S,sel=null,hist=[],last=null,view=null,hints=0,tries=0,hstep={},stale=true,paintSrc=null,drag=null;
const cv=$('cv');
const say=(f,t)=>sayIn(f,'face','msg',t);
const get=id=>S.find(e=>e.id===id);
const Hc=()=>Hof(L);
function startGame(){
 START=clone(L.start);START.forEach(dims);S=clone(START);sel=null;hist=[];last=null;view=null;hints=0;tries=0;fails=0;hstep={};stale=true;paintSrc=null;$('skip').hidden=true;
 $('g-crumb').textContent=`${L.client} · ${L.req}`;$('g-title').textContent=challenge?'تحدي بدون تلميحات':L.skill;$('hint').hidden=challenge;$('hint-n').textContent='';
 const r=L.ratio||1;cv.style.maxWidth=r>1?`min(100%, calc(max(300px, 66vh) / ${r}))`:'min(100%, max(300px, 62vh))';
 $('sc').textContent='--';$('sc-bar').style.width='0';$('deliver').disabled=true;$('deliver').textContent='نسلّم';
 renderChecks();drawAll();say('h-point',L.intro||'نحدد أي عنصر بلمسة ونرتّبه بالأدوات، أو نسحبه بحرية. لما نحس إنه جاهز نضغط «نفحص».');show('s-game')}
function pushH(){hist.push(clone(S));if(hist.length>80)hist.shift();changed()}
function changed(){stale=true;view=null;$('deliver').disabled=true;renderChecks()}
function drawCanvas(){paint(cv,L,S,{live:1,sel,paint:!!paintSrc});cv.classList.toggle('painting',!!paintSrc);marks()}
function drawAll(){drawCanvas();renderCtx();renderTools();renderLayers()}
const bump=id=>{const n=cv.querySelector(`[data-id="${id}"]`);if(n)n.classList.add('flash')};
function clampPos(e){dims(e);const b=box(e),H=Hc();let dx=0;if(b.l<0)dx=-b.l;else if(b.r>100)dx=100-b.r;e.x+=dx;e.y=Math.max(0,Math.min(H-e.h,e.y))}
// context bar
function renderCtx(){const e=sel&&get(sel),t=L.tools;let h='';
 if(paintSrc){const s=get(paintSrc);$('ctx').innerHTML=`<div class="paintbar">${IC('paint-roller')}<span>النمط منسوخ من «${esc(s.name)}». نلمس النص اللي نبي نطبّقه عليه.</span><button class="tb" data-x="paintoff">${IC('x')}إلغاء</button></div>`;return}
 if(!e){$('ctx').innerHTML='<span class="empty">نحدد عنصر من التصميم أو من لوحة الطبقات، وتطلع أدواته هنا.</span>';return}
 h+=`<span class="who">${badge(e)}<span>${esc(e.name)}</span></span><span class="sep" aria-hidden="true"></span>`;
 if(t.includes('size'))h+=`<button class="tb" data-x="sz" data-d="-1" aria-label="أصغر">${IC('zoom-out')}</button><span class="tb" style="cursor:default" title="${e.kind==='text'?'حجم الخط في كانفا لتصميم عرضه ١٠٨٠':'نسبة الحجم'}"><span class="val" id="szv">${e.kind==='text'?'حجم '+ar(cpx(e)):ar(e.s*100)+'٪'}</span></span><button class="tb" data-x="sz" data-d="1" aria-label="أكبر">${IC('zoom-in')}</button>`;
 if(e.kind==='text'&&t.includes('font'))h+=`<button class="tb fontb" data-x="font" style="font-family:'${e.font}'">${IC('type')}${esc(e.font)}</button>`;
 if((e.kind==='text'||e.kind==='icon')&&t.includes('color'))h+=`<button class="tb" data-x="color">${IC('palette')}<span class="sw" style="background:${e.role==='cta'?(e.fill||L.ink):E.fg(e,L)}"></span>اللون</button>`;
 if(e.kind==='text'&&t.includes('roller'))h+=`<button class="tb" data-x="roller">${IC('paint-roller')}نسخ النمط</button>`;
 if(e.kind==='icon'&&t.includes('icons'))h+=`<button class="tb" data-x="icons">${IC('search')}استبدال</button>`;
 if(e.crop&&t.includes('crop'))h+=`<button class="tb" data-x="cz" data-d="-1" aria-label="تصغير الصورة داخل الإطار">${IC('zoom-out')}</button><span class="tb" style="cursor:default"><span class="val" id="szv">${ar(e.crop.z*100)}٪</span></span><button class="tb" data-x="cz" data-d="1" aria-label="تكبير الصورة داخل الإطار">${IC('zoom-in')}</button><span class="sep" aria-hidden="true"></span>${[['cr','arrow-right','يمين'],['cl','arrow-left','يسار'],['cu','arrow-up','فوق'],['cd','arrow-down','تحت']].map(([x,i,l])=>`<button class="tb" data-x="${x}" aria-label="تحريك الصورة ${l}">${IC(i)}</button>`).join('')}`;
 if(e.op!=null&&t.includes('opacity'))h+=`<span class="tb" style="cursor:default">${IC('square')}الشفافية</span><button class="tb" data-x="op" data-d="-1" aria-label="أشف">${IC('minus')}</button><span class="tb" style="cursor:default"><span class="val" id="opv">${ar(e.op*100)}٪</span></span><button class="tb" data-x="op" data-d="1" aria-label="أغمق">${IC('plus')}</button>`;
 if(t.includes('layer')){const i=S.indexOf(e);h+=`<button class="tb" data-x="fwd"${i===S.length-1?' disabled':''}>${IC('bring-to-front')}للأمام</button><button class="tb" data-x="back"${i===0?' disabled':''}>${IC('send-to-back')}للخلف</button>`}
 if(t.includes('del'))h+=`<button class="tb" data-x="del">${IC('trash-2')}حذف</button>`;
 $('ctx').innerHTML=h}
const GT={align:[['ar','align-right','يمين'],['ac','align-center','وسط'],['al','align-left','يسار']],nudge:[['up','arrow-up','فوق'],['dn','arrow-down','تحت']],tidy:[['tidy','align-vertical-space-around','رتّب المسافات']]};
function renderTools(){const t=L.tools,e=sel&&get(sel);let h='';['align','nudge','tidy'].forEach(k=>{if(t.includes(k))GT[k].forEach(([x,i,l])=>h+=`<button class="tool" data-x="${x}"${x!=='tidy'&&!e?' disabled':''}>${IC(i)}${l}</button>`)});
 h+=`<button class="tool" data-x="undo"${hist.length?'':' disabled'}>${IC('undo-2')}تراجع</button>`;$('tools').innerHTML=h}
function coveredSet(){const s=new Set();S.forEach((e,i)=>{if(e.deco)return;const b=box(e);for(let j=i+1;j<S.length;j++){const o=S[j];if(o.kind!=='shape'&&o.kind!=='photo')continue;const ob=box(o),a=Math.max(0,Math.min(b.r,ob.r)-Math.max(b.l,ob.l))*Math.max(0,Math.min(b.b,ob.b)-Math.max(b.t,ob.t));if(a/(e.w*e.h)>.25){s.add(e.id);break}}});return s}
function renderLayers(){const cov=coveredSet();$('layers').innerHTML=S.slice().reverse().map(e=>`<li><button data-sel="${e.id}" aria-current="${sel===e.id}">${badge(e)}<span class="nm">${esc(e.name)}</span>${cov.has(e.id)?'<span class="hid">مغطّى</span>':''}</button></li>`).join('')}
$('layers').onclick=ev=>{const b=ev.target.closest('[data-sel]');if(!b)return;if(paintSrc){applyStyle(b.dataset.sel);return}sel=b.dataset.sel;SND.pick();drawAll();bump(sel)};
// actions
function act(x,btn){const e=sel&&get(sel);
 switch(x){
  case 'sz':if(!e)return;return resize(e,+btn.dataset.d);
  case 'font':return fontSheet(e);
  case 'color':return colorSheet(e);
  case 'icons':return iconSheet(e);
  case 'roller':paintSrc=e.id;SND.tool();say('h-point','نلمس النص اللي نبيه ياخذ نفس الخط والحجم واللون.');return drawAll();
  case 'paintoff':paintSrc=null;return drawAll();
  case 'fwd':case 'back':{const i=S.indexOf(e),j=x==='fwd'?i+1:i-1;if(j<0||j>=S.length)return;pushH();const t=S[i];S[i]=S[j];S[j]=t;SND.tool();say('h-point',x==='fwd'?`«${e.name}» طلع طبقة لفوق.`:`«${e.name}» نزل طبقة لتحت.`);break}
  case 'del':if(e.main){say('h-think',`«${e.name}» عنصر أساسي طلبه العميل، فنخلّيه.`);SND.oops();return}pushH();S=S.filter(o=>o!==e);sel=null;SND.tool();say('h-celebrate','أحسن! التصميم تنفّس.');break;
  case 'ar':case 'ac':case 'al':if(!e)return;pushH();dims(e);delete e.anc;e.x=x==='ac'?50:x==='ar'?100-M-e.w/2:M+e.w/2;SND.tool();break;
  case 'up':case 'dn':if(!e)return;pushH();e.y=Math.max(0,Math.min(Hc()-e.h,e.y+(x==='up'?-2:2)));SND.tool();break;
  case 'tidy':return tidy();
  case 'cz':{const z=Math.round((e.crop.z+.1*btn.dataset.d)*100)/100;if(z<1||z>2.5){say('h-think',z<1?'أصغر من كذا يطلع فراغ في الإطار.':'أكبر من كذا تتكسر الصورة.');SND.oops();return}pushH();e.crop.z=z;SND.tool();break}
  case 'cr':case 'cl':case 'cu':case 'cd':{pushH();const k=.04;if(x==='cr')e.crop.cx-=k;if(x==='cl')e.crop.cx+=k;if(x==='cu')e.crop.cy+=k;if(x==='cd')e.crop.cy-=k;e.crop.cx=Math.round(Math.max(-.2,Math.min(1.2,e.crop.cx))*100)/100;e.crop.cy=Math.round(Math.max(-.2,Math.min(1.2,e.crop.cy))*100)/100;SND.tool();break}
  case 'op':{const o=Math.round((e.op+.1*btn.dataset.d)*10)/10;if(o<0||o>1)return;pushH();e.op=o;SND.tool();const bg=E.under(S.find(x=>x.role==='det')||S[S.length-1],S,L);say('h-point',`الشفافية ${ar(o*100)}٪. تباين النص الأبيض الحين ${ar1(E.ratio('#FFFFFF',bg))}:١.`);break}
  case 'undo':if(!hist.length)return;S=hist.pop();if(sel&&!get(sel))sel=null;SND.tool();changed();break;
 }
 drawAll();if(e&&get(e.id))bump(e.id)}
$('ctx').onclick=ev=>{const b=ev.target.closest('[data-x]');if(b&&!b.disabled)act(b.dataset.x,b)};
$('tools').onclick=ev=>{const b=ev.target.closest('[data-x]');if(b&&!b.disabled)act(b.dataset.x,b)};
function resize(e,d){const lim=E.SR[e.kind],ns=Math.round((e.s+.1*d)*100)/100;
 if(ns<lim[0]-1e-9||ns>lim[1]+1e-9){say('h-think',ns<lim[0]?'أصغر من كذا بيصعب نشوفه.':'أكبر من كذا بيطلع من التصميم.');SND.oops();return}
 pushH();SND.tool();const b=box(dims(e)),cy=b.cy,cx=b.cx;e.s=ns;dims(e);if(!e.anc)e.x=cx;e.y=cy-e.h/2;clampPos(e);drawAll();bump(e.id)}
function tidy(){const m=S.filter(e=>e.main).sort((a,b)=>a.y-b.y);if(m.length<3){say('h-think','نحتاج ثلاث عناصر أو أكثر عشان نوزّع المسافات.');return}pushH();SND.tool();m.forEach(dims);
 const f=m[0],l=m[m.length-1],gap=(l.y-f.y-m.slice(0,-1).reduce((s,e)=>s+e.h,0))/(m.length-1);let y=f.y;m.forEach(e=>{e.y=y;y+=e.h+gap});drawAll();
 say(gap<1?'h-think':'h-point',gap<1?'المسافات تساوت بس صارت ضيقة. نوسّع بين أول وآخر عنصر ونرتّب مرة ثانية.':'تساوت المسافات. «رتّب المسافات» يثبّت أول وآخر عنصر ويوزّع الباقي بينهم.')}
function applyStyle(id){const t=get(id),s=get(paintSrc);if(!t)return;
 if(t===s){say('h-think','هذا نفس النص اللي نسخنا منه. نلمس نص ثاني.');return}
 if(t.kind!=='text'){say('h-think','نسخ النمط هنا للنصوص. نلمس نص.');SND.oops();return}
 pushH();t.font=s.font;t.s=Math.round(E.FS[s.role]*s.s/E.FS[t.role]*100)/100;if(s.col)t.col=s.col;else delete t.col;if(s.role==='cta'&&t.role==='cta'){if(s.fill)t.fill=s.fill;else delete t.fill}
 const b0=box(dims(t)),cy=b0.cy;dims(t);t.y=cy-t.h/2;clampPos(t);paintSrc=null;sel=t.id;SND.tool();say('h-celebrate',`«${t.name}» صار بنفس نمط «${s.name}». نكرر للباقي لو احتجنا.`);drawAll();bump(t.id)}
// canvas pointer + keyboard
let raf=0;const later=f=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(f)};
cv.addEventListener('pointerdown',ev=>{
 const hd=ev.target.closest('.hd');
 if(hd&&sel){const e=get(sel),R=cv.getBoundingClientRect(),u=R.width/100,b=box(dims(e)),cx=R.left+b.cx*u,cy=R.top+b.cy*u;drag={mode:'rs',id:e.id,cx,cy,bx:b.cx,by:b.cy,d0:Math.max(8,Math.hypot(ev.clientX-cx,ev.clientY-cy)),s0:e.s,snap:clone(S),moved:false};cv.setPointerCapture(ev.pointerId);ev.preventDefault();return}
 const el=ev.target.closest('.el');
 if(paintSrc){if(el)applyStyle(el.dataset.id);else{paintSrc=null;drawAll()}return}
 if(!el){if(sel){sel=null;drawAll()}return}
 sel=el.dataset.id;SND.pick();const e=get(sel);drag={mode:'mv',id:sel,sx:ev.clientX,sy:ev.clientY,x:e.x,y:e.y,R:cv.getBoundingClientRect(),moved:false,snap:clone(S)};cv.setPointerCapture(ev.pointerId);drawAll()});
cv.addEventListener('pointermove',ev=>{if(!drag)return;const e=get(drag.id);if(!e)return;
 if(drag.mode==='rs'){const lim=E.SR[e.kind],d=Math.hypot(ev.clientX-drag.cx,ev.clientY-drag.cy);const s=Math.max(lim[0],Math.min(lim[1],Math.round(drag.s0*d/drag.d0*20)/20));if(s===e.s)return;
  if(!drag.moved){drag.moved=true;hist.push(drag.snap);changed()}e.s=s;dims(e);if(!e.anc)e.x=drag.bx;e.y=drag.by-e.h/2;clampPos(e);later(()=>{drawCanvas();const v=$('szv');if(v)v.textContent=e.kind==='text'?'حجم '+ar(cpx(e)):ar(e.s*100)+'٪'});return}
 const u=drag.R.width/100,dx=(ev.clientX-drag.sx)/u,dy=(ev.clientY-drag.sy)/u;if(!drag.moved&&Math.hypot(dx,dy)<1)return;
 if(!drag.moved){drag.moved=true;hist.push(drag.snap);changed()}
 let nx=drag.x+dx;const near=!e.anc&&Math.abs(nx-50)<(ev.pointerType==='touch'?3:1.5);if(near)nx=50;e.x=nx;e.y=drag.y+dy;clampPos(e);
 later(()=>{drawCanvas();const g=$('guide');if(g)g.classList.toggle('on',near)})});
const endDrag=()=>{if(drag){const m=drag.moved;drag=null;if(m)drawAll()}};
cv.addEventListener('pointerup',endDrag);cv.addEventListener('pointercancel',endDrag);
cv.addEventListener('keydown',ev=>{const el=ev.target.closest('.el');if(!el)return;const id=el.dataset.id;
 if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();if(paintSrc){applyStyle(id);return}sel=id;drawAll();const n=cv.querySelector(`[data-id="${id}"]`);if(n)n.focus();return}
 if(sel!==id)return;const e=get(id),st=ev.shiftKey?5:1;
 const mv={ArrowUp:[0,-st],ArrowDown:[0,st],ArrowLeft:[-st,0],ArrowRight:[st,0]}[ev.key];
 if(mv){ev.preventDefault();pushH();e.x+=mv[0];e.y+=mv[1];clampPos(e);drawAll();const n=cv.querySelector(`[data-id="${id}"]`);if(n)n.focus();return}
 if(ev.key==='+'||ev.key==='='){ev.preventDefault();if(L.tools.includes('size'))resize(e,1)}
 if(ev.key==='-'){ev.preventDefault();if(L.tools.includes('size'))resize(e,-1)}
 if(ev.key==='Delete'||ev.key==='Backspace'){ev.preventDefault();if(L.tools.includes('del'))act('del')}});
document.addEventListener('keydown',ev=>{
 if(ev.key==='Escape'){if(!$('modal').hidden){closeSheet();return}if(!$('s-game').hidden){if(paintSrc){paintSrc=null;drawAll()}else if(sel){sel=null;drawAll()}}return}
 if(!$('s-game').hidden&&$('modal').hidden&&(ev.ctrlKey||ev.metaKey)&&ev.key.toLowerCase()==='z'&&!ev.target.closest('input')){ev.preventDefault();act('undo')}});
// checks & feedback
const keys=()=>Object.keys(L.checks).concat(last&&!stale&&last.base?last.base:[]);
function renderChecks(){$('checkbox').classList.toggle('stale',stale&&!!last);
 $('checks').innerHTML=keys().map(k=>{const v=last?last.p[k]:null,cls=v==null?'':v>=85?'hi':v<60?'lo':'';return `<li class="${cls}"><button data-c="${k}" aria-pressed="${view===k}"><span>${E.CR[k].label}</span><span class="v">${v==null?'؟':ar(v)+'٪'}</span><span class="bar"><i style="width:${v||0}%"></i></span></button></li>`}).join('')}
function marks(){const g=$('marks');if(!g)return;cv.querySelectorAll('.ctag').forEach(t=>t.remove());if(!last||!view||stale){g.innerHTML='';return}
 const H=Hc(),info=last.info[view];let s='';
 const ln=(l,t,w,h,dash)=>`<i class="mk ln${dash?' dash':''}" style="left:${l}cqw;top:${t}cqw;width:${w}cqw;height:${h}cqw"></i>`;
 const rect=(l,r,t,b,dash,nofill)=>`<i class="mk bx${dash?' dash':''}${nofill?'':' fill'}" style="left:${l}cqw;top:${t}cqw;width:${r-l}cqw;height:${b-t}cqw"></i>`;
 const tags=[];
 (info.marks||[]).forEach(m=>{
  if(m.t==='vline')s+=`<i class="mk vl" style="left:${m.x}cqw;top:0;height:${H}cqw"></i>`;
  else if(m.t==='seg')s+=ln(m.x,Math.min(m.y1,m.y2),0,Math.abs(m.y2-m.y1),1);
  else if(m.t==='band')s+=`<i class="mk band${m.soft?' soft':''}" style="left:${m.l}cqw;top:${m.y1}cqw;width:${m.r-m.l}cqw;height:${m.y2-m.y1}cqw"></i>`;
  else if(m.t==='rect')s+=rect(m.l,m.r,m.y1,m.y2,m.dash,m.nofill);
  else if(m.t==='box'){const e=get(m.e.id)||m.e,b=box(e);s+=rect(b.l-.8,b.r+.8,b.t-.8,b.b+.8,m.dash)}
  else if(m.t==='tag')tags.push([m.x,m.y,m.txt,.5,.5]);
  else if(m.t==='tagAt'){const b=box(get(m.e.id)||m.e);tags.push([b.l,b.t,m.txt,.1,.85])}});
 g.innerHTML=s;
 const cw=cv.clientWidth,chh=cv.clientHeight,u=cw/100,placed=[];
 tags.forEach(([x,y,txt,ax,ay])=>{const t=document.createElement('span');t.className='ctag';t.textContent=txt;cv.appendChild(t);const w=t.offsetWidth,h=t.offsetHeight;
  let l=Math.max(2,Math.min(cw-w-2,x*u-w*ax)),tp=Math.max(2,Math.min(chh-h-2,y*u-h*ay));
  for(const p of placed){if(l<p[0]+p[2]&&l+w>p[0]&&tp<p[1]+p[3]&&tp+h>p[1])tp=Math.min(chh-h-2,p[1]+p[3]+2)}
  placed.push([l,tp,w,h]);t.style.left=l+'px';t.style.top=tp+'px'})}
$('checks').onclick=ev=>{const b=ev.target.closest('[data-c]');if(!b)return;if(!last||stale){say('h-think','نضغط «نفحص» أول، بعدين نشوف كل بند على التصميم.');return}
 view=b.dataset.c;renderChecks();marks();const c=E.CR[view],v=last.p[view];say('h-point',v>=85?`«${c.label}» ممتاز ${ar(v)}٪.`:last.info[view].why||'قريبين، شوية ضبط بعد.')};
function weakest(ev){return keys().filter(k=>ev.p[k]<85).sort((a,b)=>ev.p[a]-ev.p[b])}
$('check').onclick=()=>{tries++;last=E.evaluate(S,L);stale=false;SND.check();
 const t=last.total;$('sc').textContent=ar(t)+'٪';$('sc-bar').style.width=t+'%';$('deliver').disabled=t<WEAK;$('deliver').textContent=t<PASS?'نسلّم مستعجل':'نسلّم';
 const w=weakest(last);view=w[0]||null;sel=null;paintSrc=null;renderChecks();drawAll();
 const why=last.block?(['contrast','readable','visible'].includes(last.block)?`«${E.CR[last.block].label}» أقل من ٦٠٪، وهذا شرط أساسي: ما نسلّم تصميم ما ينقرى. `:`«${E.CR[last.block].label}» فيه خلل كبير، وأي معيار تحت ٤٠٪ يمنع التسليم مهما كانت البقية ممتازة. `)+(last.info[last.block].why||''):w[0]?(last.info[w[0]].why||E.CR[w[0]].label):'';if(last.block)view=last.block;
 if(t>=90)say('h-celebrate',`${ar(t)}٪! تصميم مبهر، نقدر نسلّمه بفخر.`);
 else if(t>=PASS)say('h-retry',`${ar(t)}٪، نقدر نسلّم الحين. ${why?'ولو حبينا نرفعها: '+why:''}`);
 else{SND.oops();fails++;const canSkip=fails>=2&&!challenge&&!save.done[L.id];$('skip').hidden=!canSkip;say(tries===1?'h-oops':'h-retry',`${ar(t)}٪، باقي شوي على حد التسليم. ${why}${canSkip?' ولو الطلب صعب علينا الحين، فيه «لعبة التخطي».':''}`)}};
$('skip').onclick=()=>{SND.pick();openSheet(`<div class="sheet-h"><h2>${IC('gamepad-2')} لعبة التخطي</h2><button class="xbtn" data-close aria-label="إغلاق">${IC('x')}</button></div><p>طلب صعب؟ عادي. نلعب لعبة قصيرة: نشوف تصميمين ونختار الأحسن، خمس مرات. لو أصبنا أربعة، نتخطى طلب ${esc(L.client)} ونكمّل.</p><ul class="tips"><li>الطلب يبقى في اللوحة، ونرجع له متى ما حبينا.</li><li>التخطي ما يعلّق تصميم على الجدار، وما يحسب في السمعة، وما يعطي هدية.</li></ul><div class="row" style="margin-top:12px"><button class="btn alt" data-close>نكمّل المحاولة</button><button class="btn" id="m-go">نلعب</button></div>`,ev=>{if(ev.target.closest('#m-go')){closeSheet();startMini()}})};
$('hint').onclick=()=>{const ev=E.evaluate(S,L),w=weakest(ev)[0];if(!w){say('h-celebrate','كل شي ممتاز، نضغط «نفحص».');return}
 const k=hstep[w]||0;hstep[w]=k+1;hints++;$('hint-n').textContent=ar(hints);SND.pick();say('h-think',k===0?E.CR[w].q:E.CR[w].t(ev.info[w])||E.CR[w].q)};
$('howto').onclick=()=>{SND.pick();openSheet(`<div class="sheet-h"><h2>نفس الشي في كانفا</h2><button class="xbtn" data-close aria-label="إغلاق">${IC('x')}</button></div>${tipsHTML(L)}`)};
$('g-back').onclick=()=>{SND.pick();studio()};
$('deliver').onclick=()=>{if(stale||!last||last.total<WEAK)return;if(last.total>=PASS)return done();
 openSheet(`<div class="sheet-h"><h2>نسلّم كذا؟</h2></div><p>${ar(last.total)}٪ أقل من ٦٠٪. ${esc(L.person)} ${L.masc?'بيستلمه':'بتستلمه'} بس ${L.masc?'ما راح يرضى':'ما راح ترضى'}:</p><ul class="tips"><li>سمعة الاستوديو بتنزل، ولو صارت تحت ٦٠٪ يتوقف العملاء الجدد.</li><li>الطلب الجاي في نفس الفئة يبقى مقفل لين نحسّنه.</li><li>ما يتعلّق على الجدار، وما فيه هدية.</li></ul><div class="row" style="margin-top:12px"><button class="btn" data-close>نكمّل نحسّن</button><button class="btn alt" id="m-weak">نسلّم كذا</button></div>`,ev=>{if(ev.target.closest('#m-weak')){closeSheet();done()}})};
const kbd=s=>s.replace(/(?:Ctrl|Cmd|Alt|Shift)(?:\s*\+\s*(?:Ctrl|Cmd|Alt|Shift|[A-Z\[\]]))+/g,m=>`<kbd dir="ltr">${m}</kbd>`);
const tipsHTML=lv=>`<ul class="tips">${lv.tips.map(k=>{const t=TIP[k];return `<li><b>${t.h}</b>${t.free?'<span class="free">مجاني</span>':'<span class="pro">فيه Pro</span>'}<br>${kbd(t.p)} <a class="ext" href="${t.href}" target="_blank" rel="noopener">الشرح${IC('external-link','i sm')}</a></li>`}).join('')}</ul>`;
// pickers
function fontSheet(e){const list=Object.keys(FONTS);
 openSheet(`<div class="sheet-h"><h2>الخطوط</h2><button class="xbtn" data-close aria-label="إغلاق">${IC('x')}</button></div><p class="note">كل خط له شخصية. «مقروء» يعني يصلح للسطور الصغيرة.</p><div class="flist">${list.map(f=>{const F=FONTS[f];return `<button class="fopt" data-f="${f}" aria-pressed="${e.font===f}"><span class="smp" style="font-family:'${f}';font-weight:${F.w[F.w.length-1]}">${esc(e.txt)}</span><span class="fn">${f}</span><span class="tg">${F.tags.map(t=>`<span${t==='مقروء'?' class="rd"':''}>${t}</span>`).join('')}</span></button>`}).join('')}</div>`,
  ev=>{const b=ev.target.closest('[data-f]');if(!b)return;const f=b.dataset.f;closeSheet();if(f===e.font)return;pushH();const t=get(e.id),b0=box(dims(t)),cy=b0.cy;t.font=f;dims(t);t.y=cy-t.h/2;clampPos(t);SND.tool();say('h-point',`«${f}»: ${FONTS[f].tags.join('، ')}.`);drawAll();bump(t.id)})}
function colorSheet(e){const pal=L.pal||[L.ink,L.acc,'#FFFFFF'];let tgt='col';
 const render=()=>{const t=get(e.id),cta=t.role==='cta';const bg=tgt==='fill'?null:E.under(t,S,L),cur=tgt==='fill'?(t.fill||L.ink):E.fg(t,L),need=E.need(dims(t));
  return `<div class="sheet-h"><h2>ألوان التصميم</h2><button class="xbtn" data-close aria-label="إغلاق">${IC('x')}</button></div>`+
  (cta?`<div class="seg"><button data-tg="fill" aria-pressed="${tgt==='fill'}">لون الزر</button><button data-tg="col" aria-pressed="${tgt==='col'}">لون النص</button></div>`:'')+
  `<p class="note">الرقم تحت كل لون هو التباين مع الخلفية. ${t.kind==='text'?`المطلوب لهذا النص ${ar1(need)} أو أكثر.`:'المطلوب للأيقونة ٣ أو أكثر.'}</p><div class="swl">${pal.map(c=>{const k=tgt==='fill'?E.ratio(E.fg(t,L),c):E.ratio(c,bg);const ok=k>=need;
   return `<button class="swo" data-c="${c}" aria-pressed="${cur.toLowerCase()===c.toLowerCase()}"><span class="chipc" style="background:${tgt==='fill'?c:bg};color:${tgt==='fill'?E.fg(t,L):c}">أ</span><span class="ratio">${ar1(k)}:١</span><span class="${ok?'ok':'no'}">${IC(ok?'circle-check':'circle-x','i sm')}${ok?'يكفي':'ضعيف'}</span></button>`}).join('')}</div>`};
 openSheet(render(),ev=>{const g=ev.target.closest('[data-tg]');if(g){tgt=g.dataset.tg;$('modal-in').innerHTML=render();return}
  const b=ev.target.closest('[data-c]');if(!b)return;const c=b.dataset.c;pushH();const t=get(e.id);t[tgt]=c;SND.tool();drawAll();$('modal-in').innerHTML=render();
  const k=tgt==='fill'?E.ratio(E.fg(t,L),c):E.ratio(E.fg(t,L),E.under(t,S,L));say(k>=E.need(t)?'h-celebrate':'h-think',`التباين صار ${ar1(k)}:١${k>=E.need(t)?'، يكفي.':'، لسا ضعيف.'}`)})}
const norm=s=>s.toLowerCase().replace(/[ً-ْـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').trim();
function iconSearch(q){q=norm(q);if(q.length<2)return [];const w=q.split(/\s+/).map(x=>x.replace(/^ال/,'')).filter(x=>x.length>1);
 return Object.keys(LUK).filter(n=>{const k=norm(LUK[n]).split(' ').map(x=>x.replace(/^ال/,''));return w.some(x=>n.includes(x)||k.some(y=>y.includes(x)||(x.length>2&&x.includes(y)&&y.length>2)))})}
function iconSheet(e){
 openSheet(`<div class="sheet-h"><h2>العناصر</h2><button class="xbtn" data-close aria-label="إغلاق">${IC('x')}</button></div><label class="srch">${IC('search')}<input id="isq" type="search" placeholder="نبحث بكلمة، مثلاً: هدية أو ساعة" autocomplete="off" aria-label="بحث عن أيقونة"></label><p class="note" style="margin-top:8px">الأيقونات من مكتبة Lucide، كلها بأسلوب الخطوط. لو ما لقينا بالعربي نجرب الكلمة بالإنجليزي.</p><div class="igrid" id="ires"></div>`,
  ev=>{const b=ev.target.closest('[data-ic]');if(!b)return;const n=b.dataset.ic;closeSheet();pushH();const t=get(e.id);t.ico=n;t.sty='line';SND.tool();say('h-point',`استبدلنا «${t.name}» بأيقونة ${n}.`);drawAll();bump(t.id)});
 const inp=$('isq'),res=$('ires');
 const run=()=>{const r=iconSearch(inp.value);res.innerHTML=inp.value.trim().length<2?'':r.length?r.map(n=>`<button class="iopt" data-ic="${n}" aria-pressed="${get(e.id).ico===n}">${ICON(n,'#392F40')}<span>${n}</span></button>`).join(''):'<p class="note" style="grid-column:1/-1">ما لقينا شي. نجرب كلمة ثانية أو بالإنجليزي.</p>'};
 inp.addEventListener('input',run);inp.focus()}
// ── skip mini-game: pick the better of two designs
const MUT=[['align','المحاذاة',(d)=>{const t=d.filter(e=>e.main&&e.kind==='text'&&e.role!=='title'),e=t[1]||t[0];dims(e);delete e.anc;e.x=Math.min(100-M-e.w/2,e.x+15)}],
 ['hier','العنوان صغير',(d)=>{d.find(e=>e.role==='title').s=.62}],
 ['margin','لازق في الحافة',(d)=>{d.forEach(e=>e.y+=10)}],
 ['contrast','التباين ضعيف',(d,lv)=>{const t=d.find(e=>e.role==='title');t.col=E.mix(lv.ink,lv.bg,.16)}],
 ['clutter','ملصق يغطي العنوان',(d)=>{const t=dims(d.find(e=>e.role==='title')),b=box(t);d.push({id:'xs',name:'ملصق',kind:'sticker',ico:'sparkles',fill:'#F2B705',x:b.r-6,y:t.y-3,bw:17,bh:17,s:1,main:0})}]];
const MINILV=['bakery','cafe','books','henna','toys','clinic','honey','event','sale'];
let MR=0,MOK=0,MANS=null,MPAST=[];
function startMini(){MR=0;MOK=0;MPAST=[];$('m-crumb').textContent=`${L.client} · لعبة التخطي`;show('s-mini');miniRound()}
function miniRound(){const pick=a=>a[Math.floor(Math.random()*a.length)];let lv,mu,k=0;do{lv=byId(pick(MINILV));mu=pick(MUT);k++}while(MPAST.includes(lv.id+mu[0])&&k<30);MPAST.push(lv.id+mu[0]);
 const good=E.solve(lv),bad=clone(good);mu[2](bad,lv);bad.forEach(dims);const left=Math.random()<.5;MANS={left,mu,lv};
 $('m-pair').innerHTML=[0,1].map(i=>`<button class="mcard" data-m="${i}" aria-label="التصميم ${i?'الثاني':'الأول'}"><div class="canvas mini"></div><span>${i?'الثاني':'الأول'}</span></button>`).join('');
 const cs=$('m-pair').querySelectorAll('.canvas');paint(cs[0],lv,left?bad:good);paint(cs[1],lv,left?good:bad);
 $('m-msg').textContent=`جولة ${ar(MR+1)} من ٥: أي التصميمين أحسن؟`;$('m-next').hidden=true;miniDots()}
function miniDots(){$('m-dots').innerHTML=Array.from({length:5},(_,i)=>`<i class="${i<MR?(MPAST[i+'r']?'r':'w'):i===MR?'c':''}"></i>`).join('')+`<span class="note" style="margin-inline-start:8px">نحتاج ٤ من ٥ · أصبنا ${ar(MOK)}</span>`}
$('m-pair').onclick=ev=>{const b=ev.target.closest('[data-m]');if(!b||!$('m-next').hidden)return;const goodIdx=MANS.left?1:0,ok=+b.dataset.m===goodIdx;if(ok)MOK++;MPAST[MR+'r']=ok;
 $('m-pair').querySelectorAll('.mcard').forEach((x,i)=>x.classList.add(i===goodIdx?'right':'wrong'));ok?SND.check():SND.oops();
 $('m-msg').textContent=(ok?'صح! ':'مو هذا. ')+`التصميم ${goodIdx?'الأول':'الثاني'} فيه مشكلة: ${MANS.mu[1]}.`;MR++;miniDots();
 const left=5-MR,need=4-MOK;$('m-next').textContent=MR>=5||need>left?'النتيجة':'الجولة الجاية';$('m-next').hidden=false};
$('m-next').onclick=()=>{SND.pick();const left=5-MR,need=4-MOK;if(need<=0)return miniWin();if(need>left||MR>=5)return miniLose();miniRound()};
function miniWin(){SND.win();if(!save.done[L.id])save.done[L.id]={best:0,skip:true,final:null,t:Date.now()};persist();confetti();studio();sayIn('h-celebrate','st-face','st-msg',`فزنا في لعبة التخطي! تخطّينا طلب ${L.client}، ونقدر نرجع له متى ما حبينا.`)}
function miniLose(){openSheet(`<div class="sheet-h"><h2>ما وصلنا هالمرة</h2></div><p>أصبنا ${ar(MOK)} من ٥. نقدر نعيد اللعبة، أو نرجع للطلب ونجرب مرة ثانية.</p><div class="row"><button class="btn alt" id="ml-back">نرجع للطلب</button><button class="btn" id="ml-again">نعيد اللعبة</button></div>`,ev=>{if(ev.target.closest('#ml-again')){closeSheet();startMini()}if(ev.target.closest('#ml-back')){closeSheet();show('s-game')}})}
$('m-back').onclick=()=>{SND.pick();show('s-game')};
// ── quiz
let QI=0,QA=[],QO=[];
const FLAW={align:'المحاذاة',contrast:'التباين',fonts:'خطوط كثيرة',margin:'الهوامش',hier:'العنوان مو الأكبر',iconmeaning:'أيقونة ما تعبّر'};
const optName=k=>L.kind==='flaw'?FLAW[k]:FORMATS[k][0];
function flawDesign(q){const lv=byId(q.lv);let d=E.solve(lv);q.m.forEach(([id,p,v])=>{if(p==='restack')d=E.STEP.stack(d,lv);else if(id==='*')d.forEach(e=>e.y+=v);else{const e=d.find(x=>x.id===id);e[p]=v}});return {lv,d}}
function startQuiz(){if(L.kind==='flaw')L.q.forEach(q=>{if(Array.isArray(q.o)){q.o=Object.fromEntries(q.o.map(k=>[k,k===q.ans?100:0]))}const lv=byId(q.lv);q.who=lv.client;q.av=lv.av});QI=0;QA=[];QO=L.q.map(q=>Object.keys(q.o).sort(()=>Math.random()-.5));$('q-crumb').textContent=`${L.client} · ${L.req}`;$('q-h').textContent=L.kind==='flaw'?'وين الغلط؟':'بأي صيغة نحمّل؟';$('q-note').textContent=L.kind==='flaw'?'كل تصميم فيه غلط واحد بس. نطالع التصميم كامل قبل ما نختار، مثل ما يسوي المحرر.':'ما فيه غلط مُحرج: كل اختيار يوضح لنا ليش. بعض الصيغ تشتغل بس مو الأفضل، فتاخذ جزء من الدرجة.';$('q-tips').innerHTML=tipsHTML(L).replace(/^<ul class="tips">|<\/ul>$/g,'');show('s-quiz');renderQ()}
function renderQ(){const q=L.q[QI];$('q-por').innerHTML=AVH(q.av,'avbig');$('q-text').textContent=L.kind==='flaw'?`تصميم ${q.who}: وش الغلط الوحيد فيه؟`:`${q.who}: ${q.t}`;
 $('q-cv').hidden=L.kind!=='flaw';if(L.kind==='flaw'){const f=flawDesign(q),c=$('q-cv');c.style.width=f.lv.ratio?'min(100%, 240px)':'min(100%, 340px)';paint(c,f.lv,f.d)}
 $('q-opts').innerHTML=QO[QI].map(k=>`<button class="qopt" data-o="${k}">${L.kind==='flaw'?'':IC(FORMATS[k][1])}<span>${optName(k)}</span>${k==='pngt'?'<span class="pro">Pro</span>':''}</button>`).join('');$('q-opts').style.direction=L.kind==='flaw'?'rtl':'';
 $('q-fb').hidden=true;$('q-next').hidden=true;dots()}
function dots(){$('q-dots').innerHTML=L.q.map((q,i)=>{const a=QA[i];return `<i class="${a?a.v>=100?'r':a.v>=50?'p':'w':i===QI?'c':''}" title="${ar(i+1)}"></i>`}).join('')+`<span class="note" style="margin-inline-start:8px">${ar(Math.min(QI+1,L.q.length))} من ${ar(L.q.length)}</span>`}
$('q-opts').onclick=ev=>{const b=ev.target.closest('[data-o]');if(!b||QA[QI])return;const q=L.q[QI],k=b.dataset.o,v=q.o[k];QA[QI]={k,v};
 const best=Object.keys(q.o).find(x=>q.o[x]===100);$('q-opts').querySelectorAll('[data-o]').forEach(x=>{x.disabled=true;if(x.dataset.o===best)x.classList.add('right')});
 if(k!==best)b.classList.add(v>=50?'part':'wrong');
 const cls=v>=100?'right':v>=50?'part':'wrong';$('q-fb').className='qfb '+cls;$('q-fb').innerHTML=`<b>${IC(v>=100?'circle-check':v>=50?'circle-alert':'circle-x')}${v>=100?'صح!':v>=50?'يشتغل، بس فيه أفضل':'مو هذا'}</b><p>${q.why}</p>`;$('q-fb').hidden=false;
 v>=100?SND.check():SND.oops();$('q-next').textContent=QI===L.q.length-1?'نشوف النتيجة':'التالي';$('q-next').hidden=false;dots();$('q-next').focus()};
$('q-next').onclick=()=>{SND.pick();if(QI<L.q.length-1){QI++;renderQ()}else doneQuiz()};
$('q-back').onclick=()=>{SND.pick();studio()};
function doneQuiz(){const t=QA.reduce((s,a)=>s+a.v,0)/QA.length;finish(t,{quiz:1})}
// ── results
let pendingGift=null;
function done(){finish(last.total,{})}
function finish(total,o){
 const t=Math.round(total),prev=save.done[L.id],first=t>=PASS&&!(prev&&prev.best>=PASS),rep0=rep(),weak=t<PASS&&!(prev&&prev.best>=PASS);weak?SND.oops():SND.win();
 const better=!prev||t>=prev.best;
 save.done[L.id]={best:Math.max(t,prev?prev.best:0),final:o.quiz?null:(better?clone(S):prev.final),gold:!!((prev&&prev.gold)||(challenge&&t>=85&&!o.quiz)),t:Date.now()};
 const cat=CATS.find(c=>c.id===L.cat),left=Object.keys(GIFTS).filter(g=>!save.items.includes(g));let offer=null;
 if(first&&!save.cg[cat.id]&&inCat(cat.id).every(l=>good(l.id))){save.cg[cat.id]=1;const g=cat.gifts.filter(x=>!save.items.includes(x));const list=(g.length?g:left).slice(0,2);if(list.length)offer={h:`أنهينا فئة «${cat.name}»!`,p:'نختار قطعة وحدة تنضاف للغرفة:',g:list}}
 else if(challenge&&t>=85&&left.length)offer={h:'شارة التحدي',p:'وصلنا ٨٥٪ بدون تلميحات. نختار قطعة:',g:left.slice(0,2)};
 persist();pendingGift=offer;
 $('d-crumb').textContent=`${L.client} · ${L.skill} · تم التسليم${challenge?' · تحدي بدون تلميحات':''}`;
 $('d-grade').textContent=t>=90?'مبهر':t>=75?'ممتاز':t>=PASS?'مقبول':'تسليم ضعيف';$('d-grade').classList.toggle('bad',t<PASS);
 const rep1=rep(),drop=rep1<rep0-.5;
 const nxt=LEVELS.find(l=>lvOpen(l)&&!save.done[l.id]);
 $('d-sum').textContent=o.quiz?`أجبنا على ${ar(QA.length)} ${L.kind==='flaw'?'تصاميم، اكتشفنا الغلط في':'طلبات،'} ${ar(QA.filter(a=>a.v>=100).length)} ${L.kind==='flaw'?'منها':'منها بالصيغة الأفضل'}.${prev&&t>prev.best?' رقم جديد!':''}`:
  `${last.how?`حاذينا على ${last.how}، و`:''}فحصنا ${tries===1?'مرة وحدة':ar(tries)+' مرات'}${hints?`، واستخدمنا ${ar(hints)} تلميح`:'، بدون تلميحات'}.${prev&&t>prev.best?' رقم جديد!':''}`;
 countUp($('d-score'),t);
 $('d-canvas').hidden=!!o.quiz;$('d-quiz').hidden=!o.quiz;$('sharebox').hidden=!!o.quiz;
 if(o.quiz){$('parts').innerHTML='';$('d-quiz').innerHTML=L.q.map((q,i)=>`<li><b>${ar(QA[i].v)}٪</b><span>${esc(q.who)}: ${optName(QA[i].k)}${QA[i].v<100?` · الأفضل ${optName(Object.keys(q.o).find(x=>q.o[x]===100))}`:''}</span></li>`).join('')}
 else{$('parts').innerHTML=keys().map(k=>{const v=last.p[k];return `<div class="${v>=85?'hi':v<60?'lo':''}"><span>${E.CR[k].label}</span><span class="meter" style="width:100%;height:12px"><i style="width:${v}%"></i></span><span class="v">${ar(v)}٪</span></div>`}).join('');setTab('after')}
 $('d-por').innerHTML=AVH(L.av,'avbig');$('d-react').textContent=`${L.person}: «${t>=90?L.react.great:t>=75?L.react.good:t>=PASS?L.react.ok:'استلمته… بس هذا مو اللي اتفقنا عليه. ما أظن برجع لكم قريب.'}»`+(drop?` سمعة الاستوديو نزلت من ${ar(rep0)}٪ إلى ${ar(rep1)}٪${rep1<PASS?'، والعملاء الجدد بيترددون.':'.'}`:'');
 $('giftbox').hidden=!offer;if(offer){$('gift-h').textContent=offer.h;$('gift-p').textContent=offer.p;$('gifts').innerHTML=offer.g.map(g=>`<button class="gift" data-g="${g}">${GIFTSVG(g)}${GIFTS[g]}</button>`).join('')}
 $('tostudio').textContent=offer?'نختار الهدية أول':'للاستوديو';$('tostudio').disabled=!!offer;
 $('d-tips').innerHTML=tipsHTML(L).replace(/^<ul class="tips">|<\/ul>$/g,'');
 const fonts=o.quiz?[]:[...new Set(S.filter(e=>e.kind==='text').map(e=>e.font))];
 $('credits').innerHTML=(fonts.length?`الخطوط في تصميمنا: ${fonts.map(f=>`<a class="ext" href="${FONTS[f].url}" target="_blank" rel="noopener">${f}</a>`).join('، ')} · `:'')+`الأيقونات: <a class="ext" href="https://lucide.dev" target="_blank" rel="noopener">Lucide</a> (رخصة ISC) · <a class="ext" href="${L.ref}" target="_blank" rel="noopener">${o.quiz?'شرح كانفا لأنواع الملفات':'أمثلة حقيقية من كانفا'}${IC('external-link','i sm')}</a>`;
 $('shareimg').hidden=true;$('sharehint').hidden=true;show('s-done');
 if(t>=75)confetti()}
function setTab(v){document.querySelectorAll('#s-done .tabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.v===v));
 const list=v==='before'?clone(START):v==='ref'?E.solve(L):clone(S);const cvv=$('cv-view');cvv.style.width=L.ratio?'min(100%, 300px)':'min(100%, 420px)';paint(cvv,L,list);
 $('v-note').textContent=v==='ref'?`حل مقترح من صاحبة الاستوديو (${ar(E.evaluate(list,L).total)}٪). تصميمنا ممكن يكون مختلف وصح بعد.`:v==='before'?`المسودة الأصلية (${ar(E.evaluate(clone(START),L).total)}٪).`:'تصميمنا اللي سلّمناه.'}
document.querySelector('#s-done .tabs').onclick=ev=>{const b=ev.target.closest('[data-v]');if(b){SND.pick();setTab(b.dataset.v)}};
function countUp(el,t){if(reduced()){el.textContent=ar(t)+'٪';return}const s0=performance.now();const f=n=>{const v=Math.max(0,Math.min(t,Math.round((n-s0)/900*t)));el.textContent=ar(v)+'٪';if(v%7===0)tone(400+v*6,.02,'square',.02);if(v<t)requestAnimationFrame(f)};requestAnimationFrame(f)}
function confetti(){if(reduced())return;const c=$('confetti'),cols=['#76528B','#E8B7C6','#F3DFA1','#B5C6A3','#D12B63'];c.innerHTML=Array.from({length:46},(_,i)=>`<i style="left:${Math.random()*100}%;background:${cols[i%5]};animation-delay:${Math.random()*.6}s"></i>`).join('');setTimeout(()=>c.innerHTML='',2800)}
$('gifts').onclick=ev=>{const b=ev.target.closest('[data-g]');if(!b)return;SND.win();save.items.push(b.dataset.g);persist();pendingGift=null;studio()};
$('tostudio').onclick=()=>{SND.pick();studio()};
$('again').onclick=()=>{SND.pick();if(pendingGift){$('giftbox').scrollIntoView({behavior:reduced()?'auto':'smooth',block:'center'});return}openTalk(L.id,false,true)};
// ── share image
const imgOf=svg=>new Promise(res=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>res(null);i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"'))});
async function paintTo(c,lv,list,x,y,w){const H=Hof(lv),u=w/100;list.forEach(dims);c.save();c.fillStyle=lv.bg;c.fillRect(x,y,w,H*u);c.beginPath();c.rect(x,y,w,H*u);c.clip();
 for(const e of list){const b=box(e),rx=x+b.l*u,ry=y+b.t*u,ew=e.w*u,eh=e.h*u;
  if(e.kind==='shape'){c.fillStyle=e.fill;c.beginPath();c.roundRect(rx,ry,ew,eh,Math.min((e.r||0)*e.s*u,eh/2,ew/2));c.fill();continue}
  if(e.kind!=='text'){const col=E.fg(e,lv),svg=e.kind==='photo'?E.PICS[e.pic].svg:e.kind==='icon'?(e.sty==='fill'?ICON(e.ico,col,col):ICON(e.ico,col)):ICON(e.ico,'#fff',e.fill);const im=await imgOf(svg);if(im)c.drawImage(im,rx,ry,ew,eh);continue}
  if(e.role==='cta'){c.fillStyle=e.fill||lv.ink;c.beginPath();c.roundRect(rx,ry,ew,eh,eh/2);c.fill()}
  c.fillStyle=E.fg(e,lv);c.font=`${E.wt(e)} ${e.fs*u}px "${e.font}", Tahoma, sans-serif`;c.textAlign='center';c.textBaseline='middle';c.direction='rtl';c.fillText(e.txt,rx+ew/2,ry+eh/2)}
 c.restore()}
$('mkshare').onclick=async()=>{SND.pick();try{await document.fonts.ready}catch(e){}
 const W=1200,H=760,cv2=document.createElement('canvas');cv2.width=W;cv2.height=H;const c=cv2.getContext('2d');
 c.fillStyle='#EFE6F5';c.fillRect(0,0,W,H);c.direction='rtl';c.textAlign='right';c.fillStyle='#392F40';c.font='800 42px "Baloo Bhaijaan 2", Tahoma, sans-serif';c.fillText(`قبل وبعد · ${L.client}`,W-60,80);
 c.textAlign='left';c.fillStyle='#76528B';c.font='700 54px PixNum, "Baloo Bhaijaan 2", sans-serif';c.fillText(`${ar(save.done[L.id].best)}٪`,60,84);
 const r=L.ratio||1,w=r>1?Math.round(520/r):520,hh=w*r,y0=124,cxR=W-60-260,cxL=320;
 await paintTo(c,L,clone(START),cxR-w/2,y0,w);await paintTo(c,L,clone(S),cxL-w/2,y0,w);
 c.textAlign='center';c.fillStyle='#392F40';c.font='700 30px "Baloo Bhaijaan 2", Tahoma, sans-serif';c.fillText('قبل',cxR,y0+hh+44);c.fillText('بعد',cxL,y0+hh+44);
 c.font='500 22px "Baloo Bhaijaan 2", Tahoma, sans-serif';c.fillStyle='#6B5F72';c.fillText(`استوديو · لعبة تعلّم التصميم · مهارة: ${L.skill}`,W/2,744);
 $('shareimg').src=cv2.toDataURL('image/png');$('shareimg').hidden=false;$('sharehint').hidden=false};
// ── boot: wait for the real fonts so every measurement matches what the player sees
async function boot(){
 const fams=[['Baloo Bhaijaan 2',[400,700,800]],['PixNum',[700]],...Object.entries(FONTS).map(([f,v])=>[f,v.w])];
 try{await Promise.race([Promise.all(fams.flatMap(([f,ws])=>ws.map(w=>document.fonts.load(`${w} 20px "${f}"`,'أبج ١٢٪ !·')))),new Promise(r=>setTimeout(r,5000))])}catch(e){}
 document.querySelectorAll('[data-ic]').forEach(e=>e.insertAdjacentHTML('afterbegin',IC(e.dataset.ic)));E.clearCache();applySet();title();checkNews();keepStorage();initSW();CLOUD.init()}
window.__P=paint;window.__G={mini:()=>({ans:MANS&&(MANS.left?1:0)}),get L(){return L},get S(){return S},set S(v){S=v;drawAll()},solve(){S=E.solve(L);sel=null;changed();drawAll()},answer(k){const b=$('q-opts').querySelector(`[data-o="${k}"]`);if(b)b.click()},save:()=>save};
boot();
}
