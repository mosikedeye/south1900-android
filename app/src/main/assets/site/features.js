/* Original editorial features; all displayed match facts are tied to validated sources. */
const liveState={status:'snapshot',checkedAt:null,covered:[],warning:'',active:false,fromCache:false};
function matchKey(m){return [m.date,m.home,m.away,m.comp].join('|')}
const officialByGame=new Map(officialMatchArchive.matches.map(x=>[[x.date,x.home,x.away].join('|'),x]));
function safeOfficial(url){try{let u=new URL(url);return u.protocol==='https:'&&['fcbayern.com','www.fcbayern.com','datencenter.dfb.de','www.bundesliga.com','api.openligadb.de','www.tottenhamhotspur.com','www.lcfc.com','www.whitecapsfc.com'].includes(u.hostname)?u.href:''}catch{return ''}}
function externalDataLink(url,label){let u=safeOfficial(url);return u?`<a class="text-link" target="_blank" rel="noopener" href="${esc(u)}">${esc(label)}</a>`:''}
function syncText(){if(liveState.status==='live'&&liveState.fromCache)return fixtureSyncBadge();if(liveState.status==='live'){let d=new Date(liveState.checkedAt);return (liveState.covered.includes('德甲')?'比分 / 积分':'部分赛事比分')+'自动同步 · '+d.toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'})+' 北京时间'+(liveState.warning?' · 部分赛事保留上次数据':'')}if(liveState.status==='offline')return '暂时无法同步 · 显示上次已核对数据';if(liveState.status==='checking')return '正在检查最新比分和积分';return '当前使用已核对快照 · 自动同步待连接'}
function syncPanel(){return `<div class="sync-strip"><div><p class="sync-message" data-live-status role="status">${esc(syncText())}</p><p class="sync-explainer">OpenLigaDB 更新比分、积分和已收录进球；阵容、待定时间以俱乐部官网为准。</p></div><button class="chip sync-button" data-refresh-live ${liveState.active?'disabled':''}>刷新数据</button></div>`}
// Compact match-page badge: distinguish a verified online pull, a persisted
// offline cache, and the bundled official snapshot. Never invent a clock time.
function fixtureSyncStamp(t){if(!Number.isFinite(t)||t<=0)return '';const parts=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Shanghai',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(t).map(x=>[x.type,x.value]));return parts.month+'/'+parts.day+' '+parts.hour+':'+parts.minute}
function fixtureSyncBadge(){
 const at=fixtureSyncStamp(liveState.checkedAt);
 const day=String(DATA_SNAPSHOT||'').match(/^\d{4}-(\d{2})-(\d{2})$/);
 const base=at?'数据更新于 '+at:day?'数据核对于 '+day[1]+'/'+day[2]:'数据时间未核实';
 if(liveState.status==='checking')return base+' · 检查中';
 if(at&&(liveState.status==='offline'||liveState.fromCache))return base+' · 离线缓存';
 if(at&&liveState.status==='live')return base+(liveState.warning?' · 部分更新':' · 联网更新');
 return base+(liveState.status==='offline'?' · 离线内置记录':' · 内置记录')
}
function fixtureScoreDetails(){
 const at=fixtureSyncStamp(liveState.checkedAt),covered=liveState.covered.join('、');
 let text=at?'上次通过核验：'+at+'（北京时间）。':'尚未获得在线核验，显示内置资料（核对日期 '+DATA_SNAPSHOT+'）。';
 if(liveState.status==='checking')text+=' 正在检查新数据。';
 else if(liveState.status==='offline')text+=' 暂时无法同步，保留已核对记录。';
 else if(liveState.fromCache)text+=' 本次显示为本地缓存，尚未获取新数据。';
 else if(liveState.status==='live')text+=' 本次联网检查已通过。';
 if(covered)text+=' 已覆盖：'+covered+'。';
 if(liveState.warning)text+=' 部分赛事保留原已核验数据（'+liveState.warning+'）。';
 return text
}
function updateSyncUI(){document.querySelectorAll('[data-live-status]').forEach(e=>e.textContent=syncText());document.querySelectorAll('[data-fixture-sync-badge]').forEach(e=>e.textContent=fixtureSyncBadge());document.querySelectorAll('[data-fixture-sync-detail]').forEach(e=>e.textContent=fixtureScoreDetails());document.querySelectorAll('[data-refresh-live]').forEach(e=>{e.disabled=liveState.active;e.textContent=liveState.active?'更新中':e.hasAttribute('data-fixture-refresh')?'刷新比分':'刷新数据'})}
function liveUpdated(changed){if(changed){let y=window.scrollY;let preserve=(view==='fixtures'||view==='table')&&selectedSeason===CURRENT_SEASON||view==='compare'||view==='home';if(preserve){if(view==='fixtures')southRefreshFixtureRows();else{({table,compare,home}[view])();window.scrollTo({top:y,behavior:'instant'})}}}updateSyncUI()}
function seasonComparisonData(){
 return seasonList.slice().reverse().map(season=>{
  const d=seasonData(season),row=d.standings.find(r=>r[1]==='FCB'),[rank,,played,w,draw,l,gf,ga,pts]=row;
  let acc=0;const points=[[0,0]],lg=d.matches.filter(m=>m.comp==='德甲'&&m.finished).map(m=>({m,round:Number(m.round.match(/第(\d+)轮/)?.[1])})).filter(x=>x.round>0).sort((a,b)=>a.round-b.round);
  for(const {m,round} of lg){let r=outcome(m);acc+=r==='w'?3:r==='d'?1:0;points.push([round,acc])}
  return {season,rank,played,w,draw,l,gf,ga,pts,points,win:w/played*100,ppg:pts/played}
 })
}
const SERIES_COLORS=['#5e6266','#316558','#84634b','#c61132'],SERIES_DASH=['3 5','9 5','0','0'];
function compare(){
 app.dataset.page='compare';setHeaderSeason();
 const rows=seasonComparisonData(),W=920,H=400,left=60,right=852,top=30,bottom=340,upper=100;
 const x=n=>left+(right-left)*n/34,y=n=>bottom-(bottom-top)*n/upper;
 const yTicks=[0,20,40,60,80,100],xTicks=[0,5,10,15,20,25,30,34];
 const grid=yTicks.map(n=>`<line x1="${left}" y1="${y(n)}" x2="${right}" y2="${y(n)}" stroke="#e0ddd5"/><text x="46" y="${y(n)+5}" text-anchor="end">${n}</text>`).join('')+
 xTicks.map(n=>`<text x="${x(n)}" y="${bottom+24}" text-anchor="middle">${n}</text>`).join('');
 const curves=rows.map((r,i)=>{const pts=r.points.map(([v,p])=>x(v)+','+y(p)).join(' '),end=r.points.at(-1);return `<g><polyline points="${pts}" stroke="${SERIES_COLORS[i]}" stroke-width="${i===3?4:2.5}" stroke-dasharray="${SERIES_DASH[i]}" stroke-linejoin="round" stroke-linecap="round" fill="none"/><circle cx="${x(end[0])}" cy="${y(end[1])}" r="4" fill="${SERIES_COLORS[i]}"/><text class="plot-end" x="${x(end[0])+10}" y="${y(end[1])+5}" fill="${SERIES_COLORS[i]}">${r.pts}</text></g>`}).join('');
 app.innerHTML=titleBlock('赛季回顾 · 2023—27','赛季对比','只比较德甲联赛：按轮次统计累计积分，并对比胜率、场均积分与进失球。未完成的本赛季不与完整赛季混算。')+syncPanel()+
 `<div class="comparison-cards">${rows.map((r,i)=>`<article class="comparison-card ${r.season===CURRENT_SEASON?'active-season':''}"><p class="comparison-meta">${r.season} <span>${r.season===CURRENT_SEASON?'进行中':r.rank===1?'冠军':'第'+r.rank+'名'}</span></p><div class="comparison-total"><strong>${r.pts}</strong><span>积分</span></div><div class="comparison-sub">${r.played} 场 · 胜率 ${r.win.toFixed(1)}%</div><div class="comparison-sub">${r.gf} 进球 / ${r.ga} 失球</div></article>`).join('')}</div>
 <section class="panel points-chart"><div class="chart-heading"><div><h2>累计联赛积分</h2><p>每轮按胜3分、平1分、负0分累计；本赛季曲线到已完赛轮次停止。</p></div></div><div class="chart-legend">${rows.map((r,i)=>`<span><svg viewBox="0 0 32 10" width="32" height="10" aria-hidden="true"><line x1="1" y1="5" x2="31" y2="5" stroke="${SERIES_COLORS[i]}" stroke-width="3" stroke-dasharray="${SERIES_DASH[i]}"/></svg>${r.season}${i===3?'（本赛季）':''}</span>`).join('')}</div><div class="chart-scroll" tabindex="0" aria-label="累计积分折线图，可横向滚动"><svg class="points-plot" role="img" aria-labelledby="chart-title chart-desc" viewBox="0 0 ${W} ${H}"><title id="chart-title">四个赛季拜仁联赛累计积分折线图</title><desc id="chart-desc">${rows.map(r=>r.season+': '+r.played+'场，'+r.pts+'分').join('；')}</desc><g class="chart-grid">${grid}</g>${curves}<text x="${(left+right)/2}" y="${H-8}" text-anchor="middle">联赛轮次</text></svg></div></section>
 <section class="panel season-numbers"><h2>赛季表现一览</h2><p class="subtle">场均积分、胜率便于比较尚未结束的当前赛季；总进失球不做等场次推断。</p><div class="table-scroll" tabindex="0"><table class="table compare-table"><thead><tr><th>赛季</th><th>场次</th><th>排名</th><th>积分</th><th>场均</th><th>胜率</th><th>进球</th><th>失球</th></tr></thead><tbody>${rows.map(r=>`<tr class="${r.season===CURRENT_SEASON?'highlight':''}"><td><strong>${r.season}</strong></td><td>${r.played}</td><td>${r.rank}</td><td>${r.pts}</td><td>${r.ppg.toFixed(2)}</td><td>${r.win.toFixed(1)}%</td><td>${r.gf}</td><td>${r.ga}</td></tr>`).join('')}</tbody></table></div></section><p class="disclaimer">历史比赛来自拜仁官方赛程，最终积分榜来自德甲官方；当前比赛与积分由 OpenLigaDB 验证同步。</p>`;
}
function clubCareerBlock(en){
 const item=clubCareers.players[en];if(!item?.clubs?.length)return '';
 const links=[externalDataLink(item.source,'拜仁官网球员档案'),...(item.additionalSources||[]).map((url,i)=>externalDataLink(url,'补充官方来源 '+(i+1)))].filter(Boolean).join(' · ');
 return `<section class="career-block"><div class="career-heading"><h3>俱乐部效力经历</h3></div><p class="subtle">${esc(clubCareers.scope)}</p><div class="table-scroll"><table class="table career-table"><thead><tr><th>俱乐部</th><th>时间</th><th>经历</th></tr></thead><tbody>${item.clubs.map(r=>`<tr><td>${esc(zhClubName(r.club))}</td><td>${esc(r.period)}</td><td>${esc(r.type??'—')}</td></tr>`).join('')}</tbody></table></div><p class="subtle">${links}</p></section>`;
}
function careerBlock(en){
 const clubsInfo=clubCareerBlock(en);
 let item=playerArchive.careers[en];if(!item||!item.history?.length)return clubsInfo+'<section class="career-block"><h3>联赛生涯档案</h3><p class="subtle">暂未收录完整德国联赛生涯记录。</p></section>';
 const all=item.history;
 const row=r=>`<tr><td>${esc(r.season)}</td><td>${esc(zhClubName(r.club))}</td><td>${esc(r.competition)}</td><td>${esc(r.apps??'—')}</td><td>${esc(r.goals??'—')}</td></tr>`;
 return clubsInfo+`<section class="career-block"><div class="career-heading"><h3>德国联赛生涯</h3>${externalDataLink(item.source,'德国足协档案')}</div><p class="subtle">仅含德国足协记录中的完整德甲、德乙赛季；不代表全球完整履历。</p><div class="table-scroll"><table class="table career-table"><thead><tr><th>赛季</th><th>俱乐部</th><th>赛事</th><th>出场</th><th>进球</th></tr></thead><tbody>${all.slice(0,6).map(row).join('')}</tbody></table></div>${all.length>6?`<details class="career-more"><summary>展开其余 ${all.length-6} 个赛季</summary><div class="table-scroll"><table class="table career-table"><thead><tr><th>赛季</th><th>俱乐部</th><th>赛事</th><th>出场</th><th>进球</th></tr></thead><tbody>${all.slice(6).map(row).join('')}</tbody></table></div></details>`:''}</section>`;
}
function historicalSquad(){
 app.dataset.page='squad';setHeaderSeason();const s=playerArchive.seasons[selectedSeason];
 app.innerHTML=titleBlock(`一线队 · ${selectedSeason}`,'历史一线队阵容','仅列出该赛季代表拜仁在德甲实际出场的球员。照片不与当季混用，出场和进球统一为德甲口径。',`<div class="season-controls">${seasonPicker()}</div>`)+
 `<div class="archive-bar"><span class="season-state archive">已结束</span><strong>${selectedSeason} 赛季</strong><span class="archive-info">${s.players.length} 名德甲出场球员</span>${externalDataLink(s.source,'原始阵容资料')}</div><div class="controls"><div class="segmented" aria-label="球员位置筛选">${[['all','全部'],...Object.entries(positions)].map(([k,v])=>`<button data-pos="${k}" aria-pressed="${pos===k}">${v}</button>`).join('')}</div><label class="search-wrap"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg><input type="search" id="player-search" aria-label="搜索历史球员" placeholder="搜索姓名或号码" value="${esc(search)}"></label></div><p id="squad-count" class="count-label" role="status"></p><div id="squad-grid" class="roster-groups"></div><p class="disclaimer">来源：德国足协数据中心及拜仁官方赛季汇总；号码未核实显示“—”。点击球员查看已收录的德国联赛生涯记录。</p>`;
 renderHistoricalSquad();
}
function renderHistoricalSquad(){
 const all=playerArchive.seasons[selectedSeason].players,q=search.trim().toLowerCase(),found=all.filter(p=>(pos==='all'||p.position===positions[pos])&&(!q||`${p.name} ${p.en} ${p.number??''}`.toLowerCase().includes(q)));
 document.querySelector('#squad-count').textContent=`${found.length} 位球员 · 德甲`;
 document.querySelector('#squad-grid').innerHTML=found.length?Object.values(positions).map(label=>{let g=found.filter(p=>p.position===label);return g.length?`<section class="roster-group"><header class="group-heading"><h2>${label}</h2><span>${g.length} 人</span></header><div class="panel archive-player-list">${g.map(p=>`<button class="archive-player" data-career-player="${esc(p.en)}"><span class="archive-number">${p.number??'—'}</span><span class="archive-name"><strong>${esc(p.name)}</strong></span><span class="archive-stat"><strong>${p.apps}</strong><small>出场</small></span><span class="archive-stat"><strong>${p.goals}</strong><small>进球</small></span><span class="archive-profile">详情</span></button>`).join('')}</div></section>`:''}).join(''):'<div class="empty"><strong>没有找到球员</strong><p>试试更换筛选条件。</p><button class="button" data-clear-squad>清除筛选</button></div>';
}
function showHistoricalPlayer(en){
 const p=playerArchive.seasons[selectedSeason].players.find(p=>p.en===en);if(!p)return;
 const body=document.querySelector('#dialog-body');
 body.innerHTML=`<div class="modal-body historic-player-modal"><p class="kicker">${esc(selectedSeason)} · ${esc(p.position)}</p><h2>${esc(p.name)}</h2><p class="subtle">${esc(p.position)}${p.number!=null?' · '+p.number+'号':''}</p><div class="player-stats historic-player-stats"><div><strong>${p.apps}</strong><span>德甲出场</span></div><div><strong>${p.goals}</strong><span>德甲进球</span></div></div>${careerBlock(p.en)}<p class="disclaimer">${externalDataLink(p.source,'查看该球员原始档案')}</p></div>`;
 const d=document.querySelector('#player-dialog');if(!d.open){d.showModal();d.scrollTop=0;}
}
function findMatchByKey(key){return [...allMatches,...Object.values(historicalSeasons).flatMap(x=>x.matches)].find(m=>matchKey(m)===key)}
function officialDetail(m){let exact=officialByGame.get([m.date,m.home,m.away].join('|'));if(exact)return exact;let candidates=officialMatchArchive.matches.filter(x=>x.home===m.home&&x.away===m.away&&Math.abs(new Date(x.date)-new Date(m.date))<7*86400000);return candidates.length===1?candidates[0]:null}
const statLabels={possession:['控球率','%'],shots:['射门',''],shotsOnTarget:['射正',''],corners:['角球',''],duels:['对抗成功率','%'],crosses:['传中',''],fouls:['犯规',''],offsides:['越位',''],passesReceived:['接球次数','']};
function matchDetailAction(m){return `<button class="mini-button match-detail-btn" data-match-key="${esc(matchKey(m))}" aria-label="${esc(clubs[m.home][0]+'对'+clubs[m.away][0]+'比赛详情')}">详情</button>`}
function showMatch(key){
 let m=findMatchByKey(key);if(!m)return;let item=officialDetail(m),community=goalArchive.matches[matchKey(m)];
 const source=item?.url||seasonList.map(s=>seasonData(s)).find(d=>d.matches.includes(m))?.sources.matches||SOURCES.matches;
 const hasStats=item?.stats&&Object.keys(item.stats).length,hasLineup=Array.isArray(item?.lineup)&&item.lineup.every(x=>x.length===11);
 const goals=Array.isArray(item?.goals)?item.goals:(community?.complete?community.goals:null);
 const d=dateParts(m);
 const pulse=!m.finished&&typeof southLiveScore==='function'?southLiveScore(m):null;
 const goalSection=m.finished?(Array.isArray(goals)?goals.length?`<div class="goal-timeline">${goals.map(g=>`<div class="goal-row"><span>${esc(g.minute)}′</span><strong>${esc(zhPersonName(g.player))}${g.penalty?' (点球)':g.ownGoal?' (乌龙球)':''}</strong><small>${esc(clubs[g.side==='home'?m.home:m.away][0])}</small><b>${esc(g.score)}</b></div>`).join('')}</div><p class="detail-source">${item?.goals?'拜仁官网赛事记录':'OpenLigaDB · 已核对比分'}</p>`:'<p class="detail-empty">全场无进球。</p>':'<p class="detail-empty">暂无完整进球事件记录，可查看官方比赛中心。</p>'):'<p class="detail-empty">比赛尚未结束，进球记录将在赛后补充。</p>';
 const lineups=hasLineup?`<div class="lineup-grid">${item.lineup.map((list,i)=>`<article><div class="lineup-head"><strong>${esc(clubs[i===0?m.home:m.away][0])}</strong><span>${esc(item.formation?.[i]||'阵型未收录')}</span></div><ol>${list.map(p=>`<li>${esc(zhPersonName(p))}</li>`).join('')}</ol></article>`).join('')}</div>`:`<p class="detail-empty">${m.finished?'尚未在本站收录双方首发，可从官方比赛中心查看。':'首发阵容尚未公布或未收录。'}</p>`;
 const statRows=hasStats?Object.entries(statLabels).filter(([k])=>Array.isArray(item.stats[k])&&item.stats[k].length===2&&item.stats[k].every(Number.isFinite)).map(([k,[label,unit]])=>{const [a,b]=item.stats[k],sum=a+b||1;return `<div class="stat-compare"><div><b>${a}${unit}</b><span>${label}</span><b>${b}${unit}</b></div><div class="stat-track"><i style="width:${a/sum*100}%"></i><i style="width:${b/sum*100}%"></i></div></div>`}).join(''):`<p class="detail-empty">暂无已核验的技术统计数据，不显示推测数值。</p>`;
 const links=[item?.links?.report?externalDataLink(item.links.report,'官方战报'):'',item?.links?.lineup?externalDataLink(item.links.lineup,'官方首发'):'',item?.links?.statistics?externalDataLink(item.links.statistics,'官方统计'):'',item?.links?.liveticker?externalDataLink(item.links.liveticker,'官方事件'):''].filter(Boolean).join('');
 document.querySelector('#match-dialog-body').innerHTML=`<header class="match-detail-head"><p class="kicker">${esc(m.comp)} · ${esc(m.round)}</p><div class="versus match-detail-score">${team(m.home)}<div class="kickoff">${m.finished?m.hs+' : '+m.as:pulse?.score?pulse.score.join(' : '):esc(d.hour)}<small>${m.finished?'全场比分':pulse?esc(pulse.label):esc(m.time?'开球时间':'待定')}</small></div>${team(m.away)}</div><p class="detail-date">${esc(d.full)}${m.venue?' · '+esc(m.venue):''}</p>${pulse?`<p class="compact-pulse-detail">OpenLigaDB 数据源 · ${esc(pulse.note)}</p>`:''}${externalDataLink(source,'查看拜仁官方比赛中心')}${!m.finished&&m.time&&future.includes(m)?`<button class="mini-button compact-detail-calendar" data-ics="${future.indexOf(m)}">添加到日历</button>`:''}</header><div class="match-detail-body"><div class="detail-section"><h3>进球时间线</h3>${goalSection}</div><details class="simple-detail"><summary>战术阵型</summary>${matchPitch(item,m)}</details><details class="simple-detail"><summary>双方首发</summary>${lineups}</details><details class="simple-detail"><summary>技术统计</summary>${statRows}</details>${links?`<div class="detail-links">${links}</div>`:''}<p class="disclaimer">球员与俱乐部名称采用常见中文译名或音译，原始资料以官方为准。缺失项目保持空缺，不代表0。技术统计和完整首发目前收录近期已核验比赛；其他场次可通过官方链接查询。</p></div>`;
 const dlg=document.querySelector('#match-dialog');dlg.dataset.liveMatchKey=matchKey(m);if(!dlg.open){dlg.showModal();dlg.scrollTop=0}
}
