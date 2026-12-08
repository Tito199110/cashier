'use strict';
/* كاشير المحطة - Station Cashier
   © 2026 MOHAMED SHOGI. جميع الحقوق محفوظة / All rights reserved.
   برنامج مرخّص بمفتاح تنشيط. يُمنع النسخ أو إعادة التوزيع أو إزالة الترخيص أو حقوق الملكية.
   Licensed software. Copying, redistribution or removing licensing/copyright notices is prohibited. */
if(window.top!==window.self){document.documentElement.innerHTML='';throw new Error('frame')}
const OWNER={name:'MOHAMED SHOGI',wa:'966531162989',phone:'+966 53 116 2989',year:2026,ver:'1.2.5'};
const LIC_PUB={"kty":"EC","crv":"P-256","x":"j-rKDYu9SbwShMuqdVIA7bdJizvxUEaz9dMB4Un_wxI","y":"3pVK2poSz5sRa843hu41ZMiSBwXz1tv5PCkPTyzgOEg"};
const TRIAL_DAYS=14;
let LANG=(()=>{try{return localStorage.getItem('lang')||'ar'}catch(e){return 'ar'}})();
function applyLang(){document.documentElement.lang=LANG;document.documentElement.dir=LANG==='ar'?'rtl':'ltr'}
applyLang();
try{console.log('%c© '+OWNER.year+' '+OWNER.name+' — All rights reserved','font-weight:bold')}catch(e){}

const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"'`]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','`':'&#96;'}[c]));
const r2=n=>Math.round((n+Number.EPSILON)*100)/100;
const r3=n=>Math.round((n+Number.EPSILON)*1000)/1000;
const num=v=>{v=Number(v);return Number.isFinite(v)?v:0};
const f2=n=>num(n).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const fq=n=>num(n).toLocaleString('en-US',{maximumFractionDigits:3});
const pad=n=>String(n).padStart(2,'0');
const dstr=d=>{d=new Date(d);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const tstr=d=>{d=new Date(d);return dstr(d)+' '+pad(d.getHours())+':'+pad(d.getMinutes())};

/* ---------- اللغة / Language ---------- */
const EN={};const EXP=[];
const HAS_AR=/[؀-ۿ]/;
function tr(s){
 if(LANG!=='en'||typeof s!=='string'||!HAS_AR.test(s))return s;
 const k=s.trim();if(EN[k])return s.replace(k,EN[k]);
 for(const [re,to] of EXP){if(re.test(k))return s.replace(k,k.replace(re,to))}
 return s}
function trDOM(root){
 if(LANG!=='en'||!root)return;
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),arr=[];let n;
 while(n=w.nextNode())arr.push(n);
 arr.forEach(n=>{if(n.parentElement&&n.parentElement.closest('[data-nt]'))return;const v=tr(n.nodeValue);if(v!==n.nodeValue)n.nodeValue=v});
 root.querySelectorAll('[placeholder],[title]').forEach(e=>{['placeholder','title'].forEach(a=>{const v=e.getAttribute(a);if(v){const t=tr(v);if(t!==v)e.setAttribute(a,t)}})})}
function toast(m){const t=$('#toast');t.textContent=tr(m);t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on'),2400)}
const askText=(m,d)=>prompt(tr(m),d);
const askOk=m=>confirm(tr(m));

/* ---------- أيقونات ---------- */
const PUMP='<svg viewBox="0 0 512 512"><rect x="130" y="90" width="210" height="330" rx="26"/><rect x="100" y="410" width="270" height="30" rx="14"/><path d="M340 160h55l30 30v140" fill="none" stroke="currentColor" stroke-width="24"/><rect x="405" y="330" width="40" height="65" rx="10"/></svg>';
const LOGO='<svg width="26" height="26" viewBox="0 0 512 512" fill="#fff"><rect x="130" y="90" width="210" height="330" rx="26"/><rect x="100" y="410" width="270" height="30" rx="14"/><path d="M340 160h55l30 30v140" fill="none" stroke="#fff" stroke-width="26"/><rect x="405" y="330" width="40" height="65" rx="10" fill="#f2a900"/><rect x="160" y="125" width="150" height="100" rx="14" fill="#0b5d3b"/><path d="M235 250l-38 70a38 38 0 1 0 76 0z" fill="#f2a900"/></svg>';
const bigLogo=n=>LOGO.replace('width="26" height="26"',`width="${n}" height="${n}"`);
const ICON={
 sell:'<svg viewBox="0 0 24 24"><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.7 12.4a1 1 0 0 0 1 .8h8.8a1 1 0 0 0 1-.8L20 7H6"/></svg>',
 inv:'<svg viewBox="0 0 24 24"><path d="M6 2h12v20l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/></svg>',
 prod:'<svg viewBox="0 0 24 24"><path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/></svg>',
 rep:'<svg viewBox="0 0 24 24"><path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/></svg>',
 set:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>'};

/* ---------- التخزين ---------- */
let DB;
function openDB(){return new Promise((res,rej)=>{const q=indexedDB.open('cashier',1);
 q.onupgradeneeded=()=>{const d=q.result;d.createObjectStore('products',{keyPath:'id'});d.createObjectStore('invoices',{keyPath:'id'});d.createObjectStore('shifts',{keyPath:'id'});d.createObjectStore('meta',{keyPath:'k'})};
 q.onsuccess=()=>{DB=q.result;res()};q.onerror=()=>rej(q.error)})}
const tx=(s,m='readonly')=>DB.transaction(s,m).objectStore(s);
const all=s=>new Promise((r,j)=>{const q=tx(s).getAll();q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)});
const put=(s,v)=>new Promise((r,j)=>{const q=tx(s,'readwrite').put(v);q.onsuccess=()=>r();q.onerror=()=>j(q.error)});
const del=(s,k)=>new Promise((r,j)=>{const q=tx(s,'readwrite').delete(k);q.onsuccess=()=>r();q.onerror=()=>j(q.error)});
const clear=s=>new Promise((r,j)=>{const q=tx(s,'readwrite').clear();q.onsuccess=()=>r();q.onerror=()=>j(q.error)});
const getMeta=async k=>new Promise((r,j)=>{const q=tx('meta').get(k);q.onsuccess=()=>r(q.result?q.result.v:undefined);q.onerror=()=>j(q.error)});
const setMeta=(k,v)=>put('meta',{k,v});
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);

/* ---------- الحالة ---------- */
let S={cfg:null,products:[],invoices:[],shifts:[],tab:'sell',cart:[],q:'',locked:true,pay:'cash',disc:0,cust:'',cartOpen:false,K:null,lic:{st:'trial',days:TRIAL_DAYS},iid:'',shType:null,shEmp:null,rc:''};
const DEF={store:'',vat:'',rate:15,incl:true,pin:'',pinh:'',salt:'',phone:'',addr:'',footer:'شكراً لزيارتكم',paper:'80',autop:true,pm:'sys',employees:[],shiftNames:['صباحية','مسائية'],logo:''};
const PAYS={cash:'نقداً',card:'شبكة',transfer:'تحويل'};
const PAYS2={cash:'نقداً Cash',card:'شبكة Card',transfer:'تحويل Transfer'};
const FUEL_RE=/بنزين|ديزل|وقود|كيروسين|غاز|petrol|gasoline|diesel|fuel|unleaded|\b(91|95|98)\b/i;
const isFuel=p=>p.fuel===true||(!p.fm&&FUEL_RE.test(p.name||''));
const fuelColor=n=>/95/.test(n)?'#d9382b':/91/.test(n)?'#1a9a55':/98|ممتاز/.test(n)?'#7b3fb5':/ديزل/.test(n)?'#e0a100':'#2a7fb8';
const lineTotal=i=>i.amt!=null?num(i.amt):r2(num(i.price)*num(i.qty));
const okLogo=l=>typeof l==='string'&&/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(l)&&l.length<400000;
const hasPin=()=>!!(S.cfg&&(S.cfg.pinh||S.cfg.pin));
async function load(){
 S.cfg=await getMeta('cfg')||null;
 if(S.cfg){S.cfg={...DEF,...S.cfg};if(!Array.isArray(S.cfg.employees))S.cfg.employees=[];if(!Array.isArray(S.cfg.shiftNames)||!S.cfg.shiftNames.length)S.cfg.shiftNames=DEF.shiftNames;if(!okLogo(S.cfg.logo))S.cfg.logo=''}
 S.products=(await all('products')).sort((a,b)=>(isFuel(b)-isFuel(a))||a.name.localeCompare(b.name,'ar'));
 S.invoices=(await all('invoices')).sort((a,b)=>b.no-a.no);
 S.shifts=(await all('shifts')).sort((a,b)=>b.open.localeCompare(a.open));
}
const curShift=()=>S.shifts.find(s=>!s.close);

/* ---------- الأمان: تجزئة الرقم السري ---------- */
async function sha(s){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
const newSalt=()=>[...crypto.getRandomValues(new Uint8Array(12))].map(x=>x.toString(16).padStart(2,'0')).join('');
async function setPin(cfg,pin){if(!pin){cfg.pin='';cfg.pinh='';cfg.salt='';return}cfg.salt=newSalt();cfg.pinh=await sha(cfg.salt+':'+pin);cfg.pin=''}

/* ---------- الترخيص (مفتاح تنشيط موقّع ECDSA P-256) ---------- */
const b64u=s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');s=s.padEnd(Math.ceil(s.length/4)*4,'=');return Uint8Array.from(atob(s),c=>c.charCodeAt(0))};
function newIid(){const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',r=crypto.getRandomValues(new Uint8Array(12));let t='';r.forEach((x,i)=>{t+=A[x%A.length];if(i%4===3&&i<11)t+='-'});return t}
async function verifyKey(key){
 try{
  if(!(window.crypto&&crypto.subtle))return{ok:false,msg:'المتصفح لا يدعم التحقق'};
  key=String(key||'').replace(/\s+/g,'');const parts=key.split('.');if(parts.length!==2)return{ok:false,msg:'مفتاح غير صالح'};
  const pk=await crypto.subtle.importKey('jwk',LIC_PUB,{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
  const good=await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},pk,b64u(parts[1]),new TextEncoder().encode(parts[0]));
  if(!good)return{ok:false,msg:'مفتاح غير صالح'};
  const p=JSON.parse(new TextDecoder().decode(b64u(parts[0])));
  if(p.v!==1)return{ok:false,msg:'مفتاح غير صالح'};
  if(p.i!==S.iid)return{ok:false,msg:'هذا المفتاح لجهاز آخر'};
  return{ok:true,cust:String(p.c||'').slice(0,80),exp:p.e||''}
 }catch(e){return{ok:false,msg:'مفتاح غير صالح'}}}
async function licState(){
 const now=Date.now();let seen=(await getMeta('seen'))||0;const tamper=now<seen-86400000;seen=Math.max(now,seen);await setMeta('seen',seen);
 const k=await getMeta('lic');
 if(k){const r=await verifyKey(k);
  if(r.ok){if(r.exp&&dstr(seen)>r.exp)return{st:'expired',why:'exp',cust:r.cust,exp:r.exp};if(tamper)return{st:'expired',why:'clock',cust:r.cust};
   const d=r.exp?Math.ceil((new Date(r.exp+'T23:59:59')-seen)/86400000):null;return{st:'active',cust:r.cust,exp:r.exp,days:d}}}
 let first=await getMeta('first');if(!first){first=now;await setMeta('first',first)}
 const days=TRIAL_DAYS-Math.floor((seen-first)/86400000);
 if(tamper||days<=0)return{st:'expired',why:tamper?'clock':'trial'};
 return{st:'trial',days}}
const licOK=()=>S.lic.st!=='expired';
const waLink=()=>'https://wa.me/'+OWNER.wa+'?text='+encodeURIComponent((LANG==='en'?'Hello, I would like an activation key for Station Cashier.\nInstall ID: ':'مرحباً، أرغب بمفتاح تنشيط لكاشير المحطة.\nرمز الجهاز: ')+S.iid);
function licCard(expired){
 const L=S.lic;
 const st=L.st==='active'?`<span class="badge f">مفعّل</span> ${esc(L.cust)}${L.exp?' · ينتهي '+esc(L.exp):' · دائم'}`:L.st==='trial'?`<span class="badge">تجريبي</span> بقي ${L.days} يوماً`:`<span class="badge v">منتهي</span>`;
 const msg=expired?`<div class="mut" style="margin:6px 0">${L.why==='clock'?'تم اكتشاف تغيير في وقت الجهاز. أعد الوقت الصحيح أو فعّل البرنامج.':L.why==='exp'?'انتهت صلاحية الاشتراك. أرسل رمز الجهاز للحصول على مفتاح التجديد.':'انتهت الفترة التجريبية. أرسل رمز الجهاز إلى المطوّر للحصول على مفتاح التنشيط.'}</div>`:'';
 return `<div class="card"><h2>${expired?'التنشيط مطلوب':'الترخيص'}</h2><div>${st}</div>${msg}
 <label>رمز الجهاز (أرسله للمطوّر)</label><div class="row"><input id="iid_show" readonly value="${esc(S.iid)}" style="font-weight:700;letter-spacing:1px;direction:ltr;text-align:center"><button class="btn sec sm" data-a="copyiid">نسخ</button></div>
 <p><a class="btn block" style="display:block;text-align:center;text-decoration:none" href="${waLink()}" target="_blank" rel="noopener">طلب المفتاح عبر واتساب</a></p>
 <label>مفتاح التنشيط</label><input id="lic_key" placeholder="الصق المفتاح هنا" autocomplete="off" style="direction:ltr">
 <p><button class="btn block" data-a="activate">تنشيط</button></p></div>`}

/* ---------- ZATCA المرحلة الأولى: TLV + Base64 ---------- */
function tlv(tag,val){const b=new TextEncoder().encode(String(val));if(b.length>255)throw new Error('قيمة طويلة');return [tag,b.length,...b]}
function zatcaB64(seller,vat,iso,total,tax){
 const bytes=[...tlv(1,seller),...tlv(2,vat),...tlv(3,iso),...tlv(4,total),...tlv(5,tax)];
 let s='';bytes.forEach(x=>s+=String.fromCharCode(x));return btoa(s)}
function drawQR(canvas,text){
 const q=new QR.QRCode(-1,QR.Level.M);q.addData(text);q.make();
 const n=q.getModuleCount(),sc=Math.max(2,Math.floor(300/(n+8))),sz=(n+8)*sc;
 canvas.width=canvas.height=sz;const c=canvas.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,sz,sz);c.fillStyle='#000';
 for(let r=0;r<n;r++)for(let k=0;k<n;k++)if(q.isDark(r,k))c.fillRect((k+4)*sc,(r+4)*sc,sc,sc)}

/* ---------- حساب السلة ---------- */
function calc(items,disc,cfg){
 const rate=(Number(cfg.rate)||0)/100;
 const gross=items.reduce((a,i)=>a+lineTotal(i),0);
 disc=Math.min(Math.max(Number(disc)||0,0),gross);
 const net=gross-disc;let sub,vat,total;
 if(cfg.incl){total=r2(net);sub=r2(total/(1+rate));vat=r2(total-sub)}
 else{sub=r2(net);vat=r2(sub*rate);total=r2(sub+vat)}
 return{gross:r2(gross),disc:r2(disc),sub,vat,total}}

/* ---------- الورديات ---------- */
function shiftDefaults(){
 const names=S.cfg.shiftNames,emps=S.cfg.employees,last=S.shifts.find(s=>s.close)||S.shifts[0];
 if(!S.shType||!names.includes(S.shType))S.shType=last?names[(Math.max(0,names.indexOf(last.name))+1)%names.length]:names[0];
 if(S.shEmp==null){if(emps.length){const i=last?emps.indexOf(last.cashier):-1;S.shEmp=emps[(i+1)%emps.length]}else{try{S.shEmp=localStorage.getItem('lastCashier')||''}catch(e){S.shEmp=''}}}}
function shiftStats(sh){
 const inv=S.invoices.filter(i=>i.shift===sh.id&&!i.void);
 const g=k=>r2(inv.filter(i=>i.pay===k).reduce((a,i)=>a+i.total,0));
 const fuel={};inv.forEach(i=>i.items.forEach(x=>{if(x.fuel)fuel[x.name]=r3((fuel[x.name]||0)+x.qty)}));
 const cash=g('cash');
 return{n:inv.length,total:r2(inv.reduce((a,i)=>a+i.total,0)),vat:r2(inv.reduce((a,i)=>a+i.vat,0)),cash,card:g('card'),transfer:g('transfer'),expected:r2(num(sh.openCash)+cash),fuel}}
function shiftReceipt(sh){
 const c=S.cfg,m=shiftStats(sh),w=c.paper==='58'?'58mm':'72mm';
 const row=(a,b)=>`<div class="t"><span>${a}</span><span class="num">${b}</span></div>`;
 return `<div class="rcpt" data-nt style="max-width:${w}">${okLogo(c.logo)?`<img src="${c.logo}" alt="" class="rlogo">`:''}<h4>${esc(c.store)}</h4>
 <div class="c"><b>تقرير الوردية / Shift Report</b></div>
 ${row('الوردية / Shift',esc(sh.name||'-'))}${row('الكاشير / Cashier',esc(sh.cashier))}
 ${row('البداية / Start',tstr(sh.open))}${row('النهاية / End',sh.close?tstr(sh.close):'—')}
 <hr>${row('عدد الفواتير / Invoices',m.n)}
 ${row('نقداً / Cash',f2(m.cash))}${row('شبكة / Card',f2(m.card))}${row('تحويل / Transfer',f2(m.transfer))}
 ${row('الضريبة / VAT',f2(m.vat))}
 <div class="t"><b>إجمالي المبيعات / Sales</b><b class="num">${f2(m.total)}</b></div>
 ${Object.keys(m.fuel).length?'<hr><div class="c"><b>الوقود / Fuel (L)</b></div>'+Object.entries(m.fuel).map(([n,q])=>row(esc(n),fq(q))).join(''):''}
 <hr>${row('نقد البداية / Opening cash',f2(sh.openCash))}${row('النقد المتوقع / Expected',f2(m.expected))}
 ${sh.close?row('النقد الفعلي / Counted',f2(sh.counted))+`<div class="t"><b>الفرق / Difference</b><b class="num">${f2(sh.diff)}</b></div>`:''}
 <div class="c" style="margin-top:8px">__________ ${sh.close?'توقيع الكاشير / Signature':''}</div></div>`}
function showShift(sh,fresh){
 modal(`<div class="noprint row" style="margin-bottom:10px"><h3 class="sp" style="margin:0">${fresh?'أُغلقت الوردية ✓':'تقرير الوردية'}</h3><button class="btn sec sm" data-a="closem">إغلاق</button></div>${shiftReceipt(sh)}
 <p class="noprint row"><button class="btn sp" data-a="print">طباعة</button></p>`)}

/* ---------- العرض ---------- */
function render(){
 applyLang();
 const app=$('#app');
 if(!S.cfg||!S.cfg.store){app.innerHTML=setupHTML()+langBtn();trDOM(app);return}
 if(S.locked&&hasPin()){app.innerHTML=`<div class="lock"><div class="lg">${bigLogo(52)}</div><h2>${esc(S.cfg.store)}</h2><div class="mut">أدخل الرقم السري</div><input id="pin" type="password" inputmode="numeric" autocomplete="off" autofocus><button class="btn" data-a="unlock">دخول</button>${langBtn()}<div class="mut" data-nt style="margin-top:18px;font-size:11px">© ${OWNER.year} ${OWNER.name}</div></div>`;trDOM(app);return}
 const sh=curShift();
 const tabs=[['sell','البيع'],['inv','الفواتير'],['prod','الأصناف'],['rep','التقارير'],['set','الإعدادات']];
 const lg=okLogo(S.cfg.logo)?`<img src="${S.cfg.logo}" alt="">`:LOGO;
 const lt=S.lic.st==='trial'?`<span class="tag amb">تجريبي ${S.lic.days}</span>`:S.lic.st==='expired'?'<span class="tag off">التنشيط مطلوب</span>':'';
 app.innerHTML=`<header><div class="logo">${lg}</div><div class="ttl"><h1>${esc(S.cfg.store)}</h1><small>${sh?`<span>وردية</span> <span>${esc(sh.name||'')}</span> · <b>${esc(sh.cashier)}</b>`:'<span>لا توجد وردية مفتوحة</span>'}</small></div>${lt}<span class="tag ${navigator.onLine?'':'off'}">${navigator.onLine?'متصل':'بدون إنترنت'}</span>${langBtn(true)}</header>
 <main id="main">${view()}</main>${cartBar()}
 <nav>${tabs.map(t=>`<button class="${S.tab===t[0]?'on':''}" data-a="tab" data-v="${t[0]}">${ICON[t[0]]}<span>${t[1]}</span></button>`).join('')}</nav>`;
 trDOM(app);
 const sb=$('#q');if(sb&&S._focusQ){sb.focus();sb.setSelectionRange(sb.value.length,sb.value.length)}
}
const langBtn=h=>`<button class="${h?'lbtn':'btn sec sm'}" data-a="lang" data-nt aria-label="Language" ${h?'':'style="margin-top:10px"'}>${LANG==='ar'?'EN':'عربي'}</button>`;
function cartBar(){
 if(S.tab!=='sell'||!curShift()||!S.cart.length||!licOK())return'';
 const c=calc(S.cart,S.disc,S.cfg);
 return `<button class="cbar" data-a="opencart"><span class="n">${S.cart.length}</span><span class="sp" style="text-align:start">عرض الفاتورة</span><b class="num">${f2(c.total)}</b></button>`}
function view(){return({sell:sellV,inv:invV,prod:prodV,rep:repV,set:setV})[S.tab]()}

function setupHTML(){return `<main><div class="card"><div style="text-align:center;margin-bottom:8px"><div style="display:inline-grid;place-items:center;width:72px;height:72px;border-radius:20px;background:var(--g)">${bigLogo(44)}</div></div><h2 style="text-align:center">إعداد الكاشير لأول مرة</h2>
<div class="mut" style="text-align:center">تظهر هذه البيانات على الفاتورة وفي رمز QR.</div>
<label>اسم المنشأة (كما في السجل التجاري)</label><input id="s_store">
<label>الرقم الضريبي (15 رقماً)</label><input id="s_vat" inputmode="numeric" maxlength="15">
<label>الهاتف (اختياري)</label><input id="s_phone" inputmode="tel">
<label>العنوان (اختياري)</label><input id="s_addr">
<label>نسبة الضريبة %</label><input id="s_rate" type="number" value="15">
<label>الأسعار المدخلة</label><select id="s_incl"><option value="1">شاملة الضريبة</option><option value="0">غير شاملة الضريبة</option></select>
<label>رقم سري للدخول (اختياري، 4 أرقام أو أكثر)</label><input id="s_pin" type="password" inputmode="numeric">
<p></p><button class="btn block" data-a="savesetup">حفظ وبدء العمل</button>
<div class="mut" data-nt style="text-align:center;margin-top:12px;font-size:11px">© ${OWNER.year} ${OWNER.name}</div></div></main>`}

function cartHTML(){
 const c=calc(S.cart,S.disc,S.cfg);
 return `<div class="cart card ${S.cartOpen?'open':''}"><div class="row" style="margin-bottom:6px"><h2 class="sp" style="margin:0">الفاتورة</h2><button class="btn sec sm" data-a="closecart" style="display:${S.cartOpen?'block':'none'}">إغلاق</button></div>
 ${S.cart.length?S.cart.map((i,k)=>{const f=i.fuel;return `<div class="line"><div class="nm" ${f?`data-a="editline" data-v="${k}"`:''}>${esc(i.name)}${i.pump?` <span class="badge f"><span>مضخة</span> ${esc(i.pump)}</span>`:''}<div class="sub num" data-nt>${f?fq(i.qty)+' L × '+f2(i.price):f2(i.price)+' × '+fq(i.qty)}</div></div>
 ${f?'':`<div class="qty"><button data-a="dec" data-v="${k}">−</button><b>${fq(i.qty)}</b><button data-a="inc" data-v="${k}">+</button></div>`}
 <div class="num" style="min-width:68px;text-align:left;font-weight:700">${f2(lineTotal(i))}</div><button class="x" data-a="rm" data-v="${k}" aria-label="remove">✕</button></div>`}).join(''):'<div class="empty">السلة فارغة</div>'}
 <div style="margin-top:8px">
 <div class="tot"><span>الإجمالي قبل الخصم</span><span class="num">${f2(c.gross)}</span></div>
 <div class="row" style="margin:4px 0"><span class="mut sp">خصم (مبلغ)</span><input id="disc" type="number" inputmode="decimal" value="${S.disc||''}" placeholder="0" style="max-width:110px;padding:8px 10px"></div>
 <div class="tot"><span>قبل الضريبة</span><span class="num">${f2(c.sub)}</span></div>
 <div class="tot"><span>الضريبة</span><span class="num">${f2(c.vat)} <small data-nt>(${esc(S.cfg.rate)}%)</small></span></div>
 <div class="tot big"><span>الإجمالي</span><span class="num">${f2(c.total)}</span></div></div>
 <div class="chips">${Object.entries(PAYS).map(([k,v])=>`<button class="chip ${S.pay===k?'on':''}" data-a="pay" data-v="${k}">${v}</button>`).join('')}</div>
 <input id="cust" placeholder="اسم العميل (اختياري)" value="${esc(S.cust)}">
 <p class="row"><button class="btn sec" data-a="clearcart">إفراغ</button><button class="btn sp" data-a="checkout" ${S.cart.length?'':'disabled'}>إصدار الفاتورة</button></p></div>`}

function openShiftHTML(){
 shiftDefaults();
 const names=S.cfg.shiftNames,emps=S.cfg.employees,last=S.shifts.find(s=>s.close);
 const cash=S.shCash!==undefined?S.shCash:(last&&last.counted!=null?last.counted:0);
 return `<div class="card"><div class="empty">${PUMP.replace('<svg','<svg style="stroke:none;fill:var(--mut);width:46px;height:46px"')}<h2>لا توجد وردية مفتوحة</h2><div class="mut">افتح وردية لتبدأ البيع.</div></div>
 <label>الوردية</label><div class="chips" style="margin-top:0">${names.map(n=>`<button class="chip ${S.shType===n?'on':''}" data-a="shtype" data-v="${esc(n)}">${esc(n)}</button>`).join('')}</div>
 <label>الكاشير</label>${emps.length?`<select id="sh_name">${emps.map(e=>`<option value="${esc(e)}" ${S.shEmp===e?'selected':''}>${esc(e)}</option>`).join('')}</select>`:`<input id="sh_name" value="${esc(S.shEmp||'')}" placeholder="اسم الكاشير"><div class="mut" style="margin-top:4px">يمكنك إضافة الموظفين من الإعدادات.</div>`}
 <label>النقد في الصندوق عند البدء</label><input id="sh_cash" type="number" inputmode="decimal" value="${esc(cash)}">${last&&last.counted!=null?'<div class="mut" style="margin-top:4px">القيمة من إغلاق الوردية السابقة.</div>':''}
 <p></p><button class="btn block" data-a="openshift">فتح الوردية</button></div>`}

function sellV(){
 if(!licOK())return licCard(true);
 const sh=curShift();
 if(!sh)return openShiftHTML();
 const list=S.products.filter(p=>!S.q||p.name.includes(S.q)||(p.code||'').includes(S.q));
 const fuels=list.filter(isFuel),items=list.filter(p=>!isFuel(p));
 return `<div class="sell"><div>
 ${S.products.length>6?`<input id="q" placeholder="بحث عن صنف أو باركود…" value="${esc(S.q)}" style="margin-bottom:4px">`:''}
 ${S.products.length?'':'<div class="card empty">لا توجد أصناف بعد.<br>أضف أنواع الوقود والمنتجات من تبويب «الأصناف».</div>'}
 ${fuels.length?`<div class="sec-t">الوقود</div><div class="grid">${fuels.map(p=>`<button class="fuel" style="--c:${fuelColor(p.name)}" data-a="fuelsel" data-v="${esc(p.id)}"><div class="ic">${PUMP.replace('currentColor','#fff')}</div><b>${esc(p.name)}</b><div class="pr"><em class="num">${f2(p.price)}</em> <span>ر.س / لتر</span></div></button>`).join('')}</div>`:''}
 ${items.length?`<div class="sec-t">المنتجات والخدمات</div><div class="grid">${items.map(p=>`<button class="item" data-a="add" data-v="${esc(p.id)}"><b>${esc(p.name)}</b><span class="num">${f2(p.price)}</span></button>`).join('')}</div>`:''}
 <p><button class="btn sec sm" data-a="custom">+ مبلغ حر</button></p></div>
 ${cartHTML()}</div>${S.cartOpen?'<div class="scrim" data-a="closecart"></div>':''}`}

/* ---------- لوحة إدخال الكمية / المبلغ ---------- */
function openPad(p,edit){
 const fuel=isFuel(p);
 S.K={p,fuel,mode:fuel?'amt':'qty',val:'',pump:'',edit:edit??null};
 if(edit!=null){const l=S.cart[edit];S.K.pump=l.pump||'';if(l.amt!=null){S.K.mode='amt';S.K.val=String(l.amt)}else{S.K.mode=fuel?'ltr':'qty';S.K.val=String(l.qty)}}
 padModal()}
function kCalc(){
 const K=S.K,p=K.p.price,v=Number(K.val)||0;
 if(K.fuel){
  if(K.mode==='amt'){return{amt:r2(v),ltr:p>0?r3(v/p):0}}
  return{ltr:r3(v),amt:r2(v*p)}}
 return{qty:v,amt:r2(v*p)}}
function padModal(){
 const K=S.K,c=kCalc();
 const quick=K.fuel?(K.mode==='amt'?[20,50,100,150,200,300]:[10,20,30,40,50,60]):[1,2,3,5,10,12];
 const unit=K.fuel?(K.mode==='amt'?'ر.س':'لتر'):'الكمية';
 modal(`<div class="row" style="margin-bottom:8px"><div class="sp"><h3 style="margin:0">${esc(K.p.name)}</h3><div class="mut"><span>${K.fuel?'سعر اللتر':'سعر الوحدة'}</span>: <span class="num" data-nt>${f2(K.p.price)}</span></div></div><button class="btn sec sm" data-a="closem">إغلاق</button></div>
 ${K.fuel?`<div class="seg"><button class="${K.mode==='amt'?'on':''}" data-a="kmode" data-v="amt">بالمبلغ (ريال)</button><button class="${K.mode==='ltr'?'on':''}" data-a="kmode" data-v="ltr">بالكمية (لتر)</button></div>`:''}
 <div class="disp"><div class="big" id="kbig"><span data-nt>${esc(K.val||'0')}</span><small>${unit}</small></div>
 <div class="eq" id="keq">${eqHTML(c)}</div></div>
 <div class="quick">${quick.map(x=>`<button data-a="kq" data-v="${x}" data-nt>${x}</button>`).join('')}</div>
 <div class="pad">${[1,2,3,4,5,6,7,8,9,'.',0,'⌫'].map(k=>`<button class="${k==='⌫'?'fn':''}" data-a="key" data-v="${k}" data-nt>${k}</button>`).join('')}</div>
 ${K.fuel?`<div class="sec-t">رقم المضخة (اختياري)</div><div class="chips" style="margin:0 0 10px">${[1,2,3,4,5,6,7,8].map(n=>`<button class="chip ${K.pump==n?'on':''}" data-a="kpump" data-v="${n}" style="padding:7px 14px" data-nt>${n}</button>`).join('')}</div>`:''}
 <p class="row"><button class="btn sec sp" data-a="kadd" data-v="0">${K.edit!=null?'حفظ':'إضافة'}</button>${K.edit==null?`<button class="btn sp" data-a="kadd" data-v="1">إضافة ودفع</button>`:''}</p>`)}
function eqHTML(c){const K=S.K;
 if(K.fuel)return K.mode==='amt'?`<span>الكمية</span><b><span data-nt>${fq(c.ltr)}</span> <span>لتر</span></b>`:`<span>المبلغ</span><b><span data-nt>${f2(c.amt)}</span> <span>ر.س</span></b>`;
 return `<span>المجموع</span><b><span data-nt>${f2(c.amt)}</span> <span>ر.س</span></b>`}
function kRefresh(){const K=S.K,unit=K.fuel?(K.mode==='amt'?'ر.س':'لتر'):'الكمية';
 $('#kbig').innerHTML=`<span data-nt>${esc(K.val||'0')}</span><small>${unit}</small>`;$('#keq').innerHTML=eqHTML(kCalc());trDOM($('#modal'))}
function kAdd(pay){
 const K=S.K,c=kCalc(),p=K.p;
 if(K.fuel){
  if(!(c.amt>0&&c.ltr>0))return toast('أدخل المبلغ أو الكمية');
  const line={id:p.id,name:p.name,price:p.price,qty:c.ltr,fuel:true,pump:K.pump||''};
  if(K.mode==='amt')line.amt=c.amt;
  K.edit!=null?S.cart[K.edit]=line:S.cart.push(line)}
 else{
  if(!(c.qty>0))return toast('أدخل الكمية');
  const l=S.cart.find(x=>x.id===p.id&&!x.fuel);
  if(K.edit!=null)S.cart[K.edit].qty=c.qty;else l?l.qty=r3(l.qty+c.qty):S.cart.push({id:p.id,name:p.name,price:p.price,qty:c.qty})}
 closeModal();S.K=null;S.cartOpen=!!pay;render()}

/* ---------- الفواتير / الأصناف ---------- */
function invV(){
 const q=S.iq||'';
 const l=S.invoices.filter(i=>!q||String(i.no).includes(q)||(i.cust||'').includes(q)||i.date.includes(q)||(i.cashier||'').includes(q)).slice(0,200);
 return `<input id="iq" placeholder="بحث برقم الفاتورة أو العميل أو التاريخ…" value="${esc(q)}">
 <div class="card" style="margin-top:10px;padding:6px 12px"><table><tr><th>رقم</th><th>التاريخ</th><th>الدفع</th><th>الإجمالي</th></tr>
 ${l.map(i=>`<tr data-a="showinv" data-v="${esc(i.id)}" style="cursor:pointer"><td data-nt>${esc(i.no)}</td><td class="num" data-nt>${tstr(i.ts).slice(5)}</td><td>${esc(PAYS[i.pay]||'')}${i.void?' <span class="badge v">ملغاة</span>':''}</td><td class="num" data-nt><b>${f2(i.total)}</b></td></tr>`).join('')||'<tr><td colspan="4" class="empty">لا توجد فواتير</td></tr>'}</table></div>`}

function prodV(){
 return `<div class="row" style="margin-bottom:10px"><h2 class="sp" style="margin:0"><span>الأصناف</span> <span data-nt>(${S.products.length})</span></h2><button class="btn sm" data-a="editprod" data-v="">+ صنف</button></div>
 <div class="card" style="padding:6px 12px"><table>${S.products.map(p=>`<tr data-a="editprod" data-v="${esc(p.id)}" style="cursor:pointer"><td><span data-nt>${esc(p.name)}</span> ${isFuel(p)?'<span class="badge f">وقود</span>':''}<div class="mut" data-nt>${esc(p.code||'')}</div></td><td class="num" data-nt><b>${f2(p.price)}</b></td></tr>`).join('')||'<tr><td class="empty">لا توجد أصناف</td></tr>'}</table></div>
 <div class="card"><h3>استيراد أصناف من ملف CSV</h3><div class="mut">الأعمدة بالترتيب: الاسم, السعر, الباركود, وقود (اكتب 1 للوقود)</div><p><input type="file" id="csvf" accept=".csv,text/csv"></p></div>`}

/* ---------- التقارير ---------- */
function repRange(){
 const f=S.rf||dstr(new Date()),t=S.rt||f;
 const inv=S.invoices.filter(i=>!i.void&&i.date>=f&&i.date<=t&&(!S.rc||i.cashier===S.rc));
 const sum=k=>r2(inv.reduce((a,i)=>a+num(i[k]),0));
 const by={};inv.forEach(i=>by[i.pay]=r2((by[i.pay]||0)+i.total));
 const items={};let liters=0;
 inv.forEach(i=>i.items.forEach(x=>{const o=items[x.name]||(items[x.name]={q:0,v:0,f:!!x.fuel});o.q=r3(o.q+num(x.qty));o.v=r2(o.v+lineTotal(x));if(x.fuel)liters=r3(liters+num(x.qty))}));
 return{f,t,inv,total:sum('total'),vat:sum('vat'),sub:sum('sub'),disc:sum('disc'),by,items,liters}}
function cashiers(){const s=new Set(S.cfg.employees);S.shifts.forEach(x=>s.add(x.cashier));return [...s].filter(Boolean)}
function repV(){
 const r=repRange(),sh=curShift();
 let shHTML='';
 if(sh){const m=shiftStats(sh);shHTML=`<div class="card"><h3><span>الوردية الحالية</span> <span data-nt>${esc(sh.name||'')} · ${esc(sh.cashier)}</span></h3>
 <div class="mut"><span>منذ</span> <span data-nt>${tstr(sh.open).slice(5)}</span></div>
 <div class="tot"><span>نقد البداية</span><span class="num" data-nt>${f2(sh.openCash)}</span></div>
 <div class="tot"><span>مبيعات نقدية</span><span class="num" data-nt>${f2(m.cash)}</span></div>
 <div class="tot"><span>شبكة</span><span class="num" data-nt>${f2(m.card)}</span></div>
 <div class="tot"><span>تحويل</span><span class="num" data-nt>${f2(m.transfer)}</span></div>
 <div class="tot big"><span>النقد المتوقع بالصندوق</span><span class="num" data-nt>${f2(m.expected)}</span></div>
 <label>النقد الفعلي بالصندوق</label><input id="sh_count" type="number" inputmode="decimal">
 <p><button class="btn red block" data-a="closeshift">إغلاق الوردية وطباعة التقرير</button></p></div>`}
 const old=S.shifts.filter(s=>s.close).slice(0,10);
 const cs=cashiers();
 return `<div class="row"><div class="sp"><label>من</label><input type="date" id="rf" value="${r.f}"></div><div class="sp"><label>إلى</label><input type="date" id="rt" value="${r.t}"></div></div>
 ${cs.length>1?`<label>الكاشير</label><select id="rc"><option value="">الكل</option>${cs.map(c=>`<option value="${esc(c)}" ${S.rc===c?'selected':''}>${esc(c)}</option>`).join('')}</select>`:''}<p></p>
 <div class="stats"><div class="stat hi"><small>إجمالي المبيعات</small><b class="num" data-nt>${f2(r.total)}</b></div><div class="stat"><small>عدد الفواتير</small><b data-nt>${r.inv.length}</b></div>
 <div class="stat"><small>لترات الوقود</small><b class="num" data-nt>${fq(r.liters)}</b></div><div class="stat"><small>الضريبة</small><b class="num" data-nt>${f2(r.vat)}</b></div></div>
 <div class="card"><h3>حسب طريقة الدفع</h3>${Object.keys(PAYS).map(k=>`<div class="tot"><span>${PAYS[k]}</span><span class="num" data-nt>${f2(r.by[k]||0)}</span></div>`).join('')}</div>
 <div class="card"><h3>حسب الصنف</h3><table><tr><th>الصنف</th><th>الكمية</th><th>القيمة</th></tr>${Object.entries(r.items).sort((a,b)=>b[1].v-a[1].v).map(([n,o])=>`<tr><td data-nt>${esc(n)}</td><td class="num" data-nt>${fq(o.q)}${o.f?' L':''}</td><td class="num" data-nt>${f2(o.v)}</td></tr>`).join('')||'<tr><td colspan=3 class="empty">لا توجد مبيعات</td></tr>'}</table></div>
 ${shHTML}
 ${old.length?`<div class="card"><h3>آخر الورديات المغلقة</h3><table><tr><th>الوردية</th><th>الكاشير</th><th>الفرق</th></tr>${old.map(s=>`<tr data-a="showshift" data-v="${esc(s.id)}" style="cursor:pointer"><td data-nt>${esc(s.name||'')}<div class="mut">${tstr(s.close).slice(5)}</div></td><td data-nt>${esc(s.cashier)}</td><td class="num" data-nt style="color:${s.diff?'var(--red)':'inherit'}">${f2(s.diff)}</td></tr>`).join('')}</table><div class="mut">اضغط على وردية لعرض تقريرها وطباعته.</div></div>`:''}
 <p><button class="btn sec" data-a="exportcsv">تصدير فواتير الفترة CSV</button></p>`}

/* ---------- الإعدادات ---------- */
function setV(){const c=S.cfg;return `${licCard(false)}
 <div class="card"><h2>بيانات المنشأة</h2>
 <label>شعار المنشأة (يظهر في الشاشة والفاتورة)</label><div class="row" style="gap:10px">${okLogo(c.logo)?`<img src="${c.logo}" alt="" style="width:56px;height:56px;border-radius:12px;object-fit:contain;background:#fff;border:1px solid var(--bd)">`:`<div style="width:56px;height:56px;border-radius:12px;background:var(--g);display:grid;place-items:center">${bigLogo(32)}</div>`}<button class="btn sec sm" data-a="logopick">رفع شعار</button>${okLogo(c.logo)?'<button class="btn red sm" data-a="logodel">إزالة</button>':''}</div><input type="file" id="logo_f" accept="image/png,image/jpeg,image/webp" hidden>
 <label>الاسم</label><input id="c_store" value="${esc(c.store)}"><label>الرقم الضريبي</label><input id="c_vat" value="${esc(c.vat)}" inputmode="numeric" maxlength="15">
 <label>الهاتف</label><input id="c_phone" value="${esc(c.phone)}"><label>العنوان</label><input id="c_addr" value="${esc(c.addr)}">
 <label>نسبة الضريبة %</label><input id="c_rate" type="number" value="${esc(c.rate)}">
 <label>الأسعار المدخلة</label><select id="c_incl"><option value="1" ${c.incl?'selected':''}>شاملة الضريبة</option><option value="0" ${c.incl?'':'selected'}>غير شاملة</option></select>
 <label>طباعة الفاتورة تلقائياً بعد الإصدار</label><select id="c_autop"><option value="1" ${c.autop!==false?'selected':''}>نعم</option><option value="0" ${c.autop===false?'selected':''}>لا</option></select>
 <label>طريقة الطباعة</label><select id="c_pm"><option value="sys" ${c.pm!=='rawbt'?'selected':''}>نافذة طباعة النظام (تحتاج ضغطة)</option><option value="rawbt" ${c.pm==='rawbt'?'selected':''}>مباشرة عبر تطبيق RawBT (بدون نافذة)</option></select>
 <p class="muted" style="font-size:12px;margin:2px 0 8px">الطباعة المباشرة تتطلب تثبيت تطبيق RawBT وضبط طابعة الجهاز المدمجة فيه مرة واحدة.</p>
 <label>عرض الورق</label><select id="c_paper"><option value="80" ${c.paper==='80'?'selected':''}>80 مم</option><option value="58" ${c.paper==='58'?'selected':''}>58 مم</option></select>
 <label>نص أسفل الفاتورة</label><input id="c_footer" value="${esc(c.footer)}">
 <label>الرقم السري ${hasPin()?'(مفعّل — اتركه فارغاً للإبقاء عليه)':'(اختياري)'}</label><input id="c_pin" type="password" inputmode="numeric" autocomplete="new-password" placeholder="${hasPin()?'••••':''}">
 ${hasPin()?'<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="c_nopin" style="width:auto"> <span>إزالة الرقم السري</span></label>':''}
 <p><button class="btn block" data-a="savecfg">حفظ</button></p></div>
 <div class="card"><h2>الورديات والموظفون</h2>
 <label>أسماء الورديات (مفصولة بفاصلة)</label><input id="c_shn" value="${esc(c.shiftNames.join('، '))}">
 <label>الموظفون (الكاشير)</label>
 ${c.employees.map((e,i)=>`<div class="row" style="margin:4px 0"><span class="sp" data-nt>${esc(e)}</span><button class="x" data-a="delemp" data-v="${i}" aria-label="remove">✕</button></div>`).join('')||'<div class="mut">لم يُضف موظفون بعد.</div>'}
 <div class="row" style="margin-top:6px"><input id="emp_new" placeholder="اسم الموظف" class="sp"><button class="btn sm" data-a="addemp">إضافة</button></div>
 <p><button class="btn sec block" data-a="saveshifts">حفظ أسماء الورديات</button></p></div>
 <div class="card"><h2>النسخ الاحتياطي</h2><div class="mut">البيانات محفوظة على هذا الجهاز فقط. احتفظ بنسخة بشكل دوري، خاصة قبل مسح بيانات المتصفح أو تغيير الجهاز. مسح البيانات يغيّر رمز الجهاز ويستلزم مفتاح تنشيط جديداً.</div>
 <p class="row"><button class="btn sp" data-a="backup">تنزيل نسخة احتياطية</button><button class="btn sec sp" data-a="restorebtn">استعادة</button></p><input type="file" id="rf_file" accept=".json" hidden></div>
 <div class="card"><h3>اللغة / Language</h3><div class="seg"><button class="${LANG==='ar'?'on':''}" data-a="setlang" data-v="ar" data-nt>العربية</button><button class="${LANG==='en'?'on':''}" data-a="setlang" data-v="en" data-nt>English</button></div></div>
 <div class="card"><h3>تنبيه</h3><div class="mut">رمز QR في الفاتورة بصيغة المرحلة الأولى (الإصدار) لهيئة الزكاة، وهو غير مربوط بنظام فاتورة (المرحلة الثانية) ولا يغني عن الاعتماد الرسمي إن كانت منشأتك ضمن موجات الربط.</div></div>
 <div class="card" data-nt style="text-align:center"><b>Station Cashier · كاشير المحطة</b><div class="mut">v${OWNER.ver} · ${navigator.onLine?'Online':'Offline'}</div>
 <div class="mut">© ${OWNER.year} ${OWNER.name}. All rights reserved. / جميع الحقوق محفوظة.</div>
 <div class="mut" dir="ltr">${OWNER.phone} · <a href="https://wa.me/${OWNER.wa}" target="_blank" rel="noopener">WhatsApp</a></div>
 <div class="mut" style="font-size:11px">This software is licensed, not sold. Copying, redistribution, reverse engineering or bypassing the activation is prohibited. / البرنامج مرخّص وليس مباعاً، ويُمنع نسخه أو إعادة توزيعه أو تجاوز التنشيط.</div></div>`}

/* ---------- نوافذ / فاتورة ---------- */
function modal(html){closeModal();const d=document.createElement('div');d.className='modal';d.id='modal';d.innerHTML='<div>'+html+'</div>';d.addEventListener('click',e=>{if(e.target===d)closeModal()});document.body.appendChild(d);trDOM(d)}
function closeModal(){const m=$('#modal');if(m)m.remove()}
function receipt(inv){
 const c=S.cfg,w=c.paper==='58'?'58mm':'72mm';
 const r=(a,b,x,cls='')=>`<div class="rr ${cls}"><span>${a} / ${b}</span><span class="num">${x}</span></div>`;
 return `<div class="rcpt" id="rcpt" data-nt style="max-width:${w}">${okLogo(c.logo)?`<img src="${c.logo}" alt="" class="rlogo">`:''}<h4>${esc(c.store)}</h4>
 <div class="c rsub">${c.addr?esc(c.addr)+'<br>':''}${c.phone?'هاتف / Tel: <span class="num">'+esc(c.phone)+'</span><br>':''}الرقم الضريبي / VAT No: <b class="num">${esc(c.vat)}</b></div>
 <div class="ttl">فاتورة ضريبية مبسطة<br>Simplified Tax Invoice</div>${inv.void?'<div class="ttl void">*** ملغاة / VOID ***</div>':''}
 <div class="meta"><span>رقم / No</span><b class="num">${esc(inv.no)}</b><span>التاريخ / Date</span><b class="num">${tstr(inv.ts)}</b>${inv.shiftName||inv.cashier?`<span>الكاشير / Cashier</span><b>${esc(inv.cashier||'')}${inv.shiftName?' · '+esc(inv.shiftName):''}</b>`:''}${inv.cust?`<span>العميل / Customer</span><b>${esc(inv.cust)}</b>`:''}</div>
 <div class="ih"><span>الصنف / Item</span><span>المجموع / Total</span></div>
 ${inv.items.map(i=>`<div class="ri"><div class="rn">${esc(i.name)}${i.pump?' <small>(P'+esc(i.pump)+')</small>':''}</div><div class="rq"><span class="num">${fq(i.qty)}${i.fuel?' L':''} × ${f2(i.price)}</span><b class="num">${f2(lineTotal(i))}</b></div></div>`).join('')}
 <div class="sep"></div>
 ${inv.disc?r('الخصم','Discount',f2(inv.disc)):''}
 ${r('الإجمالي قبل الضريبة','Subtotal',f2(inv.sub))}
 ${r('ضريبة القيمة المضافة','VAT '+esc(inv.rate)+'%',f2(inv.vat))}
 <div class="tot"><span>الإجمالي / Total</span><span class="num">${f2(inv.total)} <small>SAR</small></span></div>
 ${r('طريقة الدفع','Payment',PAYS2[inv.pay]||'')}
 <canvas id="qrc"></canvas><div class="ft">${esc(c.footer)}</div></div>`}
function showInvoice(inv,fresh){
 modal(`<div class="noprint row" style="margin-bottom:10px"><h3 class="sp" style="margin:0">${fresh?'تم إصدار الفاتورة ✓':'<span>فاتورة</span> <span data-nt>'+esc(inv.no)+'</span>'}</h3><button class="btn sec sm" data-a="closem">إغلاق</button></div>
 ${receipt(inv)}
 <p class="noprint row"><button class="btn sp" data-a="print">طباعة</button><button class="btn sec sp" data-a="share" data-v="${esc(inv.id)}">مشاركة</button>${inv.void?'':`<button class="btn red sm" data-a="void" data-v="${esc(inv.id)}">إلغاء</button>`}</p>`);
 drawQR($('#qrc'),inv.qr);thermalLogo($('#rcpt .rlogo'))}
function thermalLogo(img){if(!img)return;const go=()=>{try{const w=img.naturalWidth,h=img.naturalHeight;if(!w||!h)return;const k=Math.min(1,360/w),W=Math.round(w*k),H=Math.round(h*k),cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,H);x.drawImage(img,0,0,W,H);const d=x.getImageData(0,0,W,H),p=d.data;for(let i=0;i<p.length;i+=4){const l=.3*p[i]+.59*p[i+1]+.11*p[i+2];const v=l<200?0:255;p[i]=p[i+1]=p[i+2]=v;p[i+3]=255}x.putImageData(d,0,0);img.src=cv.toDataURL('image/png')}catch(_){}};img.complete?go():img.addEventListener('load',go,{once:true})}

/* ---------- الأحداث ---------- */
document.addEventListener('click',async e=>{
 const el=e.target.closest('[data-a]');if(!el)return;const a=el.dataset.a,v=el.dataset.v;
 try{await act(a,v,el)}catch(err){console.error(err);toast('خطأ: '+err.message)}});
document.addEventListener('input',e=>{
 const id=e.target.id;
 if(id==='q'){S.q=e.target.value;S._focusQ=true;render();S._focusQ=false}
 else if(id==='iq'){S.iq=e.target.value;const p=e.target.selectionStart;render();const n=$('#iq');n.focus();n.setSelectionRange(p,p)}
 else if(id==='disc'){S.disc=e.target.value;partialCart()}
 else if(id==='cust')S.cust=e.target.value;
});
document.addEventListener('change',async e=>{
 const id=e.target.id;
 if(id==='rf'||id==='rt'){S[id]=e.target.value;if(id==='rf'&&(!S.rt||S.rt<S.rf))S.rt=S.rf;render()}
 else if(id==='rc'){S.rc=e.target.value;render()}
 else if(id==='csvf')importCSV(e.target.files[0]);
 else if(id==='rf_file')restore(e.target.files[0]);
 else if(id==='logo_f')setLogo(e.target.files[0]);
 else if(id==='sh_name'&&e.target.tagName==='SELECT')S.shEmp=e.target.value;
 else if(id==='sh_cash')S.shCash=e.target.value;
});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='pin')act('unlock')});
function partialCart(){const c=calc(S.cart,S.disc,S.cfg);const cart=$('.cart');if(!cart)return;
 const t=cart.querySelectorAll('.tot .num');t[0].textContent=f2(c.gross);t[1].textContent=f2(c.sub);t[2].textContent=f2(c.vat);t[3].textContent=f2(c.total);
 const b=$('.cbar b');if(b)b.textContent=f2(c.total)}
function setLogo(f){
 if(!f)return;const img=new Image(),u=URL.createObjectURL(f);
 img.onload=async()=>{const m=256,k=Math.min(1,m/Math.max(img.width,img.height)),cv=document.createElement('canvas');
  cv.width=Math.max(1,Math.round(img.width*k));cv.height=Math.max(1,Math.round(img.height*k));cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);URL.revokeObjectURL(u);
  const d=cv.toDataURL('image/png');if(!okLogo(d))return toast('الصورة كبيرة');S.cfg.logo=d;await setMeta('cfg',S.cfg);toast('تم رفع الشعار');render()};
 img.onerror=()=>{URL.revokeObjectURL(u);toast('ملف صورة غير صالح')};img.src=u}

async function act(a,v,el){
 const needLic=()=>{if(!licOK()){toast('التنشيط مطلوب');S.tab='sell';render();return true}return false};
 switch(a){
 case 'lang':case 'setlang':LANG=a==='lang'?(LANG==='ar'?'en':'ar'):v;try{localStorage.setItem('lang',LANG)}catch(e){}render();break;
 case 'copyiid':try{await navigator.clipboard.writeText(S.iid);toast('تم النسخ')}catch(e){$('#iid_show').select();toast('انسخ الرمز يدوياً')}break;
 case 'activate':{
  const k=($('#lic_key').value||'').trim();if(!k)return toast('الصق المفتاح');
  const r=await verifyKey(k);if(!r.ok)return toast(r.msg);
  await setMeta('lic',k);S.lic=await licState();toast('تم التنشيط ✓');render();break}
 case 'savesetup':{
  const store=$('#s_store').value.trim(),vat=$('#s_vat').value.trim();
  if(!store)return toast('اكتب اسم المنشأة');
  if(!/^3\d{13}3$/.test(vat)&&!askOk('الرقم الضريبي عادة 15 رقماً يبدأ وينتهي بـ 3. هل تريد المتابعة؟'))return;
  S.cfg={...DEF,store,vat,phone:$('#s_phone').value,addr:$('#s_addr').value,rate:num($('#s_rate').value),incl:$('#s_incl').value==='1'};
  await setPin(S.cfg,$('#s_pin').value);
  await setMeta('cfg',S.cfg);S.locked=false;render();break}
 case 'unlock':{
  const p=$('#pin').value,c=S.cfg;let ok=false;
  if(c.pinh)ok=(await sha(c.salt+':'+p))===c.pinh;
  else if(c.pin){ok=p===c.pin;if(ok){await setPin(c,p);await setMeta('cfg',c)}}
  if(ok){S.locked=false;render()}else{toast('رقم سري خاطئ');$('#pin').value=''}break}
 case 'tab':S.tab=v;S.cartOpen=false;render();break;
 case 'fuelsel':case 'add':{if(needLic())return;const p=S.products.find(x=>x.id===v);if(p)openPad(p);break}
 case 'editline':{const l=S.cart[num(v)];if(!l)return;openPad(S.products.find(x=>x.id===l.id)||{id:l.id,name:l.name,price:l.price,fuel:true},num(v));break}
 case 'kmode':{const K=S.K;const c=kCalc();K.mode=v;K.val=c&&(v==='amt'?(c.amt?String(c.amt):''):(c.ltr?String(c.ltr):''));padModal();break}
 case 'kq':S.K.val=String(num(v));kRefresh();break;
 case 'key':{const K=S.K;let s=K.val;
  if(v==='⌫')s=s.slice(0,-1);
  else if(v==='.'){if(!s.includes('.'))s=(s||'0')+'.'}
  else{const dec=K.mode==='amt'?2:3;const [,d]=s.split('.');if(d!==undefined&&d.length>=dec)return;if(s==='0')s='';s+=v;if(s.length>9)return}
  K.val=s;kRefresh();break}
 case 'kpump':S.K.pump=S.K.pump==v?'':v;padModal();break;
 case 'kadd':kAdd(v==='1');break;
 case 'custom':{if(needLic())return;const n=askText('الوصف','مبلغ حر');if(!n)return;const p=Number(askText('المبلغ'));if(!(p>0))return;S.cart.push({id:uid(),name:n.slice(0,80),price:p,qty:1});render();break}
 case 'inc':S.cart[v].qty=r3(S.cart[v].qty+1);render();break;
 case 'dec':S.cart[v].qty=r3(S.cart[v].qty-1);if(S.cart[v].qty<=0)S.cart.splice(v,1);render();break;
 case 'rm':S.cart.splice(v,1);if(!S.cart.length)S.cartOpen=false;render();break;
 case 'opencart':S.cartOpen=true;render();break;
 case 'closecart':S.cartOpen=false;render();break;
 case 'pay':S.pay=v;render();break;
 case 'clearcart':S.cart=[];S.disc=0;S.cust='';S.cartOpen=false;render();break;
 case 'shtype':S.shType=v;render();break;
 case 'openshift':{
  if(needLic())return;
  const n=($('#sh_name').value||'').trim();if(!n)return toast('اكتب اسم الكاشير');
  try{localStorage.setItem('lastCashier',n)}catch(e){}
  const s={id:uid(),name:S.shType||S.cfg.shiftNames[0],cashier:n.slice(0,60),open:new Date().toISOString(),openCash:num($('#sh_cash').value)};
  await put('shifts',s);S.shifts.unshift(s);S.shEmp=null;S.shCash=undefined;render();break}
 case 'closeshift':{
  const sh=curShift(),m=shiftStats(sh),cnt=$('#sh_count').value;if(cnt==='')return toast('أدخل النقد الفعلي');
  sh.close=new Date().toISOString();sh.counted=num(cnt);sh.expected=m.expected;sh.diff=r2(sh.counted-m.expected);sh.cashSales=m.cash;sh.cardSales=m.card;sh.transferSales=m.transfer;
  await put('shifts',sh);S.shType=null;S.shEmp=null;S.shCash=undefined;render();showShift(sh,true);break}
 case 'showshift':{const sh=S.shifts.find(s=>s.id===v);if(sh)showShift(sh);break}
 case 'checkout':{
  S.lic=await licState();if(needLic())return;
  const sh=curShift();if(!sh||!S.cart.length)return;
  const c=calc(S.cart,S.disc,S.cfg);
  const no=(await getMeta('no')||0)+1;
  const now=new Date();
  const inv={id:uid(),no,ts:now.toISOString(),date:dstr(now),shift:sh.id,shiftName:sh.name||'',cashier:sh.cashier,items:S.cart.map(i=>({name:i.name,price:i.price,qty:i.qty,amt:i.amt,fuel:!!i.fuel,pump:i.pump||''})),...c,rate:S.cfg.rate,pay:S.pay,cust:S.cust.trim().slice(0,80)};
  inv.qr=zatcaB64(S.cfg.store,S.cfg.vat,inv.ts.replace(/\.\d+Z$/,'Z'),f2(c.total).replace(/,/g,''),f2(c.vat).replace(/,/g,''));
  await put('invoices',inv);await setMeta('no',no);S.invoices.unshift(inv);
  S.cart=[];S.disc=0;S.cust='';S.cartOpen=false;render();showInvoice(inv,true);if(S.cfg.autop!==false)setTimeout(()=>{if($('#rcpt'))printNow()},700);break}
 case 'showinv':{const i=S.invoices.find(i=>i.id===v);if(i)showInvoice(i);break}
 case 'closem':closeModal();S.K=null;break;
 case 'print':printNow();break;
 case 'share':{
  const inv=S.invoices.find(i=>i.id===v);const cv=$('#qrc');
  const blob=await new Promise(r=>cv.toBlob(r));
  const txt=`${S.cfg.store}\n#${inv.no} - ${tstr(inv.ts)}\nTotal: ${f2(inv.total)} (VAT ${f2(inv.vat)})`;
  const file=new File([blob],'qr-'+inv.no+'.png',{type:'image/png'});
  if(navigator.share){try{await navigator.share(navigator.canShare&&navigator.canShare({files:[file]})?{text:txt,files:[file]}:{text:txt})}catch(_){}}
  else{await navigator.clipboard?.writeText(txt);toast('نُسخ نص الفاتورة')}break}
 case 'void':{
  const inv=S.invoices.find(i=>i.id===v);const why=askText('سبب الإلغاء؟');if(!why)return;
  inv.void=true;inv.voidWhy=why.slice(0,200);inv.voidTs=new Date().toISOString();await put('invoices',inv);closeModal();render();toast('أُلغيت الفاتورة '+inv.no);break}
 case 'editprod':{
  const p=v?S.products.find(x=>x.id===v):{id:'',name:'',price:'',code:'',fuel:false};if(!p)return;
  const fu=v?isFuel(p):false;const auto=!v;
  modal(`<h3>${v?'تعديل صنف':'صنف جديد'}</h3><label>الاسم</label><input id="p_name" value="${esc(p.name)}">
  <label>النوع</label><div class="seg"><button class="${fu?'on':''}" data-a="ptype" data-v="1">وقود (يُباع باللتر)</button><button class="${fu?'':'on'}" data-a="ptype" data-v="0">منتج / خدمة</button></div><input type="hidden" id="p_fuel" value="${auto?'a':fu?1:0}"><div class="mut" style="font-size:12px;margin-top:4px">${auto?'يُحدَّد النوع تلقائياً من الاسم (بنزين/ديزل = وقود) ما لم تختره بنفسك.':''}</div>
  <label id="p_pl">${fu?'سعر اللتر':'السعر'}</label><input id="p_price" type="number" inputmode="decimal" value="${esc(p.price)}">
  <label>الباركود (اختياري)</label><input id="p_code" value="${esc(p.code||'')}">
  <p class="row"><button class="btn sp" data-a="saveprod" data-v="${esc(p.id)}">حفظ</button>${v?`<button class="btn red" data-a="delprod" data-v="${esc(p.id)}">حذف</button>`:''}<button class="btn sec" data-a="closem">إلغاء</button></p>`);break}
 case 'ptype':{$('#p_fuel').value=v;document.querySelectorAll('#modal .seg button').forEach(b=>b.classList.toggle('on',b.dataset.v===v));$('#p_pl').textContent=tr(v==='1'?'سعر اللتر':'السعر');break}
 case 'saveprod':{
  const name=$('#p_name').value.trim(),price=Number($('#p_price').value);if(!name||!(price>=0)||$('#p_price').value==='')return toast('أكمل الاسم والسعر');
  const sel=$('#p_fuel').value,guess=FUEL_RE.test(name),fuel=sel==='a'?guess:sel==='1';
  const p={id:v||uid(),name:name.slice(0,80),price,code:$('#p_code').value.trim().slice(0,40),fuel};if(fuel!==guess)p.fm=true;
  await put('products',p);const i=S.products.findIndex(x=>x.id===p.id);i>=0?S.products[i]=p:S.products.push(p);
  S.products.sort((a,b)=>(isFuel(b)-isFuel(a))||a.name.localeCompare(b.name,'ar'));closeModal();render();break}
 case 'delprod':if(askOk('حذف الصنف؟ (الفواتير السابقة لا تتأثر)')){await del('products',v);S.products=S.products.filter(x=>x.id!==v);closeModal();render()}break;
 case 'logopick':$('#logo_f').click();break;
 case 'logodel':S.cfg.logo='';await setMeta('cfg',S.cfg);render();break;
 case 'addemp':{const n=($('#emp_new').value||'').trim().slice(0,60);if(!n)return;if(!S.cfg.employees.includes(n))S.cfg.employees.push(n);await setMeta('cfg',S.cfg);render();break}
 case 'delemp':S.cfg.employees.splice(num(v),1);await setMeta('cfg',S.cfg);render();break;
 case 'saveshifts':{const n=$('#c_shn').value.split(/[,،\n]/).map(x=>x.trim().slice(0,30)).filter(Boolean).slice(0,6);if(!n.length)return toast('اكتب اسم وردية واحدة على الأقل');S.cfg.shiftNames=n;S.shType=null;await setMeta('cfg',S.cfg);toast('تم الحفظ');render();break}
 case 'savecfg':{
  const c={...S.cfg,store:$('#c_store').value.trim(),vat:$('#c_vat').value.trim(),phone:$('#c_phone').value,addr:$('#c_addr').value,rate:num($('#c_rate').value),incl:$('#c_incl').value==='1',paper:$('#c_paper').value==='58'?'58':'80',autop:$('#c_autop').value!=='0',pm:$('#c_pm').value==='rawbt'?'rawbt':'sys',footer:$('#c_footer').value};
  if(!c.store)return toast('الاسم مطلوب');
  const np=$('#c_pin').value,rm=$('#c_nopin')&&$('#c_nopin').checked;
  if(rm)await setPin(c,'');else if(np)await setPin(c,np);
  S.cfg=c;await setMeta('cfg',c);toast('تم الحفظ');render();break}
 case 'backup':{
  const data={app:'cashier',ver:3,at:new Date().toISOString(),cfg:{...S.cfg,pin:'',pinh:'',salt:''},no:await getMeta('no'),products:S.products,invoices:S.invoices,shifts:S.shifts};
  dl('cashier-backup-'+dstr(new Date())+'.json',JSON.stringify(data),'application/json');await setMeta('lastBackup',Date.now());break}
 case 'restorebtn':$('#rf_file').click();break;
 case 'exportcsv':{
  const r=repRange();const cell=c=>{c=String(c??'');if(/^[=+\-@\t\r]/.test(c))c="'"+c;return '"'+c.replace(/"/g,'""')+'"'};
  const rows=[['No','Date','Cashier','Customer','Payment','Subtotal','VAT','Total']];
  r.inv.slice().reverse().forEach(i=>rows.push([i.no,tstr(i.ts),i.cashier,i.cust,i.pay,i.sub,i.vat,i.total]));
  dl('invoices-'+r.f+'_'+r.t+'.csv','﻿'+rows.map(x=>x.map(cell).join(',')).join('\r\n'),'text/csv');break}
 }}
function dl(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}

/* ---------- تنظيف بيانات الاستعادة ---------- */
const sid=s=>String(s??'').replace(/[^\w-]/g,'').slice(0,40);
const sstr=(s,n=120)=>String(s??'').slice(0,n);
function cleanProduct(p){const price=Number(p.price);if(!p||!p.name||!(price>=0))return null;const o={id:sid(p.id)||uid(),name:sstr(p.name,80),price,code:sstr(p.code,40)};if(p.fuel!==undefined)o.fuel=!!p.fuel;if(p.fm)o.fm=true;return o}
function cleanInvoice(i){
 if(!i||!Array.isArray(i.items)||!Number.isFinite(Number(i.no))||isNaN(Date.parse(i.ts)))return null;
 const o={id:sid(i.id)||uid(),no:Number(i.no),ts:new Date(i.ts).toISOString(),date:sstr(i.date,10).replace(/[^\d-]/g,''),shift:sid(i.shift),shiftName:sstr(i.shiftName,40),cashier:sstr(i.cashier,60),
  items:i.items.slice(0,300).map(x=>({name:sstr(x.name,80),price:num(x.price),qty:num(x.qty),amt:x.amt==null?undefined:num(x.amt),fuel:!!x.fuel,pump:sstr(x.pump,4)})),
  gross:num(i.gross),disc:num(i.disc),sub:num(i.sub),vat:num(i.vat),total:num(i.total),rate:num(i.rate),pay:['cash','card','transfer'].includes(i.pay)?i.pay:'cash',cust:sstr(i.cust,80),qr:String(i.qr||'').replace(/[^A-Za-z0-9+/=]/g,'').slice(0,600)};
 if(i.void){o.void=true;o.voidWhy=sstr(i.voidWhy,200);o.voidTs=sstr(i.voidTs,40)}
 if(!o.date)o.date=dstr(o.ts);return o}
function cleanShift(s){
 if(!s||isNaN(Date.parse(s.open)))return null;
 const o={id:sid(s.id)||uid(),name:sstr(s.name,40),cashier:sstr(s.cashier,60),open:new Date(s.open).toISOString(),openCash:num(s.openCash)};
 if(s.close&&!isNaN(Date.parse(s.close))){o.close=new Date(s.close).toISOString();['counted','expected','diff','cashSales','cardSales','transferSales'].forEach(k=>o[k]=num(s[k]))}
 return o}
async function restore(f){
 if(!f)return;
 try{
  if(f.size>60e6)throw new Error('الملف كبير');
  const d=JSON.parse(await f.text());if(!d||d.app!=='cashier')throw new Error('ملف غير صالح');
  if(!askOk('ستُستبدل جميع البيانات الحالية بالنسخة. متابعة؟'))return;
  const P=(d.products||[]).map(cleanProduct).filter(Boolean),I=(d.invoices||[]).map(cleanInvoice).filter(Boolean),H=(d.shifts||[]).map(cleanShift).filter(Boolean);
  const old=S.cfg||{},nc={...DEF,...(d.cfg||{})};
  const cfg={...DEF,store:sstr(nc.store,80),vat:sstr(nc.vat,15).replace(/\D/g,''),rate:num(nc.rate),incl:!!nc.incl,phone:sstr(nc.phone,30),addr:sstr(nc.addr,120),footer:sstr(nc.footer,120),paper:nc.paper==='58'?'58':'80',autop:nc.autop!==false,pm:nc.pm==='rawbt'?'rawbt':'sys',
   employees:(Array.isArray(nc.employees)?nc.employees:[]).map(x=>sstr(x,60)).filter(Boolean).slice(0,40),shiftNames:(Array.isArray(nc.shiftNames)?nc.shiftNames:DEF.shiftNames).map(x=>sstr(x,30)).filter(Boolean).slice(0,6),
   logo:okLogo(nc.logo)?nc.logo:'',pin:'',pinh:old.pinh||'',salt:old.salt||''};
  if(!cfg.shiftNames.length)cfg.shiftNames=DEF.shiftNames;
  for(const s of['products','invoices','shifts'])await clear(s);
  for(const p of P)await put('products',p);for(const p of I)await put('invoices',p);for(const p of H)await put('shifts',p);
  await setMeta('cfg',cfg);await setMeta('no',Math.max(num(d.no),...I.map(x=>x.no),0));await load();toast('تمت الاستعادة');render()
 }catch(e){toast('فشلت الاستعادة: '+e.message)}}
async function importCSV(f){
 if(!f)return;const t=(await f.text()).replace(/^﻿/,'');let n=0;
 for(const line of t.split(/\r?\n/)){const c=line.split(/[,;\t]/).map(x=>x.replace(/^"|"$/g,'').trim());const price=Number(c[1]);
  if(!c[0]||!(price>=0)||c[1]==='')continue;const p={id:uid(),name:c[0].slice(0,80),price,code:(c[2]||'').slice(0,40)};if(c[3]!==undefined&&c[3]!=='')p.fuel=/^(1|نعم|وقود|yes|true)$/i.test(c[3]);await put('products',p);n++}
 await load();toast(tr('تم استيراد')+' '+n);render()}

/* ---------- English dictionary ---------- */
Object.assign(EN,{
'(اختياري)':'(optional)','+ صنف':'+ Item','+ مبلغ حر':'+ Custom amount','58 مم':'58 mm','80 مم':'80 mm',
'آخر الورديات المغلقة':'Recent closed shifts','أدخل الرقم السري':'Enter PIN','أدخل الكمية':'Enter quantity','أدخل المبلغ أو الكمية':'Enter amount or liters','أدخل النقد الفعلي':'Enter counted cash',
'أسماء الورديات (مفصولة بفاصلة)':'Shift names (comma separated)','أضف أنواع الوقود والمنتجات من تبويب «الأصناف».':'Add fuel types and products from the Items tab.','لا توجد أصناف بعد.':'No items yet.',
'أكمل الاسم والسعر':'Enter name and price','أُغلقت الوردية ✓':'Shift closed ✓','أُلغيت الفاتورة':'Invoice voided','إجمالي المبيعات':'Total sales','إزالة':'Remove','إزالة الرقم السري':'Remove PIN',
'إصدار الفاتورة':'Issue invoice','إضافة':'Add','إضافة ودفع':'Add & pay','إعداد الكاشير لأول مرة':'First-time cashier setup','إغلاق':'Close','إغلاق الوردية وطباعة التقرير':'Close shift & print report','إفراغ':'Clear','إلغاء':'Cancel','إلى':'To',
'استعادة':'Restore','استيراد أصناف من ملف CSV':'Import items from CSV','اسم العميل (اختياري)':'Customer name (optional)','اسم الكاشير':'Cashier name','اسم المنشأة (كما في السجل التجاري)':'Business name (as in commercial register)','اسم الموظف':'Employee name',
'اضغط على وردية لعرض تقريرها وطباعته.':'Tap a shift to view and print its report.','افتح وردية لتبدأ البيع.':'Open a shift to start selling.','اكتب اسم الكاشير':'Enter the cashier name','اكتب اسم المنشأة':'Enter the business name','اكتب اسم وردية واحدة على الأقل':'Enter at least one shift name',
'الأسعار المدخلة':'Entered prices','الأصناف':'Items','الأعمدة بالترتيب: الاسم, السعر, الباركود, وقود (اكتب 1 للوقود)':'Columns in order: name, price, barcode, fuel (1 for fuel)','الإجمالي':'Total','الإجمالي قبل الخصم':'Total before discount','الإعدادات':'Settings',
'الاسم':'Name','الاسم مطلوب':'Name is required','الباركود (اختياري)':'Barcode (optional)','البيانات محفوظة على هذا الجهاز فقط. احتفظ بنسخة بشكل دوري، خاصة قبل مسح بيانات المتصفح أو تغيير الجهاز. مسح البيانات يغيّر رمز الجهاز ويستلزم مفتاح تنشيط جديداً.':'Data is stored on this device only. Keep a regular backup, especially before clearing browser data or changing device. Clearing data changes the install ID and requires a new activation key.',
'البيع':'Sell','التاريخ':'Date','الترخيص':'License','التقارير':'Reports','التنشيط مطلوب':'Activation required','الخصم':'Discount','الدفع':'Payment','الرقم السري':'PIN','الرقم السري (اختياري)':'PIN (optional)','الرقم السري (مفعّل — اتركه فارغاً للإبقاء عليه)':'PIN (enabled — leave empty to keep it)',
'الرقم الضريبي':'VAT number','الرقم الضريبي (15 رقماً)':'VAT number (15 digits)','الرقم الضريبي عادة 15 رقماً يبدأ وينتهي بـ 3. هل تريد المتابعة؟':'A VAT number is normally 15 digits starting and ending with 3. Continue?','السعر':'Price','السلة فارغة':'Cart is empty',
'الصق المفتاح':'Paste the key','الصق المفتاح هنا':'Paste the key here','الصنف':'Item','الصورة كبيرة':'Image too large','الضريبة':'VAT','العربية':'العربية','العنوان':'Address','العنوان (اختياري)':'Address (optional)','الفاتورة':'Invoice','الفرق':'Difference','الفواتير':'Invoices','القيمة':'Value',
'القيمة من إغلاق الوردية السابقة.':'Value from the previous shift closing.','الكاشير':'Cashier','الكل':'All','الكمية':'Quantity','اللغة / Language':'Language','المبلغ':'Amount','المتصفح لا يدعم التحقق':'Browser does not support verification','المجموع':'Total','الملف كبير':'File too large',
'المنتجات والخدمات':'Products & services','الموظفون (الكاشير)':'Employees (cashiers)','النسخ الاحتياطي':'Backup','النقد الفعلي بالصندوق':'Counted cash in drawer','النقد المتوقع بالصندوق':'Expected cash in drawer','النقد في الصندوق عند البدء':'Opening cash in drawer','النوع':'Type',
'الهاتف':'Phone','الهاتف (اختياري)':'Phone (optional)','الورديات والموظفون':'Shifts & employees','الوردية':'Shift','الوردية الحالية':'Current shift','الوصف':'Description','الوقود':'Fuel',
'انتهت الفترة التجريبية. أرسل رمز الجهاز إلى المطوّر للحصول على مفتاح التنشيط.':'The trial has ended. Send the install ID to the developer to get an activation key.',
'انتهت صلاحية الاشتراك. أرسل رمز الجهاز للحصول على مفتاح التجديد.':'The subscription has expired. Send the install ID to get a renewal key.',
'انسخ الرمز يدوياً':'Copy the ID manually','بالكمية (لتر)':'By quantity (liters)','بالمبلغ (ريال)':'By amount (SAR)','بحث برقم الفاتورة أو العميل أو التاريخ…':'Search by invoice no., customer or date…','بحث عن صنف أو باركود…':'Search item or barcode…',
'بدون إنترنت':'Offline','بيانات المنشأة':'Business details','تجريبي':'Trial','تحويل':'Transfer','تصدير فواتير الفترة CSV':'Export period invoices CSV','تظهر هذه البيانات على الفاتورة وفي رمز QR.':'This data appears on the invoice and in the QR code.','تعديل صنف':'Edit item','تقرير الوردية':'Shift report',
'تم إصدار الفاتورة ✓':'Invoice issued ✓','تم اكتشاف تغيير في وقت الجهاز. أعد الوقت الصحيح أو فعّل البرنامج.':'A device clock change was detected. Restore the correct time or activate the app.','تم التنشيط ✓':'Activated ✓','تم الحفظ':'Saved','تم النسخ':'Copied','تم رفع الشعار':'Logo uploaded','تمت الاستعادة':'Restored','تنبيه':'Notice',
'تنزيل نسخة احتياطية':'Download backup','تنشيط':'Activate','حذف':'Delete','حذف الصنف؟ (الفواتير السابقة لا تتأثر)':'Delete this item? (Past invoices are not affected)','حسب الصنف':'By item','حسب طريقة الدفع':'By payment method','حفظ':'Save','حفظ أسماء الورديات':'Save shift names','حفظ وبدء العمل':'Save & start',
'خصم (مبلغ)':'Discount (amount)','دخول':'Enter','ر.س':'SAR','ر.س / لتر':'SAR / L','رفع شعار':'Upload logo','رقم':'No.','رقم المضخة (اختياري)':'Pump no. (optional)','رقم سري خاطئ':'Wrong PIN','رقم سري للدخول (اختياري، 4 أرقام أو أكثر)':'Login PIN (optional, 4+ digits)',
'رمز QR في الفاتورة بصيغة المرحلة الأولى (الإصدار) لهيئة الزكاة، وهو غير مربوط بنظام فاتورة (المرحلة الثانية) ولا يغني عن الاعتماد الرسمي إن كانت منشأتك ضمن موجات الربط.':'The invoice QR code follows ZATCA phase 1 (generation). It is not connected to the Fatoora system (phase 2) and does not replace official integration if your business falls within an integration wave.',
'رمز الجهاز (أرسله للمطوّر)':'Install ID (send it to the developer)','سبب الإلغاء؟':'Reason for voiding?','ستُستبدل جميع البيانات الحالية بالنسخة. متابعة؟':'All current data will be replaced by the backup. Continue?','سعر اللتر':'Price per liter','سعر الوحدة':'Unit price','شاملة الضريبة':'VAT inclusive',
'شبكة':'Card','شعار المنشأة (يظهر في الشاشة والفاتورة)':'Business logo (shown on screen and invoice)','صباحية':'Morning','صنف جديد':'New item','طباعة':'Print','طلب المفتاح عبر واتساب':'Request key via WhatsApp','عدد الفواتير':'Invoices','عربي':'عربي','عرض الفاتورة':'View invoice','عرض الورق':'Paper width',
'غير شاملة':'VAT exclusive','غير شاملة الضريبة':'VAT exclusive','فاتورة':'Invoice','فتح الوردية':'Open shift','فشلت الاستعادة:':'Restore failed:','قبل الضريبة':'Before VAT','قيمة طويلة':'Value too long','لا توجد أصناف':'No items','لا توجد فواتير':'No invoices','لا توجد مبيعات':'No sales',
'لا توجد وردية مفتوحة':'No open shift','لتر':'L','لترات الوقود':'Fuel liters','لم يُضف موظفون بعد.':'No employees added yet.','مبلغ حر':'Custom amount','مبيعات نقدية':'Cash sales','متصل':'Online','مسائية':'Evening','مشاركة':'Share','مضخة':'Pump','مفتاح التنشيط':'Activation key','مفتاح غير صالح':'Invalid key','مفعّل':'Active',
'ملغاة':'Void','ملف صورة غير صالح':'Invalid image file','ملف غير صالح':'Invalid file','من':'From','منتج / خدمة':'Product / service','منتهي':'Expired','منذ':'Since','نسبة الضريبة %':'VAT rate %','نسخ':'Copy','نص أسفل الفاتورة':'Invoice footer text','نقد البداية':'Opening cash','نقداً':'Cash','نُسخ نص الفاتورة':'Invoice text copied',
'هذا المفتاح لجهاز آخر':'This key is for another device','وردية':'Shift','وقود':'Fuel','وقود (يُباع باللتر)':'Fuel (sold by liter)','يمكنك إضافة الموظفين من الإعدادات.':'You can add employees in Settings.',
'التنشيط مطلوب ':'Activation required','إغلاق الوردية':'Close shift'
});
EXP.push(
 [/^خطأ:\s*(.*)$/,'Error: $1'],[/^أُلغيت الفاتورة\s*(\d+)$/,'Invoice $1 voided'],[/^تم استيراد\s*(\d+)$/,'Imported $1 items'],
 [/^بقي\s*(\d+)\s*يوماً$/,'$1 days left'],[/^تجريبي\s*(\d+)$/,'Trial $1'],[/^·\s*ينتهي\s*(.*)$/,'· expires $1'],[/^·\s*دائم$/,'· lifetime'],
 [/^بقي$/,'Left'],[/^يوماً$/,'days'],[/^فشلت الاستعادة:\s*(.*)$/,'Restore failed: $1'],[/^الرقم السري \((.*)\)$/,'PIN ($1)']
);

/* ---------- التشغيل ---------- */
window.addEventListener('online',render);window.addEventListener('offline',render);
(async()=>{
 await openDB();await load();
 S.iid=await getMeta('iid');if(!S.iid){S.iid=newIid();await setMeta('iid',S.iid)}
 S.lic=await licState();
 S.locked=hasPin();render();
 if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();
 if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
})();

function rawbtCss(){let o='';const add=(r,pr)=>{try{if(r.type===4){const m=(r.media&&r.media.mediaText||'');if(/print/.test(m))for(const x of r.cssRules)add(x,true);else if(!m||/^(all|screen)$/.test(m))for(const x of r.cssRules)add(x,false)}else if(r.type===1||r.type===5)o+=r.cssText+'\n'}catch(_){}};for(const sh of document.styleSheets){try{for(const r of sh.cssRules)add(r,false)}catch(_){}}return o}
async function rawbtBytes(){
 const el=$('#rcpt');if(!el)throw new Error('no receipt');
 const dots=S.cfg.paper==='58'?384:576,cssW=Math.round(dots*96/203);
 const clone=el.cloneNode(true);clone.removeAttribute('id');
 const a=el.querySelectorAll('canvas'),b=clone.querySelectorAll('canvas');
 a.forEach((c,i)=>{const im=document.createElement('img');im.src=c.toDataURL();im.setAttribute('style','display:block;margin:6px auto;width:120px;height:120px;image-rendering:pixelated');b[i].replaceWith(im)});
 clone.setAttribute('style','width:'+cssW+'px;max-width:none;margin:0;padding:0 5px;border:0;border-radius:0;box-sizing:border-box;background:#fff;color:#000');
 const css=rawbtCss().replace(/&/g,'&amp;').replace(/</g,'&lt;');
 const sty=document.createElement('style');sty.textContent=rawbtCss();const wrap=document.createElement('div');wrap.setAttribute('style','position:fixed;left:-9999px;top:0;width:'+cssW+'px');wrap.appendChild(clone.cloneNode(true));
 document.head.appendChild(sty);document.body.appendChild(wrap);const imgs=[...wrap.querySelectorAll('img')];await Promise.all(imgs.map(i=>i.complete?0:new Promise(r=>{i.onload=i.onerror=r})));const h=Math.ceil(wrap.getBoundingClientRect().height)+6;wrap.remove();sty.remove();
 const xml=new XMLSerializer().serializeToString(clone);
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+cssW+'" height="'+h+'"><foreignObject width="100%" height="100%"><div xmlns="http://www.w3.org/1999/xhtml" style="background:#fff"><style>'+css+'</style>'+xml+'</div></foreignObject></svg>';
 const img=new Image();await new Promise((res,rej)=>{img.onload=res;img.onerror=()=>rej(new Error('svg'));img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)});
 const H=Math.ceil(h*dots/cssW),cv=document.createElement('canvas');cv.width=dots;cv.height=H;const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,dots,H);x.drawImage(img,0,0,dots,H);
 const px=x.getImageData(0,0,dots,H).data,bpr=dots/8,out=[0x1B,0x40];
 for(let y0=0;y0<H;y0+=240){const rows=Math.min(240,H-y0);out.push(0x1D,0x76,0x30,0x00,bpr&255,bpr>>8,rows&255,rows>>8);
  for(let y=y0;y<y0+rows;y++)for(let bx=0;bx<bpr;bx++){let v=0;for(let k=0;k<8;k++){const i=((y*dots)+bx*8+k)*4;const l=.3*px[i]+.59*px[i+1]+.11*px[i+2];if(px[i+3]>0&&l<170)v|=0x80>>k}out.push(v)}}
 out.push(0x1B,0x64,0x04,0x1D,0x56,0x42,0x00);
 return new Uint8Array(out)}
async function rawbtPrint(){
 const by=await rawbtBytes();let s='';for(let i=0;i<by.length;i+=8192)s+=String.fromCharCode.apply(null,by.subarray(i,i+8192));
 const a=document.createElement('a');a.href='intent:base64,'+btoa(s)+'#Intent;scheme=rawbt;package=ru.a402d.rawbtprinter;end;';document.body.appendChild(a);a.click();a.remove()}
function printNow(){if(S.cfg.pm==='rawbt'){rawbtPrint().catch(()=>{toast('تعذّرت الطباعة المباشرة، تُستخدم نافذة النظام');sysPrint()});return}sysPrint()}
function sysPrint(){const st=document.createElement('style');st.id='pgs';st.textContent='@page{size:'+(S.cfg.paper==='58'?'58mm':'80mm')+' auto;margin:2mm}';document.head.appendChild(st);window.addEventListener('afterprint',()=>st.remove(),{once:true});window.print()}

/* زر الرجوع في أندرويد: يغلق النافذة ثم يعود للشاشة الرئيسية (الوقود)، ولا يخرج إلا بضغطتين متتاليتين من الشاشة الرئيسية */
(()=>{let armed=false,t=0;
 try{history.replaceState({g:0},'');history.pushState({g:1},'')}catch(_){return}
 addEventListener('popstate',()=>{
  const guard=()=>{try{history.pushState({g:1},'')}catch(_){}};
  if($('#modal')){closeModal();S.K=null;guard();return}
  if(S.cartOpen){S.cartOpen=false;render();guard();return}
  if(S.tab!=='sell'){S.tab='sell';render();guard();return}
  if(!armed){armed=true;toast('اضغط رجوع مرة أخرى للخروج');guard();clearTimeout(t);t=setTimeout(()=>{armed=false},2000);return}
  history.back()})})();
