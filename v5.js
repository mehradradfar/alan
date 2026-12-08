/* ===== v5 (Dec 8): سفارش everywhere, گزارش as its own tab, settings inside the avatar, a page-wide period on the dashboard,
   multi-level categories, product description + purchase price + per-variant channels in the last step, automatic rates, email ===== */

/* ---------- گزارش: its own tab (above سفارش‌ها), no longer inside the orders tab ---------- */
TBI.report=['<path d="M3.8 20.2h16.4"/><rect x="5.2" y="11.2" width="3.4" height="6.6" rx="1.2"/><rect x="10.3" y="6.8" width="3.4" height="11" rx="1.2"/><rect x="15.4" y="3.8" width="3.4" height="14" rx="1.2"/>',
  '<g fill="currentColor" stroke="none"><rect x="3" y="19.3" width="18" height="1.9" rx=".95"/><rect x="4.6" y="10.4" width="4.6" height="7.9" rx="1.6"/><rect x="9.7" y="6" width="4.6" height="12.3" rx="1.6"/><rect x="14.8" y="3" width="4.6" height="15.3" rx="1.6"/></g>'];
P.listtree='<path d="M9 6h11M14.5 12h5.5M14.5 18h5.5"/><circle cx="4.5" cy="6" r="1"/><circle cx="10" cy="12" r="1"/><circle cx="10" cy="18" r="1"/>';
NAVK.ReportScreen='report';
const RPT_DAYS=[7,30,90];
TABS.report=p=>{const h=ReportScreen(p);const chips=chipsRow(['۷ روز','۳۰ روز','۹۰ روز'],RPT_DAYS.indexOf(UI.rpd),'rpdi');
  if(wide()){const i=h.indexOf('<div class="wnav">'),j=h.indexOf('<div class="scroll">');if(i<0||j<0)return h;
    return h.slice(0,i)+wideHdr('گزارش',`سفارش‌ها و درآمد · ${fa(UI.rpd)} روز اخیر`)+`<div class="rbar">${chips}</div>`+h.slice(j);}
  return h.replace(navBar('گزارش'),rootHdr('گزارش',[])).replace('<div class="scroll no-tab">','<div class="scroll">');};
TABS.report.after=(el,p)=>{ReportScreen.after&&ReportScreen.after(el,p);};
A.report=()=>{if(UI.overlay)UI.overlay.close();while(UI.stack.length)popNow();switchTab('report');if(typeof sideRender==='function')sideRender(true);};
{const _sw=switchTab;switchTab=function(k){return _sw(k==='reports'?'report':k);};}
insightH=function(){return '';};
const TAB_LIST=[['home','داشبورد'],['products','محصولات'],['report','گزارش'],['sales','سفارش‌ها'],['profile','پروفایل']];
{const _sh=shell;shell=function(){_sh();const m=$('#tabbar .tb-main');if(m)m.innerHTML=TAB_LIST.map(([k,l])=>`<button class="tb-item" data-tab="${k}">${tbIc(k)}<span>${l}</span></button>`).join('');};}

/* ---------- side menu: داشبورد · محصولات · گزارش · سفارش‌ها; channels and settings live under the avatar ---------- */
const meNeeds=()=>(!S.user.email?1:0)+(connectedCh().some(c=>S.channels[c].status==='expired')?1:0);
const ACC_KEYS=['profile','history','cats','strategies','team','plans','settings','channels','send','discounts'];
railH=function(k,exp,un){const it=(key,l,i,dot)=>`<button class="ritem ${k===key?'on':''}" data-act="nav|${key}" aria-current="${k===key}"><span class="rp">${ic(i)}${dot?'<i class="rdot"></i>':''}</span><span class="rl">${l}</span></button>`;
  return `<div class="rail"><button class="rlogo" data-act="storeSw" aria-label="تغییر فروشگاه" title="${esc(S.user.shop)}">${LOGO.replace('logo-big','slogo')}</button><button class="rfab" data-act="railFab" aria-label="کار جدید">${ic('plus')}</button>
  ${it('home','داشبورد','dash')}${it('products','محصولات','box')}${it('report','گزارش','chart')}${it('sales','سفارش‌ها','doc',un>0)}
  <span class="grow"></span><button class="ravatar ${ACC_KEYS.includes(k)?'on':''}" data-act="meMenu" aria-label="حساب کاربری و تنظیمات" aria-haspopup="menu">${meInitial()}${meNeeds()?'<i class="rdot"></i>':''}</button></div>`;};
sbarH=function(k,pend,todayN,exp){const col=!!S.settings.sideCol;const dev=$('#dev');if(dev)dev.dataset.sc=col?'1':'';const acc=ACC_KEYS.includes(k);
  const it=(key,l,i,cnt,dot,cls='')=>`<button class="sitem ${cls} ${k===key?'on':''}" data-act="nav|${key}" aria-current="${k===key}" ${col?`title="${l}" aria-label="${l}"`:''}>${ic(i)}<span class="grow sl">${l}</span>${dot||(col&&cnt)?'<i class="sdot"></i>':''}${cnt&&!col?`<span class="scnt num">${fa(cnt)}</span>`:''}</button>`;
  const tog=`<button class="gbtn sm sbtog" data-act="sideTog" aria-label="${col?'باز کردن منو':'جمع کردن منو'}" title="${col?'باز کردن منو':'جمع کردن منو'}">${ic('sidebar')}</button>`;const need=meNeeds();
  return `<div class="sbar ${col?'col':''}"><div class="sbtop"><button class="sbrand" data-act="storeSw" ${col?`title="${esc(S.user.shop)}"`:''}>${LOGO.replace('logo-big','slogo')}<span class="grow sl"><b>${esc(S.user.shop)}</b><span>تغییر فروشگاه</span></span>${col?'':ic('chevD')}</button>${col?'':tog}</div>${col?tog:''}
  ${it('home','داشبورد','dash')}${it('products','محصولات','box')}${it('report','گزارش','chart')}${it('sales','سفارش‌ها','doc',todayN,false,todayN?'pend':'')}
  <span class="grow"></span>
  <button class="suser ${acc?'on':''}" data-act="meMenu" aria-haspopup="menu" aria-label="حساب کاربری و تنظیمات" ${col?`title="${esc(S.user.name)}"`:''}><span class="avatar sm">${meInitial()}${need?'<i class="adot"></i>':''}</span><span class="grow sl"><b>${esc(S.user.name)}</b><span>${need&&!S.user.email?'<em class="incom">حساب کامل نیست</em>':esc(S.user.shop)}</span></span>${col?'':ic('chevU')}</button></div>`;};
P.chevU=P.chevU||'<path d="m6 15 6-6 6 6"/>';
/* the avatar opens a small menu: account, channels, settings, sign out */
A.meMenu=t=>{const btn=(t&&t.nodeType===1?t.closest('button'):null)||$$('[data-act="meMenu"]').find(e=>e.offsetParent);if(!btn)return;if(UI.nmenu){closeNewMenu();return;}
  const exp=connectedCh().filter(c=>S.channels[c].status==='expired').length;
  const items=[['user','حساب کاربری',S.user.email?'':'کامل نیست · ایمیل را اضافه کنید','nav|profile',!S.user.email],['link','کانال‌های فروش',exp?`${fa(exp)} کانال نیاز به اتصال دارد`:'','channels',!!exp],['settings','تنظیمات','','settings'],['logout','خروج از حساب','','logout','','red']];
  const dev=$('#dev');const r=btn.getBoundingClientRect(),dr=dev.getBoundingClientRect(),k=dr.width/dev.clientWidth||1;
  const sc=document.createElement('div');sc.className='npscrim';dev.appendChild(sc);const m=document.createElement('div');m.className='dmenu memenu';m.setAttribute('role','menu');
  m.innerHTML=`<div class="mmh"><span class="avatar sm">${meInitial()}</span><span class="grow"><b>${esc(S.user.name)}</b><span>${S.user.email?esc(S.user.email):`<span class="ltr">${fa(S.user.phone||'')}</span>`}</span></span></div>`+items.map(([i,l,sub,a,dot,cls],x)=>`<button class="${cls||''}" role="menuitem" data-act="mmPick|${x}"><span class="tile">${ic(i)}</span><span class="grow">${l}${sub?`<small class="${dot?'warn':''}">${sub}</small>`:''}</span>${dot?'<i class="mdot"></i>':''}</button>`).join('');
  dev.appendChild(m);const h=m.offsetHeight,w=m.offsetWidth;const R=(r.right-dr.left)/k;m.style.left=Math.max(12,Math.min(R-w,dev.clientWidth-w-12))+'px';m.style.top=Math.max(12,(r.top-dr.top)/k-h-8)+'px';
  requestAnimationFrame(()=>m.classList.add('in'));const close=()=>{sc.remove();m.remove();UI.nmenu=null;};UI.nmenu={sc,m};sc.addEventListener('click',close);
  A.mmPick=x=>{close();const [n,...rest]=items[+x][3].split('|');A[n]&&A[n](...rest);};};
P.user=P.user||'<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c1.2-3.6 4.1-5.5 7.5-5.5s6.3 1.9 7.5 5.5"/>';

/* ---------- account: email is optional at sign-up; the profile says the account is not complete; a plan needs it ---------- */
const emailOk=e=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(e||'').trim());
{const _pi=profileInner;profileInner=function(){let h=_pi();h=h.replace(/\$\{li\(\{icon:'bell'[\s\S]*?\}\)\}/,'');
  h=h.replace(/<button class="li"[^>]*data-act="notifs"[^>]*>[\s\S]*?<\/button>/,'');
  const inc=!S.user.email?`<button class="incard" data-act="editMe"><span class="tile">${ic('alert')}</span><span class="grow"><b>حساب شما کامل نیست</b><span>ایمیل را اضافه کنید؛ برای شروع اشتراک و بازیابی حساب لازم است.</span></span><span class="btn sm primary">تکمیل حساب</span></button>`:'';
  h=h.replace(/(<button class="mecard"[\s\S]*?<\/button>)/,`$1${inc}`);
  if(S.user.email)h=h.replace('ویرایش نام و فروشگاه',`<span class="ltr">${esc(S.user.email)}</span>`);return h;};}
A.editMe=(after)=>{const sh=sheet('ویرایش پروفایل',()=>`<div class="pad"><div class="lbl" style="margin-top:0">نام شما</div><input class="input" id="emn" value="${esc(S.user.name)}"><div class="lbl">نام فروشگاه</div><input class="input" id="ems" value="${esc(S.user.shop)}">
  <div class="lbl">ایمیل ${S.user.email?'':'<span class="req">برای تکمیل حساب</span>'}</div><input class="input ltr" id="eme" type="email" inputmode="email" autocomplete="email" placeholder="name@example.com" value="${esc(S.user.email||'')}"><div id="emerr"></div></div>`,{right:'ذخیره',onRight:()=>{const n=$('#emn').value.trim(),s=$('#ems').value.trim(),e=$('#eme').value.trim();
    if(!n||!s){toast('نام و نام فروشگاه را پر کنید','','err');return false;}if(e&&!emailOk(e)){$('#emerr').innerHTML=`<div class="err-text">${ic('alert')}ایمیل درست نیست؛ مثلاً name@example.com</div>`;return false;}
    const was=!!S.user.email;S.user.name=n;S.user.shop=s;S.user.email=e;const me=S.team.find(t=>t.me);if(me)me.name=n;save();refresh();sideRender(true);Object.values(UI.tabEls).forEach(x=>x.dataset.stale='1');toast(e&&!was?'حساب کامل شد':'ذخیره شد');if(typeof after==='function')setTimeout(after,300);}});};
/* starting a plan needs an email */
function emailGate(then){const sh=sheet('ایمیل برای شروع اشتراک',()=>`<div class="pad"><p class="muted lh m0">برای شروع اشتراک، فاکتور و بازیابی حساب به ایمیل نیاز داریم. فقط برای همین کارها استفاده می‌شود.</p><div class="lbl">ایمیل</div><input class="input ltr" id="gte" type="email" inputmode="email" autocomplete="email" placeholder="name@example.com"><div id="gterr"></div></div>`,{left:'انصراف',right:'ادامه',onRight:()=>{const e=$('#gte').value.trim();
  if(!emailOk(e)){$('#gterr').innerHTML=`<div class="err-text">${ic('alert')}${e?'ایمیل درست نیست؛ مثلاً name@example.com':'ایمیل را بنویسید'}</div>`;return false;}S.user.email=e;save();sideRender(true);setTimeout(then,320);}});setTimeout(()=>{const i=$('#gte');i&&i.focus();},380);}
{const _pay=A.pay;A.pay=(...a)=>{if(!S.user.email){emailGate(()=>_pay(...a));return;}return _pay(...a);};}
/* sign-up: an optional email on the shop step */
document.addEventListener('DOMContentLoaded',()=>{if(typeof OBS==='undefined')return;const _s=OBS.Shop;OBS.Shop=function(){const h=_s();const o=UI.ob;
    const blk=`<div class="lbl">ایمیل <span class="muted small">(اختیاری)</span></div><input class="input ltr" id="obe" type="email" inputmode="email" autocomplete="email" placeholder="name@example.com" value="${esc(o.email||'')}" data-on="obEmail"><p class="muted small m0 mt8 lh">اگر الان نمی‌نویسید، قبل از شروع اشتراک می‌پرسیم.</p>${o.eErr?`<div class="err-text">${ic('alert')}${o.eErr}</div>`:''}`;
    const k='<div class="lbl">چه می‌فروشید؟</div>';let x=h.includes(k)?h.replace(k,blk+k):h;const i=x.indexOf('<div class="obb"'),j=x.lastIndexOf('<div class="bottom">');if(i>0&&j>i)x=x.slice(0,i)+'<div class="scroll no-tab obsc">'+x.slice(i,j)+'</div>'+x.slice(j);return x;};
  ON.obEmail=v=>{UI.ob.email=v.trim();if(UI.ob.eErr){UI.ob.eErr='';}};
  const _n=A.obShopNext;A.obShopNext=()=>{const o=UI.ob;if(o.email&&!emailOk(o.email)){o.eErr='ایمیل درست نیست؛ مثلاً name@example.com';obRefresh();return;}o.eErr='';_n();};
  const _f=obFinish;obFinish=function(){const o=UI.ob;if(o&&!o.returning&&o.email&&emailOk(o.email))S.user.email=o.email;return _f();};A.obFinish=()=>obFinish();});

/* ---------- داشبورد: one period for the whole page (امروز · ۷ · ۳۰ · ۹۰ روز); recent orders above low stock and best sellers ---------- */
UI.hp=UI.hp||7;UI.hr=UI.hp;
const HP=[[1,'امروز'],[7,'۷ روز'],[30,'۳۰ روز'],[90,'۹۰ روز']];
const hpLabel=n=>n===1?'امروز':`${fa(n)} روز اخیر`;
const hpFrom=n=>{const t0=sod(Date.now());return n===1?t0:t0-(n-1)*DAY;};
/* the previous period is cut at the same time of day, so a half-finished today is not compared with a full day */
function hpRanges(n){const now=Date.now(),t0=sod(now);if(n===1)return {cur:sumRange(t0,now+1),prev:sumRange(t0-DAY,now-DAY+1),cmp:'نسبت به دیروز تا همین ساعت'};
  return {cur:sumRange(t0-(n-1)*DAY,now+1),prev:sumRange(t0-(2*n-1)*DAY,now-n*DAY+1),cmp:n===7?'نسبت به هفته قبل تا همین ساعت':`نسبت به ${fa(n)} روز قبل تا همین ساعت`};}
const hpSegH=()=>`<div class="rseg hpseg" role="group" aria-label="بازه داشبورد">${HP.map(([n,l])=>`<button class="${UI.hp===n?'on':''}" data-act="hp|${n}" aria-pressed="${UI.hp===n}">${l}</button>`).join('')}</div>`;
A.hp=n=>{UI.hp=+n;UI.hr=+n;haptic();refresh();};A.hr=A.hp;
{const _hc=homeChart;homeChart=function(){const n=UI.hp||7;if(n!==1){UI.hr=n;const o=_hc();const {cur,prev,cmp}=hpRanges(n);o.sub=`${toman(cur.rev)} · ${delta(cur.rev,prev.rev,cmp)}`;return o;}
  const now=Date.now(),t0=sod(now),h=new Date(now).getHours();const {cur,prev,cmp}=hpRanges(1);const H0=8,H1=Math.max(H0+2,Math.min(23,h+1));const vals=[],labels=[];
  for(let x=H0;x<=H1;x++){const a=t0+x*36e5,b=a+36e5;vals.push(S.sales.filter(s=>s.status==='done'&&s.t>=a&&s.t<b).reduce((q,s)=>q+saleTotal(s),0));labels.push(x===h?'اکنون':(x-H0)%3===0?fa(x)+':۰۰':'');}
  return {n:1,vals,labels,step:1,title:'سفارش‌های امروز، ساعت به ساعت',sub:`${toman(cur.rev)} · ${delta(cur.rev,prev.rev,cmp)}`};};}
best5H=function(){const n=UI.hp||7;const tops=best5(n);if(!tops.length)return `<div class="wnote">${ic('chart')}${n===1?'امروز':'در '+hpLabel(n)} سفارشی نبود.</div>`;
  return `<div class="list flush best">${tops.map(([pid,o],i)=>{const p=P_(pid);return `<button class="li" data-act="product|${pid}"><span class="rank ${i===0?'r1':''}">${fa(i+1)}</span>${thumbH(p,40)}<div class="grow"><div class="t1">${esc(p?p.name:'محصول حذف‌شده')}</div></div><div class="bv"><b class="num">${fa(o.q)} عدد</b><span class="num">${short(o.r)}</span></div></button>`;}).join('')}</div>`;};
const recentH=(n,d)=>{const recent=S.sales.slice(0,n);return recent.length?(d?`<div class="tbl stbl">${salesHead()}${salesRowsT(recent)}</div>`:`<div class="list flush">${recent.map(saleRow).join('')}</div>`):emptyV('bag','هنوز سفارشی ثبت نشده','اولین سفارش را ثبت کنید تا اینجا ببینید.','ثبت سفارش','sale');};
const chartEmpty=hc=>`در ${hc.n===1?'امروز':fa(hc.n)+' روز اخیر'} سفارشی ثبت نشده.`;
homeM=function(){const n=UI.hp||7;const {cur,prev}=hpRanges(n);const low=lowStock();const hc=homeChart();const from=hpFrom(n);const td=sumRange(sod(Date.now()),Date.now()+1);
  return `<div class="top-safe"></div><div class="hdr"><button class="shopbtn" data-act="storeSw"><span class="sub">سلام ${esc(S.user.name.split(' ')[0])}</span><span class="title">${esc(S.user.shop)}${ic('chevD')}</span></button><button class="gbtn" data-act="gsearch" aria-label="جستجو">${ic('search')}</button><button class="gbtn" data-act="notifs" aria-label="اعلان‌ها">${ic('bell')}${unread()?'<i class="badge"></i>':''}</button></div>
  <div class="hpbar">${hpSegH()}</div>
  <div class="scroll"><div class="stagger hm5">
    <div class="kgrid">${kpiSet(cur,prev)}</div>
    ${qaH()}
    <div class="sec chsec"><div class="h2">روند سفارش‌ها</div><div class="chctl">${hTogH()}</div></div><div class="chsub muted small">${hc.sub}</div>
    ${hc.vals.some(v=>v)?chartH(hc.vals,{type:UI.ht,hi:hc.vals.length-1,labels:hc.labels,step:hc.step,metric:'rev'}):`<div class="pad muted small" style="padding-block:28px;text-align:center">${chartEmpty(hc)}</div>`}
    <div class="sec"><div class="h2">سهم کانال‌ها</div><span class="muted small">${hpLabel(n)}</span></div><div class="pad">${pieH(from,{compact:true})}</div>
    <div class="sec"><div class="h2">سفارش‌های اخیر ${unseenPill()}</div><button class="link" data-act="sales">همه${ic('chevL')}</button></div><div class="pad">${recentH(4,false)}</div>
    <div class="sec"><div class="h2">موجودی کم</div>${low.length>3?`<button class="link" data-act="lowStock">همه ${fa(low.length)}${ic('chevL')}</button>`:''}</div><div class="pad">${lowH(3)}${low.length?`<button class="btn gray sm wfull" data-act="lowStock">${ic('inbox')}به‌روزرسانی موجودی</button>`:''}</div>
    <div class="sec"><div class="h2">پرفروش‌ها</div><span class="muted small">${hpLabel(n)}</span></div><div class="pad">${best5H()}</div>
    <div class="sec"><div class="h2">همگام‌سازی کانال‌ها</div></div><div class="pad">${syncH()}</div>
  </div></div>`;};
homeW=function(){const n=UI.hp||7;const {cur,prev}=hpRanges(n);const d=desk();const low=lowStock();const from=hpFrom(n);const td=sumRange(sod(Date.now()),Date.now()+1);
  const hc=homeChart();const chart=`<div class="wcard g2">${wch(hc.title,hc.sub,`<div class="chctl">${hTogH()}</div>`)}${hc.vals.some(v=>v)?chartH(hc.vals,{type:UI.ht,hi:hc.vals.length-1,labels:hc.labels,step:hc.step,metric:'rev',wide:true,h:d?220:190}):`<div class="wnote">${ic('chart')}${chartEmpty(hc)}</div>`}</div>`;
  return `<div class="wpage"><div class="wcol">${wideHdr('داشبورد',`<button class="shopsw" data-act="storeSw" aria-label="تغییر فروشگاه">${esc(S.user.shop)}${ic('chevD')}</button><i class="bsep"></i>${dayFull(Date.now())} ${jLabel(Date.now())}`)}<div class="hpbar w">${hpSegH()}<span class="muted small">همه بخش‌های داشبورد برای ${hpLabel(n)} است</span></div><div class="scroll"><div class="wwrap stagger">
    <div class="kgrid k4">${kpiSet(cur,prev)}</div>
    <div class="hg3">${chart}<div class="wcard w340">${wch('سهم کانال‌ها',hpLabel(n))}${pieH(from)}</div></div>
    <div class="wcard">${wch(`سفارش‌های اخیر ${unseenPill()}`,`امروز · ${fa(td.n)} سفارش`,allLink('sales','همه سفارش‌ها'))}${recentH(6,d)}</div>
    <div class="hg3 r2"><div class="wcard">${wch('موجودی کم',low.length?fa(low.length)+' تنوع':'',low.length>4?allLink('lowStock'):'')}${lowH(4)}${low.length?`<button class="btn gray sm" data-act="lowStock">${ic('inbox')}به‌روزرسانی موجودی</button>`:''}</div>
      <div class="wcard">${wch('پرفروش‌ها',hpLabel(n))}${best5H()}</div>
      <div class="wcard">${wch('همگام‌سازی کانال‌ها',pendingCount()?fa(pendingCount())+' محصول آماده ارسال':'همه به‌روزند')}${syncH()}</div></div>
  </div></div></div></div>`;};
A.sales=A.sales||(()=>{while(UI.stack.length)popNow();switchTab('sales');});

/* ---------- categories: any number of levels (دسته › زیر دسته › …) ---------- */
CAT_TREE.push({id:'c1a',name:'آستین کوتاه',parent:'c1',pub:true},{id:'c1b',name:'آستین بلند',parent:'c1',pub:true},{id:'c3a',name:'جین',parent:'c3',pub:true},{id:'c3b',name:'پارچه‌ای',parent:'c3',pub:true},{id:'c4a',name:'کتانی',parent:'c4',pub:true},{id:'c4b',name:'رسمی',parent:'c4',pub:true});
const catAnc=id=>{const out=[];let c=catById(id),g=0;while(c&&g++<12){out.unshift(c);c=c.parent?catById(c.parent):null;}return out;};
const catRoot=id=>{const a=catAnc(id);return a.length?a[0].id:'';};
function v5migrate(){if(!S||!S.cats)return;let ch=false;if(S.cats.some(c=>'parent' in c)&&!S.v5cats){CAT_TREE.filter(c=>/^c[134][ab]$/.test(c.id)).forEach(c=>{if(catById(c.parent)&&!catById(c.id))S.cats.push({...c});});
    const mv={p1:['c1','c1a'],p3:['c3','c3a'],p4:['c4','c4a']};S.products.forEach(p=>{const m=mv[p.id];if(m&&p.cat===m[0]&&catById(m[1]))p.cat=m[1];});S.v5cats=1;ch=true;}
  if(S.user&&S.user.email===undefined){S.user.email='';ch=true;}
  if(S.rates&&!S.rates.every){S.rates.every=1440;ch=true;}if(ch)save();}
{const _m=v4migrate;v4migrate=function(){_m();v5migrate();};}
CatsScreen=function CatsScreen(){const cnt=id=>S.products.filter(p=>inCat(p,id)).length;
  const row=(c,lv)=>{const kids=subCats(c.id);return `<div class="catrow" style="--lv:${lv}"><button class="li" data-act="catEdit|${c.id}"><div class="grow"><div class="t1">${esc(c.name)} ${c.pub?'':'<small class="mine">من</small>'}</div><div class="t2">${cnt(c.id)?fa(cnt(c.id))+' محصول':'خالی'}${kids.length?' · '+fa(kids.length)+' زیر دسته':''}</div></div>${c.pub?'':ic('chevL','chev')}</button><button class="gbtn sm" data-act="addCat|cats|${c.id}" aria-label="زیر دسته در ${esc(c.name)}" title="زیر دسته در «${esc(c.name)}»">${ic('plus')}</button></div>${kids.map(s=>row(s,lv+1)).join('')}`;};
  const body=topCats().map(t=>`<div class="catg"><div class="cath"><b class="grow">${esc(t.name)}</b><span class="tagx ${t.pub?'':'mine'}">${t.pub?'عمومی':'دسته من'}</span><span class="muted small">${fa(cnt(t.id))} محصول</span></div><div class="glist cattree">${subCats(t.id).map(c=>row(c,0)).join('')}<button class="li addsub" data-act="addCat|cats|${t.id}"><span class="tile">${ic('plus')}</span><div class="grow t1">زیر دسته من در «${esc(t.name)}»</div></button></div></div>`).join('');
  const inner=`<p class="muted small lh m0 catnote">دسته‌های عمومی را الان تعریف کرده و برای همه فروشگاه‌ها یکی است. دسته‌ها را تا هر چند سطح که لازم است زیر هم بسازید، مثلاً «پوشاک › تی‌شرت › آستین کوتاه».</p>${body}`;
  if(wide())return `<div class="wpage"><div class="wcol narrow"><div class="wnav"><button class="gbtn" data-act="back" aria-label="بازگشت">${ic('chevR')}</button><div class="wt"><h1>دسته‌بندی‌ها</h1></div><span class="grow"></span><button class="btn sm gray" data-act="addCat">${ic('plus')}دسته من</button></div><div class="scroll"><div class="wwrap">${inner}</div></div></div></div>`;
  return `${navBar('دسته‌بندی‌ها',{trail:'plus',trailAct:'addCat'})}<div class="scroll no-tab"><div class="pad">${inner}</div></div>`;};
A.addCat=(src,parent)=>{let par=typeof parent==='string'?parent:(src==='np'&&UI.np?(UI.np.cat||UI.np.top||''):'');
  const opts=()=>{const out=[];const walk=(c,lv)=>{out.push([c,lv]);subCats(c.id).forEach(s=>walk(s,lv+1));};topCats().forEach(c=>walk(c,0));return out;};
  const sh=sheet(par?'زیر دسته من':'دسته من',()=>`<div class="pad"><div class="lbl" style="margin-top:0">نام</div><input class="input" id="ncat" placeholder="${par?'مثلاً آستین کوتاه':'مثلاً لوازم مدرسه'}"><div class="lbl">داخل دسته</div>
    <div class="glist catpick"><button class="li ${!par?'on':''}" data-act="ncPar|"><div class="grow t1">دسته اصلی</div>${!par?ic('check'):''}</button>${opts().map(([c,lv])=>`<button class="li ${par===c.id?'on':''}" data-act="ncPar|${c.id}" style="--lv:${lv}"><div class="grow t1">${esc(c.name)}${lv?'':` <small class="muted">${c.pub?'عمومی':'من'}</small>`}</div>${par===c.id?ic('check'):''}</button>`).join('')}</div>
    <p class="muted small lh mt12">${par?`مسیر: ${esc(catPath(par))} › …`:'فقط شما این دسته را می‌بینید.'} ویژگی‌هایش (مثل رنگ و سایز) را موقع ساخت محصول انتخاب می‌کنید.</p></div>`,{right:'افزودن',onRight:()=>{const v=$('#ncat').value.trim();if(!v){toast('نام دسته را بنویسید','','err');return false;}if(S.cats.some(c=>c.name===v&&(c.parent||null)===(par||null))){toast('این دسته از قبل هست','','err');return false;}
    const c={id:uid(),name:v,parent:par||null,pub:false};S.cats.push(c);save();if(src==='np'&&UI.np){UI.np.cat=c.id;UI.np.top=catRoot(c.id);UI.np.err='';npRender();}else refresh();toast('دسته اضافه شد',catPath(c.id));}});
  A.ncPar=id=>{const v=$('#ncat').value;par=id||'';sh.render();$('#ncat').value=v;};setTimeout(()=>$('#ncat')&&$('#ncat').focus(),400);};
{const _cd=A.catEdit;A.catEdit=id=>{_cd(id);const _del=A.catDel;if(!_del)return;A.catDel=()=>{const c=catById(id);if(!c)return _del();const kill=new Set([id]);let grow=true;while(grow){grow=false;S.cats.forEach(x=>{if(x.parent&&kill.has(x.parent)&&!kill.has(x.id)){kill.add(x.id);grow=true;}});}
  S.products.forEach(p=>{if(kill.has(p.cat))p.cat=c.parent||'';});S.cats=S.cats.filter(x=>!kill.has(x.id));UI.pcat='';UI.psub='';UI.psub2='';save();UI.overlay&&UI.overlay.close();refresh();toast('دسته حذف شد');};};}
/* new product, step 1: a cascading picker for every level */
npCatH=function(d){const path=d.cat?catAnc(d.cat).map(c=>c.id):(d.top?[d.top]:[]);const chip=(c,on,act)=>`<button class="chip ${on?'on':''}" data-act="${act}">${esc(c.name)}${c.pub?'':' <small class="mine">من</small>'}</button>`;
  let h=`<div class="lbl">دسته</div><div class="chips wrap">${topCats().map(c=>chip(c,path[0]===c.id,'npCatL|'+c.id)).join('')}<button class="chip ghost" data-act="addCat|np|">${ic('plus')}دسته من</button></div>`;
  path.forEach((id,i)=>{const subs=subCats(id);if(!subs.length)return;h+=`<div class="lbl">زیر دسته «${esc(catById(id).name)}»</div><div class="chips wrap">${subs.map(c=>chip(c,path[i+1]===c.id,'npCatL|'+c.id)).join('')}<button class="chip ghost" data-act="addCat|np|${id}">${ic('plus')}زیر دسته من</button></div>`;});
  return h+`<p class="muted small lh mt8">${d.cat?`مسیر: <b>${esc(catPath(d.cat))}</b>`:'دسته‌های عمومی را الان تعریف کرده؛ «دسته من» فقط برای فروشگاه شماست.'}</p>`;};
A.npCatL=id=>{const d=UI.np;d.cat=id;d.top=catRoot(id);if(d.err&&!subCats(id).length)d.err='';haptic();npRender();};
{const _st=A.npStep;A.npStep=dd=>{const d=UI.np;if(+dd>0&&d.step===1&&d.name.trim()&&d.cat&&subCats(d.cat).length){d.err=`زیر دسته «${catById(d.cat).name}» را انتخاب کنید`;npRender();return;}return _st(dd);};}
delete PRESET['جنس'];
/* step bodies: no «مشخصات»; an optional description; «تنوع» and «دیگر ویژگی‌ها»; purchase price; per-variant channels */
const npDescH=d=>`<div class="lbl">شرح کالا <span class="muted small">(اختیاری)</span></div><textarea class="input ta" rows="4" maxlength="1000" data-on="npDesc" placeholder="مثلاً جنس، اندازه‌ها یا نکته‌های نگهداری؛ در کانال‌هایی که شرح دارند هم نشان داده می‌شود">${esc(d.desc||'')}</textarea>`;
ON.npDesc=v=>{UI.np.desc=v;};
const npKeys=d=>{const c=npCombos();return c.length?c.map(o=>o.join('|')):[''];};
const npKeyLbl=k=>k?k.split('|').join(' · '):'همه موجودی';
const npPv=(d,k)=>d.perV?(d.prices[k]||d.price):d.price;
const npStockOf=(d,k)=>k?(d.stocks[k]||0):(d.single||0);
function npCostH(d){const keys=npKeys(d);const multi=keys.length>1;const c=d.cost||0;const m=d.price&&c?Math.round((d.price-c)/d.price*100):null;
  return `<div class="lbl">قیمت خرید <span class="muted small">(اختیاری · برای حساب سود خالص)</span></div><div class="pricein sm"><input class="num" inputmode="numeric" data-on="npCost" placeholder="۰" value="${c?money(c):''}"><span>تومان</span></div>
    ${multi?`<div class="glist mt12"><div class="li"><div class="grow"><div class="t1">قیمت خرید جدا برای هر تنوع</div><div class="t2">اگر بعضی تنوع‌ها گران‌تر خریده شده‌اند</div></div>${tg(!!d.costV,'npCostV')}</div>${d.costV?keys.map(k=>`<div class="li"><div class="grow t1">${esc(npKeyLbl(k))}</div><span class="inlwrap"><input class="inl num" inputmode="numeric" data-on="npVCost|${encodeURIComponent(k)}" placeholder="${c?money(c):'۰'}" value="${d.costs&&d.costs[k]?money(d.costs[k]):''}"><span class="muted small">تومان</span></span></div>`).join(''):''}</div>`:''}
    <p class="muted small lh mt8" id="npcostn">${m!=null?`سود هر سفارش با قیمت پایه حدود <b class="num">${money(d.price-c)}</b> تومان (${fa(m)}٪)`:'اگر ننویسید، سود خالص با حاشیه تخمینی حساب می‌شود.'}</p>`;}
ON.npCost=(v,t)=>{const d=UI.np;d.cost=parseNum(v);const f=money(d.cost);if(t&&d.cost&&t.value!==f)t.value=f;const n=$('#npcostn');if(n){const m=d.price&&d.cost?Math.round((d.price-d.cost)/d.price*100):null;n.innerHTML=m!=null?`سود هر سفارش با قیمت پایه حدود <b class="num">${money(d.price-d.cost)}</b> تومان (${fa(m)}٪)`:'اگر ننویسید، سود خالص با حاشیه تخمینی حساب می‌شود.';}};
ON.npVCost=(v,k)=>{const d=UI.np;d.costs=d.costs||{};d.costs[decodeURIComponent(k)]=parseNum(v);};
A.npCostV=()=>{UI.np.costV=!UI.np.costV;npRender();};
const npVch=(d,cid,k)=>((d.vch||{})[cid]||{})[k]||{};
function npChListH(d){const keys=npKeys(d);
  return `<div class="pad npchs"><div class="glist">${Object.keys(OCH).map(cid=>{const conn=S.channels[cid]&&S.channels[cid].connected;if(!conn)return `<div class="li">${chB(cid,34)}<button class="grow" style="text-align:right" data-act="connect|${cid}"><div class="t1">${OCH[cid].name}</div><div class="t2">وصل نیست · <span class="lnk">وصل کنید</span></div></button></div>`;
      const st=strat(S.channels[cid].strategy);const on=!!d.ch[cid];const onN=keys.filter(k=>!npVch(d,cid,k).off).length;const sep=keys.filter(k=>npVch(d,cid,k).price).length;const cap=keys.filter(k=>npVch(d,cid,k).cap!=null).length;
      const p0=d.price?applyStr(npPv(d,keys[0]),st):0;
      return `<div class="li ${on?'':'off'}">${chB(cid,34)}<button class="grow" style="text-align:right" data-act="npChV|${cid}" ${on?'':'disabled'}><div class="t1">${OCH[cid].name}</div><div class="t2">${on?`${esc(st.name)}${p0?' · <b class="num" style="color:var(--text)">'+money(p0)+'</b>':''} · ${keys.length>1?`${fa(onN)} از ${fa(keys.length)} تنوع`:'همه موجودی'}${sep?` · ${fa(sep)} قیمت جدا`:''}${cap?` · ${fa(cap)} سقف موجودی`:''}`:'در این کانال فروخته نمی‌شود'}</div></button>${on?`<button class="gbtn sm" data-act="npChV|${cid}" aria-label="تنظیم تنوع‌ها در ${OCH[cid].name}">${ic('chevL')}</button>`:''}${tg(on,'npCh|'+cid)}</div>`;}).join('')}</div>
    <p class="muted small lh mt8">${ic('swap')} روی هر کانال بزنید تا برای هر تنوع جدا تعیین کنید: فروخته شود یا نه، قیمت جدا و سقف موجودی قابل فروش.</p></div>`;}
A.npChV=cid=>{const d=UI.np;if(!d.ch[cid])return;d.vch=d.vch||{};d.vch[cid]=d.vch[cid]||{};const keys=npKeys(d);
  const body=()=>{const st=strat(S.channels[cid].strategy);return `<div class="pad"><p class="muted small lh m0">${keys.length>1?'هر تنوع را جدا تنظیم کنید.':''} قیمت خالی یعنی قیمت با استراتژی کانال حساب می‌شود؛ سقف خالی یعنی همه موجودی در این کانال فروخته می‌شود.</p>
    <button class="li stratrow" data-act="npChStrat|${cid}"><div class="grow"><div class="t1">استراتژی قیمت</div><div class="t2">${esc(st.name)} · ${stratDesc(st)}</div></div><span class="lnk">تغییر</span></button></div>
    <div class="pad vchl">${keys.map(k=>{const o=npVch(d,cid,k);const auto=d.price?applyStr(npPv(d,k),st):0;const stock=npStockOf(d,k);const ek=encodeURIComponent(k);
      return `<div class="vchc ${o.off?'off':''}"><div class="vchh"><b class="grow">${esc(npKeyLbl(k))}</b><span class="muted small">${fa(stock)} عدد در انبار</span>${tg(!o.off,'npVOn|'+cid+'|'+ek)}</div>
      ${o.off?'<div class="muted small">این تنوع در این کانال فروخته نمی‌شود.</div>':`<div class="vchg"><label><span>قیمت در ${OCH[cid].name}</span><span class="inlwrap"><input class="inl num" inputmode="numeric" data-on="npVPr|${cid}|${ek}" placeholder="${auto?money(auto):'۰'}" value="${o.price?money(o.price):''}"><span class="muted small">تومان</span></span></label>
      <label><span>سقف موجودی قابل فروش</span><span class="inlwrap"><input class="inl num" inputmode="numeric" data-on="npVCap|${cid}|${ek}" placeholder="همه ${fa(stock)}" value="${o.cap!=null?fa(o.cap):''}"><span class="muted small">عدد</span></span></label></div>`}</div>`;}).join('')}</div>`;};
  const sh=sheet(`${OCH[cid].name} · ${keys.length>1?'تنوع‌ها':'قیمت و موجودی'}`,body,{left:'بستن',onClose:()=>setTimeout(npRender,10)});sh.el.classList.add('vchsheet');UI._npChSh=sh;
  A.npVOn=(c,k)=>{k=decodeURIComponent(k);const x=d.vch[c]=d.vch[c]||{};x[k]={...(x[k]||{}),off:!(x[k]&&x[k].off)};haptic();sh.render();};
  A.npChStrat=c=>{UI._stratCb=()=>{UI._stratCb=null;sh.render();};A.stratPick(c);};};
ON.npVPr=(v,c,k,t)=>{const d=UI.np;k=decodeURIComponent(k);const x=d.vch[c]=d.vch[c]||{};const n=parseNum(v);x[k]={...(x[k]||{}),price:n||null};if(t&&n){const f=money(n);if(t.value!==f)t.value=f;}};
ON.npVCap=(v,c,k)=>{const d=UI.np;k=decodeURIComponent(k);const x=d.vch[c]=d.vch[c]||{};const s=String(v).trim();x[k]={...(x[k]||{}),cap:s===''?null:parseNum(s)};};
{const _sb=npStepBody;npStepBody=function(d){S.cats.forEach(c=>{const r=catRoot(c.id);if(!CAT_ATTRS[c.id]&&CAT_ATTRS[r])CAT_ATTRS[c.id]=CAT_ATTRS[r];});let h=_sb(d);
  if(d.step===1)h=h.replace(/<div class="lbl">مشخصات[\s\S]*?افزودن مشخصه<\/button>/,npDescH(d));
  if(d.step===2)h=h.replace(/<div class="lbl">پیشنهاد برای «[^<]*»<\/div>/,'<div class="lbl">تنوع</div>').replace(/<div class="lbl">(ویژگی دیگر|ویژگی‌ها)<\/div>/,'<div class="lbl">دیگر ویژگی‌ها</div>');
  if(d.step===3){const k='<div class="lbl">کجا بفروشید؟</div></div>';const i=h.indexOf(k);if(i>=0)h=h.slice(0,i)+npCostH(d)+k+npChListH(d);}
  return h;};}
/* create / edit: keep description, purchase price and per-variant channel settings */
{const _nc=npCreate;npCreate=function(){const d=UI.np;const n=S.products.length;const r=_nc();const p=d.editId?P_(d.editId):(S.products[n]||S.products.find(x=>x.name===(d.name||'').trim()));
  if(p){p.desc=(d.desc||'').trim();if(d.cost)p.cost=d.cost;else delete p.cost;
    p.variants.forEach(v=>{const k=v.opts.join('|');const vc=d.costV&&d.costs&&d.costs[k];if(vc)v.cost=vc;else delete v.cost;
      Object.keys(OCH).forEach(cid=>{const o=npVch(d,cid,k);if(o.off||o.price||o.cap!=null)setVch(v,cid,{off:!!o.off,price:o.price||null,stock:o.cap!=null?o.cap:null});else if(v.ch&&v.ch[cid])delete v.ch[cid];});});save();}return r;};}
{const _pe=A.pEdit;A.pEdit=pid=>{_pe(pid);const p=P_(pid),d=UI.np;if(!p||!d)return;d.desc=p.desc||'';d.cost=p.cost||0;const vc=p.variants.filter(v=>v.cost);d.costV=vc.length>0;d.costs=Object.fromEntries(vc.map(v=>[v.opts.join('|'),v.cost]));
  d.vch={};p.variants.forEach(v=>{const k=v.opts.join('|');Object.entries(v.ch||{}).forEach(([cid,o])=>{(d.vch[cid]=d.vch[cid]||{})[k]={off:!!o.off,price:o.price||null,cap:o.stock!=null?o.stock:null};});});d.top=catRoot(p.cat);};A.pedit=A.pEdit;}
{const _ap=A.addProduct;A.addProduct=(...a)=>{_ap(...a);if(UI.np){UI.np.desc='';UI.np.cost=0;UI.np.vch={};UI.np.specs=[];}};}
/* desktop: steps on the side, the form in a card, the buttons at the end of the card */
const NPT_SUB=['نام، عکس، دسته و شرح کالا','ویژگی‌ها، تنوع‌ها و موجودی','قیمت پایه، قیمت خرید و کانال‌ها'];
{const _ap=AddProduct;AddProduct=function AddProduct(){if(!wide())return _ap();const d=UI.np;const body=npStepBody(d);const ttl=d.editId?'ویرایش محصول':'محصول جدید';
  const back=`<button class="gbtn" data-act="npBack" aria-label="بازگشت">${ic('chevR')}</button>`;
  const stepper=`<div class="npsteps">${NPT.map((t,i)=>{const n=i+1;const st=n<d.step?'done':n===d.step?'on':'';return `<div class="nps ${st}"><span class="npn">${n<d.step?ic('check'):fa(n)}</span><span class="grow"><b>${t}</b><small>${NPT_SUB[i]}</small></span></div>`;}).join('')}</div>`;
  return `<div class="wpage"><div class="wcol"><div class="wnav">${back}<div class="wt"><span class="crumb">محصولات</span><h1>${ttl}</h1></div></div><div class="npw">${stepper}<div class="wcard npcard2"><div class="nphd"><span class="muted small">مرحله ${fa(d.step)} از ۳</span><h2>${NPT[d.step-1]}</h2></div><div class="scroll no-tab" id="npb">${body}</div>
    <div class="npft"><span class="grow"></span>${d.step>1?`<button class="btn gray" data-act="npStep|-1">${ic('chevR')}مرحله قبل</button>`:`<button class="btn gray" data-act="npBack">انصراف</button>`}<button class="btn primary" data-act="npStep|1">${d.step<3?'ادامه':d.editId?'ذخیره تغییرها':'ساخت محصول'}${d.step<3?ic('chevL'):''}</button></div></div></div></div></div>`;};
  AddProduct.after=_ap.after;}
/* product page: show the description */
{const _ps=ProductScreen;ProductScreen=function ProductScreen(prm){let h=_ps(prm);const p=P_(prm.pid);if(!p||!p.desc)return h;const dsc=`<p class="pdesc">${esc(p.desc)}</p>`;
  if(wide())return h.replace(/(<div class="pdsum-t">[\s\S]*?<\/div><\/div>)/,`$1${dsc}`);return h.replace(/(<div class="pdt center">[\s\S]*?<\/div><\/div>)/,`$1<div class="pad">${dsc}</div>`);};ProductScreen.after=_ps.after;}

/* ---------- نرخ ارز و طلا: automatic from the rates service; only a refresh and the refresh interval are up to the user ---------- */
const RATE_EVERY=[[1440,'۲۴ ساعت'],[720,'۱۲ ساعت'],[360,'۶ ساعت'],[240,'۴ ساعت'],[120,'۲ ساعت'],[60,'۱ ساعت']];
const everyTxt=m=>{m=m||1440;const f=RATE_EVERY.find(x=>x[0]===m);if(f)return `هر ${f[1]}`;return m%60===0?`هر ${fa(m/60)} ساعت`:`هر ${fa(m)} دقیقه`;};
const rateUsers=()=>S.products.filter(p=>p.cur==='usd'||p.cur==='gold'||p.variants.some(v=>v.cur==='usd'||v.cur==='gold')).length;
function applyRates(nr){const old=R_();const ch=nr.usd!==old.usd||nr.gold!==old.gold;S.rates={...old,...nr,t:Date.now()};let k=0;
  if(ch)S.products.forEach(p=>{let hit=false;if((p.cur==='usd'||p.cur==='gold')&&p.camt){const np=toToman(p.camt,p.cur);if(np!==p.price){const d=np-p.price;p.price=np;p.variants.forEach(v=>{if(v.price&&!v.cur)v.price=Math.max(0,v.price+d);});hit=true;}}
    p.variants.forEach(v=>{if((v.cur==='usd'||v.cur==='gold')&&v.camt){const nv=toToman(v.camt,v.cur);if(nv!==v.price){v.price=nv;hit=true;}}});if(hit){p.price=Math.min(...p.variants.map(x=>vBase(p,x)));k++;}});
  if(UI.np&&UI.np.cur&&UI.np.amt)UI.np.price=toToman(UI.np.amt,UI.np.cur);save();return k;}
/* stands in for the rates API: today's market rate moves a little between calls */
function fetchRates(){const r=R_();const dr=(x,s)=>Math.round(x*(1+(Math.random()-.45)*.01)/s)*s;return applyRates({usd:dr(r.usd,100),gold:dr(r.gold,1000)});}
UI._rcU=UI._rcU||'h';
A.rates=()=>{const sh=sheet('نرخ ارز و طلا',()=>{const r=R_();const ev=r.every||1440;const custom=!RATE_EVERY.some(x=>x[0]===ev);const n=rateUsers();const open=UI._rcOpen||custom;
  const cv=UI._rcV!=null?UI._rcV:(custom?(ev%60===0&&UI._rcU==='h'?ev/60:ev):'');
  return `<div class="pad"><p class="muted small lh m0">نرخ‌ها خودکار از سرویس نرخ بازار گرفته می‌شوند و دستی وارد نمی‌شوند. قیمت محصولاتی که با دلار یا طلا ثبت شده‌اند با همین نرخ‌ها به تومان حساب می‌شود.</p>
  <div class="glist mt12"><div class="li"><span class="tile">${ic('globe')}</span><div class="grow"><div class="t1">دلار آمریکا</div><div class="t2">هر ۱ دلار</div></div><span class="rval"><b class="num">${money(r.usd)}</b><small>تومان</small></span></div>
  <div class="li"><span class="tile">${ic('crown')}</span><div class="grow"><div class="t1">طلای ۱۸ عیار</div><div class="t2">هر ۱ گرم</div></div><span class="rval"><b class="num">${money(r.gold)}</b><small>تومان</small></span></div></div>
  <div class="rupd"><span class="grow muted small">آخرین به‌روزرسانی ${ago(r.t)} · ساعت ${timeStr(r.t)}</span><button class="btn sm gray" data-act="rateNow" id="rnow">${ic('refresh')}به‌روزرسانی الان</button></div>
  <div class="lbl">به‌روزرسانی خودکار</div><div class="chips wrap">${RATE_EVERY.map(([m,l])=>`<button class="chip ${ev===m&&!UI._rcOpen?'on':''}" data-act="rateEvery|${m}">هر ${l}</button>`).join('')}<button class="chip ${open?'on':''}" data-act="rateCustom">${ic('pencil')}دلخواه</button></div>
  ${open?`<div class="rcust"><span>هر</span><input class="inl num" inputmode="numeric" id="rcn" data-on="rcN" placeholder="مثلاً ۳" value="${cv?fa(cv):''}"><div class="rseg">${[['h','ساعت'],['m','دقیقه']].map(([u,l])=>`<button class="${UI._rcU===u?'on':''}" data-act="rcU|${u}">${l}</button>`).join('')}</div><button class="btn sm primary" data-act="rcSave">ذخیره</button></div><div id="rcerr"></div>`:''}
  <p class="muted small m0 mt8 lh">${everyTxt(ev)} نرخ تازه گرفته می‌شود${n?` · ${fa(n)} محصول با این نرخ‌ها قیمت می‌خورند`:''}.</p></div>`;},{left:'بستن',onClose:()=>{UI._rcOpen=false;UI._rcV=null;setTimeout(refresh,10);}});
  A.rateNow=()=>{const b=$('#rnow');if(b){b.innerHTML='<i class="spin dark"></i>در حال گرفتن نرخ…';b.disabled=true;}if(!online()){toast('اینترنت وصل نیست','نرخ‌ها بعداً به‌روز می‌شوند','err');sh.render();return;}
    setTimeout(()=>{const k=fetchRates();sh.render();toast('نرخ‌ها به‌روز شد',k?`قیمت ${fa(k)} محصول به‌روز شد`:'',k?'ok':'info');},900);};
  A.rateEvery=m=>{R_().every=+m;UI._rcOpen=false;UI._rcV=null;save();haptic();sh.render();};
  A.rateCustom=()=>{UI._rcOpen=true;haptic();sh.render();setTimeout(()=>{const i=$('#rcn');i&&i.focus();},50);};
  A.rcU=u=>{UI._rcU=u;sh.render();};
  A.rcSave=()=>{const v=parseNum(($('#rcn')||{}).value||'');const m=UI._rcU==='h'?v*60:v;const e=$('#rcerr');
    if(!v||m<5||m>30*1440){if(e)e.innerHTML=`<div class="err-text">${ic('alert')}${!v?'یک عدد بنویسید':m<5?'کمترین فاصله ۵ دقیقه است':'بیشترین فاصله ۳۰ روز است'}</div>`;return;}
    R_().every=m;UI._rcOpen=false;UI._rcV=null;save();haptic();sh.render();toast('ذخیره شد',`نرخ‌ها ${everyTxt(m)} به‌روز می‌شوند`);};
  ON.rcN=v=>{UI._rcV=parseNum(v)||null;};};
function rateTick(){try{if(!S||!S.onboarded||!online())return;const r=R_();if(Date.now()-r.t>=(r.every||1440)*60e3){const k=fetchRates();if(k)refresh();}}catch(e){}}
setInterval(rateTick,60e3);document.addEventListener('DOMContentLoaded',()=>setTimeout(rateTick,1500));
