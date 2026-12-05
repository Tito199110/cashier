'use strict';
/* كاشير المحطة - تطبيق ويب يعمل بدون إنترنت. البيانات محفوظة على الجهاز (IndexedDB). */
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const r2=n=>Math.round((n+Number.EPSILON)*100)/100;
const f2=n=>(Number(n)||0).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const pad=n=>String(n).padStart(2,'0');
const dstr=d=>{d=new Date(d);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const tstr=d=>{d=new Date(d);return dstr(d)+' '+pad(d.getHours())+':'+pad(d.getMinutes())};
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on'),2200)}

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
let S={cfg:null,products:[],invoices:[],shifts:[],tab:'sell',cart:[],cat:'الكل',q:'',locked:true,pay:'cash',disc:0,cust:'',custVat:''};
const DEF={store:'',vat:'',rate:15,incl:true,pin:'',phone:'',addr:'',footer:'شكراً لزيارتكم',paper:'80'};
const PAYS={cash:'نقداً',card:'شبكة',transfer:'تحويل'};
async function load(){
 S.cfg=await getMeta('cfg')||null;
 S.products=(await all('products')).sort((a,b)=>a.name.localeCompare(b.name,'ar'));
 S.invoices=(await all('invoices')).sort((a,b)=>b.no-a.no);
 S.shifts=(await all('shifts')).sort((a,b)=>b.open.localeCompare(a.open));
}
const curShift=()=>S.shifts.find(s=>!s.close);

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
 let gross=items.reduce((a,i)=>a+i.price*i.qty,0);
 disc=Math.min(Math.max(Number(disc)||0,0),gross);
 let net=gross-disc,sub,vat,total;
 if(cfg.incl){total=r2(net);sub=r2(total/(1+rate));vat=r2(total-sub)}
 else{sub=r2(net);vat=r2(sub*rate);total=r2(sub+vat)}
 return{gross:r2(gross),disc:r2(disc),sub,vat,total}}

/* ---------- العرض ---------- */
function render(){
 const app=$('#app');
 if(!S.cfg||!S.cfg.store){app.innerHTML=setupHTML();return}
 if(S.locked&&S.cfg.pin){app.innerHTML=`<div class="lock"><h2>${esc(S.cfg.store)}</h2><div class="mut">أدخل الرقم السري</div><input id="pin" type="password" inputmode="numeric" autocomplete="off" autofocus><button class="btn" data-a="unlock">دخول</button></div>`;return}
 const sh=curShift();
 const tabs=[['sell','🛒','البيع'],['inv','🧾','الفواتير'],['prod','📦','الأصناف'],['rep','📊','التقارير'],['set','⚙️','الإعدادات']];
 app.innerHTML=`<header><h1>${esc(S.cfg.store)}</h1><span class="tag ${navigator.onLine?'':'off'}">${navigator.onLine?'متصل':'بدون إنترنت'}</span>${sh?'<span class="tag">وردية مفتوحة</span>':''}</header>
 <main id="main">${view()}</main>
 <nav>${tabs.map(t=>`<button class="${S.tab===t[0]?'on':''}" data-a="tab" data-v="${t[0]}"><b>${t[1]}</b>${t[2]}</button>`).join('')}</nav>`;
 const sb=$('#q');if(sb&&S._focusQ){sb.focus();sb.setSelectionRange(sb.value.length,sb.value.length)}
}
function view(){return({sell:sellV,inv:invV,prod:prodV,rep:repV,set:setV})[S.tab]()}

function setupHTML(){return `<main><div class="card"><h2>إعداد الكاشير لأول مرة</h2>
<div class="mut">تظهر هذه البيانات على الفاتورة وفي رمز QR.</div>
<label>اسم المنشأة (كما في السجل التجاري)</label><input id="s_store">
<label>الرقم الضريبي (15 رقماً)</label><input id="s_vat" inputmode="numeric" maxlength="15">
<label>الهاتف (اختياري)</label><input id="s_phone" inputmode="tel">
<label>العنوان (اختياري)</label><input id="s_addr">
<label>نسبة الضريبة %</label><input id="s_rate" type="number" value="15">
<label>الأسعار المدخلة</label><select id="s_incl"><option value="1">شاملة الضريبة</option><option value="0">غير شاملة الضريبة</option></select>
<label>رقم سري للدخول (اختياري، 4 أرقام أو أكثر)</label><input id="s_pin" type="password" inputmode="numeric">
<p></p><button class="btn block" data-a="savesetup">حفظ وبدء العمل</button></div></main>`}

function sellV(){
 const sh=curShift();
 if(!sh)return `<div class="card"><h2>لا توجد وردية مفتوحة</h2><div class="mut">افتح وردية لتبدأ البيع.</div>
 <label>اسم الكاشير</label><input id="sh_name" value="${esc(localStorage.getItem('lastCashier')||'')}">
 <label>النقد في الصندوق عند البدء</label><input id="sh_cash" type="number" inputmode="decimal" value="0">
 <p></p><button class="btn block" data-a="openshift">فتح الوردية</button></div>`;
 const cats=['الكل',...new Set(S.products.map(p=>p.cat).filter(Boolean))];
 const list=S.products.filter(p=>(S.cat==='الكل'||p.cat===S.cat)&&(!S.q||p.name.includes(S.q)||(p.code||'').includes(S.q)));
 const c=calc(S.cart,S.disc,S.cfg);
 return `<div class="sell"><div>
 <input id="q" placeholder="بحث عن صنف أو باركود…" value="${esc(S.q)}">
 <div class="chips">${cats.map(x=>`<button class="chip ${S.cat===x?'on':''}" data-a="cat" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div>
 ${S.products.length?'':'<div class="card mut">لا توجد أصناف. أضفها من تبويب «الأصناف».</div>'}
 <div class="grid">${list.map(p=>`<button class="prod" data-a="add" data-v="${p.id}"><b>${esc(p.name)}</b><span class="num">${f2(p.price)}</span></button>`).join('')}</div>
 <p><button class="btn sec sm" data-a="custom">+ مبلغ حر</button></p></div>
 <div class="cart card"><h2>الفاتورة</h2>
 ${S.cart.length?S.cart.map((i,k)=>`<div class="line"><div class="nm">${esc(i.name)}<div class="mut num">${f2(i.price)}</div></div>
 <div class="qty"><button data-a="dec" data-v="${k}">−</button><b>${i.qty}</b><button data-a="inc" data-v="${k}">+</button></div>
 <div class="num" style="min-width:64px;text-align:left">${f2(i.price*i.qty)}</div></div>`).join(''):'<div class="mut">السلة فارغة</div>'}
 <div style="margin-top:10px">
 <div class="tot"><span>الإجمالي قبل الخصم</span><span class="num">${f2(c.gross)}</span></div>
 <div class="row"><span class="mut">خصم</span><input id="disc" type="number" inputmode="decimal" value="${S.disc||''}" placeholder="0" style="max-width:110px"></div>
 <div class="tot"><span>قبل الضريبة</span><span class="num">${f2(c.sub)}</span></div>
 <div class="tot"><span>الضريبة ${esc(S.cfg.rate)}%</span><span class="num">${f2(c.vat)}</span></div>
 <div class="tot big"><span>الإجمالي</span><span class="num">${f2(c.total)}</span></div></div>
 <div class="chips">${Object.entries(PAYS).map(([k,v])=>`<button class="chip ${S.pay===k?'on':''}" data-a="pay" data-v="${k}">${v}</button>`).join('')}</div>
 <input id="cust" placeholder="اسم العميل (اختياري)" value="${esc(S.cust)}">
 <p class="row"><button class="btn sec" data-a="clearcart">إفراغ</button><button class="btn sp" data-a="checkout" ${S.cart.length?'':'disabled'}>إصدار الفاتورة</button></p>
 </div></div>`}

function invV(){
 const q=S.iq||'';
 const l=S.invoices.filter(i=>!q||String(i.no).includes(q)||(i.cust||'').includes(q)||i.date.includes(q)).slice(0,200);
 return `<input id="iq" placeholder="بحث برقم الفاتورة أو العميل أو التاريخ…" value="${esc(q)}">
 <div class="card" style="margin-top:10px;padding:6px 10px"><table><tr><th>رقم</th><th>التاريخ</th><th>الدفع</th><th>الإجمالي</th></tr>
 ${l.map(i=>`<tr data-a="showinv" data-v="${i.id}" style="cursor:pointer"><td>${i.no} ${i.void?'<span class="badge v">ملغاة</span>':''}</td><td class="num">${tstr(i.ts).slice(5)}</td><td>${PAYS[i.pay]}</td><td class="num">${f2(i.total)}</td></tr>`).join('')||'<tr><td colspan="4" class="mut">لا توجد فواتير</td></tr>'}</table></div>`}

function prodV(){
 return `<div class="row" style="margin-bottom:10px"><h2 class="sp" style="margin:0">الأصناف (${S.products.length})</h2><button class="btn sm" data-a="editprod" data-v="">+ صنف</button></div>
 <div class="card" style="padding:6px 10px"><table>${S.products.map(p=>`<tr data-a="editprod" data-v="${p.id}" style="cursor:pointer"><td>${esc(p.name)}<div class="mut">${esc(p.cat||'')} ${esc(p.code||'')}</div></td><td class="num">${f2(p.price)}</td></tr>`).join('')||'<tr><td class="mut">لا توجد أصناف</td></tr>'}</table></div>
 <div class="card"><h3>استيراد أصناف من ملف CSV</h3><div class="mut">الأعمدة بالترتيب: الاسم, السعر, التصنيف, الباركود</div><p><input type="file" id="csvf" accept=".csv,text/csv"></p></div>`}

function repRange(){
 const f=S.rf||dstr(new Date()),t=S.rt||f;
 const inv=S.invoices.filter(i=>!i.void&&i.date>=f&&i.date<=t);
 const sum=k=>r2(inv.reduce((a,i)=>a+(i[k]||0),0));
 const by={};inv.forEach(i=>by[i.pay]=r2((by[i.pay]||0)+i.total));
 const items={};inv.forEach(i=>i.items.forEach(x=>{const o=items[x.name]||(items[x.name]={q:0,v:0});o.q+=x.qty;o.v=r2(o.v+x.qty*x.price)}));
 return{f,t,inv,total:sum('total'),vat:sum('vat'),sub:sum('sub'),disc:sum('disc'),by,items}}
function repV(){
 const r=repRange(),sh=curShift();
 let shHTML='';
 if(sh){const m=shiftCalc(sh);shHTML=`<div class="card"><h3>الوردية الحالية (${esc(sh.cashier)}) منذ ${tstr(sh.open).slice(5)}</h3>
 <div class="tot"><span>نقد البداية</span><span class="num">${f2(sh.openCash)}</span></div>
 <div class="tot"><span>مبيعات نقدية</span><span class="num">${f2(m.cash)}</span></div>
 <div class="tot"><span>شبكة</span><span class="num">${f2(m.card)}</span></div>
 <div class="tot"><span>تحويل</span><span class="num">${f2(m.transfer)}</span></div>
 <div class="tot big"><span>النقد المتوقع بالصندوق</span><span class="num">${f2(m.expected)}</span></div>
 <label>النقد الفعلي بالصندوق</label><input id="sh_count" type="number" inputmode="decimal">
 <p><button class="btn red block" data-a="closeshift">إغلاق الوردية</button></p></div>`}
 const old=S.shifts.filter(s=>s.close).slice(0,10);
 return `<div class="row"><div class="sp"><label>من</label><input type="date" id="rf" value="${r.f}"></div><div class="sp"><label>إلى</label><input type="date" id="rt" value="${r.t}"></div></div><p></p>
 <div class="stats"><div class="stat"><small>الإجمالي</small><b class="num">${f2(r.total)}</b></div><div class="stat"><small>عدد الفواتير</small><b>${r.inv.length}</b></div>
 <div class="stat"><small>قبل الضريبة</small><b class="num">${f2(r.sub)}</b></div><div class="stat"><small>الضريبة</small><b class="num">${f2(r.vat)}</b></div></div>
 <div class="card"><h3>حسب طريقة الدفع</h3>${Object.keys(PAYS).map(k=>`<div class="tot"><span>${PAYS[k]}</span><span class="num">${f2(r.by[k]||0)}</span></div>`).join('')}</div>
 <div class="card"><h3>حسب الصنف</h3><table><tr><th>الصنف</th><th>الكمية</th><th>القيمة</th></tr>${Object.entries(r.items).sort((a,b)=>b[1].v-a[1].v).map(([n,o])=>`<tr><td>${esc(n)}</td><td class="num">${o.q}</td><td class="num">${f2(o.v)}</td></tr>`).join('')||'<tr><td colspan=3 class="mut">لا توجد مبيعات</td></tr>'}</table></div>
 ${shHTML}
 ${old.length?`<div class="card"><h3>آخر الورديات المغلقة</h3><table><tr><th>الكاشير</th><th>الإغلاق</th><th>الفرق</th></tr>${old.map(s=>`<tr><td>${esc(s.cashier)}</td><td class="num">${tstr(s.close).slice(5)}</td><td class="num" style="color:${s.diff?'var(--red)':'inherit'}">${f2(s.diff)}</td></tr>`).join('')}</table></div>`:''}
 <p><button class="btn sec" data-a="exportcsv">تصدير فواتير الفترة CSV</button></p>`}
function shiftCalc(sh){
 const inv=S.invoices.filter(i=>i.shift===sh.id&&!i.void);const g=k=>r2(inv.filter(i=>i.pay===k).reduce((a,i)=>a+i.total,0));
 const cash=g('cash');return{cash,card:g('card'),transfer:g('transfer'),expected:r2(sh.openCash+cash)}}

function setV(){const c=S.cfg;return `<div class="card"><h2>بيانات المنشأة</h2>
 <label>الاسم</label><input id="c_store" value="${esc(c.store)}"><label>الرقم الضريبي</label><input id="c_vat" value="${esc(c.vat)}" inputmode="numeric" maxlength="15">
 <label>الهاتف</label><input id="c_phone" value="${esc(c.phone)}"><label>العنوان</label><input id="c_addr" value="${esc(c.addr)}">
 <label>نسبة الضريبة %</label><input id="c_rate" type="number" value="${esc(c.rate)}">
 <label>الأسعار المدخلة</label><select id="c_incl"><option value="1" ${c.incl?'selected':''}>شاملة الضريبة</option><option value="0" ${c.incl?'':'selected'}>غير شاملة</option></select>
 <label>عرض الورق</label><select id="c_paper"><option value="80" ${c.paper==='80'?'selected':''}>80 مم</option><option value="58" ${c.paper==='58'?'selected':''}>58 مم</option></select>
 <label>نص أسفل الفاتورة</label><input id="c_footer" value="${esc(c.footer)}">
 <label>الرقم السري (فارغ = بدون)</label><input id="c_pin" type="password" inputmode="numeric" value="${esc(c.pin)}">
 <p><button class="btn block" data-a="savecfg">حفظ</button></p></div>
 <div class="card"><h2>النسخ الاحتياطي</h2><div class="mut">البيانات محفوظة على هذا الجهاز فقط. احتفظ بنسخة بشكل دوري، خاصة قبل مسح بيانات المتصفح أو تغيير الجهاز.</div>
 <p class="row"><button class="btn sp" data-a="backup">تنزيل نسخة احتياطية</button><button class="btn sec sp" data-a="restorebtn">استعادة</button></p><input type="file" id="rf_file" accept=".json" hidden></div>
 <div class="card"><h3>تنبيه</h3><div class="mut">رمز QR في الفاتورة بصيغة المرحلة الأولى (الإصدار) لهيئة الزكاة، وهو غير مربوط بنظام فاتورة (المرحلة الثانية) ولا يغني عن الاعتماد الرسمي إن كانت منشأتك ضمن موجات الربط.</div></div>
 <div class="card"><div class="mut">الإصدار 1.0 — ${navigator.onLine?'متصل بالإنترنت':'يعمل بدون إنترنت'}</div></div>`}

/* ---------- نوافذ ---------- */
function modal(html){closeModal();const d=document.createElement('div');d.className='modal';d.id='modal';d.innerHTML='<div>'+html+'</div>';d.addEventListener('click',e=>{if(e.target===d)closeModal()});document.body.appendChild(d)}
function closeModal(){const m=$('#modal');if(m)m.remove()}
function receipt(inv){
 const c=S.cfg,w=c.paper==='58'?'58mm':'72mm';
 return `<div class="rcpt" id="rcpt" style="max-width:${w}"><h4>${esc(c.store)}</h4>
 <div class="c">${c.addr?esc(c.addr)+'<br>':''}${c.phone?'هاتف: '+esc(c.phone)+'<br>':''}الرقم الضريبي: ${esc(c.vat)}</div>
 <div class="c"><b>فاتورة ضريبية مبسطة</b>${inv.void?'<br><b>*** ملغاة ***</b>':''}</div>
 <div class="t"><span>رقم: ${inv.no}</span><span class="num">${tstr(inv.ts)}</span></div>
 ${inv.cust?`<div>العميل: ${esc(inv.cust)}</div>`:''}
 <table><tr><th>الصنف</th><th>كمية</th><th>سعر</th><th>مجموع</th></tr>
 ${inv.items.map(i=>`<tr><td>${esc(i.name)}</td><td class="num">${i.qty}</td><td class="num">${f2(i.price)}</td><td class="num">${f2(i.price*i.qty)}</td></tr>`).join('')}</table>
 ${inv.disc?`<div class="t"><span>الخصم</span><span class="num">${f2(inv.disc)}</span></div>`:''}
 <div class="t"><span>قبل الضريبة</span><span class="num">${f2(inv.sub)}</span></div>
 <div class="t"><span>ضريبة ${esc(inv.rate)}%</span><span class="num">${f2(inv.vat)}</span></div>
 <div class="t"><b>الإجمالي</b><b class="num">${f2(inv.total)}</b></div>
 <div class="t"><span>الدفع</span><span>${PAYS[inv.pay]}</span></div>
 <canvas id="qrc"></canvas><div class="c">${esc(c.footer)}</div></div>`}
function showInvoice(inv,fresh){
 modal(`<div class="noprint row" style="margin-bottom:10px"><h3 class="sp" style="margin:0">${fresh?'تم إصدار الفاتورة':'فاتورة '+inv.no}</h3><button class="btn sec sm" data-a="closem">إغلاق</button></div>
 ${receipt(inv)}
 <p class="noprint row"><button class="btn sp" data-a="print">طباعة</button><button class="btn sec sp" data-a="share" data-v="${inv.id}">مشاركة</button>${inv.void?'':`<button class="btn red sm" data-a="void" data-v="${inv.id}">إلغاء</button>`}</p>`);
 drawQR($('#qrc'),inv.qr)}

/* ---------- الأحداث ---------- */
document.addEventListener('click',async e=>{
 const el=e.target.closest('[data-a]');if(!el)return;const a=el.dataset.a,v=el.dataset.v;
 try{await act(a,v,el)}catch(err){console.error(err);toast('خطأ: '+err.message)}});
document.addEventListener('input',e=>{
 const id=e.target.id;
 if(id==='q'){S.q=e.target.value;S._focusQ=true;render();S._focusQ=false}
 else if(id==='iq'){S.iq=e.target.value;const p=e.target.selectionStart;render();const n=$('#iq');n.focus();n.setSelectionRange(p,p)}
 else if(id==='disc'){S.disc=e.target.value;S._d=1;partialCart()}
 else if(id==='cust')S.cust=e.target.value;
});
document.addEventListener('change',async e=>{
 const id=e.target.id;
 if(id==='rf'||id==='rt'){S[id]=e.target.value;if(id==='rf'&&(!S.rt||S.rt<S.rf))S.rt=S.rf;render()}
 else if(id==='csvf')importCSV(e.target.files[0]);
 else if(id==='rf_file')restore(e.target.files[0]);
});
function partialCart(){const c=calc(S.cart,S.disc,S.cfg);const cart=$('.cart');if(!cart)return;
 const t=cart.querySelectorAll('.tot .num');t[0].textContent=f2(c.gross);t[1].textContent=f2(c.sub);t[2].textContent=f2(c.vat);t[3].textContent=f2(c.total)}

async function act(a,v,el){
 switch(a){
 case 'savesetup':{
  const store=$('#s_store').value.trim(),vat=$('#s_vat').value.trim();
  if(!store)return toast('اكتب اسم المنشأة');
  if(!/^3\d{13}3$/.test(vat)&&!confirm('الرقم الضريبي عادة 15 رقماً يبدأ وينتهي بـ 3. هل تريد المتابعة؟'))return;
  S.cfg={...DEF,store,vat,phone:$('#s_phone').value,addr:$('#s_addr').value,rate:Number($('#s_rate').value)||0,incl:$('#s_incl').value==='1',pin:$('#s_pin').value};
  await setMeta('cfg',S.cfg);S.locked=false;render();break}
 case 'unlock':if($('#pin').value===S.cfg.pin){S.locked=false;render()}else{toast('رقم سري خاطئ');$('#pin').value=''}break;
 case 'tab':S.tab=v;render();break;
 case 'cat':S.cat=v;render();break;
 case 'add':{const p=S.products.find(x=>x.id===v);const l=S.cart.find(x=>x.id===v);l?l.qty++:S.cart.push({id:v,name:p.name,price:p.price,qty:1});render();break}
 case 'custom':{const n=prompt('الوصف','مبلغ حر');if(!n)return;const p=Number(prompt('المبلغ'));if(!(p>0))return;S.cart.push({id:uid(),name:n,price:p,qty:1});render();break}
 case 'inc':S.cart[v].qty++;render();break;
 case 'dec':S.cart[v].qty--;if(S.cart[v].qty<=0)S.cart.splice(v,1);render();break;
 case 'pay':S.pay=v;render();break;
 case 'clearcart':S.cart=[];S.disc=0;S.cust='';render();break;
 case 'openshift':{const n=$('#sh_name').value.trim();if(!n)return toast('اكتب اسم الكاشير');localStorage.setItem('lastCashier',n);
  const s={id:uid(),cashier:n,open:new Date().toISOString(),openCash:Number($('#sh_cash').value)||0};await put('shifts',s);S.shifts.unshift(s);render();break}
 case 'closeshift':{const sh=curShift(),m=shiftCalc(sh),cnt=$('#sh_count').value;if(cnt==='')return toast('أدخل النقد الفعلي');
  sh.close=new Date().toISOString();sh.counted=Number(cnt);sh.expected=m.expected;sh.diff=r2(sh.counted-m.expected);sh.cashSales=m.cash;sh.cardSales=m.card;sh.transferSales=m.transfer;
  await put('shifts',sh);toast('أُغلقت الوردية. الفرق: '+f2(sh.diff));render();break}
 case 'checkout':{
  const sh=curShift();if(!sh||!S.cart.length)return;
  const c=calc(S.cart,S.disc,S.cfg);
  let no=(await getMeta('no')||0)+1;
  const now=new Date();
  const inv={id:uid(),no,ts:now.toISOString(),date:dstr(now),shift:sh.id,cashier:sh.cashier,items:S.cart.map(i=>({name:i.name,price:i.price,qty:i.qty})),...c,rate:S.cfg.rate,pay:S.pay,cust:S.cust.trim()};
  inv.qr=zatcaB64(S.cfg.store,S.cfg.vat,inv.ts.replace(/\.\d+Z$/,'Z'),f2(c.total).replace(/,/g,''),f2(c.vat).replace(/,/g,''));
  await put('invoices',inv);await setMeta('no',no);S.invoices.unshift(inv);
  S.cart=[];S.disc=0;S.cust='';render();showInvoice(inv,true);break}
 case 'showinv':showInvoice(S.invoices.find(i=>i.id===v));break;
 case 'closem':closeModal();break;
 case 'print':window.print();break;
 case 'share':{
  const inv=S.invoices.find(i=>i.id===v);const cv=$('#qrc');
  const blob=await new Promise(r=>cv.toBlob(r));
  const txt=`${S.cfg.store}\nفاتورة رقم ${inv.no} - ${tstr(inv.ts)}\nالإجمالي: ${f2(inv.total)} (ضريبة ${f2(inv.vat)})`;
  const file=new File([blob],'qr-'+inv.no+'.png',{type:'image/png'});
  if(navigator.share){try{await navigator.share(navigator.canShare&&navigator.canShare({files:[file]})?{text:txt,files:[file]}:{text:txt})}catch(_){}}
  else{await navigator.clipboard?.writeText(txt);toast('نُسخ نص الفاتورة')}break}
 case 'void':{
  const inv=S.invoices.find(i=>i.id===v);const why=prompt('سبب الإلغاء؟');if(!why)return;
  inv.void=true;inv.voidWhy=why;inv.voidTs=new Date().toISOString();await put('invoices',inv);closeModal();render();toast('أُلغيت الفاتورة '+inv.no);break}
 case 'editprod':{
  const p=v?S.products.find(x=>x.id===v):{id:'',name:'',price:'',cat:'',code:''};
  modal(`<h3>${v?'تعديل صنف':'صنف جديد'}</h3><label>الاسم</label><input id="p_name" value="${esc(p.name)}"><label>السعر</label><input id="p_price" type="number" inputmode="decimal" value="${esc(p.price)}">
  <label>التصنيف</label><input id="p_cat" value="${esc(p.cat)}" list="cats"><datalist id="cats">${[...new Set(S.products.map(x=>x.cat).filter(Boolean))].map(c=>`<option value="${esc(c)}">`).join('')}</datalist>
  <label>الباركود (اختياري)</label><input id="p_code" value="${esc(p.code)}">
  <p class="row"><button class="btn sp" data-a="saveprod" data-v="${p.id}">حفظ</button>${v?`<button class="btn red" data-a="delprod" data-v="${p.id}">حذف</button>`:''}<button class="btn sec" data-a="closem">إلغاء</button></p>`);break}
 case 'saveprod':{
  const name=$('#p_name').value.trim(),price=Number($('#p_price').value);if(!name||!(price>=0)||$('#p_price').value==='')return toast('أكمل الاسم والسعر');
  const p={id:v||uid(),name,price,cat:$('#p_cat').value.trim(),code:$('#p_code').value.trim()};
  await put('products',p);const i=S.products.findIndex(x=>x.id===p.id);i>=0?S.products[i]=p:S.products.push(p);
  S.products.sort((a,b)=>a.name.localeCompare(b.name,'ar'));closeModal();render();break}
 case 'delprod':if(confirm('حذف الصنف؟ (الفواتير السابقة لا تتأثر)')){await del('products',v);S.products=S.products.filter(x=>x.id!==v);closeModal();render()}break;
 case 'savecfg':{
  const c={...S.cfg,store:$('#c_store').value.trim(),vat:$('#c_vat').value.trim(),phone:$('#c_phone').value,addr:$('#c_addr').value,rate:Number($('#c_rate').value)||0,incl:$('#c_incl').value==='1',paper:$('#c_paper').value,footer:$('#c_footer').value,pin:$('#c_pin').value};
  if(!c.store)return toast('الاسم مطلوب');S.cfg=c;await setMeta('cfg',c);toast('تم الحفظ');render();break}
 case 'backup':{
  const data={app:'cashier',ver:1,at:new Date().toISOString(),cfg:S.cfg,no:await getMeta('no'),products:S.products,invoices:S.invoices,shifts:S.shifts};
  dl('cashier-backup-'+dstr(new Date())+'.json',JSON.stringify(data),'application/json');await setMeta('lastBackup',Date.now());break}
 case 'restorebtn':$('#rf_file').click();break;
 case 'exportcsv':{
  const r=repRange();const rows=[['رقم','التاريخ','العميل','الدفع','قبل الضريبة','الضريبة','الإجمالي']];
  r.inv.slice().reverse().forEach(i=>rows.push([i.no,tstr(i.ts),i.cust,PAYS[i.pay],i.sub,i.vat,i.total]));
  dl('invoices-'+r.f+'_'+r.t+'.csv','﻿'+rows.map(x=>x.map(c=>'"'+String(c??'').replace(/"/g,'""')+'"').join(',')).join('\r\n'),'text/csv');break}
 }}
function dl(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
async function restore(f){
 if(!f)return;try{const d=JSON.parse(await f.text());if(d.app!=='cashier')throw new Error('ملف غير صالح');
  if(!confirm('ستُستبدل جميع البيانات الحالية بالنسخة. متابعة؟'))return;
  for(const s of['products','invoices','shifts'])await clear(s);
  for(const p of d.products||[])await put('products',p);for(const p of d.invoices||[])await put('invoices',p);for(const p of d.shifts||[])await put('shifts',p);
  await setMeta('cfg',d.cfg);await setMeta('no',d.no||0);await load();toast('تمت الاستعادة');render()}catch(e){toast('فشلت الاستعادة: '+e.message)}}
async function importCSV(f){
 if(!f)return;const t=(await f.text()).replace(/^﻿/,'');let n=0;
 for(const line of t.split(/\r?\n/)){const c=line.split(/[,;\t]/).map(x=>x.replace(/^"|"$/g,'').trim());const price=Number(c[1]);
  if(!c[0]||!(price>=0)||c[1]==='')continue;await put('products',{id:uid(),name:c[0],price,cat:c[2]||'',code:c[3]||''});n++}
 await load();toast('تم استيراد '+n+' صنف');render()}

/* ---------- التشغيل ---------- */
window.addEventListener('online',render);window.addEventListener('offline',render);
(async()=>{
 await openDB();await load();S.locked=!!(S.cfg&&S.cfg.pin);render();
 if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();
 if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
