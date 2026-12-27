/* Player data center: presentation data is calculated from the existing verified snapshots. */
const dcMetrics={
 goals:{label:'进球',rank:'射手榜',unit:'球'},
 assists:{label:'助攻',rank:'助攻榜',unit:'次'},
 mins:{label:'出场时间',rank:'出场时间榜',unit:'分钟'},
 apps:{label:'出场次数',rank:'出场次数榜',unit:'场'}
};
let dcMode='rank';
const dcIsDataView=page=>['stats','player-compare','tech-stats'].includes(page);
const dcState={season:'2026/27',metric:'goals',position:'all',comparePos:'FW',a:'Harry Kane',b:'Michael Olise'};
const dcGoalAliases={
 'D. Upamecano':'Dayot Upamecano','M. Olise':'Michael Olise','Aleksandar Pavlovic':'Aleksandar Pavlović','H. Kane':'Harry Kane','J. Musiala':'Jamal Musiala','I. Saibari':'Ismael Saibari','N. Brown':'Nathaniel Brown','K. Laimer':'Konrad Laimer','S. Gnabry':'Serge Gnabry','J. Kimmich':'Joshua Kimmich','H. Ito':'Hiroki Ito','T. Bischof':'Tom Bischof','D. Daiber':'David Santos Daiber'
};
// Use only the official-snapshot time window: live results and older roster statistics are never mixed.
function dcGoalTotals(){
 const matches=past.filter(m=>m.finished&&m.date<=DATA_SNAPSHOT);
 if(!matches.length)return null;
 const goals=new Map(players.map(p=>[p.en,0]));
 for(const m of matches){
  const record=goalArchive.matches[matchKey(m)];
  if(!record?.complete||!Array.isArray(record.goals))return null;
  const home=record.goals.filter(g=>g.side==='home').length,away=record.goals.filter(g=>g.side==='away').length;
  if(home!==m.hs||away!==m.as)return null;
  for(const g of record.goals){
   if(g.ownGoal||(g.side==='home'?m.home:m.away)!=='FCB')continue;
   const name=String(g.player??'').trim(),en=dcGoalAliases[name]||name;
   if(!goals.has(en))return null; // unknown current or transferred player: retain separately verified official facts
   goals.set(en,goals.get(en)+1);
  }
 }
 // An inconclusive match archive must never overwrite the club's explicit statistics.
 if(players.some(p=>Number.isFinite(p.goals)&&p.goals!==goals.get(p.en)))return null;
 return {goals,matches:matches.length};
}
function dcDataset(season=dcState.season){
 if(season===CURRENT_SEASON){
  const derived=dcGoalTotals();
  return {season,current:true,scope:'本赛季官网一线队统计 · 正式比赛',derived,rows:players.map(p=>({...p,position:positions[p.pos],goals:derived?derived.goals.get(p.en):p.goals}))};
 }
 const a=playerArchive.seasons[season];
 return {season,current:false,scope:'该赛季德甲实际出场球员 · 仅联赛',derived:null,rows:a.players.map(p=>({...p,pos:Object.keys(positions).find(k=>positions[k]===p.position),mins:null,assists:null}))};
}
function dcRank(data,key=dcState.metric){
 return data.rows.filter(p=>(dcState.position==='all'||p.pos===dcState.position)&&Number.isFinite(p[key])).sort((a,b)=>b[key]-a[key]||b.apps-a.apps||a.name.localeCompare(b.name,'zh-CN')).map((p,i,arr)=>({...p,rank:!i?1:p[key]===arr[i-1][key]?arr.findIndex(q=>q[key]===p[key])+1:i+1}));
}
function dcFormat(n){return Number.isFinite(n)?fmt(n):'—'}
function dcPortrait(p,current,extra=''){
 return current? `<img class="dc-portrait ${extra}" src="assets/players/${p.number}.webp" alt="${esc(p.name)}" loading="lazy" width="384" height="384">` : `<div class="dc-portrait dc-number ${extra}" aria-hidden="true">${esc(p.number??'—')}</div>`;
}
function dcPlayerAction(p,current){return current?`data-player="${p.number}"`:`data-dc-career="${esc(p.en)}"`;}
function dcSelect(label,key,rows,current){
 return `<label class="dc-select-label">${label}<select data-dc-compare="${key}" aria-label="${label}">${rows.map(p=>`<option value="${esc(p.en)}" ${dcState[key]===p.en?'selected':''}>${esc(p.name)} · ${p.number??'—'}号</option>`).join('')}</select></label>`;
}
const dcTecMetrics={
 cleanSheets:['整场零封','场'],saves:['扑救','次'],apps:['出场','场'],distance:['跑动距离','km'],speed:['最高速度','km/h'],intensive:['高强度跑动','次'],sprints:['冲刺','次'],duels:['赢得对抗','次'],aerial:['赢得争顶','次'],crosses:['传中','次'],goals:['进球','球'],assists:['助攻','次'],shots:['射门','次']
};
const dcRadarAxes={GK:['cleanSheets','saves','apps','distance','intensive','speed'],DF:['duels','aerial','crosses','distance','sprints','speed'],MF:['assists','duels','shots','crosses','distance','intensive'],FW:['goals','assists','shots','distance','sprints','speed']};
function dcTechValue(v,key){return Number.isFinite(v)?v.toLocaleString('zh-CN',{maximumFractionDigits:2})+' '+dcTecMetrics[key][1]:'—';}
function dcRadarModel(group,a,b,tech,keys){
 const get=(p,k)=>tech?.players?.[p.number]?.stats?.[k];
 return keys.map(k=>{
   const sample=group.map(p=>get(p,k)).filter(v=>Number.isFinite(v)&&v>=0);
   const va=get(a,k),vb=get(b,k),max=sample.length?Math.max(...sample):null;
   const both=Number.isFinite(va)&&va>=0&&Number.isFinite(vb)&&vb>=0;
   return {key:k,a:va,b:vb,max,sample:sample.length,drawable:both&&Number.isFinite(max)&&max>0,na:both&&max>0?va/max:null,nb:both&&max>0?vb/max:null};
 });
}
function dcRadarSVG(axes){
 const n=axes.length,cx=180,cy=145,R=92;
 const xy=(i,t)=>{const angle=-Math.PI/2+i*(2*Math.PI/n);return [cx+R*t*Math.cos(angle),cy+R*t*Math.sin(angle)];};
 const point=(i,t)=>xy(i,t).map(v=>v.toFixed(2)).join(',');
 const poly=(levels)=>levels.map((l,i)=>point(i,l)).join(' ');
 const rings=[.25,.5,.75,1].map(t=>'<polygon class="dc-radar-ring" points="'+poly(axes.map(()=>t))+'"/>').join('');
 const spokes=axes.map((_,i)=>'<line class="dc-radar-axis" x1="'+cx+'" y1="'+cy+'" x2="'+xy(i,1)[0].toFixed(2)+'" y2="'+xy(i,1)[1].toFixed(2)+'"/>').join('');
 const labels=axes.map((a,i)=>{const [x,y]=xy(i,1.24),anchor=x<cx-15?'end':x>cx+15?'start':'middle';return '<text class="dc-radar-label" x="'+x.toFixed(1)+'" y="'+(y+4).toFixed(1)+'" text-anchor="'+anchor+'">'+esc(dcTecMetrics[a.key][0])+'</text>';}).join('');
 const points=(k,cls)=>axes.map((a,i)=>{const [x,y]=xy(i,a[k]);return '<circle class="'+cls+'" cx="'+x.toFixed(2)+'" cy="'+y.toFixed(2)+'" r="3.4"/>';}).join('');
 return '<svg viewBox="0 0 360 290" class="dc-radar-svg" role="img" aria-label="两名同位置球员的德甲技术统计雷达图，组内最大值归一化"><g>'+rings+spokes+'</g><text class="dc-radar-scale" x="'+(cx+5)+'" y="'+(cy-R+9)+'">100</text><text class="dc-radar-scale" x="'+(cx+5)+'" y="'+(cy-R*.5+9)+'">50</text><polygon class="dc-radar-shape dc-radar-shape-a" points="'+poly(axes.map(a=>a.na))+'"/><polygon class="dc-radar-shape dc-radar-shape-b" points="'+poly(axes.map(a=>a.nb))+'"/>'+points('na','dc-radar-point dc-radar-point-a')+points('nb','dc-radar-point dc-radar-point-b')+labels+'</svg>';
}
function dcTechnicalRadar(data,rows,a,b){
 if(!data.current)return '<div class="dc-radar-notice"><strong>该历史赛季暂无技术雷达数据</strong><p>仍可同位置或跨位置比较德甲实际出场与进球；只有两项历史指标可核实，不构造雷达图。</p></div>';
 if(dcState.comparePos==='all'||a.pos!==b.pos)return '<div class="dc-radar-notice"><strong>选择同一位置可查看技术雷达</strong><p>不限位置模式仍保留同赛季基础对比。不同位置数据不混合归一化。</p></div>';
 const tech=window.southTechnicalProfileData,keys=dcRadarAxes[a.pos]||[];
 if(!tech)return '<div class="dc-radar-notice"><strong>德甲技术统计正在读取</strong><p>暂无可核验的技术数据时不会生成雷达图。</p></div>';
 const model=dcRadarModel(rows,a,b,tech,keys),axes=model.filter(x=>x.drawable);
 const recA=tech.players[a.number],recB=tech.players[b.number];
 const legend='<div class="dc-radar-legend"><span><i></i>'+esc(a.name)+'</span><span><i></i>'+esc(b.name)+'</span></div>';
 const table='<div class="dc-radar-table-wrap"><table class="dc-radar-table"><thead><tr><th>同赛季德甲指标</th><th>'+esc(a.name)+'</th><th>'+esc(b.name)+'</th><th>组内最大</th></tr></thead><tbody>'+model.map(x=>'<tr><td>'+esc(dcTecMetrics[x.key][0])+'<small>'+x.sample+' / '+rows.length+' 人有数值</small></td><td class="dc-radar-cell-a">'+esc(dcTechValue(x.a,x.key))+'</td><td class="dc-radar-cell-b">'+esc(dcTechValue(x.b,x.key))+'</td><td>'+esc(dcTechValue(x.max,x.key))+'</td></tr>').join('')+'</tbody></table></div>';
 const source=(p,r)=>r?.source?'<a class="text-link" href="'+esc(r.source)+'" target="_blank" rel="noopener">'+esc(p.name)+'官网数据'+(r.asOf?' · '+esc(r.asOf):' · 当前未收录')+'</a>':'';
 const proof=a.pos==='GK'&&tech.cleanSheets?'<details class="dc-radar-proof"><summary>整场零封 · 5场官方核对</summary><p>'+esc(tech.cleanSheets.scope)+'</p><ul>'+tech.cleanSheets.matches.map(x=>'<li>第'+x.round+'轮 · '+esc(x.date)+' · '+esc(x.opponent)+' '+esc(x.score)+' · '+esc(data.rows.find(p=>p.number===x.number)?.name||'')+' '+externalDataLink(x.source,'官方阵容')+'</li>').join('')+'</ul></details>':'';
 return '<section class="dc-radar-block"><div class="dc-radar-title"><h3>同位置技术雷达</h3><span>2026/27 德甲</span></div><details class="simple-source"><summary>雷达图统计口径</summary><p class="dc-radar-sub">同位置拜仁一线队共 '+rows.length+' 名候选球员；每轴仅使用有已核实原值者，样本数见表格。各轴有效数值最大值为 100，实际数值 ÷ 组内最大值。仅为联赛累计数据（最高速度为峰值），不是每90分钟、能力评分或效率。</p></details>'+legend+
 (axes.length>=3?dcRadarSVG(axes):'<div class="dc-radar-notice"><strong>有效共同指标不足，暂不绘制雷达图</strong><p>至少需要三项双方有已核实数值且组内最大值大于零的指标；缺项不填零。</p></div>')+table+
 '<details class="simple-source"><summary>数据解释及出处</summary><p class="dc-radar-sub">只绘制双方均有原值、且同组最大值大于零的指标；真实 0 可显示，未知记 —。犯规、黄牌等未作为“越多越好”的雷达轴。赢得对抗是德甲官网 Tackles won，不等同单纯抢断次数；单独抢断次数未核实，暂未收录。射门为 Shots on goal 官网口径。累计数据受出场次数和战术分工影响。</p><div class="dc-radar-sources">'+source(a,recA)+source(b,recB)+'</div>'+proof+'</details></section>';
}
function dcComparison(data){
 let pos=dcState.comparePos;
 const choices=[['all','不限位置（基础对比）'],...Object.entries(positions)];
 const rows=pos==='all'?data.rows:data.rows.filter(p=>p.pos===pos);
 if(rows.length<2)return '<section class="panel dc-compare"><h2>球员对比</h2><label class="dc-select-label">比较位置<select data-dc-compare-position>'+choices.map(([k,l])=>'<option value="'+k+'" '+(k===pos?'selected':'')+'>'+l+'</option>').join('')+'</select></label><p class="dc-missing">该赛季该位置不足两名已收录球员，请换位置。</p></section>';
 const a=rows.find(p=>p.en===dcState.a)||rows[0],b=rows.find(p=>p.en===dcState.b&&p.en!==a.en)||rows.find(p=>p.en!==a.en);
 dcState.a=a.en;dcState.b=b.en;
 const summary=p=>'<button class="dc-compare-person" '+dcPlayerAction(p,data.current)+'>'+dcPortrait(p,data.current)+'<strong>'+esc(p.name)+'</strong><span>'+(p.number??'—')+'号 · '+esc(p.position)+'</span></button>';
 const options=Object.keys(dcMetrics).filter(k=>data.current||['goals','apps'].includes(k));
 const bars=options.map(k=>{
  const {label,unit}=dcMetrics[k],v1=a[k],v2=b[k],known=Number.isFinite(v1)&&Number.isFinite(v2),max=Math.max(1,known?v1:0,known?v2:0);
  return '<div class="dc-metric"><div class="dc-metric-values"><b>'+dcFormat(v1)+(Number.isFinite(v1)?' '+unit:'')+'</b><span>'+label+'</span><b>'+dcFormat(v2)+(Number.isFinite(v2)?' '+unit:'')+'</b></div>'+
   (known?'<div class="dc-metric-bars" aria-hidden="true"><div><i style="width:'+v1/max*100+'%"></i></div><div><i style="width:'+v2/max*100+'%"></i></div></div>':'<p class="dc-missing">一方或双方数据暂未披露，不绘制推测比例。</p>')+'</div>';
 }).join('');
 return '<section class="panel dc-compare"><div class="dc-section-heading"><div><h2>球员对比</h2><p>同赛季选择两位球员，优先同位置 · 雷达与原值</p></div></div>'+
 '<div class="dc-compare-position"><label class="dc-select-label">比较位置<select data-dc-compare-position aria-label="比较位置">'+choices.map(([k,l])=>'<option value="'+k+'" '+(k===pos?'selected':'')+'>'+l+'</option>').join('')+'</select></label><span>'+rows.length+' 名候选球员</span></div>'+
 '<div class="dc-pickers">'+dcSelect('球员一','a',rows,data.current)+'<span aria-hidden="true" class="dc-versus">对比</span>'+dcSelect('球员二','b',rows,data.current)+'</div>'+
 '<div class="dc-compare-players">'+summary(a)+'<span aria-hidden="true" class="dc-versus-marker">对</span>'+summary(b)+'</div>'+
 dcTechnicalRadar(data,rows,a,b)+'<div class="dc-compare-base"><h3>基础数据对比</h3><p class="dc-radar-sub">'+(data.current?'原俱乐部正式比赛累计统计 · 全赛事，独立于上方德甲技术雷达。':'该历史赛季德甲实际出场与进球。')+'</p><div class="dc-compare-rows">'+bars+'</div></div><p class="subtle dc-explain">球员承担不同战术任务，累计统计不代表能力高低。点击球员可查看其生涯档案。</p></section>';
}
function openPlayerComparison(number=null,season=CURRENT_SEASON){
 if(seasonList.includes(season))dcState.season=season;
 if(number!=null&&dcState.season===CURRENT_SEASON){
   const p=players.find(x=>x.number===number);if(p){dcState.a=p.en;dcState.comparePos=p.pos;dcState.b=players.find(x=>x.pos===p.pos&&x.en!==p.en)?.en||p.en;}
 }
 if(view==='player-compare'){playerDataCenter('compare');window.scrollTo(0,0);}
 else location.hash='#player-compare';
}

function dcRankings(data){
 const key=dcState.metric,metric=dcMetrics[key],eligible=data.rows.filter(p=>dcState.position==='all'||p.pos===dcState.position),ranked=dcRank(data,key),unknown=eligible.length-ranked.length;
 return `<section class="panel dc-ranking"><div class="dc-section-heading"><div><h2>${metric.rank}</h2><p>${ranked.length}/${eligible.length} 人有数据 · ${data.current?'全赛事':'德甲'}</p></div><label class="dc-pos-label">位置<select data-dc-position aria-label="排行榜位置筛选">${[['all','全部位置'],...Object.entries(positions)].map(([v,l])=>`<option value="${v}" ${dcState.position===v?'selected':''}>${l}</option>`).join('')}</select></label></div><div class="dc-metric-tabs" aria-label="排行榜指标">${Object.entries(dcMetrics).map(([k,v])=>`<button class="chip" data-dc-metric="${k}" aria-pressed="${key===k}" ${!data.current&&['mins','assists'].includes(k)?'disabled title="历史赛季暂未收录此数据"':''}>${v.rank}</button>`).join('')}</div><div class="table-scroll dc-ranked-scroll" tabindex="0"><table class="table dc-ranked-table"><thead><tr><th scope="col">排名</th><th scope="col">球员</th><th scope="col">${metric.label}</th></tr></thead><tbody>${ranked.length?ranked.map(p=>`<tr><td>${p.rank}</td><td><button class="dc-row-player" ${dcPlayerAction(p,data.current)}>${dcPortrait(p,data.current,'dc-thumb')}<span><strong>${esc(p.name)}</strong><small>${p.number??'—'}号 · ${esc(p.position)}</small></span></button></td><td><div class="dc-ranking-cell"><b>${dcFormat(p[key])}</b></div></td></tr>`).join(''):`<tr><td colspan="3">该位置暂无已核实的${metric.label}数据。</td></tr>`}</tbody></table></div>${unknown?`<details class="dc-unknown"><summary>${unknown} 名球员该项数据尚未披露，未参与排名</summary><ul>${eligible.filter(p=>!Number.isFinite(p[key])).map(p=>`<li>${esc(p.name)}（${esc(p.position)}）</li>`).join('')}</ul></details>`:''}<details class="simple-source"><summary>统计口径</summary><p>同一数值并列排名，破折号代表未知而非零。历史赛季仅收录德甲进球与出场，不能与本赛季全部赛事直接比较。</p></details></section>`;
}
function playerDataCenter(mode=dcMode){
 dcMode=mode;
 app.dataset.page='stats';setHeaderSeason();
 let data=dcDataset();if(!data.current&&['mins','assists'].includes(dcState.metric))dcState.metric='goals';
 const derived=data.derived? `基于 ${data.derived.matches} 场已核对完赛进球记录，排除对方乌龙球；与官网已披露进球逐项核对。`:'进球、助攻、出场时间与次数使用已核对的原始资料，未披露项目留空。';
 const heading={rank:'球员榜单',compare:'球员对比',tech:'德甲技术统计'}[mode];
 const scope=data.current?'本赛季 · 正式比赛':'历史赛季 · 德甲';
 app.innerHTML=`<div class="simple-data-head"><h1>${heading}</h1><select data-dc-season aria-label="球员数据赛季">${seasonList.map(s=>`<option value="${s}" ${s===dcState.season?'selected':''}>${s}${s===CURRENT_SEASON?' · 本赛季':''}</option>`).join('')}</select></div>
 <div class="simple-data-scope">${mode==='tech'?'德甲联赛':scope} · 核对资料 <a href="#sources">来源说明</a></div>
 <div class="dc-layout">${mode==='rank'?'<div id="dc-ranking">'+dcRankings(data)+'</div>':mode==='compare'?'<div id="dc-comparison">'+dcComparison(data)+'</div>':'<div id="dc-technical">'+(data.current?'':'<p class="dc-missing">历史赛季仅有德甲出场与进球记录。<a href="#stats" class="text-link">查看历史榜单</a></p>')+'</div>'}</div>
 <details class="simple-source"><summary>数据来源及范围</summary><p>${data.current?derived+' 助攻、出场次数与分钟采用俱乐部官网快照，仅展示可明确核实的数值。':'历史排名采用德国足协德甲出场记录，未收录助攻与分钟，不推测。'}</p><p>${data.current?'核对日期 '+snap:'已归档历史赛季'} · ${externalDataLink(data.current?SOURCES.team:playerArchive.seasons[data.season].source,'官方球员数据')} · <a class="text-link" href="#sources">数据来源与说明</a></p></details>`;
}
function dcUpdateRegion(which){
 if(!dcIsDataView(view))return;
 const data=dcDataset();
 if(which==='ranking'){const el=document.querySelector('#dc-ranking');if(el)el.innerHTML=dcRankings(data)}
 if(which==='compare'){const el=document.querySelector('#dc-comparison');if(el)el.innerHTML=dcComparison(data)}
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||!dcIsDataView(view))return;
 if(b.dataset.dcQuick){const id=b.dataset.dcQuick==='compare'?'#dc-comparison':'#intel-tech-rank';(document.querySelector(id)||document.querySelector('#dc-ranking'))?.scrollIntoView({behavior:'smooth',block:'start'});}
 else if(b.dataset.dcMetric){dcState.metric=b.dataset.dcMetric;dcUpdateRegion('ranking');document.querySelector('[data-dc-metric="'+dcState.metric+'"]')?.focus();}
 else if(b.hasAttribute('data-dc-career')){
  // The historical player dialog relies on selectedSeason; restore immediately after building it.
  const prev=selectedSeason;selectedSeason=dcState.season;showHistoricalPlayer(b.dataset.dcCareer);selectedSeason=prev;
 }
});
document.addEventListener('change',e=>{
 if(!dcIsDataView(view))return;let el=e.target;
 if(el.matches('[data-dc-season]')){dcState.season=el.value;dcState.position='all';playerDataCenter();document.querySelector('[data-dc-season]')?.focus();}
 else if(el.matches('[data-dc-position]')){dcState.position=el.value;dcUpdateRegion('ranking');document.querySelector('[data-dc-position]')?.focus();}
 else if(el.matches('[data-dc-compare-position]')){dcState.comparePos=el.value;dcUpdateRegion('compare');document.querySelector('[data-dc-compare-position]')?.focus();}
 else if(el.matches('[data-dc-compare]')){let key=el.dataset.dcCompare,other=key==='a'?'b':'a';if(el.value===dcState[other])dcState[other]=dcState[key];dcState[key]=el.value;dcUpdateRegion('compare');document.querySelector('[data-dc-compare="'+key+'"]')?.focus();}
});
