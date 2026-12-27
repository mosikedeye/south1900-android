/* South 1900 Android official player intel. Bundled dated facts, no inferred fitness or missing zeros. */
(function(){
'use strict';
let tech=null,inj=null,metric='shots',posFilter='all',dialogPlayer=null,dialogMatch=null;
const M={goals:['进球','球','进攻'],assists:['助攻','次','进攻'],shots:['射门','次','进攻'],woodwork:['击中门框','次','进攻'],crosses:['传中','次','进攻'],penalties:['主罚点球','次','进攻'],penaltiesScored:['命中点球','球','进攻'],duels:['赢得对抗','次','对抗与纪律'],aerial:['赢得争顶','次','对抗与纪律'],fouls:['犯规','次','对抗与纪律'],yellows:['黄牌','张','对抗与纪律'],sprints:['冲刺','次','跑动'],intensive:['高强度跑动','次','跑动'],distance:['跑动距离','km','跑动'],speed:['最高速度','km/h','跑动'],saves:['扑救','次','守门'],cleanSheets:['德甲整场零封','场','守门'],ownGoals:['乌龙球','球','守门'],apps:['德甲出场','场','出场']};
const types={injured:'最近官方伤缺',rehab:'康复训练中',returned:'近期已复出',uncertain:'近场缺席 · 待核对',discipline:'本次停赛执行完毕'};
const typeOrder=['injured','rehab','uncertain','returned','discipline'];
const E=x=>String(x??'').replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
const P=n=>players.find(x=>x.number===+n);
const safe=u=>{try{let x=new URL(u);return x.protocol==='https:'&&['fcbayern.com','app.fcbayern.com','www.fcbayern.com','www.bundesliga.com','www.dfb.de','datencenter.dfb.de'].includes(x.hostname)?x.href:''}catch{return ''}};
const link=(u,label='官方来源')=>safe(u)?'<a class="text-link" target="_blank" rel="noopener" href="'+E(safe(u))+'">'+E(label)+'</a>':'';
const V=(v,k)=>Number.isFinite(v)?v.toLocaleString('zh-CN',{maximumFractionDigits:2})+' '+M[k][1]:'—';
const active=()=>selectedSeason===CURRENT_SEASON;
const S=n=>inj?.statuses?.[n]||null;
const style=document.createElement('link');style.rel='stylesheet';style.href='apk-player-intel.css';document.head.appendChild(style);
function starts(){
 const out={}, norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z]/g,'');
 const names={urbig:40,ulreich:26,neuer:1,stanisic:44,tah:4,upamecano:2,ito:21,kimmich:6,pavlovic:45,olise:17,brown:11,luisdiaz:14,minjae:3,minjaekim:3,kim:3,boey:23,bischof:8,karl:42,davies:19,gnabry:7,kane:9,laimer:27,musiala:10,saibari:34,ndiaye:39,daiber:47};
 const recent=officialMatchArchive.matches.filter(m=>m.date<='2026-12-18'&&(m.home==='FCB'||m.away==='FCB')&&Array.isArray(m.lineup)&&Array.isArray(m.lineup[m.home==='FCB'?0:1])&&m.lineup[m.home==='FCB'?0:1].length===11).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5);
 recent.forEach(m=>m.lineup[m.home==='FCB'?0:1].forEach(n=>{const id=names[norm(n)]||players.find(p=>norm(p.en)===norm(n))?.number;if(id)out[id]=(out[id]||0)+1;}));
 return {count:recent.length,out};
}
function validTech(data){
 if(data?.schema!==1||data.season!=='2026/27'||data.competition!=='德甲'||!data.players||Object.keys(data.players).length!==24)throw Error('technical scope');
 for(const [n,p] of Object.entries(data.players)){if(!P(n)||!safe(p.source))throw Error('technical identity');if(p.stats){
  if(p.asOf<'2026-12-19'||p.asOf>data.checked||!Number.isInteger(p.stats.apps)||p.stats.apps<0||p.stats.apps>14)throw Error('technical date');
  for(const [k,v] of Object.entries(p.stats))if(!M[k]||!Number.isFinite(v)||v<0)throw Error('technical fields');
 }else if(!p.reason)throw Error('technical missing reason');}
 const c=data.cleanSheets,league=past.filter(m=>m.comp==='德甲'&&m.finished&&m.date<=c?.asOf);
 if(!c||c.asOf!=='2026-12-18'||!Array.isArray(c.matches)||league.length!==14||league.filter(m=>m.home==='FCB'?m.as===0:m.hs===0).length!==5||c.matches.length!==5||new Set(c.matches.map(x=>x.round)).size!==5||!c.matches.every(x=>safe(x.source)&&[1,26,40].includes(x.number)&&league.some(m=>m.date===x.date&&m.round==='第'+x.round+'轮'&&(m.home==='FCB'?m.as===0:m.hs===0)&&x.score===(m.home==='FCB'?m.hs+':'+m.as:m.as+':'+m.hs))))throw Error('clean sheet proof');
 if(![1,26,40].every(n=>data.players[n].stats?.cleanSheets===c.matches.filter(x=>x.number===n).length))throw Error('clean sheet counts');
 return data;
}
function validStatus(data){
 if(data?.schema!==1||data.checked!=='2026-12-26'||!data.statuses||!data.latestLineup||!data.nextVerified)throw Error('status schema');
 const nums=data.latestLineup.rows.flat();if(nums.length!==11||new Set(nums).size!==11||nums.some(n=>!P(n)))throw Error('lineup');
 for(const [n,s] of Object.entries(data.statuses)){if(!P(n)||!types[s.kind]||!s.detail||!s.return||!/^[0-9-]{10}$/.test(s.asOf)||s.asOf>data.checked||!Array.isArray(s.sources)||!s.sources.length||!s.sources.every(safe))throw Error('status record');}
 if(!safe(data.latestLineup.source)||!safe(data.latestLineup.formationSource)||!safe(data.nextVerified.source))throw Error('lineup source');return data;
}
function statusText(n){
 const s=S(n);
 if(!s)return '<div class="intel-status-record"><strong>当前伤病 · 未核实</strong><p>暂无近期逐人官方适赛结论；未收录不等于健康。</p><p><strong>当前停赛 · 未核实</strong>，不等于无停赛。</p></div>';
 const suspension=s.kind==='discipline'?'<strong>停赛：</strong>'+E(s.detail)+'<br>'+E(s.return):'<strong>停赛：</strong>未取得该球员近期独立停赛结论，未核实。';
 const medical=s.kind==='discipline'?'<strong>当前伤病：</strong>未核实，不视作已确认健康。':'<strong>'+E(types[s.kind])+'</strong><p>'+E(s.detail)+'</p><p class="intel-return">'+E(s.return)+'</p>';
 return '<div class="intel-status-record '+E(s.kind)+'">'+medical+'<p>'+suspension+'</p><div class="intel-sources"><span>官方消息 '+E(s.asOf)+'</span>'+s.sources.map((u,i)=>link(u,'来源 '+(i+1))).join('')+'</div></div>';
}
function squadPanel(){
 if(!inj||document.querySelector('#intel-squad-panel')||app.dataset.page!=='squad'||!active())return;
 const anchor=app.querySelector('.controls')||app.querySelector('#squad-count');if(!anchor)return;
 const section=document.createElement('details');section.id='intel-squad-panel';section.className='simple-disclosure intel-squad-mini';
 const items=Object.entries(inj.statuses).sort((a,b)=>typeOrder.indexOf(a[1].kind)-typeOrder.indexOf(b[1].kind));
 const count=(...types)=>items.filter(x=>types.includes(x[1].kind)).length;
 section.innerHTML='<summary>伤停动态 <span>'+items.length+' 条官方记录</span></summary><div class="intel-panel"><header class="intel-head"><div><h2>伤病与停赛</h2><p>官方消息核对 · '+inj.checked+'</p></div></header>'+
 '<div class="intel-summary"><div><b>'+count('injured','rehab')+'</b><span>最近伤缺 / 康复</span></div><div><b>'+count('uncertain')+'</b><span>近期缺席待核</span></div><div><b>'+count('returned')+'</b><span>最近已出场</span></div></div>'+
 '<p class="intel-small">暂无下一轮已核实的新增停赛公告；基米希此前三场联赛停赛已执行完毕。其他球员未收录不代表已确认健康或无停赛。</p>'+
 '<details class="intel-disclosure"><summary>查看 '+items.length+' 条有出处的伤停记录</summary><div class="intel-injury-list">'+items.map(([n,s])=>'<article><div class="intel-injury-name"><button type="button" data-player="'+n+'">'+E(P(n).name)+'</button><span class="intel-status-pill '+E(s.kind)+'">'+E(types[s.kind])+'</span></div>'+statusText(n)+'</article>').join('')+'</div></details>'+
 '<p class="intel-small">'+E(inj.context)+' '+link('https://fcbayern.com/en/news/live-blog-the-latest-bayern-first-team-news','俱乐部最新消息')+'</p></div>';
 anchor.after(section);
}
function badges(){
 if(!inj||app.dataset.page!=='squad'||!active())return;
 app.querySelectorAll('.player-card').forEach(card=>{
  if(card.querySelector('.intel-card-status'))return;const n=card.querySelector('[data-player]')?.dataset.player,s=S(n);if(!s)return;
  const body=card.querySelector('.player-body');if(!body)return;
  const b=document.createElement('span');b.className='intel-card-status intel-status-pill '+s.kind;b.textContent=types[s.kind];body.prepend(b);
 });
}
function technicalDetail(n){
 if(!tech)return '<p class="intel-small">技术数据准备中。</p>';
 const rec=tech.players[n];if(!rec?.stats)return '<div class="intel-technical"><p>当前赛季详细德甲技术统计暂无可核验更新，未按 0 计算。</p>'+(rec?.reason?'<p class="intel-small">'+E(rec.reason)+'</p>':'')+link(rec?.source,'德甲官网球员页')+'</div>';
 const fields=rec.stats;
 const groups=['出场','进攻','对抗与纪律','跑动','守门'].map(group=>{let keys=Object.keys(M).filter(k=>M[k][2]===group&&Number.isFinite(fields[k]));return keys.length?'<h4>'+group+'</h4><div class="intel-tech-grid">'+keys.map(k=>'<div><b>'+V(fields[k],k)+'</b><small>'+E(M[k][0])+'</small></div>').join('')+'</div>':'';}).join('');
 const recent=starts(),cleanSources=P(n)?.pos==='GK'&&tech.cleanSheets?'<details class="intel-disclosure"><summary>德甲整场零封 · 逐场官方核对</summary><p class="intel-small">'+E(tech.cleanSheets.scope)+'</p><ul class="intel-pred-reasons">'+tech.cleanSheets.matches.filter(x=>x.number===n).map(x=>'<li><b>第'+x.round+'轮</b><span>'+E(x.date+' '+x.opponent+' '+x.score)+' '+link(x.source,'官方比分与阵容')+'</span></li>').join('')+'</ul></details>':'';
 return '<div class="intel-technical">'+groups+cleanSources+'<div class="intel-lineup-freq"><strong>近 '+recent.count+' 场收录正式比赛实际首发</strong><span>'+(recent.out[n]||0)+' 次</span></div><p class="intel-small">2026/27 德甲联赛；原始页面核对 '+E(rec.asOf)+'。与上方全赛事档案口径不同。射门为德甲官网 Shots on goal 指标，赢得对抗对应 Tackles won，并非射正或单纯铲球；单独抢断次数未核实，暂未收录。首发频次来自最近已核对正式比赛阵容。</p>'+link(rec.source,'查看德甲官网原始技术数据')+'</div>';
}
function playerPanel(){
 if(dialogPlayer==null)return;const body=document.querySelector('#dialog-body .modal-body');if(!body)return;
 let panel=body.querySelector('#intel-player-detail');if(!panel){panel=document.createElement('section');panel.id='intel-player-detail';panel.className='intel-panel intel-player-detail';const a=body.querySelector('p.subtle')||body.querySelector('.player-stats');if(a)a.after(panel);else body.append(panel);}
 panel.innerHTML='<button type="button" class="intel-compare-cta" data-intel-compare="'+dialogPlayer+'">球员对比 →</button><details class="simple-detail"><summary>近期官方伤停'+(S(dialogPlayer)?' · '+E(types[S(dialogPlayer).kind]):' · 未核实')+'</summary>'+(inj?statusText(dialogPlayer):'<p class="intel-small">等待伤停资料，当前未知。</p>')+'</details><details class="simple-detail"><summary>德甲技术统计</summary>'+technicalDetail(dialogPlayer)+'</details>';

}
function rankHTML(){
 if(!tech)return '<p class="intel-small">正在读取核对过的技术统计。</p>';
 const full=players.filter(p=>posFilter==='all'||p.pos===posFilter);
 const sorted=full.filter(p=>Number.isFinite(tech.players[p.number]?.stats?.[metric])).sort((a,b)=>tech.players[b.number].stats[metric]-tech.players[a.number].stats[metric]||a.number-b.number);
 let rank=0,last=null;
 const rows=sorted.map((p,i)=>{const v=tech.players[p.number].stats[metric];if(i===0||v!==last)rank=i+1;last=v;return '<tr><td>'+rank+'</td><td><button type="button" data-player="'+p.number+'">'+E(p.name)+'</button><small>'+E(positions[p.pos])+' · '+p.number+'号</small></td><td class="intel-numeric">'+V(v,metric)+'</td></tr>';}).join('');
 return '<div class="intel-ranking-controls"><label>统计项<select data-intel-metric>'+Object.entries(M).map(([k,v])=>'<option value="'+k+'" '+(metric===k?'selected':'')+'>'+E(v[0])+'</option>').join('')+'</select></label><label>位置<select data-intel-position>'+[['all','全部'],...Object.entries(positions)].map(([k,v])=>'<option value="'+k+'" '+(posFilter===k?'selected':'')+'>'+E(v)+'</option>').join('')+'</select></label></div>'+
 '<div class="intel-table-wrap"><table class="intel-ranking"><thead><tr><th>排名</th><th>球员</th><th>'+E(M[metric][0])+'</th></tr></thead><tbody>'+(rows||'<tr><td colspan="3">该位置暂无此项已核验数据</td></tr>')+'</tbody></table></div>'+
 '<p class="intel-small">已核验 '+sorted.length+' / '+full.length+' 人。未列出者暂无此项可确认数据，不填 0；只对已核实球员排名。德甲官方原始页面核对 2026-12-21 至 26。'+link('https://www.bundesliga.com/en/bundesliga/clubs/fc-bayern-muenchen/squad','德甲官网球队')+'</p>';
}
function rankPanel(){
 if(app.dataset.page!=='stats'||typeof dcMode==='undefined'||dcMode!=='tech'||dcState.season!==CURRENT_SEASON||document.querySelector('#intel-tech-rank'))return;
 const sec=document.createElement('section');sec.id='intel-tech-rank';sec.className='intel-panel';sec.innerHTML='<header class="intel-head"><div><h2>德甲技术统计</h2><p>官方球员页 · 同一联赛口径</p></div><span class="intel-eyebrow">技术数据</span></header><div id="intel-tech-ranking">'+rankHTML()+'</div>';
 const a=app.querySelector('#dc-technical');if(a)a.append(sec);
}
function target(m){return !!(m&&!m.finished&&inj&&m.comp===inj.nextVerified.competition&&m.home===inj.nextVerified.home&&m.away===inj.nextVerified.away&&m.date.slice(0,4)==='2027'&&m.round==='第15轮');}
function predict(){
 if(!inj)return null;const rows=inj.latestLineup.rows.map(x=>x.slice());
 // Prior 4-2-3-1 with Kimmich's known ban now completed; no presumption of healthy/eligible status.
 if(S(6)?.kind==='discipline'&&rows[2][0]===11)rows[2][0]=6;
 const ids=rows.flat();if(ids.length!==11||new Set(ids).size!==11||ids.some(n=>['injured','rehab','uncertain'].includes(S(n)?.kind)))return null;
 return {rows,freq:starts()};
}
function predictionHTML(m,detail){
 const p=predict();if(!p||!target(m))return '';
 const kickoff=m.time&&typeof dateParts==='function'?dateParts(m).full:m.date;
 const title=clubs[m.home]?.[0]+' vs '+clubs[m.away]?.[0];
 const pitch='<div class="intel-pitch" role="img" aria-label="低可信度预测 4-2-3-1 站位"><div class="intel-pitch-lines"></div>'+p.rows.map(row=>'<div class="intel-pitch-row">'+row.map(n=>'<div class="intel-pred-player"><span>'+n+'</span><strong>'+E(P(n)?.name||'')+'</strong></div>').join('')+'</div>').join('')+'</div>';
 const reasons=p.rows.flat().map(n=>{const reason=n===6?'本次停赛执行完，条件式回归双后腰':n===7?'最近首发，冬歇恢复中，状态仍待确认':n===40||n===17?'近期复出并12月18日首发':'延续12月18日实际首发';return '<li><b>'+E(P(n).name)+'</b><span>'+(p.freq.out[n]||0)+'/'+p.freq.count+' 场首发 · '+E(reason)+'</span></li>';}).join('');
 return '<header class="intel-head"><div><h2>赛前首发预测</h2><p>'+E(title)+' · '+E(kickoff)+'</p></div><span class="intel-warn">低可信度 · 非官宣</span></header>'+
 '<p class="intel-small">12月26日资料快照推演 · 4-2-3-1 · 冬歇与1月5日友谊赛尚未进行，伤病与轮换均可能改变名单。</p>'+pitch+
 '<details class="intel-disclosure" '+(detail?'open':'')+'><summary>预测依据与逐人首发频次</summary><p class="intel-small">以12月18日2:0不来梅的官方首发、位置分组为基础，保留上一场首发10人；基米希三场联赛停赛已执行完且近期有双后腰首发记录，故条件式替换布朗。最近仍报告康复或未确认复出的伤缺者、感染待核者不排入。频次为近 '+p.freq.count+' 场已收录正式比赛首发次数；不伪造概率，所有球员赛前适赛均待官方确认。</p><ul class="intel-pred-reasons">'+reasons+'</ul><p class="intel-small">'+link(inj.latestLineup.source,'12/18官方首发')+' · '+link(inj.latestLineup.formationSource,'德甲阵容与阵型')+' · '+link(S(6).sources[0],'DFB停赛决定')+' · '+link(S(6).sources[2],'德甲末轮停赛说明')+'</p></details>'+
 '<p class="intel-small">最终以比赛当天拜仁官方首发为准。只预测这场正式德甲比赛，不对友谊赛及之后比赛套用同一阵容。</p>';
}
function fixturePanel(){
 if(!inj||view!=='preview'||app.dataset.page!=='news')return;
 const m=allMatches.find(target);if(!m||!m.time||dt(m)<=new Date()||app.querySelector('#intel-fixture-prediction'))return;
 const sec=document.createElement('section');sec.id='intel-fixture-prediction';sec.className='intel-panel';sec.innerHTML='<details class="intel-fixture-disclosure"><summary><span>下一场正式比赛 · 首发预测</span><small>门兴 vs 拜仁 · 低可信度</small></summary><div>'+predictionHTML(m,false)+'</div></details>';
 const a=app.querySelector('#nc-news-area');if(a)a.before(sec);
}
function matchPanel(){
 if(!dialogMatch||!inj||!target(dialogMatch)||!dialogMatch.time||dt(dialogMatch)<=new Date())return;
 const b=document.querySelector('#match-dialog-body');if(!b||b.querySelector('#intel-match-prediction'))return;
 const panel=document.createElement('section');panel.id='intel-match-prediction';panel.className='intel-panel intel-match-panel';panel.innerHTML=predictionHTML(dialogMatch,false);
 if(panel.innerHTML){const h=b.querySelector('.match-detail-head');if(h)h.after(panel);else b.prepend(panel);}
}
function comparisonQuick(){
 if(app.dataset.page!=='squad'||app.querySelector('#intel-squad-compare'))return;
 const head=app.querySelector('.page-head')||app.querySelector('#squad-count');if(!head)return;
 const sec=document.createElement('div');sec.id='intel-squad-compare';sec.className='intel-squad-compare';
 sec.innerHTML='<button type="button" class="intel-compare-cta" data-intel-compare="0" data-intel-season="'+E(selectedSeason)+'">球员对比 · 选择同位置球员 '+(active()?'查看雷达图':'查看历史数据')+' →</button>';
 head.after(sec);
}
function update(){
 if(app.dataset.page==='squad')squadPanel();
 if(app.dataset.page==='stats')rankPanel();
 if(view==='preview')fixturePanel();
}
if(typeof showPlayer==='function'){const old=showPlayer;showPlayer=function(n){dialogPlayer=+n;old(n);playerPanel();};}
if(typeof showMatch==='function'){const old=showMatch;showMatch=function(key){dialogMatch=findMatchByKey(key);old(key);matchPanel();};}
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-intel-compare]');if(!b)return;const n=Number(b.dataset.intelCompare);if(n){document.querySelector('#player-dialog')?.close();}if(typeof openPlayerComparison==='function')openPlayerComparison(n||null,b.dataset.intelSeason||CURRENT_SEASON);});
document.addEventListener('change',ev=>{
 const t=ev.target;if(t.hasAttribute('data-intel-metric')&&M[t.value])metric=t.value;
 else if(t.hasAttribute('data-intel-position')&&(t.value==='all'||positions[t.value]))posFilter=t.value;else return;
 const e=document.querySelector('#intel-tech-ranking');if(e)e.innerHTML=rankHTML();
});
document.querySelector('#player-dialog')?.addEventListener('close',()=>{dialogPlayer=null});
document.querySelector('#match-dialog')?.addEventListener('close',()=>{dialogMatch=null});
if(typeof app!=='undefined')new MutationObserver(update).observe(app,{childList:true,subtree:true});
window.addEventListener('south-live-updated',update);window.addEventListener('south-roster-updated',update);
Promise.allSettled([fetch('apk-player-tech.json').then(r=>{if(!r.ok)throw Error('tech');return r.json();}).then(d=>{tech=validTech(d);window.southTechnicalProfileData=tech;if(typeof dcUpdateRegion==='function'&&view==='player-compare')dcUpdateRegion('compare');}),fetch('apk-player-status.json').then(r=>{if(!r.ok)throw Error('status');return r.json();}).then(d=>{inj=validStatus(d);})]).then(()=>{
 const rank=document.querySelector('#intel-tech-ranking');if(rank)rank.innerHTML=rankHTML();
 if(document.querySelector('#player-dialog')?.open&&dialogPlayer!=null)playerPanel();
 if(document.querySelector('#match-dialog')?.open&&dialogMatch)matchPanel();update();
});
update();
})();
