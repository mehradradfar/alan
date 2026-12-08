/* ===== v3 (Dec 1) =====
   Aligned with the schema (alan.ir ERD): variant base price, categories with subcategories (public + mine),
   stock moves (ورود کالا / شمارش / کسر), a user-set low-stock threshold, several shops per user.
   Navigation: داشبورد · محصولات · سفارش‌ها · پروفایل. The report opens from the 30-day card on Sales. */

/* ---------- data migration ---------- */
const CAT_TREE=[{id:'g1',name:'پوشاک',parent:null,pub:true},{id:'c1',name:'تی‌شرت',parent:'g1',pub:true},{id:'c2',name:'هودی',parent:'g1',pub:true},{id:'c3',name:'شلوار',parent:'g1',pub:true},{id:'m1',name:'تی‌شرت طرح‌دار',parent:'g1',pub:false},
  {id:'c4',name:'کفش',parent:null,pub:true},{id:'c5',name:'اکسسوری',parent:null,pub:true},{id:'c7',name:'کیف',parent:'c5',pub:true},{id:'c6',name:'کلاه',parent:'c5',pub:true}];
function v3migrate(fresh){if(!S)return;let ch=false;
  S.products.forEach(p=>{p.variants.forEach(v=>{if(v.price==null){const big=fresh&&/^(XL|XXL|44|36)$/.test(v.opts[v.opts.length-1]||'');v.price=p.price+(big&&p.price>=400000?(p.price>=1e6?50000:30000):0);ch=true;}if(v.full==null){v.full=Math.max(v.stock+Math.round(v.stock*.6),8);ch=true;}});});
  if(!S.cats.some(c=>'parent' in c)){const old=S.cats;const seedIds=['c1','c2','c3','c4','c5'];if(old.every(c=>seedIds.includes(c.id))&&old.length===5){S.cats=CAT_TREE.map(c=>({...c}));S.products.forEach(p=>{if(p.id==='p5')p.cat='c7';if(p.id==='p7')p.cat='c6';});}else S.cats=old.map(c=>({...c,parent:null,pub:false}));ch=true;}
  if(S.settings.lowMode==null){S.settings.lowMode='n';S.settings.lowPct=20;ch=true;}
  if(!S.moves){S.moves=[];const now=Date.now();const p1=P_('p1'),p2=P_('p2');
    if(p1){S.moves.push({id:uid(),t:now-DAY*2-36e5*3,kind:'in',pid:'p1',lines:p1.variants.slice(0,3).map(v=>({vid:v.id,qty:6,before:v.stock-6,after:v.stock})),note:'فاکتور ۱۲۴ · تولیدی آریا',by:'نیلا رضایی'});
      S.moves.push({id:uid(),t:now-DAY*6,kind:'count',pid:'p1',lines:[{vid:p1.variants[5].id,qty:0,before:2,after:0}],note:'شمارش آخر ماه',by:'سارا محمدی'});}
    if(p2)S.moves.push({id:uid(),t:now-DAY*4,kind:'out',pid:'p2',lines:[{vid:p2.variants[1].id,qty:1,before:p2.variants[1].stock+1,after:p2.variants[1].stock}],note:'خراب',by:'نیلا رضایی'});ch=true;}
  if(!S.stores){S.stores=[{id:'s1',name:S.user.shop,kind:'پوشاک'},{id:'s2',name:'نیلا کیدز',kind:'پوشاک بچگانه'}];S.storeId='s1';ch=true;}
  if(UI.ht==null||UI.ht==='bar')UI.ht='line';
  if(ch)save();}
{const _seed=seed;seed=function(){_seed();v3migrate(true);/* nothing is pending in a fresh demo */S.products.forEach(p=>{S.synced[p.id]={};connectedCh().forEach(c=>{if(p.ch[c].on)S.synced[p.id][c]=snapOf(p,c);});});return S;};}
UI.ht='line';

/* ---------- categories: public tree + the merchant's own, subcategories by parent ---------- */
const catById=id=>S.cats.find(c=>c.id===id);
const topCats=()=>S.cats.filter(c=>!c.parent);
const subCats=id=>S.cats.filter(c=>c.parent===id);
const inCat=(p,id)=>{let c=catById(p.cat);while(c){if(c.id===id)return true;c=c.parent?catById(c.parent):null;}return false;};
const catPath=id=>{let c=catById(id);if(!c)return 'بدون دسته';const n=[];let g=0;while(c&&g++<12){n.unshift(c.name);c=c.parent?catById(c.parent):null;}return n.join(' › ');};

/* ---------- actions shared by phone (+ menu) and desktop («جدید» menu) ---------- */
/* one list for the phone + menu and the desktop «جدید» menu (desktop shows ثبت سفارش as its own button) */
/* the + menu: the four home quick actions plus «تخفیف جدید» (desktop: ثبت سفارش has its own button, the «جدید» menu holds the rest) */
const NEW_ACTIONS=[['ثبت سفارش','bag','sale'],['محصول جدید','box','addProduct'],['به‌روزرسانی موجودی','inbox','stock'],['دستیار هوشمند','spark','ai'],['تخفیف جدید','pct','discNew']];

/* ---------- navigation ---------- */
NAVK.ReportScreen='sales';NAVK.ExcelScreen='products';NAVK.MovesScreen='products';
railH=function(k,exp,un){const it=(key,l,i,dot)=>`<button class="ritem ${k===key?'on':''}" data-act="nav|${key}" aria-current="${k===key}"><span class="rp">${ic(i)}${dot?'<i class="rdot"></i>':''}</span><span>${l}</span></button>`;
  return `<div class="rail"><div class="rlogo">${LOGO.replace('logo-big','slogo')}</div><button class="rfab" data-act="railFab" aria-label="کار جدید">${ic('plus')}</button>
  ${it('home','پیشخوان','home')}${it('products','محصولات','box')}${it('sales','سفارش‌ها','doc',un>0)}${it('channels','کانال‌ها','link',exp)}
  <span class="grow"></span>${it('settings','تنظیمات','settings')}<button class="ravatar ${k==='profile'?'on':''}" data-act="nav|profile" aria-label="پروفایل">${meInitial()}</button></div>`;};
sbarH=function(k,pend,todayN,exp){const acc=['profile','history','cats','strategies','team','plans'].includes(k);
  const it=(key,l,i,cnt,dot,cls='')=>`<button class="sitem ${cls} ${k===key?'on':''}" data-act="nav|${key}" aria-current="${k===key}">${ic(i)}<span class="grow">${l}</span>${dot?'<i class="sdot"></i>':''}${cnt?`<span class="scnt num">${fa(cnt)}</span>`:''}</button>`;
  return `<div class="sbar"><button class="sbrand" data-act="storeSw">${LOGO.replace('logo-big','slogo')}<span class="grow"><b>${esc(S.user.shop)}</b><span>تغییر فروشگاه</span></span>${ic('chevD')}</button>
  ${it('home','پیشخوان','home')}${it('products','محصولات','box')}${it('sales','سفارش‌ها','doc',todayN,false,todayN?'pend':'')}${it('channels','کانال‌ها','link',0,exp)}${pend?it('send','ارسال تغییرات','up',pend,false,'pend'):''}
  <span class="grow"></span>${it('settings','تنظیمات','settings')}
  <button class="suser ${acc?'on':''}" data-act="nav|profile" aria-current="${acc}"><span class="avatar sm">${meInitial()}</span><span class="grow"><b>${esc(S.user.name)}</b><span>${esc(S.user.shop)}</span></span>${ic('chevL')}</button></div>`;};
/* desktop top bar: title · … · search icon · bell · «جدید» · «ثبت سفارش» (the one lapis button) */
wideHdr=function(title,sub,btns=[],o={}){const bell=`<button class="gbtn" data-act="notifs" aria-label="اعلان‌ها">${ic('bell')}${unread()?'<i class="badge"></i>':''}</button>`;
  const own=btns.filter(([i])=>i!=='bell'&&i!=='plus');
  const head=`<div class="wt"><h1>${title}</h1>${sub?`<span>${sub}</span>`:''}</div>`;
  const srch=o.noSearch?'':`<button class="gbtn" data-act="gsearch" aria-label="جستجو">${ic('search')}</button>`;
  if(UI.bp==='t')return `<div class="whdr">${head}<span class="grow"></span>${own.map(([i,a,bd])=>`<button class="gbtn" data-act="${a}">${ic(i)}${bd?'<i class="badge"></i>':''}</button>`).join('')}${srch}${bell}</div>`;
  return `<div class="whdr d">${head}<span class="grow"></span>${own.map(([i,a,bd])=>`<button class="gbtn" data-act="${a}">${ic(i)}${bd?'<i class="badge"></i>':''}</button>`).join('')}${srch}${bell}<button class="btn sm gray" data-act="newMenu">${ic('plus')}جدید${ic('chevD')}</button><button class="btn sm primary" data-act="sale">${ic('bag')}ثبت سفارش</button></div>`;};
A.newMenu=t=>{if(UI.nmenu){closeNewMenu();return;}const dev=$('#dev');const btn=(t&&t.nodeType===1?t:null)||$$('[data-act="newMenu"]').find(e=>e.offsetParent);if(!btn)return;const r=btn.getBoundingClientRect(),dr=dev.getBoundingClientRect(),k=dr.width/dev.clientWidth||1;
  const sc=document.createElement('div');sc.className='npscrim';dev.appendChild(sc);sc.addEventListener('click',closeNewMenu);
  const m=document.createElement('div');m.className='dmenu';m.style.top=((r.bottom-dr.top)/k+8)+'px';m.style.left=Math.max(16,(r.left-dr.left)/k)+'px';
  m.innerHTML=NEW_ACTIONS.filter(a=>a[2]!=='sale').map(([l,i,a])=>`<button data-act="nm|${a}"><span class="tile">${ic(i)}</span><span class="grow">${l}</span></button>`).join('');
  dev.appendChild(m);requestAnimationFrame(()=>m.classList.add('in'));UI.nmenu={sc,m};};
function closeNewMenu(){if(!UI.nmenu)return;const {sc,m}=UI.nmenu;UI.nmenu=null;sc.remove();m.remove();}
A.nm=a=>{closeNewMenu();A[a]&&A[a]();};
{const _cm=closeMenu;closeMenu=function(){_cm();closeNewMenu();closeGS();};}
/* global search (icon next to the bell) */
function gsItems(q){const qq=q.trim().toLowerCase();if(!qq)return [];const out=[];
  S.products.filter(p=>p.name.includes(q.trim())||p.variants.some(v=>v.sku.toLowerCase().includes(qq)||v.barcode.includes(qq))).slice(0,6).forEach(p=>out.push({g:'محصولات',h:`${thumbH(p,32)}<span class="grow">${esc(p.name)}<small>${fa(totalStock(p))} عدد · ${esc(catPath(p.cat))}</small></span>`,act:'gsGo|product|'+p.id}));
  const n=qq.replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d));if(/^\d+$/.test(n))S.sales.filter(s=>String(s.no).includes(n)).slice(0,5).forEach(s=>out.push({g:'سفارش‌ها',h:`<span class="tile">${ic('doc')}</span><span class="grow">سفارش ${fa(s.no)}<small>${(SCH[s.channel]||SCH.other).name} · ${money(saleTotal(s))} تومان</small></span>`,act:'gsGo|saleDetail|'+s.id}));
  [['ثبت سفارش','sale'],['محصول جدید','addProduct'],['به‌روزرسانی موجودی','stock'],['گزارش','report'],['کانال‌های فروش','channels'],['تنظیمات','settings'],['ارسال تغییرات','send']].filter(([l])=>l.includes(q.trim())).forEach(([l,a])=>out.push({g:'کارها',h:`<span class="tile">${ic('chevL')}</span><span class="grow">${l}</span>`,act:'gsGo|'+a}));
  return out;}
function gsListH(q){const it=gsItems(q||'');if(!q||!q.trim())return `<div class="gsh">نام محصول، کد کالا، بارکد یا شماره سفارش را بنویسید.</div>`;if(!it.length)return `<div class="gsh">چیزی پیدا نشد.</div>`;let g='';return it.map(x=>`${x.g!==g?(g=x.g,`<div class="gsg">${g}</div>`):''}<button class="gsr" data-act="${x.act}">${x.h}</button>`).join('');}
A.gsearch=()=>{if(UI.gs)return closeGS();const dev=$('#dev');const sc=document.createElement('div');sc.className='gsscrim';dev.appendChild(sc);sc.addEventListener('click',closeGS);
  const p=document.createElement('div');p.className='gs';p.innerHTML=`<label class="gsi">${ic('search')}<input id="gsq" placeholder="جستجو در الان" autocomplete="off" enterkeyhint="search"><kbd>Esc</kbd></label><div class="gsl" id="gsl">${gsListH('')}</div>`;dev.appendChild(p);
  const i=$('#gsq',p);i.addEventListener('input',()=>{$('#gsl').innerHTML=gsListH(i.value);});i.addEventListener('keydown',e=>{if(e.key==='Escape')closeGS();if(e.key==='Enter'){const f=$('#gsl .gsr');f&&f.click();}});
  requestAnimationFrame(()=>{p.classList.add('in');i.focus();});UI.gs={sc,p};};
function closeGS(){if(!UI.gs)return;const {sc,p}=UI.gs;UI.gs=null;sc.remove();p.remove();}
A.gsGo=(a,arg)=>{closeGS();A[a]&&A[a](arg);};
document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'&&wide()){e.preventDefault();e.stopImmediatePropagation();A.gsearch();}},true);
/* several shops per account */
A.storeSw=()=>{const sh=sheet('فروشگاه‌ها',()=>`<div class="glist">${S.stores.map(s=>`<button class="li" data-act="storePick|${s.id}"><span class="avatar sm">${esc(s.name.trim().split(/\s+/).pop()[0])}</span><div class="grow"><div class="t1">${esc(s.name)}</div><div class="t2">${esc(s.kind)}</div></div>${S.storeId===s.id?`<span class="ok-c">${ic('check')}</span>`:''}</button>`).join('')}</div><div class="glist" style="margin-top:12px"><button class="li" data-act="storeAdd"><span class="tile">${ic('plus')}</span><div class="grow t1">فروشگاه جدید</div></button></div>`);
  A.storePick=id=>{const s=S.stores.find(x=>x.id===id);S.storeId=id;S.user.shop=s.name;save();sh.close();refresh();sideRender(true);toast(`فروشگاه «${esc(s.name)}»`,'محصولات، سفارش و کانال‌های هر فروشگاه جداست');};
  A.storeAdd=()=>{sh.close();setTimeout(()=>{const s2=sheet('فروشگاه جدید',()=>`<div class="pad"><div class="lbl" style="margin-top:0">نام فروشگاه</div><input class="input" id="nst" placeholder="مثلاً نیلا کیدز"></div>`,{right:'ساختن',onRight:()=>{const v=$('#nst').value.trim();if(!v){toast('نام فروشگاه را بنویسید','','err');return false;}S.stores.push({id:uid(),name:v,kind:'فروشگاه تازه'});save();toast('فروشگاه ساخته شد','از همین فهرست بین فروشگاه‌ها جابه‌جا شوید');}});setTimeout(()=>$('#nst')&&$('#nst').focus(),400);},300);};};

/* ---------- charts: line by default; hover on desktop, press-and-slide on touch ---------- */
const chartDayT=(n,i)=>sod(Date.now())-(n-1-i)*DAY;
function chartShow(ch,i){const vals=ch.dataset.vals.split(',').map(Number);const n=vals.length;i=Math.max(0,Math.min(n-1,i));if(ch._i===i&&ch.querySelector('.tip').style.opacity==='1')return;ch._i=i;
  const W=+ch.dataset.w||360,H=+ch.dataset.h||160,mx=Math.max(...vals,1)*1.12,bw=W/n;const X=W-(i+.5)*bw,Y=H-(vals[i]/mx)*(H-8);
  const svg=ch.querySelector('svg');const r=svg.getBoundingClientRect(),cr=ch.getBoundingClientRect();const zk=cr.width/(ch.offsetWidth||cr.width)||1;
  const tip=ch.querySelector('.tip');const stp=+ch.dataset.step||1;const t=sod(Date.now())-(n-1-i)*stp*DAY;tip.innerHTML=`<small>${stp>1?`${jLabel(t-(stp-1)*DAY)} تا ${i===n-1?'امروز':jLabel(t)}`:`${i===n-1?'امروز':dayFull(t)} ${dateStr(t)}`}</small><b>${ch.dataset.m==='orders'?fa(vals[i])+' سفارش':toman(vals[i])}</b>`;
  const xpx=(cr.right-(r.left+X/W*r.width))/zk;tip.style.right=Math.max(6,Math.min(ch.offsetWidth-tip.offsetWidth/2-6,xpx))+'px';tip.style.top=((Y/H*r.height+(r.top-cr.top))/zk-10)+'px';tip.style.opacity=1;
  $$('.cbar',ch).forEach((b,k)=>b.setAttribute('fill',k===i?'var(--accent)':'var(--fill2)'));
  const dot=$('.cdot',ch);if(dot){dot.setAttribute('cx',X);dot.setAttribute('cy',Y);}let gl=$('.cguide',ch);if(ch.dataset.type==='line'){if(!gl){svg.insertAdjacentHTML('afterbegin',`<line class="cguide" y1="0" y2="${H}" stroke="var(--sep)" stroke-width="1"/>`);gl=$('.cguide',ch);}gl.setAttribute('x1',X);gl.setAttribute('x2',X);gl.style.opacity=1;}
  haptic();}
function chartHide(ch,delay=0){clearTimeout(ch._t);ch._t=setTimeout(()=>{const tip=ch.querySelector('.tip');if(tip)tip.style.opacity=0;const gl=$('.cguide',ch);if(gl)gl.style.opacity=0;ch._i=-1;
  const hi=+ch.dataset.hi;$$('.cbar',ch).forEach((b,k)=>b.setAttribute('fill',k===hi?'var(--accent)':'var(--fill2)'));},delay);}
const chartIdx=(ch,x)=>{const svg=ch.querySelector('svg');const r=svg.getBoundingClientRect();const n=ch.dataset.vals.split(',').length;return Math.floor((r.right-x)/(r.width/n));};
A.ctip=(i,t)=>{const ch=t.closest('.chart');chartShow(ch,+i);chartHide(ch,2600);};
document.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const ch=e.target.closest&&e.target.closest('.chart');if(ch){clearTimeout(ch._t);chartShow(ch,chartIdx(ch,e.clientX));}});
document.addEventListener('pointerout',e=>{if(e.pointerType!=='mouse')return;const ch=e.target.closest&&e.target.closest('.chart');if(ch&&!ch.contains(e.relatedTarget))chartHide(ch,250);});
document.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;const ch=e.target.closest&&e.target.closest('.chart');if(!ch)return;ch._scrub=true;clearTimeout(ch._t);chartShow(ch,chartIdx(ch,e.clientX));
  const mv=ev=>{if(!ch._scrub)return;ev.preventDefault();chartShow(ch,chartIdx(ch,ev.clientX));};const up=()=>{ch._scrub=false;chartHide(ch,1800);window.removeEventListener('pointermove',mv);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up);};
  window.addEventListener('pointermove',mv,{passive:false});window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);});

/* ---------- channel share as a donut ---------- */
function chShares(from,to=Date.now()+1){const inR=S.sales.filter(s=>s.t>=from&&s.t<to&&s.status==='done');const tot=inR.reduce((a,s)=>a+saleTotal(s),0);const by={},cnt={};inR.forEach(s=>{by[s.channel]=(by[s.channel]||0)+saleTotal(s);cnt[s.channel]=(cnt[s.channel]||0)+1;});return {tot,list:Object.entries(by).sort((a,b)=>b[1]-a[1]).map(([c,v])=>({c,v,n:cnt[c],p:tot?v/tot:0}))};}
/* pastel, one hue per channel; names and percentages carry the meaning, not the colour alone */
const PIEC={store:'#5468A8',insta:'#E5508A',dk:'#F27B35',web:'#7C6CF2',telegram:'#2BA8E8',snapp:'#1DB585',whatsapp:'#8CC43F',torob:'#E8B320',other:'#9A9488'};
function donutSvg(list,size=148,stroke=20){const r=(size-stroke)/2,C=2*Math.PI*r;let off=0;const segs=list.map(x=>{const len=Math.max(0,x.p*C-(list.length>1?2:0));const s=`<circle r="${r}" cx="${size/2}" cy="${size/2}" fill="none" stroke="${PIEC[x.c]||'#a8a8a8'}" stroke-width="${stroke}" stroke-dasharray="${len.toFixed(1)} ${(C-len).toFixed(1)}" stroke-dashoffset="${(-off).toFixed(1)}" transform="rotate(-90 ${size/2} ${size/2})" stroke-linecap="butt"/>`;off+=x.p*C;return s;}).join('');
  return `<svg class="donut" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}"><circle r="${r}" cx="${size/2}" cy="${size/2}" fill="none" stroke="var(--fill)" stroke-width="${stroke}"/>${segs}</svg>`;}
function pieH(from,{compact=false}={}){const {tot,list}=chShares(from);if(!list.length)return `<div class="wnote">${ic('chart')}در این بازه سفارشی نبود.</div>`;const top=list.slice(0,compact?4:6);
  return `<div class="pie ${compact?'compact':''}"><div class="pwrap">${donutSvg(list,compact?132:148,compact?18:20)}<div class="pc"><b class="num">${short(tot)}</b><span>تومان</span></div></div><div class="plg">${top.map(x=>`<div class="pl"><i style="background:${PIEC[x.c]||'#a8a8a8'}"></i><span class="grow">${(SCH[x.c]||SCH.other).name}</span><b class="num">${fa(Math.round(x.p*100))}٪</b></div>`).join('')}</div></div>`;}

/* ---------- KPI cards: neutral surface, a small tinted icon ---------- */
const kpiSet=(td,yd)=>kpiCard({tint:'blue',icon:'chart',label:'مبلغ سفارش‌ها',val:td.rev,b:yd.rev})+kpiCard({tint:'violet',icon:'doc',label:'تعداد سفارش',val:td.n,b:yd.n,isMoney:false,unit:'سفارش'})+kpiCard({tint:'green',icon:'up',label:'سود خالص',val:td.pr,b:yd.pr})+kpiCard({tint:'orange',icon:'tag',label:'میانگین هر سفارش',val:td.avg,b:yd.avg});

/* ---------- blocks used on داشبورد ---------- */
function best5(days=30){const since=sod(Date.now())-(days-1)*DAY,byP={};S.sales.forEach(s=>{if(s.status!=='done'||s.t<since)return;s.items.forEach(i=>{const o=byP[i.pid]=byP[i.pid]||{q:0,r:0};o.q+=i.qty;o.r+=i.qty*i.price;});});
  return Object.entries(byP).sort((a,b)=>b[1].q-a[1].q||b[1].r-a[1].r).slice(0,5);}
function best5H(){const tops=best5(30);if(!tops.length)return `<div class="wnote">${ic('chart')}در ۳۰ روز اخیر سفارشی نبود.</div>`;const mx=tops[0][1].q;
  return `<div class="list flush best">${tops.map(([pid,o],i)=>{const p=P_(pid);return `<button class="li" data-act="product|${pid}"><span class="rank ${i===0?'r1':''}">${fa(i+1)}</span>${thumbH(p,40)}<div class="grow"><div class="t1">${esc(p?p.name:'محصول حذف‌شده')}</div></div><div class="bv"><b class="num">${fa(o.q)} عدد</b><span class="num">${short(o.r)}</span></div></button>`;}).join('')}</div>`;}
function lowH(n=4){const low=lowStock();if(!low.length)return `<div class="wnote">${ic('checkc')}موجودی همه کالاها کافی است.</div>`;
  return `<div class="list flush">${low.slice(0,n).map(({p,v})=>`<button class="li" data-act="product|${p.id}">${thumbH(p,40)}<div class="grow"><div class="t1">${esc(p.name)}</div><div class="t2">${esc(vLabel(v))}</div></div>${stBadge2(p,v)}</button>`).join('')}</div>`;}
const stBadge2=(p,v)=>v.stock<=0?`<span class="st err">${ic('xc')}تمام شد</span>`:isLow(p,v)?`<span class="st warn">${ic('alert')}${fa(v.stock)} عدد</span>`:`<span class="st ok">${ic('checkc')}${fa(v.stock)} عدد</span>`;
function syncH(){const pend=pendingAll();const chs=connectedCh();const exp=chs.filter(c=>S.channels[c].status==='expired');
  const rows=chs.map(c=>{const st=S.channels[c];const bad=st.status==='expired';return `<button class="li" data-act="${bad?'reconnect':'channel'}|${c}">${chB(c,34)}<div class="grow"><div class="t1">${OCH[c].name}</div><div class="t2">${bad?'<span style="color:var(--red)">اتصال قطع شده</span>':'به‌روز · '+ago(st.last)}</div></div>${bad?'<span class="spill err">وصل شوید</span>':`<span class="st ok">${ic('checkc')}</span>`}</button>`;}).join('');
  return `<div class="list flush">${rows}</div>`;}
const unseenPill=()=>unseen().length?`<span class="upill">${fa(unseen().length)} بررسی‌نشده</span>`:'';

/* ---------- sales rows: status is بررسی‌نشده / بررسی‌شده; a cancelled sale is struck through ---------- */
saleRow=function(s){const c=SCH[s.channel]||SCH.other;const cancelled=s.status!=='done';const p=P_(s.items[0].pid);const nw=isNew(s);
  return `<button class="li srow ${nw?'snew':''}" data-act="saleDetail|${s.id}">${thumbH(p,44)}<div class="grow"><div class="t1">${esc(p?p.name:'محصول حذف‌شده')}${s.items.length>1?`<span class="muted small"> +${fa(s.items.length-1)}</span>`:''}</div><div class="t2 chl">${chB(s.channel,18)}<span>${c.name} · ${sod(s.t)===sod(Date.now())?timeStr(s.t):ago(s.t)}</span></div></div><div class="sr-v"><div class="price num ${cancelled?'strike':''}">${money(saleTotal(s))}</div>${cancelled?'<span class="xs red">لغوشده</span>':nw?'<span class="npill">بررسی‌نشده</span>':''}</div></button>`;};
salesHead=()=>`<div class="tr th"><span>شماره</span><span>کالا</span><span>کانال</span><span>زمان</span><span>مبلغ (تومان)</span><span>وضعیت</span></div>`;
salesRowsT=function(list,{full=false}={}){return list.map(s=>{const c=SCH[s.channel]||SCH.other;const p=P_(s.items[0].pid);const v=p&&V_(p,s.items[0].vid);const done=s.status==='done';const nw=isNew(s);
  const sub=[v&&v.opts.length?esc(vLabel(v)):'',s.items.length>1?'+'+fa(s.items.length-1)+' کالا':''].filter(Boolean).join(' · ');
  return `<button class="tr ${nw?'tnew':''}" data-act="saleDetail|${s.id}"><span class="muted num">${fa(s.no)}</span><span class="tcp">${thumbH(p,36)}<span class="grow"><b>${esc(p?p.name:'محصول حذف‌شده')}</b>${sub?`<small>${sub}</small>`:''}</span></span><span class="tch">${chB(s.channel,24)}${c.name}</span><span class="muted num">${full||sod(s.t)===sod(Date.now())?timeStr(s.t):ago(s.t)}</span><span class="num"><b class="${done?'':'strike'}">${money(saleTotal(s))}</b>${done?'':'<small class="red">لغوشده</small>'}</span><span>${nw?'<span class="spill acc">بررسی‌نشده</span>':'<span class="spill neu">بررسی‌شده</span>'}</span></button>`;}).join('');};
const dayLbl=d=>d===sod(Date.now())?'امروز':d===sod(Date.now()-DAY)?'دیروز':dayFull(d);
salesTblH=function(l){const g={};l.forEach(s=>{const d=sod(s.t);(g[d]=g[d]||[]).push(s);});const multi=Object.keys(g).length>1;
  return `<div class="wcard tblcard"><div class="tbl stbl">${salesHead()}${Object.entries(g).sort((a,b)=>b[0]-a[0]).map(([d,ss])=>{d=+d;const tot=ss.filter(s=>s.status==='done').reduce((a,s)=>a+saleTotal(s),0);
    return `${multi?`<div class="dayrow2"><b>${dayLbl(d)}</b><span>${jLabel(d)}</span><span class="grow"></span><span class="num">${fa(ss.length)} سفارش · <b>${toman(tot)}</b></span></div>`:''}${salesRowsT(ss,{full:true})}`;}).join('')}</div></div>`;};

/* ---------- داشبورد ---------- */
const qaH=()=>`<div class="qa">${[['bag','ثبت سفارش','sale'],['box','محصول جدید','addProduct'],['inbox','به‌روزرسانی موجودی','stock'],['spark','دستیار هوشمند','ai']].map(([i,l,a])=>`<button data-act="${a}"><span class="c">${ic(i)}</span>${l}</button>`).join('')}</div>`;
function homeM(){const now=Date.now(),t0=sod(now);const td=sumRange(t0,now+1),yd=sumRange(t0-DAY,now-DAY+1),w7=sumRange(t0-6*DAY,now+1),p7=sumRange(t0-13*DAY,t0-6*DAY);const vals=series(7,'rev');const low=lowStock(),recent=S.sales.slice(0,4);
  return `<div class="top-safe"></div><div class="hdr"><button class="shopbtn" data-act="storeSw"><span class="sub">سلام ${esc(S.user.name.split(' ')[0])}</span><span class="title">${esc(S.user.shop)}${ic('chevD')}</span></button><button class="gbtn" data-act="gsearch" aria-label="جستجو">${ic('search')}</button><button class="gbtn" data-act="notifs" aria-label="اعلان‌ها">${ic('bell')}${unread()?'<i class="badge"></i>':''}</button></div>
  <div class="scroll"><div class="stagger">
    <div class="kgrid">${kpiSet(td,yd)}</div>
    ${qaH()}
    ${(hc=>`<div class="sec chsec"><div class="h2">روند سفارش‌ها</div><div class="chctl">${hrSegH()}${hTogH()}</div></div><div class="chsub muted small">${hc.sub}</div>
    ${hc.vals.some(v=>v)?chartH(hc.vals,{type:UI.ht,hi:hc.vals.length-1,labels:hc.labels,step:hc.step,metric:'rev'}):`<div class="pad muted small" style="padding-block:28px;text-align:center">در ${fa(hc.n)} روز اخیر سفارشی ثبت نشده.</div>`}`)(homeChart())}
    <div class="sec"><div class="h2">سهم کانال‌ها</div><span class="muted small">۷ روز اخیر</span></div><div class="pad">${pieH(t0-6*DAY,{compact:true})}</div>
    <div class="sec"><div class="h2">موجودی کم</div>${low.length>3?`<button class="link" data-act="lowStock">همه ${fa(low.length)}${ic('chevL')}</button>`:''}</div><div class="pad">${lowH(3)}${low.length?`<button class="btn gray sm wfull" data-act="lowStock">${ic('inbox')}به‌روزرسانی موجودی</button>`:''}</div>
    <div class="sec"><div class="h2">همگام‌سازی کانال‌ها</div></div><div class="pad">${syncH()}</div>
    <div class="sec"><div class="h2">پرفروش‌ها</div><span class="muted small">۳۰ روز اخیر</span></div><div class="pad">${best5H()}</div>
    <div class="sec"><div class="h2">سفارش‌های اخیر ${unseenPill()}</div></div>
    <div class="list">${recent.length?recent.map(saleRow).join(''):emptyV('bag','هنوز سفارشی ثبت نشده','اولین سفارش را ثبت کنید تا اینجا ببینید.','ثبت سفارش','sale')}</div>
  </div></div>`;}
function homeW(){const now=Date.now(),t0=sod(now);const td=sumRange(t0,now+1),yd=sumRange(t0-DAY,now-DAY+1),w7=sumRange(t0-6*DAY,now+1),p7=sumRange(t0-13*DAY,t0-6*DAY);const vals=series(7,'rev');const d=desk();const low=lowStock();const recent=S.sales.slice(0,6);
  const hc=homeChart();const chart=`<div class="wcard g2">${wch(hc.title,hc.sub,`<div class="chctl">${hrSegH()}${hTogH()}</div>`)}${hc.vals.some(v=>v)?chartH(hc.vals,{type:UI.ht,hi:hc.vals.length-1,labels:hc.labels,step:hc.step,metric:'rev',wide:true,h:d?220:190}):`<div class="wnote">${ic('chart')}در ${fa(hc.n)} روز اخیر سفارشی ثبت نشده.</div>`}</div>`;
  return `<div class="wpage"><div class="wcol">${wideHdr('داشبورد',`<button class="shopsw" data-act="storeSw" aria-label="تغییر فروشگاه">${esc(S.user.shop)}${ic('chevD')}</button><i class="bsep"></i>${dayFull(Date.now())} ${jLabel(Date.now())}`)}<div class="scroll"><div class="wwrap stagger">
    <div class="kgrid k4">${kpiSet(td,yd)}</div>
    <div class="hg3">${chart}<div class="wcard w340">${wch('سهم کانال‌ها','۷ روز اخیر')}${pieH(t0-6*DAY)}</div></div>
    <div class="hg3 r2"><div class="wcard">${wch('موجودی کم',low.length?fa(low.length)+' تنوع':'',low.length>4?allLink('lowStock'):'')}${lowH(4)}${low.length?`<button class="btn gray sm" data-act="lowStock">${ic('inbox')}به‌روزرسانی موجودی</button>`:''}</div>
      <div class="wcard">${wch('پرفروش‌ها','۳۰ روز اخیر')}${best5H()}</div>
      <div class="wcard">${wch('همگام‌سازی کانال‌ها',pendingCount()?fa(pendingCount())+' محصول آماده ارسال':'همه به‌روزند')}${syncH()}</div></div>
    <div class="wcard">${wch(`سفارش‌های اخیر ${unseenPill()}`,`امروز · ${fa(td.n)} سفارش`,allLink('sales','همه سفارش‌ها'))}${recent.length?(d?`<div class="tbl stbl">${salesHead()}${salesRowsT(recent)}</div>`:`<div class="list flush">${recent.map(saleRow).join('')}</div>`):emptyV('bag','هنوز سفارشی ثبت نشده','اولین سفارش را ثبت کنید.','ثبت سفارش','sale')}</div>
  </div></div></div></div>`;}
TABS.home=p=>wide()?homeW(p):homeM(p);TABS.home.after=el=>kpiCount(el);

/* ---------- سفارش‌ها: a 30-day card (opens the report), one search, a status control and a channel filter ---------- */
/* ---------- Jalali dates (for the range picker) ---------- */
function g2j(gy,gm,gd){const g_d_m=[0,31,59,90,120,151,181,212,243,273,304,334];let jy=(gy<=1600)?0:979;gy-=(gy<=1600)?621:1600;const gy2=(gm>2)?(gy+1):gy;let days=(365*gy)+Math.floor((gy2+3)/4)-Math.floor((gy2+99)/100)+Math.floor((gy2+399)/400)-80+gd+g_d_m[gm-1];jy+=33*Math.floor(days/12053);days%=12053;jy+=4*Math.floor(days/1461);days%=1461;if(days>365){jy+=Math.floor((days-1)/365);days=(days-1)%365;}const jm=(days<186)?1+Math.floor(days/31):7+Math.floor((days-186)/30);const jd=1+((days<186)?(days%31):((days-186)%30));return [jy,jm,jd];}
function j2g(jy,jm,jd){let gy=(jy<=979)?621:1600;jy-=(jy<=979)?0:979;let days=(365*jy)+(Math.floor(jy/33)*8)+Math.floor(((jy%33)+3)/4)+78+jd+((jm<7)?(jm-1)*31:((jm-7)*30)+186);gy+=400*Math.floor(days/146097);days%=146097;if(days>36524){gy+=100*Math.floor(--days/36524);days%=36524;if(days>=365)days++;}gy+=4*Math.floor(days/1461);days%=1461;if(days>365){gy+=Math.floor((days-1)/365);days=(days-1)%365;}let gd=days+1;const sal=[0,31,((gy%4===0&&gy%100!==0)||(gy%400===0))?29:28,31,30,31,30,31,31,30,31,30,31];let gm;for(gm=0;gm<13&&gd>sal[gm];gm++)gd-=sal[gm];return [gy,gm,gd];}
const JM=['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'];
const jOf=t=>{const d=new Date(t);return g2j(d.getFullYear(),d.getMonth()+1,d.getDate());};
const tOfJ=(jy,jm,jd)=>{const [y,m,d]=j2g(jy,jm,jd);return new Date(y,m-1,d).getTime();};
const jMonthLen=(jy,jm)=>jm<=6?31:jm<=11?30:Math.round((tOfJ(jm===12?jy+1:jy,1,1)-tOfJ(jy,12,1))/DAY);
const jLabel=(t,withYear)=>{const [y,m,d]=jOf(t);return `${fa(d)} ${JM[m-1]}${withYear?' '+fa(y):''}`;};
/* a range is {p:'today'|'yesterday'|'7'|'30'|'month'|'all'|'custom', f, t} */
function rangeOf(r){const t0=sod(Date.now());switch(r.p){case 'yesterday':return [t0-DAY,t0];case '7':return [t0-6*DAY,t0+DAY];case '30':return [t0-29*DAY,t0+DAY];
  case 'month':{const [y,m]=jOf(t0);return [tOfJ(y,m,1),t0+DAY];}case 'all':return [0,t0+DAY];case 'custom':return [r.f,r.t+DAY];default:return [t0,t0+DAY];}}
function rangeLabel(r){if(r.p==='custom')return r.f===r.t?jLabel(r.f):`${jLabel(r.f)} تا ${jLabel(r.t)}`;return {today:'امروز',yesterday:'دیروز','7':'۷ روز اخیر','30':'۳۰ روز اخیر',month:'این ماه',all:'همه تاریخ‌ها'}[r.p];}

/* ---------- date range picker: presets + a Jalali calendar (sheet on phones, dialog on bigger screens) ---------- */
A.range=key=>{const r=UI[key];const [f,t]=rangeOf(r);const to=sod(t-1),from=r.p==='all'?to-29*DAY:sod(f);const [vy,vm]=jOf(to);
  UI.dp={key,f:from,t:to,vy,vm,stage:0,p:r.p};const sh=sheet('بازه زمانی',dpBody,{right:'اعمال',onRight:()=>{const d=UI.dp;UI[key]=d.p==='custom'?{p:'custom',f:d.f,t:d.t}:{p:d.p};if(key==='sr'&&UI.sst===1&&!salesBase().some(isNew))UI.sst=0;haptic();refresh();}});sh.el.classList.add('dpsheet');};
function dpBody(){const d=UI.dp;const today=sod(Date.now());const len=jMonthLen(d.vy,d.vm);const first=tOfJ(d.vy,d.vm,1);const lead=(new Date(first).getDay()+1)%7;
  const pres=[['today','امروز'],['yesterday','دیروز'],['7','۷ روز'],['30','۳۰ روز'],['month','این ماه'],['all','همه']];const pon=k=>d.future?d.pk===k:d.p===k;
  const cells=[];for(let i=0;i<lead;i++)cells.push('<span></span>');
  for(let day=1;day<=len;day++){const t=tOfJ(d.vy,d.vm,day);const fut=d.future?t<today:t>today;const inR=d.p!=='all'&&t>=d.f&&t<=d.t;const edge=d.p!=='all'&&(t===d.f||t===d.t);
    cells.push(`<button class="dpd ${inR?'in':''} ${edge?'edge':''} ${inR&&t===d.f?'f':''} ${inR&&t===d.t?'t':''} ${t===today?'now':''}" ${fut?'disabled':''} data-act="dpDay|${t}">${fa(day)}</button>`);}
  const nextOff=!d.future&&tOfJ(d.vm===12?d.vy+1:d.vy,d.vm===12?1:d.vm+1,1)>today;const prevOff=d.future&&tOfJ(d.vy,d.vm,1)<=today;
  if(d.future)pres.splice(0,pres.length,['f3','۳ روز'],['f7','۷ روز'],['f14','۱۴ روز'],['f30','۳۰ روز'],['fm','تا آخر ماه']);
  return `<div class="dp"><div class="chips wrap dpp">${pres.map(([k,l])=>`<button class="chip ${pon(k)?'on':''}" data-act="dpPre|${k}">${l}</button>`).join('')}</div>
  <div class="dpft"><button class="${d.stage===0?'on':''}" data-act="dpStage|0"><span>از</span><b>${d.p==='all'?'اولین سفارش':jLabel(d.f,true)}</b></button><i>${ic('chevL')}</i><button class="${d.stage===1?'on':''}" data-act="dpStage|1"><span>تا</span><b>${jLabel(d.t,true)}</b></button></div>
  <div class="dph"><button class="gbtn sm" data-act="dpMon|-1" aria-label="ماه قبل" ${prevOff?'disabled':''}>${ic('chevR')}</button><b>${JM[d.vm-1]} ${fa(d.vy)}</b><button class="gbtn sm" data-act="dpMon|1" aria-label="ماه بعد" ${nextOff?'disabled':''}>${ic('chevL')}</button></div>
  <div class="dpw">${['ش','ی','د','س','چ','پ','ج'].map(x=>`<span>${x}</span>`).join('')}</div><div class="dpg">${cells.join('')}</div>
  <p class="dpnote">${d.stage===0?'روز شروع را بزنید':'روز پایان را بزنید'}</p></div>`;}
A.dpPre=k=>{const d=UI.dp;if(k[0]==='f'){const t0=sod(Date.now());d.p='custom';d.f=t0;if(k==='fm'){const [y,m]=jOf(t0);d.t=tOfJ(y,m,jMonthLen(y,m));}else d.t=t0+(+k.slice(1)-1)*DAY;[d.vy,d.vm]=jOf(d.f);d.stage=0;d.pk=k;haptic();UI.overlay&&UI.overlay.render();return;}d.p=k;const [f,t]=rangeOf({p:k});d.t=sod(t-1);d.f=k==='all'?d.t-29*DAY:sod(f);[d.vy,d.vm]=jOf(d.t);d.stage=0;haptic();UI.overlay&&UI.overlay.render();};
A.dpStage=s=>{UI.dp.stage=+s;UI.overlay&&UI.overlay.render();};
A.dpMon=dd=>{const d=UI.dp;let m=d.vm+(+dd),y=d.vy;if(m<1){m=12;y--;}if(m>12){m=1;y++;}d.vy=y;d.vm=m;UI.overlay&&UI.overlay.render();};
A.dpDay=t=>{const d=UI.dp;t=+t;d.pk='';if(d.p==='all'){d.f=t;d.t=t;}d.p='custom';if(d.stage===0){d.f=t;if(d.t<t)d.t=t;d.stage=1;}else{if(t<d.f)d.f=t;else d.t=t;d.stage=0;}haptic();UI.overlay&&UI.overlay.render();};

/* ---------- channel filter: several at once ---------- */
const salesChs=()=>{const seen=new Set(S.sales.map(s=>s.channel));return [...new Set(['store',...manualCh().filter(c=>c!=='other'),...connectedCh(),...seen])].filter(c=>SCH[c]||OCH[c]);};
A.chFilter=()=>{UI._chs=[...UI.sch];sheet('کانال فروش',chfBody,{right:'اعمال',onRight:()=>{UI.sch=[...UI._chs];if(UI.sst===1&&!salesBase().some(isNew))UI.sst=0;haptic();refresh();}});};
function chfBody(){const sel=UI._chs;return `<div class="pad"><div class="glist"><button class="li" data-act="chfAll"><span class="tile">${ic('grid')}</span><div class="grow t1">همه کانال‌ها</div><span class="ckb ${!sel.length?'on':''}">${ic('check')}</span></button>${salesChs().map(c=>`<button class="li" data-act="chfTog|${c}">${chB(c,32)}<div class="grow t1">${(SCH[c]||SCH.other).name}</div><span class="ckb ${sel.includes(c)?'on':''}">${ic('check')}</span></button>`).join('')}</div><p class="muted small center mt12">می‌توانید چند کانال را با هم انتخاب کنید.</p></div>`;}
A.chfAll=()=>{UI._chs=[];UI.overlay&&UI.overlay.render();};
A.chfTog=c=>{const s=UI._chs;const i=s.indexOf(c);if(i>=0)s.splice(i,1);else s.push(c);haptic();UI.overlay&&UI.overlay.render();};
const chfLabel=()=>!UI.sch.length?'همه کانال‌ها':UI.sch.length===1?(SCH[UI.sch[0]]||SCH.other).name:`${fa(UI.sch.length)} کانال`;

/* ---------- سفارش‌ها: today by default; date + channel + status; the 30-day card opens the report ---------- */
Object.assign(UI,{sst:UI.sst||0,sq2:UI.sq2||'',sr:UI.sr||{p:'30'},sch:UI.sch||[]});
function sparkSvg(vals,w=96,h=34){const mx=Math.max(...vals,1),n=vals.length;const pts=vals.map((v,i)=>[(w-(i/(n-1))*w).toFixed(1),(h-2-(v/mx)*(h-6)).toFixed(1)]);return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>`;}
function insightH(){const now=Date.now(),t0=sod(now);const cur=sumRange(t0-29*DAY,now+1),prev=sumRange(t0-59*DAY,t0-29*DAY);
  return `<button class="insight" data-act="report"><div class="grow"><span class="il">۳۰ روز گذشته</span><div class="iv"><b class="num">${cmpNum(cur.rev,cmpScale(cur.rev))}</b><small>${cmpUnit(cmpScale(cur.rev))}</small></div><span class="small">${delta(cur.rev,prev.rev,'نسبت به ۳۰ روز قبل')} · ${fa(cur.n)} سفارش</span></div><span class="spark">${sparkSvg(series(30,'rev'))}</span><span class="ilink">گزارش${ic('chevL')}</span></button>`;}
/* search looks through every date (a sale number from last month should still be found) */
function salesBase(){const q=(UI.sq2||'').trim();let l=S.sales;if(!q){const [f,t]=rangeOf(UI.sr);l=l.filter(s=>s.t>=f&&s.t<t);}
  if(UI.sch.length)l=l.filter(s=>UI.sch.includes(s.channel));
  if(q){const n=q.replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d));l=l.filter(s=>String(s.no).includes(n)||(s.buyer||'').includes(q)||(s.cust&&((s.cust.phone||'').includes(q)))||s.items.some(i=>{const p=P_(i.pid);return p&&p.name.includes(q);}));}
  return l;}
function salesFiltered(){let l=salesBase();if(UI.sst===1)l=l.filter(isNew);if(UI.sst===2)l=l.filter(s=>s.status!=='done');return l;}
salesListH=function(){const l=salesFiltered();const q=(UI.sq2||'').trim();const un=l.filter(isNew).length;
  if(!S.sales.length)return emptyV('bag','هنوز سفارشی ندارید','سفارش حضوری یا آنلاین را ثبت کنید تا اینجا ببینید.','ثبت سفارش','sale');
  const done=l.filter(s=>s.status==='done');const tot=done.reduce((a,s)=>a+saleTotal(s),0);
  const sum=`<div class="ssum2"><span>${q?'نتیجه جستجو در همه تاریخ‌ها':rangeLabel(UI.sr)}${UI.sch.length?' · '+chfLabel():''}</span><b class="num">${fa(l.length)} سفارش${UI.sst!==2&&done.length?'<i class="bsep"></i>'+toman(tot):''}</b>${UI.sst===1&&un?`<button class="textbtn" data-act="seenAll">همه را بررسی‌شده کن</button>`:''}</div>`;
  const outUn=UI.sst===1&&!q&&UI.sr.p!=='all'?S.sales.filter(s=>isNew(s)&&(!UI.sch.length||UI.sch.includes(s.channel))).length-un:0;
  const note=outUn>0?`<button class="snote" data-act="unAll">${ic('bell')}<span class="grow">${fa(outUn)} سفارش بررسی‌نشده در روزهای دیگر هم هست</span><b>نمایش همه</b></button>`:'';
  if(note&&!l.length)return sum+note;
  if(!l.length)return sum+(q?emptyV('search','سفارشی پیدا نشد','شماره سفارش، نام کالا، خریدار یا شماره موبایل را دوباره بنویسید.')
    :emptyV(UI.sst===1?'checkc':'calendar',UI.sst===1?'سفارش بررسی‌نشده‌ای نیست':UI.sst===2?'سفارش لغوشده‌ای نیست':`${rangeLabel(UI.sr)} سفارشی نیست`,'بازه یا کانال دیگری را انتخاب کنید.','تغییر بازه','range|sr'));
  if(desk())return sum+note+salesTblH(l);
  const g={};l.forEach(s=>{const d=sod(s.t);(g[d]=g[d]||[]).push(s);});const multi=Object.keys(g).length>1;
  return sum+note+Object.entries(g).sort((a,b)=>b[0]-a[0]).map(([d,ss])=>{d=+d;const tot=ss.filter(s=>s.status==='done').reduce((a,s)=>a+saleTotal(s),0);
    return `${multi?`<div class="dayh"><div class="grow"><b>${dayLbl(d)}</b><span>${jLabel(d)}</span></div><span class="num">${fa(ss.length)} سفارش · ${toman(tot)}</span></div>`:''}<div class="list">${ss.map(saleRow).join('')}</div>`;}).join('');};
const stSegH=()=>{const un=salesBase().filter(isNew).length;return seg(['همه',`بررسی‌نشده${un?' '+fa(un):''}`,'لغوشده'],UI.sst,'sst');};
const sfH=()=>{const rOn=UI.sr.p!=='30',cOn=UI.sch.length>0;
  if(!wide())return `<div class="sfrow sfm"><div class="grow">${stSegH()}</div><button class="fib ${rOn?'on':''}" data-act="range|sr" aria-label="بازه زمانی: ${rangeLabel(UI.sr)}" title="${rangeLabel(UI.sr)}">${ic('calendar')}</button><button class="fib ${cOn?'on':''}" data-act="chFilter" aria-label="کانال فروش: ${chfLabel()}" title="${chfLabel()}">${UI.sch.length===1?chB(UI.sch[0],22):ic('store')}${UI.sch.length>1?`<i class="fibn num">${fa(UI.sch.length)}</i>`:''}</button></div>`;
  return `<div class="sbarf"><button class="chip fchip ${rOn?'on':''}" data-act="range|sr" aria-label="بازه زمانی">${ic('calendar')}<span>${rangeLabel(UI.sr)}</span>${ic('chevD')}</button><button class="chip fchip ${cOn?'on':''}" data-act="chFilter" aria-label="کانال فروش">${UI.sch.length===1?chB(UI.sch[0],20):ic('store')}<span>${chfLabel()}</span>${ic('chevD')}</button><div class="sfseg">${stSegH()}</div></div>`;};
const srchH=()=>`<div class="srow2"><label class="search">${ic('search')}<input data-on="sq2" placeholder="شماره سفارش، کالا، خریدار یا موبایل" value="${esc(UI.sq2)}" enterkeyhint="search">${UI.sq2?`<button data-act="sqClear" aria-label="پاک کردن">${ic('x')}</button>`:''}</label></div>`;
TABS.sales=p=>wide()?`<div class="wpage"><div class="wcol">${wideHdr('سفارش‌ها',`امروز ${fa(S.sales.filter(s=>s.status==='done'&&s.t>=sod(Date.now())).length)} سفارش${unseen().length?' · '+fa(unseen().length)+' بررسی‌نشده':''}`,[],{noSearch:true})}<div class="wtool">${srchH()}${sfH()}</div><div class="scroll" id="sll"><div class="wwrap">${insightH()}${salesListH()}</div></div></div></div>`
  :`${rootHdr('سفارش‌ها',[])}${srchH()}${sfH()}<div class="scroll" id="sll">${insightH()}${salesListH()}</div>`;
const sllRefresh=()=>{const l=$('#sll');if(!l)return refresh();l.innerHTML=wide()?`<div class="wwrap">${insightH()}${salesListH()}</div>`:insightH()+salesListH();};
ON.sq2=(v,t)=>{const had=!!(UI.sq2||'').trim();UI.sq2=v;if(had!==!!v.trim()){refresh();requestAnimationFrame(()=>{const i=$$('input[data-on="sq2"]').find(e=>e.offsetParent);if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length);}});}else sllRefresh();};
A.sqClear=()=>{UI.sq2='';refresh();};
A.unAll=()=>{UI.sr={p:'all'};haptic();refresh();};
A.sst=i=>{UI.sst=+i;haptic();refresh();};
A.seenAll=()=>{S.sales.forEach(s=>{if(s.seen===false)s.seen=true;});save();if(UI.sst===1)UI.sst=0;refresh();toast('همه سفارش‌ها بررسی‌شده شدند');};
A.newOrders=()=>{UI.sst=1;UI.sr={p:'all'};UI.sch=[];UI.sq2='';switchTab('sales');};
A.sales=()=>{if(UI.tab==='sales'&&!UI.stack.length){refresh();return;}switchTab('sales');};
A.salesCancelled=()=>{UI.sst=2;UI.sr={p:'30'};UI.sch=[];switchTab('sales');};

/* ---------- گزارش (from the 30-day card) ---------- */
UI.rpd=30;UI.rm=UI.rm||'rev';
A.report=()=>push(ReportScreen,{});
A.rpd=d=>{UI.rpd=+d;refresh();};
function catBreak(from){const by={};let tot=0;S.sales.forEach(s=>{if(s.status!=='done'||s.t<from)return;s.items.forEach(i=>{const p=P_(i.pid);let c=p&&catById(p.cat);while(c&&c.parent)c=catById(c.parent);const k=c?c.id:'none';const r=i.qty*i.price;by[k]=(by[k]||0)+r;tot+=r;});});return Object.entries(by).sort((a,b)=>b[1]-a[1]).map(([k,v])=>({k,name:k==='none'?'بدون دسته':catById(k).name,v,p:tot?v/tot:0}));}
function weekdayBreak(from){const a=Array(7).fill(0);S.sales.forEach(s=>{if(s.status!=='done'||s.t<from)return;a[(new Date(s.t).getDay()+1)%7]+=saleTotal(s);});return a;} // 0 = شنبه
function ReportScreen(){const days=UI.rpd;const now=Date.now(),from=sod(now)-(days-1)*DAY,pf=from-days*DAY;const cur=sumRange(from,now+1),prev=sumRange(pf,from);const vals=series(days,UI.rm);
  const lab={7:'۷ روز اخیر',30:'۳۰ روز اخیر',90:'۹۰ روز اخیر'}[days];const sc=cmpScale(cur.rev);const d=wide();
  const labels=days<=7?dayLabels(7):vals.map((_,i)=>{const t=chartDayT(days,i);return i%(days>30?15:5)===0?fa(new Date(t).getDate()):'';});
  const head=`<div class="rhero"><span class="muted small">مبلغ سفارش‌ها · ${lab}</span><div class="rbig"><b class="num">${cmpNum(cur.rev,sc)}</b><small>${cmpUnit(sc)}</small></div><div class="small" style="font-weight:600">${delta(cur.rev,prev.rev,'نسبت به '+lab.replace('اخیر','قبل'))}</div></div>`;
  const k=`<div class="kgrid ${d?'k4':''}">${kpiCard({tint:'green',icon:'up',label:'سود خالص',val:cur.pr,b:prev.pr})}${kpiCard({tint:'violet',icon:'doc',label:'تعداد سفارش',val:cur.n,b:prev.n,isMoney:false,unit:'سفارش'})}${kpiCard({tint:'orange',icon:'tag',label:'میانگین هر سفارش',val:cur.avg,b:prev.avg})}${kpiCard({tint:'teal',icon:'box',label:'کالای فروخته‌شده',val:cur.q,b:prev.q,isMoney:false,unit:'عدد'})}</div>`;
  const chart=`<div class="wcard">${wch(UI.rm==='rev'?'مبلغ سفارش‌ها هر روز':'تعداد سفارش هر روز',lab,`<div style="width:150px">${seg(['مبلغ','تعداد'],UI.rm==='rev'?0:1,'rm')}</div>`)}${chartH(vals,{type:'line',hi:days-1,labels,metric:UI.rm==='rev'?'rev':'orders',wide:true,h:d?230:180})}</div>`;
  const sh=chShares(from);const chs=`<div class="wcard">${wch('سفارش به تفکیک کانال',lab)}${pieH(from,{key:'rep'})}<div class="list flush rch">${sh.list.map(x=>`<div class="li">${chB(x.c,30)}<div class="grow"><div class="t1">${(SCH[x.c]||SCH.other).name}</div><div class="t2">${fa(x.n)} سفارش</div></div><span class="val num">${toman(x.v)}</span></div>`).join('')}</div></div>`;
  const cb=catBreak(from);const cats=`<div class="wcard">${wch('سفارش به تفکیک دسته',lab)}<div class="hbars">${cb.map(x=>`<div class="hb"><span class="hn">${esc(x.name)}</span><div class="ht"><i style="width:${Math.max(3,Math.round(x.p*100))}%"></i></div><b class="num">${fa(Math.round(x.p*100))}٪</b></div>`).join('')||`<div class="wnote">در این بازه سفارشی نبود.</div>`}</div></div>`;
  const wd=weekdayBreak(from);const wmx=Math.max(...wd,1);const wi=wd.indexOf(Math.max(...wd));const wdays=['شنبه','یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه'];
  const week=`<div class="wcard">${wch('روزهای پرفروش هفته',`بیشترین سفارش: ${wdays[wi]}`)}<div class="wbars">${wd.map((v,i)=>`<div class="wb"><div class="wt"><i class="${i===wi?'hi':''}" style="height:${Math.max(4,Math.round(v/wmx*100))}%"></i></div><span>${wdays[i][0]}</span></div>`).join('')}</div></div>`;
  const tops=(()=>{const byP={};S.sales.forEach(s=>{if(s.status!=='done'||s.t<from)return;s.items.forEach(i=>{const o=byP[i.pid]=byP[i.pid]||{q:0,r:0};o.q+=i.qty;o.r+=i.qty*i.price;});});return Object.entries(byP).sort((a,b)=>b[1].r-a[1].r).slice(0,8);})();
  const best=`<div class="wcard">${wch('محصولات پرفروش',lab+' · بر اساس مبلغ')}<div class="list flush">${tops.map(([pid,o],i)=>{const p=P_(pid);return `<button class="li" data-act="product|${pid}"><span class="rank ${i===0?'r1':''}">${fa(i+1)}</span>${thumbH(p,40)}<div class="grow"><div class="t1">${esc(p?p.name:'محصول حذف‌شده')}</div><div class="t2">${fa(o.q)} عدد</div></div><span class="val num">${toman(o.r)}</span></button>`;}).join('')}</div></div>`;
  const canc=cur.c?`<button class="wcard rowcard" data-act="salesCancelled"><span class="tile">${ic('xc')}</span><span class="grow"><b>${fa(cur.c)} سفارش لغو شد</b><span class="muted small">در ${lab}</span></span>${ic('chevL','chev')}</button>`:'';
  const chips=chipsRow(['۷ روز','۳۰ روز','۹۰ روز'],[7,30,90].indexOf(days),'rpdi');
  if(d)return `<div class="wpage"><div class="wcol"><div class="wnav"><button class="gbtn" data-act="back" aria-label="بازگشت">${ic('chevR')}</button><div class="wt"><span class="crumb">سفارش‌ها</span><h1>گزارش</h1></div><span class="grow"></span>${chips}</div><div class="scroll"><div class="wwrap stagger">
    <div class="wrow"><div class="wcard w340">${head}</div><div class="g2">${k}</div></div>${chart}<div class="wrow eq">${chs}<div class="stack" style="gap:20px">${cats}${week}</div></div>${best}${canc}</div></div></div></div>`;
  return `${navBar('گزارش')}<div class="rchips">${chips}</div><div class="scroll no-tab"><div class="rstack stagger">${head}${k}${chart}${chs}${cats}${week}${best}${canc}</div></div>`;}
ReportScreen.after=el=>kpiCount(el);
A.rpdi=i=>{UI.rpd=[7,30,90][+i];refresh();};

/* ---------- محصولات: top-level category tabs with subcategory chips ---------- */
UI.pcat='';UI.psub='';
filteredProducts=function(){let ps=S.products.slice();const q=UI.pq.trim();const cid=catById(UI.psub2)?UI.psub2:catById(UI.psub)?UI.psub:catById(UI.pcat)?UI.pcat:'';
  if(cid)ps=ps.filter(p=>inCat(p,cid));
  if(q)ps=ps.filter(p=>p.name.includes(q)||p.variants.some(v=>v.sku.toLowerCase().includes(q.toLowerCase())||v.barcode.includes(q)));
  if(UI.pstock===1)ps=ps.filter(p=>p.variants.every(v=>!isLow(p,v)));if(UI.pstock===2)ps=ps.filter(p=>p.variants.some(v=>v.stock>0&&isLow(p,v)));if(UI.pstock===3)ps=ps.filter(p=>p.variants.some(v=>v.stock<=0));
  if(UI.pch)ps=ps.filter(p=>p.ch[UI.pch]&&p.ch[UI.pch].on);
  const sold=id=>S.sales.filter(s=>s.status==='done').reduce((a,s)=>a+s.items.filter(i=>i.pid===id).reduce((b,i)=>b+i.qty,0),0);
  const so=[(a,b)=>b.created-a.created,(a,b)=>sold(b.id)-sold(a.id),(a,b)=>a.price-b.price,(a,b)=>b.price-a.price,(a,b)=>totalStock(a)-totalStock(b)][UI.psort];return ps.sort(so);};
const catTabsH=()=>{const sel=catById(UI.pcat)&&!catById(UI.pcat).parent?UI.pcat:'';const subs=sel?subCats(sel):[];
  return `<div class="utabs ${wide()?'wtabs':''}"><button class="${!sel?'on':''}" data-act="pcat2|">همه</button>${topCats().map(c=>`<button class="${sel===c.id?'on':''}" data-act="pcat2|${c.id}">${esc(c.name)}</button>`).join('')}<button class="ucatm" data-act="cats" aria-label="مدیریت دسته‌ها و زیردسته‌ها" title="ساخت و ویرایش دسته‌ها و زیردسته‌ها">${ic('settings')}<span>مدیریت دسته‌ها</span></button></div>${subs.length?`<div class="chips subchips">${['',...subs.map(c=>c.id)].map(id=>`<button class="chip ${(UI.psub||'')===id?'on':''}" data-act="psub|${id}">${id?esc(catById(id).name)+(catById(id).pub?'':' <small class="mine">من</small>'):'همه'}</button>`).join('')}</div>`:''}${(s2=>s2.length?`<div class="chips subchips sub2"><span class="sub2l">${esc(catById(UI.psub).name)}:</span>${['',...s2.map(c=>c.id)].map(id=>`<button class="chip sm ${(UI.psub2||'')===id?'on':''}" data-act="psub2|${id}">${id?esc(catById(id).name)+(catById(id).pub?'':' <small class="mine">من</small>'):'همه'}</button>`).join('')}</div>`:'')(UI.psub&&catById(UI.psub)?subCats(UI.psub):[])}`;};
A.pcat2=id=>{UI.pcat=id||'';UI.psub='';UI.psub2='';refresh();};A.psub=id=>{UI.psub=id||'';UI.psub2='';refresh();};A.psub2=id=>{UI.psub2=id||'';refresh();};A.pcat=i=>{UI.pcat='';UI.psub='';UI.psub2='';refresh();};
const pStatus=(p,pend)=>{const ts=totalStock(p);const out=p.variants.filter(v=>v.stock<=0).length;const low=p.variants.filter(v=>v.stock>0&&isLow(p,v)).length;
  return pend.has(p.id)?'<span class="spill acc">پیش‌نویس</span>':ts<=0?'<span class="spill err">ناموجود</span>':out?`<span class="spill warn">${fa(out)} تنوع تمام</span>`:low?'<span class="spill warn">رو به اتمام</span>':'<span class="spill ok">موجود</span>';};
plistH=function(){const ps=filteredProducts();const pend=new Set(pendingAll().map(x=>x.p.id));
  if(!S.products.length)return emptyV('box','هنوز محصولی ندارید','اولین محصول را اضافه کنید؛ بعد می‌توانید آن را به همه کانال‌ها بفرستید.','افزودن محصول','addProduct');
  if(!ps.length)return emptyV('search','چیزی پیدا نشد',UI.pq?`برای «${esc(UI.pq)}» محصولی نداریم. املای دیگری را امتحان کنید.`:'با این فیلترها محصولی نیست.',null,null,'',UI.pq?'پاک کردن جستجو':'حذف فیلترها','pclear');
  if(desk())return plistWide(ps,pend);
  if(UI.pview==='variants')return `<div class="list stagger">${ps.flatMap(p=>p.variants.map(v=>`<button class="li" data-act="product|${p.id}">${thumbH(p,44)}<div class="grow"><div class="t1">${esc(p.name)}</div><div class="t2">${esc(vLabel(v))} · <span class="ltr">${v.sku}</span></div></div>${stBadge2(p,v)}</button>`)).join('')}</div>`;
  return `${discBanH()}<div class="list stagger">${ps.map(p=>{const ts=totalStock(p);const out=p.variants.filter(v=>v.stock<=0).length;const many=new Set(p.variants.map(v=>vBase(p,v))).size>1;
    const dd=discBest(p);return `<button class="li" data-act="product|${p.id}">${thumbH(p)}<div class="grow"><div class="t1">${esc(p.name)}</div><div class="t2">${p.variants.length>1?fa(p.variants.length)+' تنوع · ':''}${fa(ts)} عدد${pend.has(p.id)?' · <span class="draft">پیش‌نویس</span>':''}</div></div><div class="pl-r"><div class="price num">${many?'<small>از </small>':''}${money(p.price)}</div>${ts<=0?'<span class="st err">ناموجود</span>':out?`<span class="st warn">${fa(out)} تنوع تمام</span>`:''}</div></button>`;}).join('')}</div>`;};
plistWide=function(ps,pend){const chs=p=>[...connectedCh().filter(c=>p.ch[c]&&p.ch[c].on),'store'].map(c=>chB(c,24)).join('');
  if(UI.pview==='variants')return `<div class="wcard tblcard"><div class="tbl vtbl"><div class="tr th"><span>کالا</span><span>کد کالا (SKU)</span><span>بارکد</span><span>قیمت پایه</span><span>موجودی</span></div>${ps.flatMap(p=>p.variants.map(v=>`<button class="tr" data-act="product|${p.id}"><span class="tcp">${thumbH(p,36)}<span class="grow"><b>${esc(p.name)}</b><small>${esc(vLabel(v))}</small></span></span><span class="ltr muted" style="text-align:right">${esc(v.sku)}</span><span class="num muted">${fa(v.barcode)}</span><span class="num">${money(vBase(p,v))}</span><span>${stBadge2(p,v)}</span></button>`)).join('')}</div></div>`;
  return `${discBanH()}<div class="wcard tblcard"><div class="tbl ptbl"><div class="tr th"><span>محصول</span><span>تنوع</span><span>موجودی</span><span>قیمت پایه</span><span>کانال‌ها</span><span>وضعیت</span></div>${ps.map(p=>{const many=new Set(p.variants.map(v=>vBase(p,v))).size>1;
    return `<button class="tr" data-act="product|${p.id}"><span class="tcp">${thumbH(p,44)}<span class="grow"><b>${esc(p.name)}</b><small>${esc(catPath(p.cat))}</small></span></span><span class="num">${fa(p.variants.length)}</span><span class="num">${fa(totalStock(p))} عدد</span><span class="num tpr">${many?'<small class="muted">از</small>':''}<b>${money(p.price)}</b></span><span class="tbadges">${chs(p)}</span><span>${pStatus(p,pend)}</span></button>`;}).join('')}</div></div>`;};
const pvtogH=()=>`<div class="vtog"><button class="${UI.pview==='merged'?'on':''}" data-act="pview|merged" aria-label="نمای محصول‌ها" data-tip="نمای محصول‌ها: هر محصول یک ردیف، با تعداد تنوع، موجودی کل و قیمت پایه">${ic('list')}</button><button class="${UI.pview==='variants'?'on':''}" data-act="pview|variants" aria-label="نمای تنوع‌ها" data-tip="نمای تنوع‌ها: تنوع‌های هر محصول زیر آن، با کد کالا، بارکد، قیمت و موجودی همان تنوع">${ic('listtree')}</button></div>`;
const ptoolH=(nf)=>wide()?`<button class="chip" data-act="psortSheet">${ic('sort')}${SORTS[UI.psort]}</button><button class="chip ${nf?'on':''}" data-act="pfilter">${ic('filter')}فیلتر${nf?' · '+fa(nf):''}</button><span class="grow"></span>${pvtogH()}<button class="btn sm gray" data-act="discounts">${ic('pct')}تخفیف‌ها</button><button class="btn sm gray" data-act="stock">${ic('inbox')}به‌روزرسانی موجودی</button>`
  :`<button class="chip" data-act="psortSheet">${ic('sort')}${SORTS[UI.psort]}</button><button class="chip ${nf?'on':''}" data-act="pfilter">${ic('filter')}فیلتر${nf?' · '+fa(nf):''}</button><span class="grow"></span>${pvtogH()}`;
const psrchH=()=>`<label class="search">${ic('search')}<input data-on="psearch" placeholder="نام، کد کالا یا بارکد" value="${esc(UI.pq)}" enterkeyhint="search">${UI.pq?`<button data-act="pclear" aria-label="پاک کردن">${ic('x')}</button>`:''}</label>`;
TABS.products=()=>{const nf=(UI.pstock?1:0)+(UI.pch?1:0);const tv=S.products.reduce((a,p)=>a+p.variants.length,0);
  if(wide())return `<div class="wpage"><div class="wcol">${wideHdr('محصولات',`${fa(S.products.length)} محصول · ${fa(tv)} تنوع`,[['scan','scan']],{noSearch:true})}<div class="wtool">${psrchH()}${ptoolH(nf)}</div>${catTabsH()}<div class="scroll" id="plist">${plistH()}</div></div></div>`;
  return `${rootHdr('محصولات',[['pct','discounts'],['inbox','stock'],['scan','scan']])}${psrchH()}${catTabsH()}<div class="prtool">${ptoolH(nf)}</div><div class="scroll" id="plist">${plistH()}</div>`;};

/* ---------- product detail: colour tabs + size chips; base price per variant; stock update and history ---------- */
/* value details (optional): a colour code, measurements for a size, anything else as title + value */
const isColorAttr=a=>!!a&&/رنگ/.test(a.name);
const vDet=(p,i,val)=>{const a=p.attrs[i];return a&&a.det&&a.det[val]||null;};
const swH=(hex,cls='')=>hex?`<i class="sw ${cls}" style="background:${hex}"></i>`:'';
function varMenuH(p,v){if(p.variants.length<2||!p.attrs.length)return '';const a0=p.attrs[0];
  const tabs=`<div class="utabs vtabs" id="vtabs" role="tablist" aria-label="${esc(a0.name)}">${a0.values.map(val=>{const out=!p.variants.some(x=>x.opts[0]===val&&x.stock>0);const d=vDet(p,0,val);return `<button role="tab" aria-selected="${val===v.opts[0]}" class="${val===v.opts[0]?'on':''} ${out?'out':''}" data-act="vpick|${p.id}|0|${encodeURIComponent(val)}">${isColorAttr(a0)&&d?swH(d.hex):''}${esc(val)}</button>`;}).join('')}</div>`;
  const rest=p.attrs.slice(1).map((a,ii)=>{const i=ii+1;return `<div class="vchips"><span class="vl">${esc(a.name)}</span><div class="chips">${a.values.map(val=>{const ex=p.variants.find(x=>x.opts.every((o,k)=>k===i?o===val:o===v.opts[k]));const out=!ex||ex.stock<=0;const d=vDet(p,i,val);return `<button class="chip ${val===v.opts[i]?'on':''} ${out?'out':''}" data-act="vpick|${p.id}|${i}|${encodeURIComponent(val)}" ${out?'title="ناموجود"':''}>${isColorAttr(a)&&d?swH(d.hex):''}${esc(val)}</button>`;}).join('')}</div></div>`;}).join('');
  return `<div class="vmenu">${tabs}${rest}</div>`;}
const thTxt=(p,v)=>{const o=p.low;const t=lowTh(p,v);return `${o?'':'پیش‌فرض فروشگاه · '}${fa(t)} عدد${(o||{mode:S.settings.lowMode}).mode==='pct'?` (${fa((o||{val:S.settings.lowPct}).val)}٪)`:''}`;};
function vDetRows(p,v){return p.attrs.map((a,i)=>{const val=v.opts[i];const d=vDet(p,i,val);if(!d)return '';const parts=[];if(d.hex)parts.push(`${swH(d.hex,'sm')}<span class="ltr">${esc(d.hex.toUpperCase())}</span>`);(d.rows||[]).filter(r=>r[0]&&r[1]).forEach(r=>parts.push(`${esc(r[0])} ${esc(r[1])}`));
  if(!parts.length)return '';return li({title:`جزئیات ${esc(a.name)} ${esc(val)}`,sub:`<span class="vdv">${parts.join('<i class="ddot"></i>')}</span>`,act:`valDet|${p.id}|${i}|${encodeURIComponent(val)}`});}).join('');}
function vInfoH(p,v){const det=vDetRows(p,v);return `<div class="glist">
  ${li({title:'قیمت پایه',sub:[p.variants.length>1?'برای همین تنوع':'',curNote(p,v)].filter(Boolean).join(' · '),val:`<span class="num">${toman(vBase(p,v))}</span>`,act:`editVPrice|${p.id}|${v.id}`})}
  ${discRowH(p,v)}
  ${li({title:'موجودی انبار',val:`<span class="num" ${v.stock<=0?'style="color:var(--red)"':isLow(p,v)?'style="color:var(--orange)"':''}>${v.stock<=0?'تمام شد':fa(v.stock)+' عدد'}</span>`,act:`stock|${p.id}`})}
  ${li({title:'کد کالا (SKU)',val:`<span class="ltr">${esc(v.sku)}</span>`,act:'variants|'+p.id})}
  ${li({title:'بارکد',val:`<span class="num">${fa(v.barcode)}</span>`,act:`vBarcode|${p.id}|${v.id}`})}
  ${det||(p.attrs.length?li({title:'جزئیات تنوع',sub:'اختیاری؛ مثل کد رنگ یا اندازه‌ها',val:'<span class="lnk">افزودن</span>',act:`valDet|${p.id}|0|${encodeURIComponent(v.opts[0]||'')}`}):'')}
  ${li({title:'هشدار موجودی کم',sub:p.low?'مخصوص این محصول':'پیش‌فرض فروشگاه',val:`<span class="num">${fa(lowTh(p,v))} عدد</span>`,act:'lowSheet|'+p.id})}</div>`;}
/* the variant picks sit under the title and drive everything below (info, channel prices and stock); the rows fade in on change */
const vHintH=()=>`<div class="vslbl">${ic('swap')}<span>قیمت، موجودی و کانال‌های زیر برای تنوع انتخاب‌شده است</span></div>`;
const vStockBtn=p=>`<button class="btn gray wfull mt12" data-act="stock|${p.id}">${ic('inbox')}به‌روزرسانی موجودی</button>`;
const moveKind={in:['ورود کالا','inbox','green','+'],count:['شمارش انبار','countc','blue','='],out:['کسر از موجودی','outc','orange','−'],excel:['ورود از اکسل','file','violet','=']};
function movesH(list,{withP=false}={}){if(!list.length)return `<div class="wnote">${ic('history')}هنوز تغییری در موجودی ثبت نشده.</div>`;
  return `<div class="list flush">${list.map(m=>{const k=moveKind[m.kind];const p=P_(m.pid);const qty=m.lines.reduce((a,l)=>a+(m.kind==='count'||m.kind==='excel'?(l.after-l.before):m.kind==='out'?-l.qty:l.qty),0);
    return `<div class="li mv"><span class="kic k-${k[2]}">${ic(k[1])}</span><div class="grow"><div class="t1">${k[0]}${withP&&p?' · '+esc(p.name):''}</div><div class="t2">${m.lines.length>1?fa(m.lines.length)+' تنوع':esc(vLabel(V_(p,m.lines[0].vid)||{opts:[]}))}${m.note?' · '+esc(m.note):''} · ${esc(m.by||'')} · ${ago(m.t)}</div></div><span class="val num ${qty>0?'up':qty<0?'down':''}">${qty>0?'+':qty<0?'−':''}${fa(Math.abs(qty))}</span></div>`;}).join('')}</div>`;}
function pdpChRows(p,v){return Object.keys(OCH).map(cid=>{const conn=S.channels[cid]&&S.channels[cid].connected;const st=conn?chStatus(p,cid):'off';
    const val=!conn?'وصل نیست':vOn(p,v,cid)?`${fa(vStock(p,v,cid))} عدد · ${money(vPrice(p,v,cid))}`:'فروخته نمی‌شود';const dot=st==='fail'?'<i class="pdot err"></i>':st==='pending'?'<i class="pdot"></i>':'';
    return li({badge:cid,title:OCH[cid].name,sub:conn&&vOn(p,v,cid)?esc(strat(S.channels[cid].strategy).name):'',val:dot+`<span class="num">${val}</span>`,act:`vChSheet|${p.id}|${v.id}|${cid}`});}).join('')+li({badge:'store',title:'فروش دستی',sub:'حضوری، اینستاگرام، تلگرام، واتس‌اپ',val:`<span class="num">${discFor(p,'store')?`<span class="dpill">${discValTxt(discFor(p,'store'))}</span>`:''}${money(discPrice(p,vBase(p,v),'store'))}</span>`,act:`editVPrice|${p.id}|${v.id}`});}
function pdpBest(p){const since=Date.now()-30*DAY,bv={};let tq=0,tr=0;S.sales.forEach(s=>{if(s.status!=='done'||s.t<since)return;s.items.forEach(i=>{if(i.pid!==p.id)return;const o=bv[i.vid]=bv[i.vid]||{q:0,r:0};o.q+=i.qty;o.r+=i.qty*i.price;tq+=i.qty;tr+=i.qty*i.price;});});
  return {tq,tr,tops:Object.entries(bv).filter(([vid])=>V_(p,vid)).sort((x,y)=>y[1].q-x[1].q).slice(0,3)};}
ProductScreen=function ProductScreen({pid}){const p=P_(pid);if(!p)return navBar('محصول')+emptyV('box','این محصول دیگر وجود ندارد','ممکن است حذف شده باشد.','بازگشت','back');
  UI.vsel=UI.vsel||{};let v=V_(p,UI.vsel[pid])||p.variants[0];UI.vsel[pid]=v.id;const chg=changesFor(p);const multi=p.variants.length>1;
  const subl=p.attrs.length?p.attrs.map(a=>`${fa(a.values.length)} ${esc(a.name)}`).join(' · '):'بدون تنوع';const mv=(S.moves||[]).filter(m=>m.pid===pid).slice(0,3);
  const swc=UI._vsw?'vanim':'';UI._vsw=false;const menu=varMenuH(p,v);
  const mvH=`${movesH(mv)}${(S.moves||[]).some(m=>m.pid===pid)?`<button class="link mt8" data-act="moves|${pid}">همه تغییرهای موجودی${ic('chevL')}</button>`:''}`;
  if(wide())return `<div class="wpage"><div class="wcol"><div class="wnav"><button class="gbtn" data-act="back" aria-label="بازگشت">${ic('chevR')}</button><div class="wt"><span class="crumb">محصولات · ${esc(catPath(p.cat))}</span><h1>${esc(p.name)}</h1></div><span class="grow"></span>
    ${chg.length?`<button class="btn sm primary" data-act="send|${pid}">${ic('up')}ارسال به کانال‌ها<span class="bcount num">${fa(chg.length)}</span></button>`:''}<button class="btn sm gray" data-act="pEdit|${pid}">${ic('pencil')}ویرایش محصول</button><button class="gbtn" data-act="pmore|${pid}" aria-label="کارهای بیشتر">${ic('dots')}</button></div>
    <div class="scroll"><div class="wwrap"><div class="pdgrid">
      <div class="wcard pdcard"><div class="pdtop"><div class="pimg">${p.img?`<img src="${p.img}" alt="">`:`<div class="noimg">${ic('image')}</div>`}</div><div class="grow"><div class="muted small">${esc(catPath(p.cat))}</div><h2 class="ptitle">${esc(p.name)}</h2><div class="muted small">${subl}</div></div></div>
        ${menu?`<div class="vtop">${menu}${vHintH()}</div>`:'<div class="vsolo"></div>'}<div class="vdep ${swc}">${vInfoH(p,v)}</div>${vStockBtn(p)}</div>
      <div class="pdside">
        ${chg.length?`<div class="pinfo">${ic('alert')}<div class="grow"><b>${fa(chg.length)} تغییر آماده ارسال</b><span>${chg.slice(0,3).map(changeText).join('، ')}${chg.length>3?' و…':''}</span></div><button class="btn sm primary" data-act="send|${pid}">ارسال</button></div>`:''}
        <div class="wcard"><div class="wch2"><b>قیمت و موجودی در کانال‌ها</b><button class="link" data-act="pChannels|${pid}">${ic('link')}کانال‌های این محصول</button></div>${multi?`<span class="muted small">تنوع ${esc(v.opts.join('، '))}</span>`:''}<div class="glist flush vdep ${swc}">${pdpChRows(p,v)}</div></div>
        <div class="wcard">${wch('تاریخچه موجودی','آخرین تغییرها')}${mvH}</div>
      </div></div></div></div></div></div>`;
  return `<div class="pnav" id="pnav"><div class="top-safe"></div><div class="nav"><button class="gbtn" data-act="back" aria-label="بازگشت">${ic('chevR')}</button><div class="t">${esc(p.name)}</div><span class="nend"><button class="gbtn" data-act="pEdit|${pid}" aria-label="ویرایش محصول">${ic('pencil')}</button><button class="gbtn" data-act="pmore|${pid}" aria-label="کارهای بیشتر">${ic('dots')}</button></span></div></div>
  <div class="scroll no-tab" data-scrollnav>
    <div class="phero"><div class="pimg">${p.img?`<img src="${p.img}" alt="">`:`<div class="noimg">${ic('image')}</div>`}</div></div>
    <div class="pdt center"><div class="muted small">${esc(catPath(p.cat))}</div><h1 class="ptitle">${esc(p.name)}</h1><div class="muted small">${subl}</div></div>
    ${menu?`<div class="vtop">${menu}</div><div class="pad">${vHintH()}</div>`:'<div class="vsolo"></div>'}<div class="pad"><div class="vdep ${swc}">${vInfoH(p,v)}</div>${vStockBtn(p)}</div>
    ${chg.length?`<div class="pinfo">${ic('alert')}<div class="grow"><b>${fa(chg.length)} تغییر آماده ارسال</b><span>${chg.slice(0,2).map(changeText).join('، ')}${chg.length>2?' و…':''}</span></div></div>`:''}
    <div class="sec"><div class="grow"><div class="h2">قیمت و موجودی در کانال‌ها</div>${multi?`<span class="muted small">${esc(v.opts.join('، '))}</span>`:''}</div><button class="link" data-act="pChannels|${pid}">${ic('link')}کانال‌ها</button></div><div class="pad"><div class="glist vdep ${swc}">${pdpChRows(p,v)}</div></div>
    <div class="sec"><div class="h2">تاریخچه موجودی</div></div><div class="pad">${mvH}</div>
  </div>
  ${chg.length?`<div class="bottom ${UI._pdpChg&&UI._pdpChg[pid]?'':'slidein'}"><button class="btn primary" data-act="send|${pid}">${ic('up')}ارسال به کانال‌ها<span class="bcount num">${fa(chg.length)}</span></button></div>`:''}`;};
{const _pa=ProductScreen;ProductScreen.after=(el,prm)=>{if(wide())return;UI._pdpChg=UI._pdpChg||{};UI._pdpChg[prm.pid]=!!$('.bottom',el);
  const t=$('#vtabs .on',el);if(t){const r=t.parentNode;r.scrollLeft=t.offsetLeft+t.offsetWidth/2-r.clientWidth/2;}
  const sc=$('[data-scrollnav]',el),nav=$('#pnav',el),im=$('.pimg',el),hero=$('.phero',el),tt=$('.pdt .ptitle',el);if(!sc||!nav||!im)return;hero.style.paddingTop=(nav.offsetHeight+6)+'px';
  let raf=0;const f=()=>{raf=0;const y=sc.scrollTop;const end=tt.offsetTop+tt.offsetHeight-nav.offsetHeight;if(y<0){im.style.transform=`scale(${(1+(-y)/300).toFixed(3)})`;im.style.opacity=1;}else{const k=Math.min(1,y/140);im.style.transform=`translateY(${(y*.15).toFixed(1)}px) scale(${(1-k*.3).toFixed(3)})`;im.style.opacity=(1-k).toFixed(3);}nav.classList.toggle('solid',y>end);};
  sc.addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(f);},{passive:true});f();};}
A.editVPrice=(pid,vid)=>{const p=P_(pid),v=V_(p,vid);let all=p.variants.length===1;const multi=p.variants.length>1;
  const sh=sheet('قیمت پایه',()=>`<div class="pad"><div class="muted small center">${esc(p.name)}${multi?' · '+esc(vLabel(v)):''}</div><div class="pricein mt12"><input class="num" id="vpp" inputmode="numeric" data-on="numfmt" value="${money(vBase(p,v))}"><span>تومان</span></div>
    ${multi?`<div class="glist mt16"><div class="li"><div class="grow"><div class="t1">همین قیمت برای همه تنوع‌ها</div><div class="t2">${fa(p.variants.length)} تنوع</div></div>${tg(all,'vppAll')}</div></div>`:''}
    <p class="muted small center lh">قیمت هر کانال از روی استراتژی همان کانال حساب می‌شود. فروش دستی با همین قیمت ثبت می‌شود.</p></div>`,{right:'ذخیره',onRight:()=>{const n=parseNum($('#vpp').value);if(!n){toast('قیمت را وارد کنید','','err');return false;}
      if(all)p.variants.forEach(x=>x.price=n);else v.price=n;p.price=Math.min(...p.variants.map(x=>vBase(p,x)));save();refresh();toast('قیمت پایه ذخیره شد',pendingCount()?'حالا آن را به کانال‌ها بفرستید':'');}});
  A.vppAll=()=>{const val=$('#vpp').value;all=!all;sh.render();$('#vpp').value=val;};setTimeout(()=>{const i=$('#vpp');i&&i.select();},400);};
A.editPrice=pid=>{const p=P_(pid);A.editVPrice(pid,(V_(p,UI.vsel&&UI.vsel[pid])||p.variants[0]).id);};
A.lowSheet=pid=>{const p=pid&&typeof pid==='string'?P_(pid):null;let custom=!!(p&&p.low);const d=p&&p.low?{...p.low}:{mode:S.settings.lowMode||'n',val:S.settings.lowMode==='pct'?S.settings.lowPct:S.settings.low};
  const body=()=>`${p?`<div class="pad"><div class="glist"><div class="li"><div class="grow"><div class="t1">تنظیم جدا برای این محصول</div><div class="t2">${custom?'فقط برای «'+esc(p.name)+'»':'از تنظیم فروشگاه پیروی می‌کند'}</div></div>${tg(custom,'lwC')}</div></div></div>`:''}
    ${!p||custom?`<div class="pad"><div class="lbl">هشدار بر اساس</div>${seg(['تعداد','درصد'],d.mode==='pct'?1:0,'lwM')}
      <div class="bigstep"><button data-act="lwN|-1" aria-label="کم">${ic('minus')}</button><input id="lwn" class="num" inputmode="numeric" value="${fa(d.val)}" data-on="lwIn"><button data-act="lwN|1" aria-label="زیاد">${ic('plus')}</button></div>
      <p class="muted small center lh">${d.mode==='pct'?`وقتی موجودی هر تنوع به ${fa(d.val)}٪ آخرین ورود کالا یا کمتر برسد، خبرتان می‌کنیم.`:`وقتی موجودی هر تنوع به ${fa(d.val)} عدد یا کمتر برسد، خبرتان می‌کنیم.`}</p></div>`:''}`;
  const sh=sheet('هشدار موجودی کم',body,{right:'ذخیره',onRight:()=>{if(p){p.low=custom?{mode:d.mode,val:d.val}:null;}else{S.settings.lowMode=d.mode;if(d.mode==='pct')S.settings.lowPct=d.val;else S.settings.low=d.val;}save();refresh();toast('هشدار موجودی ذخیره شد',`${fa(lowStock().length)} تنوع الان زیر حد هشدار است`);}});
  A.lwC=()=>{custom=!custom;sh.render();};A.lwM=i=>{d.mode=+i?'pct':'n';d.val=d.mode==='pct'?(S.settings.lowPct||20):(S.settings.low||3);sh.render();};
  A.lwN=k=>{d.val=Math.max(0,Math.min(d.mode==='pct'?100:999,d.val+(+k)*(d.mode==='pct'?5:1)));sh.render();};ON.lwIn=val=>{d.val=Math.min(d.mode==='pct'?100:999,parseNum(val));};};
A.stLow=d=>{S.settings.low=Math.max(0,Math.min(99,S.settings.low+(+d)));save();refresh();};
A.moves=pid=>push(MovesScreen,{pid:typeof pid==='string'?pid:null});
function MovesScreen({pid}){const list=(S.moves||[]).filter(m=>!pid||m.pid===pid);const p=pid&&P_(pid);
  if(wide())return `<div class="wpage"><div class="wcol narrow"><div class="wnav"><button class="gbtn" data-act="back" aria-label="بازگشت">${ic('chevR')}</button><div class="wt"><span class="crumb">${p?esc(p.name):'محصولات'}</span><h1>تاریخچه موجودی</h1></div></div><div class="scroll"><div class="wwrap"><div class="wcard">${movesH(list,{withP:!pid})}</div></div></div></div></div>`;
  return `${navBar('تاریخچه موجودی')}<div class="scroll no-tab"><div class="pad">${p?`<div class="muted small mb8">${esc(p.name)}</div>`:''}${movesH(list,{withP:!pid})}</div></div>`;}

/* ---------- به‌روزرسانی موجودی: ورود کالا / شمارش / کسر / اکسل. −/+ or a typed number; «ثبت» opens a review with an optional note ---------- */
const SUM={count:['شمارش','موجودی واقعی هر کالا را بنویسید یا با − و + عوض کنید؛ موجودی همان عدد می‌شود.','='],excel:['ورود از اکسل','فایل موجودی را بگیرید، ستون «موجودی جدید» را در اکسل عوض کنید و همان فایل را بارگذاری کنید.','=']};
const SUMODES=['count','excel'];const SUTAB={count:'شمارش',excel:'اکسل'};
const suNew=(o={})=>({mode:'count',pid:null,q:'',low:false,vals:{},note:'',x:null,...o});
UI.su=suNew();
A.stock=pid=>{const id=typeof pid==='string'&&P_(pid)?pid:null;UI.su=suNew({pid:id});push(StockScreen,{});};
A.lowStock=()=>{UI.su=suNew({low:true});push(StockScreen,{});};
function suFind(vid){let r=null;S.products.some(p=>{const v=V_(p,vid);if(v){r={p,v};return true;}return false;});return r;}
function suAfter(v){const x=UI.su.vals[v.id];if(x==null||x==='')return null;const n=+x;return UI.su.mode==='in'?v.stock+n:UI.su.mode==='out'?Math.max(0,v.stock-n):n;}
function suChanges(){const out=[];S.products.forEach(p=>p.variants.forEach(v=>{const a=suAfter(v);if(a!=null&&a!==v.stock)out.push({p,v,before:v.stock,after:a,qty:+UI.su.vals[v.id]});}));return out;}
const suT2=v=>{const a=suAfter(v);return a!=null&&a!==v.stock?`<span class="chgt num">${fa(v.stock)} ← ${fa(a)}</span>`:`موجودی ${fa(v.stock)} · <span class="ltr">${esc(v.sku)}</span>`;};
const suVal=v=>{const x=UI.su.vals[v.id];return x!=null&&x!==''?fa(x):'';};
function suRow(p,v){const a=suAfter(v);const m=UI.su.mode;
  return `<div class="li surow ${a!=null&&a!==v.stock?'chg':''}" id="sur-${v.id}"><div class="grow"><div class="t1">${esc(vLabel(v))}</div><div class="t2" id="sut-${v.id}">${suT2(v)}</div></div>
  <div class="sustp"><button data-act="suStep|${v.id}|-1" aria-label="یکی کمتر">${ic('minus')}</button><input class="num" inputmode="numeric" data-on="suIn|${v.id}" value="${suVal(v)}" placeholder="${m==='count'?fa(v.stock):'۰'}" aria-label="${esc(p.name)} ${esc(vLabel(v))}"><button data-act="suStep|${v.id}|1" aria-label="یکی بیشتر">${ic('plus')}</button></div></div>`;}
function suListH(){const q=UI.su.q.trim();const ql=q.toLowerCase();let ps=UI.su.pid?[P_(UI.su.pid)]:S.products;
  ps=ps.filter(p=>!q||p.name.includes(q)||p.variants.some(v=>v.sku.toLowerCase().includes(ql)||v.barcode.includes(ql)));
  const h=ps.map(p=>{const vs=p.variants.filter(v=>!UI.su.low||isLow(p,v));if(!vs.length)return '';return `<div class="sugrp"><div class="sugh">${thumbH(p,32)}<b class="grow">${esc(p.name)}</b>${p.variants.length>1?`<span class="muted small">${fa(vs.length)} تنوع</span>`:''}</div><div class="glist">${vs.map(v=>suRow(p,v)).join('')}</div></div>`;}).join('');
  return h||emptyV(UI.su.low?'checkc':'search',UI.su.low?'موجودی همه کافی است':'چیزی پیدا نشد',UI.su.low?'کالایی زیر حد هشدار نیست.':'نام یا کد کالا را دوباره بنویسید.');}
/* Excel: download the current stock, change «موجودی جدید», upload; the changes are previewed before anything is saved */
const rvRow=c=>`<div class="li">${thumbH(c.p,36)}<div class="grow"><div class="t1">${esc(c.p.name)}</div><div class="t2">${esc(vLabel(c.v))}</div></div><span class="rvv num"><s>${fa(c.before)}</s>${ic('chevL')}<b>${fa(c.after)}</b></span></div>`;
function suXlsH(){const x=UI.su.x;const ch=suChanges();
  return `<div class="suxl"><div class="xstep"><span class="xn num">۱</span><div class="grow"><b>فایل موجودی را بگیرید</b><span>همه تنوع‌ها با موجودی فعلی؛ فقط ستون «موجودی جدید» را عوض کنید.</span></div><button class="btn sm gray" data-act="suXDown">${ic('down')}دریافت فایل</button></div>
  <div class="xstep xdrop" id="suxdrop" ${wide()?'data-drop="sux"':''}><span class="xn num">۲</span><div class="grow"><b>فایل را بارگذاری کنید</b><span>${x?`<b class="xfile">${esc(x.name)}</b> · ${fa(x.rows)} ردیف${x.miss?` · ${fa(x.miss)} کد کالا پیدا نشد`:''}`:`CSV یا اکسل ذخیره‌شده به CSV؛ تنوع‌ها با کد کالا (SKU) پیدا می‌شوند.${wide()?' فایل را اینجا هم می‌توانید بکشید و رها کنید.':''}`}</span></div><label class="btn sm ${x?'gray':'primary'}">${ic('up')}${x?'فایل دیگر':'انتخاب فایل'}<input type="file" accept=".csv,text/csv" data-on="suXFile" hidden></label></div>
  ${x?(ch.length?`<div class="xhead"><b>${fa(ch.length)} تنوع عوض می‌شود</b><button class="link" data-act="suXClear">پاک کردن</button></div><div class="glist">${ch.map(rvRow).join('')}</div>`:`<div class="wnote">${ic('checkc')}عددهای فایل با موجودی فعلی یکی است.</div>`)
   :`<button class="textbtn xdemo" data-act="suXDemo">${ic('spark')}امتحان با فایل نمونه</button>`}</div>`;}
const suBtmH=()=>{const ch=suChanges();return `<button class="btn primary" data-act="suReview" ${ch.length?'':'disabled'}>${ch.length?`بررسی و ثبت<i class="bsep"></i>${fa(ch.length)} تنوع`:UI.su.mode==='excel'?'هنوز فایلی بارگذاری نشده':'عددی وارد نشده'}</button>`;};
StockScreen=function StockScreen(){const m=UI.su.mode;const p=UI.su.pid&&P_(UI.su.pid);const xl=m==='excel';
  const ctl=`<div class="sutop">${seg(SUMODES.map(k=>SUTAB[k]),SUMODES.indexOf(m),'suMode')}<p class="suhint">${SUM[m][1]}</p></div>${xl?'':p?`<div class="sufor">${thumbH(p,36)}<div class="grow"><b>${esc(p.name)}</b><span>${fa(p.variants.length)} تنوع</span></div><button class="chip" data-act="suAll">همه محصولات</button></div>`:`<label class="search">${ic('search')}<input data-on="suQ" placeholder="نام، کد کالا یا بارکد" value="${esc(UI.su.q)}"></label><div class="chips suf"><button class="chip ${UI.su.low?'on':''}" data-act="suLow">${ic('alert')}فقط موجودی کم</button><button class="chip" data-act="moves">${ic('history')}تاریخچه</button></div>`}`;
  const body=xl?suXlsH():suListH();
  if(wide())return `<div class="wpage"><div class="wcol narrow"><div class="wnav"><button class="gbtn" data-act="suClose" aria-label="بازگشت">${ic('chevR')}</button><div class="wt"><span class="crumb">محصولات</span><h1>به‌روزرسانی موجودی</h1></div><span class="grow"></span><button class="btn sm gray" data-act="suScan">${ic('scan')}بارکدخوان</button></div>${ctl}<div class="scroll no-tab" id="sul">${body}</div><div class="bottom subtm" id="subtm">${suBtmH()}</div></div></div>`;
  return `${navBar('به‌روزرسانی موجودی',{trail:'scan',trailAct:'suScan'}).replace('data-act="back"','data-act="suClose"')}${ctl}<div class="scroll no-tab" id="sul">${body}</div><div class="bottom subtm" id="subtm">${suBtmH()}</div>`;};
StockScreen.after=()=>{};
const suRefreshList=()=>{const l=$('#sul');if(l)l.innerHTML=UI.su.mode==='excel'?suXlsH():suListH();const b=$('#subtm');if(b)b.innerHTML=suBtmH();};
function suSync(vid,keepInput){const f=suFind(vid);if(!f)return;const {v}=f;const a=suAfter(v);const r=$('#sur-'+vid);
  if(r){r.classList.toggle('chg',a!=null&&a!==v.stock);const i=r.querySelector('input');if(i&&!keepInput)i.value=suVal(v);}
  const t=$('#sut-'+vid);if(t)t.innerHTML=suT2(v);const b=$('#subtm');if(b)b.innerHTML=suBtmH();}
ON.suIn=(val,vid)=>{const raw=String(val).trim();let n=raw===''?'':parseNum(raw);const f=suFind(vid);if(f&&UI.su.mode==='out'&&n!==''&&n>f.v.stock){n=f.v.stock;toast('بیشتر از موجودی نمی‌شود',`موجودی ${fa(f.v.stock)} عدد است`,'err');}UI.su.vals[vid]=n;suSync(vid,n===''||String(n)===String(parseNum(raw)));};
A.suStep=(vid,d)=>{const f=suFind(vid);if(!f)return;const v=f.v,m=UI.su.mode;d=+d;const cur=UI.su.vals[vid];const base=(cur===''||cur==null)?(m==='count'?v.stock:0):+cur;
  if(m==='out'&&d>0&&base>=v.stock){toast('بیشتر از موجودی نمی‌شود',`موجودی ${fa(v.stock)} عدد است`,'err');return;}
  const n=Math.max(0,base+d);UI.su.vals[vid]=(m!=='count'&&n===0)?'':n;suSync(vid);haptic();};
ON.suQ=v=>{UI.su.q=v;const l=$('#sul');if(l)l.innerHTML=suListH();};
A.suMode=i=>{const nm=SUMODES[+i];if(nm===UI.su.mode)return;const had=suChanges().length;UI.su.mode=nm;UI.su.vals={};UI.su.x=null;haptic();refresh();if(had)toast('عددها پاک شد','با عوض شدن نوع کار، از اول وارد کنید','info');};
A.suLow=()=>{UI.su.low=!UI.su.low;refresh();};A.suAll=()=>{UI.su.pid=null;refresh();};
A.suClose=()=>{if(suChanges().length)confirmSheet('تغییرها ثبت نشده‌اند','اگر بیرون بروید، عددهایی که وارد کرده‌اید پاک می‌شود.','بیرون برو',()=>pop());else pop();};
A.suXDown=()=>{const rows=[['نام محصول','تنوع','کد کالا (SKU)','بارکد','موجودی فعلی','موجودی جدید']];S.products.forEach(p=>p.variants.forEach(v=>rows.push([p.name,vLabel(v),v.sku,v.barcode,v.stock,v.stock])));dlCsv('alan-stock.csv',rows);toast('فایل موجودی آماده شد',`${fa(rows.length-1)} تنوع · ستون «موجودی جدید» را عوض کنید`);};
function suReadX(f){if(!f)return;if(!/\.csv$/i.test(f.name)&&!/csv|excel|text/.test(f.type)){toast('این فایل خوانده نشد','فایل اکسل را با فرمت CSV ذخیره کنید','err');return;}
  const rd=new FileReader();rd.onload=()=>{const lines=String(rd.result).replace(/^﻿/,'').split(/\r?\n/).filter(l=>l.trim());const cells=l=>l.split(',').map(c=>c.replace(/^"|"$/g,'').trim());const head=cells(lines[0]||'');
    let si=head.findIndex(h=>/SKU|کد کالا/i.test(h));let ni=head.findIndex(h=>/جدید/.test(h));if(si<0)si=2;if(ni<0)ni=head.length-1;
    UI.su.vals={};let rows=0,miss=0;lines.slice(1).forEach(l=>{const c=cells(l);if(!c[si])return;rows++;const sku=c[si].toUpperCase();let hit=null;S.products.some(p=>{const v=p.variants.find(x=>x.sku.toUpperCase()===sku);if(v){hit=v;return true;}return false;});if(!hit){miss++;return;}if(c[ni]!=='')UI.su.vals[hit.id]=parseNum(c[ni]);});
    UI.su.x={name:f.name,rows,miss};suRefreshList();toast('فایل خوانده شد',`${fa(suChanges().length)} تنوع عوض می‌شود`,'info');};rd.readAsText(f);}
ON.suXFile=(v,t)=>{suReadX(t.files&&t.files[0]);t.value='';};
A.suXDemo=()=>{const all=S.products.flatMap(p=>p.variants);UI.su.vals={};all.forEach(v=>{if(Math.random()<.22)UI.su.vals[v.id]=Math.max(0,v.stock+Math.round(Math.random()*10-3));});if(!suChanges().length){const v=all[0];UI.su.vals[v.id]=v.stock+5;}UI.su.x={name:'alan-stock.csv',rows:all.length,miss:0};suRefreshList();};
A.suXClear=()=>{UI.su.vals={};UI.su.x=null;suRefreshList();};
A.suScan=()=>{const pool=(UI.su.pid?[P_(UI.su.pid)]:S.products).flatMap(p=>p.variants.map(v=>({p,v})));const {p,v}=pool[Math.floor(Math.random()*pool.length)];
  if(UI.su.mode==='excel'){UI.su.mode='count';UI.su.vals={};UI.su.x=null;}
  const cur=UI.su.vals[v.id];const base=cur===''||cur==null?v.stock:+cur;UI.su.vals[v.id]=base+1;if(UI.su.q&&!p.name.includes(UI.su.q))UI.su.q='';
  if(!$('#sul .surow'))refresh();else suRefreshList();
  requestAnimationFrame(()=>{const r=$('#sur-'+v.id);if(r){r.scrollIntoView({block:'center',behavior:'smooth'});r.classList.remove('flash');void r.offsetWidth;r.classList.add('flash');}});haptic();toast('بارکد خوانده شد',`${esc(p.name)} · ${esc(vLabel(v))} · موجودی ${fa(UI.su.vals[v.id])}`,'info');};
/* review before saving: the list of changes and an optional note */
const SUN_SUGG={count:['ورود کالا از تأمین‌کننده','شمارش انبار','کالای خراب','برگشت از مشتری'],excel:['به‌روزرسانی با فایل اکسل','شمارش انبار']};
const SUN_PH={count:'مثلاً ورود کالا از تأمین‌کننده یا کالای خراب',excel:'مثلاً موجودی انبار مرکزی'};
A.suReview=()=>{const ch=suChanges();if(!ch.length)return;const m=UI.su.mode;const k=moveKind[m];const tot=ch.reduce((a,c)=>a+(c.after-c.before),0);
  sheet('بررسی و ثبت',()=>`<div class="pad"><div class="rvhead"><span class="kic k-${k[2]}">${ic(k[1])}</span><div class="grow"><b>${SUM[m][0]}</b><span>${fa(ch.length)} تنوع · مجموع ${tot>0?'+':tot<0?'−':''}${fa(Math.abs(tot))} عدد</span></div></div>
    <div class="glist rvlist">${ch.map(rvRow).join('')}</div>
    <div class="lbl">توضیح <span class="muted small">(اختیاری)</span></div><input class="input" id="sun" data-on="suNoteIn" placeholder="${SUN_PH[m]}" value="${esc(UI.su.note)}"><div class="chips wrap mt8">${SUN_SUGG[m].map(x=>`<button class="chip sm" data-act="sunPick|${x}">${x}</button>`).join('')}</div>
    <button class="btn primary mt20" data-act="suSave">ثبت نهایی در انبار</button></div>`);
  A.sunPick=x=>{UI.su.note=x;const i=$('#sun');if(i)i.value=x;haptic();};};
ON.suNoteIn=v=>{UI.su.note=v;};
A.suSave=()=>{const ch=suChanges();if(!ch.length)return;UI.overlay&&UI.overlay.close();const m=UI.su.mode;const by={};ch.forEach(c=>{(by[c.p.id]=by[c.p.id]||[]).push({vid:c.v.id,qty:m==='count'||m==='excel'?c.after:c.qty,before:c.before,after:c.after});c.v.stock=c.after;if(m==='in')c.v.full=Math.max(c.after,1);if(c.after<=0&&S.settings.notif)notify('warn',`موجودی ${c.p.name} ${c.v.opts.length?vLabel(c.v)+' ':''}تمام شد`,'برای سفارش دوباره، ورود کالا ثبت کنید.');});
  S.moves=S.moves||[];Object.entries(by).forEach(([pid,lines])=>S.moves.unshift({id:uid(),t:Date.now(),kind:m,pid,lines,note:UI.su.note.trim(),by:S.user.name}));
  let auto=0;if(S.settings.autoStock&&online()){connectedCh().forEach(c=>{if(S.channels[c].status==='expired')return;Object.keys(by).forEach(pid=>{const p=P_(pid);const snap=S.synced[pid]&&S.synced[pid][c];if(snap&&p.ch[c]&&p.ch[c].on){p.variants.forEach(v=>snap.stock[v.id]=vStock(p,v,c));auto++;}});S.channels[c].last=Date.now();});}
  save();setTimeout(()=>{pop();const left=pendingAll().filter(x=>by[x.p.id]).length;toast(`${SUM[m][0]} ثبت شد`,`${fa(ch.length)} تنوع${auto?' · به کانال‌های وصل فرستاده شد':''}${left?' · بعضی کانال‌ها منتظر ارسال‌اند':''}`);},250);};

/* ---------- محصول جدید: ۱) عکس، نام و دسته ۲) تنوع‌ها و موجودی ۳) قیمت و کانال‌ها ---------- */
const NPT=['عکس، نام و دسته','تنوع‌ها و موجودی','قیمت و کانال‌ها'];
const CAT_ATTRS={g1:['رنگ','سایز'],c4:['سایز','رنگ'],c5:['رنگ']};
A.addProduct=()=>{UI.np={step:1,img:'',name:'',top:'',cat:'',specs:[],attrs:[],stocks:{},single:0,skuMode:'auto',skus:{},price:0,perV:false,prices:{},ch:{web:true,dk:true,snapp:false},err:''};push(AddProduct,{});};
const npTopOf=d=>{const c=catById(d.cat);return c?(c.parent||c.id):d.top;};
function npCatH(d){const top=d.top||npTopOf(d);const subs=top?subCats(top):[];
  return `<div class="lbl">دسته</div><div class="chips wrap">${topCats().map(c=>`<button class="chip ${top===c.id?'on':''}" data-act="npTop|${c.id}">${esc(c.name)}</button>`).join('')}<button class="chip ghost" data-act="addCat|np">${ic('plus')}دسته من</button></div>
  ${top&&subs.length?`<div class="lbl">زیر دسته</div><div class="chips wrap">${subs.map(c=>`<button class="chip ${d.cat===c.id?'on':''}" data-act="npCat|${c.id}">${esc(c.name)}${c.pub?'':' <small class="mine">من</small>'}</button>`).join('')}<button class="chip ghost" data-act="addCat|np|${top}">${ic('plus')}زیر دسته من</button></div>`:''}
  <p class="muted small lh mt8">دسته‌های عمومی را الان تعریف کرده؛ «دسته من» فقط برای فروشگاه شماست.</p>`;}
const npSkuOf=(d,o)=>d.skuMode==='manual'?(d.skus[o.join('|')]??''):skuFor('NEW',o);
function npStepBody(d){
  if(d.step===1)return `<div class="pad"><div class="lbl">عکس محصول <span class="muted small">(اختیاری، تا ۸ عکس)</span></div></div>${npImgsH(d)}
    <div class="pad"><div class="lbl">نام محصول</div><input class="input" data-on="npName" placeholder="مثلاً تی‌شرت نخی" value="${esc(d.name)}">${d.err?`<div class="err-text">${ic('alert')}${d.err}</div>`:''}
    ${npCatH(d)}
    <div class="lbl">مشخصات <span class="muted small">(اختیاری، مثل جنس یا یقه)</span></div>${d.specs.map((s,i)=>`<div class="specrow"><input class="input" placeholder="عنوان" value="${esc(s[0])}" data-on="npSpec|${i}|0"><input class="input" placeholder="مقدار" value="${esc(s[1])}" data-on="npSpec|${i}|1"><button class="gbtn sm" data-act="npSpecDel|${i}" aria-label="حذف">${ic('x')}</button></div>`).join('')}
    <button class="textbtn row mt8" style="gap:4px" data-act="npSpecAdd">${ic('plus')}افزودن مشخصه</button></div>`;
  if(d.step===2){const combos=npCombos();const top=npTopOf(d);const sug=(CAT_ATTRS[top]||[]).filter(k=>!d.attrs.some(a=>a.name===k));
    return `<div class="pad"><p class="muted lh m0">ویژگی‌هایی که تنوع می‌سازند را اضافه کنید؛ مثلاً رنگ و سایز. هر ترکیب یک تنوع با کد کالا و موجودی جداست.</p>
    ${d.attrs.map((a,i)=>`<div class="attr"><div class="row"><b class="grow">${esc(a.name)}</b><button class="link" data-act="npAttrDel|${i}">حذف</button></div><div class="vals">${a.values.map((v,j)=>{const dt=a.det&&a.det[v];const n=dt?(dt.rows||[]).filter(r=>r[0]&&r[1]).length:0;return `<span class="chip on vchip"><button class="vcl" data-act="npValDet|${i}|${j}" aria-label="جزئیات ${esc(v)}">${isColorAttr(a)&&dt&&dt.hex?swH(dt.hex):''}${esc(v)}${n?`<i class="vdn num">${fa(n)}</i>`:''}</button><button class="vcx" data-act="npValDel|${i}|${j}" aria-label="حذف ${esc(v)}">${ic('x')}</button></span>`;}).join('')}<input class="valin" placeholder="+ مقدار" data-enter="npVal|${i}" enterkeyhint="done"></div>
      ${a.values.length?`<p class="vhint">${ic('pencil')}<span>برای جزئیات اختیاری مثل ${isColorAttr(a)?'کد رنگ':/سایز/.test(a.name)?'عرض و قد':'توضیح بیشتر'} روی هر مقدار بزنید.</span></p>`:''}
      ${(PRESET[a.name]||[]).filter(v=>!a.values.includes(v)).length?`<div class="sugg">${PRESET[a.name].filter(v=>!a.values.includes(v)).map(v=>`<button data-act="npValAdd|${i}|${v}">+ ${v}</button>`).join('')}</div>`:''}</div>`).join('')}
    ${sug.length?`<div class="lbl">پیشنهاد برای «${esc(catPath(d.cat||top))}»</div><div class="chips wrap">${sug.map(k=>`<button class="chip" data-act="npAttr|${k}">${ic('plus')}${k}</button>`).join('')}</div>`:''}
    <div class="lbl">${d.attrs.length?'ویژگی دیگر':'ویژگی‌ها'}</div><div class="chips wrap">${Object.keys(PRESET).filter(k=>!d.attrs.some(a=>a.name===k)&&!sug.includes(k)).map(k=>`<button class="chip" data-act="npAttr|${k}">${ic('plus')}${k}</button>`).join('')}<button class="chip ghost" data-act="npAttrCustom">${ic('plus')}ویژگی دیگر</button></div></div>
    ${combos.length?`<div class="sec"><div><div class="h2">${d.attrs.filter(a=>a.values.length).map(a=>fa(a.values.length)+' '+esc(a.name)).join(' × ')} = ${fa(combos.length)} تنوع</div><div class="muted small">موجودی هر تنوع را بنویسید</div></div></div>
      <div class="pad"><div class="row skurow"><span class="grow">کد کالا (SKU)</span><div style="width:170px">${seg(['خودکار','دستی'],d.skuMode==='manual'?1:0,'npSku')}</div></div><div class="glist">${combos.map(o=>{const k=o.join('|');return `<div class="li"><div class="grow"><div class="t1">${esc(o.join(' · '))}</div>${d.skuMode==='manual'?`<input class="inl ltr skuin" placeholder="کد کالا" value="${esc(d.skus[k]||'')}" data-on="npSkuIn|${encodeURIComponent(k)}">`:`<div class="t2 ltr" style="text-align:right">${skuFor('NEW',o)}</div>`}${d.editId?`<input class="inl ltr skuin bcin" inputmode="numeric" placeholder="بارکد" value="${esc(d.bcs&&d.bcs[k]||'')}" data-on="npBcIn|${encodeURIComponent(k)}">`:''}</div>${numStep(d.stocks[k]||0,'npStockIn|'+encodeURIComponent(k))}</div>`;}).join('')}</div></div>`
    :`<div class="sec"><div class="h2">موجودی</div></div><div class="pad"><div class="glist"><div class="li"><div class="grow"><div class="t1">تعداد در انبار</div><div class="t2">بدون تنوع</div></div>${numStep(d.single,'npSingleIn')}</div></div></div>`}`;}
  const combos=npCombos();const keys=combos.length?combos.map(o=>o.join('|')):[''];const pv=k=>d.perV?(d.prices[k]||d.price):d.price;
  return `<div class="pad">${npPriceH(d)}${d.err?`<div class="err-text">${ic('alert')}${d.err}</div>`:''}
    ${combos.length>1?`<div class="glist mt12"><div class="li"><div class="grow"><div class="t1">قیمت جدا برای هر تنوع</div><div class="t2">مثلاً سایزهای بزرگ‌تر گران‌ترند</div></div>${tg(d.perV,'npPerV')}</div>${d.perV?combos.map(o=>{const k=o.join('|');return `<div class="li"><div class="grow t1">${esc(o.join(' · '))}</div><span class="inlwrap"><input class="inl num" inputmode="numeric" data-on="npVPrice|${encodeURIComponent(k)}" placeholder="${d.price?money(d.price):'۰'}" value="${d.prices[k]?money(d.prices[k]):''}"><span class="muted small">تومان</span></span></div>`;}).join(''):''}</div>`:''}
    <p class="muted small lh mt8">قیمتی که حضوری می‌فروشید. قیمت هر کانال از روی استراتژی همان کانال حساب می‌شود.</p>
    <div class="lbl">کجا بفروشید؟</div></div><div class="pad"><div class="glist">${Object.keys(OCH).map(cid=>{const conn=S.channels[cid]&&S.channels[cid].connected;const st=strat(S.channels[cid]?S.channels[cid].strategy:'s_base');
      return `<div class="li">${chB(cid,34)}<button class="grow" style="text-align:right" data-act="${conn?'stratPick|'+cid:'connect|'+cid}"><div class="t1">${OCH[cid].name}</div><div class="t2">${conn?`${esc(st.name)}${d.price?' · <b class="num" style="color:var(--text)">'+money(applyStr(pv(keys[0]),st))+'</b>':''} · <span class="lnk">تغییر استراتژی</span>`:'وصل نیست · <span class="lnk">وصل کنید</span>'}</div></button>${conn?tg(d.ch[cid],'npCh|'+cid):''}</div>`;}).join('')}</div></div>`;}
const numStep=(v,on)=>`<div class="nstp"><button data-act="nsx|${on}|-1" aria-label="کم">−</button><input class="num" inputmode="numeric" value="${fa(v)}" data-on="${on}" aria-label="تعداد"><button data-act="nsx|${on}|1" aria-label="زیاد">+</button></div>`;
A.nsx=(on,a,b)=>{/* on may contain | */const parts=[on,a,b].filter(x=>typeof x==='string');const d=+parts.pop();const key=parts.join('|');const inp=$(`.nstp input[data-on="${key}"]`);if(!inp)return;const n=Math.max(0,parseNum(inp.value)+d);inp.value=fa(n);const [nm,...args]=key.split('|');ON[nm]&&ON[nm](String(n),...args,inp,{type:'change'});haptic();};
ON.npStockIn=(v,k)=>{UI.np.stocks[decodeURIComponent(k)]=parseNum(v);};ON.npSingleIn=v=>{UI.np.single=parseNum(v);};
ON.npSkuIn=(v,k)=>{UI.np.skus[decodeURIComponent(k)]=v.trim().toUpperCase();};
A.npSku=i=>{const d=UI.np;d.skuMode=+i?'manual':'auto';if(d.skuMode==='manual')npCombos().forEach(o=>{const k=o.join('|');if(!d.skus[k])d.skus[k]=skuFor('NEW',o);});npRender();};
ON.npPrice2=(v,t)=>{const n=parseNum(v);UI.np.price=n;if(UI.np.err&&n){UI.np.err='';const e=$('#npb .err-text');e&&e.remove();}};
ON.npVPrice=(v,k)=>{UI.np.prices[decodeURIComponent(k)]=parseNum(v);};
A.npPerV=()=>{UI.np.perV=!UI.np.perV;npRender();};
A.npTop=id=>{const d=UI.np;d.top=id;d.cat=subCats(id).length?'':id;npRender();};A.npCat=id=>{UI.np.cat=id;npRender();};
AddProduct=function AddProduct(){const d=UI.np;const body=npStepBody(d);const steps=`<div class="steps">${[1,2,3].map(i=>`<i class="${i<=d.step?'on':''}"></i>`).join('')}</div><div class="pad npt"><div class="muted small">مرحله ${fa(d.step)} از ۳</div><h2 class="big">${NPT[d.step-1]}</h2></div>`;
  const btm=`<div class="bottom"><button class="btn primary" data-act="npStep|1">${d.step<3?'ادامه':d.editId?'ذخیره تغییرها':'ساخت محصول'}</button></div>`;const ttl=d.editId?'ویرایش محصول':'محصول جدید';
  const back=`<button class="gbtn" data-act="npBack" aria-label="${d.step>1?'مرحله قبل':'بازگشت'}">${ic('chevR')}</button>`;
  if(wide())return `<div class="wpage"><div class="wcol narrow"><div class="wnav">${back}<div class="wt"><span class="crumb">محصولات</span><h1>${ttl}</h1></div></div><div class="wcard npcard">${steps}<div class="scroll no-tab" id="npb">${body}</div>${btm}</div></div></div>`;
  return `<div class="top-safe"></div><div class="nav">${back}<div class="t">${ttl}</div><span></span></div>${steps}<div class="scroll no-tab" id="npb">${body}</div>${btm}`;};
A.npBack=()=>{const d=UI.np;if(d.step>1){A.npStep(-1);return;}if(d.editId){confirmSheet('تغییرها ذخیره نشد','اگر بیرون بروید، تغییرهای این صفحه پاک می‌شود.','بیرون برو',()=>pop());return;}if(d.name||d.attrs.length||d.img)confirmSheet('محصول ساخته نشد','اطلاعاتی که وارد کرده‌اید پاک می‌شود.','پاک شود',()=>pop());else pop();};
A.npCancel=A.npBack;
A.npStep=dd=>{const d=UI.np;dd=+dd;if(dd>0){if(d.step===1&&!d.name.trim()){d.err='نام محصول را بنویسید';npRender();return;}if(d.step===1&&!d.cat){d.err=d.top?'زیر دسته را انتخاب کنید':'دسته را انتخاب کنید';npRender();return;}
    if(d.step===2&&d.skuMode==='manual'){const ks=npCombos().map(o=>o.join('|'));const vs=ks.map(k=>d.skus[k]||'');if(vs.some(x=>!x)){toast('کد کالای همه تنوع‌ها را بنویسید','','err');return;}if(new Set(vs).size!==vs.length){toast('کد کالای هر تنوع باید یکتا باشد','','err');return;}}
    if(d.step===3){if(!d.price){d.err='قیمت پایه را وارد کنید';npRender();return;}return npCreate();}}
  d.err='';d.step=Math.min(3,Math.max(1,d.step+dd));const top=UI.stack[UI.stack.length-1];renderInto(top.el,AddProduct);$('#npb',top.el).scrollTop=0;$('#npb',top.el).animate([{opacity:0,transform:`translateX(${dd>0?'-':''}24px)`},{opacity:1,transform:'none'}],{duration:320,easing:'cubic-bezier(.32,.72,0,1)'});};
npCreate=function(){const d=UI.np;const attrs=d.attrs.filter(a=>a.values.length);const code='P'+String(S.products.length+1);const combos=attrs.length?cart(attrs.map(a=>a.values)):[[]];
  const variants=combos.map((o,i)=>{const k=o.join('|');const st=attrs.length?(d.stocks[k]||0):d.single;return {id:uid(),opts:o,sku:d.skuMode==='manual'&&attrs.length?d.skus[k]:skuFor(code,o),barcode:barcode(Date.now()%1e5+i),stock:st,full:Math.max(st,1),price:d.perV&&d.prices[k]?d.prices[k]:d.price};});
  const p={id:uid(),name:d.name.trim(),cat:d.cat,img:d.img,price:Math.min(...variants.map(v=>v.price)),code,specs:d.specs.filter(s=>s[0]&&s[1]),desc:'',attrs,variants,ch:Object.fromEntries(Object.keys(OCH).map(c=>[c,{on:!!d.ch[c]&&!!(S.channels[c]&&S.channels[c].connected),price:null}])),created:Date.now()};
  S.products.push(p);save();UI.pcat='';UI.psub='';UI.pq='';pop();setTimeout(()=>{push(ProductScreen,{pid:p.id});toast('محصول ساخته شد','برای نمایش در کانال‌ها «ارسال به کانال‌ها» را بزنید');},420);};
A.stratPick=cid=>{const sh=sheet(`استراتژی قیمت ${OCH[cid].name}`,()=>`<div class="glist">${S.strategies.map(s=>`<button class="li" data-act="spick|${s.id}"><div class="grow"><div class="t1">${esc(s.name)}</div><div class="t2">${stratDesc(s)}</div></div>${S.channels[cid].strategy===s.id?`<span class="ok-c">${ic('check')}</span>`:''}</button>`).join('')}</div><div class="pad mt12"><button class="btn gray wfull" data-act="spnew">${ic('plus')}استراتژی جدید</button></div>`);
  A.spick=id=>{S.channels[cid].strategy=id;save();sh.close();if(UI._stratCb)UI._stratCb();if(UI.stack.length&&UI.stack[UI.stack.length-1].fn===AddProduct)npRender();else refresh();toast('استراتژی قیمت عوض شد',`${OCH[cid].name}: ${strat(id).name}`);};A.spnew=()=>{sh.close();setTimeout(()=>push(StrategyEdit,{}),250);};};

/* ---------- categories: public tree + mine, with subcategories (no icons: the schema has none) ---------- */
A.cats=()=>push(CatsScreen,{});
CatsScreen=function CatsScreen(){const cnt=id=>S.products.filter(p=>inCat(p,id)).length;
  const body=topCats().map(t=>`<div class="catg"><div class="cath"><b class="grow">${esc(t.name)}</b><span class="tagx ${t.pub?'':'mine'}">${t.pub?'عمومی':'دسته من'}</span><span class="muted small">${fa(cnt(t.id))} محصول</span></div><div class="glist">${subCats(t.id).map(c=>`<button class="li" data-act="catEdit|${c.id}"><div class="grow"><div class="t1">${esc(c.name)} ${c.pub?'':'<small class="mine">من</small>'}</div><div class="t2">${cnt(c.id)?fa(cnt(c.id))+' محصول':'خالی'}</div></div>${c.pub?'':ic('chevL','chev')}</button>`).join('')}<button class="li addsub" data-act="addCat|cats|${t.id}"><span class="tile">${ic('plus')}</span><div class="grow t1">زیر دسته من در «${esc(t.name)}»</div></button></div></div>`).join('');
  const inner=`<p class="muted small lh m0 catnote">دسته‌های عمومی را الان تعریف کرده و برای همه فروشگاه‌ها یکی است. دسته‌ها و زیر دسته‌های خودتان را هم می‌توانید اضافه کنید.</p>${body}`;
  if(wide())return `<div class="wpage"><div class="wcol narrow"><div class="wnav"><button class="gbtn" data-act="back" aria-label="بازگشت">${ic('chevR')}</button><div class="wt"><h1>دسته‌بندی‌ها</h1></div><span class="grow"></span><button class="btn sm gray" data-act="addCat">${ic('plus')}دسته من</button></div><div class="scroll"><div class="wwrap">${inner}</div></div></div></div>`;
  return `${navBar('دسته‌بندی‌ها',{trail:'plus',trailAct:'addCat'})}<div class="scroll no-tab"><div class="pad">${inner}</div></div>`;};
A.addCat=(src,parent)=>{let par=typeof parent==='string'?parent:(src==='np'?(UI.np.top||''):'');const sh=sheet(par?'زیر دسته من':'دسته من',()=>`<div class="pad"><div class="lbl" style="margin-top:0">نام</div><input class="input" id="ncat" placeholder="${par?'مثلاً تی‌شرت طرح‌دار':'مثلاً لوازم مدرسه'}"><div class="lbl">داخل دسته</div><div class="chips wrap"><button class="chip ${!par?'on':''}" data-act="ncPar|">دسته اصلی</button>${topCats().map(c=>`<button class="chip ${par===c.id?'on':''}" data-act="ncPar|${c.id}">${esc(c.name)}</button>`).join('')}</div><p class="muted small lh mt12">فقط شما این دسته را می‌بینید. ویژگی‌هایش (مثل رنگ و سایز) را موقع ساخت محصول انتخاب می‌کنید.</p></div>`,{right:'افزودن',onRight:()=>{const v=$('#ncat').value.trim();if(!v){toast('نام دسته را بنویسید','','err');return false;}if(S.cats.some(c=>c.name===v&&c.parent===(par||null))){toast('این دسته از قبل هست','','err');return false;}
    const c={id:uid(),name:v,parent:par||null,pub:false};S.cats.push(c);save();if(src==='np'&&UI.np){if(c.parent){UI.np.top=c.parent;UI.np.cat=c.id;}else{UI.np.top=c.id;UI.np.cat=c.id;}npRender();}else refresh();toast('دسته اضافه شد');}});
  A.ncPar=id=>{const v=$('#ncat').value;par=id||'';sh.render();$('#ncat').value=v;};setTimeout(()=>$('#ncat')&&$('#ncat').focus(),400);};
A.catEdit=id=>{const c=catById(id);if(!c)return;if(c.pub){toast('دسته عمومی است','نام دسته‌های عمومی را الان تعیین می‌کند','info');return;}const n=S.products.filter(p=>inCat(p,id)).length;
  const sh=sheet('ویرایش دسته',()=>`<div class="pad"><input class="input" id="ecat" value="${esc(c.name)}"><button class="btn danger mt16" data-act="catDel">${ic('trash')}حذف دسته</button>${n?`<p class="muted small center">${fa(n)} محصول این دسته به «${esc(c.parent?catById(c.parent).name:'بدون دسته')}» منتقل می‌شوند.</p>`:''}</div>`,{right:'ذخیره',onRight:()=>{const v=$('#ecat').value.trim();if(!v)return false;c.name=v;save();refresh();toast('ذخیره شد');}});
  A.catDel=()=>{S.cats=S.cats.filter(x=>x.id!==id&&x.parent!==id);S.products.forEach(p=>{if(p.cat===id)p.cat=c.parent||'';});UI.pcat='';UI.psub='';save();sh.close();refresh();toast('دسته حذف شد');};};

/* ---------- ارسال تغییرات: cards, one per product ---------- */
SendScreen=function SendScreen(){const pend=pendingAll();const top=(t)=>wide()?`<div class="wnav"><button class="gbtn" data-act="back" aria-label="بازگشت">${ic('chevR')}</button><div class="wt"><span class="crumb">همگام‌سازی</span><h1>${t}</h1></div></div>`:navBar(t);
  if(!pend.length){const e=`<div class="scroll no-tab">${emptyV('checkc','همه کانال‌ها به‌روزند','تغییری برای ارسال نیست.','بازگشت','back')}</div>`;return wide()?`<div class="wpage"><div class="wcol narrow">${top('ارسال تغییرات')}${e}</div></div>`:top('ارسال تغییرات')+e;}
  const chs=[...new Set(pend.flatMap(x=>x.ch.map(c=>c.cid)))];const exp=chs.filter(c=>S.channels[c].status==='expired');const ok=chs.filter(c=>!exp.includes(c));
  const inner=`<div class="sendhead"><div class="grow"><b>${fa(pend.length)} محصول آماده ارسال</b><span>به ${fa(ok.length)} کانال فرستاده می‌شود${exp.length?` · ${exp.map(c=>OCH[c].name).join('، ')} فعلاً نه`:''}</span></div><div class="chbs">${chs.map(c=>chB(c,30)).join('')}</div></div>
    ${exp.map(c=>`<button class="expcard" data-act="reconnect|${c}">${chB(c,34)}<span class="grow"><b>اتصال ${OCH[c].name} قطع شده</b><span>تا دوباره وصل نشوید، تغییرها به این کانال نمی‌رسد.</span></span><span class="btn sm danger">وصل شوید</span></button>`).join('')}
    <div class="sendlist stagger">${pend.map(({p,ch})=>{const by={};ch.forEach(c=>(by[c.cid]=by[c.cid]||[]).push(c));return `<div class="scard2"><div class="sch">${thumbH(p,44)}<div class="grow"><b>${esc(p.name)}</b><span>${fa(ch.length)} تغییر</span></div><button class="link" data-act="product|${p.id}">دیدن${ic('chevL')}</button></div><div class="scl">${Object.entries(by).map(([cid,cs])=>`<div class="scr ${S.channels[cid].status==='expired'?'bad':''}">${chB(cid,26)}<span class="grow">${cs.map(c=>changeText(c).replace(OCH[cid].name+': ','').replace(' '+OCH[cid].name,'').replace('در '+OCH[cid].name,'')).join('، ')}</span>${S.channels[cid].status==='expired'?'<span class="xs red">منتظر اتصال</span>':''}</div>`).join('')}</div></div>`;}).join('')}</div>`;
  const btm=`<div class="bottom"><button class="btn primary" data-act="doSend" ${ok.length?'':'disabled'}>${ic('send')}${ok.length?`ارسال به ${fa(ok.length)} کانال`:'اول کانال را وصل کنید'}</button></div>`;
  if(wide())return `<div class="wpage"><div class="wcol narrow">${top('ارسال تغییرات')}<div class="scroll no-tab"><div class="wwrap">${inner}</div></div>${btm}</div></div>`;
  return `${top('ارسال تغییرات')}<div class="scroll no-tab"><div class="pad">${inner}</div></div>${btm}`;};

/* ---------- ورود و خروج اکسل ---------- */
A.excel=()=>push(ExcelScreen,{});
const csvRow=a=>a.map(x=>`"${String(x).replace(/"/g,'""')}"`).join(',');
function dlCsv(name,rows){const csv='﻿'+rows.map(csvRow).join('\n');try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download=name;document.body.appendChild(a);a.click();a.remove();}catch(e){}}
const XHEAD=['نام محصول','دسته','رنگ','سایز','کد کالا (SKU)','بارکد','قیمت پایه (تومان)','موجودی'];
A.xSample=()=>{dlCsv('alan-sample.csv',[XHEAD,['تی‌شرت نخی (نمونه)','پوشاک › تی‌شرت','مشکی','M','TS-BLK-M','6260000000011','450000','12'],['تی‌شرت نخی (نمونه)','پوشاک › تی‌شرت','مشکی','L','TS-BLK-L','6260000000028','450000','8'],['کیف دوشی (نمونه)','اکسسوری › کیف','قهوه‌ای','','BG-BRN','6260000000035','1890000','5']]);toast('فایل نمونه آماده شد','ردیف‌های «(نمونه)» را پاک کنید و محصولات خودتان را بنویسید');};
A.xExport=()=>{const rows=[XHEAD];S.products.forEach(p=>p.variants.forEach(v=>{const ci=p.attrs.findIndex(a=>a.name==='رنگ'),si=p.attrs.findIndex(a=>a.name==='سایز');rows.push([p.name,catPath(p.cat),ci>=0?v.opts[ci]:'',si>=0?v.opts[si]:'',v.sku,v.barcode,vBase(p,v),v.stock]);}));dlCsv('alan-products.csv',rows);toast('خروجی اکسل آماده شد',`${fa(rows.length-1)} ردیف`);};
ON.xFile=(v,t)=>{const f=t.files&&t.files[0];if(!f)return;const rd=new FileReader();rd.onload=()=>{const lines=String(rd.result).split(/\r?\n/).filter(l=>l.trim());const rows=lines.slice(1).map(l=>l.split(',').map(c=>c.replace(/^"|"$/g,'').trim()));UI.ximp={name:f.name,rows:rows.filter(r=>r[0]&&!/\(نمونه\)/.test(r[0])),sample:rows.filter(r=>/\(نمونه\)/.test(r[0]||'')).length};refresh();};rd.readAsText(f);};
A.xApply=()=>{const im=UI.ximp;if(!im)return;let up=0;im.rows.forEach(r=>{const sku=(r[4]||'').toUpperCase();S.products.forEach(p=>p.variants.forEach(v=>{if(v.sku===sku){const st=parseNum(r[7]);const pr=parseNum(r[6]);if(st||st===0){v.stock=st;}if(pr)v.price=pr;up++;}}));});save();UI.ximp=null;refresh();toast('اکسل وارد شد',`${fa(up)} تنوع به‌روز شد`);};
function ExcelScreen(){const im=UI.ximp;const inner=`<div class="xcard"><span class="tile">${ic('file')}</span><div class="grow"><b>فایل نمونه</b><span>ستون‌ها و چند ردیف «(نمونه)» دارد؛ همان را پر کنید.</span></div><button class="btn sm gray" data-act="xSample">${ic('down')}دریافت فایل نمونه</button></div>
  <div class="xcard"><span class="tile">${ic('up')}</span><div class="grow"><b>ورود از اکسل</b><span>فایل CSV یا اکسل ذخیره‌شده به CSV. کد کالا (SKU) برای پیدا کردن تنوع‌ها به کار می‌رود.</span></div><label class="btn sm primary">${ic('up')}انتخاب فایل<input type="file" accept=".csv,text/csv" data-on="xFile" hidden></label></div>
  ${im?`<div class="xprev"><b>${esc(im.name)}</b><span>${fa(im.rows.length)} ردیف آماده${im.sample?` · ${fa(im.sample)} ردیف نمونه نادیده گرفته شد`:''}</span><div class="glist mt8">${im.rows.slice(0,4).map(r=>`<div class="li"><div class="grow"><div class="t1">${esc(r[0])}</div><div class="t2 ltr" style="text-align:right">${esc(r[4]||'')}</div></div><span class="val num">${esc(r[7]||'')} عدد</span></div>`).join('')}</div><button class="btn primary mt12" data-act="xApply">${fa(im.rows.length)} ردیف وارد شود</button></div>`:''}
  <div class="xcard"><span class="tile">${ic('down')}</span><div class="grow"><b>خروجی اکسل</b><span>همه محصولات و تنوع‌ها با قیمت پایه و موجودی.</span></div><button class="btn sm gray" data-act="xExport">${ic('down')}دریافت خروجی</button></div>`;
  if(wide())return `<div class="wpage"><div class="wcol narrow"><div class="wnav"><button class="gbtn" data-act="back" aria-label="بازگشت">${ic('chevR')}</button><div class="wt"><span class="crumb">محصولات</span><h1>ورود و خروج اکسل</h1></div></div><div class="scroll no-tab"><div class="wwrap">${inner}</div></div></div></div>`;
  return `${navBar('ورود و خروج اکسل')}<div class="scroll no-tab"><div class="pad xwrap">${inner}</div></div>`;}

/* ---------- پروفایل (Apple-style grouped lists) ---------- */
const chTotal=()=>connectedCh().length+manualCh().filter(c=>c!=='other').length;
function profileInner(){const u=S.user,sub=S.sub,pl=PLANS.find(p=>p.id===sub.plan)||PLANS[1];const ending=sub.left<=5;const exp=connectedCh().filter(c=>S.channels[c].status==='expired').length;
  return `<button class="mecard" data-act="editMe"><span class="avatar">${meInitial()}</span><span class="grow"><b>${esc(u.name)}</b><span>${u.phone?'<span class="ltr">'+fa(u.phone)+'</span> · ':''}ویرایش نام و فروشگاه</span></span>${ic('chevL','chev')}</button>
    <button class="subc ${ending?'ending':''}" data-act="plans"><span class="tile">${ic('crown')}</span><span class="grow"><b>اشتراک ${pl.name}</b><span>${ending?'به‌زودی تمام می‌شود؛ تمدید کنید':fa(sub.left)+' روز مانده'}</span><span class="sbar2"><i style="width:${Math.round(sub.left/sub.total*100)}%"></i></span></span>${ic('chevL','chev')}</button>
    <div class="glabel">فروشگاه</div><div class="glist">
      ${li({icon:'store',title:'فروشگاه‌ها',val:esc(u.shop),act:'storeSw'})}
      ${li({icon:'link',title:'کانال‌های فروش',sub:exp?`<span style="color:var(--red)">${fa(exp)} کانال نیاز به اتصال دارد</span>`:`${fa(connectedCh().length)} وصل · ${fa(manualCh().filter(c=>c!=='other').length)} دستی`,val:fa(chTotal())+' کانال',act:'channels'})}
      ${li({icon:'tag',title:'استراتژی‌های قیمت',val:fa(S.strategies.length),act:'strategies'})}
      ${li({icon:'pct',title:'تخفیف‌ها',val:discLiveN()?fa(discLiveN())+' فعال':'',act:'discounts'})}
      ${li({icon:'grid',title:'دسته‌بندی‌ها',val:fa(S.cats.length),act:'cats'})}
      ${li({icon:'history',title:'تاریخچه ارسال‌ها',val:fa(S.versions.length),act:'history'})}</div>
    <div class="glabel">حساب</div><div class="glist">
      ${li({icon:'users',title:'تیم',val:fa(S.team.length)+' نفر',act:'team'})}
      ${li({icon:'bell',title:'اعلان‌ها',val:unread()?fa(unread())+' تازه':'',act:'notifs'})}
      ${li({icon:'settings',title:'تنظیمات',act:'settings'})}</div>
    <div class="glist mt16"><button class="li" data-act="logout"><span class="tile red">${ic('logout')}</span><div class="grow t1" style="color:var(--red)">خروج از حساب</div></button></div>
    <div class="muted tiny center mt16">الان · نسخه ۱٫۰</div>`;}
TABS.profile=()=>wide()?`<div class="wpage"><div class="wcol">${wideHdr('پروفایل',esc(S.user.shop))}<div class="scroll"><div class="wwrap prof3">${profileInner()}</div></div></div></div>`:`${rootHdr('پروفایل')}<div class="scroll"><div class="pad stagger prof3">${profileInner()}</div></div>`;

/* ---------- تنظیمات: a visual appearance picker; the low-stock alert opens its own sheet ---------- */
const themeCard=(k,l)=>`<button class="thc ${S.settings.theme===k?'on':''}" data-act="theme2|${k}" aria-pressed="${S.settings.theme===k}"><span class="thp ${k}"><i></i><i></i><i></i></span><span class="thl">${S.settings.theme===k?ic('checkc'):'<i class="rad"></i>'}${l}</span></button>`;
SettingsScreen=function SettingsScreen(){const st=S.settings;const lowTxt=st.lowMode==='pct'?`${fa(st.lowPct)}٪ آخرین ورود کالا`:`${fa(st.low)} عدد یا کمتر`;
  const inner=`<div class="glabel">ظاهر</div><div class="throw">${themeCard('light','روشن')}${themeCard('dark','تیره')}${themeCard('system','خودکار')}</div><p class="muted small lh m0 thnote">«خودکار» مثل تنظیم گوشی یا رایانه‌تان روشن و تیره می‌شود.</p>
  <div class="glabel">اعلان و هشدار</div><div class="glist">
    <div class="li"><div class="grow"><div class="t1">اعلان‌ها</div><div class="t2">خطای ارسال، موجودی کم، تمدید اشتراک</div></div>${tg(st.notif,'stNotif')}</div>
    ${li({title:'هشدار موجودی کم',sub:'برای همه محصولات؛ هر محصول می‌تواند جدا باشد',val:lowTxt,act:'lowSheet'})}</div>
  <div class="glabel">قیمت</div><div class="glist">${li({title:'ارز پایه فروشگاه',sub:'محصول‌های تازه با این ارز قیمت می‌خورند',val:CURS[shopCur()].l,act:'shopCur'})}${li({title:'نرخ ارز و طلا',sub:`خودکار · ${everyTxt(R_().every)}`,val:`دلار ${short(R_().usd)}`,act:'rates'})}</div>
  <div class="glabel">همگام‌سازی</div><div class="glist">
    <div class="li"><div class="grow"><div class="t1">ارسال خودکار موجودی</div><div class="t2">بعد از هر سفارش یا ورود کالا، موجودی کانال‌ها به‌روز شود</div></div>${tg(st.autoStock,'autoStock')}</div></div>
  <div class="glabel">حالت‌های نمایشی</div><div class="glist">
    <div class="li"><div class="grow"><div class="t1">قطع اینترنت</div><div class="t2">بنر آفلاین و خطای ارسال</div></div>${tg(UI.fakeOff,'fakeOff')}</div>
    <div class="li"><div class="grow"><div class="t1">نزدیک پایان اشتراک</div><div class="t2">کارت اشتراک در پروفایل</div></div>${tg(S.sub.left<=5,'fakeEnd')}</div>
    ${li({title:'فروشگاه خالی',sub:'همه حالت‌های خالی را ببینید',act:'fakeEmpty'})}
    ${li({title:'ورود از اول',sub:'خوش‌آمد، شماره، کد تأیید',act:'restartOb'})}
    <button class="li" data-act="resetDemo"><div class="grow t1" style="color:var(--red)">بازنشانی داده‌های نمونه</div></button></div>
  <div class="muted tiny center mt16">الان · نسخه ۱٫۰</div>`;
  if(wide())return `<div class="wpage"><div class="wcol narrow"><div class="wnav"><button class="gbtn" data-act="back" aria-label="بازگشت">${ic('chevR')}</button><div class="wt"><h1>تنظیمات</h1></div></div><div class="scroll no-tab"><div class="wwrap set3">${inner}</div></div></div></div>`;
  return `${navBar('تنظیمات')}<div class="scroll no-tab"><div class="pad set3">${inner}</div></div>`;};
A.theme2=k=>{S.settings.theme=k;save();applyTheme();refresh();};

/* ---------- کانال‌ها: cards on every size ---------- */
{ChannelsScreen=function ChannelsScreen(p){const con=connectedCh();const avail=[...Object.keys(OCH).filter(c=>!con.includes(c)),...Object.keys(EXTRA_CH).filter(c=>!OCH[c])];
  const card=c=>{const st=S.channels[c];const bad=st.status==='expired';const on=S.products.filter(p=>p.ch[c]&&p.ch[c].on).length;const pend=S.products.filter(p=>changesFor(p).some(x=>x.cid===c)).length;
    return `<div class="chcard ${bad?'bad':''}"><div class="cch">${chB(c,44)}<div class="grow"><b>${OCH[c].name}</b><span class="${bad?'red':'green'}">${bad?'اتصال قطع شده':'وصل'}</span></div></div><div class="ccs"><div><span>محصول</span><b class="num">${fa(on)}</b></div><div><span>آماده ارسال</span><b class="num">${fa(pend)}</b></div><div><span>آخرین ارسال</span><b>${ago(st.last)}</b></div></div><div class="ccb">${bad?`<button class="btn sm danger" data-act="reconnect|${c}">وصل شوید</button>`:`<button class="btn sm gray" data-act="channel|${c}">تنظیمات</button>`}</div></div>`;};
  const body=`<div class="glabel">کانال‌های وصل</div><div class="chgrid">${con.map(card).join('')}</div>
    ${avail.length?`<div class="glabel">افزودن کانال</div><div class="chgrid">${avail.map(c=>{const d=OCH[c]||EXTRA_CH[c];return `<div class="chcard add"><div class="cch">${chB(c,44)}<div class="grow"><b>${d.name}</b><span>${d.desc}</span></div></div><div class="ccb">${d.soon?'<span class="tagx">به‌زودی</span>':`<button class="btn sm primary" data-act="connect|${c}">وصل کردن</button>`}</div></div>`;}).join('')}</div>`:''}
    <div class="glabel">حضوری و شبکه‌های اجتماعی</div><p class="muted small lh m0" style="margin-bottom:10px">اتصال لازم ندارند؛ روشن‌ها موقع ثبت سفارش نشان داده می‌شوند.</p><div class="chgrid">${MANUAL.filter(k=>k!=='other').map(k=>`<div class="chcard man"><div class="cch">${chB(k,40)}<div class="grow"><b>${SCH[k].name}</b><span>${manualCh().includes(k)?'روشن':'خاموش'}</span></div>${tg(manualCh().includes(k),'manTog|'+k)}</div></div>`).join('')}</div>`;
  if(!wide())return `${navBar('کانال‌های فروش')}<div class="scroll no-tab"><div class="pad chph">${body}</div></div>`;
  return `<div class="wpage"><div class="wcol"><div class="wnav"><button class="gbtn" data-act="back" aria-label="بازگشت">${ic('chevR')}</button><div class="wt"><span class="crumb">${fa(chTotal())} کانال</span><h1>کانال‌های فروش</h1></div></div><div class="scroll no-tab"><div class="wwrap">${body}</div></div></div></div>`;};}

/* ---------- record sale: the price depends on the channel, so it shows in the cart ---------- */
const salePrice=(p,v,ch)=>OCH[ch]&&S.channels[ch]&&S.channels[ch].connected&&vPrice(p,v,ch)?vPrice(p,v,ch):discPrice(p,vBase(p,v),ch);
const repriceCart=()=>{S.cart.items.forEach(i=>{const p=P_(i.pid),v=p&&V_(p,i.vid);if(v)i.price=salePrice(p,v,S.cart.channel);});};
{const _ca=cartAdd;cartAdd=function(pid,vid,q){const r=_ca(pid,vid,q);if(r)repriceCart();save();return r;};}
A.cartCh=i=>{S.cart.channel=manualCh()[+i];repriceCart();save();refresh();};

/* ---------- liquid glass: fixed headers float over the content and turn to glass when it scrolls under them ---------- */
function glassChrome(el){if(UI.bp!=='m'||!el)return;const sc=[...el.children].find(c=>c.classList&&c.classList.contains('scroll'));if(!sc||el.querySelector(':scope>.pnav'))return;
  let ch=el.querySelector(':scope>.chrome');if(!ch){const pre=[];for(const c of el.children){if(c===sc)break;pre.push(c);}if(!pre.length)return;ch=document.createElement('div');ch.className='chrome';el.insertBefore(ch,pre[0]);pre.forEach(n=>ch.appendChild(n));}
  const set=()=>{sc.style.paddingTop=ch.offsetHeight+'px';};set();try{new ResizeObserver(set).observe(ch);}catch(e){}
  const on=()=>ch.classList.toggle('on',sc.scrollTop>2);sc.addEventListener('scroll',on,{passive:true});on();}
{const _ri=renderInto;renderInto=function(el,fn,params){const sc=el.querySelector('.scroll');const top=sc?sc.scrollTop:0;_ri(el,fn,params);glassChrome(el);const ns=el.querySelector('.scroll');if(ns&&top)ns.scrollTop=top;};}
