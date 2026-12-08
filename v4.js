/* ===== v4 (Dec 2) =====
   داشبورد with its own icon · tablet rail pill around icon + label · desktop sidebar that collapses ·
   «ثبت سفارش» asks دستی / اسکن بارکد on phones · sale detail with how it was recorded, the buyer, the invoice and a ⋯ menu ·
   optional details on attribute values (colour code, measurements) · add-image picker with remove and drag and drop ·
   live thousand separators in money fields. */

/* ---------- data: buyers, how each sale was recorded, colour codes ---------- */
const COLOR_HEX={'مشکی':'#1F1F1F','سفید':'#FFFFFF','طوسی':'#9CA3AF','سرمه‌ای':'#1E2A4A','کرم':'#EADFC8','قرمز':'#D93A3A','آبی':'#3B6FD8','سبز':'#3A9A5B','زرد':'#F2C94C','صورتی':'#F2A7C3','قهوه‌ای':'#7A5236','بنفش':'#7E57C2','نارنجی':'#F2994A','زرشکی':'#7B1E2B','بژ':'#D9C7A7','یشمی':'#3E8E7E','طلایی':'#C9A227','نقره‌ای':'#C0C4CC'};
const BUYERS=[
  {name:'مریم احمدی',phone:'09121234567',city:'تهران',addr:'خیابان شریعتی، بالاتر از پل صدر، کوچه نیلوفر، پلاک ۱۲، واحد ۴',postal:'1931745812'},
  {name:'علی رضوانی',phone:'09359876543',city:'اصفهان',addr:'خیابان چهارباغ بالا، کوچه ۱۴، پلاک ۷',postal:'8174673115'},
  {name:'سارا کریمی',phone:'09191112233',city:'شیراز',addr:'بلوار چمران، کوچه ۲۲، ساختمان یاس، طبقه ۲',postal:'7194815634'},
  {name:'محمد حسینی',phone:'09124445566',city:'تهران',addr:'سعادت‌آباد، میدان کاج، خیابان سرو غربی، پلاک ۳۱',postal:'1998815411'},
  {name:'نگار موسوی',phone:'09367778899',city:'مشهد',addr:'بلوار وکیل‌آباد، وکیل‌آباد ۱۶، پلاک ۹',postal:'9187654321'},
  {name:'حسین جعفری',phone:'09132223344',city:'کرج',addr:'عظیمیه، میدان مهران، خیابان ارغوان، پلاک ۵',postal:'3159713451'},
  {name:'زهرا نوری',phone:'09385556677',city:'تبریز',addr:'ولیعصر، خیابان فروغی، کوچه بهار، پلاک ۱۸',postal:'5156914785'},
  {name:'رضا قاسمی',phone:'09126667788',city:'تهران',addr:'نارمک، خیابان گلبرگ، کوچه ۴۳، پلاک ۲، واحد ۱',postal:'1648735619'}];
const SHIP_CH=['insta','telegram','whatsapp'];
const cleanCust=c=>{if(!c)return null;const o={};['name','phone','city','addr','postal','note'].forEach(k=>{const v=String(c[k]||'').trim();if(v)o[k]=v;});return Object.keys(o).length?o:null;};
function v4migrate(){if(!S)return;let ch=false;const team=(S.team||[]).map(t=>t.name);
  S.sales.forEach(s=>{if(s.via)return;ch=true;const k=s.no||0;const online=!!OCH[s.channel];
    s.via=online?'online':(k%3===0?'scan':'manual');s.by=online?null:(team[k%Math.max(1,team.length)]||S.user.name);
    if(s.cust===undefined){const b=BUYERS[k%BUYERS.length];
      s.cust=online||SHIP_CH.includes(s.channel)?{...b,...(k%5===0?{note:'لطفاً قبل از ارسال تماس بگیرید'}:{})}:k%4===0?{name:b.name,phone:b.phone}:s.buyer?{name:s.buyer}:null;
      if(s.cust&&s.cust.name)s.buyer=s.cust.name;}});
  S.products.forEach(p=>p.attrs.forEach(a=>{if(!a.det){a.det={};ch=true;}
    if(isColorAttr(a))a.values.forEach(v=>{if(!a.det[v]&&COLOR_HEX[v]){a.det[v]={hex:COLOR_HEX[v],rows:[]};ch=true;}});
    if(/سایز/.test(a.name)&&!a._seeded){a._seeded=1;ch=true;const M={S:['۴۸','۶۸'],M:['۵۰','۷۰'],L:['۵۲','۷۲'],XL:['۵۵','۷۴'],XXL:['۵۸','۷۶']};a.values.forEach(v=>{if(M[v]&&!a.det[v])a.det[v]={hex:'',rows:[['عرض',M[v][0]+' سانتی‌متر'],['قد',M[v][1]+' سانتی‌متر']]};});}}));
  if(S.settings.sideCol==null){S.settings.sideCol=false;ch=true;}
  if(ch)save();}
{const _m=v3migrate;v3migrate=function(f){_m(f);v4migrate();};}
{const _t=topUpSales;topUpSales=function(){const n=_t();if(n)v4migrate();return n;};}

/* ---------- navigation: داشبورد; tablet rail pill around icon + label; desktop sidebar collapses to icons ---------- */
railH=function(k,exp,un){const it=(key,l,i,dot)=>`<button class="ritem ${k===key?'on':''}" data-act="nav|${key}" aria-current="${k===key}"><span class="rp">${ic(i)}${dot?'<i class="rdot"></i>':''}</span><span class="rl">${l}</span></button>`;
  return `<div class="rail"><button class="rlogo" data-act="storeSw" aria-label="تغییر فروشگاه" title="${esc(S.user.shop)}">${LOGO.replace('logo-big','slogo')}</button><button class="rfab" data-act="railFab" aria-label="کار جدید">${ic('plus')}</button>
  ${it('home','داشبورد','dash')}${it('products','محصولات','box')}${it('sales','سفارش‌ها','doc',un>0)}${it('channels','کانال‌ها','link',exp)}
  <span class="grow"></span>${it('settings','تنظیمات','settings')}<button class="ravatar ${k==='profile'?'on':''}" data-act="nav|profile" aria-label="پروفایل">${meInitial()}</button></div>`;};
sbarH=function(k,pend,todayN,exp){const col=!!S.settings.sideCol;const dev=$('#dev');if(dev)dev.dataset.sc=col?'1':'';const acc=['profile','history','cats','strategies','team','plans'].includes(k);
  const it=(key,l,i,cnt,dot,cls='')=>`<button class="sitem ${cls} ${k===key?'on':''}" data-act="nav|${key}" aria-current="${k===key}" ${col?`title="${l}" aria-label="${l}"`:''}>${ic(i)}<span class="grow sl">${l}</span>${dot||(col&&cnt)?'<i class="sdot"></i>':''}${cnt&&!col?`<span class="scnt num">${fa(cnt)}</span>`:''}</button>`;
  const tog=`<button class="gbtn sm sbtog" data-act="sideTog" aria-label="${col?'باز کردن منو':'جمع کردن منو'}" title="${col?'باز کردن منو':'جمع کردن منو'}">${ic('sidebar')}</button>`;
  return `<div class="sbar ${col?'col':''}"><div class="sbtop"><button class="sbrand" data-act="storeSw" ${col?`title="${esc(S.user.shop)}"`:''}>${LOGO.replace('logo-big','slogo')}<span class="grow sl"><b>${esc(S.user.shop)}</b><span>تغییر فروشگاه</span></span>${col?'':ic('chevD')}</button>${col?'':tog}</div>${col?tog:''}
  ${it('home','داشبورد','dash')}${it('products','محصولات','box')}${it('sales','سفارش‌ها','doc',todayN,false,todayN?'pend':'')}${it('channels','کانال‌ها','link',0,exp)}
  <span class="grow"></span>${it('settings','تنظیمات','settings')}
  <button class="suser ${acc?'on':''}" data-act="nav|profile" aria-current="${acc}" ${col?`title="${esc(S.user.name)}"`:''}><span class="avatar sm">${meInitial()}</span><span class="grow sl"><b>${esc(S.user.name)}</b><span>${esc(S.user.shop)}</span></span>${col?'':ic('chevL')}</button></div>`;};
A.sideTog=()=>{S.settings.sideCol=!S.settings.sideCol;save();haptic();sideRender(true);};

/* ---------- «ثبت سفارش»: on phones choose دستی or اسکن بارکد first ---------- */
{const _sale=A.sale;A.saleManual=()=>{UI._saleVia='manual';_sale();};
  A.sale=()=>{if(UI.bp==='m')saleChooser();else A.saleManual();};}
A.saleScan=()=>{UI._saleVia='scan';push(ScanScreen,{});};
{const _ss=A.scanSell;A.scanSell=(pid,vid)=>{UI._saleVia='scan';_ss(pid,vid);};}
A.cartBack=()=>{const below=UI.stack[UI.stack.length-2];if(below&&below.fn===SaleScreen)pop();else{pop();setTimeout(()=>A.saleManual(),380);}};
function saleChooser(){const sh=sheet('ثبت سفارش',()=>`<div class="pad"><p class="muted small center m0">کالاها را چطور اضافه می‌کنید؟</p><div class="choice2">
  <button data-act="scPick|manual"><span class="cic">${ic('hand')}</span><b>دستی</b><span>انتخاب کالا از فهرست محصولات</span></button>
  <button data-act="scPick|scan"><span class="cic">${ic('scan')}</span><b>اسکن بارکد</b><span>خواندن بارکد کالا با دوربین</span></button></div></div>`);
  A.scPick=k=>{sh.close();setTimeout(()=>k==='scan'?A.saleScan():A.saleManual(),280);};}

/* ---------- cart: buyer name, mobile and (when it ships) address and postal code ---------- */
function buyerFieldsH(){const c=S.cart.cust||(S.cart.cust={name:S.cart.buyer||'',phone:'',city:'',addr:'',postal:'',note:''});const open=UI._custOpen||c.addr||c.postal||c.city;
  return `<div class="lbl">خریدار <span class="muted small">(اختیاری)</span></div><div class="frow"><input class="input" data-on="cust|name" placeholder="نام و نام خانوادگی" value="${esc(c.name||'')}" autocomplete="name"><input class="input num" inputmode="tel" data-on="cust|phone" placeholder="شماره موبایل" value="${esc(c.phone||'')}" autocomplete="tel"></div>
  ${open?`<div class="frow mt8"><input class="input" data-on="cust|city" placeholder="شهر" value="${esc(c.city||'')}"><input class="input num" inputmode="numeric" data-on="cust|postal" placeholder="کد پستی ۱۰ رقمی" value="${esc(c.postal||'')}" maxlength="12"></div><textarea class="input ta mt8" data-on="cust|addr" rows="2" placeholder="آدرس کامل برای ارسال">${esc(c.addr||'')}</textarea>`
    :`<button class="textbtn addaddr" data-act="custOpen">${ic('plus')}آدرس ارسال و کد پستی</button>`}`;}
ON.cust=(v,k)=>{S.cart.cust=S.cart.cust||{};S.cart.cust[k]=v;if(k==='name')S.cart.buyer=v;save();};
A.custOpen=()=>{UI._custOpen=true;refresh();setTimeout(()=>{const i=$$('input[data-on="cust|city"]').find(e=>e.offsetParent);i&&i.focus();},60);};

/* ---------- sale detail ---------- */
const VIA={manual:['دستی','hand'],scan:['اسکن بارکد','scan'],online:['سفارش آنلاین','globe']};
const toEn=s=>String(s||'').replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
const fmtPhone=p=>{const e=toEn(p).replace(/\D/g,'');return `<bdi class="ltrn" dir="ltr">${e.length===11?fa(e.slice(0,4)+' '+e.slice(4,7)+' '+e.slice(7)):fa(p||'')}</bdi>`;};
const phoneTxt=p=>{const e=toEn(p).replace(/\D/g,'');return e.length===11?fa(e.slice(0,4)+' '+e.slice(4,7)+' '+e.slice(7)):fa(p||'');};
const fmtPostal=p=>{const e=toEn(p).replace(/\D/g,'');return `<bdi class="ltrn" dir="ltr">${e.length===10?fa(e.slice(0,5)+'-'+e.slice(5)):fa(p||'')}</bdi>`;};
const postalTxt=p=>{const e=toEn(p).replace(/\D/g,'');return e.length===10?fa(e.slice(0,5)+'-'+e.slice(5)):fa(p||'');};
const kvRow=(k,v,cls='')=>`<div class="li kvr ${cls}"><span class="k">${k}</span><span class="v">${v}</span></div>`;
const custOf=s=>s.cust||(s.buyer?{name:s.buyer}:null);
function saleHowH(s){const c=SCH[s.channel]||SCH.other;const via=VIA[s.via]||VIA.manual;const online=s.via==='online';
  return `<div class="glist">${kvRow('کانال',`${chB(s.channel,22)}<span>${c.name}</span>`)}${kvRow('روش ثبت',`${ic(via[1])}<span>${via[0]}</span>`)}${kvRow('ثبت‌کننده',online?`خودکار از ${c.name}`:esc(s.by||S.user.name))}${kvRow('زمان ثبت',`${dayFull(s.t)} ${jLabel(s.t,true)} · ساعت ${timeStr(s.t)}`)}${s.status!=='done'&&s.cancelledAt?kvRow('زمان لغو',`${jLabel(s.cancelledAt)} · ساعت ${timeStr(s.cancelledAt)}`):''}</div>`;}
function saleBuyerH(s){const c=custOf(s);
  if(!c)return `<div class="glist"><button class="li" data-act="custEdit|${s.id}"><span class="tile">${ic('user')}</span><div class="grow"><div class="t1">خریدار ثبت نشده</div><div class="t2">نام، موبایل و آدرس را اضافه کنید</div></div><span class="lnk">افزودن</span></button></div>`;
  return `<div class="glist">${c.name?kvRow('نام',esc(c.name)):''}${c.phone?kvRow('موبایل',`<span class="num">${fmtPhone(c.phone)}</span>`):''}${c.city?kvRow('شهر',esc(c.city)):''}${c.addr?kvRow('آدرس',`<span class="addr">${esc(c.addr)}</span>`,'top'):''}${c.postal?kvRow('کد پستی',`<span class="num">${fmtPostal(c.postal)}</span>`):''}${c.note?kvRow('یادداشت',esc(c.note),'top'):''}</div>`;}
function saleItemsH(s){return `<div class="list flush">${s.items.map(i=>{const p=P_(i.pid);const v=p&&V_(p,i.vid);return `<button class="li" data-act="product|${i.pid}">${thumbH(p,44)}<div class="grow"><div class="t1">${esc(p?p.name:'محصول حذف‌شده')}</div><div class="t2">${v&&v.opts.length?esc(vLabel(v))+' · ':''}<span class="num">${fa(i.qty)} × ${money(i.price)}</span></div></div><span class="price num">${money(i.qty*i.price)}</span></button>`;}).join('')}</div>`;}
function saleTotalsH(s){const sub=s.items.reduce((a,i)=>a+i.price*i.qty,0);return `<div class="sdtot"><div class="kv"><span class="k">جمع کالاها</span><span class="num">${money(sub)}</span></div>${s.discount?`<div class="kv"><span class="k">تخفیف</span><span class="num" style="color:var(--red)">−${money(s.discount)}</span></div>`:''}${s.extra?`<div class="kv"><span class="k">هزینه ارسال</span><span class="num">+${money(s.extra)}</span></div>`:''}${costLines(s)}<div class="hr"></div><div class="kv tot"><span>مبلغ نهایی</span><span class="num">${toman(saleTotal(s))}</span></div></div>`;}
function saleHeroH(s){const done=s.status==='done';return `<div class="sdhero"><span class="spill ${done?'ok':'err'}">${done?'ثبت‌شده':'لغوشده'}</span><div class="bignum num ${done?'':'strike'}">${money(saleTotal(s))}<small>تومان</small></div><div class="muted small">${fa(saleQty(s))} کالا · ${(SCH[s.channel]||SCH.other).name} · ${jLabel(s.t)} · ساعت ${timeStr(s.t)}</div></div>`;}
SaleDetail=function SaleDetail({id}){const s=S.sales.find(x=>x.id===id);if(!s)return navBar('سفارش')+emptyV('bag','این سفارش پیدا نشد','','بازگشت','back');
  const done=s.status==='done';const more=`<button class="gbtn" data-act="saleMore|${id}" aria-label="کارهای بیشتر">${ic('dots')}</button>`;
  const cancelled=!done?`<div class="sdcan">${ic('refresh')}<div class="grow"><b>این سفارش لغو شده</b><span>${s.cancelledAt?ago(s.cancelledAt)+' · ':''}موجودی به انبار برگشت</span></div></div>`:'';
  const inv=`<button class="btn gray wfull" data-act="invoice|${id}">${ic('receipt')}مشاهده فاکتور</button>`;
  const buyerHd=(tag)=>`<${tag}>خریدار</${tag}>${custOf(s)?`<button class="link" data-act="custEdit|${id}">${ic('pencil')}ویرایش</button>`:''}`;
  if(wide())return `<div class="wpage"><div class="wcol"><div class="wnav"><button class="gbtn" data-act="back" aria-label="بازگشت">${ic('chevR')}</button><div class="wt"><span class="crumb">سفارش‌ها</span><h1>سفارش ${fa(s.no)}</h1></div><span class="grow"></span><button class="btn sm gray" data-act="invoice|${id}">${ic('receipt')}مشاهده فاکتور</button>${more}</div>
    <div class="scroll"><div class="wwrap"><div class="sdgrid"><div class="stack"><div class="wcard">${saleHeroH(s)}${cancelled}</div><div class="wcard">${wch('کالاها',fa(saleQty(s))+' عدد')}${saleItemsH(s)}${saleTotalsH(s)}</div></div>
      <div class="stack"><div class="wcard">${wch('نحوه ثبت','')}${saleHowH(s)}</div><div class="wcard"><div class="wch2">${buyerHd('b')}</div>${saleBuyerH(s)}</div></div></div></div></div></div></div>`;
  return `<div class="top-safe"></div><div class="nav"><button class="gbtn" data-act="back" aria-label="بازگشت">${ic('chevR')}</button><div class="t">سفارش ${fa(s.no)}</div><span class="nend">${more}</span></div><div class="scroll no-tab sdph">
    ${saleHeroH(s)}${cancelled?`<div class="pad">${cancelled}</div>`:''}
    <div class="sec"><div class="h2">نحوه ثبت</div></div><div class="pad">${saleHowH(s)}</div>
    <div class="sec"><div class="h2 grow">خریدار</div>${custOf(s)?`<button class="link" data-act="custEdit|${id}">${ic('pencil')}ویرایش</button>`:''}</div><div class="pad">${saleBuyerH(s)}</div>
    <div class="sec"><div class="h2 grow">کالاها</div><span class="muted small">${fa(saleQty(s))} عدد</span></div><div class="pad">${saleItemsH(s)}${saleTotalsH(s)}</div>
    <div class="pad mt20">${inv}</div></div>`;};
/* ⋯ : copy the sale as text, or cancel it (red, regular weight, with a confirmation) */
A.saleMore=(id,t)=>{const s=S.sales.find(x=>x.id===id);if(!s)return;actMenu(t,[['copy','کپی جزئیات سفارش','saleCopy|'+id],...(s.status==='done'?[['xc','لغو سفارش','cancelSale|'+id,'danger']]:[])]);};
function actMenu(t,items){const btn=t&&t.nodeType===1?t.closest('button'):null;
  const run=(a)=>{const [n,...r]=a.split('|');A[n]&&A[n](...r);};
  if(UI.bp==='m'||!btn){const sh=sheet('',()=>`<div class="pad"><div class="glist">${items.map(([i,l,a,cls],k)=>`<button class="li am ${cls||''}" data-act="amPick|${k}"><span class="tile">${ic(i)}</span><div class="grow t1">${l}</div></button>`).join('')}</div></div>`);
    A.amPick=k=>{const it=items[+k];if(it[0]==='copy'){run(it[2]);sh.close();return;}sh.close();setTimeout(()=>run(it[2]),300);};return;}
  closeNewMenu();const dev=$('#dev');const r=btn.getBoundingClientRect(),dr=dev.getBoundingClientRect(),k=dr.width/dev.clientWidth||1;
  const sc=document.createElement('div');sc.className='npscrim';dev.appendChild(sc);const m=document.createElement('div');m.className='dmenu';m.style.top=((r.bottom-dr.top)/k+8)+'px';m.style.left=Math.max(16,(r.left-dr.left)/k)+'px';
  m.innerHTML=items.map(([i,l,a,cls],x)=>`<button class="${cls||''}" data-act="amPick|${x}"><span class="tile">${ic(i)}</span><span class="grow">${l}</span></button>`).join('');dev.appendChild(m);requestAnimationFrame(()=>m.classList.add('in'));
  const close=()=>{sc.remove();m.remove();UI.nmenu=null;};UI.nmenu={sc,m};sc.addEventListener('click',close);A.amPick=x=>{close();run(items[+x][2]);};}
function saleText(s){const c=SCH[s.channel]||SCH.other;const cu=custOf(s);const sub=s.items.reduce((a,i)=>a+i.price*i.qty,0);
  return [`${S.user.shop} · سفارش ${fa(s.no)}${s.status!=='done'?' (لغوشده)':''}`,`${dayFull(s.t)} ${jLabel(s.t,true)} · ساعت ${timeStr(s.t)}`,`کانال: ${c.name} · روش ثبت: ${(VIA[s.via]||VIA.manual)[0]}`,'',
    'کالاها:',...s.items.map(i=>{const p=P_(i.pid);const v=p&&V_(p,i.vid);return `• ${p?p.name:'محصول حذف‌شده'}${v&&v.opts.length?' ('+vLabel(v)+')':''} × ${fa(i.qty)} — ${money(i.price*i.qty)} تومان`;}),'',
    `جمع کالاها: ${money(sub)} تومان`,...(s.discount?[`تخفیف: ${money(s.discount)} تومان`]:[]),...(s.extra?[`هزینه ارسال: ${money(s.extra)} تومان`]:[]),...(s.costs||[]).filter(x=>x.v).map(x=>`${x.t||'هزینه دیگر'}: ${money(x.v)} تومان`),`مبلغ نهایی: ${toman(saleTotal(s))}`,
    ...(cu?['',`خریدار: ${[cu.name,cu.phone?phoneTxt(cu.phone):''].filter(Boolean).join(' · ')}`,...(cu.addr||cu.city?[`آدرس: ${[cu.city,cu.addr].filter(Boolean).join('، ')}`]:[]),...(cu.postal?[`کد پستی: ${postalTxt(cu.postal)}`]:[])]:[])].join('\n');}
function copyText(txt,ok){const fb=()=>{const ta=document.createElement('textarea');ta.value=txt;ta.setAttribute('readonly','');ta.style.cssText='position:fixed;opacity:0;top:0;right:0';document.body.appendChild(ta);ta.select();let r=false;try{r=document.execCommand('copy');}catch(e){}ta.remove();toast(r?ok:'کپی نشد',r?'هر جا خواستید بچسبانید':'دوباره امتحان کنید',r?'info':'err');};
  try{navigator.clipboard.writeText(txt).then(()=>toast(ok,'هر جا خواستید بچسبانید','info'),fb);}catch(e){fb();}}
A.saleCopy=id=>{const s=S.sales.find(x=>x.id===id);if(s)copyText(saleText(s),'جزئیات سفارش کپی شد');};
A.custEdit=id=>{const s=S.sales.find(x=>x.id===id);if(!s)return;const d={name:'',phone:'',city:'',addr:'',postal:'',note:'',...(custOf(s)||{})};
  sheet('خریدار',()=>`<div class="pad"><div class="lbl" style="margin-top:0">نام و نام خانوادگی</div><input class="input" data-on="ce|name" value="${esc(d.name)}"><div class="frow"><div><div class="lbl">موبایل</div><input class="input num" inputmode="tel" data-on="ce|phone" value="${esc(d.phone)}"></div><div><div class="lbl">کد پستی</div><input class="input num" inputmode="numeric" data-on="ce|postal" value="${esc(d.postal)}"></div></div>
    <div class="lbl">شهر</div><input class="input" data-on="ce|city" value="${esc(d.city)}"><div class="lbl">آدرس</div><textarea class="input ta" rows="2" data-on="ce|addr">${esc(d.addr)}</textarea><div class="lbl">یادداشت</div><input class="input" data-on="ce|note" value="${esc(d.note)}" placeholder="مثلاً ساعت تحویل"></div>`,
    {right:'ذخیره',onRight:()=>{s.cust=cleanCust(d);s.buyer=s.cust&&s.cust.name||'';save();refresh();toast('خریدار ذخیره شد');}});
  ON.ce=(v,k)=>{d[k]=v;};};

/* ---------- invoice ---------- */
A.invoice=id=>push(InvoiceScreen,{id});
NAVK.InvoiceScreen='sales';
function InvoiceScreen({id}){const s=S.sales.find(x=>x.id===id);if(!s)return navBar('فاکتور')+emptyV('receipt','این سفارش پیدا نشد','','بازگشت','back');
  const c=SCH[s.channel]||SCH.other;const cu=custOf(s);const sub=s.items.reduce((a,i)=>a+i.price*i.qty,0);const done=s.status==='done';
  const doc=`<div class="inv ${done?'':'void'}"><div class="invh"><div class="grow"><b>${esc(S.user.shop)}</b><span>فاکتور فروش</span></div>${LOGO.replace('logo-big','invlogo')}</div>
    <div class="invm"><div><span>شماره</span><b class="num">${fa(s.no)}</b></div><div><span>تاریخ</span><b>${jLabel(s.t,true)}</b></div><div><span>کانال</span><b>${c.name}</b></div></div>
    ${cu?`<div class="invb"><span>خریدار</span><b>${esc(cu.name||'—')}</b>${cu.phone?`<small class="num">${fmtPhone(cu.phone)}</small>`:''}${cu.addr||cu.city?`<small>${esc([cu.city,cu.addr].filter(Boolean).join('، '))}</small>`:''}${cu.postal?`<small>کد پستی <span class="num">${fmtPostal(cu.postal)}</span></small>`:''}</div>`:''}
    <div class="invt"><div class="ir ih"><span>کالا</span><span>جمع (تومان)</span></div>${s.items.map(i=>{const p=P_(i.pid);const v=p&&V_(p,i.vid);return `<div class="ir"><span><b>${esc(p?p.name:'محصول حذف‌شده')}</b><small>${v&&v.opts.length?esc(vLabel(v))+' · ':''}<span class="num">${fa(i.qty)} × ${money(i.price)}</span></small></span><span class="num">${money(i.qty*i.price)}</span></div>`;}).join('')}</div>
    <div class="invs"><div class="kv"><span class="k">جمع کالاها</span><span class="num">${money(sub)}</span></div>${s.discount?`<div class="kv"><span class="k">تخفیف</span><span class="num">−${money(s.discount)}</span></div>`:''}${s.extra?`<div class="kv"><span class="k">هزینه ارسال</span><span class="num">+${money(s.extra)}</span></div>`:''}${costLines(s)}<div class="kv tot"><span>مبلغ قابل پرداخت</span><span class="num">${toman(saleTotal(s))}</span></div></div>
    ${done?'':'<div class="invx">لغوشده</div>'}<p class="invf">از خرید شما سپاسگزاریم</p></div>`;
  const btns=`<button class="btn gray" data-act="invCopy|${id}">${ic('copy')}کپی متن</button><button class="btn primary" data-act="invShare|${id}">${ic('send')}اشتراک‌گذاری</button>`;
  if(wide())return `<div class="wpage"><div class="wcol narrow"><div class="wnav"><button class="gbtn" data-act="back" aria-label="بازگشت">${ic('chevR')}</button><div class="wt"><span class="crumb">سفارش ${fa(s.no)}</span><h1>فاکتور</h1></div><span class="grow"></span><button class="btn sm gray" data-act="invCopy|${id}">${ic('copy')}کپی متن</button><button class="btn sm primary" data-act="invShare|${id}">${ic('send')}اشتراک‌گذاری</button></div><div class="scroll no-tab"><div class="wwrap invwrap">${doc}</div></div></div></div>`;
  return `${navBar('فاکتور فروش')}<div class="scroll no-tab"><div class="pad invwrap">${doc}</div></div><div class="bottom row2">${btns}</div>`;}
A.invCopy=id=>{const s=S.sales.find(x=>x.id===id);if(s)copyText(saleText(s),'متن فاکتور کپی شد');};
A.invShare=id=>{const s=S.sales.find(x=>x.id===id);if(!s)return;const txt=saleText(s);if(navigator.share){navigator.share({title:'فاکتور فروش '+fa(s.no),text:txt}).catch(e=>{if(e&&e.name!=='AbortError')copyText(txt,'متن فاکتور کپی شد');});}else copyText(txt,'متن فاکتور کپی شد');};

/* ---------- optional details on attribute values: a colour code; measurements for a size; anything else as title + value ---------- */
const DET_SUGG=a=>/سایز/.test(a.name)?['عرض','قد','دور سینه','طول آستین']:isColorAttr(a)?['نام رنگ در کارخانه']:/جنس/.test(a.name)?['درصد','کشور سازنده']:['توضیح'];
const DET_PH={'عرض':'مثلاً ۵۲ سانتی‌متر','قد':'مثلاً ۷۰ سانتی‌متر','دور سینه':'مثلاً ۱۰۴ سانتی‌متر','طول آستین':'مثلاً ۶۰ سانتی‌متر','درصد':'مثلاً ۱۰۰٪ نخ','کشور سازنده':'مثلاً ایران','نام رنگ در کارخانه':'مثلاً Jet Black'};
function detSheet(a,val,onSave){const cur=(a.det&&a.det[val])||{};const color=isColorAttr(a);const d={hex:cur.hex||(color?COLOR_HEX[val]||'':''),rows:(cur.rows||[]).map(r=>[...r])};
  const sh=sheet(`جزئیات «${esc(val)}»`,()=>`<div class="pad"><p class="muted small lh m0 center">${esc(a.name)} · همه موارد اختیاری است و برای همه تنوع‌های «${esc(val)}» نشان داده می‌شود.</p>
    ${color?`<div class="lbl">کد رنگ</div><div class="hexrow"><span class="hexsw" id="hexsw" style="background:${d.hex||'transparent'}"></span><input class="input" id="dhex" dir="ltr" data-on="dHex" placeholder="#000000" value="${esc(d.hex)}" maxlength="7"></div><div class="swgrid">${Object.entries(COLOR_HEX).map(([n,h])=>`<button class="swb ${d.hex.toUpperCase()===h?'on':''}" data-act="dHexPick|${h}" style="background:${h}" aria-label="${n}" title="${n}"></button>`).join('')}</div>`:''}
    <div class="lbl">${color?'جزئیات دیگر':'جزئیات'}</div>
    ${d.rows.map((r,i)=>`<div class="specrow"><input class="input" placeholder="عنوان" value="${esc(r[0])}" data-on="dRow|${i}|0"><input class="input" placeholder="${DET_PH[r[0]]||'مقدار'}" value="${esc(r[1])}" data-on="dRow|${i}|1"><button class="gbtn sm" data-act="dRowDel|${i}" aria-label="حذف">${ic('x')}</button></div>`).join('')}
    <div class="chips wrap">${DET_SUGG(a).filter(k=>!d.rows.some(r=>r[0]===k)).map(k=>`<button class="chip sm" data-act="dRowAdd|${k}">${ic('plus')}${k}</button>`).join('')}<button class="chip sm ghost" data-act="dRowAdd|">${ic('plus')}جزئیات دیگر</button></div></div>`,
    {right:'ذخیره',onRight:()=>{a.det=a.det||{};const rows=d.rows.filter(r=>r[0].trim()&&r[1].trim()).map(r=>[r[0].trim(),r[1].trim()]);const hex=/^#[0-9a-f]{6}$/i.test(d.hex)?d.hex.toUpperCase():'';if(hex||rows.length)a.det[val]={hex,rows};else delete a.det[val];onSave&&onSave();}});
  A.dHexPick=h=>{d.hex=h;sh.render();haptic();};
  ON.dHex=v=>{let x=v.trim();if(x&&x[0]!=='#')x='#'+x;d.hex=x;const sw=$('#hexsw');if(sw)sw.style.background=/^#[0-9a-f]{6}$/i.test(x)?x:'transparent';$$('.swb').forEach(b=>b.classList.toggle('on',b.dataset.act==='dHexPick|'+x.toUpperCase()));};
  ON.dRow=(v,i,k)=>{if(d.rows[+i])d.rows[+i][+k]=v;};
  A.dRowDel=i=>{d.rows.splice(+i,1);sh.render();};
  A.dRowAdd=k=>{d.rows.push([k||'','']);sh.render();setTimeout(()=>{const r=$$('.sheet .specrow');const last=r[r.length-1];if(last){const ins=last.querySelectorAll('input');(k?ins[1]:ins[0]).focus();}},80);};}
A.npValDet=(i,j)=>{const a=UI.np.attrs[+i];if(!a)return;detSheet(a,a.values[+j],()=>npRender());};
A.valDet=(pid,i,val)=>{const p=P_(pid);const a=p&&p.attrs[+i];if(!a)return;detSheet(a,decodeURIComponent(val),()=>{save();refresh();toast('جزئیات ذخیره شد');});};
/* a known colour gets its code as soon as it is added (the merchant can change it) */
const autoHex=(a,v)=>{if(isColorAttr(a)&&COLOR_HEX[v]){a.det=a.det||{};if(!a.det[v])a.det[v]={hex:COLOR_HEX[v],rows:[]};}};
{const _va=A.npValAdd;A.npValAdd=(i,v)=>{autoHex(UI.np.attrs[+i],v);_va(i,v);};
 const _v=A.npVal;A.npVal=(i,t)=>{const v=t&&t.value?t.value.trim():'';if(v)autoHex(UI.np.attrs[+i],v);_v(i,t);};
 const _vd=A.npValDel;A.npValDel=(i,j)=>{const a=UI.np.attrs[+i];if(a&&a.det)delete a.det[a.values[+j]];_vd(i,j);};}

/* ---------- product photos: «افزودن عکس» opens the system picker (choose or take a photo); remove on each; drag and drop on desktop ---------- */
{const _ap=A.addProduct;A.addProduct=()=>{_ap();UI.np.imgs=[];};}
function npImgsH(d){d.imgs=d.imgs||(d.img?[d.img]:[]);const full=d.imgs.length>=8;
  const add=full?'':`<label class="ip up">${ic('camera')}<span>افزودن عکس</span><input type="file" accept="image/*" multiple data-on="npFiles" hidden></label>`;
  const tiles=d.imgs.map((s,i)=>`<div class="ip"><img src="${s}" alt="عکس ${fa(i+1)}">${i===0?'<span class="ipc">عکس اصلی</span>':''}<button class="ipx" data-act="npImgDel|${i}" aria-label="حذف عکس ${fa(i+1)}">${ic('x')}</button></div>`).join('');
  if(wide())return `<div class="pad"><div class="imgdrop ${d.imgs.length?'has':''}" data-drop="np">${d.imgs.length?`<div class="imgpick">${add}${tiles}</div><p class="dzh">${ic('image')}عکس‌های بیشتر را هم می‌توانید اینجا بکشید و رها کنید</p>`
    :`<label class="dz">${ic('image')}<b>عکس‌ها را اینجا بکشید و رها کنید</b><span>یا <u>از رایانه انتخاب کنید</u> · JPG یا PNG، تا ۸ عکس</span><input type="file" accept="image/*" multiple data-on="npFiles" hidden></label>`}</div></div>`;
  return `<div class="imgpick">${add}${tiles}</div>${d.imgs.length?'':`<p class="pad muted small m0 iph">از گالری انتخاب کنید یا همان لحظه عکس بگیرید.</p>`}`;}
ON.npFiles=(v,t)=>{npAddFiles([...(t.files||[])]);t.value='';};
function npAddFiles(fs){const d=UI.np;if(!d)return;d.imgs=d.imgs||[];const room=8-d.imgs.length;const ok=fs.filter(f=>/^image\//.test(f.type));if(!ok.length){if(fs.length)toast('این فایل عکس نیست','JPG یا PNG انتخاب کنید','err');return;}
  if(ok.length>room)toast(`فقط ${fa(room)} عکس دیگر جا دارد`,'هر محصول تا ۸ عکس','info');const list=ok.slice(0,room);let left=list.length;if(!left)return;
  list.forEach(f=>{const img=new Image();const url=URL.createObjectURL(f);const done=()=>{URL.revokeObjectURL(url);if(--left===0)npRender();};
    img.onload=()=>{const c=document.createElement('canvas');const s=Math.min(1,720/Math.max(img.width,img.height));c.width=Math.round(img.width*s);c.height=Math.round(img.height*s);c.getContext('2d').drawImage(img,0,0,c.width,c.height);d.imgs.push(c.toDataURL('image/jpeg',.84));done();};img.onerror=done;img.src=url;});}
A.npImgDel=i=>{UI.np.imgs.splice(+i,1);haptic();npRender();};
{const _nc=npCreate;npCreate=function(){const d=UI.np;d.img=(d.imgs&&d.imgs[0])||'';const n=S.products.length;_nc();const p=S.products[n];if(p&&d.imgs&&d.imgs.length){p.imgs=[...d.imgs];save();}};}
/* drop targets: [data-drop="np"] add-product photos, [data-drop="sux"] the stock Excel file */
const DROP={np:fs=>npAddFiles(fs),sux:fs=>suReadX(fs[0])};
document.addEventListener('dragover',e=>{const z=e.target.closest&&e.target.closest('[data-drop]');if(!z)return;e.preventDefault();e.dataTransfer.dropEffect='copy';z.classList.add('over');});
document.addEventListener('dragleave',e=>{const z=e.target.closest&&e.target.closest('[data-drop]');if(z&&!z.contains(e.relatedTarget))z.classList.remove('over');});
document.addEventListener('drop',e=>{const z=e.target.closest&&e.target.closest('[data-drop]');if(!z)return;e.preventDefault();z.classList.remove('over');const fs=[...((e.dataTransfer&&e.dataTransfer.files)||[])];if(fs.length&&DROP[z.dataset.drop])DROP[z.dataset.drop](fs);});
/* a file dropped anywhere else should not replace the app */
window.addEventListener('dragover',e=>{if(e.dataTransfer&&[...e.dataTransfer.types].includes('Files'))e.preventDefault();});
window.addEventListener('drop',e=>{if(!(e.target.closest&&e.target.closest('[data-drop]')))e.preventDefault();});

/* ---------- money fields: thousand separators while typing, caret kept in place ---------- */
const MONEY_SEL='input.money,input[data-on^="rateIn"],input[data-on^="numfmt"],input[data-on^="npPrice"],input[data-on^="npVPrice"],input[data-on^="cartAmt"]';
document.addEventListener('input',e=>{const t=e.target;if(!t||!t.matches||!t.matches(MONEY_SEL))return;const v=t.value;const pos=t.selectionStart==null?v.length:t.selectionStart;
  const before=(v.slice(0,pos).match(/[0-9۰-۹٠-٩]/g)||[]).length;const n=parseNum(v);const nv=n?money(n):'';if(nv===v)return;t.value=nv;
  let i=0,k=0;while(i<nv.length&&k<before){if(/[0-9۰-۹]/.test(nv[i]))k++;i++;}try{t.setSelectionRange(i,i);}catch(_){}},true);
ON.numfmt=()=>{};

/* ---------- variant change: the rows that depend on it fade in ---------- */
{const _vp=A.vpick;A.vpick=(...a)=>{UI._vsw=true;_vp(...a);};}

/* ---------- discounts: one product, some categories, chosen products or everything; all channels or some; now or a date range ---------- */
const discStatus=(d,now=Date.now())=>!d.on?'off':d.from&&now<d.from?'soon':d.to&&now>=d.to+DAY?'ended':'live';
const discHits=(d,p)=>d.scope==='all'||(d.pids||[]).includes(p.id)||(d.cats||[]).some(c=>inCat(p,c));
const discApply=(price,d)=>{if(!price)return price;const x=d.type==='pct'?Math.round(price*(1-d.val/100)/1000)*1000:price-d.val;return Math.max(0,x);};
const discLive=()=>(S.discounts||[]).filter(d=>discStatus(d)==='live');
const discLiveN=()=>discLive().length;
function discFor(p,cid){let best=null,bp=Infinity;discLive().forEach(d=>{if(!discHits(d,p))return;if(cid&&d.chs.length&&!d.chs.includes(cid))return;const x=discApply(p.price,d);if(x<bp){bp=x;best=d;}});return best;}
const discBest=p=>discFor(p,null);
const discPrice=(p,price,cid)=>{const d=discFor(p,cid);return d?discApply(price,d):price;};
let vPriceRaw=vPrice,chPriceRaw=chPrice;
vPrice=function(p,v,cid){const x=vPriceRaw(p,v,cid);return x==null?x:discPrice(p,x,cid);};
chPrice=function(p,cid){const x=chPriceRaw(p,cid);return x==null?x:discPrice(p,x,cid);};
const discValTxt=d=>d.type==='pct'?`${fa(d.val)}٪`:`${money(d.val)} ت`;
const discProducts=d=>S.products.filter(p=>discHits(d,p));
const discScopeTxt=d=>{if(d.scope==='all')return 'همه محصولات';const cn=(d.cats||[]).map(c=>(catById(c)||{}).name).filter(Boolean);const ps=(d.pids||[]).map(P_).filter(Boolean);
  const parts=[];if(cn.length)parts.push(cn.length<=2?cn.join('، '):`${fa(cn.length)} دسته`);if(ps.length)parts.push(ps.length===1&&!cn.length?ps[0].name:`${fa(ps.length)} محصول`);return parts.join(' و ')||'محصولی انتخاب نشده';};
const discChTxt=d=>!d.chs.length?'همه کانال‌ها':d.chs.length<=2?d.chs.map(c=>(SCH[c]||SCH.other).name).join('، '):`${fa(d.chs.length)} کانال`;
function discWhenTxt(d){const st=discStatus(d);if(st==='off')return 'متوقف شده';if(st==='ended')return `تمام شد · ${jLabel(d.to)}`;
  if(st==='soon')return `از ${jLabel(d.from)}${d.to?' تا '+jLabel(d.to):''}`;if(!d.to)return 'بدون پایان';const left=Math.round((d.to+DAY-sod(Date.now()))/DAY);return `تا ${jLabel(d.to)} · ${left<=1?'آخرین روز':fa(left)+' روز مانده'}`;}
const discName=d=>d.name||(d.type==='pct'?`${fa(d.val)}٪ تخفیف`:`${money(d.val)} تومان تخفیف`);
function discMigrate(){if(S.discounts)return false;const t0=sod(Date.now());const hood=S.products.find(p=>/هودی/.test(p.name));const shoe=S.products.find(p=>/کتانی/.test(p.name));
  S.discounts=[{id:'d1',name:'حراج پاییزه',type:'pct',val:15,scope:'cats',cats:hood?[hood.cat]:[],pids:[],chs:[],from:t0-3*DAY,to:t0+10*DAY,on:true,t:Date.now()-3*DAY},
    {id:'d2',name:'شب یلدا',type:'pct',val:20,scope:'all',cats:[],pids:[],chs:['store','insta','web'],from:tOfJ(1405,9,30),to:tOfJ(1405,10,1),on:true,t:Date.now()-DAY},
    {id:'d3',name:'',type:'amt',val:200000,scope:'products',cats:[],pids:shoe?[shoe.id]:[],chs:[],from:t0-25*DAY,to:t0-15*DAY,on:true,t:Date.now()-26*DAY}];return true;}
{const _m=v4migrate;v4migrate=function(){_m();if(discMigrate())save();};}
/* product list: a banner while discounts are live; PDP row; catalog tag */
const discBanH=()=>{const l=discLive();if(!l.length)return '';const n=S.products.filter(p=>discBest(p)).length;return `<button class="dban" data-act="discounts"><span class="dbi">${ic('pct')}</span><span class="grow"><b>${fa(l.length)} تخفیف فعال</b><span>روی ${fa(n)} محصول · ${esc(l.map(discName).slice(0,2).join('، '))}</span></span>${ic('chevL')}</button>`;};
function discRowH(p,v){const d=discBest(p);if(!d)return li({title:'تخفیف',sub:'روی همین محصول یا گروهی از محصولات',val:'<span class="lnk">افزودن</span>',act:`discNew|${p.id}`});
  return li({title:'تخفیف',sub:`${esc(discName(d))} · ${discWhenTxt(d)}${d.chs.length?' · '+discChTxt(d):''}`,val:`<span class="num dnew">${money(discApply(vBase(p,v),d))}</span>`,act:`discEdit|${d.id}`});}
const discTagH=p=>{const d=discFor(p,S.cart&&S.cart.channel);return d?`<span class="dtag">${discValTxt(d)}</span>`:'';};

A.discounts=()=>push(DiscountsScreen,{});
NAVK.DiscountsScreen='products';NAVK.DiscEdit='products';
UI.dst=0;
function DiscountsScreen(){const all=S.discounts||[];const g=[[],[],[]];all.forEach(d=>{const s=discStatus(d);g[s==='live'?0:s==='soon'?1:2].push(d);});
  const labels=['فعال','زمان‌بندی‌شده','تمام‌شده'];const cur=g[UI.dst].sort((a,b)=>(b.t||0)-(a.t||0));const segH=seg(labels.map((l,i)=>`${l}${g[i].length?' '+fa(g[i].length):''}`),UI.dst,'dst');
  const foot=`<p class="muted small lh dfoot">${ic('info')}<span>قیمت با تخفیف در ثبت سفارش حضوری و شبکه‌های اجتماعی خودکار حساب می‌شود؛ برای وب‌سایت و بازارها بعد از ذخیره «ارسال تغییرات» را بزنید.</span></p>`;
  const empty=emptyV('pct','هنوز تخفیفی ندارید','روی یک محصول، یک دسته یا همه محصولات تخفیف بگذارید؛ برای همه کانال‌ها یا فقط بعضی‌ها.','تخفیف جدید','discNew');
  const none=`<div class="wnote">${ic('pct')}${['تخفیف فعالی ندارید.','تخفیف زمان‌بندی‌شده‌ای ندارید.','هنوز تخفیفی تمام نشده.'][UI.dst]}</div>`;
  if(wide()){const tbl=cur.length?`<div class="wcard tblcard"><div class="tbl dtbl"><div class="tr th"><span>تخفیف</span><span>مقدار</span><span>محصولات</span><span>کانال‌ها</span><span>زمان</span><span></span></div>${cur.map(d=>{const st=discStatus(d);return `<button class="tr" data-act="discEdit|${d.id}"><span class="tcp"><span class="dval sm ${st}">${ic('pct')}</span><b>${esc(discName(d))}</b></span><span><span class="dpill">${discValTxt(d)}</span></span><span class="muted">${esc(discScopeTxt(d))} · ${fa(discProducts(d).length)}</span><span class="muted">${discChTxt(d)}</span><span class="dwhen ${st}">${discWhenTxt(d)}</span><span class="tch">${ic('chevL')}</span></button>`;}).join('')}</div></div>`:none;
    return `<div class="wpage"><div class="wcol"><div class="wnav"><button class="gbtn" data-act="back" aria-label="بازگشت">${ic('chevR')}</button><div class="wt"><span class="crumb">محصولات</span><h1>تخفیف‌ها</h1></div><span class="grow"></span><button class="btn sm primary" data-act="discNew">${ic('plus')}تخفیف جدید</button></div>
      <div class="scroll no-tab"><div class="wwrap">${all.length?`<div class="dtop">${segH}</div>${tbl}${foot}`:empty}</div></div></div></div>`;}
  const body=!all.length?empty:`<div class="pad dsg">${segH}</div>${cur.length?`<div class="pad"><div class="dlist">${cur.map(discCardH).join('')}</div></div>`:`<div class="pad">${none}</div>`}<div class="pad">${foot}</div>`;
  return `${navBar('تخفیف‌ها',{trail:'plus',trailAct:'discNew'})}<div class="scroll no-tab">${body}</div>`;}
A.dst=i=>{UI.dst=+i;haptic();refresh();};
function discCardH(d){const st=discStatus(d);const n=discProducts(d).length;
  return `<button class="dcard" data-act="discEdit|${d.id}"><span class="dval ${st}">${d.type==='pct'?`<b class="num">${fa(d.val)}٪</b>`:`<b class="num">${short(d.val)}</b><small>تومان</small>`}</span><div class="grow"><b>${esc(discName(d))}</b><span>${esc(discScopeTxt(d))}${d.scope!=='products'||d.pids.length>1?` · ${fa(n)} محصول`:''} · ${discChTxt(d)}</span><span class="dwhen ${st}">${discWhenTxt(d)}</span></div>${ic('chevL')}</button>`;}

/* editor: value → which products (all, or a picked set from its own page) → channels → time → name, with a live preview */
const deDraft=o=>({id:null,name:'',type:'pct',val:15,scope:'all',cats:[],pids:[],chs:[],when:'now',from:null,to:null,on:true,...o});
const deSelN=d=>discProducts({...d,scope:'sel'}).length;
A.discNew=pid=>{const p=typeof pid==='string'&&P_(pid);UI.de=deDraft(p?{scope:'sel',pids:[p.id]}:{});push(DiscEdit,{});};
A.discEdit=id=>{const d=(S.discounts||[]).find(x=>x.id===id);if(!d)return;const c=JSON.parse(JSON.stringify(d));if(c.scope!=='all')c.scope='sel';UI.de={...deDraft(),...c,when:d.from||d.to?'range':'now'};push(DiscEdit,{});};
function deValid(d){if(!(d.val>0))return 'مقدار تخفیف را بنویسید';if(d.type==='pct'&&d.val>=100)return 'درصد باید کمتر از ۱۰۰ باشد';if(d.scope==='sel'&&!deSelN(d))return 'محصولات را انتخاب کنید';if(d.when==='range'&&!d.from)return 'بازه تخفیف را انتخاب کنید';return '';}
function dePrevH(){const d=UI.de;const ps=discProducts(d);const vn=ps.reduce((a,p)=>a+p.variants.length,0);const ex=ps.find(p=>p.price)||null;const over=d.type==='amt'&&ps.some(p=>p.price&&d.val>=p.price);
  return `<div class="dprev"><div class="dph"><span class="dpi">${ic('pct')}</span><div class="grow"><b>${ps.length?`روی ${fa(ps.length)} محصول`:'محصولی انتخاب نشده'}</b>${ps.length?`<span>${fa(vn)} تنوع · ${discChTxt(d)}</span>`:''}</div></div>
    ${ex&&d.val>0?`<div class="dpx">${thumbH(ex,40)}<div class="grow"><div class="t1">${esc(ex.name)}</div><div class="t2 num"><s>${money(ex.price)}</s>${ic('chevL')}<b>${money(discApply(ex.price,d))} تومان</b></div></div><span class="dpill">${discValTxt(d)}</span></div>`:''}
    ${over?`<p class="dwarn">${ic('alert')}تخفیف از قیمت بعضی محصول‌ها بیشتر است؛ قیمتشان صفر می‌شود.</p>`:''}</div>`;}
const deBtnH=()=>{const d=UI.de;const v=deValid(d);return `<button class="btn primary" id="desave" data-act="deSave" ${v?'disabled':''}>${v||(d.id?'ذخیره تغییرها':'فعال کردن تخفیف')}</button>`;};
const deSecH=(title,body,cls='')=>`<section class="dsec ${cls}"><h3 class="dsh">${title}</h3>${body}</section>`;
function DiscEdit(){const d=UI.de;const ed=!!d.id;const chs=[...new Set([...manualCh().filter(c=>c!=='other'),...connectedCh()])];const onl=(!d.chs.length?connectedCh():d.chs.filter(c=>OCH[c]));
  const n=deSelN(d);const selTxt=[d.pids.length?`${fa(d.pids.length)} محصول`:'',d.cats.length?`${fa(d.cats.length)} دسته`:''].filter(Boolean).join(' و ');
  const secs=[
    deSecH('مقدار تخفیف',`${seg(['درصد','مبلغ ثابت'],d.type==='pct'?0:1,'deType')}<div class="dvin"><input class="num ${d.type==='amt'?'money':''}" inputmode="numeric" data-on="deVal" value="${d.val?(d.type==='amt'?money(d.val):fa(d.val)):''}" placeholder="۰" aria-label="مقدار تخفیف"><span>${d.type==='pct'?'درصد':'تومان'}</span></div>
      ${d.type==='pct'?`<div class="dqc">${[10,15,20,30,50].map(x=>`<button class="chip sm ${d.val===x?'on':''}" data-act="deValPick|${x}">${fa(x)}٪</button>`).join('')}</div>`:''}`),
    deSecH('روی چه محصولاتی؟',`${seg(['همه محصولات','انتخاب‌شده‌ها'],d.scope==='all'?0:1,'deScope')}
      ${d.scope==='all'?`<p class="dnote">${ic('info')}<span>همه محصولات فعلی و محصولاتی که بعداً اضافه می‌کنید.</span></p>`
        :`<button class="dpick" data-act="dePick"><span class="dpi">${ic('box')}</span><span class="grow"><b>${n?`${fa(n)} محصول انتخاب شده`:'انتخاب محصولات'}</b><span>${n?esc(selTxt):'از فهرست محصولات یا از دسته‌ها و زیردسته‌ها'}</span></span><span class="lnk">${n?'تغییر':'انتخاب'}</span>${ic('chevL')}</button>`}`),
    deSecH('در کدام کانال‌ها؟',`<div class="chips wrap dchs"><button class="chip ${!d.chs.length?'on':''}" data-act="deCh|all">همه کانال‌ها</button>${chs.map(c=>`<button class="chip ${d.chs.includes(c)?'on':''}" data-act="deCh|${c}">${chB(c,20)}${(SCH[c]||SCH.other).name}</button>`).join('')}</div>
      ${onl.length?`<p class="dnote">${ic('up')}<span>برای ${onl.map(c=>OCH[c].name).join(' و ')}، بعد از ذخیره «ارسال تغییرات» را بزنید.</span></p>`:''}`),
    deSecH('زمان',`${seg(['از الان، بدون پایان','بازه مشخص'],d.when==='now'?0:1,'deWhen')}${d.when==='range'?`<button class="drange" data-act="deRange">${ic('calendar')}<span class="grow">${d.from?`<b>${jLabel(d.from,true)}</b> تا <b>${jLabel(d.to||d.from,true)}</b>`:'انتخاب بازه'}</span><span class="lnk">تغییر</span></button>`:''}`),
    deSecH('نام تخفیف <span class="muted small">(اختیاری)</span>',`<input class="input" data-on="deName" placeholder="مثلاً حراج یلدا" value="${esc(d.name)}">`)];
  const danger=ed?`<div class="ddz"><div class="glist">${li({title:'فعال',sub:d.on?'روی قیمت‌ها اعمال می‌شود':'متوقف است؛ قیمت‌ها عادی‌اند',right:tg(d.on,'deOn')})}</div><button class="textbtn dangert" data-act="deDel">${ic('trash')}حذف تخفیف</button></div>`:'';
  if(wide())return `<div class="wpage"><div class="wcol"><div class="wnav"><button class="gbtn" data-act="back" aria-label="بازگشت">${ic('chevR')}</button><div class="wt"><span class="crumb">محصولات › تخفیف‌ها</span><h1>${ed?'ویرایش تخفیف':'تخفیف جدید'}</h1></div></div>
    <div class="scroll no-tab"><div class="dgrid one"><div class="dform">${secs.join('')}${danger}</div></div></div><div class="bottom debtm" id="debtn">${deBtnH()}</div></div></div>`;
  return `${navBar(ed?'ویرایش تخفیف':'تخفیف جدید')}<div class="scroll no-tab"><div class="dform">${secs.join('')}${danger}</div></div><div class="bottom" id="debtn">${deBtnH()}</div>`;}
const deSync=()=>{const p=$('#deprev');if(p)p.innerHTML=dePrevH();const b=$('#debtn');if(b)b.innerHTML=deBtnH();};
A.deType=i=>{const d=UI.de;const t=+i?'amt':'pct';if(t===d.type)return;d.type=t;d.val=t==='pct'?15:100000;haptic();refresh();};
ON.deVal=v=>{const d=UI.de;let n=parseNum(v);if(d.type==='pct'&&n>99)n=99;d.val=n||0;deSync();$$('[data-act^="deValPick"]').forEach(b=>b.classList.toggle('on',b.dataset.act==='deValPick|'+d.val));};
A.deValPick=x=>{UI.de.val=+x;haptic();refresh();};
A.deScope=i=>{const d=UI.de;d.scope=+i?'sel':'all';haptic();refresh();if(d.scope==='sel'&&!deSelN(d))setTimeout(()=>A.dePick(),180);};
A.deCh=c=>{const d=UI.de;if(c==='all')d.chs=[];else{const i=d.chs.indexOf(c);if(i>=0)d.chs.splice(i,1);else d.chs.push(c);}haptic();refresh();};
A.deWhen=i=>{const d=UI.de;d.when=+i?'range':'now';haptic();refresh();if(d.when==='range'&&!d.from)A.deRange();};
A.deRange=()=>{const d=UI.de;const t0=sod(Date.now());const f=d.from?sod(d.from):t0,t=d.to?sod(d.to):t0+6*DAY;const [vy,vm]=jOf(f);UI.dp={key:'_de',f,t,vy,vm,stage:0,p:'custom',future:true,pk:''};
  const sh=sheet('بازه تخفیف',dpBody,{right:'تأیید',onRight:()=>{d.from=UI.dp.f;d.to=UI.dp.t;d.when='range';refresh();}});sh.el.classList.add('dpsheet');};
ON.deName=v=>{UI.de.name=v;};
A.deOn=()=>{UI.de.on=!UI.de.on;haptic();refresh();};
A.deDel=()=>{const d=UI.de;confirmSheet('این تخفیف حذف شود؟','قیمت‌ها به حالت عادی برمی‌گردند.','حذف تخفیف',()=>{S.discounts=S.discounts.filter(x=>x.id!==d.id);save();pop();setTimeout(()=>{refresh();toast('تخفیف حذف شد');},300);});};
A.deSave=()=>{const d=UI.de;if(deValid(d))return;const o={id:d.id||'d'+uid(),name:d.name.trim(),type:d.type,val:d.val,scope:d.scope,cats:d.scope==='sel'?d.cats:[],pids:d.scope==='sel'?d.pids:[],chs:d.chs,from:d.when==='range'?d.from:null,to:d.when==='range'?d.to:null,on:d.on,t:d.t||Date.now()};
  S.discounts=S.discounts||[];const i=S.discounts.findIndex(x=>x.id===o.id);if(i>=0)S.discounts[i]=o;else S.discounts.unshift(o);save();const st=discStatus(o);UI.dst=st==='live'?0:st==='soon'?1:2;
  const n=discProducts(o).length;const pend=pendingAll().length;pop();setTimeout(()=>{refresh();toast(st==='soon'?'تخفیف زمان‌بندی شد':d.id?'تخفیف ذخیره شد':'تخفیف فعال شد',`${fa(n)} محصول${pend&&(!o.chs.length||o.chs.some(c=>OCH[c]))?' · برای کانال‌های آنلاین «ارسال تغییرات» را بزنید':''}`);},300);};

/* product picker for a discount: its own page, products or categories (and subcategories) */
A.dePick=()=>{const d=UI.de;UI.dpk={pids:[...d.pids],cats:[...d.cats],tab:d.cats.length&&!d.pids.length?1:0,q:''};push(DiscPick,{});};
NAVK.DiscPick='products';
const dpkN=()=>discProducts({scope:'sel',pids:UI.dpk.pids,cats:UI.dpk.cats}).length;
function dpkListH(){const k=UI.dpk;const q=k.q.trim();
  if(k.tab===1)return topCats().map(t=>{const subs=subCats(t.id);const tOn=k.cats.includes(t.id);const tn=S.products.filter(p=>inCat(p,t.id)).length;
    return `<div class="glist dcat"><button class="li" data-act="dpkCat|${t.id}"><span class="tile">${ic('grid')}</span><div class="grow"><div class="t1">${esc(t.name)}</div><div class="t2">همه زیردسته‌ها · ${fa(tn)} محصول</div></div><span class="ckb ${tOn?'on':''}">${ic('check')}</span></button>${subs.map(c=>{const on=tOn||k.cats.includes(c.id);const cn=S.products.filter(p=>inCat(p,c.id)).length;return `<button class="li sub ${tOn?'inh':''}" data-act="dpkCat|${c.id}" ${tOn?'aria-disabled="true"':''}><div class="grow"><div class="t1">${esc(c.name)}</div><div class="t2">${fa(cn)} محصول</div></div><span class="ckb ${on?'on':''}">${ic('check')}</span></button>`;}).join('')}</div>`;}).join('');
  const ps=S.products.filter(p=>!q||p.name.includes(q));const allOn=ps.length&&ps.every(p=>k.pids.includes(p.id));
  return `<div class="dpkh"><span class="muted small">${fa(ps.length)} محصول</span><button class="link" data-act="dpkAll">${allOn?'برداشتن همه':'انتخاب همه'}</button></div><div class="glist">${ps.map(p=>{const viaCat=!k.pids.includes(p.id)&&k.cats.some(c=>inCat(p,c));return `<button class="li" data-act="dpkProd|${p.id}">${thumbH(p,40)}<div class="grow"><div class="t1">${esc(p.name)}</div><div class="t2"><span class="num">${money(p.price)} تومان</span>${viaCat?' · از دسته انتخاب‌شده':''}</div></div><span class="ckb ${k.pids.includes(p.id)||viaCat?'on':''} ${viaCat?'soft':''}">${ic('check')}</span></button>`;}).join('')||'<div class="li muted">چیزی پیدا نشد</div>'}</div>`;}
const dpkBtnH=()=>{const n=dpkN();return `<button class="btn primary" data-act="dpkOk" ${n?'':'disabled'}>${n?`تأیید<i class="bsep"></i>${fa(n)} محصول`:'محصولی انتخاب نشده'}</button>`;};
function DiscPick(){const k=UI.dpk;
  const top=`${seg(['محصولات','دسته‌ها و زیردسته‌ها'],k.tab,'dpkTab')}${k.tab===0?`<label class="search dsrch">${ic('search')}<input data-on="dpkQ" placeholder="جستجوی محصول" value="${esc(k.q)}"></label>`:`<p class="dnote">${ic('info')}<span>با انتخاب یک دسته، همه زیردسته‌ها و محصولاتی که بعداً به آن اضافه می‌شوند هم تخفیف می‌گیرند.</span></p>`}`;
  if(wide())return `<div class="wpage"><div class="wcol narrow"><div class="wnav"><button class="gbtn" data-act="back" aria-label="بازگشت">${ic('chevR')}</button><div class="wt"><span class="crumb">تخفیف</span><h1>انتخاب محصولات</h1></div></div><div class="dpktop">${top}</div><div class="scroll no-tab" id="dpkl"><div class="dpkw">${dpkListH()}</div></div><div class="bottom" id="dpkb">${dpkBtnH()}</div></div></div>`;
  return `${navBar('انتخاب محصولات')}<div class="dpktop">${top}</div><div class="scroll no-tab" id="dpkl"><div class="dpkw">${dpkListH()}</div></div><div class="bottom" id="dpkb">${dpkBtnH()}</div>`;}
const dpkSync=()=>{const l=$('#dpkl');if(l){const y=l.scrollTop;l.innerHTML=`<div class="dpkw">${dpkListH()}</div>`;l.scrollTop=y;}const b=$('#dpkb');if(b)b.innerHTML=dpkBtnH();};
A.dpkTab=i=>{UI.dpk.tab=+i;haptic();refresh();};
ON.dpkQ=v=>{UI.dpk.q=v;dpkSync();};
A.dpkProd=id=>{const s=UI.dpk.pids;const i=s.indexOf(id);if(i>=0)s.splice(i,1);else s.push(id);haptic();dpkSync();};
A.dpkCat=id=>{const k=UI.dpk;const c=catById(id);if(c&&c.parent&&k.cats.includes(c.parent))return;const i=k.cats.indexOf(id);if(i>=0)k.cats.splice(i,1);else{k.cats.push(id);if(c&&!c.parent)k.cats=k.cats.filter(x=>{const y=catById(x);return !(y&&y.parent===id);});}haptic();dpkSync();};
A.dpkAll=()=>{const k=UI.dpk;const q=k.q.trim();const ps=S.products.filter(p=>!q||p.name.includes(q)).map(p=>p.id);const allOn=ps.every(id=>k.pids.includes(id));k.pids=allOn?k.pids.filter(id=>!ps.includes(id)):[...new Set([...k.pids,...ps])];haptic();dpkSync();};
A.dpkOk=()=>{const d=UI.de;d.pids=[...UI.dpk.pids];d.cats=[...UI.dpk.cats];d.scope='sel';pop();setTimeout(()=>refresh(),280);};

/* ---------- channel share: tap a slice or a legend row for that channel's numbers ---------- */
UI.pieSel=UI.pieSel||{};
donutSvg=function(list,size=148,stroke=20,sel=null,key='home'){const r=(size-stroke)/2,C=2*Math.PI*r;let off=0;const segs=list.map(x=>{const len=Math.max(0,x.p*C-(list.length>1?2:0));const on=sel===x.c;
  const s=`<circle class="seg ${sel?(on?'on':'dim'):''}" data-act="pieSel|${key}|${x.c}" r="${r}" cx="${size/2}" cy="${size/2}" fill="none" stroke="${PIEC[x.c]||'#a8a8a8'}" stroke-width="${on?stroke+6:stroke}" stroke-dasharray="${len.toFixed(1)} ${(C-len).toFixed(1)}" stroke-dashoffset="${(-off).toFixed(1)}" transform="rotate(-90 ${size/2} ${size/2})"><title>${(SCH[x.c]||SCH.other).name}</title></circle>`;off+=x.p*C;return s;}).join('');
  return `<svg class="donut" viewBox="-4 -4 ${size+8} ${size+8}" width="${size}" height="${size}"><circle r="${r}" cx="${size/2}" cy="${size/2}" fill="none" stroke="var(--fill)" stroke-width="${stroke}"/>${segs}</svg>`;};
pieH=function(from,{compact=false,key='home'}={}){const {tot,list:_l}=chShares(from);const list=pieGroup(_l,6);if(!list.length)return `<div class="wnote">${ic('chart')}در این بازه سفارشی نبود.</div>`;const top=list.slice(0,6);
  let sel=UI.pieSel[key];const s=sel&&list.find(x=>x.c===sel);if(!s)sel=null;const [an,au]=amtParts(s?s.v:tot);
  const mid=s?`<div class="pc sel"><b class="num">${an}</b><small>${au}</small><i></i><span class="num">${fa(s.n)} سفارش</span><span>میانگین ${amtParts(Math.round(s.v/s.n)).join(' ').replace(' تومان','')}</span></div>`:`<div class="pc"><b class="num">${short(tot)}</b><span>تومان</span></div>`;
  return `<div class="pie ${compact?'compact':''} ${sel?'has':''}" data-pie="${key}" data-from="${from}" data-compact="${compact?1:''}"><div class="ptop"><div class="pwrap">${donutSvg(list,compact?184:192,compact?9:10,sel,key)}${mid}</div>
    <div class="plg">${top.map(x=>`<button class="pl ${sel===x.c?'on':sel?'dim':''}" data-act="pieSel|${key}|${x.c}" aria-pressed="${sel===x.c}"><i style="background:${PIEC[x.c]||'#a8a8a8'}"></i><span class="grow">${(SCH[x.c]||SCH.other).name}</span><b class="num">${fa(Math.round(x.p*100))}٪</b></button>`).join('')}</div></div>
    <p class="phint">${ic('hand')}${sel?'برای دیدن کل سفارش‌ها، دوباره بزنید':'روی هر کانال بزنید تا سفارش‌هایش را ببینید'}</p></div>`;};
const amtParts=v=>{const [d,u]=v>=1e9?[1e9,'میلیارد تومان']:v>=1e6?[1e6,'میلیون تومان']:v>=1e3?[1e3,'هزار تومان']:[1,'تومان'];const n=v/d;return [fa(n>=100||d===1?Math.round(n):Math.round(n*10)/10).replace('.','٫'),u];};
const amtH=v=>{const [d,u]=v>=1e9?[1e9,'میلیارد تومان']:v>=1e6?[1e6,'میلیون تومان']:v>=1e3?[1e3,'هزار تومان']:[1,'تومان'];const n=v/d;return `<b class="num">${fa(n>=100||d===1?Math.round(n):Math.round(n*10)/10).replace('.','٫')}</b><small>${u}</small>`;};
function pieDetH(s,from,key){const c=s.c;const nm=(SCH[c]||SCH.other).name;const l=S.sales.filter(x=>x.t>=from&&x.status==='done'&&x.channel===c);const qty={};l.forEach(x=>x.items.forEach(i=>{qty[i.pid]=(qty[i.pid]||0)+i.qty;}));const top=Object.entries(qty).sort((a,b)=>b[1]-a[1]).slice(0,2);
  return `<div class="pdet"><div class="pdh">${chB(c,28)}<b class="grow">${nm}</b><span class="muted small">${fa(Math.round(s.p*100))}٪ از کل سفارش‌ها</span><button class="gbtn sm" data-act="pieSel|${key}|${c}" aria-label="بستن">${ic('x')}</button></div>
    <div class="pdg"><div><span>مبلغ سفارش‌ها</span>${amtH(s.v)}</div><div><span>تعداد سفارش</span><b class="num">${fa(s.n)}</b><small>سفارش</small></div><div><span>میانگین هر سفارش</span>${amtH(Math.round(s.v/s.n))}</div></div>
    ${top.length?`<div class="pdtp"><span class="muted small">پرفروش‌ترین در ${nm}</span>${top.map(([pid,q])=>{const p=P_(pid);return p?`<button class="li" data-act="product|${pid}">${thumbH(p,32)}<div class="grow t1">${esc(p.name)}</div><span class="num muted small">${fa(q)} عدد</span></button>`:'';}).join('')}</div>`:''}
    <button class="btn sm gray wfull" data-act="salesBy|${c}|${from}">${ic('doc')}سفارش‌های ${nm}</button></div>`;}
A.pieSel=(key,c,t)=>{UI.pieSel[key]=UI.pieSel[key]===c?null:c;haptic();const el=(t&&t.closest&&t.closest('.pie'))||$(`.pie[data-pie="${key}"]`);if(el&&el.isConnected){const n=document.createElement('div');n.innerHTML=pieH(+el.dataset.from,{compact:!!el.dataset.compact,key});el.replaceWith(n.firstElementChild);}else refresh();};
A.salesBy=(c,from)=>{from=+from;const t0=sod(Date.now());const days=Math.round((t0-sod(from))/DAY)+1;UI.sr=days===7?{p:'7'}:days===30?{p:'30'}:{p:'custom',f:sod(from),t:t0};UI.sch=[c];UI.sst=0;UI.sq2='';while(UI.stack.length)popNow();switchTab('sales');};

/* ---------- channel details: a modal on tablet and desktop ---------- */
{const _ch=A.channel;A.channel=cid=>{if(!wide()||!(S.channels[cid]&&S.channels[cid].connected))return _ch(cid);sheet('',()=>chModalH(cid),{left:'بستن'}).el.classList.add('chm');};}
function chModalH(cid){const st=S.channels[cid],d=OCH[cid];if(!st||!st.connected)return `<div class="pad">${emptyV('link','این کانال وصل نیست','')}</div>`;
  const on=S.products.filter(p=>p.ch[cid]&&p.ch[cid].on).length;const pend=S.products.filter(p=>changesFor(p).some(x=>x.cid===cid)).length;const exp=st.status==='expired';
  return `<div class="pad chmb"><div class="chmh">${chB(cid,56)}<div class="grow"><h2>${d.name}</h2><span class="pill" style="background:${exp?'var(--red-soft)':'var(--green-soft)'};color:${exp?'var(--red)':'var(--green)'}">${exp?'اتصال منقضی شده':'وصل'}</span></div></div>
    ${exp?`<div class="chmx">${ic('alert')}<div class="grow"><b>تغییرها به این کانال نمی‌رسند</b><span>یک بار دوباره وصل شوید</span></div><button class="btn sm primary" data-act="chmGo|reconnect|${cid}">اتصال</button></div>`:''}
    <div class="chst"><div><span>آخرین ارسال</span><b>${ago(st.last)}</b></div><div><span>محصول در این کانال</span><b class="num">${fa(on)}</b></div><div><span>پیش‌نویس</span><b class="num" ${pend?'style="color:var(--accent)"':''}>${fa(pend)}</b></div></div>
    <div class="lbl">تنظیمات</div><div class="glist">${li({icon:'tag',title:'استراتژی قیمت',sub:esc(stratDesc(strat(st.strategy))),val:esc(strat(st.strategy).name),act:'chmGo|stratPick|'+cid})}
      <div class="li"><span class="tile">${ic('refresh')}</span><div class="grow"><div class="t1">ارسال خودکار موجودی</div><div class="t2">بعد از هر سفارش، موجودی خودکار ارسال شود</div></div>${tg(S.settings.autoStock,'chmAuto')}</div>
      ${li({icon:'down',title:'دریافت از کانال',sub:'مقایسه قیمت و موجودی با الان',act:'chmGo|pull'})}</div>
    <div class="chmf">${pend?`<button class="btn primary" data-act="chmGo|send">${ic('up')}ارسال ${fa(pend)} تغییر</button>`:''}<button class="textbtn dangert" data-act="chmGo|disconnect|${cid}">قطع اتصال</button></div></div>`;}
A.chmAuto=()=>{S.settings.autoStock=!S.settings.autoStock;save();haptic();UI.overlay&&UI.overlay.render();};
A.chmGo=(n,...a)=>{const args=a.filter(x=>typeof x==='string');UI.overlay&&UI.overlay.close();setTimeout(()=>A[n]&&A[n](...args),280);};
A.disconnect=cid=>confirmSheet(`اتصال ${OCH[cid].name} قطع شود؟`,'محصولات در این کانال دیگر به‌روز نمی‌شوند. هر وقت بخواهید دوباره وصل می‌شود.','قطع اتصال',()=>{S.channels[cid].connected=false;Object.values(S.synced).forEach(x=>delete x[cid]);save();const top=UI.stack[UI.stack.length-1];if(top&&top.fn===ChannelScreen)pop();else refresh();toast(`${OCH[cid].name} قطع شد`);});

/* ---------- record sale in two steps: ۱ انتخاب کالا (catalog + cart) → ۲ اطلاعات خریدار (optional) ---------- */
const saleStepsH=n=>`<div class="ssteps" aria-label="مرحله ${fa(n)} از ۲"><span class="${n===1?'on':'done'}"><i>${n>1?ic('check'):'۱'}</i>انتخاب کالا</span><b></b><span class="${n===2?'on':''}"><i>۲</i>اطلاعات خریدار</span></div>`;
const hasCust=()=>{const c=S.cart.cust;return !!(c&&Object.values(c).some(x=>String(x||'').trim()));};
const doneLbl=()=>`${hasCust()?'ثبت سفارش':'ثبت سفارش بدون خریدار'}<i class="bsep"></i><span class="num">${money(cartTotal())}</span>`;
function buyerFormH(){const c=S.cart.cust||(S.cart.cust={name:S.cart.buyer||''});const f=(k,ph,extra='')=>`<input class="input" data-on="cust|${k}" placeholder="${ph}" value="${esc(c[k]||'')}" ${extra}>`;
  return `<div class="bform"><div class="frow"><div><div class="lbl">نام و نام خانوادگی</div>${f('name','مثلاً مریم احمدی','autocomplete="name"')}</div><div><div class="lbl">شماره موبایل</div>${f('phone','۰۹۱۲…','inputmode="tel" autocomplete="tel" class="input num"')}</div></div>
    <div class="frow"><div><div class="lbl">شهر</div>${f('city','مثلاً تهران')}</div><div><div class="lbl">کد پستی</div>${f('postal','۱۰ رقم','inputmode="numeric" maxlength="12"')}</div></div>
    <div class="lbl">آدرس</div><textarea class="input ta" data-on="cust|addr" rows="2" placeholder="آدرس کامل برای ارسال">${esc(c.addr||'')}</textarea>
    <div class="lbl">یادداشت</div>${f('note','مثلاً ساعت تحویل یا رنگ بسته‌بندی')}</div>`;}
const buyerSumH=()=>{const c=S.cart;return `<div class="bsum">${chB(c.channel,30)}<div class="grow"><b>${(SCH[c.channel]||SCH.other).name}</b><span>${fa(cartN())} کالا${c.discount?' · تخفیف '+money(c.discount):''}${c.extra?' · ارسال '+money(c.extra):''}</span></div><b class="num">${toman(cartTotal())}</b></div>`;};
function BuyerStep(){if(!cartN())return `${navBar('اطلاعات خریدار')}<div class="scroll no-tab">${emptyV('bag','سبد خالی است','اول کالا انتخاب کنید.','بازگشت','back')}</div>`;
  return `${navBar('اطلاعات خریدار')}${saleStepsH(2)}<div class="scroll no-tab"><div class="pad">${buyerSumH()}<p class="bnote">${ic('info')}<span>همه موارد اختیاری است؛ برای سفارشی که ارسال می‌شود، آدرس و کد پستی را بنویسید.</span></p>${buyerFormH()}</div></div><div class="bottom"><button class="btn primary" data-act="cartDone" id="cdone">${doneLbl()}</button></div>`;}
NAVK.BuyerStep='sales';
A.cartNext=()=>{const c=S.cart;if(!c.items.length)return;for(const i of c.items){const v=V_(P_(i.pid),i.vid);if(i.qty>v.stock)return toast('موجودی کافی نیست',`${P_(i.pid).name}: فقط ${fa(v.stock)} عدد`,'err');}
  if(desk()){sheet('اطلاعات خریدار',()=>`<div class="pad">${saleStepsH(2)}${buyerSumH()}<p class="bnote">${ic('info')}<span>همه موارد اختیاری است؛ برای سفارشی که ارسال می‌شود، آدرس و کد پستی را بنویسید.</span></p>${buyerFormH()}<button class="btn primary mt20" data-act="bmDone" id="bmdone">${doneLbl()}</button></div>`,{left:'بازگشت'});return;}
  push(BuyerStep,{});};
A.bmDone=()=>{UI.overlay&&UI.overlay.close();setTimeout(()=>A.cartDone(),260);};
ON.cust=(v,k)=>{S.cart.cust=S.cart.cust||{};S.cart.cust[k]=v;if(k==='name')S.cart.buyer=v;save();['#cdone','#bmdone'].forEach(id=>{const b=$(id);if(b&&(id==='#bmdone'||UI.stack.length&&UI.stack[UI.stack.length-1].fn===BuyerStep))b.innerHTML=doneLbl();});};
ON.cartAmt=(v,k)=>{const n=parseNum(v);S.cart[k]=n;save();const cs=$('#csum');if(cs)cs.innerHTML=cartSumH();const b=$('#cnext')||$('#cdone');if(b)b.innerHTML=`ادامه: اطلاعات خریدار<i class="bsep"></i><span class="num">${money(cartTotal())}</span>`;};

/* ---------- desktop: a barcode scanner device (USB or Bluetooth, it types like a keyboard), not a camera ---------- */
const scanTarget=()=>{const t=UI.stack[UI.stack.length-1];return t&&t.fn===SaleScreen?'sale':t&&t.fn===StockScreen?'stock':'find';};
function deskScan(){const tg=scanTarget();UI._bsLast=null;
  const sh=sheet('بارکدخوان',()=>`<div class="pad bscan"><div class="bsi"><span class="bsp"></span>${ic('scan')}</div><b class="bst">آماده خواندن بارکد</b>
    <p class="bsd">بارکد کالا را با دستگاه بارکدخوان بخوانید؛ ${tg==='sale'?'کالا به سبد سفارش اضافه می‌شود.':tg==='stock'?'یکی به موجودی آن تنوع اضافه می‌شود.':'صفحه همان کالا باز می‌شود.'}</p>
    <div class="bsrow"><span class="bsdot"></span>بارکدخوان وصل است<i class="bsep"></i>USB</div>
    <label class="search bsin">${ic('scan')}<input id="bsq" inputmode="numeric" autocomplete="off" placeholder="یا بارکد را تایپ کنید و Enter بزنید" data-enter="bsEnter"></label>
    ${UI._bsLast?`<div class="bslast">${ic('checkc')}<span class="grow">${UI._bsLast}</span></div>`:''}
    <button class="textbtn bssim" data-act="bsSim">${ic('spark')}شبیه‌سازی خواندن بارکد</button>
    <p class="bshelp">بارکدخوان ندارید؟ هر بارکدخوان USB یا بلوتوثی که مثل صفحه‌کلید کار می‌کند، بدون نصب برنامه وصل می‌شود.</p></div>`,{left:'بستن'});
  const focus=()=>setTimeout(()=>{const i=$('#bsq');i&&i.focus();},80);focus();
  const hit=(p,v)=>{if(tg==='find'){sh.close();UI.vsel=UI.vsel||{};UI.vsel[p.id]=v.id;setTimeout(()=>A.product(p.id),260);return;}
    if(tg==='sale'){if(v.stock<=0){toast('موجودی کافی نیست',`${p.name} تمام شده`,'err');return;}if(cartAdd(p.id,v.id,1)){UI._saleVia='scan';saleRefresh();UI._bsLast=`${esc(p.name)}${v.opts.length?' · '+esc(vLabel(v)):''} به سبد اضافه شد`;}}
    else{const cur=UI.su.vals[v.id];if(UI.su.mode==='excel'){UI.su.mode='count';UI.su.vals={};UI.su.x=null;refresh();}UI.su.vals[v.id]=(cur===''||cur==null?v.stock:+cur)+1;suRefreshList();UI._bsLast=`${esc(p.name)}${v.opts.length?' · '+esc(vLabel(v)):''} · موجودی ${fa(UI.su.vals[v.id])}`;}
    haptic();sh.render();focus();};
  A.bsEnter=t=>{const code=toEn(t&&t.value||'').replace(/\D/g,'');if(!code)return;let r=null;S.products.some(p=>{const v=p.variants.find(x=>toEn(x.barcode)===code);if(v){r={p,v};return true;}return false;});if(!r){toast('این بارکد پیدا نشد',fa(code),'err');t.value='';return;}hit(r.p,r.v);};
  A.bsSim=()=>{const pool=S.products.flatMap(p=>p.variants.filter(v=>tg!=='sale'||v.stock>0).map(v=>({p,v})));const x=pool[Math.floor(Math.random()*pool.length)];if(x)hit(x.p,x.v);};}
{const _sc=A.scan;A.scan=(...a)=>desk()?deskScan():_sc(...a);}
{const _ss=A.saleScan;A.saleScan=(...a)=>desk()?deskScan():_ss(...a);}
{const _su=A.suScan;A.suScan=(...a)=>desk()?deskScan():_su(...a);}

/* ---------- edit a product: the same three steps as «محصول جدید», filled in; channels can be added or removed ---------- */
A.pEdit=pid=>{const p=P_(pid);if(!p)return;const key=v=>v.opts.join('|');const multi=p.attrs.length>0;const top=(c=>c?(c.parent||c.id):'')(catById(p.cat));
  const prices=Object.fromEntries(p.variants.map(v=>[key(v),vBase(p,v)]));const perV=new Set(Object.values(prices)).size>1;
  UI.np={step:1,editId:p.id,img:p.img||'',imgs:p.imgs?[...p.imgs]:(p.img?[p.img]:[]),name:p.name,top,cat:p.cat,specs:(p.specs||[]).map(s=>[...s]),attrs:JSON.parse(JSON.stringify(p.attrs)),
    stocks:Object.fromEntries(p.variants.map(v=>[key(v),v.stock])),single:multi?0:p.variants[0].stock,skuMode:'manual',skus:Object.fromEntries(p.variants.map(v=>[key(v),v.sku])),bcs:Object.fromEntries(p.variants.map(v=>[key(v),v.barcode])),
    price:Math.min(...Object.values(prices)),perV,prices,ch:Object.fromEntries(Object.keys(OCH).map(c=>[c,!!(p.ch[c]&&p.ch[c].on)])),err:''};push(AddProduct,{});};
A.pedit=A.pEdit;
ON.npBcIn=(v,k)=>{UI.np.bcs=UI.np.bcs||{};UI.np.bcs[decodeURIComponent(k)]=toEn(v).replace(/\D/g,'');};
{const _nc=npCreate;npCreate=function(){const d=UI.np;if(!d.editId)return _nc();const p=P_(d.editId);if(!p){pop();return;}
  const attrs=d.attrs.filter(a=>a.values.length);const combos=attrs.length?cart(attrs.map(a=>a.values)):[[]];const old=Object.fromEntries(p.variants.map(v=>[v.opts.join('|'),v]));
  p.variants=combos.map((o,i)=>{const k=o.join('|');const ov=old[k];const st=attrs.length?(d.stocks[k]??(ov?ov.stock:0)):d.single;const pr=d.perV&&d.prices[k]?d.prices[k]:d.price;
    const base=ov?{...ov}:{id:uid(),opts:o,full:Math.max(st,1),barcode:barcode(Date.now()%1e5+i)};return {...base,opts:o,sku:(d.skus[k]||skuFor(p.code,o)),barcode:(d.bcs&&d.bcs[k])||base.barcode,stock:st,price:pr};});
  p.name=d.name.trim();p.cat=d.cat;p.imgs=d.imgs&&d.imgs.length?[...d.imgs]:undefined;p.img=(d.imgs&&d.imgs[0])||'';p.specs=d.specs.filter(s=>s[0]&&s[1]);p.attrs=attrs;p.price=Math.min(...p.variants.map(v=>v.price));
  Object.keys(OCH).forEach(c=>{p.ch[c]=p.ch[c]||{on:false,price:null};p.ch[c].on=!!d.ch[c]&&!!(S.channels[c]&&S.channels[c].connected);});
  UI.vsel=UI.vsel||{};if(!V_(p,UI.vsel[p.id]))UI.vsel[p.id]=p.variants[0].id;save();const ch=changesFor(p).length;pop();setTimeout(()=>{refresh();toast('تغییرهای محصول ذخیره شد',ch?'برای کانال‌ها «ارسال به کانال‌ها» را بزنید':'');},320);};}
/* add or remove this product's channels */
A.pChannels=pid=>{const p=P_(pid);if(!p)return;const sh=sheet('کانال‌های این محصول',()=>`<div class="pad"><p class="muted small lh m0">محصول در کانال‌های روشن فروخته می‌شود. تغییر بعد از «ارسال به کانال‌ها» در خود کانال اعمال می‌شود.</p></div>
  <div class="glist">${Object.keys(OCH).map(c=>{const conn=S.channels[c]&&S.channels[c].connected;const on=!!(p.ch[c]&&p.ch[c].on);return `<div class="li">${chB(c,34)}<div class="grow"><div class="t1">${OCH[c].name}</div><div class="t2">${conn?(on?'فروخته می‌شود':'فروخته نمی‌شود'):'وصل نیست'}</div></div>${conn?tg(on,'pChTog|'+pid+'|'+c):`<button class="link" data-act="pChConn|${c}">وصل کنید</button>`}</div>`;}).join('')}
  <div class="li">${chB('store',34)}<div class="grow"><div class="t1">فروش دستی</div><div class="t2">حضوری، اینستاگرام، تلگرام و واتس‌اپ؛ همیشه با قیمت پایه</div></div></div></div>`,{left:'بستن'});
  A.pChTog=(id,c)=>{const q=P_(id);q.ch[c]=q.ch[c]||{on:false,price:null};q.ch[c].on=!q.ch[c].on;save();haptic();sh.render();refresh();};
  A.pChConn=c=>{sh.close();setTimeout(()=>A.connect&&A.connect(c),280);};};

/* ===== v4d (Dec 2, late) ===== */
/* home chart: a period control (۷ / ۳۰ / ۹۰ روز) beside the chart type */
UI.hr=UI.hr||7;
const hrSegH=()=>`<div class="rseg" role="group" aria-label="بازه نمودار">${[7,30,90].map(n=>`<button class="${UI.hr===n?'on':''}" data-act="hr|${n}" aria-pressed="${UI.hr===n}">${fa(n)} روز</button>`).join('')}</div>`;
const hTogH=()=>vtogH(UI.ht,'ht').replace(/(<button[^>]*ht\|bar[^>]*>[\s\S]*?<\/button>)(<button[^>]*ht\|line[^>]*>[\s\S]*?<\/button>)/,'$2$1');
A.hr=n=>{UI.hr=+n;haptic();refresh();};
function homeChart(){const n=UI.hr||7,now=Date.now(),t0=sod(now);const cur=sumRange(t0-(n-1)*DAY,now+1),prev=sumRange(t0-(2*n-1)*DAY,t0-(n-1)*DAY);
  const sub=`${toman(cur.rev)} · ${delta(cur.rev,prev.rev,n===7?'نسبت به هفته قبل':`نسبت به ${fa(n)} روز قبل`)}`;const title=`سفارش ${fa(n)} روز اخیر`;
  if(n>30){/* ۹۰ روز: one point per week, so the line reads as a trend */const w=13,d=series(w*7,'rev');const vals=Array.from({length:w},(_,j)=>d.slice(j*7,j*7+7).reduce((a,v)=>a+v,0));
    const labels=vals.map((_,j)=>j===w-1?'این هفته':(w-1-j)%3===0?jLabel(t0-(w-1-j)*7*DAY):'');return {n,vals,labels,step:7,title,sub};}
  /* ۳۰ روز: five evenly spaced dates, from the first day of the range to today */const marks=new Set([0,1,2,3,4].map(k=>Math.round((n-1)*k/4)));const labels=[];for(let i=n-1;i>=0;i--){const t=now-i*DAY;labels.push(n<=7?(i===0?'امروز':dayName(t)):(marks.has(i)?(i===0?'امروز':jLabel(t)):''));}
  return {n,vals:series(n,'rev'),labels,step:1,title,sub};}
/* the chart grows to the height its row gives it, so no empty space sits under it */
function fillChart(root){const card=(root||document).querySelector('#dev .hg3 > .wcard.g2');if(!card)return;const ch=card.querySelector('.chart');if(!ch)return;
  const cs=getComputedStyle(card);const inner=card.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom);const kids=[...card.children];
  const used=kids.filter(c=>c!==ch).reduce((a,c)=>a+c.offsetHeight,0)+(kids.length-1)*(parseFloat(cs.rowGap)||0);const H=Math.max(160,Math.floor(inner-used));
  if(Math.abs(H-(+ch.dataset.h||0))<3)return;ch.dataset.h=H;ch.dataset.w=0;fitCharts(card);}
{const _a=TABS.home.after;TABS.home.after=(el,...r)=>{if(_a)_a(el,...r);requestAnimationFrame(()=>fillChart(el));};}
window.addEventListener('resize',()=>requestAnimationFrame(()=>fillChart()));

/* «ارسال تغییرات»: a thin bar fixed at the top of every page; it opens the list of changes in a modal */
function sendBarSync(){const dev=$('#dev');if(!dev)return;const top=UI.stack&&UI.stack.length?UI.stack[UI.stack.length-1].fn.name:'';
  const n=S&&S.onboarded&&!(UI.ob&&UI.ob.cur)?pendingAll().length:0;const show=n>0&&top!=='SendProgress'&&top!=='SendScreen';let el=$('#sendbar');
  dev.classList.toggle('sb-on',show);if(!show){if(el)el.remove();return;}
  if(!el){el=document.createElement('button');el.id='sendbar';el.dataset.act='sendM';dev.appendChild(el);}
  const h=`<span class="sbi">${ic('up')}</span><span class="grow"><b class="num">${fa(n)} محصول</b> آماده ارسال به کانال‌ها</span><span class="sbg">ارسال تغییرات${ic('chevL')}</span>`;if(el.innerHTML!==h)el.innerHTML=h;el.setAttribute('aria-label',`${fa(n)} محصول آماده ارسال. باز کردن ارسال تغییرات`);}
{const _s=save;save=function(){_s();try{sendBarSync();}catch(e){}};}
setInterval(()=>{try{sendBarSync();}catch(e){}},900);
function sendInnerH(){const pend=pendingAll();const chs=[...new Set(pend.flatMap(x=>x.ch.map(c=>c.cid)))];const exp=chs.filter(c=>S.channels[c].status==='expired');const ok=chs.filter(c=>!exp.includes(c));
  return {ok,html:`<div class="sendhead"><div class="grow"><b>${fa(pend.length)} محصول آماده ارسال</b><span>به ${fa(ok.length)} کانال فرستاده می‌شود${exp.length?` · ${exp.map(c=>OCH[c].name).join('، ')} فعلاً نه`:''}</span></div><div class="chbs">${chs.map(c=>chB(c,30)).join('')}</div></div>
    ${exp.map(c=>`<button class="expcard" data-act="reconnect|${c}">${chB(c,34)}<span class="grow"><b>اتصال ${OCH[c].name} قطع شده</b><span>تا دوباره وصل نشوید، تغییرها به این کانال نمی‌رسد.</span></span><span class="btn sm danger">وصل شوید</span></button>`).join('')}
    <div class="sendlist">${pend.map(({p,ch})=>{const by={};ch.forEach(c=>(by[c.cid]=by[c.cid]||[]).push(c));return `<div class="scard2"><div class="sch">${thumbH(p,44)}<div class="grow"><b>${esc(p.name)}</b><span>${fa(ch.length)} تغییر</span></div><button class="link" data-act="sendProd|${p.id}">دیدن${ic('chevL')}</button></div><div class="scl">${Object.entries(by).map(([cid,cs])=>`<div class="scr ${S.channels[cid].status==='expired'?'bad':''}">${chB(cid,26)}<span class="grow"><span class="sct">${cs.map(c=>changeText(c).replace(OCH[cid].name+': ','').replace(' '+OCH[cid].name,'').replace('در '+OCH[cid].name,'')).join('، ')}</span>${S.channels[cid].status==='expired'?'<span class="xs red">منتظر اتصال</span>':''}</span><span class="scact"><button class="scb" data-act="chgCancel|${p.id}|${cid}" aria-label="لغو این تغییر در ${OCH[cid].name}">لغو</button>${S.channels[cid].status==='expired'?`<button class="scb warn" data-act="reconnect|${cid}">وصل شوید</button>`:`<button class="scb pri" data-act="chgSend|${p.id}|${cid}" aria-label="ارسال این تغییر به ${OCH[cid].name}">ارسال</button>`}</span></div>`).join('')}</div></div>`;}).join('')}</div>`};}
const sendMBody=()=>{const {ok,html}=sendInnerH();if(!pendingAll().length)return `<div class="pad">${emptyV('checkc','همه کانال‌ها به‌روزند','تغییری برای ارسال نیست.','بستن','sendClose')}</div>`;
  return `<div class="smb">${html}</div><div class="smf"><button class="btn gray" data-act="sendClose">انصراف</button><button class="btn primary" data-act="sendGo" ${ok.length?'':'disabled'}>${ic('send')}${ok.length?`ارسال به ${fa(ok.length)} کانال`:'اول کانال را وصل کنید'}</button></div>`;};
A.sendM=()=>{if(!pendingAll().length)return;const sh=sheet('ارسال تغییرات',sendMBody,{left:'بستن'});sh.el.classList.add('sendm');UI._sendSh=sh;};
A.send=()=>A.sendM();
A.sendClose=()=>{const sh=UI._sendSh;UI._sendSh=null;if(sh)sh.close();setTimeout(()=>{refresh();sendBarSync();},260);};
A.sendProd=pid=>{const sh=UI._sendSh;UI._sendSh=null;if(sh)sh.close();setTimeout(()=>A.product(pid),280);};
A.sendGo=()=>{const sh=UI._sendSh;if(!sh)return;const pend=pendingAll();const chs=[...new Set(pend.flatMap(x=>x.ch.map(c=>c.cid)))];const box=sh.el.querySelector('.sb')||sh.el;
  box.innerHTML=`<div class="smp"><div class="pad" style="text-align:center;padding-top:8px"><div class="sendorb" id="orb">${ic('send')}</div><h2 class="big" id="sph" style="margin-top:18px">در حال ارسال…</h2><p class="muted" id="spp" style="margin:6px 0 20px">چند ثانیه صبر کنید</p><div class="progress"><i id="spbar" style="width:4%"></i></div></div>
    <div class="list">${chs.map(c=>`<div class="li" id="sp-${c}">${chB(c,34)}<div class="grow"><div class="t1">${OCH[c].name}</div><div class="t2">در صف</div></div><span class="sst"><i class="spin dark"></i></span></div>`).join('')}</div><div id="spstop"><button class="btn gray" data-act="sendStop">${ic('x')}توقف ارسال</button></div><div class="smf" id="spbtm" style="opacity:0;pointer-events:none;display:none"></div></div>`;
  const b=$('#spbtm',box);new MutationObserver(()=>b.querySelectorAll('[data-act="back"]').forEach(x=>x.dataset.act='sendClose')).observe(b,{childList:true});
  SendProgress.after(box,{chs,pend:pend.map(x=>({pid:x.p.id,ch:x.ch}))});};

/* ===== v4e ===== */
/* donut: a thin ring with rounded ends and gaps; hovering a part lifts it to show it can be tapped */
donutSvg=function(list,size=168,stroke=10,sel=null,key='home'){const m=8,r=(size-stroke)/2-m,c=size/2,C=2*Math.PI*r,multi=list.length>1,G=multi?7:0,cap=multi?stroke:0;let off=0;
  const segs=list.map(x=>{const a=x.p*C;const dash=Math.max(.01,a-G-cap);const start=off+(G+cap)/2;off+=a;const on=sel===x.c;
    return `<circle class="seg ${sel?(on?'on':'dim'):''}" data-act="pieSel|${key}|${x.c}" r="${r}" cx="${c}" cy="${c}" fill="none" stroke="${PIEC[x.c]||'#a8a8a8'}" stroke-linecap="${multi?'round':'butt'}" stroke-dasharray="${dash.toFixed(2)} ${(C-dash).toFixed(2)}" stroke-dashoffset="${(-start).toFixed(2)}" transform="rotate(-90 ${c} ${c})"><title>${(SCH[x.c]||SCH.other).name} · ${fa(Math.round(x.p*100))}٪</title></circle>`;}).join('');
  return `<svg class="donut" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" style="--sw:${stroke}px">${segs}</svg>`;};
{const _p=pieH;pieH=function(from,o={}){const h=_p(from,o);const key=o.key||'home';const sel=UI.pieSel[key];if(!sel)return h.replace('<div class="pc"><b class="num">',`<div class="pc"><span class="pcl">کل سفارش‌ها</span><b class="num">`);
  return h.replace('<div class="pc sel">',`<div class="pc sel">${chB(sel,o.compact?22:26)}`);};}

/* demo data: six months of sales, so the ۹۰-روز chart and its comparison have data */
function backfill(){if(!S||S.bf180||!S.products.length)return;const now=Date.now();const min=S.sales.reduce((m,s)=>Math.min(m,s.t),now);const from=sod(now-182*DAY);if(min<=from+DAY){S.bf180=1;return;}
  const withImg=S.products.filter(p=>p.variants.length);const pick=()=>{let x=Math.random()*100;for(const [c,w] of DEMO_CH){if((x-=w)<0)return c;}return 'store';};const added=[];
  for(let t=from+9*36e5;t<min;t+=36e5){const hr=new Date(t).getHours();if(hr<9||hr>=22)continue;const age=(min-t)/(min-from);const busy=(hr>=17&&hr<21?0.6:0.38)*(1-age*0.45);if(Math.random()>=busy)continue;
    const st=t+Math.floor(Math.random()*36e5);if(st>=min)continue;const ch=pick();const ni=Math.random()<0.28?2:1;const items=[];
    for(let j=0;j<ni;j++){const p=withImg[Math.floor(Math.random()*withImg.length)];const v=p.variants[Math.floor(Math.random()*p.variants.length)];items.push({pid:p.id,vid:v.id,qty:Math.random()<0.2?2:1,price:p.price});}
    added.push({id:uid(),t:st,channel:ch,items,discount:Math.random()<0.12?50000:0,extra:0,buyer:'',status:Math.random()<0.04?'cancelled':'done',demo:true,seen:true});}
  if(added.length){S.sales=S.sales.concat(added).sort((a,b)=>b.t-a.t);const asc=[...S.sales].sort((a,b)=>a.t-b.t);asc.forEach((s,i)=>s.no=1001+i);S.seq=1000+asc.length;}
  S.bf180=1;try{v4migrate();}catch(e){}save();}
{const _t=topUpSales;topUpSales=function(){const n=_t();try{backfill();}catch(e){}return n;};}

/* sign-in on tablet and desktop: a brand panel beside (desktop) or above (tablet) the form */
const obBrandH=()=>`<div class="obbw"><div class="obblogo">${LOGO.replace('logo-big','obblg')}<b>الان</b></div>
  <h2>قیمت و موجودی همه کانال‌ها، یک‌جا</h2><p>یک بار عوض کنید؛ الان به سایت، مارکت‌پلیس‌ها و شبکه‌های اجتماعی‌تان می‌رساند.</p>
  <div class="obprev"><div class="obk"><span>سفارش‌های امروز</span><b class="num">۱۲٫۴<small>میلیون تومان</small></b><i>↑ ۱۸٪ نسبت به دیروز</i></div>
    <div class="obsy"><div class="obchs">${['web','dk','snapp','insta','telegram','store'].map(c=>chB(c,32)).join('')}</div><span>${ic('checkc')}همه کانال‌ها به‌روزند</span></div></div>
  <ul class="obbl"><li>${ic('refresh')}<span>قیمت و موجودی خودکار همگام می‌شود</span></li><li>${ic('chart')}<span>سفارش حضوری و آنلاین در یک داشبورد</span></li><li>${ic('bell')}<span>پیش از تمام شدن موجودی خبردار می‌شوید</span></li></ul></div>`;
function obBrandAdd(){const ob=$('#ob');if(ob&&!ob.querySelector('.obbrand')){const b=document.createElement('div');b.className='obbrand';b.setAttribute('aria-hidden','true');b.innerHTML=obBrandH();ob.insertBefore(b,ob.firstChild);}}
/* ob.js loads after this file, so its functions are wrapped once every script has run */
window.addEventListener('DOMContentLoaded',()=>{const _so=showOnboarding;showOnboarding=function(){_so();obBrandAdd();};obBrandAdd();
obGo=function(fn,dir=1){const ob=$('#ob');const old=[...ob.children].filter(e=>e.classList.contains('screen')).pop();const el=document.createElement('div');el.className='screen';ob.appendChild(el);
  UI.ob.cur={fn,el};el.innerHTML=fn();fn.after&&fn.after(el);const E='cubic-bezier(.32,.72,0,1)';
  if(old&&dir){if(dir<0)old.style.zIndex=2;el.animate([{transform:`translateX(${dir>0?'-100%':'28%'})`},{transform:'none'}],{duration:420,easing:E});
    old.animate([{transform:'none'},{transform:`translateX(${dir>0?'28%':'-100%'})`}],{duration:420,easing:E,fill:'forwards'}).finished.then(()=>old.remove());}
  else if(old)old.remove();};
});

/* base price in تومان, دلار or طلا; the toman price follows today's rate. The shop picks one when it is created (Settings can change it); a product can use another */
const CURS={toman:{l:'تومان',u:'تومان'},usd:{l:'دلار',u:'دلار'},gold:{l:'طلا',u:'گرم طلا'}};const CURK=Object.keys(CURS);
const R_=()=>S.rates||(S.rates={usd:112500,gold:9850000,t:Date.now()-18*60e3});
const faDec=x=>fa(String(+(+x).toFixed(3))).replace('.','٫');
const parseDec=s=>{const t=String(s).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[٫,]/g,'.').replace(/[^0-9.]/g,'');return parseFloat(t)||0;};
const toToman=(v,c)=>c==='rial'?Math.round(v/10):c==='usd'?Math.round(v*R_().usd/1000)*1000:c==='gold'?Math.round(v*R_().gold/1000)*1000:Math.round(v);
const fromToman=(v,c)=>c==='rial'?v*10:c==='usd'?Math.round(v/R_().usd*100)/100:c==='gold'?Math.round(v/R_().gold*1000)/1000:v;
const rateTxt=c=>c==='usd'?`هر دلار ${money(R_().usd)} تومان`:c==='gold'?`هر گرم طلای ۱۸ عیار ${money(R_().gold)} تومان`:c==='rial'?'هر ۱۰ ریال، ۱ تومان':'';
const curNote=(p,v)=>{const o=v&&v.cur?v:p;return o.cur&&o.cur!=='toman'&&o.camt?`${o.cur==='rial'?money(o.camt):faDec(o.camt)} ${CURS[o.cur].u}`:'';};
function npPriceH(d){const c=d.cur||'toman';const amt=d.amt!=null?d.amt:fromToman(d.price||0,c);const dec=c==='usd'||c==='gold';
  const inp=c==='toman'?`<input class="num" inputmode="numeric" data-on="npPrice2" placeholder="۰" value="${d.price?money(d.price):''}">`:`<input class="num" inputmode="${dec?'decimal':'numeric'}" data-on="npCurAmt" placeholder="۰" value="${amt?(dec?faDec(amt):money(amt)):''}">`;
  return `<div class="lbl">قیمت پایه</div><div class="cursg">${seg(CURK.map(k=>CURS[k].l),CURK.indexOf(c),'npCurK')}</div><div class="pricein">${inp}<span>${CURS[c].u}</span></div>
    ${c!=='toman'?`<div class="curconv"><span id="npconv">${d.price?`≈ <b class="num">${money(d.price)}</b> تومان با نرخ امروز`:'معادل تومانی اینجا نشان داده می‌شود'}</span><button class="link" data-act="rates">${rateTxt(c)}${c==='rial'?'':ic('chevL')}</button></div>`:''}`;}
A.npCurK=i=>{const d=UI.np;const c=CURK[+i];if(c===(d.cur||'toman'))return;d.cur=c;d.amt=d.price?fromToman(d.price,c):null;haptic();npRender();};
ON.npCurAmt=(v,t)=>{const d=UI.np;const c=d.cur||'toman';let n=c==='rial'?parseNum(v):parseDec(v);if(c==='rial'&&t&&t.value){const f=money(n);if(n&&t.value!==f)t.value=f;}d.amt=n;d.price=toToman(n,c);
  const e=$('#npconv');if(e)e.innerHTML=d.price?`≈ <b class="num">${money(d.price)}</b> تومان با نرخ امروز`:'معادل تومانی اینجا نشان داده می‌شود';if(d.err&&d.price){d.err='';const x=$('#npb .err-text');x&&x.remove();}};
{const _nc=npCreate;npCreate=function(){const d=UI.np;const n=S.products.length;const r=_nc();const p=d.editId?P_(d.editId):(S.products[n]||S.products.find(x=>x.name===(d.name||'').trim()));
  if(p){if(d.cur&&d.cur!=='toman'&&d.amt){p.cur=d.cur;p.camt=d.amt;}else{delete p.cur;delete p.camt;}save();}return r;};}
{const _pe=A.pEdit;A.pEdit=pid=>{const p=P_(pid);if(p&&p.cur){UI._peCur={cur:p.cur,amt:p.camt};}_pe(pid);if(UI.np&&p&&p.cur){UI.np.cur=p.cur;UI.np.amt=p.camt;}};}
/* rates: one sheet, from Settings or from the price step */
A.rates=()=>{const r={...R_()};const sh=sheet('نرخ ارز و طلا',()=>`<div class="pad"><p class="muted small lh m0">قیمت محصولاتی که با دلار یا طلا ثبت شده‌اند با این نرخ‌ها به تومان حساب می‌شود. با هر تغییر نرخ، قیمت کانال‌ها هم به‌روز می‌شود.</p>
  <div class="glist mt12"><div class="li"><span class="tile">${ic('globe')}</span><div class="grow"><div class="t1">دلار آمریکا</div><div class="t2">هر ۱ دلار</div></div><span class="inlwrap"><input class="inl num" inputmode="numeric" data-on="rateIn|usd" value="${money(r.usd)}"><span class="muted small">تومان</span></span></div>
  <div class="li"><span class="tile">${ic('crown')}</span><div class="grow"><div class="t1">طلای ۱۸ عیار</div><div class="t2">هر ۱ گرم</div></div><span class="inlwrap"><input class="inl num" inputmode="numeric" data-on="rateIn|gold" value="${money(r.gold)}"><span class="muted small">تومان</span></span></div>
</div>
  <p class="muted small m0 mt8">آخرین به‌روزرسانی: ${ago(R_().t)} · ${fa(S.products.filter(p=>p.cur==='usd'||p.cur==='gold'||p.variants.some(v=>v.cur==='usd'||v.cur==='gold')).length)} محصول با این نرخ‌ها قیمت می‌خورند</p></div>`,{left:'انصراف',right:'ذخیره',onRight:()=>{
    const ch=r.usd!==R_().usd||r.gold!==R_().gold;S.rates={...r,t:Date.now()};let k=0;
    if(ch)S.products.forEach(p=>{let hit=false;if((p.cur==='usd'||p.cur==='gold')&&p.camt){const np=toToman(p.camt,p.cur);if(np!==p.price){const d=np-p.price;p.price=np;p.variants.forEach(v=>{if(v.price&&!v.cur)v.price=Math.max(0,v.price+d);});hit=true;}}p.variants.forEach(v=>{if((v.cur==='usd'||v.cur==='gold')&&v.camt){const nv=toToman(v.camt,v.cur);if(nv!==v.price){v.price=nv;hit=true;}}});if(hit){p.price=Math.min(...p.variants.map(x=>vBase(p,x)));k++;}});
    save();sh.close();setTimeout(()=>{if(UI.np&&UI.np.cur&&UI.np.amt)UI.np.price=toToman(UI.np.amt,UI.np.cur);refresh();toast('نرخ‌ها ذخیره شد',k?`قیمت ${fa(k)} محصول به‌روز شد`:'',k?'ok':'info');},260);}});
  ON.rateIn=(v,c,t)=>{r[c]=parseNum(v);};};

/* ===== v4f ===== */
/* product page «قیمت پایه»: the same currency choice as the price step */
A.editVPrice=(pid,vid)=>{const p=P_(pid),v=V_(p,vid);const multi=p.variants.length>1;let all=!multi||(!v.cur&&!!p.cur);
  const tgt=()=>all?p:v;let cur=(v.cur||p.cur||'toman');let amt=(v.cur?v.camt:p.cur?p.camt:null);let tom=vBase(p,v);if(amt==null)amt=fromToman(tom,cur);
  const dec=()=>cur==='usd'||cur==='gold';const conv=()=>cur==='toman'?'':(tom?`≈ <b class="num">${money(tom)}</b> تومان با نرخ امروز`:'معادل تومانی اینجا نشان داده می‌شود');
  const sh=sheet('قیمت پایه',()=>`<div class="pad"><div class="muted small center">${esc(p.name)}${multi?' · '+esc(vLabel(v)):''}</div>
    <div class="cursg mt12">${seg(CURK.map(k=>CURS[k].l),CURK.indexOf(cur),'evpCur')}</div>
    <div class="pricein">${cur==='toman'?`<input class="num" id="vpp" inputmode="numeric" data-on="numfmt" value="${tom?money(tom):''}">`:`<input class="num" id="vpp" inputmode="${dec()?'decimal':'numeric'}" data-on="evpAmt" value="${amt?(dec()?faDec(amt):money(amt)):''}">`}<span>${CURS[cur].u}</span></div>
    ${cur!=='toman'?`<div class="curconv"><span id="evpconv">${conv()}</span><button class="link" data-act="rates">${rateTxt(cur)}${cur==='rial'?'':ic('chevL')}</button></div>`:''}
    ${multi?`<div class="glist mt16"><div class="li"><div class="grow"><div class="t1">همین قیمت برای همه تنوع‌ها</div><div class="t2">${fa(p.variants.length)} تنوع</div></div>${tg(all,'vppAll')}</div></div>`:''}
    <p class="muted small center lh">${cur==='usd'||cur==='gold'?'با هر تغییر نرخ در «نرخ ارز و طلا»، قیمت تومانی و قیمت کانال‌ها خودکار به‌روز می‌شود.':'قیمت هر کانال از روی استراتژی همان کانال حساب می‌شود. فروش دستی با همین قیمت ثبت می‌شود.'}</p></div>`,{right:'ذخیره',onRight:()=>{
      if(cur==='toman')tom=parseNum($('#vpp').value);if(!tom){toast('قیمت را وارد کنید','','err');return false;}
      if(all){p.variants.forEach(x=>{x.price=tom;delete x.cur;delete x.camt;});}else v.price=tom;p.price=Math.min(...p.variants.map(x=>vBase(p,x)));
      const o=tgt();if(cur!=='toman'&&amt){o.cur=cur;o.camt=amt;}else{delete o.cur;delete o.camt;}if(all&&!multi){delete v.cur;delete v.camt;}
      save();refresh();toast('قیمت پایه ذخیره شد',pendingCount()?'حالا آن را به کانال‌ها بفرستید':'');}});
  A.evpCur=i=>{const c=CURK[+i];if(c===cur)return;if(cur==='toman'){const n=parseNum(($('#vpp')||{}).value||'');if(n)tom=n;}cur=c;amt=tom?fromToman(tom,c):null;if(c!=='toman'&&amt)tom=toToman(amt,c);sh.render();};
  ON.evpAmt=(val,t)=>{let n=cur==='rial'?parseNum(val):parseDec(val);if(cur==='rial'&&t&&n){const f=money(n);if(t.value!==f)t.value=f;}amt=n;tom=toToman(n,cur);const e=$('#evpconv');if(e)e.innerHTML=conv();};
  A.vppAll=()=>{if(cur==='toman'){const n=parseNum(($('#vpp')||{}).value||'');if(n)tom=n;}all=!all;sh.render();};setTimeout(()=>{const i=$('#vpp');i&&i.select();},400);};
/* demo: one product priced in dollars, so the product page shows it */
{const _t=topUpSales;topUpSales=function(){const n=_t();try{if(S&&!S.curDemo&&S.products){const r=R_();if(r.usd===112400)r.usd=112500;const b=S.products.find(x=>x.name==='کیف دوشی چرم');if(b&&!b.cur&&b.price){b.cur='usd';b.camt=Math.round(b.price/r.usd*100)/100;}S.curDemo=1;save();}}catch(e){}return n;};}

/* ===== v4g ===== */
/* channel share: channels under 3٪ join «دیگر», and every part of the ring keeps a real length, so none shows as a dot */
/* the ring shows exactly what the legend lists: at most `max` parts, the rest (and anything under 3٪) as «دیگر», last */
function pieGroup(list,max=6){if(!list||list.length<2)return list||[];const own=list.filter(x=>x.c!=='other').map(x=>({...x})).sort((a,b)=>b.p-a.p);const ex=list.find(x=>x.c==='other');
  const keep=[],rest=ex?[{...ex}]:[];own.forEach(x=>(x.p>=0.03&&keep.length<max-1?keep:rest).push(x));if(rest.length&&!ex&&own.length<=max&&rest.every(x=>x.p>=0.03)){return own;}
  if(!rest.length)return keep;const o={c:'other',v:0,n:0,p:0};rest.forEach(x=>{o.v+=x.v;o.n+=x.n;o.p+=x.p;});return keep.concat([o]);}
donutSvg=function(list,size=168,stroke=10,sel=null,key='home'){const m=8,r=(size-stroke)/2-m,c=size/2,C=2*Math.PI*r,multi=list.length>1,G=multi?7:0,cap=multi?stroke:0;
  const minA=multi?G+cap+12:0;let arcs=list.map(x=>x.p*C);const lo=arcs.map(a=>a<minA);const need=lo.reduce((t,f,i)=>t+(f?minA-arcs[i]:0),0);
  if(need>0){const rest=arcs.reduce((t,a,i)=>t+(lo[i]?0:a),0);arcs=arcs.map((a,i)=>lo[i]?minA:a*(rest-need)/rest);}
  let off=0;const segs=list.map((x,i)=>{const a=arcs[i];const dash=Math.max(.01,a-G-cap);const start=off+(G+cap)/2;off+=a;const on=sel===x.c;
    return `<circle class="seg ${sel?(on?'on':'dim'):''}" data-act="pieSel|${key}|${x.c}" r="${r}" cx="${c}" cy="${c}" fill="none" stroke="${PIEC[x.c]||'#a8a8a8'}" stroke-linecap="${multi?'round':'butt'}" stroke-dasharray="${dash.toFixed(2)} ${(C-dash).toFixed(2)}" stroke-dashoffset="${(-start).toFixed(2)}" transform="rotate(-90 ${c} ${c})"><title>${(SCH[x.c]||SCH.other).name} · ${fa(Math.max(1,Math.round(x.p*100)))}٪</title></circle>`;}).join('');
  return `<svg class="donut" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" style="--sw:${stroke}px">${segs}</svg>`;};

/* send changes one by one: every product × channel row can be sent now or cancelled */
const snapSig=(p,c)=>JSON.stringify(snapOf(p,c));
{const _cf=changesFor;changesFor=function(p){const out=_cf(p);const h=S&&S.held&&S.held[p.id];if(!h)return out;return out.filter(x=>{const g=h[x.cid];if(!g)return true;if(g===snapSig(p,x.cid))return false;delete h[x.cid];return true;});};}
const chgKindL=c=>c.kind==='price'||c.kind==='vprice'?'قیمت':c.kind==='stock'?'موجودی':c.kind==='new'?'محصول جدید':'حذف';
function sendRe(){sendBarSync();const sh=UI._sendSh;if(!sh||!sh.el.isConnected)return;if(!pendingAll().length){A.sendClose();toast('همه تغییرها رسیدگی شد','');return;}const box=sh.el.querySelector('.sb')||sh.el;const st=box.scrollTop;box.innerHTML=sendMBody();box.scrollTop=st;}
A.chgSend=(pid,cid,t)=>{const p=P_(pid);if(!p)return;if(S.channels[cid].status==='expired')return A.reconnect(cid);if(!online()){toast('اینترنت وصل نیست','هر وقت وصل شدید بفرستید','err');return;}
  const row=t&&t.closest&&t.closest('.scr');if(row){row.classList.add('busy');row.querySelector('.scact').innerHTML='<i class="spin dark"></i>';}
  setTimeout(()=>{const cs=changesFor(p).filter(x=>x.cid===cid);if(!cs.length){sendRe();return;}S.synced[p.id]=S.synced[p.id]||{};if(p.ch[cid]&&p.ch[cid].on)S.synced[p.id][cid]=snapOf(p,cid);else delete S.synced[p.id][cid];
    if(S.held&&S.held[p.id])delete S.held[p.id][cid];S.channels[cid].last=Date.now();
    S.versions.unshift({id:uid(),t:Date.now(),title:p.name,items:[{pid:p.id,lines:[...new Set(cs.map(chgKindL))]}],res:{[cid]:'ok'},prices:{[p.id]:p.price}});save();haptic();
    if(row&&row.isConnected){row.querySelector('.scact').innerHTML=`<span class="st ok pop">${ic('checkc')}</span>`;row.querySelector('.sct').textContent=`به ${OCH[cid].name} فرستاده شد`;}
    setTimeout(sendRe,650);},800+Math.random()*400);};
A.chgCancel=(pid,cid)=>{const p=P_(pid);if(!p)return;const cs=changesFor(p).filter(x=>x.cid===cid);if(!cs.length)return sendRe();const snap=(S.synced[p.id]||{})[cid];p.ch[cid]=p.ch[cid]||{};
  if(cs.some(x=>x.kind==='new'))p.ch[cid].on=false;
  else if(cs.some(x=>x.kind==='remove'))p.ch[cid].on=true;
  else if(snap&&cs.some(x=>x.kind==='price'||x.kind==='vprice')&&!discFor(p,cid)){p.ch[cid].price=snap.price;p.variants.forEach(v=>{const w=snap.vp&&snap.vp[v.id];if(v.ch&&v.ch[cid])delete v.ch[cid].price;if(w!=null&&w!==snap.price){v.ch=v.ch||{};v.ch[cid]={...(v.ch[cid]||{}),price:w};}});}
  if(changesFor(p).some(x=>x.cid===cid)){S.held=S.held||{};(S.held[p.id]=S.held[p.id]||{})[cid]=snapSig(p,cid);}
  save();haptic();toast('تغییر لغو شد',`${OCH[cid].name} همان‌طور که بود می‌ماند`);sendRe();};

/* the shop's base currency: chosen once while creating the shop, used for every new product unless that product picks another; changed in Settings */
const shopCur=()=>{const c=S&&S.settings&&S.settings.cur;return CURS[c]?c:'toman';};
function curMigrate(){if(!S||!S.products)return;let k=0;S.products.forEach(p=>{if(p.cur==='rial'){delete p.cur;delete p.camt;k++;}p.variants.forEach(v=>{if(v.cur==='rial'){delete v.cur;delete v.camt;k++;}});});if(S.settings&&S.settings.cur==='rial'){S.settings.cur='toman';k++;}if(k)save();}
try{curMigrate();}catch(e){}document.addEventListener('DOMContentLoaded',()=>{try{curMigrate();}catch(e){}});
function npPriceH(d){if(!d.cur)d.cur=shopCur();const c=d.cur,base=shopCur(),other=c!==base||d.curOpen;const amt=d.amt!=null?d.amt:fromToman(d.price||0,c);const dec=c==='usd'||c==='gold';
  const inp=c==='toman'?`<input class="num" inputmode="numeric" data-on="npPrice2" placeholder="۰" value="${d.price?money(d.price):''}">`:`<input class="num" inputmode="decimal" data-on="npCurAmt" placeholder="۰" value="${amt?faDec(amt):''}">`;
  return `<div class="lbl">قیمت پایه</div>${other?`<div class="cursg">${seg(CURK.map(k=>CURS[k].l),CURK.indexOf(c),'npCurK')}</div>`:''}<div class="pricein">${inp}<span>${CURS[c].u}</span></div>
    ${c!=='toman'?`<div class="curconv"><span id="npconv">${d.price?`≈ <b class="num">${money(d.price)}</b> تومان با نرخ امروز`:'معادل تومانی اینجا نشان داده می‌شود'}</span><button class="link" data-act="rates">${rateTxt(c)}${ic('chevL')}</button></div>`:''}
    ${other?(c!==base?`<p class="muted small m0 mt8">ارز پایه فروشگاه ${CURS[base].l} است؛ این محصول با ${CURS[c].l} قیمت می‌خورد. <button class="link" data-act="npCurBase">برگشت به ${CURS[base].l}</button></p>`:''):`<button class="link mt8" data-act="npCurOpen">${ic('swap')}قیمت این محصول با ارز دیگر</button>`}`;}
A.npCurOpen=()=>{UI.np.curOpen=true;haptic();npRender();};
A.npCurBase=()=>{const d=UI.np;d.curOpen=false;A.npCurK(CURK.indexOf(shopCur()));};
A.npCurK=i=>{const d=UI.np;const c=CURK[+i];if(c===d.cur){npRender();return;}d.cur=c;d.amt=d.price?fromToman(d.price,c):null;haptic();npRender();};
ON.npCurAmt=(v)=>{const d=UI.np;const c=d.cur||shopCur();const n=parseDec(v);d.amt=n;d.price=toToman(n,c);
  const e=$('#npconv');if(e)e.innerHTML=d.price?`≈ <b class="num">${money(d.price)}</b> تومان با نرخ امروز`:'معادل تومانی اینجا نشان داده می‌شود';if(d.err&&d.price){d.err='';const x=$('#npb .err-text');x&&x.remove();}};
/* Settings › ارز پایه فروشگاه */
A.shopCur=()=>{let c=shopCur();const sh=sheet('ارز پایه فروشگاه',()=>`<div class="pad"><p class="muted small lh m0">محصول‌های تازه با این ارز قیمت می‌خورند. قیمت محصول‌هایی که الان دارید عوض نمی‌شود؛ هر محصول هم می‌تواند ارز خودش را داشته باشد.</p>
  <div class="glist mt12">${CURK.map(k=>`<button class="li" data-act="shopCurPick|${k}"><span class="tile">${ic(k==='usd'?'globe':k==='gold'?'crown':'tag')}</span><div class="grow"><div class="t1">${CURS[k].l}</div><div class="t2">${k==='toman'?'قیمت ثابت به تومان':rateTxt(k)}</div></div>${c===k?ic('checkc'):''}</button>`).join('')}</div>
  ${c!=='toman'?`<button class="link mt12" data-act="rates">${ic('swap')}نرخ ارز و طلا</button>`:''}</div>`,{left:'انصراف',right:'ذخیره',onRight:()=>{S.settings.cur=c;save();sh.close();setTimeout(()=>{refresh();toast('ارز پایه ذخیره شد',`محصول‌های تازه با ${CURS[c].l} قیمت می‌خورند`);},260);}});
  A.shopCurPick=k=>{c=k;haptic();sh.render();};};
/* creating the shop: pick the currency prices are set in */
document.addEventListener('DOMContentLoaded',()=>{if(typeof OBS==='undefined')return;const _s=OBS.Shop;OBS.Shop=function(){const h=_s();const o=UI.ob;const c=CURS[o.money]?o.money:'toman';
    const blk=`<div class="obb obcur"><div class="lbl">قیمت‌ها را با چه ارزی می‌گذارید؟</div><div class="cursg">${seg(CURK.map(k=>CURS[k].l),CURK.indexOf(c),'obCur')}</div><p class="muted small m0 mt8 lh">پیش‌فرض همه محصول‌هاست. هر محصول می‌تواند ارز دیگری داشته باشد و از تنظیمات هم عوض می‌شود.</p></div>`;
    const i=h.lastIndexOf('<div class="bottom">');return i<0?h+blk:h.slice(0,i)+blk+h.slice(i);};
  A.obCur=i=>{UI.ob.money=CURK[+i];haptic();obRefresh();};
  const _f=obFinish;obFinish=function(){const o=UI.ob;if(o&&!o.returning)S.settings.cur=CURS[o.money]?o.money:'toman';return _f();};A.obFinish=()=>obFinish();});

/* ===== v4h ===== */
/* ---------- scanner: a scan adds the item where you are (sale → cart, stock update → its list) and closes the scanner; anywhere else it opens the product page ---------- */
const findCode=code=>{const c=toEn(String(code||'')).trim().toLowerCase();if(!c)return null;let r=null;S.products.some(p=>{const v=p.variants.find(x=>toEn(x.barcode)===c||x.sku.toLowerCase()===c);if(v){r={p,v};return true;}return false;});return r;};
const vName=(p,v)=>`${esc(p.name)}${v.opts.length?' · '+esc(vLabel(v)):''}`;
function scanHit(p,v,tg){haptic();
  if(tg==='sale'){if(v.stock<=0){toast('موجودی کافی نیست',`${p.name} تمام شده`,'err');return;}if(cartAdd(p.id,v.id,1)){UI._saleVia='scan';try{saleRefresh();}catch(e){refresh();}toast('به سبد اضافه شد',vName(p,v));}return;}
  if(tg==='stock'){suAddScan(v.id);return;}
  UI.vsel=UI.vsel||{};UI.vsel[p.id]=v.id;A.product(p.id);}
deskScan=function(){const tg=scanTarget();
  const what=tg==='sale'?'کالا به سبد سفارش اضافه می‌شود و این پنجره بسته می‌شود.':tg==='stock'?'کالا به فهرست به‌روزرسانی اضافه می‌شود و این پنجره بسته می‌شود.':'صفحه همان کالا باز می‌شود.';
  const sh=sheet('بارکدخوان',()=>`<div class="pad bscan"><div class="bsi"><span class="bsp"></span>${ic('scan')}</div><b class="bst">آماده خواندن بارکد</b><p class="bsd">بارکد کالا را با دستگاه بارکدخوان بخوانید؛ ${what}</p>
    <div class="bsrow ok">${ic('checkc')}بارکدخوان وصل و آماده است<i class="bsep"></i>USB</div>
    <label class="search bsin">${ic('scan')}<input id="bsq" inputmode="numeric" autocomplete="off" placeholder="یا بارکد را تایپ کنید و Enter بزنید" data-enter="bsEnter"></label>
    <button class="textbtn bssim" data-act="bsSim">${ic('spark')}شبیه‌سازی خواندن بارکد</button>
    <p class="bshelp">بارکدخوان USB یا بلوتوثی که مثل صفحه‌کلید کار می‌کند بدون نصب برنامه وصل می‌شود. وقتی تیک سبز کنار آیکون بارکدخوان هست، بدون باز کردن این پنجره هم می‌توانید بارکد بخوانید.</p></div>`,{left:'بستن'});
  setTimeout(()=>{const i=$('#bsq');i&&i.focus();},80);
  const hit=(p,v)=>{sh.close();setTimeout(()=>scanHit(p,v,tg),260);};
  A.bsEnter=t=>{const r=findCode(t&&t.value);if(!r){toast('این بارکد پیدا نشد',fa(toEn(t&&t.value||'')),'err');if(t)t.value='';return;}hit(r.p,r.v);};
  A.bsSim=()=>{const pool=S.products.flatMap(p=>p.variants.filter(v=>tg!=='sale'||v.stock>0).map(v=>({p,v})));const x=pool[Math.floor(Math.random()*pool.length)];if(x)hit(x.p,x.v);};};
/* phones: the camera screen picks one item and closes */
{const _sf=scanFound;scanFound=function(el,f){const pk=UI._scanPick;if(!pk)return _sf(el,f);if(!el||!el.isConnected)return;haptic();try{$('.frame',el).classList.add('hit');$('#shint',el).textContent='پیدا شد';}catch(e){}UI._scanPick=null;
  setTimeout(()=>{const t=UI.stack[UI.stack.length-1];if(t&&t.fn===ScanScreen)pop();setTimeout(()=>pk(f.p,f.v),320);},380);};}
const camPick=fn=>{UI._scanPick=fn;push(ScanScreen,{});};
A.scan=()=>desk()?deskScan():camPick((p,v)=>scanHit(p,v,'find'));
A.saleScan=()=>{UI._saleVia='scan';desk()?deskScan():camPick((p,v)=>scanHit(p,v,'sale'));};
A.suScan=()=>desk()?deskScan():camPick((p,v)=>scanHit(p,v,'stock'));
/* a desktop scanner types the code and Enter very fast: catch it anywhere outside a text field */
{let buf='',last=0;document.addEventListener('keydown',e=>{try{if(!desk()||!S||!S.onboarded||(UI.ob&&UI.ob.cur))return;}catch(x){return;}const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.isContentEditable))return;const now=Date.now();
  if(/^\d$/.test(e.key)){buf=(now-last<70?buf:'')+e.key;last=now;return;}
  if(e.key==='Enter'&&buf.length>=8&&now-last<150){const code=buf;buf='';const r=findCode(code);e.preventDefault();if(!r){toast('این بارکد پیدا نشد',fa(code),'err');return;}if(UI.overlay&&UI.overlay.close)UI.overlay.close();scanHit(r.p,r.v,scanTarget());return;}
  if(e.key!=='Shift')buf='';});}

/* ---------- به‌روزرسانی موجودی: you build the list (search, scan, pick from products and categories, or take all), so it works with a thousand SKUs ---------- */
A.stock=pid=>{const id=typeof pid==='string'&&P_(pid)?pid:null;UI.su=suNew({pid:id});UI.su.items=id?P_(id).variants.map(v=>v.id):[];UI.su.sq='';push(StockScreen,{});};
A.lowStock=()=>{UI.su=suNew({low:true});UI.su.items=lowStock().map(x=>x.v.id);UI.su.sq='';push(StockScreen,{});};
const suItems=()=>UI.su.items||(UI.su.items=[]);
const allV=()=>S.products.flatMap(p=>p.variants.map(v=>({p,v})));
function suMatches(q){const t=toEn(q.trim()).toLowerCase();if(!t)return [];const out=[];S.products.forEach(p=>{const pn=p.name.includes(q.trim());p.variants.forEach(v=>{if(pn||v.sku.toLowerCase().includes(t)||toEn(v.barcode).includes(t)||vLabel(v).includes(q.trim()))out.push({p,v});});});return out;}
function suResH(q){if(!q||!q.trim())return '';const m=suMatches(q);if(!m.length)return `<div class="sures-card"><div class="sures-none">${ic('search')}چیزی با «${esc(q.trim())}» پیدا نشد</div></div>`;const it=suItems();
  return `<div class="sures-card">${m.slice(0,8).map(({p,v})=>{const inl=it.includes(v.id);return `<button class="li sures-r" data-act="${inl?'suGo':'suAdd'}|${v.id}">${thumbH(p,36)}<div class="grow"><div class="t1">${esc(p.name)}</div><div class="t2">${v.opts.length?esc(vLabel(v))+' · ':''}<span class="ltr">${esc(v.sku)}</span> · موجودی ${fa(v.stock)}</div></div>${inl?`<span class="sures-in">${ic('check')}در فهرست</span>`:`<span class="sures-add">${ic('plus')}افزودن</span>`}</button>`;}).join('')}${m.length>8?`<div class="sures-more">${fa(m.length-8)} مورد دیگر · دقیق‌تر بنویسید یا «انتخاب محصولات» را بزنید</div>`:''}</div>`;}
function suEmptyH(){const low=lowStock().length,all=allV().length;
  return `<div class="suempty"><div class="sue-ic">${ic('inbox')}</div><b>فهرست به‌روزرسانی خالی است</b><span>کالاهایی که موجودی‌شان عوض می‌شود را اضافه کنید:</span>
    <div class="sue-ways"><div>${ic('search')}<span>نام، کد کالا یا بارکد را در کادر بالا بنویسید</span></div><div>${ic('scan')}<span>بارکد را با ${desk()?'بارکدخوان':'دوربین'} بخوانید؛ کالا خودش اضافه می‌شود</span></div><div>${ic('list')}<span>از فهرست محصولات و دسته‌ها انتخاب کنید</span></div></div>
    <div class="sue-btns"><button class="btn sm gray" data-act="suPick">${ic('list')}انتخاب محصولات</button>${low?`<button class="btn sm gray" data-act="suLowAdd">${ic('alert')}موجودی کم · ${fa(low)}</button>`:''}<button class="btn sm gray" data-act="suAllAdd">همه تنوع‌ها · ${fa(all)}</button></div></div>`;}
function suListH(){const it=suItems();if(!it.length)return suEmptyH();const groups=[],gi={};
  it.forEach(vid=>{const f=suFind(vid);if(!f)return;let g=gi[f.p.id];if(!g){g=gi[f.p.id]={p:f.p,vs:[]};groups.push(g);}g.vs.push(f.v);});
  return `<div class="sulh"><b>${fa(it.length)} تنوع در فهرست</b><span class="grow"></span><button class="link" data-act="suPick">${ic('plus')}افزودن</button><button class="link muted" data-act="suClear">پاک کردن فهرست</button></div>`+groups.map(g=>`<div class="sugrp"><div class="sugh">${thumbH(g.p,32)}<b class="grow">${esc(g.p.name)}</b>${g.p.variants.length>1?`<span class="muted small">${fa(g.vs.length)} از ${fa(g.p.variants.length)} تنوع</span>`:''}<button class="gbtn sm sudel" data-act="suDelP|${g.p.id}" aria-label="برداشتن ${esc(g.p.name)} از فهرست" title="برداشتن از فهرست">${ic('x')}</button></div><div class="glist">${g.vs.map(v=>suRow(g.p,v)).join('')}</div></div>`).join('');}
const suStatH=()=>{const ch=suChanges();const it=suItems().length;const up=ch.reduce((a,c)=>a+Math.max(0,c.after-c.before),0),dn=ch.reduce((a,c)=>a+Math.max(0,c.before-c.after),0);
  return `<div class="sust"><div><span>در فهرست</span><b class="num">${fa(it)}</b><small>تنوع</small></div><div><span>تغییر</span><b class="num">${fa(ch.length)}</b><small>تنوع</small></div></div>${ch.length?`<div class="sust2">${up?`<span class="up num">+${fa(up)}</span>`:''}${dn?`<span class="dn num">−${fa(dn)}</span>`:''}<span class="muted small">عدد</span></div>`:''}`;};
const suAddBarH=()=>`<div class="suadd"><label class="search suq">${ic('search')}<input id="suq" data-on="suQ2" data-enter="suQEnter" placeholder="افزودن با نام، کد کالا یا بارکد" autocomplete="off" value="${esc(UI.su.sq||'')}"></label><button class="btn sm gray supk" data-act="suPick">${ic('list')}<span>انتخاب محصولات</span></button></div><div class="sures" id="sures">${suResH(UI.su.sq||'')}</div>`;
const scanBtnH=act=>`<button class="gbtn scanbtn" data-act="${act}" aria-label="بارکدخوان" title="${desk()?'بارکدخوان وصل و آماده است':'خواندن بارکد'}">${ic('scan')}${desk()?'<i class="scanok"></i>':''}</button>`;
StockScreen=function StockScreen(){const m=UI.su.mode;const xl=m==='excel';const body=xl?suXlsH():suListH();
  const ctl=`<div class="sutop">${seg(SUMODES.map(k=>SUTAB[k]),SUMODES.indexOf(m),'suMode')}<p class="suhint">${SUM[m][1]}</p></div>`;
  if(wide())return `<div class="wpage"><div class="wcol"><div class="wnav"><button class="gbtn" data-act="suClose" aria-label="بازگشت">${ic('chevR')}</button><div class="wt"><span class="crumb">محصولات</span><h1>به‌روزرسانی موجودی</h1></div><span class="grow"></span>${scanBtnH('suScan')}</div>
    <div class="scroll no-tab"><div class="sugrid"><div class="sumain">${ctl}${xl?'':suAddBarH()}<div id="sul">${body}</div></div><aside class="suside"><div class="sucard"><b class="sut">${SUM[m][0]}</b><div id="sustat">${suStatH()}</div><div id="subtm" class="subtm2">${suBtmH()}</div><p class="muted small m0">قبل از ثبت، فهرست تغییرها را می‌بینید و می‌توانید توضیح بنویسید.</p></div></aside></div></div></div></div>`;
  return `${navBar('به‌روزرسانی موجودی',{trail:'scan',trailAct:'suScan'}).replace('data-act="back"','data-act="suClose"')}${ctl}${xl?'':suAddBarH()}<div class="scroll no-tab" id="sul">${body}</div><div class="bottom subtm" id="subtm">${suBtmH()}</div>`;};
StockScreen.after=el=>{const b=$('#subtm',el);if(b)new MutationObserver(()=>{const s=$('#sustat');if(s)s.innerHTML=suStatH();}).observe(b,{childList:true,subtree:true,characterData:true});};
const suRelist=(flash)=>{const l=$('#sul');if(l)l.innerHTML=UI.su.mode==='excel'?suXlsH():suListH();const b=$('#subtm');if(b)b.innerHTML=suBtmH();const s=$('#sustat');if(s)s.innerHTML=suStatH();const r=$('#sures');if(r)r.innerHTML=suResH(UI.su.sq||'');
  if(flash)requestAnimationFrame(()=>{const x=$('#sur-'+flash);if(x){x.scrollIntoView({block:'center',behavior:'smooth'});x.classList.remove('flash');void x.offsetWidth;x.classList.add('flash');}});};
function suAddV(vids){const it=suItems();let n=0;vids.forEach(id=>{if(!it.includes(id)){it.push(id);n++;}});return n;}
function suAddScan(vid){const f=suFind(vid);if(!f)return;if(UI.su.mode==='excel'){UI.su.mode='count';UI.su.vals={};UI.su.x=null;}suAddV([vid]);const cur=UI.su.vals[vid];UI.su.vals[vid]=(cur===''||cur==null?f.v.stock:+cur)+1;
  const top=UI.stack[UI.stack.length-1];if(top&&top.fn===StockScreen&&!$('#suq'))refresh();suRelist(vid);toast('به فهرست اضافه شد',`${vName(f.p,f.v)} · موجودی ${fa(UI.su.vals[vid])}`,'info');}
A.suAdd=vid=>{suAddV([vid]);UI.su.sq='';const i=$('#suq');if(i){i.value='';i.focus();}haptic();suRelist(vid);};
A.suGo=vid=>{UI.su.sq='';const i=$('#suq');if(i)i.value='';suRelist(vid);};
ON.suQ2=v=>{UI.su.sq=v;const r=$('#sures');if(r)r.innerHTML=suResH(v);};
A.suQEnter=t=>{const q=(t&&t.value)||'';const ex=findCode(q);if(ex){A.suAdd(ex.v.id);return;}const m=suMatches(q).filter(x=>!suItems().includes(x.v.id));if(m.length===1)A.suAdd(m[0].v.id);};
A.suDelP=pid=>{const p=P_(pid);UI.su.items=suItems().filter(id=>!p.variants.some(v=>v.id===id));p.variants.forEach(v=>delete UI.su.vals[v.id]);haptic();suRelist();};
A.suClear=()=>{const go=()=>{UI.su.items=[];UI.su.vals={};suRelist();};if(suChanges().length)confirmSheet('فهرست پاک شود؟','عددهایی که وارد کرده‌اید هم پاک می‌شود.','پاک کردن',go);else go();};
A.suLowAdd=()=>{const n=suAddV(lowStock().map(x=>x.v.id));haptic();suRelist();toast(n?`${fa(n)} تنوع با موجودی کم اضافه شد`:'همه در فهرست بودند','');};
A.suAllAdd=()=>{const n=suAddV(allV().map(x=>x.v.id));haptic();suRelist();toast(`${fa(n)} تنوع اضافه شد`,'برای شمارش کامل انبار');};
{const _m=A.suMode;A.suMode=i=>{_m(i);};}
/* picker: products by category, with select all */
A.suPick=()=>{UI.sp={q:'',cat:'',low:false,sel:[]};const it=suItems();const inL=p=>p.variants.every(v=>it.includes(v.id));
  const list=()=>{const k=UI.sp;const q=k.q.trim();return S.products.filter(p=>(!k.cat||inCat(p,k.cat))&&(!q||p.name.includes(q)||p.variants.some(v=>v.sku.toLowerCase().includes(toEn(q).toLowerCase())||toEn(v.barcode).includes(toEn(q))))&&(!k.low||p.variants.some(v=>isLow(p,v))));};
  const rowsH=()=>{const ps=list();const k=UI.sp;const pick=ps.filter(p=>!inL(p));const allOn=pick.length&&pick.every(p=>k.sel.includes(p.id));
    return `<div class="dpkh"><span class="muted small">${fa(ps.length)} محصول</span>${pick.length?`<button class="link" data-act="spAll">${allOn?'برداشتن همه':`انتخاب همه (${fa(pick.length)})`}</button>`:''}</div><div class="glist">${ps.map(p=>{const done=inL(p),on=k.sel.includes(p.id);return `<button class="li ${done?'dim':''}" data-act="spT|${p.id}" ${done?'disabled':''}>${thumbH(p,40)}<div class="grow"><div class="t1">${esc(p.name)}</div><div class="t2">${fa(p.variants.length)} تنوع · موجودی ${fa(totalStock(p))}${done?' · در فهرست':''}</div></div><span class="ckb ${on||done?'on':''}">${ic('check')}</span></button>`;}).join('')||`<div class="wnote">${ic('search')}محصولی پیدا نشد.</div>`}</div>`;};
  const vn=()=>UI.sp.sel.reduce((a,id)=>a+P_(id).variants.length,0);
  const sh=sheet('انتخاب محصولات',()=>{const k=UI.sp;return `<div class="pad sppick"><label class="search">${ic('search')}<input id="spq" data-on="spQ" placeholder="نام، کد کالا یا بارکد" value="${esc(k.q)}" autocomplete="off"></label>
    <div class="chips wrap mt8"><button class="chip ${!k.cat?'on':''}" data-act="spCat|">همه</button>${topCats().map(c=>`<button class="chip ${k.cat===c.id?'on':''}" data-act="spCat|${c.id}">${esc(c.name)}</button>`).join('')}<button class="chip ${k.low?'on':''}" data-act="spLow">${ic('alert')}موجودی کم</button></div>
    ${k.cat&&subCats(k.cat).length?`<div class="chips wrap mt8 subchips">${subCats(k.cat).map(c=>`<button class="chip sm" data-act="spCat|${c.id}">${esc(c.name)}</button>`).join('')}</div>`:''}
    <div id="spl" class="mt8">${rowsH()}</div></div>`;},{left:'انصراف',right:'افزودن',tall:true,onRight:()=>{const ids=UI.sp.sel.flatMap(id=>P_(id).variants.map(v=>v.id));if(!ids.length){toast('محصولی انتخاب نشده','','err');return false;}const n=suAddV(ids);setTimeout(()=>{suRelist();toast(`${fa(n)} تنوع به فهرست اضافه شد`,`${fa(UI.sp.sel.length)} محصول`);},260);}});
  const sync=()=>{const l=$('#spl');if(l)l.innerHTML=rowsH();const r=sh.el.querySelector('[data-right],.sh-right,.right');const n=UI.sp.sel.length;const b=[...sh.el.querySelectorAll('button')].find(x=>/^افزودن/.test(x.textContent.trim())&&!x.closest('#spl'));if(b)b.textContent=n?`افزودن (${fa(n)})`:'افزودن';};
  A.spT=pid=>{const s=UI.sp.sel;const i=s.indexOf(pid);if(i>=0)s.splice(i,1);else s.push(pid);haptic();sync();};
  A.spAll=()=>{const ps=list().filter(p=>!inL(p)).map(p=>p.id);const s=UI.sp.sel;const allOn=ps.every(id=>s.includes(id));UI.sp.sel=allOn?s.filter(id=>!ps.includes(id)):[...new Set([...s,...ps])];haptic();sync();};
  A.spCat=id=>{UI.sp.cat=id||'';sh.render();};A.spLow=()=>{UI.sp.low=!UI.sp.low;sh.render();};
  ON.spQ=v=>{UI.sp.q=v;const l=$('#spl');if(l)l.innerHTML=rowsH();};setTimeout(()=>{const i=$('#spq');i&&!('ontouchstart' in window)&&i.focus();},350);};

/* ---------- ثبت سفارش: optional extra costs beside discount and shipping ---------- */
function costLines(o){return ((o&&o.costs)||[]).filter(x=>x.v).map(x=>`<div class="kv"><span class="k">${esc(x.t||'هزینه دیگر')}</span><span class="num">+${money(x.v)}</span></div>`).join('');}
const costSum=o=>((o&&o.costs)||[]).reduce((a,x)=>a+(+x.v||0),0);
cartTotal=function(){const c=S.cart;return Math.max(0,cartSub()-(c.discount||0)+(c.extra||0)+costSum(c));};
saleTotal=function(s){const sub=s.items.reduce((a,i)=>a+i.price*i.qty,0);return Math.max(0,sub-(s.discount||0)+(s.extra||0)+costSum(s));};
const costsH=()=>{const c=S.cart;const l=c.costs||[];return `<div class="ccost">${l.map((x,k)=>`<div class="ccr"><input class="input" placeholder="عنوان، مثلاً بسته‌بندی" value="${esc(x.t||'')}" data-on="costT|${k}" aria-label="عنوان هزینه"><input class="input num" inputmode="numeric" placeholder="۰" value="${x.v?money(x.v):''}" data-on="costV|${k}" aria-label="مبلغ"><button class="gbtn sm" data-act="costDel|${k}" aria-label="حذف هزینه">${ic('x')}</button></div>`).join('')}<button class="link ccadd" data-act="costAdd">${ic('plus')}افزودن هزینه دیگر</button></div>`;};
const cartTotSync=()=>{const cs=$('#csum');if(cs)cs.innerHTML=cartSumH();const b=$('#cnext')||$('#cdone');if(b)b.innerHTML=`ادامه: اطلاعات خریدار<i class="bsep"></i><span class="num">${money(cartTotal())}</span>`;};
A.costAdd=()=>{const c=S.cart;(c.costs=c.costs||[]).push({t:'',v:0});save();refresh();setTimeout(()=>{const l=$$('.ccr input:first-child');const i=l[l.length-1];i&&i.focus();},60);};
A.costDel=k=>{S.cart.costs.splice(+k,1);save();refresh();};
ON.costT=(v,k)=>{S.cart.costs[+k].t=v;save();cartTotSync();};
ON.costV=(v,k,t)=>{const n=parseNum(v);S.cart.costs[+k].v=n;if(t){const f=n?money(n):'';if(t.value!==f)t.value=f;}save();cartTotSync();};
{const _c=CartScreen;CartScreen=function(...a){const h=_c(...a);return h.includes('<div id="csum"')?h.replace('<div id="csum"',costsH()+'<div id="csum"'):h;};}
{const _p=posCartH;posCartH=function(...a){const h=_p(...a);const i=h.indexOf('<div class="pcf">');if(i<0)return h;const j=h.lastIndexOf('</div>',i);return h.slice(0,j)+costsH()+h.slice(j);};}

/* ---------- search: the shortcut for this computer, and a scanner icon (a scan opens the product page) ---------- */
const isMac=/Mac|iPhone|iPad/.test(navigator.platform||navigator.userAgent);
const kbdK=()=>isMac?'⌘K':'Ctrl K';
{const _g=A.gsearch;A.gsearch=(...a)=>{const r=_g(...a);const p=UI.gs&&UI.gs.p;if(p){const k=p.querySelector('.gsi kbd');if(k)k.insertAdjacentHTML('beforebegin',`<button class="gbtn sm gsscan scanbtn" data-act="gsScan" aria-label="خواندن بارکد" title="خواندن بارکد؛ صفحه کالا باز می‌شود">${ic('scan')}${desk()?'<i class="scanok"></i>':''}</button><kbd class="gsk">${kbdK()}</kbd>`);const h=p.querySelector('.gsh');if(h)h.insertAdjacentHTML('beforeend',` یا بارکد را بخوانید.`);}return r;};}
A.gsScan=()=>{closeGS();setTimeout(()=>desk()?(()=>{const tg='find';deskScan();})():camPick((p,v)=>scanHit(p,v,'find')),120);};
/* desktop header: the search button shows its shortcut */
{const _w=wideHdr;wideHdr=function(...a){const h=_w(...a);return desk()?h.replace(/<button class="gbtn" data-act="gsearch" aria-label="جستجو">([\s\S]*?)<\/button>/,`<button class="gsbtn" data-act="gsearch" aria-label="جستجو (${kbdK()})">$1<span>جستجو</span><kbd>${kbdK()}</kbd></button>`):h;};}

/* ---------- products: the discount banner in both views; the two view icons explain themselves ---------- */
{const _pl=plistH;plistH=function(...a){const h=_pl(...a);return UI.pview==='variants'&&!h.includes('class="dban"')?discBanH()+h:h;};}

/* ---------- v4i (Dec 2, 16:18): calmer sale detail, product page in two columns on wide screens, search on the phone dashboard, tidier 30-day card ---------- */
/* sale detail: one summary block (channel, time, status, total), the items with totals, then the facts and the buyer as two-column fact grids instead of far-apart label/value rows */
const sdFact=(k,v,cls='')=>`<div class="sdf ${cls}"><span class="k">${k}</span><span class="v">${v}</span></div>`;
saleHeroH=function(s){const done=s.status==='done';const c=SCH[s.channel]||SCH.other;
  return `<div class="sdh"><div class="sdh-top">${chB(s.channel,40)}<div class="grow"><div class="t1">${c.name}</div><div class="t2">${wide()?dayFull(s.t)+' ':''}${jLabel(s.t,true)} · ساعت ${timeStr(s.t)}</div></div><span class="spill ${done?'ok':'err'}">${done?'ثبت‌شده':'لغوشده'}</span></div>
    <div class="sdh-amt"><span class="k">مبلغ نهایی</span><div class="bignum num ${done?'':'strike'}">${money(saleTotal(s))}<small>تومان</small></div><span class="s">${fa(s.items.length)} کالا · ${fa(saleQty(s))} عدد</span></div></div>`;};
saleHowH=function(s){const c=SCH[s.channel]||SCH.other;const via=VIA[s.via]||VIA.manual;const online=s.via==='online';
  return `<div class="sdfacts">${sdFact('کانال',`${chB(s.channel,20)}<span>${c.name}</span>`)}${sdFact('روش ثبت',`${ic(via[1])}<span>${via[0]}</span>`)}${sdFact('ثبت‌کننده',online?`خودکار از ${c.name}`:esc(s.by||S.user.name))}${sdFact('زمان ثبت',`<span class="nw">${jLabel(s.t,true)} · ${timeStr(s.t)}</span>`)}${s.status!=='done'&&s.cancelledAt?sdFact('زمان لغو',`${jLabel(s.cancelledAt,true)}، ساعت ${timeStr(s.cancelledAt)}`,'full'):''}</div>`;};
{const _sb=saleBuyerH;saleBuyerH=function(s){const c=custOf(s);if(!c)return _sb(s);const ini=(c.name||'?').trim().charAt(0);
  const rest=`${c.city?sdFact('شهر',esc(c.city)):''}${c.postal?sdFact('کد پستی',`<span class="num">${fmtPostal(c.postal)}</span>`):''}${c.addr?sdFact('آدرس',`<span class="addr">${esc(c.addr)}</span>`,'full'):''}${c.note?sdFact('یادداشت',esc(c.note),'full'):''}`;
  return `<div class="sdbuy"><div class="sdb-top"><span class="av">${esc(ini)}</span><div class="grow"><div class="t1">${esc(c.name||'بدون نام')}</div>${c.phone?`<div class="t2 num">${fmtPhone(c.phone)}</div>`:''}</div></div>${rest?`<div class="sdfacts">${rest}</div>`:''}</div>`;};}
SaleDetail=function SaleDetail({id}){const s=S.sales.find(x=>x.id===id);if(!s)return navBar('سفارش')+emptyV('bag','این سفارش پیدا نشد','','بازگشت','back');
  const done=s.status==='done';const more=`<button class="gbtn" data-act="saleMore|${id}" aria-label="کارهای بیشتر">${ic('dots')}</button>`;
  const cancelled=!done?`<div class="sdcan">${ic('refresh')}<div class="grow"><b>این سفارش لغو شده</b><span>${s.cancelledAt?ago(s.cancelledAt)+' · ':''}موجودی به انبار برگشت</span></div></div>`:'';
  const edit=custOf(s)?`<button class="link" data-act="custEdit|${id}">${ic('pencil')}ویرایش</button>`:'';
  const hd=(t,end='')=>`<div class="sdhd"><b>${t}</b>${end}</div>`;
  const hero=`<div class="sdc sd-a">${saleHeroH(s)}${cancelled}</div>`;
  const items=`<div class="sdc sd-b">${hd('کالاها',`<span class="muted small">${fa(saleQty(s))} عدد</span>`)}${saleItemsH(s)}${saleTotalsH(s)}</div>`;
  const how=`<div class="sdc sd-c">${hd('جزئیات ثبت')}${saleHowH(s)}</div>`;
  const buyer=`<div class="sdc sd-d">${hd('خریدار',edit)}${saleBuyerH(s)}</div>`;
  if(wide())return `<div class="wpage"><div class="wcol"><div class="wnav"><button class="gbtn" data-act="back" aria-label="بازگشت">${ic('chevR')}</button><div class="wt"><span class="crumb">سفارش‌ها</span><h1>سفارش ${fa(s.no)}</h1></div><span class="grow"></span><button class="btn sm gray" data-act="invoice|${id}">${ic('receipt')}مشاهده فاکتور</button>${more}</div>
    <div class="scroll"><div class="wwrap"><div class="sdlay sd2">${hero}${items}${how}${buyer}</div></div></div></div></div>`;
  return `<div class="top-safe"></div><div class="nav"><button class="gbtn" data-act="back" aria-label="بازگشت">${ic('chevR')}</button><div class="t">سفارش ${fa(s.no)}</div><span class="nend">${more}</span></div><div class="scroll no-tab"><div class="sdlay">
    ${hero}${items}${how}${buyer}<button class="btn gray wfull" data-act="invoice|${id}">${ic('receipt')}مشاهده فاکتور</button></div></div>`;};

/* product page on tablet and desktop: the product and its variant picker on one side, the chosen variant as four tiles plus its codes on the other; channels and stock history below */
const pdTile=(k,v,sub,act,cls='')=>`<button class="pdtile ${cls}" data-act="${act}"><span class="k">${k}${ic('chevL','chev')}</span><b class="v num">${v}</b>${sub?`<span class="s">${sub}</span>`:''}</button>`;
const pdDef=(k,v,act)=>`<button class="pddef" data-act="${act}"><span class="k">${k}</span><span class="v">${v}</span>${ic('chevL','chev')}</button>`;
function pdTilesH(p,v){const multi=p.variants.length>1;const d=discBest(p);const tot=p.variants.reduce((a,x)=>a+Math.max(0,x.stock),0);
  const stCls=v.stock<=0?'red':isLow(p,v)?'orange':'';
  return `<div class="pdtiles">
    ${pdTile('قیمت پایه',`${money(vBase(p,v))}<small>تومان</small>`,[multi?'برای همین تنوع':'',curNote(p,v)].filter(Boolean).join(' · '),`editVPrice|${p.id}|${v.id}`)}
    ${pdTile('موجودی انبار',v.stock<=0?'تمام شد':`${fa(v.stock)}<small>عدد</small>`,multi?`${fa(tot)} عدد در کل محصول`:'',`stock|${p.id}`,stCls)}
    ${d?pdTile('تخفیف',`${money(discApply(vBase(p,v),d))}<small>تومان</small>`,`${esc(discName(d))} · ${discWhenTxt(d)}`,`discEdit|${d.id}`,'disc'):pdTile('تخفیف','<span class="lnk">افزودن</span>','روی همین محصول یا گروهی از محصولات',`discNew|${p.id}`)}
    ${pdTile('هشدار موجودی کم',`${fa(lowTh(p,v))}<small>عدد</small>`,p.low?'مخصوص این محصول':'پیش‌فرض فروشگاه',`lowSheet|${p.id}`)}</div>`;}
function pdDefsH(p,v){const dets=p.attrs.map((a,i)=>{const val=v.opts[i];const d=vDet(p,i,val);if(!d)return '';const parts=[];if(d.hex)parts.push(`${swH(d.hex,'sm')}<span class="ltr">${esc(d.hex.toUpperCase())}</span>`);(d.rows||[]).filter(r=>r[0]&&r[1]).forEach(r=>parts.push(`${esc(r[0])} ${esc(r[1])}`));
    return parts.length?pdDef(`جزئیات ${esc(a.name)} ${esc(val)}`,`<span class="vdv">${parts.join('<i class="ddot"></i>')}</span>`,`valDet|${p.id}|${i}|${encodeURIComponent(val)}`):'';}).join('');
  return `<div class="pddefs">${pdDef('کد کالا (SKU)',`<span class="ltr">${esc(v.sku)}</span>`,'variants|'+p.id)}${pdDef('بارکد',`<span class="num">${fa(v.barcode)}</span>`,`vBarcode|${p.id}|${v.id}`)}${dets||(p.attrs.length?pdDef('جزئیات تنوع','<span class="lnk">افزودن</span>',`valDet|${p.id}|0|${encodeURIComponent(v.opts[0]||'')}`):'')}</div>`;}
{const _ps=ProductScreen;ProductScreen=function ProductScreen(prm){const p=P_(prm.pid);if(!wide()||!p)return _ps(prm);const pid=p.id;
  UI.vsel=UI.vsel||{};let v=V_(p,UI.vsel[pid])||p.variants[0];UI.vsel[pid]=v.id;const chg=changesFor(p);const multi=p.variants.length>1;
  const subl=p.attrs.length?p.attrs.map(a=>`${fa(a.values.length)} ${esc(a.name)}`).join(' · '):'بدون تنوع';const mv=(S.moves||[]).filter(m=>m.pid===pid).slice(0,3);
  const swc=UI._vsw?'vanim':'';UI._vsw=false;const menu=varMenuH(p,v);
  const mvH=`${movesH(mv)}${(S.moves||[]).some(m=>m.pid===pid)?`<button class="link mt8" data-act="moves|${pid}">همه تغییرهای موجودی${ic('chevL')}</button>`:''}`;
  const tot=p.variants.reduce((a,x)=>a+Math.max(0,x.stock),0);const chs=Object.keys(OCH).filter(c=>S.channels[c]&&S.channels[c].connected&&p.variants.some(x=>vOn(p,x,c)));
  const hint=`<div class="vslbl">${ic('swap')}<span>قیمت، موجودی و کانال‌ها برای تنوع انتخاب‌شده نشان داده می‌شود</span></div>`;
  return `<div class="wpage"><div class="wcol"><div class="wnav"><button class="gbtn" data-act="back" aria-label="بازگشت">${ic('chevR')}</button><div class="wt"><span class="crumb">محصولات · ${esc(catPath(p.cat))}</span><h1>${esc(p.name)}</h1></div><span class="grow"></span>
    ${chg.length?`<button class="btn sm primary" data-act="send|${pid}">${ic('up')}ارسال به کانال‌ها<span class="bcount num">${fa(chg.length)}</span></button>`:''}<button class="btn sm gray" data-act="pEdit|${pid}">${ic('pencil')}ویرایش محصول</button><button class="gbtn" data-act="pmore|${pid}" aria-label="کارهای بیشتر">${ic('dots')}</button></div>
    <div class="scroll"><div class="wwrap"><div class="pd2">
      <div class="pd2side"><div class="wcard pdsum"><div class="pdsum-top"><div class="pimg">${p.img?`<img src="${p.img}" alt="">`:`<div class="noimg">${ic('image')}</div>`}</div><div class="pdsum-t"><div class="muted small">${esc(catPath(p.cat))}</div><h2 class="ptitle">${esc(p.name)}</h2><div class="muted small">${subl}</div></div></div>
        <div class="pdkpi"><div><span>موجودی کل</span><b class="num">${fa(tot)}</b></div><div><span>تنوع</span><b class="num">${fa(p.variants.length)}</b></div><div><span>کانال‌ها</span><b class="pdchs">${chs.length?chs.map(c=>chB(c,20)).join(''):'—'}</b></div></div>
        ${menu?`<div class="vtop">${menu}${hint}</div>`:''}</div></div>
      <div class="pd2main">
        ${chg.length?`<div class="pinfo">${ic('alert')}<div class="grow"><b>${fa(chg.length)} تغییر آماده ارسال</b><span>${chg.slice(0,3).map(changeText).join('، ')}${chg.length>3?' و…':''}</span></div><button class="btn sm primary" data-act="send|${pid}">ارسال</button></div>`:''}
        <div class="wcard"><div class="wch2"><b>${multi?`تنوع ${esc(v.opts.join(' · '))}`:'قیمت و موجودی'}</b><button class="btn sm gray" data-act="stock|${pid}">${ic('inbox')}به‌روزرسانی موجودی</button></div><div class="vdep ${swc}">${pdTilesH(p,v)}${pdDefsH(p,v)}</div></div>
        <div class="wcard"><div class="wch2"><b>قیمت و موجودی در کانال‌ها</b><button class="link" data-act="pChannels|${pid}">${ic('link')}کانال‌های این محصول</button></div>${multi?`<span class="muted small">تنوع ${esc(v.opts.join('، '))}</span>`:''}<div class="glist flush vdep ${swc}">${pdpChRows(p,v)}</div></div>
        <div class="wcard">${wch('تاریخچه موجودی','آخرین تغییرها')}${mvH}</div>
      </div></div></div></div></div></div>`;};ProductScreen.after=_ps.after;}

/* 30-day card: label and link on top, the amount on one line, then the change and the count; the spark sits under it on the phone and beside it when there is room */
insightH=function(){const now=Date.now(),t0=sod(now);const cur=sumRange(t0-29*DAY,now+1),prev=sumRange(t0-59*DAY,t0-29*DAY);const sc=cmpScale(cur.rev);const pc=prev.rev?pctCh(cur.rev,prev.rev):null;
  return `<button class="insight in2" data-act="report"><div class="ihd"><span class="il">۳۰ روز گذشته</span><span class="ilink">گزارش${ic('chevL')}</span></div><div class="ibd"><div class="grow"><div class="iv"><b class="num">${cmpNum(cur.rev,sc)}</b><small>${cmpUnit(sc)}</small></div>
    <div class="imeta">${pc==null?'<span>بدون داده برای مقایسه</span>':`<span class="dch ${pc>=0?'up':'down'}">${pc>=0?'↑':'↓'} ${fa(Math.abs(pc))}٪</span><span>نسبت به ۳۰ روز قبل</span>`}<i class="ddot"></i><span class="num">${fa(cur.n)} سفارش</span></div></div><span class="spark">${sparkSvg(series(30,'rev'),120,40).replace('<svg ','<svg preserveAspectRatio="none" ').replace('<polyline ','<polyline vector-effect="non-scaling-stroke" ')}</span></div></button>`;};
/* search on the phone: no keyboard hints, a plain «انصراف» to close */
{const _g2=A.gsearch;A.gsearch=(...a)=>{const r=_g2(...a);const p=UI.gs&&UI.gs.p;if(p&&UI.bp==='m'&&!p.querySelector('.gscancel')){const l=p.querySelector('.gsi');l&&l.insertAdjacentHTML('beforeend','<button class="gscancel" data-act="gsClose">انصراف</button>');}return r;};}
A.gsClose=()=>closeGS();
