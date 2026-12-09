/* ===== v6 (Dec 9): report with any date range, a balanced layout and lost sales; product page variant bar + tidy tiles;
   KPI units at the bottom; quick actions in the main colour; a clearer stock count; categories as drill-down / columns;
   RTL list icons; the last add-product step in titled sections ===== */

/* ---------- RTL list icons: the dots sit on the right ---------- */
P.list='<path d="M15 6H4M15 12H4M15 18H4"/><circle cx="19.5" cy="6" r="1"/><circle cx="19.5" cy="12" r="1"/><circle cx="19.5" cy="18" r="1"/>';
P.listtree='<path d="M15 6H4M9.5 12H4M9.5 18H4"/><circle cx="19.5" cy="6" r="1"/><circle cx="14" cy="12" r="1"/><circle cx="14" cy="18" r="1"/>';

/* ---------- report: presets (۷ · ۳۰ · ۹۰ روز) + any Jalali از–تا range ---------- */
UI.rr=UI.rr||{p:String([7,30,90].includes(UI.rpd)?UI.rpd:30)};
{const _ro=rangeOf;rangeOf=function(r){if(r&&r.p==='90'){const t0=sod(Date.now());return [t0-89*DAY,t0+DAY];}return _ro(r);};}
{const _rl=rangeLabel;rangeLabel=function(r){return r&&r.p==='90'?'۹۰ روز اخیر':_rl(r);};}
{const _db=dpBody;dpBody=function(){let h=_db();const d=UI.dp;if(d&&d.key==='rr'&&!h.includes('dpPre|90'))h=h.replace(/(<button class="chip[^"]*" data-act="dpPre\|30">۳۰ روز<\/button>)/,`$1<button class="chip ${d.p==='90'?'on':''}" data-act="dpPre|90">۹۰ روز</button>`);return h;};}
/* charts can end on a day other than today (a past custom range): the tooltip reads data-end */
{const _cs=chartShow;chartShow=function(ch,i){_cs(ch,i);const e=+ch.dataset.end;if(!e)return;const n=ch.dataset.vals.split(',').length;i=Math.max(0,Math.min(n-1,i));const stp=+ch.dataset.step||1;const t=e-(n-1-i)*stp*DAY;
  const s=ch.querySelector('.tip small');if(s)s.innerHTML=stp>1?`${jLabel(t-(stp-1)*DAY)} تا ${jLabel(t)}`:`${t===sod(Date.now())?'امروز':dayFull(t)} ${dateStr(t)}`;};}
function rpR(){const r=UI.rr||{p:'30'};let [f,t]=rangeOf(r);const now=Date.now();
  if(r.p==='all'){const m=S.sales.reduce((a,s)=>Math.min(a,s.t),now);f=sod(m);}
  const live=t>now,len=t-f,end=live?now+1:t;const days=Math.max(1,Math.round(len/DAY));
  const pv=live?[f-len,end-len]:[f-len,f];const lbl=rangeLabel(r);
  const cmp=r.p==='today'?'نسبت به دیروز تا همین ساعت':r.p==='yesterday'?'نسبت به روز قبلش':days===1?'نسبت به روز قبلش':`نسبت به ${fa(days)} روز قبل${live?' تا همین ساعت':''}`;
  return {r,f,t,end,live,days,lbl,cmp,cur:sumRange(f,end),prev:sumRange(pv[0],pv[1])};}
const WDL=['ی','د','س','چ','پ','ج','ش'];
function rpSeries(R,metric){const end=sod(R.end-1);if(R.days===1){const vals=[],labels=[];const h=R.live?new Date(Date.now()).getHours():23;const H0=8,H1=Math.max(H0+2,Math.min(23,h+1));
    for(let x=H0;x<=H1;x++){const a=R.f+x*36e5,b=a+36e5;const ss=S.sales.filter(s=>s.status==='done'&&s.t>=a&&s.t<b);vals.push(metric==='orders'?ss.length:ss.reduce((q,s)=>q+saleTotal(s),0));labels.push(R.live&&x===h?'اکنون':(x-H0)%3===0?fa(x)+':۰۰':'');}
    return {vals,labels,step:1,hourly:true};}
  const step=R.days>120?7:1;const n=Math.ceil(R.days/step);const vals=Array(n).fill(0);
  S.sales.forEach(s=>{if(s.status!=='done'||s.t<R.f||s.t>=R.end)return;const k=n-1-Math.floor(Math.round((end-sod(s.t))/DAY)/step);if(k<0||k>=n)return;vals[k]+=metric==='orders'?1:saleTotal(s);});
  const every=Math.max(1,Math.ceil(n/6));const tOf=i=>end-(n-1-i)*step*DAY;
  const labels=vals.map((_,i)=>{const t=tOf(i);if(n<=7)return R.live&&i===n-1?'امروز':WDL[new Date(t).getDay()];if((n-1-i)%every)return '';const [,m,d]=jOf(t);return step>1||n>45?`${fa(d)} ${JM[m-1]}`:fa(d);});
  return {vals,labels,step,end};}
function rpCats(R){const by={};let tot=0;S.sales.forEach(s=>{if(s.status!=='done'||s.t<R.f||s.t>=R.end)return;s.items.forEach(i=>{const p=P_(i.pid);let c=p&&catById(p.cat);while(c&&c.parent)c=catById(c.parent);const k=c?c.id:'none';const r=i.qty*i.price;by[k]=(by[k]||0)+r;tot+=r;});});
  return Object.entries(by).sort((a,b)=>b[1]-a[1]).map(([k,v])=>({k,name:k==='none'?'بدون دسته':(catById(k)||{name:'—'}).name,v,p:tot?v/tot:0}));}
function rpWeek(R){const a=Array(7).fill(0);S.sales.forEach(s=>{if(s.status!=='done'||s.t<R.f||s.t>=R.end)return;a[(new Date(s.t).getDay()+1)%7]+=saleTotal(s);});return a;}
function rpTops(R){const byP={};S.sales.forEach(s=>{if(s.status!=='done'||s.t<R.f||s.t>=R.end)return;s.items.forEach(i=>{const o=byP[i.pid]=byP[i.pid]||{q:0,r:0};o.q+=i.qty;o.r+=i.qty*i.price;});});return Object.entries(byP).sort((a,b)=>b[1].r-a[1].r).slice(0,8);}

/* lost sales: cancelled orders, abandoned carts and failed payments (the last two come from the website: it is the only channel where the buyer pays in your own checkout) */
const LOST_NAMES=['سارا کریمی','محمد حسینی','نگار احمدی','علی رضایی','مریم موسوی','حسین نوری','زهرا صادقی','امیر جعفری','فاطمه کاظمی','رضا مرادی','الهام شریفی','کیان تهرانی'];
const FAIL_WHY=[['لغو توسط خریدار در درگاه','warn'],['زمان پرداخت تمام شد','warn'],['موجودی کارت کافی نبود','err'],['خطای درگاه پرداخت','err'],['رمز دوم اشتباه بود','err']];
const webOn=()=>!!(S.channels&&S.channels.web&&S.channels.web.connected);
function lostDay(d){const ps=S.products.filter(p=>p.variants.length);if(!ps.length)return {carts:[],fails:[]};const k=Math.round(d/DAY);let a=(k*2654435761)>>>0;
  const rnd=()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
  const mk=kind=>{const n=1+(rnd()<.35?1:0);const items=[];for(let i=0;i<n;i++){const p=ps[Math.floor(rnd()*ps.length)];const v=p.variants[Math.floor(rnd()*p.variants.length)];items.push({pid:p.id,vid:v.id,qty:1+(rnd()<.2?1:0),price:vBase(p,v)});}
    const t=d+(9+Math.floor(rnd()*14))*36e5+Math.floor(rnd()*60)*6e4;const named=kind==='fail'||rnd()<.6;const nm=LOST_NAMES[Math.floor(rnd()*LOST_NAMES.length)];
    const ph='09'+[1,3,9,0][Math.floor(rnd()*4)]+String(Math.floor(rnd()*1e8)).padStart(8,'0');
    return {id:kind+k+'_'+Math.floor(rnd()*1e6),t,items,cust:named?{name:nm,phone:ph}:null,stage:rnd()<.5?'cart':'checkout',why:FAIL_WHY[Math.floor(rnd()*FAIL_WHY.length)],gw:rnd()<.55?'زرین‌پال':'سامان'};};
  const nc=rnd()<.55?(rnd()<.3?2:1):0,nf=rnd()<.24?1:0;const carts=[],fails=[];for(let i=0;i<nc;i++)carts.push(mk('cart'));for(let i=0;i<nf;i++)fails.push(mk('fail'));return {carts,fails};}
function lostOf(R){const now=Date.now();const canc=S.sales.filter(s=>s.status!=='done'&&s.t>=R.f&&s.t<R.end);const carts=[],fails=[];
  if(webOn())for(let d=sod(R.f);d<R.end;d+=DAY){const x=lostDay(sod(d));x.carts.forEach(c=>{if(c.t>=R.f&&c.t<R.end&&c.t<now)carts.push(c);});x.fails.forEach(c=>{if(c.t>=R.f&&c.t<R.end&&c.t<now)fails.push(c);});}
  const sum=l=>l.reduce((a,x)=>a+x.items.reduce((b,i)=>b+i.qty*i.price,0),0);carts.sort((a,b)=>b.t-a.t);fails.sort((a,b)=>b.t-a.t);
  return {canc,cv:canc.reduce((a,s)=>a+saleTotal(s),0),carts,av:sum(carts),fails,fv:sum(fails)};}
const lostAmt=x=>x.items.reduce((b,i)=>b+i.qty*i.price,0);
const lostItems=x=>{const p=P_(x.items[0].pid);return `${esc(p?p.name:'کالا')}${x.items.length>1?` <span class="muted">و ${fa(x.items.length-1)} کالای دیگر</span>`:''}`;};
function lostCardH(R,d){const L=lostOf(R);const tot=L.cv+L.av+L.fv;
  const row=(act,cls,icon,t,sub,v)=>`<button class="lostr" data-act="${act}"><span class="kic k-${cls}">${ic(icon)}</span><span class="grow"><b>${t}</b><small>${sub}</small></span><span class="lv num">${short(v)}</span>${ic('chevL','chev')}</button>`;
  return `<div class="wcard lostc">${wch('سفارش‌هایی که به فروش نرسید',R.lbl)}<div class="lostsum"><b class="num">${short(tot)}</b><span>تومان در ${R.lbl}</span></div>
    <div class="lostl">${row('rpCanc','red','xc','سفارش لغوشده',`${fa(L.canc.length)} سفارش`,L.cv)}${row('lostList|cart','orange','bag','سبد خرید رها شده',webOn()?`${fa(L.carts.length)} سبد · وب‌سایت`:'وب‌سایت وصل نیست',L.av)}${row('lostList|fail','violet','card','پرداخت ناموفق',webOn()?`${fa(L.fails.length)} پرداخت · وب‌سایت`:'وب‌سایت وصل نیست',L.fv)}</div></div>`;}
A.rpCanc=()=>{UI.sst=2;UI.sr=UI.rr.p==='custom'?{...UI.rr}:{p:UI.rr.p};UI.sch=[];UI.sq2='';switchTab('sales');};
A.lostList=kind=>{const R=rpR();const L=lostOf(R);const cart=kind==='cart';const list=cart?L.carts:L.fails;
  sheet(cart?'سبدهای خرید رها شده':'پرداخت‌های ناموفق',()=>`<div class="pad lostsh"><div class="lsum"><b class="num">${fa(list.length)} ${cart?'سبد':'پرداخت'}</b><i class="bsep"></i><span class="num">${toman(cart?L.av:L.fv)}</span><span class="muted small">${R.lbl} · وب‌سایت</span></div>
    <p class="muted small lh m0">${cart?'خریدار کالا را به سبد اضافه کرده ولی پرداخت را شروع نکرده. خریدارهایی که وارد حساب شده‌اند با نام و موبایل نشان داده می‌شوند.':'خریدار به درگاه رفته ولی پرداخت انجام نشده. علت را درگاه پرداخت گزارش کرده است.'}</p>
    ${list.length?`<div class="list flush mt12">${list.map(x=>`<div class="li lostli"><span class="lav">${x.cust?esc(x.cust.name[0]):ic('user')}</span><div class="grow"><div class="t1">${x.cust?esc(x.cust.name):'مهمان'} ${cart?`<span class="spill ${x.stage==='checkout'?'warn':''}">${x.stage==='checkout'?'در مرحله پرداخت':'در سبد'}</span>`:`<span class="spill ${x.why[1]}">${x.why[0]}</span>`}</div><div class="t2">${lostItems(x)} · ${x.cust?`<span class="num ltr nw">${fa(x.cust.phone.replace(/(\d{4})(\d{3})(\d{4})/,'$1 $2 $3'))}</span> · `:''}${cart?'':esc(x.gw)+' · '}<span class="nw">${ago(x.t)}</span></div></div><span class="val num">${short(lostAmt(x))}</span></div>`).join('')}</div>`:emptyV(cart?'bag':'card',cart?'سبد رها شده‌ای نیست':'پرداخت ناموفقی نیست',`در ${R.lbl} چیزی ثبت نشده.`)}</div>`,{left:'بستن',tall:true});};

/* channel breakdown: donut + one row per channel (orders, amount, share); a row or a slice selects it */
function rpChH(R){const {tot,list}=chShares(R.f,R.end);if(!list.length)return `<div class="wnote">${ic('chart')}در این بازه سفارشی نبود.</div>`;
  const grp=pieGroup(list,6);const inG=new Set(grp.map(x=>x.c));const gOf=c=>inG.has(c)?c:'other';let sel=UI.pieSel.rep;if(sel&&!grp.some(x=>x.c===sel))sel=null;
  const g=sel&&grp.find(x=>x.c===sel);const [an,au]=amtParts(g?g.v:tot);
  const mid=g?`<div class="pc sel">${sel!=='other'?chB(sel,26):''}<b class="num">${an}</b><small>${au}</small><i></i><span class="num">${fa(g.n)} سفارش</span></div>`:`<div class="pc"><span class="pcl">کل سفارش‌ها</span><b class="num">${short(tot)}</b><span>تومان</span></div>`;
  const rows=list.map(x=>{const gc=gOf(x.c);const on=sel&&gc===sel;const col=PIEC[gc]||'#a8a8a8';const pc=Math.round(x.p*100);
    return `<button class="rpcr ${on?'on':sel?'dim':''}" data-act="rpCh|${gc}"><i class="rpdot" style="background:${col}"></i>${chB(x.c,30)}<span class="grow"><b>${(SCH[x.c]||SCH.other).name}</b><small class="num">${fa(x.n)} سفارش</small></span><span class="rpcv"><b class="num">${short(x.v)}</b><small class="num">${fa(pc)}٪</small></span><span class="rpcb"><i style="width:${Math.max(2,pc)}%;background:${col}"></i></span></button>`;}).join('');
  return `<div class="rpch ${sel?'has':''}"><div class="rpcd"><div class="pie"><div class="pwrap">${donutSvg(grp,200,11,sel,'rep')}${mid}</div></div><p class="phint">${ic('hand')}${sel?`<button class="link" data-act="rpOrders|${sel}">سفارش‌های ${sel==='other'?'دیگر کانال‌ها':(SCH[sel]||SCH.other).name}${ic('chevL')}</button>`:'روی هر کانال بزنید تا جدا ببینید'}</p></div><div class="rpcl">${rows}</div></div>`;}
A.rpCh=c=>{UI.pieSel.rep=UI.pieSel.rep===c?null:c;haptic();const el=$('.rpch');if(el&&el.isConnected){const n=document.createElement('div');n.innerHTML=rpChH(rpR());el.replaceWith(n.firstElementChild);}else refresh();};
{const _ps=A.pieSel;A.pieSel=(key,c,t)=>{if(key==='rep'&&$('.rpch'))return A.rpCh(c);return _ps(key,c,t);};}
A.rpOrders=c=>{const R=rpR();const {list}=chShares(R.f,R.end);const grp=pieGroup(list,6);const inG=new Set(grp.map(x=>x.c));
  UI.sch=c==='other'?list.map(x=>x.c).filter(x=>!inG.has(x)):[c];UI.sr=UI.rr.p==='custom'?{...UI.rr}:{p:UI.rr.p};UI.sst=0;UI.sq2='';switchTab('sales');};

const RPP=[['7','۷ روز'],['30','۳۰ روز'],['90','۹۰ روز']];
const rpChipsH=()=>{const p=UI.rr.p;const cust=!RPP.some(([k])=>k===p);return `<div class="chips rpchips">${RPP.map(([k,l])=>`<button class="chip ${p===k?'on':''}" data-act="rpP|${k}">${l}</button>`).join('')}<button class="chip fchip ${cust?'on':''}" data-act="range|rr">${ic('calendar')}<span>${cust?rangeLabel(UI.rr):'بازه دلخواه'}</span>${ic('chevD')}</button></div>`;};
A.rpP=k=>{UI.rr={p:k};UI.rpd=+k;haptic();refresh();};
A.rpdi=i=>A.rpP(RPP[+i]?RPP[+i][0]:'30');
function rpScreen(){const R=rpR();const d=wide(),dk=desk();const {cur,prev}=R;const sc=cmpScale(cur.rev);
  const head=`<div class="rhero"><span class="muted small">مبلغ سفارش‌ها · ${R.lbl}</span><div class="rbig"><b class="num">${cmpNum(cur.rev,sc)}</b><small>${cmpUnit(sc)}</small></div><div class="small rdel">${delta(cur.rev,prev.rev,R.cmp)}</div></div>`;
  const k=`<div class="kgrid ${d?'k4':''}">${kpiCard({tint:'green',icon:'up',label:'سود خالص',val:cur.pr,b:prev.pr})}${kpiCard({tint:'violet',icon:'doc',label:'تعداد سفارش',val:cur.n,b:prev.n,isMoney:false,unit:'سفارش'})}${kpiCard({tint:'orange',icon:'tag',label:'میانگین هر سفارش',val:cur.avg,b:prev.avg})}${kpiCard({tint:'teal',icon:'box',label:'کالای فروخته‌شده',val:cur.q,b:prev.q,isMoney:false,unit:'عدد'})}</div>`;
  const sr=rpSeries(R,UI.rm==='rev'?'rev':'orders');const ttl=sr.hourly?(UI.rm==='rev'?'مبلغ سفارش‌ها ساعت به ساعت':'تعداد سفارش ساعت به ساعت'):sr.step>1?(UI.rm==='rev'?'مبلغ سفارش‌ها هر هفته':'تعداد سفارش هر هفته'):(UI.rm==='rev'?'مبلغ سفارش‌ها هر روز':'تعداد سفارش هر روز');
  let ch=sr.vals.some(v=>v)?chartH(sr.vals,{type:'line',hi:R.live?sr.vals.length-1:-1,labels:sr.labels,metric:UI.rm==='rev'?'rev':'orders',wide:true,h:dk?230:d?210:180,step:sr.step}):`<div class="wnote">${ic('chart')}در ${R.lbl} سفارشی ثبت نشده.</div>`;
  if(!sr.hourly&&!R.live)ch=ch.replace('<div class="chart" ',`<div class="chart" data-end="${sr.end}" `);
  const chart=`<div class="wcard">${wch(ttl,R.lbl,`<div style="width:150px">${seg(['مبلغ','تعداد'],UI.rm==='rev'?0:1,'rm')}</div>`)}${ch}</div>`;
  const chs=`<div class="wcard">${wch('سفارش به تفکیک کانال',R.lbl)}${rpChH(R)}</div>`;
  const cb=rpCats(R);const cats=`<div class="wcard rpcat">${wch('سفارش به تفکیک دسته',R.lbl)}<div class="hbars">${cb.map(x=>`<div class="hb2"><div class="hbt"><span class="grow">${esc(x.name)}</span><b class="num">${fa(Math.round(x.p*100))}٪</b></div><div class="ht"><i style="width:${Math.max(3,Math.round(x.p*100))}%"></i></div><small class="num">${toman(x.v)}</small></div>`).join('')||`<div class="wnote">در این بازه سفارشی نبود.</div>`}</div></div>`;
  const wd=rpWeek(R);const wmx=Math.max(...wd,1);const wi=wd.indexOf(Math.max(...wd));const wdays=['شنبه','یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه'];
  const week=`<div class="wcard rpweek">${wch('روزهای پرفروش هفته',wd.some(v=>v)?`بیشترین سفارش: ${wdays[wi]}`:R.lbl)}<div class="wbars">${wd.map((v,i)=>`<div class="wb"><div class="wt"><i class="${i===wi&&v?'hi':''}" style="height:${Math.max(4,Math.round(v/wmx*100))}%"></i></div><span>${wdays[i][0]}</span></div>`).join('')}</div></div>`;
  const tops=rpTops(R);const best=`<div class="wcard">${wch('محصولات پرفروش',R.lbl+' · بر اساس مبلغ')}${tops.length?`<div class="list flush ${dk?'rpbest2':''}">${tops.map(([pid,o],i)=>{const p=P_(pid);return `<button class="li" data-act="product|${pid}"><span class="rank ${i===0?'r1':''}">${fa(i+1)}</span>${thumbH(p,40)}<div class="grow"><div class="t1">${esc(p?p.name:'محصول حذف‌شده')}</div><div class="t2">${fa(o.q)} عدد</div></div><span class="val num">${dk?toman(o.r):short(o.r)}</span></button>`;}).join('')}</div>`:`<div class="wnote">در این بازه سفارشی نبود.</div>`}</div>`;
  const lost=lostCardH(R,d);
  if(d)return `<div class="wpage"><div class="wcol">${wideHdr('گزارش',`سفارش‌ها و درآمد · ${R.lbl}`)}<div class="rbar">${rpChipsH()}</div><div class="scroll"><div class="wwrap stagger rp6 ${dk?'dk':'tb'}">
    <div class="wrow"><div class="wcard w340">${head}</div><div class="g2">${k}</div></div>${chart}${chs}<div class="rp3">${cats}${week}${lost}</div>${best}</div></div></div></div>`;
  return `${rootHdr('گزارش',[])}<div class="rchips">${rpChipsH()}</div><div class="scroll"><div class="rstack stagger rp6">${head}${k}${chart}${chs}${lost}${cats}${week}${best}</div></div>`;}
TABS.report=()=>rpScreen();TABS.report.after=el=>{kpiCount(el);};

/* ---------- phone dashboard: quick actions in the main colour, every label on two lines ---------- */
const QA6=[['bag','ثبت','سفارش','sale'],['box','محصول','جدید','addProduct'],['inbox','به‌روزرسانی','موجودی','stock'],['spark','دستیار','هوشمند','ai']];
const qa6H=()=>`<div class="qa qa6">${QA6.map(([i,a,b,act])=>`<button data-act="${act}"><span class="c">${ic(i)}</span><span class="ql">${a} <br>${b}</span></button>`).join('')}</div>`;
{const _hm=homeM;homeM=function(...a){const h=_hm(...a);const q=qaH();return h.includes(q)?h.replace(q,qa6H()):h;};}

/* ---------- product page (tablet + desktop): the variant picker is a bar at the top; everything under it follows the chosen variant ---------- */
const pdT=(k,val,unit,sub,act,cls='')=>`<button class="pdt ${cls}" data-act="${act}" title="${k}"><span class="k">${k}</span>${ic('chevL','chev')}<b class="v num">${val}</b><span class="s">${[unit?`<em>${unit}</em>`:'',sub].filter(Boolean).join('<i class="ddot"></i>')}</span></button>`;
pdTilesH=function(p,v){const multi=p.variants.length>1;const d=discBest(p);const tot=p.variants.reduce((a,x)=>a+Math.max(0,x.stock),0);const stCls=v.stock<=0?'red':isLow(p,v)?'orange':'';
  return `<div class="pdtiles2">
    ${pdT('قیمت پایه',money(vBase(p,v)),'تومان',[multi?'برای همین تنوع':'',curNote(p,v)].filter(Boolean).join(' · '),`editVPrice|${p.id}|${v.id}`)}
    ${pdT('موجودی انبار',v.stock<=0?'تمام شد':fa(v.stock),v.stock<=0?'':'عدد',multi?`${fa(tot)} عدد در کل محصول`:'',`stock|${p.id}`,stCls)}
    ${d?pdT('تخفیف',money(discApply(vBase(p,v),d)),'تومان',`${esc(discName(d))} · ${discWhenTxt(d)}`,`discEdit|${d.id}`,'disc'):pdT('تخفیف','افزودن','','روی همین محصول یا گروهی از محصولات',`discNew|${p.id}`,'add')}
    ${pdT('هشدار موجودی کم',fa(lowTh(p,v)),'عدد',p.low?'مخصوص این محصول':'پیش‌فرض فروشگاه',`lowSheet|${p.id}`)}</div>`;};
function vbarMenuH(p,v){return `<div class="pdvm">${p.attrs.map((a,i)=>`<div class="pdva"><span class="vl">${esc(a.name)}</span><div class="chips">${a.values.map(val=>{const ex=p.variants.find(x=>x.opts.every((o,k)=>k===i?o===val:o===v.opts[k]));const out=i===0?!p.variants.some(x=>x.opts[0]===val&&x.stock>0):(!ex||ex.stock<=0);const d=vDet(p,i,val);return `<button class="chip ${val===v.opts[i]?'on':''} ${out?'out':''}" data-act="vpick|${p.id}|${i}|${encodeURIComponent(val)}" ${out?'title="ناموجود"':''}>${isColorAttr(a)&&d?swH(d.hex):''}${esc(val)}</button>`;}).join('')}</div></div>`).join('')}</div>`;}
{const _ps=ProductScreen;ProductScreen=function ProductScreen(prm){let h=_ps(prm);const p=P_(prm.pid);if(!wide()||!p||p.variants.length<2)return h;
  const v=V_(p,UI.vsel&&UI.vsel[p.id])||p.variants[0];if(!p.attrs.length)return h;const menu=vbarMenuH(p,v);
  const i=h.indexOf('<div class="vtop">');if(i>=0){const j=h.indexOf('<div class="vslbl">',i);const k=j>=0?h.indexOf('</div></div>',j):-1;if(k>=0)h=h.slice(0,i)+h.slice(k+12);}
  const bar=`<div class="pdvbar"><div class="pdvh"><span class="pdvl">${ic('swap')}تنوع انتخاب‌شده</span><b class="pdvv">${esc(v.opts.join(' · '))}</b><span class="pdvn">قیمت، موجودی، کدها و کانال‌های این صفحه همه برای همین تنوع است</span></div>${menu}</div>`;
  return h.replace('<div class="pd2">',bar+'<div class="pd2">');};ProductScreen.after=_ps.after;}

/* ---------- stock count: three clear steps; each row shows what the system has, what you counted and the difference ---------- */
SUM.count=['شمارش','عدد شمرده‌شده را بنویسید؛ موجودی همان عدد می‌شود.','='];
const suCounted=()=>suItems().filter(id=>{const x=UI.su.vals[id];return x!==''&&x!=null;}).length;
const SUSTEPS=[['افزودن کالا','جستجو، اسکن یا انتخاب از فهرست'],['نوشتن شمارش','تعدادی که الان در انبار هست'],['بررسی و ثبت','موجودی همان عدد شمرده‌شده می‌شود']];
const suStepsH=()=>{const it=suItems().length,cn=suCounted(),ch=suChanges().length;const st=!it?1:!cn?2:3;
  return `<div class="sust6" data-sust>${SUSTEPS.map(([t,s],i)=>`<div class="ss ${i+1<st?'done':i+1===st?'on':''}"><span class="sn">${i+1<st?ic('check'):fa(i+1)}</span><span class="grow"><b>${t}</b><small>${s}</small></span></div>`).join('')}</div>`;};
const suDfH=(has,df)=>!has?'<i class="sud0">—</i>':df===0?`<i class="sud ok">${ic('check')}درست</i>`:`<i class="sud ${df>0?'up':'dn'}">${df>0?'+':'−'}${fa(Math.abs(df))}</i>`;
const suStat6=()=>{const ch=suChanges();const up=ch.reduce((a,c)=>a+Math.max(0,c.after-c.before),0),dn=ch.reduce((a,c)=>a+Math.max(0,c.before-c.after),0);
  return `<div class="sus6g"><div><span>در فهرست</span><b class="num">${fa(suItems().length)}</b></div><div><span>شمرده‌شده</span><b class="num">${fa(suCounted())}</b></div><div><span>تغییر</span><b class="num">${fa(ch.length)}</b></div></div>${ch.length?`<div class="sus6d">${up?`<span class="up num">+${fa(up)}</span>`:''}${dn?`<span class="dn num">−${fa(dn)}</span>`:''}<span class="muted small">عدد نسبت به سیستم</span></div>`:''}`;};
const suMeta6=()=>{$$('[data-sust]').forEach(e=>{e.outerHTML=suStepsH();});const t=$('#sust6');if(t)t.innerHTML=suStat6();};
suRow=function(p,v){const a=suAfter(v);const has=a!=null;const df=has?a-v.stock:0;const lb=vLabel(v);
  return `<div class="li surow6 ${has?(df?'chg':'same'):''}" id="sur-${v.id}"><div class="grow"><div class="t1">${lb?esc(lb):'بدون تنوع'}</div><div class="t2"><span class="susm">در سیستم <b class="num">${fa(v.stock)}</b></span><span class="susk"><i class="ddot"></i><span class="ltr">${esc(v.sku)}</span></span></div></div>
    <span class="sus num">${fa(v.stock)}</span><span class="sucnt"><span class="sustp"><button data-act="suStep|${v.id}|-1" aria-label="یکی کمتر">${ic('minus')}</button><input class="num" inputmode="numeric" data-on="suIn|${v.id}" value="${suVal(v)}" placeholder="—" aria-label="شمرده‌شده: ${esc(p.name)} ${esc(lb)}"><button data-act="suStep|${v.id}|1" aria-label="یکی بیشتر">${ic('plus')}</button></span></span><span class="sudf">${suDfH(has,df)}</span></div>`;};
suSync=function(vid,keepInput){const f=suFind(vid);if(!f)return;const {v}=f;const a=suAfter(v);const has=a!=null;const df=has?a-v.stock:0;const r=$('#sur-'+vid);
  if(r){r.classList.toggle('chg',has&&df!==0);r.classList.toggle('same',has&&df===0);const i=r.querySelector('input');if(i&&!keepInput)i.value=suVal(v);const d=r.querySelector('.sudf');if(d)d.innerHTML=suDfH(has,df);}
  const b=$('#subtm');if(b)b.innerHTML=suBtmH();suMeta6();};
suEmptyH=function(){const low=lowStock().length,all=allV().length;
  return `<div class="suempty6"><b>چه کالاهایی را شمردید؟</b><span>اول کالاها را به فهرست بیاورید؛ بعد کنار هر کدام عددی را که در انبار شمرده‌اید بنویسید.</span>
    <div class="sue6"><button data-act="suScan">${ic('scan')}<b>اسکن بارکد</b><small>هر اسکن یکی می‌شمارد</small></button><button data-act="suPick">${ic('list')}<b>انتخاب محصولات</b><small>از فهرست و دسته‌ها</small></button>${low?`<button data-act="suLowAdd">${ic('alert')}<b>موجودی کم</b><small>${fa(low)} تنوع</small></button>`:''}<button data-act="suAllAdd">${ic('grid')}<b>شمارش کامل انبار</b><small>همه ${fa(all)} تنوع</small></button></div></div>`;};
suListH=function(){const it=suItems();if(!it.length)return suEmptyH();const groups=[],gi={};
  it.forEach(vid=>{const f=suFind(vid);if(!f)return;let g=gi[f.p.id];if(!g){g=gi[f.p.id]={p:f.p,vs:[]};groups.push(g);}g.vs.push(f.v);});
  return `<div class="sulh"><b>${fa(it.length)} تنوع در فهرست</b><span class="grow"></span><button class="link" data-act="suPick">${ic('plus')}افزودن</button><button class="link muted" data-act="suClear">پاک کردن</button></div>
    <div class="suhd6"><span class="grow">تنوع</span><span class="sus">در سیستم</span><span class="sucnt">شمرده‌شده</span><span class="sudf">تفاوت</span></div>`+groups.map(g=>`<div class="sugrp"><div class="sugh">${thumbH(g.p,32)}<b class="grow">${esc(g.p.name)}</b>${g.p.variants.length>1?`<span class="muted small">${fa(g.vs.length)} از ${fa(g.p.variants.length)} تنوع</span>`:''}<button class="gbtn sm sudel" data-act="suDelP|${g.p.id}" aria-label="برداشتن ${esc(g.p.name)} از فهرست" title="برداشتن از فهرست">${ic('x')}</button></div><div class="glist">${g.vs.map(v=>suRow(g.p,v)).join('')}</div></div>`).join('');};
/* counting by scanning: each scan is one more counted (a new item starts at one) */
suAddScan=function(vid){const f=suFind(vid);if(!f)return;if(UI.su.mode==='excel'){UI.su.mode='count';UI.su.vals={};UI.su.x=null;}suAddV([vid]);const cur=UI.su.vals[vid];const n=(cur===''||cur==null?0:+cur)+1;UI.su.vals[vid]=n;
  const top=UI.stack[UI.stack.length-1];if(top&&top.fn===StockScreen&&!$('#suq'))refresh();suRelist(vid);suMeta6();toast('یکی شمرده شد',`${vName(f.p,f.v)} · شمرده‌شده ${fa(n)} · در سیستم ${fa(f.v.stock)}`,'info');};
StockScreen=function StockScreen(){const m=UI.su.mode;const xl=m==='excel';const body=xl?suXlsH():suListH();const segH=seg(SUMODES.map(k=>SUTAB[k]),SUMODES.indexOf(m),'suMode');
  if(wide())return `<div class="wpage"><div class="wcol"><div class="wnav"><button class="gbtn" data-act="suClose" aria-label="بازگشت">${ic('chevR')}</button><div class="wt"><span class="crumb">محصولات</span><h1>به‌روزرسانی موجودی</h1></div><span class="grow"></span>${scanBtnH('suScan')}</div>
    <div class="scroll no-tab"><div class="sugrid su6"><div class="sumain"><div class="sutop6">${segH}${xl?`<p class="suhint">${SUM.excel[1]}</p>`:`<div class="sutabst">${suStepsH()}</div>`}</div>${xl?'':suAddBarH()}<div id="sul">${body}</div></div>
    <aside class="suside"><div class="sucard"><b class="sut">${xl?SUM.excel[0]:'شمارش انبار'}</b>${xl?'':suStepsH()}<div id="sust6">${suStat6()}</div><div id="subtm" class="subtm2">${suBtmH()}</div></div></aside></div></div></div></div>`;
  return `${navBar('به‌روزرسانی موجودی',{trail:'scan',trailAct:'suScan'}).replace('data-act="back"','data-act="suClose"')}<div class="sutop6">${segH}${xl?`<p class="suhint">${SUM.excel[1]}</p>`:suStepsH()}</div>${xl?'':suAddBarH()}<div class="scroll no-tab su6" id="sul">${body}</div><div class="bottom subtm" id="subtm">${suBtmH()}</div>`;};
StockScreen.after=el=>{const l=$('#sul',el);if(l)new MutationObserver(()=>suMeta6()).observe(l,{childList:true});};

/* ---------- categories: one level at a time on phones (with a breadcrumb), Finder-style columns on bigger screens ---------- */
UI.cp=UI.cp||[];
const catCnt=id=>S.products.filter(p=>inCat(p,id)).length;
const catTag=c=>c.pub?'<span class="ctag">عمومی</span>':'<span class="ctag mine">من</span>';
const catSub=c=>{const n=catCnt(c.id),k=subCats(c.id).length;return `${n?fa(n)+' محصول':'بدون محصول'}${k?' · '+fa(k)+' زیر دسته':''}`;};
const catLegendH=()=>`<div class="clegend"><p>دسته‌ها محصولات را گروه‌بندی می‌کنند؛ در فهرست محصولات، فیلترها و گزارش‌ها از همین دسته‌ها استفاده می‌شود. هر دسته می‌تواند زیر دسته داشته باشد.</p>
  <div class="clg"><span class="ctag">عمومی</span><span>ساخته‌ی الان و برای همه فروشگاه‌ها یکی است؛ نامش عوض نمی‌شود.</span></div><div class="clg"><span class="ctag mine">من</span><span>ساخته‌ی شما؛ فقط در فروشگاه خودتان است و ویرایش یا حذف می‌شود.</span></div></div>`;
const catPathNow=()=>{UI.cp=(UI.cp||[]).filter(id=>catById(id));return UI.cp;};
function catMobileH(){const path=catPathNow();const cur=path.length?catById(path[path.length-1]):null;const kids=cur?subCats(cur.id):topCats();
  const crumbs=`<div class="ccrumb"><button data-act="cpGo|0" class="${cur?'':'on'}">همه دسته‌ها</button>${path.map((id,i)=>`${ic('chevL')}<button data-act="cpGo|${i+1}" class="${i===path.length-1?'on':''}">${esc(catById(id).name)}</button>`).join('')}</div>`;
  const head=cur?`<div class="clevel"><div class="grow"><div class="clt">${esc(cur.name)} ${catTag(cur)}</div><span class="muted small">${catSub(cur)}</span></div>${cur.pub?'':`<button class="btn sm gray" data-act="catEdit|${cur.id}">${ic('pencil')}ویرایش</button>`}</div>${catCnt(cur.id)?`<button class="clink" data-act="catProducts|${cur.id}">${ic('box')}محصولات «${esc(cur.name)}»<span class="num">${fa(catCnt(cur.id))}</span>${ic('chevL','chev')}</button>`:''}`:catLegendH();
  const ttl=cur?(kids.length?`زیر دسته‌های «${esc(cur.name)}»`:''):'دسته‌های اصلی';
  const rows=kids.map(c=>`<button class="li crow" data-act="cpIn|${c.id}"><div class="grow"><div class="t1">${esc(c.name)} ${catTag(c)}</div><div class="t2">${catSub(c)}</div></div>${ic('chevL','chev')}</button>`).join('');
  const add=`<button class="li caddrow" data-act="catNew|${cur?cur.id:''}"><span class="tile">${ic('plus')}</span><div class="grow"><div class="t1">${cur?`زیر دسته جدید در «${esc(cur.name)}»`:'دسته اصلی جدید'}</div><div class="t2">با برچسب «من»، فقط برای فروشگاه شما</div></div></button>`;
  return `${crumbs}${head}${ttl?`<div class="csec">${ttl}</div>`:''}<div class="glist cl6">${rows}${!kids.length?`<div class="cempty">«${esc(cur.name)}» هنوز زیر دسته ندارد. اگر لازم است، اینجا بسازید.</div>`:''}${add}</div>`;}
function catColsH(){const path=catPathNow();const cols=[];const lv=[null,...path];
  lv.forEach((pid,i)=>{const par=pid?catById(pid):null;const kids=par?subCats(par.id):topCats();if(par&&i===lv.length-1&&!kids.length&&path.length>0){cols.push({par,kids,i,empty:true});return;}cols.push({par,kids,i});});
  const colH=({par,kids,i,empty})=>`<div class="mcol"><div class="mch"><b>${par?`زیر دسته‌های «${esc(par.name)}»`:'دسته‌های اصلی'}</b><span class="num">${fa(kids.length)}</span></div><div class="mcl">${kids.map(c=>{const on=path[i]===c.id;const k=subCats(c.id).length;return `<button class="mci ${on?'on':''}" data-act="cpSet|${i}|${c.id}"><span class="grow"><span class="mcn"><b>${esc(c.name)}</b>${catTag(c)}</span><small>${catCnt(c.id)?fa(catCnt(c.id))+' محصول':'بدون محصول'}${k?' · '+fa(k)+' زیر دسته':''}</small></span>${k?ic('chevL','chev'):''}</button>`;}).join('')}${empty?`<div class="cempty">زیر دسته‌ای ندارد</div>`:''}</div><button class="mcadd" data-act="catNew|${par?par.id:''}">${ic('plus')}${par?`زیر دسته در «${esc(par.name)}»`:'دسته اصلی جدید'}</button></div>`;
  const sel=path.length?catById(path[path.length-1]):null;const ps=sel?S.products.filter(p=>inCat(p,sel.id)):[];
  const det=sel?`<div class="mdet"><div class="mdh">${catTag(sel)}<h3>${esc(sel.name)}</h3><span class="muted small">${esc(catPath(sel.id))}</span></div>
      <div class="mdk"><div><span>محصول</span><b class="num">${fa(ps.length)}</b></div><div><span>زیر دسته</span><b class="num">${fa(subCats(sel.id).length)}</b></div></div>
      <p class="muted small lh m0">${sel.pub?'دسته عمومی است؛ نامش را الان تعیین می‌کند. می‌توانید داخلش زیر دسته‌ی خودتان بسازید.':'دسته‌ی شماست؛ نامش را عوض کنید یا حذفش کنید. با حذف، محصولاتش به دسته‌ی بالاتر می‌روند.'}</p>
      ${ps.length?`<div class="mdps">${ps.slice(0,4).map(p=>`<button class="li" data-act="product|${p.id}">${thumbH(p,32)}<span class="grow t1">${esc(p.name)}</span></button>`).join('')}</div><button class="btn sm gray" data-act="catProducts|${sel.id}">${ic('box')}همه محصولات این دسته</button>`:''}
      <div class="mda">${sel.pub?'':`<button class="btn sm gray" data-act="catEdit|${sel.id}">${ic('pencil')}ویرایش یا حذف</button>`}<button class="btn sm gray" data-act="catNew|${sel.id}">${ic('plus')}زیر دسته</button></div></div>`
    :`<div class="mdet mdet0">${ic('grid')}<b>یک دسته را انتخاب کنید</b><span>زیر دسته‌هایش در ستون بعد باز می‌شود و جزئیاتش اینجا می‌آید.</span></div>`;
  return `<div class="wcard mcard"><div class="mcols">${cols.map(colH).join('')}${det}</div></div>`;}
CatsScreen=function CatsScreen(){
  if(wide())return `<div class="wpage"><div class="wcol"><div class="wnav"><button class="gbtn" data-act="back" aria-label="بازگشت">${ic('chevR')}</button><div class="wt"><span class="crumb">پروفایل</span><h1>دسته‌بندی‌ها</h1></div><span class="grow"></span><button class="btn sm gray" data-act="catNew|">${ic('plus')}دسته اصلی جدید</button></div><div class="scroll"><div class="wwrap cat6">${catLegendH()}${catColsH()}</div></div></div></div>`;
  return `${navBar('دسته‌بندی‌ها').replace('data-act="back"','data-act="cpBack"')}<div class="scroll no-tab"><div class="pad cat6">${catMobileH()}</div></div>`;};
A.cats=()=>{const t=topCats();UI.cp=wide()&&t.length?[t[0].id]:[];push(CatsScreen,{});};
A.cpIn=id=>{catPathNow().push(id);haptic();refresh();const s=$('.scroll');if(s)s.scrollTop=0;};
A.cpGo=n=>{UI.cp=catPathNow().slice(0,+n);haptic();refresh();};
A.cpSet=(i,id)=>{UI.cp=catPathNow().slice(0,+i).concat(id);haptic();refresh();};
A.cpBack=()=>{if(catPathNow().length){UI.cp.pop();refresh();}else pop();};
A.catProducts=id=>{const a=catAnc(id);UI.pcat=a[0]?a[0].id:'';UI.psub=a[1]?a[1].id:'';UI.psub2=a[2]?a[2].id:'';if(UI.overlay)UI.overlay.close();while(UI.stack.length)popNow();switchTab('products');};
A.catNew=par=>{par=par||'';const pc=par?catById(par):null;const sh=sheet(pc?'زیر دسته جدید':'دسته اصلی جدید',()=>`<div class="pad"><div class="lbl" style="margin-top:0">نام</div><input class="input" id="ncat6" placeholder="${pc?'مثلاً یقه‌دار':'مثلاً لوازم مدرسه'}" data-on="nc6">
    <div class="cnpath">${ic('grid')}<span>${pc?`${esc(catPath(pc.id))} › <b id="nc6p">نام زیر دسته</b>`:`<b id="nc6p">نام دسته</b> · دسته اصلی`}</span></div>
    <p class="muted small lh m0">با برچسب «من» نشان داده می‌شود و فقط در فروشگاه شماست. ویژگی‌هایش (مثل رنگ و سایز) را موقع ساخت محصول انتخاب می‌کنید.</p></div>`,{right:'افزودن',onRight:()=>{const v=$('#ncat6').value.trim();if(!v){toast('نام را بنویسید','','err');return false;}if(S.cats.some(c=>c.name===v&&(c.parent||null)===(par||null))){toast('این نام در همین سطح هست','','err');return false;}
    const c={id:uid(),name:v,parent:par||null,pub:false};S.cats.push(c);save();setTimeout(()=>{refresh();toast(pc?'زیر دسته اضافه شد':'دسته اضافه شد',catPath(c.id));},260);}});
  setTimeout(()=>{const i=$('#ncat6');i&&i.focus();},380);};
ON.nc6=v=>{const e=$('#nc6p');if(e)e.textContent=v.trim()||'نام';};

/* ---------- new product, last step: three titled sections (selling price · purchase price and profit · sales channels) ---------- */
const npSecH=(icon,title,sub,body,opt)=>`<section class="npsec"><div class="npsh"><span class="npsi">${ic(icon)}</span><div class="grow"><b>${title}${opt?' <span class="npopt">اختیاری</span>':''}</b><span>${sub}</span></div></div><div class="npsb">${body}</div></section>`;
{const _sb=npStepBody;npStepBody=function(d){if(d.step!==3)return _sb(d);const combos=npCombos();const multi=combos.length>1;
  const pv=multi?`<div class="glist"><div class="li"><div class="grow"><div class="t1">قیمت جدا برای هر تنوع</div><div class="t2">مثلاً سایزهای بزرگ‌تر گران‌ترند</div></div>${tg(d.perV,'npPerV')}</div>${d.perV?combos.map(o=>{const k=o.join('|');return `<div class="li"><div class="grow t1">${esc(o.join(' · '))}</div><span class="inlwrap"><input class="inl num" inputmode="numeric" data-on="npVPrice|${encodeURIComponent(k)}" placeholder="${d.price?money(d.price):'۰'}" value="${d.prices[k]?money(d.prices[k]):''}"><span class="muted small">تومان</span></span></div>`;}).join(''):''}</div>`:'';
  const price=npSecH('tag','قیمت فروش','قیمتی که حضوری می‌فروشید؛ قیمت هر کانال از روی همین و استراتژی آن کانال حساب می‌شود.',`${npPriceH(d)}${d.err?`<div class="err-text">${ic('alert')}${d.err}</div>`:''}${pv}`);
  const cost=npSecH('chart','قیمت خرید و سود','برای حساب سود خالص در داشبورد و گزارش‌ها.',npCostH(d).replace(/<div class="lbl">قیمت خرید[\s\S]*?<\/div>/,'<div class="lbl">قیمت خرید هر عدد</div>'),true);
  const chans=npSecH('store','کانال‌های فروش','روشن یعنی این محصول در آن کانال فروخته می‌شود. برای تعیین قیمت جدا، سقف موجودی یا خاموش کردن یک تنوع، روی کانال بزنید.',npChListH(d).replace(/<p class="muted small lh mt8">[\s\S]*?<\/p>\s*<\/div>\s*$/,'</div>'));
  return `<div class="pad np3">${price}${cost}${chans}</div>`;};}
{const _p2=ON.npPrice2;ON.npPrice2=(v,t)=>{_p2(v,t);const d=UI.np,n=$('#npcostn');if(n&&d){const m=d.price&&d.cost?Math.round((d.price-d.cost)/d.price*100):null;n.innerHTML=m!=null?`سود هر سفارش با قیمت پایه حدود <b class="num">${money(d.price-d.cost)}</b> تومان (${fa(m)}٪)`:'اگر ننویسید، سود خالص با حاشیه تخمینی حساب می‌شود.';}};}

/* ===== Dec 9 PM: product page top section =====
   One hero for the product: photo, variant picker and totals together. The page header keeps the name and category,
   so the hero doesn't repeat them. On tablet and desktop a slim picker stays pinned once the hero scrolls away. */
function pdStatsH(p,ph){const tot=p.variants.reduce((a,x)=>a+Math.max(0,x.stock),0);
  const chs=Object.keys(OCH).filter(c=>S.channels[c]&&S.channels[c].connected&&p.variants.some(x=>vOn(p,x,c)));
  const subl=p.attrs.length?p.attrs.map(a=>`${fa(a.values.length)} ${esc(a.name)}`).join(' · '):'بدون تنوع';
  return `<div class="pdst ${ph?'ph':''}"><div><span class="k">موجودی کل</span><b class="v"><span class="num">${fa(tot)}</span><small>عدد</small></b></div><div><span class="k">تنوع</span><b class="v">${p.variants.length>1?`<span class="num">${fa(p.variants.length)}</span>${ph?'':`<small>${subl}</small>`}`:'ندارد'}</b></div><div><span class="k">کانال‌ها</span><b class="v pdchs">${chs.length?chs.map(c=>chB(c,22)).join(''):'—'}</b></div></div>`;}
function pdPickH(p,v,cls=''){if(p.variants.length<2||!p.attrs.length)return '';
  return `<div class="pdpick ${cls}"><div class="pdpick-h"><span class="t">انتخاب تنوع</span><b class="sel">${esc(v.opts.join(' · '))}</b></div>${vbarMenuH(p,v)}<div class="pdpick-n">${ic('swap')}<span>قیمت، موجودی، کدها و کانال‌های زیر همه برای همین تنوع است</span></div></div>`;}
{const _ps=ProductScreen;ProductScreen=function ProductScreen(prm){const p=P_(prm.pid);if(!p)return _ps(prm);
  if(!wide()){let h=_ps(prm);const v=V_(p,UI.vsel&&UI.vsel[p.id])||p.variants[0];const st=`<div class="pad">${pdStatsH(p,true)}</div>`;const menu=varMenuH(p,v);
    if(menu){const old=`<div class="vtop">${menu}</div><div class="pad">${vHintH()}</div>`;if(h.includes(old))h=h.replace(old,st+pdPickH(p,v,'ph'));}
    else h=h.replace('<div class="vsolo"></div>',st+'<div class="vsolo"></div>');
    return h;}
  const pid=p.id;UI.vsel=UI.vsel||{};const v=V_(p,UI.vsel[pid])||p.variants[0];UI.vsel[pid]=v.id;const chg=changesFor(p);const multi=p.variants.length>1;
  const mv=(S.moves||[]).filter(m=>m.pid===pid).slice(0,3);const swc=UI._vsw?'vanim':'';UI._vsw=false;
  const mvH=`${movesH(mv)}${(S.moves||[]).some(m=>m.pid===pid)?`<button class="link mt8" data-act="moves|${pid}">همه تغییرهای موجودی${ic('chevL')}</button>`:''}`;
  const img=cls=>`<div class="pimg ${cls||''}">${p.img?`<img src="${p.img}" alt="">`:`<div class="noimg">${ic('image')}</div>`}</div>`;
  const pick=pdPickH(p,v);
  const mid=pick||`<div class="pdpick solo"><div class="pdpick-h"><span class="t">بدون تنوع</span></div><p class="muted small lh">قیمت، موجودی و کانال‌های زیر برای کل این محصول است.</p></div>`;
  const stk=pick?`<div class="pdstk"><div class="pdstk-in">${img('xs')}<div class="pdstk-t"><span>تنوع انتخاب‌شده</span><b>${esc(v.opts.join(' · '))}</b></div>${vbarMenuH(p,v)}</div></div>`:'';
  return `<div class="wpage"><div class="wcol"><div class="wnav"><button class="gbtn" data-act="back" aria-label="بازگشت">${ic('chevR')}</button><div class="wt"><span class="crumb">محصولات · ${esc(catPath(p.cat))}</span><h1>${esc(p.name)}</h1></div><span class="grow"></span>
    ${chg.length?`<button class="btn sm primary" data-act="send|${pid}">${ic('up')}ارسال به کانال‌ها<span class="bcount num">${fa(chg.length)}</span></button>`:''}<button class="btn sm gray" data-act="pEdit|${pid}">${ic('pencil')}ویرایش محصول</button><button class="gbtn" data-act="pmore|${pid}" aria-label="کارهای بیشتر">${ic('dots')}</button></div>
    <div class="scroll"><div class="wwrap pd3w">${stk}<div class="pd3">
      <div class="wcard pdhero">${img()}${mid}${pdStatsH(p)}${p.desc?`<div class="pdh-desc"><p class="pdesc">${esc(p.desc)}</p></div>`:''}</div>
      ${chg.length?`<div class="pinfo">${ic('alert')}<div class="grow"><b>${fa(chg.length)} تغییر آماده ارسال</b><span>${chg.slice(0,3).map(changeText).join('، ')}${chg.length>3?' و…':''}</span></div><button class="btn sm primary" data-act="send|${pid}">ارسال</button></div>`:''}
      <div class="wcard pdvcard"><div class="wch2"><b>${multi?`تنوع ${esc(v.opts.join(' · '))}`:'قیمت و موجودی'}</b><button class="btn sm gray" data-act="stock|${pid}">${ic('inbox')}به‌روزرسانی موجودی</button></div><div class="vdep ${swc}">${pdTilesH(p,v)}${pdDefsH(p,v)}</div></div>
      <div class="pd3row"><div class="wcard"><div class="wch2"><b>قیمت و موجودی در کانال‌ها</b><button class="link" data-act="pChannels|${pid}">${ic('link')}کانال‌های این محصول</button></div>${multi?`<span class="muted small">تنوع ${esc(v.opts.join('، '))}</span>`:''}<div class="glist flush vdep ${swc}">${pdpChRows(p,v)}</div></div>
        <div class="wcard">${wch('تاریخچه موجودی','آخرین تغییرها')}${mvH}</div></div>
    </div></div></div></div></div>`;};
  ProductScreen.after=(el,prm)=>{_ps.after&&_ps.after(el,prm);if(!wide())return;const sc=$('.scroll',el),hero=$('.pdhero',el),stk=$('.pdstk',el);if(!sc||!hero||!stk)return;
    const f=()=>stk.classList.toggle('on',hero.getBoundingClientRect().bottom<sc.getBoundingClientRect().top+12);sc.addEventListener('scroll',f,{passive:true});f();};}
