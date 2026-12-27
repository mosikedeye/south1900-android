/* Android DFB official registrations and kickoff data. Independent from club first-team snapshot.
   Native bridge only reads a fixed official URL and returns validated JSON; no remote HTML is executed. */
(function(){
'use strict';
const SOURCE='https://datencenter.dfb.de/en/competitions/12/seasons/2026-2027/teams/209?datacenter_name=data-center';
const LABELS={GK:'门将',DF:'后卫',FIELD:'场上球员',MF:'中场',FW:'前锋'};
const KINDS={added:'新列入注册名单',removed:'不再列入注册名单',term:'注册期限变更'};
let snapshot=null,status='snapshot';
const stylesheet=document.createElement('link');stylesheet.rel='stylesheet';stylesheet.href='apk-sync.css';document.head.append(stylesheet);
const integer=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
const id=v=>typeof v==='string'&&/^\d{1,9}$/.test(v);
const date=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v));
const time=v=>typeof v==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(v);
const knownTeam=x=>['FCB','KOE','FCU','M05','B04','BVB','BMG','SGE','FCA','S04','HSV','RBL','SCF','SCP','ELV','TSG','VFB','SVW'].includes(x);
const validName=n=>typeof n==='string'&&n.length>=2&&n.length<=80&&!/[<>\x00-\x1f]/.test(n);
function validate(raw){
 if(!raw||raw.schema!==1||raw.source!==SOURCE||!Number.isFinite(raw.checkedAt)||raw.checkedAt<Date.UTC(2026,0,1)||raw.checkedAt>Date.now()+86400000)throw Error('invalid source');
 if(!Array.isArray(raw.roster)||raw.roster.length<18||raw.roster.length>65||new Set(raw.roster.map(x=>x.id)).size!==raw.roster.length||raw.roster.some(p=>!id(p.id)||!validName(p.name)||!integer(p.number,-1,999)||!Object.prototype.hasOwnProperty.call(LABELS,p.position)||!['from','until'].every(k=>p[k]===''||date(p[k]))||(p.from&&p.until&&p.from>p.until)))throw Error('invalid roster');
 if(!Array.isArray(raw.fixtures)||raw.fixtures.length!==34||new Set(raw.fixtures.map(x=>x.round)).size!==34||new Set(raw.fixtures.map(x=>x.id)).size!==34||raw.fixtures.some(f=>!integer(f.round,1,34)||!id(f.id)||!knownTeam(f.home)||!knownTeam(f.away)||f.home===f.away||![f.home,f.away].includes('FCB')||!((f.date===''&&f.time==='')||(date(f.date)&&time(f.time)&&f.date>='2026-07-01'&&f.date<='2027-06-30'))))throw Error('invalid schedule');
 const changes=Array.isArray(raw.changes)?raw.changes.slice(0,20).filter(x=>Object.prototype.hasOwnProperty.call(KINDS,x.kind)&&id(x.id)&&validName(x.name)&&Number.isFinite(x.checkedAt)&&['from','until'].every(k=>x[k]===''||date(x[k]))):[];
 return {...raw,changes};
}
function e(s){return String(s??'').replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));}
function displayName(p){
 if(typeof players!=='undefined'){
   const existing=players.find(x=>x.number===p.number);
   const norm=s=>String(s).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z]/g,'');
   const aliases={'3':'minjaekim','17':'michaelakpovieolise','14':'luisdiaz'};
   if(existing&&(norm(existing.en)===norm(p.name)||aliases[p.number]===norm(p.name)))return existing.name;
 }
 return p.name;
}
function when(t){return new Date(t).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})+' 北京时间';}
function memberList(){
 const r=snapshot.roster;
 return Object.entries(LABELS).map(([pos,label])=>{
   const group=r.filter(p=>p.position===pos);if(!group.length)return '';
   return '<h4>'+label+' <small>'+group.length+' 人</small></h4><ul class="south-dfb-members">'+group.map(p=>{
     const cn=displayName(p),english=cn!==p.name?'<small>'+e(p.name)+'</small>':'';
     return '<li><span class="south-dfb-number">'+(p.number>=0?p.number:'—')+'</span><span><a href="https://datencenter.dfb.de/en/profile/'+e(p.id)+'" target="_blank" rel="noopener">'+e(cn)+'</a>'+english+(p.from||p.until?'<small>登记期限：'+e(p.from||'未注明')+' — '+e(p.until||'未注明')+'</small>':'')+'</span></li>';
   }).join('')+'</ul>';
 }).join('');
}
function changeList(){
 if(!snapshot.changes.length)return '<p class="south-dfb-sub">暂无本机监测到的注册名单变更。</p>';
 return '<ul class="south-dfb-changes">'+snapshot.changes.map(c=>'<li><b>'+e(KINDS[c.kind])+'</b> · '+e(c.name)+'<small>'+e(when(c.checkedAt))+'</small></li>').join('')+'</ul>';
}
function statusText(){
 if(status==='checking')return '正在获取德国足协官方数据…';
 if(status==='offline')return snapshot?'暂时无法联网，保留最后一次通过核验的记录。':'暂时无法联网，未获得官方登记名单。';
 if(status==='live')return '已在线核验 · '+when(snapshot.checkedAt);
 if(snapshot)return (snapshot.baseline?'内置官方核对记录 · ':'上次在线核验 · ')+when(snapshot.checkedAt);
 return '等待官方同步';
}
function panelHTML(compact=false){
 const known=snapshot?snapshot.fixtures.filter(f=>f.time).length:0;
 const controls='<button type="button" class="button outline south-dfb-refresh" data-dfb-refresh '+(status==='checking'?'disabled':'')+'>'+ (status==='checking'?'更新中':'刷新官方名单')+'</button>';
 return '<div class="south-dfb-title"><div><h3>德国足协官方注册数据</h3><p class="south-dfb-sub" role="status">'+e(statusText())+'</p></div>'+controls+'</div>'+
 (snapshot?'<div class="south-dfb-metrics"><div><strong>'+snapshot.roster.length+'</strong><span>德甲注册球员</span></div><div><strong>'+known+'/34</strong><span>有明确开球时间</span></div></div>'+
 '<details class="south-dfb-disclosure" '+(compact?'':'open')+'><summary>查看德甲注册名单</summary>'+memberList()+'</details>'+
 '<details class="south-dfb-disclosure"><summary>注册名单变动记录</summary><p class="south-dfb-sub">从德国足协名单核对新增、移出及登记期限变化。名单变化可能包括青年队报名、联赛注册调整等，不等同于正式转会官宣。</p>'+changeList()+'</details>':'')+
 '<p class="south-dfb-sub">与俱乐部一线队档案分开显示，避免把青年球员或不同位置划分误称为新转会。比赛具体时间仅在足协公布、球队及轮次完全匹配时同步。<br><a class="text-link" href="'+SOURCE+'" target="_blank" rel="noopener">德国足协数据中心</a> · <a class="text-link" href="https://fcbayern.com/en/news" target="_blank" rel="noopener">拜仁官方消息</a></p>';
}
window.renderApkSyncPanel=function(){
 const p=document.getElementById('apk-sync-panel');if(p){p.classList.add('south-dfb-panel');p.innerHTML=panelHTML(true);}
};
function squadPanel(force=false){
 if(typeof app==='undefined'||app.dataset.page!=='squad'||selectedSeason!==CURRENT_SEASON)return;
 let p=document.getElementById('south-dfb-squad');
 const label='德甲注册名单'+(snapshot?' · '+snapshot.roster.length+' 人':'');
 const body='<summary>'+e(label)+'</summary><div class="south-dfb-panel">'+panelHTML(true)+'</div>';
 if(p){if(force)p.innerHTML=body;return;}
 const grid=app.querySelector('#squad-grid');if(!grid)return;
 p=document.createElement('details');p.className='simple-disclosure south-dfb-squad-mini';p.id='south-dfb-squad';p.setAttribute('aria-label','德国足协官方注册名单');
 p.innerHTML=body;grid.after(p);
}
function fixturePanel(force=false){
 if(typeof app==='undefined'||app.dataset.page!=='fixtures'||selectedSeason!==CURRENT_SEASON)return;
 const p=document.getElementById('south-dfb-fixtures');if(!p)return;
 if(!force&&p.dataset.rendered==='true')return;
 const known=snapshot?snapshot.fixtures.filter(f=>f.time).length:0;
 const extra=snapshot&&status!=='live'&&status!=='snapshot'?'（'+(snapshot.baseline?'内置核对：':'上次核验：')+when(snapshot.checkedAt)+'）':'';
 const details=snapshot?statusText()+extra+' · 德甲已确认 '+known+'/34 场开球时间。':statusText();
 p.innerHTML='<strong>德甲开球时间</strong><p>'+e(details)+'</p><small>来源：德国足协官方数据；未确认开球时间仅保留德国日期范围。</small><div class="compact-sync-actions"><a class="text-link" target="_blank" rel="noopener" href="'+SOURCE+'">德国足协赛程</a><button type="button" data-dfb-refresh '+(status==='checking'?'disabled':'')+'>'+(status==='checking'?'更新中':'刷新官方时间')+'</button></div>';
 p.dataset.rendered='true';
}
window.refreshSouthFixturePanel=()=>fixturePanel(true);
function refreshPanels(force=false){window.renderApkSyncPanel();squadPanel(force);fixturePanel(force);}
function applyOfficialTimes(repaint){
 if(!snapshot||typeof allMatches==='undefined')return false;
 let changed=false;
 // Verify every round and both team codes against bundled league schedule; fail closed on mismatch.
 const league=allMatches.filter(m=>m.comp==='德甲');if(league.length!==34||!snapshot.fixtures.every(f=>league.some(m=>m.round==='第'+f.round+'轮'&&m.home===f.home&&m.away===f.away)))return false;
 for(const f of snapshot.fixtures){
   if(!f.time)continue;const matches=[allMatches,future];
   for(const list of matches){
     const m=list.find(x=>x.comp==='德甲'&&x.round==='第'+f.round+'轮'&&x.home===f.home&&x.away===f.away);
     if(!m||m.finished)continue;
     if(m.date!==f.date||m.time!==f.time||m.range){m.date=f.date;m.time=f.time;delete m.range;changed=true}
   }
 }
 if(changed){
   for(const list of [allMatches,future])list.sort((a,b)=>(a.date+(a.time||'')).localeCompare(b.date+(b.time||'')));
   if(repaint&&typeof view!=='undefined'&&view==='fixtures'&&selectedSeason===CURRENT_SEASON){southRefreshFixtureRows();}
   window.dispatchEvent(new Event('south-roster-updated'));
 }
 return changed;
}
function accept(raw,nextStatus){
 try{snapshot=validate(typeof raw==='string'?JSON.parse(raw):raw);status=nextStatus;applyOfficialTimes(true);refreshPanels(true);}
 catch(e){status='offline';refreshPanels(true);}
}
window.onSouthRosterSync=function(nextStatus,payload){
 if(nextStatus==='live'&&payload)accept(payload,'live');
 else if(nextStatus==='offline'||nextStatus==='checking'){status=nextStatus;refreshPanels(true);}
};
function refresh(force){
 try{
   if(window.SouthRoster){window.SouthRoster.refresh(!!force);return;}
 }catch{}
 if(force){status='offline';refreshPanels(true);}
}
document.addEventListener('click',ev=>{
 if(!ev.target.closest('[data-dfb-refresh]'))return;
 ev.preventDefault();refresh(true);
});
if(typeof applyLivePayload==='function'){
 const original=applyLivePayload;
 applyLivePayload=function(...args){const changed=original(...args);return applyOfficialTimes(false)||changed;};
}
try{const cache=window.SouthRoster?.getCached();if(cache)accept(cache,'snapshot');}catch{}
if(!snapshot)fetch('apk-dfb-baseline.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('baseline');return r.json()}).then(data=>{if(!snapshot)accept(data,'snapshot')}).catch(()=>{});
refresh(false);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh(false);});
setInterval(()=>{if(!document.hidden)refresh(false);},60*60*1000);
// Observe direct route changes — not the homepage. Never alter its markup or layout.
if(typeof app!=='undefined')new MutationObserver(()=>{if(app.dataset.page==='squad')squadPanel();if(app.dataset.page==='fixtures')fixturePanel();}).observe(app,{childList:true});
refreshPanels();
})();
