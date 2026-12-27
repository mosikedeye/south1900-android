/* Read-only live data adapter. The site's bundled official snapshot is always the
   fallback. No API key, account credentials or write access are used.
   Data: OpenLigaDB, ODbL 1.0 — https://www.openligadb.de/ */
const LIVE_API='https://api.openligadb.de';
const LIVE_SEASON=2026;
const CACHE_KEY='rot-live-2026-v1';
const CACHE_TTL=6*60*60*1000; // conservative full-season polling outside match time
const LEAGUE_SOURCES={德甲:'bl1',欧冠:'ucl',德国杯:'dfb',超级杯:'BLSupercup'};
let lastRefresh=0,lastFullAttempt=0,fullBackoffUntil=0,fullFailures=0;
const finiteInt=x=>Number.isInteger(x)&&x>=0;
function providerCode(t){if(!t||!finiteInt(t.teamId))return null;return providerTeamCodes[String(t.teamId)]||null}
function officialRound(n,comp,g){
 if(comp==='德甲')return '第'+n+'轮';
 if(comp==='欧冠'&&n>=1&&n<=8)return '联赛阶段 第'+n+'轮';
 const k=String(g||'').toLowerCase();
 return k.includes('achtel')?'1/8决赛':k.includes('viertel')?'1/4决赛':k.includes('halbfinal')?'半决赛':k.includes('final')?'决赛':k.includes('play')?'附加赛':k.includes('1. runde')?'首轮':k.includes('2. runde')?'第二轮':null;
}
function resultFrom(row){
 if(!row.matchIsFinished)return null;
 const list=(row.matchResults||[]).filter(x=>finiteInt(x.pointsTeam1)&&finiteInt(x.pointsTeam2)&&!/halbzeit/i.test(x.resultName||'')&&!/HalfTime/i.test(x.resultTypeKind||''));
 list.sort((a,b)=>(b.resultOrderID||0)-(a.resultOrderID||0));
 if(!list.length)return null;
 const best=list[0];return {hs:best.pointsTeam1,as:best.pointsTeam2,note:best.resultName||''}
}
function goalEvents(row,m){
 if(!m.finished)return;
 let last=[0,0],complete=true,goals=[];
 for(const g of row.goals||[]){
  const s=[g.scoreTeam1,g.scoreTeam2];
  const d=s.map((v,i)=>v-last[i]);
  if(!s.every(finiteInt)||!((d[0]===1&&d[1]===0)||(d[0]===0&&d[1]===1))){complete=false;break}
  goals.push({minute:String(g.matchMinute??'—'),player:String(g.goalGetterName||'未知球员'),side:d[0]?'home':'away',score:s.join(':'),penalty:!!g.isPenalty,ownGoal:!!g.isOwnGoal});last=s;
 }
 const verified=complete&&last[0]===m.hs&&last[1]===m.as;
 if(verified)goalArchive.matches[matchKey(m)]={goals,complete:true,source:LIVE_API+'/getmatchdata/'+row.matchID,provider:'OpenLigaDB'};
}
function dateTimeFrom(row){
 const s=String(row.matchDateTime||'');
 if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(s))return null;
 return {date:s.slice(0,10),time:s.slice(11,16)};
}
function mergeLeague(base,raw,comp){
 if(!Array.isArray(raw))throw Error('源数据格式异常');
 const relevant=raw.filter(x=>[x.team1?.teamId,x.team2?.teamId].includes(40));
 if(comp==='德甲'&&relevant.length!==34)throw Error('德甲比赛数不完整');
 if(!relevant.length)throw Error('没有拜仁比赛');
 const copy=base.map(m=>({...m})), touched=[],missing=[];
 for(const row of relevant){
  const h=providerCode(row.team1),a=providerCode(row.team2),when=dateTimeFrom(row),result=resultFrom(row),round=officialRound(row.group?.groupOrderID,comp,row.group?.groupName);
  if(!h||!a||!when){missing.push(row.matchID);continue}
  let existing=comp==='德甲'?copy.find(m=>m.comp===comp&&m.round==='第'+row.group.groupOrderID+'轮'):copy.find(m=>m.comp===comp&&m.home===h&&m.away===a&&(m.round===round||Math.abs(new Date(m.date)-new Date(when.date))<=8*86400000));
  if(existing&&(existing.home!==h||existing.away!==a))throw Error('球队对应冲突');
  if(row.matchIsFinished&&!result)throw Error('完赛比分缺失');
  if(existing?.finished&&result&&(existing.hs!==result.hs||existing.as!==result.as))throw Error('与已核对比分不一致');
  if(existing?.finished&&!row.matchIsFinished)throw Error('来源数据落后');
  if(!existing){
   if(!round||!when.date||h===a){missing.push(row.matchID);continue}
   existing={date:when.date,time:when.time,comp,round,home:h,away:a,venue:'',finished:false,neutral:false};copy.push(existing);
  }
  if(result){Object.assign(existing,when,{finished:true,hs:result.hs,as:result.as});delete existing.range;goalEvents(row,existing)}
  // Preserve officially marked date ranges until a confirmed exact time is available.
  // Provider schedules may use provisional 15:30 times for later rounds.
  else if(existing.time){const changed=String(row.lastUpdateDateTime||'').slice(0,10)>DATA_SNAPSHOT;if(changed){existing.date=when.date;existing.time=when.time}}
  if(Number.isSafeInteger(row.matchID)&&row.matchID>0)existing.openLigaId=row.matchID;
  if(Number.isSafeInteger(row.group?.groupOrderID)&&row.group.groupOrderID>0)existing.openLigaGroup=row.group.groupOrderID;
  touched.push(row.matchID);
 }
 if(comp==='德甲'&&touched.length!==34)throw Error('德甲存在未确认对手');
 return {matches:copy,covered:touched.length,missing:missing.length};
}
function parseTable(raw,matches){
 if(!Array.isArray(raw)||raw.length!==18)throw Error('积分榜不是18队');
 let seen=new Set();
 const rows=raw.map((x,i)=>{
  const code=providerTeamCodes[String(x.teamId)];
  const nums=[x.matches,x.won,x.draw,x.lost,x.goals,x.opponentGoals,x.points];
  if(!code||seen.has(code)||!nums.every(finiteInt)||x.won+x.draw+x.lost!==x.matches)throw Error('积分榜数据异常');
  seen.add(code);return [i+1,code,...nums]
 });
 const b=rows.find(r=>r[1]==='FCB'),completed=matches.filter(m=>m.comp==='德甲'&&m.finished);
 const old=standings.find(r=>r[1]==='FCB');
 if(!b||b[2]<old[2]||completed.length!==b[2])throw Error('积分榜与比赛数量不同步');
 let totals=[0,0,0,0,0];for(const m of completed){let f=m.home==='FCB'?m.hs:m.as,g=m.home==='FCB'?m.as:m.hs;totals[f>g?0:f===g?1:2]++;totals[3]+=f;totals[4]+=g}
 if(totals.join(',')!==b.slice(3,8).join(',')||b[8]!==3*b[3]+b[4])throw Error('积分榜与完赛比分冲突');
 return rows
}
function applyLivePayload(payload,checkedAt){
 let base=allMatches.map(m=>({...m})),newTable=standings.map(r=>[...r]),covered=[],warnings=[];
 if(payload.bl1&&payload.table){
  try{const r=mergeLeague(base,payload.bl1,'德甲');newTable=parseTable(payload.table,r.matches);base=r.matches;covered.push('德甲')}
  catch(e){warnings.push('德甲：'+e.message)}
 }else warnings.push('德甲接口暂不可用');
 for(const [comp,name] of Object.entries(LEAGUE_SOURCES)){if(name==='bl1')continue;
  try{const r=mergeLeague(base,payload[name],comp);base=r.matches;covered.push(comp);if(r.missing)warnings.push(comp+'有未收录对手')}
  catch(e){warnings.push(comp+'暂未同步')}
 }
 if(!covered.length)throw Error('没有通过校验的赛事数据');
 base.sort((a,b)=>(a.date+(a.time||'')).localeCompare(b.date+(b.time||'')));
 const old=JSON.stringify(allMatches)+JSON.stringify(standings);
 past.splice(0,past.length,...base.filter(x=>x.finished));
 future.splice(0,future.length,...base.filter(x=>!x.finished));
 allMatches.splice(0,allMatches.length,...base);
 standings.splice(0,standings.length,...newTable);
 window.dispatchEvent(new Event('south-live-updated'));
 liveState.checkedAt=checkedAt;liveState.covered=covered;liveState.warning=warnings.join('；');liveState.status='live';
 return old!==JSON.stringify(allMatches)+JSON.stringify(standings)
}
async function readLive(path){
 const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),12000);
 try{const response=await fetch(LIVE_API+path,{signal:ac.signal,credentials:'omit',cache:'no-cache'});if(!response.ok)throw Error('HTTP '+response.status);return await response.json()}
 finally{clearTimeout(timer)}
}
async function refreshLiveData(force=false){
 if(liveState.active||window.SouthMatchLive?.busy){if(force)toast('正在检查比赛数据，请稍等');return;}
 const now=Date.now();
 if(now<fullBackoffUntil||now-lastFullAttempt<60000){if(force)toast(now<fullBackoffUntil?'联网暂不可用，稍后会自动重试':'刚刚检查过，稍后再刷新即可');return;}
 if(!force&&now-lastRefresh<CACHE_TTL)return;
 lastFullAttempt=now;
 liveState.active=true;liveState.status='checking';updateSyncUI();
 const endpoints={table:'/getbltable/bl1/'+LIVE_SEASON};
 for(const name of Object.values(LEAGUE_SOURCES))endpoints[name]='/getmatchdata/'+name+'/'+LIVE_SEASON;
 const entries=await Promise.all(Object.entries(endpoints).map(async([k,path])=>{try{return[k,await readLive(path)]}catch{return[k,null]}}));
 try{
  const payload=Object.fromEntries(entries),checkedAt=Date.now(),changed=applyLivePayload(payload,checkedAt);
  liveState.fromCache=false;lastRefresh=checkedAt;fullFailures=0;fullBackoffUntil=0;try{localStorage.setItem(CACHE_KEY,JSON.stringify({checkedAt,payload}))}catch{}
  liveState.active=false;liveUpdated(changed);
  if(force)toast('已检查 '+liveState.covered.join('、')+' 数据');
 }catch(e){
  lastRefresh=Date.now();fullFailures=Math.min(fullFailures+1,6);fullBackoffUntil=Date.now()+Math.min(6*3600000,60000*2**fullFailures);liveState.active=false;liveState.status='offline';updateSyncUI();
  if(force)toast('同步暂不可用，已保留上次已核对的数据')
 }
}
try{
 const cached=JSON.parse(localStorage.getItem(CACHE_KEY)||'null');
 if(cached&&Date.now()-cached.checkedAt<7*24*3600000){const changed=applyLivePayload(cached.payload,cached.checkedAt);liveState.fromCache=true;lastRefresh=cached.checkedAt;liveUpdated(changed)}
}catch{}
refreshLiveData(false);
setInterval(()=>{if(!document.hidden)refreshLiveData(false)},CACHE_TTL);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshLiveData(false)})
