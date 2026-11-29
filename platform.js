/* ===== PLATFORM (Nov 29): one map on every device =====
   خانه (with reports merged in) · محصولات · فروش‌ها · فروشگاه. Profile: avatar next to the bell on phones,
   rail bottom on tablets, sidebar bottom on desktop. Date ranges with a Jalali picker, channel filter. */

/* ---------- Jalali dates ---------- */
function g2j(gy,gm,gd){const g_d_m=[0,31,59,90,120,151,181,212,243,273,304,334];let jy=(gy<=1600)?0:979;gy-=(gy<=1600)?621:1600;const gy2=(gm>2)?(gy+1):gy;let days=(365*gy)+Math.floor((gy2+3)/4)-Math.floor((gy2+99)/100)+Math.floor((gy2+399)/400)-80+gd+g_d_m[gm-1];jy+=33*Math.floor(days/12053);days%=12053;jy+=4*Math.floor(days/1461);days%=1461;if(days>365){jy+=Math.floor((days-1)/365);days=(days-1)%365;}const jm=(days<186)?1+Math.floor(days/31):7+Math.floor((days-186)/30);const jd=1+((days<186)?(days%31):((days-186)%30));return [jy,jm,jd];}
function j2g(jy,jm,jd){let gy=(jy<=979)?621:1600;jy-=(jy<=979)?0:979;let days=(365*jy)+(Math.floor(jy/33)*8)+Math.floor(((jy%33)+3)/4)+78+jd+((jm<7)?(jm-1)*31:((jm-7)*30)+186);gy+=400*Math.floor(days/146097);days%=146097;if(days>36524){gy+=100*Math.floor(--days/36524);days%=36524;if(days>=365)days++;}gy+=4*Math.floor(days/1461);days%=1461;if(days>365){gy+=Math.floor((days-1)/365);days=(days-1)%365;}let gd=days+1;const sal=[0,31,((gy%4===0&&gy%100!==0)||(gy%400===0))?29:28,31,30,31,30,31,31,30,31,30,31];let gm;for(gm=0;gm<13&&gd>sal[gm];gm++)gd-=sal[gm];return [gy,gm,gd];}
const JM=['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'];
const jOf=t=>{const d=new Date(t);return g2j(d.getFullYear(),d.getMonth()+1,d.getDate());};
const tOfJ=(jy,jm,jd)=>{const [y,m,d]=j2g(jy,jm,jd);return new Date(y,m-1,d).getTime();};
const jMonthLen=(jy,jm)=>jm<=6?31:jm<=11?30:Math.round((tOfJ(jm===12?jy+1:jy,1,1)-tOfJ(jy,12,1))/DAY);
const jLabel=(t,withYear)=>{const [y,m,d]=jOf(t);return `${fa(d)} ${JM[m-1]}${withYear?' '+fa(y):''}`;};

/* ---------- date ranges: {p:'today'|'yesterday'|'7'|'30'|'month'|'all'|'custom', f, t} ---------- */
UI.hr=UI.hr||{p:'today'};UI.sr=UI.sr||{p:'today'};UI.sch=UI.sch||[];UI.sst=UI.sst||0;UI.hmt=UI.hmt||'rev';
function rangeOf(r){const t0=sod(Date.now());switch(r.p){case 'yesterday':return [t0-DAY,t0];case '7':return [t0-6*DAY,t0+DAY];case '30':return [t0-29*DAY,t0+DAY];
  case 'month':{const [y,m]=jOf(t0);return [tOfJ(y,m,1),t0+DAY];}case 'all':return [0,t0+DAY];case 'custom':return [r.f,r.t+DAY];default:return [t0,t0+DAY];}}
function rangeLabel(r){if(r.p==='custom'){return r.f===r.t?jLabel(r.f):`${jLabel(r.f)} تا ${jLabel(r.t)}`;}return {today:'امروز',yesterday:'دیروز','7':'۷ روز اخیر','30':'۳۰ روز اخیر',month:'این ماه',all:'همه زمان‌ها'}[r.p];}
const rangeDays=r=>{const [f,t]=rangeOf(r);return Math.max(1,Math.round((t-Math.max(f,sod(Date.now())-364*DAY))/DAY));};
/* the period before, cut at the same point in time so «today so far» is compared with «yesterday until now» */
function prevOf(r){const [f,t]=rangeOf(r);const len=t-f;return [f-len,Math.min(f,Date.now()-len)];}
/* daily series for a range (a one-day range shows the 7 days ending on it) */
function seriesR(r,metric){let [f,t]=rangeOf(r);if(r.p==='all')f=t-30*DAY;if(t-f<=DAY)f=t-7*DAY;const n=Math.min(62,Math.round((t-f)/DAY));f=t-n*DAY;
  const a=Array(n).fill(0),c=Array(n).fill(0);S.sales.forEach(s=>{if(s.status!=='done'||s.t<f||s.t>=t)return;const k=Math.floor((sod(s.t)-f)/DAY);if(k<0||k>=n)return;c[k]++;a[k]+=metric==='orders'?1:metric==='profit'?saleProfit(s):saleTotal(s);});
  const vals=metric==='avg'?a.map((v,k)=>c[k]?Math.round(v/c[k]):0):a;
  const labels=vals.map((_,k)=>{const d=f+k*DAY;if(n<=7)return d===sod(Date.now())?'امروز':dayName(d);return (n-1-k)%Math.ceil(n/6)===0?fa(jOf(d)[2]):'';});
  return {vals,labels,hi:n-1};}

/* ---------- date range picker (sheet on phones, dialog on bigger screens) ---------- */
A.range=key=>{const r=UI[key];const [f,t]=rangeOf(r);const to=sod(t-1),from=r.p==='all'?to-29*DAY:sod(f);const [vy,vm]=jOf(to);
  UI.dp={key,f:from,t:to,vy,vm,stage:0,p:r.p};const sh=sheet('بازه زمانی',dpBody,{left:'انصراف',right:'اعمال',onRight:()=>{const d=UI.dp;UI[key]=d.p==='custom'?{p:'custom',f:d.f,t:d.t}:{p:d.p};haptic();refresh();}});sh.el.classList.add('dpsheet');};
function dpBody(){const d=UI.dp;const today=sod(Date.now());const len=jMonthLen(d.vy,d.vm);const first=tOfJ(d.vy,d.vm,1);const lead=(new Date(first).getDay()+1)%7;
  const pres=[['today','امروز'],['yesterday','دیروز'],['7','۷ روز اخیر'],['30','۳۰ روز اخیر'],['month','این ماه'],['all','همه']];
  const cells=[];for(let i=0;i<lead;i++)cells.push('<span></span>');
  for(let day=1;day<=len;day++){const t=tOfJ(d.vy,d.vm,day);const fut=t>today;const inR=t>=d.f&&t<=d.t;const edge=t===d.f||t===d.t;
    cells.push(`<button class="dpd ${inR?'in':''} ${edge?'edge':''} ${t===d.f?'f':''} ${t===d.t?'t':''} ${t===today?'now':''}" ${fut?'disabled':''} data-act="dpDay|${t}">${fa(day)}</button>`);}
  return `<div class="dp"><div class="chips wrap dpp">${pres.map(([k,l])=>`<button class="chip ${d.p===k?'on':''}" data-act="dpPre|${k}">${l}</button>`).join('')}</div>
  <div class="dpft"><button class="${d.stage===0?'on':''}" data-act="dpStage|0"><span>از</span><b>${jLabel(d.f,true)}</b></button><i>${ic('chevL')}</i><button class="${d.stage===1?'on':''}" data-act="dpStage|1"><span>تا</span><b>${jLabel(d.t,true)}</b></button></div>
  <div class="dph"><button class="gbtn sm" data-act="dpMon|-1" aria-label="ماه قبل">${ic('chevR')}</button><b>${JM[d.vm-1]} ${fa(d.vy)}</b><button class="gbtn sm" data-act="dpMon|1" aria-label="ماه بعد" ${tOfJ(d.vm===12?d.vy+1:d.vy,d.vm===12?1:d.vm+1,1)>today?'disabled':''}>${ic('chevL')}</button></div>
  <div class="dpw">${['ش','ی','د','س','چ','پ','ج'].map(x=>`<span>${x}</span>`).join('')}</div><div class="dpg">${cells.join('')}</div>
  <p class="muted small" style="margin:10px 2px 0;text-align:center">${d.stage===0?'روز شروع را انتخاب کنید':'روز پایان را انتخاب کنید'}</p></div>`;}
A.dpPre=k=>{const d=UI.dp;d.p=k;const [f,t]=rangeOf({p:k});d.t=sod(t-1);d.f=k==='all'?d.t-29*DAY:sod(f);[d.vy,d.vm]=jOf(d.t);d.stage=0;UI.overlay&&UI.overlay.render();};
A.dpStage=s=>{UI.dp.stage=+s;UI.overlay&&UI.overlay.render();};
A.dpMon=dd=>{const d=UI.dp;let m=d.vm+(+dd),y=d.vy;if(m<1){m=12;y--;}if(m>12){m=1;y++;}d.vy=y;d.vm=m;UI.overlay&&UI.overlay.render();};
A.dpDay=t=>{const d=UI.dp;t=+t;d.p='custom';if(d.stage===0){d.f=t;d.t=Math.max(t,d.t<t?t:d.t);if(d.t<d.f)d.t=d.f;d.stage=1;}else{if(t<d.f){d.f=t;}else d.t=t;d.stage=0;}haptic();UI.overlay&&UI.overlay.render();};

/* ---------- channel filter ---------- */
const ALLCH=['store','insta','telegram','whatsapp','web','dk','snapp','other'];
A.chFilter=()=>{UI._chs=[...UI.sch];sheet('کانال فروش',chfBody,{left:'انصراف',right:'اعمال',onRight:()=>{UI.sch=[...UI._chs];refresh();}});};
function chfBody(){const sel=UI._chs;return `<div class="list" style="padding:0 20px 8px"><button class="li" data-act="chfAll"><span class="tile">${ic('grid')}</span><div class="grow t1">همه کانال‌ها</div><span class="ckb ${!sel.length?'on':''}">${ic('check')}</span></button>${ALLCH.filter(c=>c!=='other'||S.sales.some(s=>s.channel==='other')).map(c=>`<button class="li" data-act="chfTog|${c}">${chB(c,34)}<div class="grow t1">${(SCH[c]||SCH.other).name}</div><span class="ckb ${sel.includes(c)?'on':''}">${ic('check')}</span></button>`).join('')}</div>`;}
A.chfAll=()=>{UI._chs=[];UI.overlay&&UI.overlay.render();};
A.chfTog=c=>{const s=UI._chs;const i=s.indexOf(c);if(i>=0)s.splice(i,1);else s.push(c);UI.overlay&&UI.overlay.render();};
const chfLabel=()=>!UI.sch.length?(UI.bp==='m'?'کانال':'همه کانال‌ها'):UI.sch.length===1?(SCH[UI.sch[0]]||SCH.other).name:`${fa(UI.sch.length)} کانال`;

/* ---------- SALES (all sizes): today by default, date range + channel + status filters ---------- */
function salesFiltered(){const [f,t]=rangeOf(UI.sr);const q=(UI.sq2||'').trim();let l=S.sales.filter(s=>s.t>=f&&s.t<t);
  if(UI.sch.length)l=l.filter(s=>UI.sch.includes(s.channel));if(UI.sst===1)l=l.filter(isNew);if(UI.sst===2)l=l.filter(s=>s.status!=='done');
  if(q){const qd=q.replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d));l=l.filter(s=>String(s.no).includes(qd)||s.items.some(i=>{const p=P_(i.pid);return p&&p.name.includes(q);})||(s.buyer||'').includes(q));}
  return l;}
function salesBarH(){const un=unseen().length;return `<div class="sbarf"><button class="fchip ${UI.sr.p!=='today'?'on':''}" data-act="range|sr">${ic('calendar')}<span>${rangeLabel(UI.sr)}</span>${ic('chevD')}</button><button class="fchip ${UI.sch.length?'on':''}" data-act="chFilter">${UI.sch.length===1?chB(UI.sch[0],20):ic('store')}<span>${chfLabel()}</span>${ic('chevD')}</button>
  <div class="sst">${['همه',un?`تازه · ${fa(un)}`:'تازه','لغوشده'].map((l,i)=>`<button class="${UI.sst===i?'on':''}" data-act="sst|${i}">${l}</button>`).join('')}</div></div>`;}
A.sst=i=>{UI.sst=+i;refresh();};
function salesSumH(l){const done=l.filter(s=>s.status==='done');const tot=done.reduce((a,s)=>a+saleTotal(s),0);return `<div class="ssum"><span>${rangeLabel(UI.sr)}${UI.sch.length?' · '+chfLabel():''}</span><b class="num">${fa(done.length)} فروش · ${toman(tot)}</b></div>`;}
salesListH=function(){const l=salesFiltered();const note=(UI.sq2||'').trim()?'':newNoteH();
  if(!S.sales.length)return emptyV('bag','هنوز فروشی ندارید','فروش حضوری یا آنلاین را ثبت کنید تا اینجا ببینید.','ثبت فروش','sale');
  if(!l.length)return note+salesSumH(l)+emptyV(UI.sq2?'search':'calendar',UI.sq2?'چیزی پیدا نشد':UI.sst===1?'فروش تازه‌ای در این بازه نیست':UI.sst===2?'فروش لغوشده‌ای نیست':`${rangeLabel(UI.sr)} فروشی نیست`,UI.sq2?'شماره فروش یا نام کالا را دوباره بنویسید.':'بازه یا کانال دیگری را انتخاب کنید.','تغییر بازه','range|sr');
  if(desk())return note+salesSumH(l)+salesTblH(l);
  const g={};l.forEach(s=>{const d=sod(s.t);(g[d]=g[d]||[]).push(s);});const multi=Object.keys(g).length>1;
  return note+salesSumH(l)+Object.entries(g).sort((a,b)=>b[0]-a[0]).map(([d,ss])=>{d=+d;const lbl=d===sod(Date.now())?'امروز':d===sod(Date.now()-DAY)?'دیروز':`${dayFull(d)} ${jLabel(d)}`;const tot=ss.filter(s=>s.status==='done').reduce((a,s)=>a+saleTotal(s),0);
    return `${multi?`<div class="dayh"><span>${lbl}</span><span class="num">${money(tot)}</span></div>`:''}<div class="list">${ss.map(saleRow).join('')}</div>`;}).join('');};
function newNoteH(){const n=unseen().length;if(!n||UI.sst===1)return '';return `<div class="nnote"><span class="nni">${ic('bell')}</span><div class="grow"><b>${fa(n)} فروش تازه</b><span>از ${chList()} · هنوز بازشان نکرده‌اید</span></div><button class="btn sm primary" data-act="newOrders">دیدن</button><button class="textbtn" data-act="seenAll">دیده شد</button></div>`;}
A.newOrders=()=>{UI.sst=1;UI.sr={p:'all'};UI.sch=[];UI.sq2='';A.sales();};
A.seenAll=()=>{S.sales.forEach(s=>{if(s.seen===false)s.seen=true;});save();if(UI.sst===1)UI.sst=0;refresh();toast('همه فروش‌ها دیده شد','','ok');};
A.sales=()=>{if(UI.tab==='sales'&&!UI.stack.length){refresh();return;}switchTab('sales');};
A.salesCancelled=()=>{UI.sst=2;UI.sch=[];UI.sq2='';A.sales();};
TABS.sales=function(){const n=S.sales.filter(s=>s.status==='done'&&s.t>=sod(Date.now())).length;
  const srch=`<label class="search">${ic('search')}<input data-on="sq2" placeholder="شماره فروش، کالا یا خریدار" value="${esc(UI.sq2||'')}"></label>`;
  if(!wide())return `${rootHdr('فروش‌ها',[['plus','sale']])}${srch}${salesBarH()}<div class="scroll" id="sll" style="padding-top:4px">${salesListH()}</div>`;
  return `<div class="wpage"><div class="wcol">${wideHdr('فروش‌ها',`امروز ${fa(n)} فروش${unseen().length?' · '+fa(unseen().length)+' تازه':''}`,[['plus','sale']])}<div class="wtool">${srch}${salesBarH()}</div><div class="scroll" id="sll">${salesListH()}</div></div></div>`;};
ON.sq2=v=>{UI.sq2=v;$('#sll').innerHTML=salesListH();};

/* ---------- HOME (reports merged in): period switch, KPIs, needs-attention, chart, channels, best sellers ---------- */
function attnItems(){const out=[];const un=unseen(),pend=pendingAll(),low=lowStock(),exp=connectedCh().filter(c=>S.channels[c].status==='expired');
  if(un.length)out.push({k:'new',tint:'blue',icon:'bell',title:`${fa(un.length)} فروش تازه`,sub:`از ${chList()}`,act:'newOrders',btn:'دیدن',badges:unseenChannels()});
  if(pend.length){const chs=[...new Set(pend.flatMap(x=>x.ch.map(c=>c.cid)))];out.push({k:'send',tint:'violet',icon:'up',title:`${fa(pend.length)} محصول منتظر ارسال`,sub:`به ${chs.map(c=>OCH[c].name).join('، ')}`,act:'send',btn:'ارسال'});}
  exp.forEach(c=>out.push({k:'exp',tint:'red',icon:'alert',title:`اتصال ${OCH[c].name} منقضی شده`,sub:'تغییرها به این کانال نمی‌رسند',act:'reconnect|'+c,btn:'اتصال',badges:[c]}));
  if(low.length){const out0=low.filter(x=>x.v.stock<=0).length;out.push({k:'low',tint:'orange',icon:'box',title:`${fa(low.length)} تنوع رو به اتمام`,sub:out0?`${fa(out0)} تنوع تمام شده`:'کمتر از '+fa(S.settings.low+1)+' عدد',act:'lowStock',btn:'دیدن'});}
  return out;}
const attnRow=x=>`<div class="arow k-${x.tint}"><span class="kic k-${x.tint}">${ic(x.icon)}</span><button class="grow" data-act="${x.act}"><b>${x.title}</b><span>${x.sub}</span></button>${x.badges&&x.badges.length?`<span class="chbs">${x.badges.slice(0,3).map(c=>chB(c,22)).join('')}</span>`:''}<button class="abtn" data-act="${x.act}">${x.btn}</button></div>`;
function periodH(){const r=UI.hr;const pre=[['today','امروز'],['7','۷ روز'],['30','۳۰ روز']];const custom=!pre.some(([k])=>k===r.p);
  return `<div class="period">${pre.map(([k,l])=>`<button class="${r.p===k?'on':''}" data-act="hrSet|${k}">${l}</button>`).join('')}<button class="${custom?'on':''}" data-act="range|hr">${ic('calendar')}${custom?rangeLabel(r):'بازه دلخواه'}</button></div>`;}
A.hrSet=k=>{UI.hr={p:k};haptic();refresh();};
function homeKpisR(cur,prev){return kpiCard({tint:'blue',icon:'chart',label:'مبلغ فروش',val:cur.rev,b:prev.rev})+kpiCard({tint:'violet',icon:'doc',label:'تعداد فروش',val:cur.n,b:prev.n,isMoney:false,unit:'فروش'})+kpiCard({tint:'green',icon:'up',label:'سود خالص',val:cur.pr,b:prev.pr})+kpiCard({tint:'orange',icon:'tag',label:'میانگین هر فروش',val:cur.avg,b:prev.avg});}
function homeChartH(cur,prev,d){const s=seriesR(UI.hr,UI.hmt==='orders'?'orders':'rev');const lab=rangeLabel(UI.hr);const r1=UI.hr.p==='today'||UI.hr.p==='yesterday';
  return `<div class="${d!=null?'wcard':'hchart'}">${(d!=null?wch:(t,s2,r)=>`<div class="sec"><div class="h2 grow">${t}</div>${r}</div><div class="pad muted small" style="margin-top:-6px">${s2}</div>`)(UI.hmt==='orders'?'تعداد فروش':'مبلغ فروش',`${r1?'۷ روز تا '+(UI.hr.p==='today'?'امروز':'دیروز'):lab} · ${UI.hmt==='orders'?fa(cur.n)+' فروش':toman(cur.rev)} · ${delta(UI.hmt==='orders'?cur.n:cur.rev,UI.hmt==='orders'?prev.n:prev.rev,'از دوره قبل')}`,`<div class="hmt">${seg(['مبلغ','تعداد'],UI.hmt==='orders'?1:0,'hmt')}</div>${vtogH(UI.ht,'ht')}`)}
  ${s.vals.some(v=>v)?chartH(s.vals,{type:UI.ht,hi:s.hi,labels:s.labels,metric:UI.hmt==='orders'?'orders':'rev',wide:d!=null,h:d?220:d===false?200:160}):`<div class="wnote">${ic('chart')}در این بازه فروشی نبود.</div>`}</div>`;}
A.hmt=i=>{UI.hmt=+i?'orders':'rev';refresh();};
TABS.home=function(){const [f,t]=rangeOf(UI.hr),[pf,pt]=prevOf(UI.hr);const cur=sumRange(f,t),prev=sumRange(pf,pt);const at=attnItems();const lab=rangeLabel(UI.hr);
  const share=shareH(f),best=bestH(Math.max(1,Math.round((t-Math.max(f,0))/DAY)),4);const recent=S.sales.slice(0,desk()?6:4);
  const bell=`<button class="gbtn" data-act="notifs" aria-label="اعلان‌ها">${ic('bell')}${unread()?'<i class="badge"></i>':''}</button>`;
  if(!wide()){
    return `<div class="top-safe"></div><div class="hdr"><div class="title"><div class="sub">سلام ${esc(S.user.name.split(' ')[0])}</div>${esc(S.user.shop)}</div>${bell}<button class="avatar sm hav" data-act="me" aria-label="حساب کاربری">${meInitial()}</button></div>
    <div class="scroll"><div class="stagger">${periodH()}
      <div class="kgrid">${homeKpisR(cur,prev)}</div>
      ${at.length?`<div class="sec"><div class="h2">نیاز به توجه</div></div><div class="attn">${at.map(attnRow).join('')}</div>`:''}
      <div class="qa">${[['bag','ثبت فروش','sale','green'],['box','محصول جدید','addProduct','blue'],['scan','اسکن','scan','violet'],['spark','دستیار','ai','pink']].map(([i,l,a,tn])=>`<button data-act="${a}"><span class="c k-${tn}">${ic(i)}</span>${l}</button>`).join('')}</div>
      ${homeChartH(cur,prev,null)}
      <div class="sec"><div class="h2">سهم کانال‌ها</div><span class="muted small">${lab}</span></div><div class="pad">${share}</div>
      <div class="sec"><div class="h2">پرفروش‌ها</div><span class="muted small">${lab}</span></div><div class="pad">${best}</div>
      <div class="sec"><div class="h2">فروش‌های اخیر</div><button class="link" data-act="sales">همه${ic('chevL')}</button></div><div class="list">${recent.length?recent.map(saleRow).join(''):emptyV('bag','هنوز فروشی ثبت نشده','اولین فروش را ثبت کنید.','ثبت فروش','sale')}</div>
    </div></div>`;}
  const d=desk();const kp=`<div class="kgrid k4">${homeKpisR(cur,prev)}</div>`;
  const attnC=`<div class="wcard ${d?'w340':''}">${wch('نیاز به توجه',at.length?fa(at.length)+' مورد':'همه‌چیز مرتب است')}${at.length?`<div class="attn flush">${at.map(attnRow).join('')}</div>`:`<div class="wnote">${ic('checkc')}کاری منتظر شما نیست.</div>`}</div>`;
  const shareC=`<div class="wcard">${wch('سهم کانال‌ها',lab)}${share}</div>`,bestC=`<div class="wcard">${wch('پرفروش‌ها',lab)}${best}</div>`;
  const hdr=wideHdr('خانه',todayLine());
  if(!d){const tiles=`<div class="atiles">${[['bag','ثبت فروش','sale','green'],['box','محصول جدید','addProduct','blue'],['down','به‌روزرسانی موجودی','stock','violet'],['spark','دستیار','ai','pink']].map(([i,l,a,tn])=>`<button class="atile k-${tn}" data-act="${a}"><span class="c">${ic(i)}</span><b>${l}</b></button>`).join('')}</div>`;
    return `<div class="wpage"><div class="wcol">${hdr}<div class="scroll"><div class="wwrap stagger">${periodH()}${kp}${at.length?attnC:''}${tiles}${homeChartH(cur,prev,false)}<div class="wrow eq">${shareC}${bestC}</div>
      <div class="wcard">${wch('فروش‌های اخیر','',allLink('sales'))}<div class="list flush">${recent.map(saleRow).join('')}</div></div></div></div></div></div>`;}
  return `<div class="wpage"><div class="wcol">${hdr}<div class="scroll"><div class="wwrap stagger">${periodH()}${kp}
    <div class="wrow">${homeChartH(cur,prev,true)}${attnC}</div>
    <div class="wrow">${shareC}${bestC}</div>
    <div class="wcard">${wch('فروش‌های اخیر',`${fa(S.sales.filter(s=>s.status==='done'&&s.t>=sod(Date.now())).length)} فروش امروز`,allLink('sales','همه فروش‌ها'))}${recent.length?`<div class="tbl stbl">${salesHead()}${salesRowsT(recent)}</div>`:emptyV('bag','هنوز فروشی ثبت نشده','اولین فروش را ثبت کنید.','ثبت فروش','sale')}</div>
  </div></div></div></div>`;};
TABS.home.after=el=>kpiCount(el);
/* the old Reports tab now lives inside Home */
TABS.reports=TABS.home;
const _tabAct=A.tab;A.tab=k=>_tabAct(k==='reports'?'home':k==='profile'&&!wide()?'store':k);

/* ---------- STORE (فروشگاه): channels, pricing rules, history, categories, team, subscription, settings ---------- */
const STORE_SECS=[['channels','کانال‌های فروش','link',()=>ChannelsScreen({}),'فروش آنلاین'],['strategies','قاعده‌های قیمت','tag',()=>StratScreen({}),'فروش آنلاین'],['history','تاریخچه تغییرات','history',()=>HistoryScreen({}),'فروش آنلاین'],
  ['cats','دسته‌بندی‌ها','grid',()=>CatsScreen({}),'مدیریت'],['team','تیم','users',()=>TeamScreen({}),'مدیریت'],['plans','اشتراک','crown',()=>PlansScreen({}),'حساب'],['settings','تنظیمات','settings',()=>SettingsScreen({}),'حساب']];
const STORE_FN={channels:ChannelsScreen,strategies:StratScreen,history:HistoryScreen,cats:CatsScreen,team:TeamScreen,plans:PlansScreen,settings:SettingsScreen};
function storeVal(k){const exp=connectedCh().filter(c=>S.channels[c].status==='expired').length;const pl=PLANS.find(p=>p.id===S.sub.plan)||PLANS[1];
  return {channels:[`${fa(connectedCh().length)} وصل`,exp?`<span style="color:var(--red)">${fa(exp)} کانال نیاز به اتصال دارد</span>`:''],strategies:[fa(S.strategies.length),''],history:[fa(S.versions.length),''],cats:[fa(S.cats.length),''],team:[fa(S.team.length)+' نفر',''],plans:[`${fa(S.sub.left)} روز`,`پلن ${pl.name}`],settings:['','']}[k];}
UI.storeSec=UI.storeSec||'channels';
TABS.store=function(){const pl=PLANS.find(p=>p.id===S.sub.plan)||PLANS[1];const exp=connectedCh().some(c=>S.channels[c].status==='expired');
  const shopCard=`<div class="scard"><span class="avatar shopav">${shopInitial()}</span><div class="grow"><b>${esc(S.user.shop)}</b><span>پلن ${pl.name} · ${fa(S.sub.left)} روز مانده</span></div></div>`;
  const groups=[...new Set(STORE_SECS.map(s=>s[4]))];
  const listH=act=>groups.map(g=>`<div class="sec"><div class="h2">${g}</div></div><div class="list">${STORE_SECS.filter(s=>s[4]===g).map(([k,l,i])=>{const [v,sub]=storeVal(k);return li({icon:i,title:l,sub,val:v,act:act(k)});}).join('')}</div>`).join('');
  if(!desk()){if(!wide())return `${rootHdr('فروشگاه')}<div class="scroll"><div class="stagger"><div class="pad">${shopCard}</div>${listH(k=>'storeGo|'+k)}</div></div>`;
    return `<div class="wpage"><div class="wcol">${wideHdr('فروشگاه',esc(S.user.shop))}<div class="scroll"><div class="wwrap"><div class="prgrid"><div class="pcol">${shopCard}<div class="wcard">${listH(k=>'storeGo|'+k)}</div></div></div></div></div></div></div>`;}
  const sec=STORE_SECS.find(s=>s[0]===UI.storeSec)||STORE_SECS[0];
  return `<div class="wpage"><div class="wcol">${wideHdr('فروشگاه',esc(S.user.shop),[],{noSearch:true})}<div class="storewrap"><nav class="snav">${shopCard}${groups.map(g=>`<div class="sgrp">${g}</div>${STORE_SECS.filter(s=>s[4]===g).map(([k,l,i])=>{const [v]=storeVal(k);const bad=k==='channels'&&exp;return `<button class="sitem ${UI.storeSec===k?'on':''}" data-act="storeSec|${k}">${ic(i)}<span class="grow">${l}</span>${bad?'<i class="sdot"></i>':v?`<span class="scnt num">${v}</span>`:''}</button>`;}).join('')}`).join('')}</nav>
    <section class="spane" data-sec="${sec[0]}">${sec[3]()}</section></div></div></div>`;};
TABS.store.after=el=>{const fn=STORE_FN[UI.storeSec];if(desk()&&fn&&fn.after){const p=$('.spane',el);p&&fn.after(p,{});}};
A.storeSec=k=>{UI.storeSec=k;if(k==='plans'){UI.plan=S.sub.plan;UI.cyc=UI.cyc||'m';}haptic();refresh();};
A.storeGo=k=>{const go={channels:A.channels,strategies:A.strategies,history:A.history,cats:A.cats,team:A.team,plans:A.plans,settings:A.settings}[k];go&&go();};
/* on desktop, store pages open inside the فروشگاه page instead of on top of everything */
['channels','strategies','history','cats','team','plans','settings'].forEach(k=>{const orig=A[k];A[k]=(...a)=>{if(desk()&&!UI.stack.length){UI.storeSec=k;if(k==='plans'){UI.plan=S.sub.plan;UI.cyc='m';}if(UI.tab!=='store')switchTab('store');else refresh();sideRender(true);return;}return orig(...a);};});

/* ---------- PROFILE: account only (phones: from the avatar next to the bell) ---------- */
function meBodyH(){const u=S.user;return `<div class="mecard"><span class="avatar">${meInitial()}</span><div class="grow"><b>${esc(u.name)}</b><span>${esc(u.shop)}${u.phone?' · <span class="ltr">'+fa(u.phone)+'</span>':''}</span></div><button class="chip" data-act="editMe">${ic('pencil')}ویرایش</button></div>
  <div class="list">${li({icon:'store',title:'فروشگاه',val:esc(u.shop),act:'tab|store'})}${li({icon:'bell',title:'اعلان‌ها',val:unread()?fa(unread())+' تازه':'',act:'notifs'})}${li({icon:'settings',title:'تنظیمات',act:'settings'})}<button class="li" data-act="logout"><span class="tile" style="color:var(--red)">${ic('logout')}</span><div class="grow t1" style="color:var(--red)">خروج از حساب</div></button></div>`;}
function MeScreen(){return `${navBar('حساب کاربری')}<div class="scroll no-tab"><div class="pad" style="padding-top:4px">${meBodyH()}</div></div>`;}
A.me=()=>{if(wide()){A.nav('profile');return;}push(MeScreen,{});};
TABS.profile=function(){if(!wide())return MeScreen().replace(navBar('حساب کاربری'),rootHdr('حساب کاربری'));return `<div class="wpage"><div class="wcol">${wideHdr('حساب کاربری',esc(S.user.shop),[],{noSearch:true})}<div class="scroll"><div class="wwrap"><div class="prgrid" style="max-width:640px;margin:0 auto"><div class="wcard">${meBodyH()}</div></div></div></div></div></div>`;};
NAVK.MeScreen='profile';

/* ---------- navigation: four places everywhere ---------- */
function railH(k,exp,un){const it=(key,l,i,dot)=>`<button class="ritem ${k===key?'on':''}" data-act="nav|${key}" aria-current="${k===key}"><span class="rp">${ic(i)}${dot?'<i class="rdot"></i>':''}</span><span>${l}</span></button>`;
  return `<div class="rail"><div class="rlogo">${LOGO.replace('logo-big','slogo')}</div><button class="rfab" data-act="railFab" aria-label="جدید">${ic('plus')}</button>
  ${it('home','خانه','home')}${it('products','محصولات','box')}${it('sales','فروش‌ها','doc',un>0)}${it('store','فروشگاه','store',exp)}
  <span class="grow"></span><button class="ravatar ${k==='profile'?'on':''}" data-act="nav|profile" aria-label="حساب کاربری">${meInitial()}</button></div>`;}
function sbarH(k,pend,un,exp){const acc=k==='profile';
  const it=(key,l,i,cnt,dot,cls='')=>`<button class="sitem ${cls} ${k===key?'on':''}" data-act="nav|${key}" aria-current="${k===key}">${ic(i)}<span class="grow">${l}</span>${dot?'<i class="sdot"></i>':''}${cnt?`<span class="scnt num">${fa(cnt)}</span>`:''}</button>`;
  return `<div class="sbar"><div class="sbrand">${LOGO.replace('logo-big','slogo')}<b>الان</b></div>
  ${it('home','خانه','home')}${it('products','محصولات','box')}${it('sales','فروش‌ها','doc',un,false,un?'pend':'')}${it('store','فروشگاه','store',0,exp)}${pend?it('send','ارسال تغییرات','up',pend,false,'pend'):''}
  <span class="grow"></span>
  <button class="suser ${acc?'on':''}" data-act="nav|profile" aria-current="${acc}"><span class="avatar sm">${meInitial()}</span><span class="grow"><b>${esc(S.user.name)}</b><span>${esc(S.user.shop)}</span></span>${ic('chevL')}</button></div>`;}
Object.assign(NAVK,{ChannelsScreen:'store',ChannelScreen:'store',PullScreen:'store',HistoryScreen:'store',VersionScreen:'store',CatsScreen:'store',StratScreen:'store',StrategyEdit:'store',TeamScreen:'store',SettingsScreen:'store',PlansScreen:'store',PaySuccess:'store'});
['channels','history','cats','strategies','team','settings','plans'].forEach(k=>{NAV_GO[k]=['store',()=>A[k]()];});
const _nav=A.nav;A.nav=k=>{if(k==='reports')k='home';if(desk()&&['channels','history','cats','strategies','team','settings','plans'].includes(k)){if(UI.overlay)UI.overlay.close();closeMenu();A[k]();return;}_nav(k);};

/* ===== DESKTOP TOOLS ===== */
P.calendar='<path d="M7 3v3M17 3v3M4 9h16M5.5 5h13A1.5 1.5 0 0 1 20 6.5v12a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5v-12A1.5 1.5 0 0 1 5.5 5z"/>';
P.chevU='<path d="m6 15 6-6 6 6"/>';
P.expand='<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/>';
P.cmd='<path d="M9 6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3z"/>';
const findPV=vid=>{for(const p of S.products){const v=p.variants.find(x=>x.id===vid);if(v)return {p,v};}return null;};
const normCode=s=>String(s||'').trim().replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).toLowerCase();
const byCode=code=>{const c=normCode(code);if(!c)return null;for(const p of S.products)for(const v of p.variants){if(String(v.barcode)===c||v.sku.toLowerCase()===c)return {p,v};}return null;};

/* ---------- stock spreadsheet (desktop) ---------- */
UI.ss=UI.ss||{q:'',cat:-1,low:false,sel:[]};
function ssRows(){const q=normCode(UI.ss.q);const out=[];S.products.forEach(p=>{if(UI.ss.cat>=0&&S.cats[UI.ss.cat]&&p.cat!==S.cats[UI.ss.cat].id)return;
  p.variants.forEach(v=>{if(UI.ss.low&&v.stock>S.settings.low)return;if(q&&!(p.name.toLowerCase().includes(q)||v.sku.toLowerCase().includes(q)||String(v.barcode).includes(q)||vLabel(v).toLowerCase().includes(q)))return;out.push({p,v});});});return out;}
const ssCount=()=>Object.keys(UI.sd).filter(vid=>{const x=findPV(vid);return x&&UI.sd[vid]!==x.v.stock;}).length;
const ssFootH=n=>`<b class="num">${n?fa(n)+' تغییر ذخیره‌نشده':'تغییری نداده‌اید'}</b><span class="muted small">Enter یا ↓ ردیف بعد · ↑ ردیف قبل</span><span class="grow"></span><button class="btn sm gray" data-act="ssReset" ${n?'':'disabled'}>لغو تغییرها</button><button class="btn sm gray" data-act="ssSave|0" ${n?'':'disabled'}>ذخیره</button><button class="btn sm primary" data-act="ssSave|1" ${n?'':'disabled'}>${ic('send')}ذخیره و ارسال به کانال‌ها</button>`;
function ssTableH(rows){if(!rows.length)return emptyV('search','چیزی پیدا نشد','جستجو یا فیلتر را تغییر دهید.');const allSel=rows.every(r=>UI.ss.sel.includes(r.v.id));let lastP='';
  return `<div class="tbl sstbl"><div class="tr th"><span><button class="cbx ${allSel?'on':''}" data-act="ssSelAll" aria-label="انتخاب همه">${ic('check')}</button></span><span>کالا</span><span>تنوع</span><span>کد کالا</span><span>موجودی فعلی</span><span>موجودی جدید</span><span>تغییر</span></div>
  ${rows.map(({p,v})=>{const nv=UI.sd[v.id]??v.stock;const df=nv-v.stock;const same=p.id===lastP;lastP=p.id;const sel=UI.ss.sel.includes(v.id);
    return `<div class="tr ${df?'chg':''} ${sel?'sel':''}" id="ssr-${v.id}"><span><button class="cbx ${sel?'on':''}" data-act="ssSel|${v.id}" aria-label="انتخاب">${ic('check')}</button></span><span class="tcp">${same?'<span class="thsp"></span>':thumbH(p,32)}<span class="grow"><b class="${same?'muted':''}">${esc(p.name)}</b></span></span><span>${esc(vLabel(v))}</span><span class="ltr muted" style="text-align:right">${esc(v.sku)}</span><span class="num ${v.stock<=0?'cred':v.stock<=S.settings.low?'corange':''}">${fa(v.stock)}</span><span><input class="cell num" data-vid="${v.id}" data-on="ssIn|${v.id}" value="${fa(nv)}" inputmode="numeric" aria-label="موجودی جدید ${esc(p.name)} ${esc(vLabel(v))}"></span><span class="num dif ${df>0?'up':df<0?'down':''}" id="ssd-${v.id}">${df?(df>0?'+':'−')+fa(Math.abs(df)):''}</span></div>`;}).join('')}</div>`;}
function StockSheet(){const rows=ssRows(),n=ssCount(),selN=UI.ss.sel.length;
  return `<div class="wpage"><div class="wcol"><div class="wnav"><button class="gbtn" data-act="ssClose" aria-label="بازگشت">${ic('chevR')}</button><div class="wt"><span class="crumb">محصولات · ${fa(S.products.reduce((a,p)=>a+p.variants.length,0))} تنوع</span><h1>به‌روزرسانی موجودی</h1></div><span class="grow"></span>
    <label class="btn sm gray">${ic('down')}ورود از اکسل<input type="file" accept=".csv,text/csv" data-on="ssImport" hidden></label><button class="btn sm gray" data-act="ssExport">${ic('up')}خروجی اکسل</button></div>
  <div class="wtool"><label class="search scanin">${ic('scan')}<input id="ssscan" data-enter="ssScan" placeholder="بارکد را اسکن کنید یا کد کالا را بنویسید و Enter بزنید" autocomplete="off"></label><label class="search">${ic('search')}<input data-on="ssQ" placeholder="جستجو در فهرست" value="${esc(UI.ss.q)}"></label></div>
  <div class="wtool">${chipsRow(['همه',...S.cats.map(c=>c.name)],UI.ss.cat+1,'ssCat')}<button class="chip ${UI.ss.low?'on':''}" data-act="ssLow">${ic('alert')}فقط موجودی کم</button></div>
  ${selN?`<div class="ssbulk"><b>${fa(selN)} ردیف انتخاب شده</b><span class="grow"></span><span>افزودن</span><input class="input sm num" id="ssadd" inputmode="numeric" placeholder="۰"><button class="btn sm gray" data-act="ssBulk|add">اعمال</button><span>تنظیم روی</span><input class="input sm num" id="ssset" inputmode="numeric" placeholder="۰"><button class="btn sm gray" data-act="ssBulk|set">اعمال</button><button class="textbtn" data-act="ssSelNone">لغو انتخاب</button></div>`:''}
  <div class="scroll" id="ssl"><div class="wcard tblcard">${ssTableH(rows)}</div></div>
  <div class="ssfoot ${n?'on':''}" id="ssfoot">${ssFootH(n)}</div></div></div>`;}
StockSheet.after=el=>{setTimeout(()=>{const i=$('#ssscan',el);i&&!document.activeElement.classList.contains('cell')&&i.focus();},60);};
const ssRender=()=>{const top=UI.stack[UI.stack.length-1];if(!top||top.fn!==StockSheet)return;renderInto(top.el,StockSheet);};
ON.ssIn=(val,vid,t,e)=>{const x=findPV(vid);if(!x)return;const s=normCode(val);const n=s===''?x.v.stock:Math.max(0,parseInt(s,10)||0);UI.sd[vid]=n;if(e&&e.type==='change')t.value=fa(n);
  const df=n-x.v.stock;const d=$('#ssd-'+vid);if(d){d.textContent=df?(df>0?'+':'−')+fa(Math.abs(df)):'';d.className='num dif '+(df>0?'up':df<0?'down':'');}const r=$('#ssr-'+vid);r&&r.classList.toggle('chg',!!df);
  const c=ssCount();const f=$('#ssfoot');if(f){f.innerHTML=ssFootH(c);f.classList.toggle('on',!!c);}};
ON.ssQ=v=>{UI.ss.q=v;const l=$('#ssl');if(l)l.innerHTML=`<div class="wcard tblcard">${ssTableH(ssRows())}</div>`;};
A.ssCat=i=>{UI.ss.cat=+i-1;ssRender();};A.ssLow=()=>{UI.ss.low=!UI.ss.low;ssRender();};
A.ssSel=vid=>{const s=UI.ss.sel;const i=s.indexOf(vid);if(i>=0)s.splice(i,1);else s.push(vid);ssRender();};
A.ssSelAll=()=>{const ids=ssRows().map(r=>r.v.id);const all=ids.every(id=>UI.ss.sel.includes(id));UI.ss.sel=all?UI.ss.sel.filter(id=>!ids.includes(id)):[...new Set([...UI.ss.sel,...ids])];ssRender();};
A.ssSelNone=()=>{UI.ss.sel=[];ssRender();};
A.ssBulk=mode=>{const inp=$(mode==='add'?'#ssadd':'#ssset');const n=parseInt(normCode(inp&&inp.value),10);if(isNaN(n)){toast('عدد را وارد کنید','','err');return;}
  UI.ss.sel.forEach(vid=>{const x=findPV(vid);if(!x)return;const cur=UI.sd[vid]??x.v.stock;UI.sd[vid]=Math.max(0,mode==='add'?cur+n:n);});toast(`${fa(UI.ss.sel.length)} ردیف تغییر کرد`,'برای ثبت، «ذخیره» را بزنید');ssRender();};
A.ssScan=t=>{const x=byCode(t.value);if(!x){toast('کالایی با این کد پیدا نشد',esc(t.value),'err');t.select();return;}const cur=UI.sd[x.v.id]??x.v.stock;UI.sd[x.v.id]=cur+1;haptic();
  if(!ssRows().some(r=>r.v.id===x.v.id)){UI.ss.q='';UI.ss.cat=-1;UI.ss.low=false;}ssRender();
  requestAnimationFrame(()=>{const r=$('#ssr-'+x.v.id);if(r){r.scrollIntoView({block:'center'});r.classList.remove('flash');void r.offsetWidth;r.classList.add('flash');}const i=$('#ssscan');if(i){i.value='';i.focus();}});
  toast(`${esc(x.p.name)} · ${esc(vLabel(x.v))}`,`موجودی جدید: ${fa(cur+1)}`,'ok');};
A.ssReset=()=>{UI.sd={};ssRender();};
A.ssClose=()=>{if(ssCount())confirmSheet('تغییرها ذخیره نشده‌اند','اگر بیرون بروید، عددهایی که وارد کرده‌اید پاک می‌شود.','بیرون برو',()=>{UI.sd={};pop();});else pop();};
A.ssSave=send=>{let n=0;S.products.forEach(p=>p.variants.forEach(v=>{if(UI.sd[v.id]!=null&&UI.sd[v.id]!==v.stock){v.stock=UI.sd[v.id];n++;}}));UI.sd={};save();
  if(+send&&pendingCount()){replace(SendScreen,{});toast('موجودی ذخیره شد',`${fa(n)} تنوع · حالا به کانال‌ها بفرستید`,'ok');}else{ssRender();toast('موجودی ذخیره شد',`${fa(n)} تنوع به‌روز شد`,'ok');}};
A.ssExport=()=>{const rows=[['کد کالا','بارکد','محصول','تنوع','موجودی']];S.products.forEach(p=>p.variants.forEach(v=>rows.push([v.sku,v.barcode,p.name,vLabel(v),v.stock])));
  const csv='﻿'+rows.map(r=>r.map(x=>`"${String(x).replace(/"/g,'""')}"`).join(',')).join('\n');
  try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='alan-stock.csv';document.body.appendChild(a);a.click();a.remove();}catch(e){}
  toast('فایل اکسل آماده شد',`${fa(rows.length-1)} ردیف · کد کالا و موجودی`,'ok');};
ON.ssImport=(v,t)=>{const f=t.files&&t.files[0];if(!f)return;const rd=new FileReader();rd.onload=()=>{let m=0,miss=0;String(rd.result).split(/\r?\n/).forEach(line=>{const cells=line.split(/[,;\t]/).map(c=>c.replace(/^"|"$/g,'').trim());if(cells.length<2)return;
    const x=byCode(cells[0])||byCode(cells[1]);const n=parseInt(normCode(cells[cells.length-1]),10);if(!x||isNaN(n)){if(/\d/.test(line))miss++;return;}UI.sd[x.v.id]=Math.max(0,n);m++;});
    ssRender();toast(`${fa(m)} ردیف از فایل خوانده شد`,miss?`${fa(miss)} ردیف پیدا نشد`:'برای ثبت، «ذخیره» را بزنید',m?'ok':'err');};rd.readAsText(f);};
document.addEventListener('keydown',e=>{const t=e.target;if(!t.classList||!t.classList.contains('cell'))return;if(!['Enter','ArrowDown','ArrowUp'].includes(e.key))return;e.preventDefault();
  const i=$$('.cell').indexOf(t);const j=e.key==='ArrowUp'?i-1:i+1;t.dispatchEvent(new Event('change',{bubbles:true}));requestAnimationFrame(()=>{const n=$$('.cell')[j];if(n){n.focus();n.select();}});});
document.addEventListener('focusin',e=>{if(e.target.classList&&e.target.classList.contains('cell'))setTimeout(()=>e.target.select(),0);});
const _stock=A.stock;A.stock=()=>{if(!desk())return _stock();UI.sd={};UI.ss={q:'',cat:-1,low:false,sel:[]};push(StockSheet,{});};
const _low=A.lowStock;A.lowStock=()=>{if(!desk())return _low();UI.sd={};UI.ss={q:'',cat:-1,low:true,sel:[]};push(StockSheet,{});};
NAVK.StockSheet='products';

/* ---------- side panels (desktop): product and sale detail over the list ---------- */
UI.pp=null;UI.spp=null;
const _plw=plistWide;plistWide=function(ps,pend){UI._plIds=(UI.pview==='variants'?[...new Set(ps.map(p=>p.id))]:ps.map(p=>p.id));let h=_plw(ps,pend).replace(/data-act="product\|/g,'data-act="ppOpen|');if(UI.pp)h=h.split(`data-act="ppOpen|${UI.pp}"`).join(`data-act="ppOpen|${UI.pp}" aria-selected="true"`);return h;};
const _srt=salesRowsT;salesRowsT=function(list){let h=_srt(list).replace(/data-act="saleDetail\|/g,'data-act="spOpen|');if(UI.spp)h=h.split(`data-act="spOpen|${UI.spp}"`).join(`data-act="spOpen|${UI.spp}" aria-selected="true"`);return h;};
const _stb=salesTblH;salesTblH=function(l){UI._slIds=l.map(s=>s.id);return _stb(l);};
const panelHead=(title,sub,ids,cur,openAct,closeAct,stepAct)=>{const i=ids?ids.indexOf(cur):-1;return `<div class="sph"><div class="wt grow">${sub?`<span class="crumb">${sub}</span>`:''}<h2>${title}</h2></div>
  <span class="sps"><button class="gbtn sm" data-act="${stepAct}|-1" ${i<=0?'disabled':''} aria-label="قبلی (↑)" title="قبلی (↑)">${ic('chevU')}</button><button class="gbtn sm" data-act="${stepAct}|1" ${i<0||i>=ids.length-1?'disabled':''} aria-label="بعدی (↓)" title="بعدی (↓)">${ic('chevD')}</button></span><button class="gbtn sm" data-act="${openAct}" aria-label="صفحه کامل" title="صفحه کامل">${ic('expand')}</button><button class="gbtn sm" data-act="${closeAct}" aria-label="بستن (Esc)" title="بستن (Esc)">${ic('x')}</button></div>`;};
function productPanelH(pid){const p=P_(pid);if(!p)return '';UI.vsel=UI.vsel||{};const v=V_(p,UI.vsel[pid])||p.variants[0];UI.vsel[pid]=v.id;const chg=changesFor(p);
  const stl={off:'<span class="spill neu">وصل نیست</span>',fail:'<span class="spill err">ارسال نشد</span>',pending:'<span class="spill acc">ارسال‌نشده</span>',ok:'<span class="spill ok">به‌روز</span>'};
  const rows=Object.keys(OCH).map(cid=>{const conn=S.channels[cid]&&S.channels[cid].connected;if(!conn)return `<div class="tr"><span class="tch">${chB(cid,26)}${OCH[cid].name}</span><span></span><span class="muted small">وصل نیست</span><span></span><span><button class="textbtn" data-act="connect|${cid}">وصل کنید</button></span></div>`;
    const on=vOn(p,v,cid);const o=vch(v,cid);const st=chStatus(p,cid);
    return `<div class="tr ${on?'':'off'}"><span class="tch">${chB(cid,26)}${OCH[cid].name}</span><span>${tg(on,`ppTog|${pid}|${v.id}|${cid}`)}</span><span><input class="cell num" ${on?'':'disabled'} data-on="ppPrice|${pid}|${v.id}|${cid}" value="${o.price?money(o.price):''}" placeholder="${money(chPrice(p,cid)||p.price)}" inputmode="numeric" aria-label="قیمت ${OCH[cid].name}"></span><span><input class="cell num" ${on?'':'disabled'} data-on="ppCap|${pid}|${v.id}|${cid}" value="${o.stock!=null?fa(o.stock):''}" placeholder="${fa(v.stock)}" inputmode="numeric" aria-label="موجودی قابل فروش ${OCH[cid].name}"></span><span>${on?stl[st]:'<span class="spill neu">فروخته نمی‌شود</span>'}</span></div>`;}).join('');
  return `${panelHead(esc(p.name),esc(catName(p.cat)),UI._plIds,pid,`ppFull|${pid}`,'ppClose','ppStep')}<div class="spb">
    <div class="pptop"><div class="pimg">${p.img?`<img src="${p.img}" alt="">`:`<div class="noimg">${ic('image')}</div>`}</div><div class="grow"><div class="muted small">${p.attrs.length?p.attrs.map(a=>`${fa(a.values.length)} ${esc(a.name)}`).join('، '):'بدون تنوع'}</div><div class="pprice num">${toman(p.price)}</div><button class="textbtn" data-act="editPrice|${pid}">تغییر قیمت پایه</button></div></div>
    ${varPicker(p,v)}
    <div class="ppinfo"><div><span>کد کالا</span><b class="ltr">${esc(v.sku)}</b></div><div><span>بارکد</span><b class="num">${fa(v.barcode)}</b></div><div><span>موجودی انبار</span><input class="cell num big" data-on="ppStock|${pid}|${v.id}" value="${fa(v.stock)}" inputmode="numeric" aria-label="موجودی انبار"></div></div>
    <div class="h3">قیمت و موجودی در کانال‌ها <span class="muted small">${p.variants.length>1?'تنوع '+esc(v.opts.join('، ')):''}</span></div>
    <div class="tbl pptbl"><div class="tr th"><span>کانال</span><span>فروش</span><span>قیمت جدا</span><span>سقف موجودی</span><span>وضعیت</span></div>${rows}</div>
    <p class="muted small" style="margin:6px 2px 0;line-height:1.9">قیمت جدا و سقف موجودی را خالی بگذارید تا از قاعده کانال و موجودی انبار پیروی کند.</p>
    ${chg.length?`<div class="pinfo">${ic('alert')}<div class="grow"><b>${fa(chg.length)} تغییر هنوز ارسال نشده</b><span>${chg.slice(0,3).map(changeText).join('، ')}${chg.length>3?' و…':''}</span></div><button class="btn sm primary" data-act="send|${pid}">ارسال</button></div>`:''}
  </div>`;}
function salePanelH(id){const s=S.sales.find(x=>x.id===id);if(!s)return '';const c=SCH[s.channel]||SCH.other;const done=s.status==='done';const sub=s.items.reduce((a,i)=>a+i.price*i.qty,0);
  return `${panelHead(`فروش ${fa(s.no)}`,done?'ثبت‌شده':'لغوشده',UI._slIds,id,`saleDetail|${id}`,'spClose','spStep')}<div class="spb">
    <div class="spamt"><div class="num"><b>${money(saleTotal(s))}</b><small>تومان</small></div><span class="tch">${chB(s.channel,24)}${c.name} · ${dayFull(s.t)} ${jLabel(s.t)} · ساعت ${timeStr(s.t)}</span>${done?'':'<span class="spill err">لغوشده</span>'}</div>
    <div class="h3">کالاها <span class="muted small">${fa(saleQty(s))} عدد</span></div>
    <div class="list flush">${s.items.map(i=>{const p=P_(i.pid);const v=p&&V_(p,i.vid);return `<button class="li" data-act="${p?'ppFrom|'+p.id:''}">${thumbH(p,40)}<div class="grow"><div class="t1">${esc(p?p.name:'محصول حذف‌شده')}</div><div class="t2">${v&&v.opts.length?esc(vLabel(v))+' · ':''}${fa(i.qty)} × ${money(i.price)}</div></div><span class="val num">${money(i.qty*i.price)}</span></button>`;}).join('')}</div>
    <div class="spkv"><div><span>جمع کالاها</span><b class="num">${money(sub)}</b></div>${s.discount?`<div><span>تخفیف</span><b class="num">−${money(s.discount)}</b></div>`:''}${s.extra?`<div><span>هزینه ارسال</span><b class="num">${money(s.extra)}</b></div>`:''}<div class="tot"><span>مبلغ نهایی</span><b class="num">${toman(saleTotal(s))}</b></div></div>
    ${s.buyer?`<div class="h3">خریدار</div><div class="spkv"><div><span>نام یا موبایل</span><b>${esc(s.buyer)}</b></div></div>`:''}
    ${done?`<button class="btn danger" style="margin-top:16px" data-act="cancelSale|${id}">لغو این فروش</button>`:''}</div>`;}
const withPanel=(html,panel)=>panel?html.replace(/<\/div><\/div>$/,`</div><aside class="spanel" role="dialog" aria-label="جزئیات">${panel}</aside></div>`):html;
const _tp=TABS.products;TABS.products=function(p){const h=_tp(p);return desk()&&UI.pp&&P_(UI.pp)?withPanel(h,productPanelH(UI.pp)):h;};TABS.products.after=_tp.after;
const _ts=TABS.sales;TABS.sales=function(p){const h=_ts(p);return desk()&&UI.spp&&S.sales.find(s=>s.id===UI.spp)?withPanel(h,salePanelH(UI.spp)):h;};TABS.sales.after=_ts.after;
A.ppOpen=pid=>{UI.pp=UI.pp===pid?null:pid;haptic();refresh();};A.ppClose=()=>{UI.pp=null;refresh();};
A.ppStep=d=>{const ids=UI._plIds||[];const i=ids.indexOf(UI.pp)+(+d);if(i>=0&&i<ids.length){UI.pp=ids[i];refresh();requestAnimationFrame(()=>{const r=$('[aria-selected="true"]');r&&r.scrollIntoView({block:'nearest'});});}};
A.ppFrom=pid=>{UI.spp=null;UI.pp=pid;switchTab('products');};
A.spOpen=id=>{if(!desk()||UI.tab!=='sales'||UI.stack.length)return A.saleDetail(id);const s=S.sales.find(x=>x.id===id);if(s&&s.seen===false){s.seen=true;save();sideRender&&sideRender(true);}UI.spp=UI.spp===id?null:id;haptic();refresh();};
A.spClose=()=>{UI.spp=null;refresh();};
A.spStep=d=>{const ids=UI._slIds||[];const i=ids.indexOf(UI.spp)+(+d);if(i>=0&&i<ids.length){A.spOpen(ids[i]);requestAnimationFrame(()=>{const r=$('[aria-selected="true"]');r&&r.scrollIntoView({block:'nearest'});});}};
const ppRefresh=()=>requestAnimationFrame(()=>{const a=document.activeElement;const key=a&&a.dataset&&a.dataset.on;refresh();if(key){const n=document.querySelector(`[data-on="${key}"]`);n&&n.focus();}});
A.ppTog=(pid,vid,cid)=>{const p=P_(pid),v=V_(p,vid);if(!p.ch[cid]||!p.ch[cid].on){p.ch[cid]={...(p.ch[cid]||{}),on:true};setVch(v,cid,{off:false});}else setVch(v,cid,{off:!vch(v,cid).off});save();refresh();};
ON.ppPrice=(val,pid,vid,cid,t,e)=>{if(!e||e.type!=='change')return;const p=P_(pid),v=V_(p,vid);const n=parseNum(val);setVch(v,cid,{price:n&&n!==chPrice(p,cid)?n:null});save();ppRefresh();toast(n?'قیمت جدا ذخیره شد':'قیمت از قاعده کانال پیروی می‌کند','','ok');};
ON.ppCap=(val,pid,vid,cid,t,e)=>{if(!e||e.type!=='change')return;const v=V_(P_(pid),vid);const s=normCode(val);setVch(v,cid,{stock:s===''?null:Math.max(0,parseInt(s,10)||0)});save();ppRefresh();};
ON.ppStock=(val,pid,vid,t,e)=>{if(!e||e.type!=='change')return;const v=V_(P_(pid),vid);const n=Math.max(0,parseInt(normCode(val),10)||0);if(n===v.stock)return;v.stock=n;save();ppRefresh();toast('موجودی ذخیره شد','برای کانال‌ها ارسال کنید','ok');};
document.addEventListener('keydown',e=>{if(!desk()||UI.overlay||UI.stack.length)return;const typing=/INPUT|TEXTAREA|SELECT/.test(e.target.tagName);
  if(e.key==='Escape'){if(UI.pp&&UI.tab==='products'){A.ppClose();e.preventDefault();}else if(UI.spp&&UI.tab==='sales'){A.spClose();e.preventDefault();}return;}
  if(typing||!['ArrowDown','ArrowUp'].includes(e.key))return;const d=e.key==='ArrowDown'?1:-1;if(UI.pp&&UI.tab==='products'){e.preventDefault();A.ppStep(d);}else if(UI.spp&&UI.tab==='sales'){e.preventDefault();A.spStep(d);}});
const _sw=switchTab;switchTab=function(k){if(k!=='products')UI.pp=null;if(k!=='sales')UI.spp=null;return _sw(k);};
const _apFull=A.product;A.ppFull=pid=>_apFull(pid);A.product=(pid,...a)=>{if(desk()&&!UI.stack.length&&UI.tab==='products'){UI.pp=pid;refresh();return;}return _apFull(pid,...a);};

/* ---------- add product on one page (desktop) ---------- */
function npBodyD(step){const d=UI.np;const keep=[d.step,d.err];d.step=step;if(d.errStep!==step)d.err='';let h=_AddProduct();[d.step,d.err]=keep;const a=h.indexOf('id="npb">');const b=h.lastIndexOf('</div>\n  <div class="bottom">');return a>0&&b>a?h.slice(a+9,b):'';}
const _AddProduct=AddProduct;
AddProduct=function AddProduct(p){if(!desk())return _AddProduct(p);const d=UI.np;const combos=npCombos();const st=s=>strat(S.channels[s]?S.channels[s].strategy:'s_base');
  const prev=`<div class="wcard npprev"><div class="pimg">${d.img?`<img src="${d.img}" alt="">`:`<div class="noimg">${ic('image')}</div>`}</div><div class="muted small">${esc(catName(d.cat))}</div><h2 class="ptitle">${esc(d.name)||'<span class="muted">نام محصول</span>'}</h2><div class="pprice num">${d.price?toman(d.price):'<span class="muted">قیمت</span>'}</div>
    <div class="list flush">${Object.keys(OCH).filter(c=>S.channels[c]&&S.channels[c].connected).map(c=>`<div class="li">${chB(c,28)}<div class="grow t1">${OCH[c].name}</div><span class="val num">${d.ch[c]?(d.price?money(applyStr(d.price,st(c))):'—'):'خاموش'}</span></div>`).join('')}</div>
    <div class="muted small">${combos.length?fa(combos.length)+' تنوع':'بدون تنوع'} · ${fa(combos.length?combos.reduce((a,o)=>a+(d.stocks[o.join('|')]||0),0):d.single)} عدد</div></div>`;
  const secs=[['۱','عکس و مشخصات'],['۲','قیمت و کانال‌ها'],['۳','تنوع و موجودی']];
  return `<div class="wpage"><div class="wcol"><div class="wnav"><button class="gbtn" data-act="npCancel" aria-label="انصراف">${ic('x')}</button><div class="wt"><span class="crumb">محصولات</span><h1>محصول جدید</h1></div><span class="grow"></span><button class="btn sm gray" data-act="npCancel">انصراف</button><button class="btn sm primary" data-act="npCreateD">${ic('check')}ساخت محصول</button></div>
  <div class="scroll" id="npb"><div class="wwrap"><div class="npgrid"><div class="npform">${secs.map(([n,t],i)=>`<div class="wcard npsec" id="nps-${i+1}"><div class="nph2"><span class="npn">${n}</span><b>${t}</b></div>${npBodyD(i+1)}</div>`).join('')}</div>${prev}</div></div></div></div></div>`;};
A.npCreateD=()=>{const d=UI.np;if(!d.name.trim()){d.err='نام محصول را بنویسید';d.errStep=1;npRender();setTimeout(()=>{const s=$('#nps-1');s&&s.scrollIntoView({block:'start',behavior:'smooth'});},50);return;}
  if(!d.price){d.err='قیمت را وارد کنید';d.errStep=2;npRender();setTimeout(()=>{const s=$('#nps-2');s&&s.scrollIntoView({block:'start',behavior:'smooth'});},50);return;}d.err='';npCreate();};

/* ---------- send changes: review table with checkboxes (desktop) ---------- */
UI.sendSel=null;
const _SendScreen=SendScreen;
SendScreen=function SendScreen(params){if(!desk())return _SendScreen(params);const pend=pendingAll();if(!pend.length)return _SendScreen(params);
  const rows=pend.flatMap(({p,ch})=>ch.map(c=>({p,c,k:p.id+'|'+c.cid})));if(!UI.sendSel)UI.sendSel=rows.filter(r=>S.channels[r.c.cid].status!=='expired').map(r=>r.k);
  const sel=UI.sendSel.filter(k=>rows.some(r=>r.k===k));const chs=[...new Set(sel.map(k=>k.split('|')[1]))];const all=rows.every(r=>sel.includes(r.k));
  return `<div class="wpage"><div class="wcol"><div class="wnav"><button class="gbtn" data-act="sendBack" aria-label="بازگشت">${ic('chevR')}</button><div class="wt"><span class="crumb">همگام‌سازی</span><h1>ارسال تغییرات</h1></div><span class="grow"></span><button class="btn sm primary" data-act="doSendD" ${sel.length?'':'disabled'}>${ic('send')}ارسال ${fa(sel.length)} تغییر به ${fa(chs.length)} کانال</button></div>
  <div class="scroll"><div class="wwrap">${connectedCh().filter(c=>S.channels[c].status==='expired').map(c=>`<button class="wwarn" data-act="reconnect|${c}">${chB(c,22)}<span class="grow">اتصال ${OCH[c].name} منقضی شده؛ تغییرهای آن تا وصل شدن دوباره ارسال نمی‌شود</span><b>وصل شوید</b></button>`).join('')}
    <div class="wcard tblcard"><div class="tbl sndtbl"><div class="tr th"><span><button class="cbx ${all?'on':''}" data-act="sendAll">${ic('check')}</button></span><span>محصول</span><span>کانال</span><span>تغییر</span><span>وضعیت</span></div>
    ${rows.map(r=>{const on=sel.includes(r.k);const bad=S.channels[r.c.cid].status==='expired';return `<div class="tr ${on?'sel':''}"><span><button class="cbx ${on?'on':''}" data-act="sendTog|${r.k}">${ic('check')}</button></span><span class="tcp">${thumbH(r.p,32)}<span class="grow"><b>${esc(r.p.name)}</b></span></span><span class="tch">${chB(r.c.cid,24)}${OCH[r.c.cid].name}</span><span class="num">${changeText(r.c)}</span><span>${bad?'<span class="spill err">اتصال منقضی</span>':'<span class="spill acc">آماده ارسال</span>'}</span></div>`;}).join('')}</div></div></div></div></div></div>`;};
A.sendTog=(pid,cid)=>{const k=pid+'|'+cid;const s=UI.sendSel||[];const i=s.indexOf(k);if(i>=0)s.splice(i,1);else s.push(k);UI.sendSel=s;refresh();};
A.sendAll=()=>{const rows=pendingAll().flatMap(({p,ch})=>ch.map(c=>p.id+'|'+c.cid));UI.sendSel=rows.every(k=>(UI.sendSel||[]).includes(k))?[]:rows;refresh();};
A.sendBack=()=>{UI.sendSel=null;pop();};
A.doSendD=()=>{const sel=UI.sendSel||[];const pend=pendingAll().map(x=>({pid:x.p.id,ch:x.ch.filter(c=>sel.includes(x.p.id+'|'+c.cid))})).filter(x=>x.ch.length);const chs=[...new Set(pend.flatMap(x=>x.ch.map(c=>c.cid)))];UI.sendSel=null;replace(SendProgress,{chs,pend,sel});};
const _send=A.send;A.send=(...a)=>{UI.sendSel=null;return _send(...a);};

/* ---------- «جدید» menu and ⌘K (desktop) ---------- */
A.newMenu=t=>{if(UI.nmenu){closeNewMenu();return;}const dev=$('#dev');const btn=(t&&t.nodeType===1?t:null)||$$('[data-act="newMenu"]').find(e=>e.offsetParent);if(!btn)return;const r=btn.getBoundingClientRect(),dr=dev.getBoundingClientRect();const k=dr.width/dev.clientWidth||1;
  const sc=document.createElement('div');sc.className='npscrim';dev.appendChild(sc);sc.addEventListener('click',closeNewMenu);
  const m=document.createElement('div');m.className='dmenu';m.style.top=((r.bottom-dr.top)/k+8)+'px';m.style.left=Math.max(16,(r.left-dr.left)/k)+'px';
  m.innerHTML=[['محصول جدید','box','addProduct','N'],['به‌روزرسانی موجودی','down','stock','S'],['دسته جدید','grid','addCat',''],['دستیار هوشمند','spark','ai','']].map(([l,i,a,kb])=>`<button data-act="nm|${a}"><span class="kic k-blue">${ic(i)}</span><span class="grow">${l}</span>${kb?`<kbd>${kb}</kbd>`:''}</button>`).join('');
  dev.appendChild(m);requestAnimationFrame(()=>m.classList.add('in'));UI.nmenu={sc,m};};
function closeNewMenu(){if(!UI.nmenu)return;const {sc,m}=UI.nmenu;UI.nmenu=null;sc.remove();m.remove();}
A.nm=a=>{closeNewMenu();A[a]&&A[a]();};
const _cm2=closeMenu;closeMenu=function(){_cm2();closeNewMenu();};
/* command palette */
function palItems(q){const qq=normCode(q);const acts=[['ثبت فروش','bag','sale'],['محصول جدید','box','addProduct'],['به‌روزرسانی موجودی','down','stock'],['ارسال تغییرات','send','send'],['فروش‌های تازه','bell','newOrders'],['خانه','home','nav|home'],['محصولات','box','nav|products'],['فروش‌ها','doc','nav|sales'],['فروشگاه','store','nav|store'],['کانال‌های فروش','link','channels'],['قاعده‌های قیمت','tag','strategies'],['دسته‌بندی‌ها','grid','cats'],['تیم','users','team'],['تنظیمات','settings','settings'],['اشتراک','crown','plans']];
  const a=acts.filter(([l])=>!qq||l.includes(q.trim())).map(([l,i,act])=>({g:'کارها و صفحه‌ها',l,i,act}));
  const ps=qq?S.products.filter(p=>p.name.includes(q.trim())||p.variants.some(v=>v.sku.toLowerCase().includes(qq)||String(v.barcode).includes(qq))).slice(0,6).map(p=>({g:'محصولات',l:p.name,sub:fa(totalStock(p))+' عدد · '+money(p.price),img:p,act:'palProd|'+p.id})):[];
  const ss=qq&&/^\d+$/.test(qq)?S.sales.filter(s=>String(s.no).includes(qq)).slice(0,5).map(s=>({g:'فروش‌ها',l:'فروش '+fa(s.no),sub:(SCH[s.channel]||SCH.other).name+' · '+money(saleTotal(s)),i:'doc',act:'palSale|'+s.id})):[];
  return [...ps,...ss,...a].slice(0,14);}
function palListH(){const it=palItems(UI.palQ||'');UI.palIt=it;UI.palI=Math.min(UI.palI||0,Math.max(0,it.length-1));let g='';
  return it.length?it.map((x,k)=>`${x.g!==g?(g=x.g,`<div class="palg">${g}</div>`):''}<button class="palr ${k===UI.palI?'on':''}" data-act="palGo|${k}">${x.img?thumbH(x.img,30):`<span class="kic k-blue">${ic(x.i)}</span>`}<span class="grow">${esc(x.l)}${x.sub?`<small>${x.sub}</small>`:''}</span>${k===UI.palI?'<kbd>Enter</kbd>':''}</button>`).join(''):`<div class="wnote">${ic('search')}چیزی پیدا نشد.</div>`;}
A.palette=()=>{if(UI.pal)return;closeMenu();UI.palQ='';UI.palI=0;const dev=$('#dev');const sc=document.createElement('div');sc.className='palscrim';dev.appendChild(sc);sc.addEventListener('click',closePal);
  const p=document.createElement('div');p.className='pal';p.innerHTML=`<label class="palin">${ic('search')}<input id="palq" placeholder="جستجوی محصول، کد کالا، بارکد، شماره فروش یا یک کار" autocomplete="off"><kbd>Esc</kbd></label><div class="pall" id="pall">${palListH()}</div>`;dev.appendChild(p);
  const inp=$('#palq',p);inp.addEventListener('input',()=>{UI.palQ=inp.value;UI.palI=0;$('#pall').innerHTML=palListH();});
  inp.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();UI.palI=Math.max(0,Math.min((UI.palIt||[]).length-1,UI.palI+(e.key==='ArrowDown'?1:-1)));$('#pall').innerHTML=palListH();}else if(e.key==='Enter'){e.preventDefault();A.palGo(UI.palI);}else if(e.key==='Escape'){closePal();}});
  requestAnimationFrame(()=>{p.classList.add('in');inp.focus();});UI.pal={sc,p};};
function closePal(){if(!UI.pal)return;const {sc,p}=UI.pal;UI.pal=null;sc.remove();p.remove();}
A.palGo=k=>{const x=(UI.palIt||[])[+k];closePal();if(!x)return;const [n,...a]=x.act.split('|');A[n]&&A[n](...a);};
A.palSale=id=>{if(desk()){UI.sr={p:'all'};UI.sst=0;UI.sch=[];UI.spp=id;switchTab('sales');}else A.saleDetail(id);};
A.palProd=pid=>{if(desk()){UI.pp=pid;switchTab('products');}else A.product(pid);};
document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'&&wide()){e.preventDefault();e.stopImmediatePropagation();UI.pal?closePal():A.palette();}},true);
/* desktop top bar: a «جدید» menu next to ثبت فروش, and the search opens the palette */
const _wideHdr=wideHdr;wideHdr=function(title,sub,btns=[],o={}){let h=_wideHdr(title,sub,btns,o);if(UI.bp!=='d')return h;
  h=h.replace(/<label class="dsearch">[\s\S]*?<\/label>/,`<button class="dsearch" data-act="palette">${ic('search')}<span class="grow">جستجو یا یک کار…</span><kbd>⌘K</kbd></button>`);
  h=h.replace(/<button class="btn sm gray" data-act="addProduct">[\s\S]*?<\/button>/,`<button class="btn sm gray" data-act="newMenu">${ic('plus')}جدید${ic('chevD')}</button>`);return h;};

const _npName=ON.npName;ON.npName=(v,...a)=>{_npName(v,...a);const t=$('.npprev .ptitle');if(t)t.innerHTML=esc(v)||'<span class="muted">نام محصول</span>';};
/* single-key shortcuts on desktop (N new product, S stock), only when nothing is being typed */
document.addEventListener('keydown',e=>{if(!desk()||UI.ob||UI.overlay||UI.pal||e.metaKey||e.ctrlKey||e.altKey)return;if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.target.isContentEditable)return;
  if(e.code==='KeyN'){e.preventDefault();closeMenu();A.addProduct();}else if(e.code==='KeyS'&&!(UI.stack.length&&UI.stack[UI.stack.length-1].fn===StockSheet)){e.preventDefault();closeMenu();A.stock();}});
