/* ===== v4 (Dec 2) =====
   داشبورد with its own icon · tablet rail pill around icon + label · desktop sidebar that collapses ·
   «ثبت فروش» asks دستی / اسکن بارکد on phones · sale detail with how it was recorded, the buyer, the invoice and a ⋯ menu ·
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
  return `<div class="rail"><div class="rlogo">${LOGO.replace('logo-big','slogo')}</div><button class="rfab" data-act="railFab" aria-label="کار جدید">${ic('plus')}</button>
  ${it('home','داشبورد','dash')}${it('products','محصولات','box')}${it('sales','فروش‌ها','doc',un>0)}${it('channels','کانال‌ها','link',exp)}
  <span class="grow"></span>${it('settings','تنظیمات','settings')}<button class="ravatar ${k==='profile'?'on':''}" data-act="nav|profile" aria-label="پروفایل">${meInitial()}</button></div>`;};
sbarH=function(k,pend,todayN,exp){const col=!!S.settings.sideCol;const dev=$('#dev');if(dev)dev.dataset.sc=col?'1':'';const acc=['profile','history','cats','strategies','team','plans'].includes(k);
  const it=(key,l,i,cnt,dot,cls='')=>`<button class="sitem ${cls} ${k===key?'on':''}" data-act="nav|${key}" aria-current="${k===key}" ${col?`title="${l}" aria-label="${l}"`:''}>${ic(i)}<span class="grow sl">${l}</span>${dot||(col&&cnt)?'<i class="sdot"></i>':''}${cnt&&!col?`<span class="scnt num">${fa(cnt)}</span>`:''}</button>`;
  const tog=`<button class="gbtn sm sbtog" data-act="sideTog" aria-label="${col?'باز کردن منو':'جمع کردن منو'}" title="${col?'باز کردن منو':'جمع کردن منو'}">${ic('sidebar')}</button>`;
  return `<div class="sbar ${col?'col':''}"><div class="sbtop"><button class="sbrand" data-act="storeSw" ${col?`title="${esc(S.user.shop)}"`:''}>${LOGO.replace('logo-big','slogo')}<span class="grow sl"><b>${esc(S.user.shop)}</b><span>تغییر فروشگاه</span></span>${col?'':ic('chevD')}</button>${col?'':tog}</div>${col?tog:''}
  ${it('home','داشبورد','dash')}${it('products','محصولات','box')}${it('sales','فروش‌ها','doc',todayN,false,todayN?'pend':'')}${it('channels','کانال‌ها','link',0,exp)}${pend?it('send','ارسال تغییرات','up',pend,false,'pend'):''}
  <span class="grow"></span>${it('settings','تنظیمات','settings')}
  <button class="suser ${acc?'on':''}" data-act="nav|profile" aria-current="${acc}" ${col?`title="${esc(S.user.name)}"`:''}><span class="avatar sm">${meInitial()}</span><span class="grow sl"><b>${esc(S.user.name)}</b><span>${esc(S.user.shop)}</span></span>${col?'':ic('chevL')}</button></div>`;};
A.sideTog=()=>{S.settings.sideCol=!S.settings.sideCol;save();haptic();sideRender(true);};

/* ---------- «ثبت فروش»: on phones choose دستی or اسکن بارکد first ---------- */
{const _sale=A.sale;A.saleManual=()=>{UI._saleVia='manual';_sale();};
  A.sale=()=>{if(UI.bp==='m')saleChooser();else A.saleManual();};}
A.saleScan=()=>{UI._saleVia='scan';push(ScanScreen,{});};
{const _ss=A.scanSell;A.scanSell=(pid,vid)=>{UI._saleVia='scan';_ss(pid,vid);};}
A.cartBack=()=>{const below=UI.stack[UI.stack.length-2];if(below&&below.fn===SaleScreen)pop();else{pop();setTimeout(()=>A.saleManual(),380);}};
function saleChooser(){const sh=sheet('ثبت فروش',()=>`<div class="pad"><p class="muted small center m0">کالاها را چطور اضافه می‌کنید؟</p><div class="choice2">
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
function saleTotalsH(s){const sub=s.items.reduce((a,i)=>a+i.price*i.qty,0);return `<div class="sdtot"><div class="kv"><span class="k">جمع کالاها</span><span class="num">${money(sub)}</span></div>${s.discount?`<div class="kv"><span class="k">تخفیف</span><span class="num" style="color:var(--red)">−${money(s.discount)}</span></div>`:''}${s.extra?`<div class="kv"><span class="k">هزینه ارسال</span><span class="num">+${money(s.extra)}</span></div>`:''}<div class="hr"></div><div class="kv tot"><span>مبلغ نهایی</span><span class="num">${toman(saleTotal(s))}</span></div></div>`;}
function saleHeroH(s){const done=s.status==='done';return `<div class="sdhero"><span class="spill ${done?'ok':'err'}">${done?'ثبت‌شده':'لغوشده'}</span><div class="bignum num ${done?'':'strike'}">${money(saleTotal(s))}<small>تومان</small></div><div class="muted small">${fa(saleQty(s))} کالا · ${(SCH[s.channel]||SCH.other).name} · ${jLabel(s.t)} · ساعت ${timeStr(s.t)}</div></div>`;}
SaleDetail=function SaleDetail({id}){const s=S.sales.find(x=>x.id===id);if(!s)return navBar('فروش')+emptyV('bag','این فروش پیدا نشد','','بازگشت','back');
  const done=s.status==='done';const more=`<button class="gbtn" data-act="saleMore|${id}" aria-label="کارهای بیشتر">${ic('dots')}</button>`;
  const cancelled=!done?`<div class="sdcan">${ic('refresh')}<div class="grow"><b>این فروش لغو شده</b><span>${s.cancelledAt?ago(s.cancelledAt)+' · ':''}موجودی به انبار برگشت</span></div></div>`:'';
  const inv=`<button class="btn gray wfull" data-act="invoice|${id}">${ic('receipt')}مشاهده فاکتور</button>`;
  const buyerHd=(tag)=>`<${tag}>خریدار</${tag}>${custOf(s)?`<button class="link" data-act="custEdit|${id}">${ic('pencil')}ویرایش</button>`:''}`;
  if(wide())return `<div class="wpage"><div class="wcol"><div class="wnav"><button class="gbtn" data-act="back" aria-label="بازگشت">${ic('chevR')}</button><div class="wt"><span class="crumb">فروش‌ها</span><h1>فروش ${fa(s.no)}</h1></div><span class="grow"></span><button class="btn sm gray" data-act="invoice|${id}">${ic('receipt')}مشاهده فاکتور</button>${more}</div>
    <div class="scroll"><div class="wwrap"><div class="sdgrid"><div class="stack"><div class="wcard">${saleHeroH(s)}${cancelled}</div><div class="wcard">${wch('کالاها',fa(saleQty(s))+' عدد')}${saleItemsH(s)}${saleTotalsH(s)}</div></div>
      <div class="stack"><div class="wcard">${wch('نحوه ثبت','')}${saleHowH(s)}</div><div class="wcard"><div class="wch2">${buyerHd('b')}</div>${saleBuyerH(s)}</div></div></div></div></div></div></div>`;
  return `<div class="top-safe"></div><div class="nav"><button class="gbtn" data-act="back" aria-label="بازگشت">${ic('chevR')}</button><div class="t">فروش ${fa(s.no)}</div><span class="nend">${more}</span></div><div class="scroll no-tab sdph">
    ${saleHeroH(s)}${cancelled?`<div class="pad">${cancelled}</div>`:''}
    <div class="sec"><div class="h2">نحوه ثبت</div></div><div class="pad">${saleHowH(s)}</div>
    <div class="sec"><div class="h2 grow">خریدار</div>${custOf(s)?`<button class="link" data-act="custEdit|${id}">${ic('pencil')}ویرایش</button>`:''}</div><div class="pad">${saleBuyerH(s)}</div>
    <div class="sec"><div class="h2 grow">کالاها</div><span class="muted small">${fa(saleQty(s))} عدد</span></div><div class="pad">${saleItemsH(s)}${saleTotalsH(s)}</div>
    <div class="pad mt20">${inv}</div></div>`;};
/* ⋯ : copy the sale as text, or cancel it (red, regular weight, with a confirmation) */
A.saleMore=(id,t)=>{const s=S.sales.find(x=>x.id===id);if(!s)return;actMenu(t,[['copy','کپی جزئیات فروش','saleCopy|'+id],...(s.status==='done'?[['xc','لغو فروش','cancelSale|'+id,'danger']]:[])]);};
function actMenu(t,items){const btn=t&&t.nodeType===1?t.closest('button'):null;
  const run=(a)=>{const [n,...r]=a.split('|');A[n]&&A[n](...r);};
  if(UI.bp==='m'||!btn){const sh=sheet('',()=>`<div class="pad"><div class="glist">${items.map(([i,l,a,cls],k)=>`<button class="li am ${cls||''}" data-act="amPick|${k}"><span class="tile">${ic(i)}</span><div class="grow t1">${l}</div></button>`).join('')}</div></div>`);
    A.amPick=k=>{const it=items[+k];if(it[0]==='copy'){run(it[2]);sh.close();return;}sh.close();setTimeout(()=>run(it[2]),300);};return;}
  closeNewMenu();const dev=$('#dev');const r=btn.getBoundingClientRect(),dr=dev.getBoundingClientRect(),k=dr.width/dev.clientWidth||1;
  const sc=document.createElement('div');sc.className='npscrim';dev.appendChild(sc);const m=document.createElement('div');m.className='dmenu';m.style.top=((r.bottom-dr.top)/k+8)+'px';m.style.left=Math.max(16,(r.left-dr.left)/k)+'px';
  m.innerHTML=items.map(([i,l,a,cls],x)=>`<button class="${cls||''}" data-act="amPick|${x}"><span class="tile">${ic(i)}</span><span class="grow">${l}</span></button>`).join('');dev.appendChild(m);requestAnimationFrame(()=>m.classList.add('in'));
  const close=()=>{sc.remove();m.remove();UI.nmenu=null;};UI.nmenu={sc,m};sc.addEventListener('click',close);A.amPick=x=>{close();run(items[+x][2]);};}
function saleText(s){const c=SCH[s.channel]||SCH.other;const cu=custOf(s);const sub=s.items.reduce((a,i)=>a+i.price*i.qty,0);
  return [`${S.user.shop} · فروش ${fa(s.no)}${s.status!=='done'?' (لغوشده)':''}`,`${dayFull(s.t)} ${jLabel(s.t,true)} · ساعت ${timeStr(s.t)}`,`کانال: ${c.name} · روش ثبت: ${(VIA[s.via]||VIA.manual)[0]}`,'',
    'کالاها:',...s.items.map(i=>{const p=P_(i.pid);const v=p&&V_(p,i.vid);return `• ${p?p.name:'محصول حذف‌شده'}${v&&v.opts.length?' ('+vLabel(v)+')':''} × ${fa(i.qty)} — ${money(i.price*i.qty)} تومان`;}),'',
    `جمع کالاها: ${money(sub)} تومان`,...(s.discount?[`تخفیف: ${money(s.discount)} تومان`]:[]),...(s.extra?[`هزینه ارسال: ${money(s.extra)} تومان`]:[]),`مبلغ نهایی: ${toman(saleTotal(s))}`,
    ...(cu?['',`خریدار: ${[cu.name,cu.phone?phoneTxt(cu.phone):''].filter(Boolean).join(' · ')}`,...(cu.addr||cu.city?[`آدرس: ${[cu.city,cu.addr].filter(Boolean).join('، ')}`]:[]),...(cu.postal?[`کد پستی: ${postalTxt(cu.postal)}`]:[])]:[])].join('\n');}
function copyText(txt,ok){const fb=()=>{const ta=document.createElement('textarea');ta.value=txt;ta.setAttribute('readonly','');ta.style.cssText='position:fixed;opacity:0;top:0;right:0';document.body.appendChild(ta);ta.select();let r=false;try{r=document.execCommand('copy');}catch(e){}ta.remove();toast(r?ok:'کپی نشد',r?'هر جا خواستید بچسبانید':'دوباره امتحان کنید',r?'info':'err');};
  try{navigator.clipboard.writeText(txt).then(()=>toast(ok,'هر جا خواستید بچسبانید','info'),fb);}catch(e){fb();}}
A.saleCopy=id=>{const s=S.sales.find(x=>x.id===id);if(s)copyText(saleText(s),'جزئیات فروش کپی شد');};
A.custEdit=id=>{const s=S.sales.find(x=>x.id===id);if(!s)return;const d={name:'',phone:'',city:'',addr:'',postal:'',note:'',...(custOf(s)||{})};
  sheet('خریدار',()=>`<div class="pad"><div class="lbl" style="margin-top:0">نام و نام خانوادگی</div><input class="input" data-on="ce|name" value="${esc(d.name)}"><div class="frow"><div><div class="lbl">موبایل</div><input class="input num" inputmode="tel" data-on="ce|phone" value="${esc(d.phone)}"></div><div><div class="lbl">کد پستی</div><input class="input num" inputmode="numeric" data-on="ce|postal" value="${esc(d.postal)}"></div></div>
    <div class="lbl">شهر</div><input class="input" data-on="ce|city" value="${esc(d.city)}"><div class="lbl">آدرس</div><textarea class="input ta" rows="2" data-on="ce|addr">${esc(d.addr)}</textarea><div class="lbl">یادداشت</div><input class="input" data-on="ce|note" value="${esc(d.note)}" placeholder="مثلاً ساعت تحویل"></div>`,
    {right:'ذخیره',onRight:()=>{s.cust=cleanCust(d);s.buyer=s.cust&&s.cust.name||'';save();refresh();toast('خریدار ذخیره شد');}});
  ON.ce=(v,k)=>{d[k]=v;};};

/* ---------- invoice ---------- */
A.invoice=id=>push(InvoiceScreen,{id});
NAVK.InvoiceScreen='sales';
function InvoiceScreen({id}){const s=S.sales.find(x=>x.id===id);if(!s)return navBar('فاکتور')+emptyV('receipt','این فروش پیدا نشد','','بازگشت','back');
  const c=SCH[s.channel]||SCH.other;const cu=custOf(s);const sub=s.items.reduce((a,i)=>a+i.price*i.qty,0);const done=s.status==='done';
  const doc=`<div class="inv ${done?'':'void'}"><div class="invh"><div class="grow"><b>${esc(S.user.shop)}</b><span>فاکتور فروش</span></div>${LOGO.replace('logo-big','invlogo')}</div>
    <div class="invm"><div><span>شماره</span><b class="num">${fa(s.no)}</b></div><div><span>تاریخ</span><b>${jLabel(s.t,true)}</b></div><div><span>کانال</span><b>${c.name}</b></div></div>
    ${cu?`<div class="invb"><span>خریدار</span><b>${esc(cu.name||'—')}</b>${cu.phone?`<small class="num">${fmtPhone(cu.phone)}</small>`:''}${cu.addr||cu.city?`<small>${esc([cu.city,cu.addr].filter(Boolean).join('، '))}</small>`:''}${cu.postal?`<small>کد پستی <span class="num">${fmtPostal(cu.postal)}</span></small>`:''}</div>`:''}
    <div class="invt"><div class="ir ih"><span>کالا</span><span>جمع (تومان)</span></div>${s.items.map(i=>{const p=P_(i.pid);const v=p&&V_(p,i.vid);return `<div class="ir"><span><b>${esc(p?p.name:'محصول حذف‌شده')}</b><small>${v&&v.opts.length?esc(vLabel(v))+' · ':''}<span class="num">${fa(i.qty)} × ${money(i.price)}</span></small></span><span class="num">${money(i.qty*i.price)}</span></div>`;}).join('')}</div>
    <div class="invs"><div class="kv"><span class="k">جمع کالاها</span><span class="num">${money(sub)}</span></div>${s.discount?`<div class="kv"><span class="k">تخفیف</span><span class="num">−${money(s.discount)}</span></div>`:''}${s.extra?`<div class="kv"><span class="k">هزینه ارسال</span><span class="num">+${money(s.extra)}</span></div>`:''}<div class="kv tot"><span>مبلغ قابل پرداخت</span><span class="num">${toman(saleTotal(s))}</span></div></div>
    ${done?'':'<div class="invx">لغوشده</div>'}<p class="invf">از خرید شما سپاسگزاریم</p></div>`;
  const btns=`<button class="btn gray" data-act="invCopy|${id}">${ic('copy')}کپی متن</button><button class="btn primary" data-act="invShare|${id}">${ic('send')}اشتراک‌گذاری</button>`;
  if(wide())return `<div class="wpage"><div class="wcol narrow"><div class="wnav"><button class="gbtn" data-act="back" aria-label="بازگشت">${ic('chevR')}</button><div class="wt"><span class="crumb">فروش ${fa(s.no)}</span><h1>فاکتور</h1></div><span class="grow"></span><button class="btn sm gray" data-act="invCopy|${id}">${ic('copy')}کپی متن</button><button class="btn sm primary" data-act="invShare|${id}">${ic('send')}اشتراک‌گذاری</button></div><div class="scroll no-tab"><div class="wwrap invwrap">${doc}</div></div></div></div>`;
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
const MONEY_SEL='input.money,input[data-on^="numfmt"],input[data-on^="npPrice"],input[data-on^="npVPrice"],input[data-on^="cartAmt"]';
document.addEventListener('input',e=>{const t=e.target;if(!t||!t.matches||!t.matches(MONEY_SEL))return;const v=t.value;const pos=t.selectionStart==null?v.length:t.selectionStart;
  const before=(v.slice(0,pos).match(/[0-9۰-۹٠-٩]/g)||[]).length;const n=parseNum(v);const nv=n?money(n):'';if(nv===v)return;t.value=nv;
  let i=0,k=0;while(i<nv.length&&k<before){if(/[0-9۰-۹]/.test(nv[i]))k++;i++;}try{t.setSelectionRange(i,i);}catch(_){}},true);
ON.numfmt=()=>{};
