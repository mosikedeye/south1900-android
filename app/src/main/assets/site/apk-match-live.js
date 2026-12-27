/* Android-only match-time checks. Community scores are not a guaranteed realtime feed.
   OpenLigaDB fair use: https://openligadb.de/en/terms-of-use . One change probe per
   league ~60–75 seconds only in the match window, full match only on change.
   Never infer 0-0, a win, a minute or a full-time whistle from a scheduled kickoff. */
(function(){
 'use strict';
 const INTERVAL=60000,WINDOW=180*60000;
 const cache=new Map(),groupState=new Map();
 let running=false,finalRetryAt=0,finalRetries=0,timer;
 const now=()=>Date.now();
 const id=m=>southMatchId(m);
 const validNum=n=>Number.isInteger(n)&&n>=0&&n<=99;
 function candidate(m,t=now()){
  const start=m.time&&!m.range?+dt(m):NaN;
  return !m.finished&&Number.isFinite(start)&&t>=start&&t-start<=WINDOW&&
    Number.isSafeInteger(m.openLigaId)&&m.openLigaId>0&&Number.isSafeInteger(m.openLigaGroup)&&m.openLigaGroup>0&&!!LEAGUE_SOURCES[m.comp];
 }
 function scoreFrom(row,m,t){
  if(!row||row.matchID!==m.openLigaId||providerCode(row.team1)!==m.home||providerCode(row.team2)!==m.away||
     row.group?.groupOrderID!==m.openLigaGroup||row.leagueSeason!==LIVE_SEASON||
     row.leagueShortcut?.toLowerCase()!==LEAGUE_SOURCES[m.comp]?.toLowerCase()||
     Math.abs(Date.parse(row.matchDateTimeUTC)-+dt(m))>3600000||!Number.isFinite(Date.parse(row.matchDateTimeUTC))||
     typeof row.matchIsFinished!=='boolean')throw Error('比赛身份冲突');
  const checkedAt=t,sourceAt=String(row.lastUpdateDateTime||'');
  if(row.matchIsFinished){
    const final=resultFrom(row);
    if(!final||!validNum(final.hs)||!validNum(final.as))throw Error('完场比分缺失');
    return {score:[final.hs,final.as],final:true,label:'完场待核对',checkedAt,sourceAt,note:'数据源确认完赛；正式赛果与积分榜将继续核对。'};
  }
  let last=[0,0],n=0,goalValid=true;
  for(const g of Array.isArray(row.goals)?row.goals:[]){
    const s=[g.scoreTeam1,g.scoreTeam2],d=s.map((v,i)=>v-last[i]);
    if(!s.every(validNum)||!((d[0]===1&&d[1]===0)||(d[0]===0&&d[1]===1))){goalValid=false;break}
    last=s;n++;
  }
  // Use explicitly recorded half-time score only after a plausible half. No fabricated 0:0.
  const half=(Array.isArray(row.matchResults)?row.matchResults:[]).find(x=>(x.resultTypeKind==='HalfTime'||/halbzeit/i.test(x.resultName||''))&&validNum(x.pointsTeam1)&&validNum(x.pointsTeam2));
  let score=goalValid&&n?last:null,label='比分待同步';
  if(half&&t-+dt(m)>=45*60000){
    const h=[half.pointsTeam1,half.pointsTeam2];
    if(!score||(h[0]>=score[0]&&h[1]>=score[1])){score=h;label='已录半场'}
    else if(h[0]>score[0]||h[1]>score[1]){score=null;label='比分待核对'}
  }
  if(score&&label==='比分待同步')label='场上比分';
  return {score,final:false,label,checkedAt,sourceAt,note:score?'显示已录入的比分，可能滞后于球场。':'数据源尚无可核验的场上比分；不显示猜测的 0:0。'};
 }
 function shown(m,t=now()){
  if(m.finished)return null;
  const current=cache.get(id(m));if(!current)return null;
  if(current.final)return current;
  if(!candidate(m,t))return null;
  if(t-current.checkedAt>3*INTERVAL)return {...current,label:'比分待更新',note:'上次有效比分，源数据暂未更新。'};
  return current;
 }
 window.southLiveScore=shown;
 function repaint(m){
  if(typeof view!=='undefined'&&view==='fixtures'&&selectedSeason===CURRENT_SEASON){
   southRefreshFixtureRows();
  }
  const dlg=document.querySelector('#match-dialog');
  if(dlg?.open&&dlg.dataset.liveMatchKey===matchKey(m)){
   // Update scoreboard only; leave the reader's detail scroll position untouched.
   const target=dlg.querySelector('.match-detail-score .kickoff');
   const live=shown(m);if(target&&live){
    target.textContent=live.score?live.score.join(' : '):dateParts(m).hour;
    const small=document.createElement('small');small.textContent=live.label;target.append(small);
    const note=dlg.querySelector('.compact-pulse-detail');
    if(note)note.textContent='OpenLigaDB 数据源 · '+live.note;
   }
  }
 }
 async function check(m,t){
  const league=LEAGUE_SOURCES[m.comp],key=league+':'+m.openLigaGroup;
  const state=groupState.get(key)||{last:0,token:null,fail:0,backoff:0};
  if(t-state.last<INTERVAL||t<state.backoff)return;
  state.last=t;groupState.set(key,state);
  try {
   const token=await readLive('/getlastchangedate/'+league+'/'+LIVE_SEASON+'/'+m.openLigaGroup);
   if(typeof token!=='string'||token.length>80||!Number.isFinite(Date.parse(token)))throw Error('变更时间无效');
   if(token!==state.token||!cache.has(id(m))){
    const row=await readLive('/getmatchdata/'+m.openLigaId);
    const result=scoreFrom(row,m,now());
    try{window.SouthReminders?.liveSnapshot?.(JSON.stringify(row))}catch(_){}
    cache.set(id(m),result);state.token=token;
    if(result.final&&!finalRetryAt){finalRetryAt=now()+INTERVAL;finalRetries=0}
    repaint(m);
   }else{
    const existing=cache.get(id(m));if(existing){
     existing.checkedAt=now();
     // The source's data has not changed; distinguish successful checks from source edits.
     if(existing.score&&!existing.final)existing.note='最新源数据未变化；比分仍可能滞后于球场。';
    }
   }
   state.fail=0;state.backoff=0;
  }catch(e){
   state.fail=Math.min(state.fail+1,6);state.backoff=now()+Math.min(30*60000,INTERVAL*2**state.fail);
   if(!cache.has(id(m)))cache.set(id(m),{score:null,final:false,label:'比分待同步',checkedAt:now(),note:'数据源暂不可用。'});
   repaint(m);
  }
 }
 async function tick(){
  if(document.hidden||running||liveState.active)return;
  const t=now();
  // On confirmation, re-read the season/table coherently (not more than once every ten minutes).
  if(finalRetryAt&&t>=finalRetryAt){
   const pending=allMatches.some(m=>!m.finished&&cache.get(id(m))?.final);
   if(pending&&finalRetries<3){finalRetries++;finalRetryAt=t+10*60000;await refreshLiveData(true);return}
   finalRetryAt=0;
  }
  const m=allMatches.find(x=>candidate(x,t)&&!cache.get(id(x))?.final);
  if(!m)return;
  if(t-lastFullAttempt<INTERVAL)return;
  running=true;try{await check(m,t)}finally{running=false}
 }
 function loop(){tick().finally(()=>{timer=setTimeout(loop,INTERVAL+Math.round(Math.random()*15000))})}
 window.SouthMatchLive={get busy(){return running},scoreFrom,candidate};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',loop,{once:true});else loop();
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!running){clearTimeout(timer);loop()}});
})();
