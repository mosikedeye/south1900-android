/* Verified positional groupings from the five FC Bayern match reports linked in match-details.json.
   We deliberately do not infer a tactical XI from an arbitrary list or from a scoreline. */
const pitchReportShapes=Object.freeze({
 '2026-12-01|FCB|BSC': ['4-2-3-1','4-2-3-1'],
 '2026-12-04|FCB|SCP': ['4-2-3-1','3-4-2-1'],
 '2026-12-08|FCB|SLP': ['4-2-3-1','3-4-2-1'],
 '2026-12-13|TSG|FCB': ['3-4-2-1','4-2-3-1'],
 '2026-12-18|FCB|SVW': ['4-2-3-1','4-2-3-1']
});
function pitchFormationGroups(formation,list){
 if(typeof formation!=='string'||!/^\d(?:-\d){2,4}$/.test(formation)||!Array.isArray(list)||list.length!==11||list.some(s=>typeof s!=='string'||!s.trim()))return null;
 const counts=formation.split('-').map(Number);
 if(counts.some(n=>n<1||n>5)||counts.reduce((a,b)=>a+b,0)!==10||new Set(list).size!==11)return null;
 let at=0;
 return [1,...counts].map(count=>{const row=list.slice(at,at+count);at+=count;return row});
}
function matchPitch(item,m){
 const haveList=Array.isArray(item?.lineup)&&item.lineup.some(list=>Array.isArray(list)&&list.length);
 const pending=!m?.finished;
 const key=[item?.date,item?.home,item?.away].join('|');
 const shapes=Object.hasOwn(pitchReportShapes,key)?pitchReportShapes[key]:null;
 const sameTeams=item?.home===m?.home&&item?.away===m?.away;
 const groups=sameTeams&&shapes&&Array.isArray(item?.lineup)?shapes.map((shape,i)=>pitchFormationGroups(shape,item.lineup[i])):null;
 if(!groups||!groups.every(Boolean))return `<p class="detail-empty pitch-empty">${esc(pending?'首发尚未公布或核对，暂不绘制战术阵型。':haveList?'已收录首发名单，但尚无可核对的位置分组。请查看双方首发列表或官方比赛中心。':'本站尚未收录此场可核验的首发位置分组，请查看官方比赛中心。')}</p>`;
 const html=groups.map((lines,i)=>{
  const code=i===0?m.home:m.away;
  const name=clubs[code]?.[0]||code;
  const official=item.formation?.[i];
  const distinct=typeof official==='string'&&official!==shapes[i];
  const title=`${name}战报首发示意图：${shapes[i]}`;
  // Attack is at the top. The goalkeeper row is last visually; names retain their order within each report row.
  const rows=lines.map((players,j)=>({players,j})).reverse().map(({players,j})=>`<div role="list" aria-label="${j===0?'门将':`第${j}排`}" class="pitch-line">${players.map(player=>`<div role="listitem" class="pitch-player"><span class="pitch-dot" aria-hidden="true">${j===0?'门':''}</span><span class="pitch-player-label" title="${esc(player)}">${esc(zhPersonName(player))}</span></div>`).join('')}</div>`).join('');
  return `<article class="pitch-card ${code==='FCB'?'pitch-card-bayern':'pitch-card-opponent'}"><header class="pitch-card-header"><div><span class="pitch-side-label">${i===0?'主场':'客场'} · 战报首发</span><h4>${esc(name)}</h4></div><span class="pitch-formation">${esc(shapes[i])}</span></header><div class="pitch-board" role="group" aria-label="${esc(title)}"><svg class="pitch-lines" viewBox="0 0 300 430" preserveAspectRatio="none" aria-hidden="true" focusable="false"><rect x="10" y="9" width="280" height="412" rx="2"/><path d="M10 215H290M67 9V72H233V9M106 9V32H194V9M132 9V3H168V9M67 421V358H233V421M106 421V398H194V421M132 421V427H168V421M122 72A34 34 0 0 0 178 72M122 358A34 34 0 0 1 178 358"/><circle cx="150" cy="215" r="31"/><circle cx="150" cy="215" r="1.5" class="pitch-turf-spot"/><circle cx="150" cy="50" r="1.5" class="pitch-turf-spot"/><circle cx="150" cy="380" r="1.5" class="pitch-turf-spot"/></svg><div class="pitch-direction"><span aria-hidden="true">↑</span> 进攻方向</div><div class="pitch-squad" style="--pitch-rows:${lines.length}">${rows}</div></div>${distinct?`<p class="pitch-shape-note">官方战术页阵型为 ${esc(official)}，战报位置分组为 ${esc(shapes[i])}；本图以战报分组为准。</p>`:''}</article>`;
 }).join('');
 return `<div class="pitch-overview"><div class="pitch-intro"><span class="pitch-legend"><i aria-hidden="true"></i> 拜仁</span><span class="pitch-legend pitch-legend-away"><i aria-hidden="true"></i> 对手</span><span class="pitch-verified">战报核对</span></div><div class="pitch-grid">${html}</div><p class="pitch-disclaimer">来源：拜仁官网赛后战报及官方首发阵型页。图中仅表示首发位置分组，横向排列与真实站位、球员热图或运动轨迹无关。</p></div>`;
}
