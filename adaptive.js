/* ===== ADAPTIVE LAYER =====
   Phone < 600: the mobile app as designed (tab bar, full-screen pushes, bottom sheets).
   Tablet 600–1199: navigation rail on the right, wider pages built from cards, sheets become dialogs.
   Desktop ≥ 1200: sidebar, top bar with search and actions, dashboards and tables. Notifications open as a panel under the bell. */
const wide=()=>UI.bp==='t'||UI.bp==='d';
const desk=()=>UI.bp==='d';
const meInitial=()=>esc((S.user.name||'ا').trim()[0]||'ا');

/* ---------- navigation: rail (tablet) and sidebar (desktop) ---------- */
const NAVK={SalesScreen:'sales',SaleDetail:'sales',SaleScreen:'sales',CartScreen:'sales',SaleSuccess:'sales',ChannelsScreen:'channels',ChannelScreen:'channels',SendScreen:'send',SendProgress:'send',PullScreen:'channels',HistoryScreen:'history',VersionScreen:'history',CatsScreen:'cats',StratScreen:'strategies',StrategyEdit:'strategies',TeamScreen:'team',SettingsScreen:'settings',PlansScreen:'plans',PaySuccess:'plans',NotifScreen:'notifs',ProductScreen:'products',VariantsScreen:'products',AddProduct:'products',StockScreen:'products',LowScreen:'products',ScanScreen:'products'};
function navKey(){for(let i=UI.stack.length-1;i>=0;i--){const k=NAVK[UI.stack[i].fn.name];if(k)return k;}return UI.tab;}
const NAV_GO={channels:['profile',()=>A.channels()],send:['home',()=>A.send()],history:['profile',()=>A.history()],cats:['profile',()=>A.cats()],strategies:['profile',()=>A.strategies()],team:['profile',()=>A.team()],settings:['profile',()=>A.settings()],plans:['profile',()=>A.plans()],notifs:['home',()=>A.notifs()]};
A.nav=k=>{haptic();if(UI.overlay)UI.overlay.close();closeMenu();if(TABS[k]){switchTab(k);sideRender(true);return;}const g=NAV_GO[k];if(!g)return;
  if(navKey()===k&&UI.stack.length===1)return;switchTab(g[0]);UI._instant=true;g[1]();UI._instant=false;sideRender(true);};
A.railFab=()=>{haptic();toggleMenu();};
let _sideSig='';
function sideRender(force){const el=$('#side');if(!el||!S)return;if(UI.bp==='m'||!UI.bp){if(el.innerHTML){el.innerHTML='';_sideSig='';}return;}
  const k=navKey(),pend=pendingCount(),todayN=unseen().length,exp=connectedCh().some(c=>S.channels[c].status==='expired');
  const sig=[UI.bp,k,pend,todayN,exp,S.products.length,S.user.shop,S.user.name,S.sub.left,S.sub.plan].join('|');if(!force&&sig===_sideSig)return;_sideSig=sig;
  el.innerHTML=UI.bp==='t'?railH(k,exp,todayN):sbarH(k,pend,todayN,exp);}
setInterval(()=>{sideRender();const tb=document.querySelector('.tb-item[data-tab="sales"]');if(tb&&S)tb.classList.toggle('dot',unseen().length>0);},300);
function railH(k,exp,un){const it=(key,l,i,dot)=>`<button class="ritem ${k===key?'on':''}" data-act="nav|${key}" aria-current="${k===key}"><span class="rp">${ic(i)}${dot?'<i class="rdot"></i>':''}</span><span>${l}</span></button>`;
  return `<div class="rail"><div class="rlogo">${LOGO.replace('logo-big','slogo')}</div><button class="rfab" data-act="railFab" aria-label="افزودن">${ic('plus')}</button>
  ${it('home','خانه','home')}${it('products','محصولات','box')}${it('sales','فروش‌ها','doc',un>0)}${it('reports','گزارش','chart')}${it('channels','کانال‌ها','link',exp)}
  <span class="grow"></span>${it('settings','تنظیمات','settings')}<button class="ravatar ${k==='profile'?'on':''}" data-act="nav|profile" aria-label="پروفایل">${meInitial()}</button></div>`;}
function sbarH(k,pend,todayN,exp){const acc=['profile','history','cats','strategies','team','plans'].includes(k);
  const it=(key,l,i,cnt,dot,cls='')=>`<button class="sitem ${cls} ${k===key?'on':''}" data-act="nav|${key}" aria-current="${k===key}">${ic(i)}<span class="grow">${l}</span>${dot?'<i class="sdot"></i>':''}${cnt?`<span class="scnt num">${fa(cnt)}</span>`:''}</button>`;
  return `<div class="sbar"><div class="sbrand">${LOGO.replace('logo-big','slogo')}<b>الان</b></div>
  ${it('home','خانه','home')}${it('products','محصولات','box')}${it('sales','فروش‌ها','doc',todayN,false,todayN?'pend':'')}${it('reports','گزارش','chart')}${it('channels','کانال‌ها','link',0,exp)}${pend?it('send','ارسال تغییرات','up',pend,false,'pend'):''}
  <span class="grow"></span>${it('settings','تنظیمات','settings')}
  <button class="suser ${acc?'on':''}" data-act="nav|profile" aria-current="${acc}"><span class="avatar sm">${meInitial()}</span><span class="grow"><b>${esc(S.user.name)}</b><span>${esc(S.user.shop)}</span></span>${ic('chevL')}</button></div>`;}

/* ---------- top bars ---------- */
function wideHdr(title,sub,btns=[],o={}){const bell=`<button class="gbtn" data-act="notifs" aria-label="اعلان‌ها">${ic('bell')}${unread()?'<i class="badge"></i>':''}</button>`;
  const own=btns.filter(([i])=>i!=='bell'&&(UI.bp==='t'||i!=='plus'));
  const head=`<div class="wt"><h1>${title}</h1>${sub?`<span>${sub}</span>`:''}</div>`;
  if(UI.bp==='t')return `<div class="whdr">${head}<span class="grow"></span>${own.map(([i,a,bd])=>`<button class="gbtn" data-act="${a}">${ic(i)}${bd?'<i class="badge"></i>':''}</button>`).join('')}${bell}</div>`;
  return `<div class="whdr d">${head}${o.noSearch?'':`<label class="dsearch">${ic('search')}<input data-on="gsearch" placeholder="جستجوی محصول، کد کالا یا بارکد" enterkeyhint="search"><kbd>⌘K</kbd></label>`}<span class="grow"></span>
  ${own.map(([i,a,bd])=>`<button class="gbtn" data-act="${a}">${ic(i)}${bd?'<i class="badge"></i>':''}</button>`).join('')}<button class="btn sm primary" data-act="sale">${ic('bag')}ثبت فروش</button><button class="btn sm gray" data-act="addProduct">${ic('plus')}افزودن محصول</button>${bell}</div>`;}
ON.gsearch=(v,t,e)=>{if(!e||e.type!=='change')return;UI.pq=v.trim();UI.pcat=-1;UI.pstock=0;UI.pch='';switchTab('products');sideRender(true);};
document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){const i=$('.dsearch input');if(i){e.preventDefault();i.focus();}}});
const todayLine=()=>`${dayFull(Date.now())} ${dateStr(Date.now())} · سلام ${esc(S.user.name.split(' ')[0])}`;
const wch=(title,sub,right='')=>`<div class="wch"><div class="grow"><b>${title}</b>${sub?`<span>${sub}</span>`:''}</div>${right}</div>`;
const allLink=(act,l='همه')=>`<button class="link" data-act="${act}">${l}${ic('chevL')}</button>`;

/* ---------- shared wide blocks ---------- */
function homeKpis(td,yd){return kpiCard({tint:'blue',icon:'chart',label:'فروش امروز',val:td.rev,b:yd.rev})+kpiCard({tint:'violet',icon:'doc',label:'فروش امروز',val:td.n,b:yd.n,isMoney:false,unit:'فروش'})+kpiCard({tint:'green',icon:'up',label:'سود خالص',val:td.pr,b:yd.pr})+kpiCard({tint:'orange',icon:'tag',label:'میانگین هر فروش',val:td.avg,b:yd.avg});}
const vtogH=(cur,act)=>`<div class="vtog"><button class="${cur==='bar'?'on':''}" data-act="${act}|bar" aria-label="ستونی">${ic('chart')}</button><button class="${cur==='line'?'on':''}" data-act="${act}|line" aria-label="خطی">${ic('line')}</button></div>`;
function salesHead(){return `<div class="tr th"><span>شماره</span><span>کالا</span><span>کانال</span><span>زمان</span><span>مبلغ</span><span>وضعیت</span></div>`;}
function salesRowsT(list){return list.map(s=>{const c=SCH[s.channel]||SCH.other;const p=P_(s.items[0].pid);const v=p&&V_(p,s.items[0].vid);const done=s.status==='done';
  const sub=[v&&v.opts.length?esc(vLabel(v)):'',s.items.length>1?'+'+fa(s.items.length-1)+' کالا':''].filter(Boolean).join(' · ');
  const nw=isNew(s);
  return `<button class="tr ${nw?'tnew':''}" data-act="saleDetail|${s.id}"><span class="muted num">${nw?'<i class="ndot"></i>':''}${fa(s.no)}</span><span class="tcp">${thumbH(p,36)}<span class="grow"><b>${esc(p?p.name:'محصول حذف‌شده')}</b>${sub?`<small>${sub}</small>`:''}</span></span><span class="tch">${chB(s.channel,24)}${c.name}</span><span class="muted num">${sod(s.t)===sod(Date.now())||UI._grp?timeStr(s.t):dateStr(s.t)+' · '+timeStr(s.t)}</span><span class="num ${done?'':'strike'}"><b>${money(saleTotal(s))}</b></span><span>${!done?'<span class="spill err">لغوشده</span>':nw?'<span class="spill acc">تازه</span>':'<span class="spill ok">ثبت‌شده</span>'}</span></button>`;}).join('');}
function lowListH(low,n=4){return low.length?`<div class="list flush">${low.slice(0,n).map(({p,v})=>`<button class="li" data-act="product|${p.id}">${thumbH(p,40)}<div class="grow"><div class="t1">${esc(p.name)}</div><div class="t2">${esc(vLabel(v))}</div></div>${stBadge(v.stock)}</button>`).join('')}</div>`:`<div class="wnote">${ic('checkc')}موجودی همه کالاها کافی است.</div>`;}
function bestH(days=30,n=4){const since=sod(Date.now())-(days-1)*DAY,byP={};S.sales.forEach(s=>{if(s.status!=='done'||s.t<since)return;s.items.forEach(i=>{const o=byP[i.pid]=byP[i.pid]||{q:0,r:0};o.q+=i.qty;o.r+=i.qty*i.price;});});
  const tops=Object.entries(byP).sort((a,b)=>b[1].q-a[1].q).slice(0,n);
  return tops.length?`<div class="list flush">${tops.map(([pid,o],i)=>{const p=P_(pid);return `<button class="li" data-act="product|${pid}"><span class="rank ${i===0?'r1':''}">${fa(i+1)}</span>${thumbH(p,40)}<div class="grow"><div class="t1">${esc(p?p.name:'محصول حذف‌شده')}</div><div class="t2">${fa(o.q)} عدد</div></div><span class="val num">${short(o.r)}</span></button>`;}).join('')}</div>`:`<div class="wnote">${ic('chart')}در این بازه فروشی نبود.</div>`;}
function shareH(from){const inR=S.sales.filter(s=>s.t>=from&&s.status==='done');const tot=inR.reduce((a,s)=>a+saleTotal(s),0);const by={};inR.forEach(s=>by[s.channel]=(by[s.channel]||0)+saleTotal(s));
  const chs=Object.entries(by).sort((a,b)=>b[1]-a[1]);if(!chs.length)return `<div class="wnote">${ic('chart')}هنوز فروشی نیست.</div>`;const mx=chs[0][1];
  return `<div class="shares">${chs.map(([c,v])=>{const p=Math.round(v/tot*100);return `<div class="chrow">${chB(c,32)}<div class="grow"><div class="row" style="gap:6px"><span class="grow">${(SCH[c]||SCH.other).name}</span><b class="num">${fa(p)}٪</b></div><div class="track"><i style="width:${Math.max(3,Math.round(v/mx*100))}%;background:${CHC[c]||'var(--accent)'}"></i></div></div></div>`;}).join('')}</div>`;}
function pendCardH(pend){const chs=[...new Set(pend.flatMap(x=>x.ch.map(c=>c.cid)))];const exp=chs.filter(c=>S.channels[c]&&S.channels[c].status==='expired');
  if(!pend.length)return `<div class="wcard w340">${wch('همگام‌سازی','همه کانال‌ها به‌روزند')}<div class="list flush">${connectedCh().map(c=>{const st=S.channels[c];const bad=st.status==='expired';return `<button class="li" data-act="channel|${c}">${chB(c,34)}<div class="grow"><div class="t1">${OCH[c].name}</div><div class="t2">${bad?'<span style="color:var(--red)">اتصال منقضی شده</span>':'آخرین ارسال '+ago(st.last)}</div></div>${bad?'<span class="spill err">اتصال</span>':`<span class="st ok">${ic('checkc')}</span>`}</button>`;}).join('')}</div></div>`;
  return `<div class="wcard w340">${wch('منتظر ارسال',`${fa(pend.length)} محصول · ${fa(chs.length)} کانال`)}<div class="list flush">${pend.slice(0,3).map(({p,ch})=>`<button class="li" data-act="product|${p.id}">${thumbH(p,40)}<div class="grow"><div class="t1">${esc(p.name)}</div><div class="t2 num">${changeText(ch[0])}${ch.length>1?` · ${fa(ch.length-1)} تغییر دیگر`:''}</div></div></button>`).join('')}</div>
  ${exp.map(c=>`<button class="wwarn" data-act="reconnect|${c}">${chB(c,22)}<span class="grow">اتصال ${OCH[c].name} منقضی شده</span><b>وصل شوید</b></button>`).join('')}<button class="btn primary" data-act="send">${ic('send')}ارسال به کانال‌ها</button></div>`;}
function activityH(){const icn={err:'alert',warn:'box',ok:'checkc',info:'crown'},tn={err:'red',warn:'orange',ok:'green',info:'blue'};
  const ev=[...S.sales.slice(0,6).map(s=>{const p=P_(s.items[0].pid);const c=SCH[s.channel]||SCH.other;return {t:s.status==='done'?s.t:(s.cancelledAt||s.t),h:`<button class="li" data-act="saleDetail|${s.id}">${chB(s.channel,34)}<div class="grow"><div class="t1">${s.status==='done'?'فروش تازه · '+c.name:'فروش لغو شد · '+c.name}</div><div class="t2">${short(saleTotal(s))} تومان · ${ago(s.status==='done'?s.t:(s.cancelledAt||s.t))}</div></div></button>`};}),
    ...S.notifs.slice(0,6).map(n=>({t:n.t,h:`<button class="li" data-act="nopen|${n.id}"><span class="kic k-${tn[n.type]||'blue'}">${ic(icn[n.type]||'bell')}</span><div class="grow"><div class="t1" ${n.read?'':'style="font-weight:600"'}>${n.title}</div><div class="t2">${ago(n.t)}</div></div></button>`}))].sort((a,b)=>b.t-a.t).slice(0,6);
  return ev.map(e=>e.h).join('');}

/* ---------- HOME ---------- */
function homeWide(){
  const now=Date.now(),t0=sod(now);const td=sumRange(t0,now+1),yd=sumRange(t0-DAY,t0),w7=sumRange(t0-6*DAY,now+1),p7=sumRange(t0-13*DAY,t0-6*DAY);
  const pend=pendingAll(),low=lowStock(),vals=series(7,UI.hm),d=desk(),xl=false;
  const mk={rev:['فروش',toman(w7.rev),w7.rev,p7.rev],orders:['فروش‌ها',fa(w7.n)+' فروش',w7.n,p7.n],profit:['سود خالص',toman(w7.pr),w7.pr,p7.pr],avg:['میانگین هر فروش',toman(w7.avg),w7.avg,p7.avg]}[UI.hm];
  const chart=`<div class="wcard">${wch(mk[0]+' · ۷ روز',`${mk[1]} · ${delta(mk[2],mk[3],'از هفته قبل')}`,vtogH(UI.ht,'ht'))}${vals.some(v=>v)?chartH(vals,{type:UI.ht,hi:6,labels:dayLabels(7),metric:UI.hm,wide:true,h:d?220:200}):`<div class="wnote">${ic('chart')}در ۷ روز اخیر فروشی ثبت نشده.</div>`}</div>`;
  const lowC=`<div class="wcard">${wch('موجودی کم',low.length?fa(low.length)+' تنوع':'',low.length?allLink('lowStock'):'')}${lowListH(low)}${low.length&&!d?`<button class="btn gray" data-act="stock">${ic('down')}به‌روزرسانی موجودی</button>`:''}</div>`;
  const un=unseen();const strip=un.length?`<button class="nstrip" data-act="newOrders"><span class="nni">${ic('bell')}</span><span class="grow"><b>${fa(un.length)} فروش تازه</b><span>${unseenChannels().map(c=>(SCH[c]||SCH.other).name).join('، ')} · هنوز بازشان نکرده‌اید</span></span><span class="chbs">${unseenChannels().slice(0,4).map(c=>chB(c,26)).join('')}</span><span class="link">دیدن فروش‌ها${ic('chevL')}</span></button>`:'';
  const kp=`${strip}<div class="kgrid k4">${homeKpis(td,yd)}</div>`;
  if(!d){const tiles=`<div class="atiles">${[['bag','ثبت فروش','sale','green'],['box','محصول جدید','addProduct','blue'],['scan','اسکن بارکد','scan','violet'],['spark','دستیار','ai','pink']].map(([i,l,a,t])=>`<button class="atile k-${t}" data-act="${a}"><span class="c">${ic(i)}</span><b>${l}</b></button>`).join('')}</div>`;
    const recent=S.sales.slice(0,4);
    return `<div class="wpage"><div class="wcol">${wideHdr('خانه',todayLine())}<div class="scroll"><div class="wwrap stagger">${kp}${tiles}${chart}<div class="wrow eq">${pendCardH(pend).replace('wcard w340','wcard')}${lowC}</div>
      <div class="wcard">${wch('فروش‌های اخیر',`امروز · ${fa(td.n)} فروش`,allLink('sales'))}<div class="list flush">${recent.length?recent.map(saleRow).join(''):emptyV('bag','هنوز فروشی ثبت نشده','اولین فروش را ثبت کنید.','ثبت فروش','sale')}</div></div></div></div></div></div>`;}
  const recent=S.sales.slice(0,6);
  return `<div class="wpage"><div class="wsplit"><div class="wcol">${wideHdr('خانه',todayLine())}<div class="scroll"><div class="wwrap stagger">${kp}
    <div class="wrow">${chart}${pendCardH(pend)}</div>
    <div class="wcard">${wch('فروش‌های اخیر',`امروز · ${fa(td.n)} فروش${un.length?` · <b style="display:inline;font-size:13px;color:var(--accent)">${fa(un.length)} تازه</b>`:''}`,allLink('sales','همه فروش‌ها'))}${recent.length?`<div class="tbl stbl">${salesHead()}${salesRowsT(recent)}</div>`:emptyV('bag','هنوز فروشی ثبت نشده','اولین فروش را ثبت کنید.','ثبت فروش','sale')}</div>
    <div class="wrow">${xl?'':lowC}<div class="wcard">${wch('پرفروش‌ها','۳۰ روز اخیر')}${bestH(30,4)}</div><div class="wcard">${wch('سهم کانال‌ها','۷ روز اخیر')}${shareH(t0-6*DAY)}</div></div>
  </div></div></div>${xl?`<aside class="wrail">${wch('فعالیت‌ها','امروز · زنده')}<div class="list flush">${activityH()}</div><div class="hr" style="margin:10px 0"></div>${wch('موجودی کم',low.length?fa(low.length)+' تنوع نیاز به شارژ دارد':'',low.length?allLink('lowStock'):'')}${lowListH(low,4)}${low.length?`<button class="btn gray" data-act="stock" style="margin-top:8px">${ic('down')}به‌روزرسانی موجودی</button>`:''}</aside>`:''}</div></div>`;
}
homeWide.after=el=>kpiCount(el);

/* ---------- PRODUCTS ---------- */
function productsWide(){const nf=(UI.pstock?1:0)+(UI.pch?1:0);const tv=S.products.reduce((a,p)=>a+p.variants.length,0);
  return `<div class="wpage"><div class="wcol">${wideHdr('محصولات',`${fa(S.products.length)} محصول · ${fa(tv)} تنوع`,[['scan','scan'],['plus','addProduct']],{noSearch:true})}
  <div class="wtool"><label class="search">${ic('search')}<input data-on="psearch" placeholder="نام، کد کالا یا بارکد" value="${esc(UI.pq)}" enterkeyhint="search">${UI.pq?`<button data-act="pclear" aria-label="پاک کردن">${ic('x')}</button>`:''}</label><span class="grow"></span>
    <button class="chip" data-act="psortSheet">${ic('chevD')}${SORTS[UI.psort]}</button><button class="chip ${nf?'on':''}" data-act="pfilter">${ic('filter')}فیلتر${nf?' · '+fa(nf):''}</button>
    <div class="vtog"><button class="${UI.pview==='merged'?'on':''}" data-act="pview|merged" aria-label="محصول‌ها">${ic('stack')}</button><button class="${UI.pview==='variants'?'on':''}" data-act="pview|variants" aria-label="تنوع‌ها">${ic('list')}</button></div></div>
  <div class="utabs wtabs"><button class="${UI.pcat<0?'on':''}" data-act="pcat|-1">همه</button>${S.cats.map((c,i)=>`<button class="${UI.pcat===i?'on':''}" data-act="pcat|${i}">${esc(c.name)}</button>`).join('')}</div>
  <div class="scroll" id="plist">${plistH()}</div></div></div>`;}
function plistWide(ps,pend){const low=S.settings.low;
  const chs=p=>[...connectedCh().filter(c=>p.ch[c]&&p.ch[c].on),'store'].map(c=>chB(c,24)).join('');
  if(UI.pview==='variants')return `<div class="wcard tblcard"><div class="tbl vtbl"><div class="tr th"><span>کالا</span><span>کد کالا (SKU)</span><span>بارکد</span><span>قیمت</span><span>موجودی</span></div>${ps.flatMap(p=>p.variants.map(v=>`<button class="tr" data-act="product|${p.id}"><span class="tcp">${thumbH(p,36)}<span class="grow"><b>${esc(p.name)}</b><small>${esc(vLabel(v))}</small></span></span><span class="ltr muted" style="text-align:right">${esc(v.sku)}</span><span class="num muted">${fa(v.barcode)}</span><span class="num">${money(p.price)}</span><span>${stBadge(v.stock)}</span></button>`)).join('')}</div></div>`;
  return `<div class="wcard tblcard"><div class="tbl ptbl"><div class="tr th"><span>محصول</span><span>تنوع</span><span>موجودی</span><span>قیمت</span><span>کانال‌ها</span><span>وضعیت</span></div>${ps.map(p=>{const ts=totalStock(p);const out=p.variants.filter(v=>v.stock<=0).length;
    const st=pend.has(p.id)?'<span class="spill acc">ارسال‌نشده</span>':ts<=0?'<span class="spill err">ناموجود</span>':out?`<span class="spill warn">${fa(out)} تنوع تمام</span>`:ts<=low?'<span class="spill warn">رو به اتمام</span>':'<span class="spill ok">موجود</span>';
    return `<button class="tr" data-act="product|${p.id}"><span class="tcp">${thumbH(p,44)}<span class="grow"><b>${esc(p.name)}</b><small>${esc(catName(p.cat))}</small></span></span><span class="num">${fa(p.variants.length)}</span><span class="num">${fa(ts)} عدد</span><span class="num"><b>${money(p.price)}</b></span><span class="tbadges">${chs(p)}</span><span>${st}</span></button>`;}).join('')}</div></div>`;}

/* ---------- PRODUCT DETAIL ---------- */
const _ProductScreen=ProductScreen;
ProductScreen=function ProductScreen(params){const p=P_(params.pid);if(!wide()||!p)return _ProductScreen(params);const pid=p.id;
  UI.vsel=UI.vsel||{};let v=V_(p,UI.vsel[pid])||p.variants[0];UI.vsel[pid]=v.id;const chg=changesFor(p);const multi=p.variants.length>1;
  const subl=p.attrs.length?p.attrs.map(a=>`${fa(a.values.length)} ${esc(a.name)}`).join('، '):'بدون تنوع';
  const stl={off:'<span class="spill neu">وصل نیست</span>',fail:'<span class="spill err">ارسال نشد</span>',pending:'<span class="spill acc">ارسال‌نشده</span>',ok:'<span class="spill ok">به‌روز</span>'};
  const rows=Object.keys(OCH).map(cid=>{const conn=S.channels[cid]&&S.channels[cid].connected;const st=conn?chStatus(p,cid):'off';const on=conn&&vOn(p,v,cid);
    return `<button class="tr" data-act="vChSheet|${pid}|${v.id}|${cid}"><span class="tch">${chB(cid,30)}${OCH[cid].name}</span><span class="num">${on?money(vPrice(p,v,cid)):'—'}</span><span class="num">${on?fa(vStock(p,v,cid))+' عدد':'—'}</span><span>${conn&&!on?'<span class="spill neu">فروخته نمی‌شود</span>':stl[st]}</span></button>`;}).join('')+
    `<button class="tr" data-act="editPrice|${pid}"><span class="tch">${chB('store',30)}حضوری و اینستاگرام</span><span class="num">${money(p.price)}</span><span class="num">${fa(v.stock)} عدد</span><span><span class="spill neu">دستی</span></span></button>`;
  const since=Date.now()-30*DAY,bv={};let tq=0,tr=0;S.sales.forEach(s=>{if(s.status!=='done'||s.t<since)return;s.items.forEach(i=>{if(i.pid!==pid)return;const o=bv[i.vid]=bv[i.vid]||{q:0,r:0};o.q+=i.qty;o.r+=i.qty*i.price;tq+=i.qty;tr+=i.qty*i.price;});});
  const tops=Object.entries(bv).filter(([vid])=>V_(p,vid)).sort((x,y)=>y[1].q-x[1].q).slice(0,3);
  return `<div class="wpage"><div class="wcol"><div class="wnav"><button class="gbtn" data-act="back" aria-label="بازگشت">${ic('chevR')}</button><div class="wt"><span class="crumb">محصولات · ${esc(catName(p.cat))}</span><h1>${esc(p.name)}</h1></div><span class="grow"></span>
    ${chg.length?`<button class="btn sm primary" data-act="send|${pid}">${ic('up')}ارسال به کانال‌ها<span class="bcount num">${fa(chg.length)}</span></button>`:''}<button class="gbtn" data-act="pmore|${pid}" aria-label="بیشتر">${ic('dots')}</button></div>
  <div class="scroll"><div class="wwrap"><div class="pdgrid">
    <div class="wcard pdcard"><div class="pdtop"><div class="pimg">${p.img?`<img src="${p.img}" alt="">`:`<div class="noimg">${ic('image')}</div>`}</div><div class="grow"><div class="muted small">${esc(catName(p.cat))}</div><h2 class="ptitle">${esc(p.name)}</h2><div class="muted small">${subl}</div><div class="pprice num" style="margin-top:6px">${toman(p.price)}</div></div></div>
      ${varPicker(p,v)}
      <div class="list flush">${li({title:'کد کالا (SKU)',val:`<span class="ltr">${esc(v.sku)}</span>`,act:'variants|'+pid})}${li({title:'بارکد',val:`<span class="num">${fa(v.barcode)}</span>`,act:`vBarcode|${pid}|${v.id}`})}${li({title:'موجودی انبار',val:`<span class="num" ${v.stock<=0?'style="color:var(--red)"':''}>${v.stock<=0?'تمام شد':fa(v.stock)+' عدد'}</span>`,act:`vStockSheet|${pid}|${v.id}`})}</div></div>
    <div class="pdside">
      <div class="wcard">${wch('قیمت و موجودی در کانال‌ها',multi?'تنوع '+esc(v.opts.join('، ')):'')}<div class="tbl chtbl"><div class="tr th"><span>کانال</span><span>قیمت (تومان)</span><span>موجودی</span><span>وضعیت</span></div>${rows}</div></div>
      ${chg.length?`<div class="pinfo">${ic('alert')}<div class="grow"><b>${fa(chg.length)} تغییر هنوز ارسال نشده</b><span>${chg.slice(0,3).map(changeText).join('، ')}${chg.length>3?' و…':''}</span></div><button class="btn sm primary" data-act="send|${pid}">ارسال</button></div>`:''}
      <div class="wcard">${wch(multi?'پرفروش‌ترین تنوع‌ها':'فروش',`۳۰ روز اخیر${tq?` · ${fa(tq)} عدد · ${short(tr)} تومان`:''}`)}${tops.length?`<div class="list flush">${tops.map(([vid,o],i)=>{const vv=V_(p,vid);return `<button class="li" data-act="vselTop|${pid}|${vid}"><span class="rank ${i===0?'r1':''}">${fa(i+1)}</span>${thumbH(p,40)}<div class="grow"><div class="t1">${esc(vv.opts.length?vv.opts.join('، '):p.name)}</div><div class="t2">${fa(o.q)} عدد</div></div><span class="val num">${short(o.r)}</span></button>`;}).join('')}</div>`:`<div class="wnote">${ic('chart')}در ۳۰ روز اخیر فروشی نداشته.</div>`}</div>
    </div></div></div></div></div></div>`;};
ProductScreen.after=_ProductScreen.after;

/* ---------- REPORTS ---------- */
function reportsWide(){const days=[1,7,30][UI.rp],now=Date.now(),from=sod(now)-(days-1)*DAY,pf=from-days*DAY;const cur=sumRange(from,now+1),prev=sumRange(pf,from);
  const cd=days===1?7:days;const vals=series(cd,UI.rm);const lab=['امروز','۷ روز اخیر','۳۰ روز اخیر'][UI.rp];const d=desk();const recent=S.sales.filter(s=>s.t>=from).slice(0,d?6:4);
  const head=`<div class="wcard rhead"><div class="muted small">فروش ${lab}</div><div class="bignum num"><span data-count="${cur.rev}" data-sc="1">${money(cur.rev)}</span><small>تومان</small></div><div class="small" style="font-weight:600">${delta(cur.rev,prev.rev,days===1?'نسبت به دیروز':'نسبت به دوره قبل')}</div></div>`;
  const k=kpiCard({tint:'violet',icon:'doc',label:'فروش',val:cur.n,b:prev.n,isMoney:false,unit:'فروش'})+kpiCard({tint:'orange',icon:'tag',label:'میانگین هر فروش',val:cur.avg,b:prev.avg})+kpiCard({tint:'teal',icon:'box',label:'کالای فروخته‌شده',val:cur.q,b:prev.q,isMoney:false,unit:'عدد'})+kpiCard({tint:'red',icon:'xc',label:'لغوشده',val:cur.c,isMoney:false,unit:'فروش',act:'salesCancelled'});
  const chart=`<div class="wcard">${wch(UI.rm==='rev'?'مبلغ فروش':'تعداد فروش',lab,`<div style="width:180px">${seg(['مبلغ','تعداد'],UI.rm==='rev'?0:1,'rm')}</div>${vtogH(UI.rt,'rt')}`)}${chartH(vals,{type:UI.rt,hi:cd-1,labels:dayLabels(cd),metric:UI.rm==='rev'?'rev':'orders',wide:true,h:d?230:200})}</div>`;
  const share=`<div class="wcard">${wch('سهم کانال‌ها',lab)}${shareH(from)}</div>`,best=`<div class="wcard">${wch('پرفروش‌ها',lab)}${bestH(days,5)}</div>`;
  const sales=`<div class="wcard">${wch('فروش‌ها',lab,allLink('sales','همه فروش‌ها'))}${d?`<div class="tbl stbl">${salesHead()}${salesRowsT(recent)}</div>`:`<div class="list flush">${recent.map(saleRow).join('')}</div>`}</div>`;
  return `<div class="wpage"><div class="wcol">${wideHdr('گزارش',`فروش ${lab}`,[['list','sales',unseen().length>0]])}<div class="wtool">${chipsRow(['امروز','۷ روز','۳۰ روز'],UI.rp,'rp')}</div><div class="scroll"><div class="wwrap stagger">
    ${cur.n||cur.c?`<div class="rgrid">${head}${k}</div>${chart}<div class="wrow">${share}${best}</div>${sales}`
    :`<div class="wcard">${emptyV('chart','در این بازه فروشی نبود',days===1?'اولین فروش امروز را ثبت کنید.':'بازه دیگری را انتخاب کنید.',days===1?'ثبت فروش':null,'sale')}</div>`}
  </div></div></div></div>`;}
reportsWide.after=el=>kpiCount(el);

/* ---------- SALES LIST (desktop table) ---------- */
function salesTblH(l){const g={};l.forEach(s=>{const d=sod(s.t);(g[d]=g[d]||[]).push(s);});
  return `<div class="wcard tblcard"><div class="tbl stbl">${salesHead()}${Object.entries(g).sort((a,b)=>b[0]-a[0]).map(([d,ss])=>{d=+d;const lbl=d===sod(Date.now())?'امروز':d===sod(Date.now()-DAY)?'دیروز':`${dayFull(d)} ${dateStr(d)}`;const tot=ss.filter(s=>s.status==='done').reduce((a,s)=>a+saleTotal(s),0);
    UI._grp=true;const rows=salesRowsT(ss);UI._grp=false;return `<div class="tr dayrow"><span>${lbl} · ${fa(ss.length)} فروش</span><span class="num">${toman(tot)}</span></div>${rows}`;}).join('')}</div></div>`;}
const _SalesScreen=SalesScreen;
SalesScreen=function SalesScreen(p){if(!desk())return _SalesScreen(p);
  return `<div class="wpage"><div class="wcol">${navBar('فروش‌ها',{trail:'plus',trailAct:'sale'})}<div class="wtool"><label class="search">${ic('search')}<input data-on="sq2" placeholder="شماره فروش، کالا یا خریدار" value="${esc(UI.sq2)}"></label>${chipsRow(sfLabels(),UI.sf,'sf')}</div><div class="scroll" id="sll">${salesListH()}</div></div></div>`;};

/* ---------- RECORD SALE: desktop point-of-sale with a cart panel ---------- */
function posCartH(){const c=S.cart,n=cartN();
  const head=`<div class="pch"><div class="grow"><b>سبد فروش</b><span>${n?fa(n)+' کالا':'خالی'}</span></div>${n?`<button class="gbtn" data-act="cartClear" aria-label="خالی کردن سبد">${ic('trash')}</button>`:''}</div>`;
  if(!n)return head+`<div class="pce">${ic('bag')}<b>سبد خالی است</b><span>روی کالاها بزنید تا به سبد اضافه شوند.</span></div>`;
  return head+`<div class="pcs"><div class="lbl" style="margin-top:2px">کجا فروختید؟</div><div class="chips wrap">${manualCh().map((k,i)=>`<button class="chip ${c.channel===k?'on':''}" data-act="cartCh|${i}">${chB(k,20)}${SCH[k].name}</button>`).join('')}</div>
    <div class="list flush" style="margin-top:10px">${c.items.map((i,k)=>{const p=P_(i.pid),v=V_(p,i.vid);return `<div class="li">${thumbH(p,44)}<div class="grow"><div class="t1">${esc(p.name)}</div><div class="t2">${v.opts.length?esc(vLabel(v))+' · ':''}<span class="num">${money(i.price*i.qty)}</span></div></div>${stepper(i.qty,`cartQ|${k}|-1`,`cartQ|${k}|1`)}</div>`;}).join('')}</div>
    <div class="lbl">خریدار <span class="muted small">(اختیاری)</span></div><input class="input" data-on="cartBuyer" placeholder="نام یا شماره موبایل" value="${esc(c.buyer)}">
    <div class="row" style="gap:10px;margin-top:4px"><div class="grow"><div class="lbl">تخفیف</div><input class="input num" inputmode="numeric" data-on="cartAmt|discount" placeholder="۰" value="${c.discount?money(c.discount):''}"></div><div class="grow"><div class="lbl">هزینه ارسال</div><input class="input num" inputmode="numeric" data-on="cartAmt|extra" placeholder="۰" value="${c.extra?money(c.extra):''}"></div></div></div>
  <div class="pcf"><div id="csum">${cartSumH()}</div><button class="btn primary" data-act="cartDone" id="cdone">ثبت فروش · <span class="num">${money(cartTotal())}</span></button></div>`;}
const _SaleScreen=SaleScreen;
SaleScreen=function SaleScreen(p){if(!desk())return _SaleScreen(p);
  return `<div class="wpage pos"><div class="wsplit"><div class="wcol">${navBar('ثبت فروش',{trail:'scan',trailAct:'scan'})}<div class="wtool"><label class="search">${ic('search')}<input data-on="sq3" placeholder="جستجوی کالا یا کد کالا" value="${esc(UI.sq3)}"></label>${chipsRow(['همه',...S.cats.map(c=>c.name)],UI.scat+1,'scat')}</div>
    <div class="scroll" id="pg">${pgridH()}</div></div><aside class="poscart">${posCartH()}</aside></div></div>`;};
SaleScreen.after=_SaleScreen.after;

/* ---------- PROFILE ---------- */
function profileWide(){const u=S.user,sub=S.sub,pl=PLANS.find(p=>p.id===sub.plan)||PLANS[1];const ending=sub.left<=5;const exp=connectedCh().filter(c=>S.channels[c].status==='expired').length;
  return `<div class="wpage"><div class="wcol">${wideHdr('پروفایل',esc(u.shop),[['settings','settings']])}<div class="scroll"><div class="wwrap"><div class="prgrid stagger">
    <div class="pcol"><div class="wcard prof"><span class="avatar">${meInitial()}</span><div><div style="font-weight:600;font-size:20px">${esc(u.name)}</div><div class="muted small">${esc(u.shop)}${u.phone?' · <span class="ltr">'+fa(u.phone)+'</span>':''}</div></div><button class="chip" data-act="editMe">${ic('pencil')}ویرایش</button></div>
      <button class="sub-card ${ending?'ending':''}" data-act="plans" style="width:100%;text-align:right"><div class="row"><span class="grow" style="font-size:13px;opacity:.85">اشتراک ${pl.name}</span>${ic('crown')}</div><div style="font-size:24px;font-weight:600;margin-top:6px">${fa(sub.left)} روز مانده</div><div class="bar"><i style="width:${Math.round(sub.left/sub.total*100)}%"></i></div><div class="row small"><span class="grow" style="opacity:.85">${ending?'به‌زودی تمام می‌شود':'همگام‌سازی همه کانال‌ها فعال است'}</span><span class="pill" style="background:#fff;color:#2930c7">${ending?'تمدید':'مدیریت'}</span></div></button></div>
    <div class="pcol"><div class="wcard">${wch('فروشگاه')}<div class="list flush">${li({badge:'web',title:'کانال‌های فروش',sub:exp?`<span style="color:var(--red)">${fa(exp)} کانال نیاز به اتصال دارد</span>`:'',val:fa(connectedCh().length)+' وصل',act:'channels'})}${li({icon:'tag',title:'قاعده‌های قیمت',val:fa(S.strategies.length),act:'strategies'})}${li({icon:'grid',title:'دسته‌بندی‌ها',val:fa(S.cats.length),act:'cats'})}${li({icon:'history',title:'تاریخچه تغییرات',val:fa(S.versions.length),act:'history'})}</div></div>
      <div class="wcard">${wch('حساب')}<div class="list flush">${li({icon:'users',title:'تیم',val:fa(S.team.length)+' نفر',act:'team'})}${li({icon:'bell',title:'اعلان‌ها',val:unread()?fa(unread())+' تازه':'',act:'notifs'})}${li({icon:'settings',title:'تنظیمات',act:'settings'})}<button class="li" data-act="logout"><span class="tile" style="color:var(--red)">${ic('logout')}</span><div class="grow t1" style="color:var(--red)">خروج</div></button></div></div></div>
  </div></div></div></div></div>`;}

/* ---------- wire the wide renderers into the tabs ---------- */
function salesWide(){const un=unseen().length,n=S.sales.filter(s=>s.status==='done'&&s.t>=sod(Date.now())).length;
  return `<div class="wpage"><div class="wcol">${wideHdr('فروش‌ها',`امروز ${fa(n)} فروش${un?' · '+fa(un)+' تازه':''}`,[['plus','sale']])}<div class="wtool"><label class="search">${ic('search')}<input data-on="sq2" placeholder="شماره فروش، کالا یا خریدار" value="${esc(UI.sq2)}"></label>${chipsRow(sfLabels(),UI.sf,'sf')}</div><div class="scroll" id="sll">${salesListH()}</div></div></div>`;}
const WIDE={home:homeWide,products:productsWide,sales:salesWide,reports:reportsWide,profile:profileWide};
Object.keys(WIDE).forEach(k=>{const m=TABS[k],w=WIDE[k];const f=p=>wide()?w(p):m(p);f.after=(el,p)=>{if(wide()){w.after&&w.after(el,p);}else m.after&&m.after(el,p);};TABS[k]=f;});

/* ---------- notifications panel (tablet and desktop) ---------- */
const _phoneNotifs=A.notifs;
A.notifs=()=>{if(!wide())return _phoneNotifs();openNotifPop();};
NAV_GO.notifs=[null,()=>A.notifs()];
function notifPopH(){const n=S.notifs,u=unread();const icn={err:'alert',warn:'box',ok:'checkc',info:'crown'},tn={err:'red',warn:'orange',ok:'green',info:'blue'};
  return `<div class="nph"><div class="grow"><b>اعلان‌ها</b><span>${u?fa(u)+' خوانده‌نشده':'همه خوانده شده'}</span></div>${u?`<button class="textbtn" data-act="npRead">خواندن همه</button>`:''}<button class="gbtn sm" data-act="npClose" aria-label="بستن">${ic('x')}</button></div>
  <div class="npl">${n.length?n.map(x=>`<button class="li" data-act="npOpen|${x.id}"><span class="kic k-${tn[x.type]||'blue'}">${ic(icn[x.type]||'bell')}</span><div class="grow"><div class="t1" ${x.read?'':'style="font-weight:600"'}>${x.title}</div><div class="t2">${x.body?x.body+' · ':''}${ago(x.t)}</div></div>${x.read?'':'<i class="udot"></i>'}</button>`).join(''):`<div class="wnote">${ic('checkc')}اعلانی ندارید.</div>`}</div>`;}
function openNotifPop(){if(UI.npop){closeNotifPop();return;}closeMenu();const sc=document.createElement('div');sc.className='npscrim';$('#dev').appendChild(sc);sc.addEventListener('click',closeNotifPop);
  const p=document.createElement('div');p.className='npop';p.setAttribute('role','dialog');p.setAttribute('aria-label','اعلان‌ها');p.innerHTML=notifPopH();$('#dev').appendChild(p);requestAnimationFrame(()=>p.classList.add('in'));UI.npop={sc,p};}
function closeNotifPop(){if(!UI.npop)return;const {sc,p}=UI.npop;UI.npop=null;p.classList.remove('in');setTimeout(()=>{sc.remove();p.remove();},250);}
const _closeMenu=closeMenu;closeMenu=function(){_closeMenu();closeNotifPop();};
A.npClose=()=>closeNotifPop();
A.npRead=()=>{S.notifs.forEach(n=>n.read=true);save();if(UI.npop)UI.npop.p.innerHTML=notifPopH();refresh();};
A.npOpen=id=>{const n=S.notifs.find(x=>x.id===id);if(!n)return;n.read=true;save();closeNotifPop();refresh();if(!n.act)return;const [a,arg]=n.act.split('|');
  if(a==='tab'){switchTab(arg);return;}if(a==='product')A.product(arg);else if(a==='channel'){switchTab('profile');A.channel(arg);}else if(a==='plans'){switchTab('profile');A.plans();}};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&UI.npop)closeNotifPop();});
