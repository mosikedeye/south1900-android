/* App-only personal workspace: no account, no tracking, all choices remain on the device. */
const SOUTH_PREF_KEY='south1900-personal-v1';
function readSouthPrefs(){
 let raw={};try{raw=JSON.parse(localStorage.getItem(SOUTH_PREF_KEY)||'{}')||{}}catch{}
 return {enabled:raw.enabled===true,resultsEnabled:raw.resultsEnabled!==false,goalsEnabled:raw.goalsEnabled===true,minutes:Number.isInteger(raw.minutes)&&raw.minutes>=5&&raw.minutes<=1440?raw.minutes:30,followed:Array.isArray(raw.followed)?[...new Set(raw.followed.filter(x=>typeof x==='string'&&/^f-[a-z0-9]+-[A-Z0-9]+-[A-Z0-9]+$/.test(x)))].slice(0,120):[]};
}
let southPrefs=readSouthPrefs(),southLastSync='';
function southSave(){try{localStorage.setItem(SOUTH_PREF_KEY,JSON.stringify(southPrefs))}catch{}}
function southMatchId(m){
 // Competition and official round + home/away identify the match even if kickoff changes.
 let h=2166136261;for(const c of ['2026/27',m.comp,m.round,m.home,m.away].join('|')){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}
 return 'f-'+(h>>>0).toString(36)+'-'+m.home+'-'+m.away;
}
function southCurrentMatch(id){return allMatches.find(m=>southMatchId(m)===id)}
function southFollowButton(m){
 if(m.historical||!allMatches.includes(m))return '';
 const id=southMatchId(m),on=southPrefs.followed.includes(id);if(m.finished&&!on)return '';
 return `<button type="button" class="mini-button south-follow${on?' is-followed':''}" data-south-follow="${esc(id)}" aria-pressed="${on}" aria-label="${on?'取消关注':'关注'}${esc(clubs[m.home][0])}对${esc(clubs[m.away][0])}"> <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 3 14.7 8.5l6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.4l6.1-.9Z"/></svg><span>${on?'已关注':'关注'}</span></button>`;
}
function southSyncReminders(force=false){
 let bridge=window.SouthReminders;if(!bridge||typeof bridge.sync!=='function')return;
 try{
  const now=Date.now(),matches=[];
  for(const id of southPrefs.followed){
   const m=southCurrentMatch(id);if(!m||!m.time||m.range)continue;
   const kickoff=dt(m);if(!kickoff||!Number.isFinite(+kickoff)||+kickoff<now-7*86400000)continue;
   const entry={id,kickoff:kickoff.toISOString(),home:clubs[m.home][0],away:clubs[m.away][0],competition:m.comp,finished:!!m.finished};
   if(Number.isSafeInteger(m.openLigaId)&&m.openLigaId>0)entry.openLigaId=m.openLigaId;
   matches.push(entry)
  }
  const payload=JSON.stringify({enabled:southPrefs.enabled,resultsEnabled:southPrefs.resultsEnabled,goalsEnabled:southPrefs.goalsEnabled,minutes:southPrefs.minutes,matches});
  if(force||payload!==southLastSync){bridge.sync(payload);southLastSync=payload}
 }catch(e){console.warn('提醒同步暂不可用',e)}
}
function southPermissionText(){
 if(!southPrefs.enabled)return '未开启比赛通知。';
 if(!window.SouthReminders)return '通知仅在安装版南看台 App 中可用。';
 try{let ok=window.SouthReminders.notificationsEnabled();return ok===true||ok==='true'?'系统通知已授权。':'系统通知尚未授权，请允许南看台发送通知。'}catch{return '通知权限状态暂不可用。'}
}
function southReminderState(){
 if(!southPrefs.enabled)return '未开启';
 try{let ok=window.SouthReminders?.notificationsEnabled?.();return ok===true||ok==='true'?'已开启':'待授权'}catch{return '待授权'}
}
function southUpdatePermission(){let s=document.querySelector('#south-permission-status');if(s)s.textContent=southPermissionText();let o=document.querySelector('#south-overview-notify');if(o)o.textContent=southReminderState()}
function southOrderedMatches(){
 const now=Date.now();
 return southPrefs.followed.map(id=>({id,m:southCurrentMatch(id)})).sort((a,b)=>{
  function key(x){const m=x.m;if(!m)return [3,0];const time=m.time&&!m.range?+dt(m):null;
   if(m.finished)return[2,-(time||Date.parse(m.date)||0)];if(time&&time>=now)return[0,time];
   return[1,time||Date.parse(m.date)||0]}
  const ka=key(a),kb=key(b);return ka[0]-kb[0]||ka[1]-kb[1]
 })
}
function southMatchStatus(m){
 if(m.finished)return {label:'已完赛',tone:'finished',time:'全场 '+m.hs+' : '+m.as};
 if(!m.time||m.range)return{label:'待定',tone:'waiting',time:'开球时间待定'};
 const kickoff=dt(m),stamp=dateParts(m).full+' · '+(timezone==='Asia/Shanghai'?'北京时间':'德国时间');
 if(kickoff<=Date.now())return{label:'赛果待更新',tone:'waiting',time:stamp};
 return{label:'待开赛',tone:'next',time:stamp}
}
function southFollowRows(){
 if(!southPrefs.followed.length)return '<div class="south-empty"><span class="south-empty-mark" aria-hidden="true">＋</span><div><strong>还没有关注的比赛</strong><p>在比赛中心点「关注」，赛前提醒和赛果就会出现在这里。</p><a href="#fixtures" class="south-text-link">浏览赛程 →</a></div></div>';
 return southOrderedMatches().map(({id,m})=>{
  if(!m)return `<div class="south-item"><div><strong>此比赛暂未收录</strong><small>更新后若重新收录，将恢复关注。</small></div><button class="south-remove" data-south-follow="${esc(id)}" aria-label="取消关注未收录比赛">取消关注</button></div>`;
  const status=southMatchStatus(m);
  return `<div class="south-item"><button class="south-match-summary" data-match-key="${esc(matchKey(m))}" aria-label="查看${esc(clubs[m.home][0])}对${esc(clubs[m.away][0])}详情"><div class="south-crest-pair">${badge(m.home)}${badge(m.away)}</div><div><strong>${esc(clubs[m.home][0])} 对 ${esc(clubs[m.away][0])}</strong><small><span class="south-match-state state-${status.tone}">${esc(status.label)}</span> ${esc(m.comp)} · ${esc(status.time)}</small></div></button><button class="south-remove" data-south-follow="${esc(id)}" aria-label="取消关注这场比赛">取消关注</button></div>`
 }).join('');
}
function southStandOverview(){
 const list=southOrderedMatches(), next=list.find(({m})=>m&&!m.finished&&m.time&&!m.range&&+dt(m)>Date.now())?.m;
 const pending=list.filter(({m})=>m&&!m.finished).length,finished=list.filter(({m})=>m?.finished).length;
 const count=players.filter(p=>fav.has(p.number)).length;
 const main=next? `<button class="south-next-focus" data-match-key="${esc(matchKey(next))}"><div class="south-focus-meta"><span>最近一场关注比赛</span><span>${esc(next.comp)}</span></div><div class="south-focus-teams">${badge(next.home)}<div><strong>${esc(clubs[next.home][0])} 对 ${esc(clubs[next.away][0])}</strong><small>${esc(dateParts(next).full)} · ${timezone==='Asia/Shanghai'?'北京时间':'德国时间'}</small></div>${badge(next.away)}</div></button>` : `<div class="south-next-empty"><strong>${southPrefs.followed.length?'目前没有已确认时间的待开赛关注比赛':'还未关注下一场比赛'}</strong><small>${southPrefs.followed.length?'在比赛列表查看待定赛程及历史赛果。':'挑选你想看的比赛，加入自己的看台。'}</small><a href="#fixtures">去比赛中心 →</a></div>`;
 return `<div class="south-stand-metrics"><button data-south-scroll="south-follow-heading"><strong>${southPrefs.followed.length}</strong><span>关注比赛</span><small>${pending} 场待赛 · ${finished} 场完赛</small></button><button data-south-scroll="south-player-heading"><strong>${count}</strong><span>收藏球员</span><small>我的一线队</small></button><button data-south-settings><strong class="south-notify-number" id="south-overview-notify">${southReminderState()}</strong><span>比赛提醒</span><small>${southPrefs.enabled?'赛前 '+southPrefs.minutes+' 分钟':'设置通知'}</small></button></div>${main}`
}
function southAppearanceOptions(){
 const current=typeof window.southThemePreference==='function'?window.southThemePreference():'system';
 return `<div class="south-theme-options" role="group" aria-label="显示主题">${[['light','日间','☀'],['dark','夜间','☾'],['system','跟随系统','◐']].map(([id,label,icon])=>`<button class="south-theme-option" data-south-theme="${id}" aria-pressed="${current===id}"><span aria-hidden="true">${icon}</span><strong>${label}</strong></button>`).join('')}</div><p class="south-notice">切换后立刻生效，只更改界面配色，原始比赛与历史照片保持自然色彩。</p>`
}
function southFavoriteRows(){
 const list=players.filter(p=>fav.has(p.number));if(!list.length)return '<div class="south-empty"><strong>还没有收藏球员</strong><p>在阵容页点击 ☆，把喜欢的球员放进你的看台。</p><a class="south-text-link" href="#squad">探索阵容 →</a></div>';
 return list.map(p=>`<div class="south-item"><button class="south-person-summary" data-player="${p.number}"><img src="assets/players/${p.number}.webp" width="48" height="48" alt="" loading="lazy"><div><strong>${esc(p.name)}</strong><small>${p.number}号 · ${esc(positions[p.pos])}</small></div></button><button class="south-remove" data-south-unfavorite="${p.number}" aria-label="取消收藏${esc(p.name)}">取消收藏</button></div>`).join('');
}
function southUpdateLists(){
 const a=document.querySelector('#south-follow-list'),b=document.querySelector('#south-favorite-list');
 if(a)a.innerHTML=southFollowRows();if(b)b.innerHTML=southFavoriteRows();const o=document.querySelector('#south-stand-overview');if(o)o.innerHTML=southStandOverview();southUpdatePermission();
}
function morePage(){
 app.dataset.page='more';
 app.innerHTML=`<section class="south-more-heading"><div class="south-heading-copy"><p class="south-eyebrow">SOUTH 1900 / MY STAND</p><h1>我的看台</h1><p>每一份热爱，都有自己的位置。</p></div><div class="south-stand-heading-actions"><img class="south-stand-crest" src="assets/crests/FCB.svg" alt="拜仁慕尼黑队徽" width="54" height="54"><a href="#settings" class="south-stand-settings" aria-label="通知、显示及数据设置">设置 <span aria-hidden="true">⚙</span></a></div></section>
 <section class="south-stand-overview" id="south-stand-overview" aria-label="我的关注概览">${southStandOverview()}</section>
 <section class="south-section" aria-labelledby="south-follow-heading"><div class="south-title"><h2 id="south-follow-heading">关注的比赛</h2><a href="#fixtures">全部比赛 →</a></div><div id="south-follow-list">${southFollowRows()}</div></section>
 <section class="south-section" aria-labelledby="south-player-heading"><div class="south-title"><h2 id="south-player-heading">收藏的球员</h2><a href="#squad">全部阵容 →</a></div><div id="south-favorite-list">${southFavoriteRows()}</div></section>
 <p class="south-footer-note">南看台 · SOUTH 1900<br>收藏及关注仅保存在本机。</p>`;
 southSyncReminders();
}
function southSettingsPage(){
 app.dataset.page='settings';
 app.innerHTML=`<section class="south-more-heading"><div class="south-heading-copy"><a class="south-text-link" href="#more">← 我的看台</a><h1>设置</h1><p>通知、主题与数据管理。</p></div></section>
 <section class="south-section" aria-labelledby="south-reminders-heading"><div class="south-title"><h2 id="south-reminders-heading">比赛提醒</h2><span class="south-mini-label">本机设置</span></div>
  <label class="south-setting"><span><strong>关注比赛通知</strong><small>通知总开关；关注比赛且开球时间确定后生效。</small></span><input class="south-toggle" id="south-reminder-enabled" type="checkbox" ${southPrefs.enabled?'checked':''}></label>
  <label class="south-setting"><span><strong>赛前提醒</strong><small>距离正式开球多少分钟</small></span><span class="south-minutes"><input id="south-reminder-minutes" aria-label="赛前提醒分钟数" type="number" min="5" max="1440" step="1" inputmode="numeric" value="${southPrefs.minutes}"> 分钟</span></label>
  <label class="south-setting"><span><strong>比赛进球通知</strong><small>总开关开启后，联网检查到新进球时通知；并非实时推送。</small></span><input class="south-toggle" id="south-goals-enabled" type="checkbox" ${southPrefs.goalsEnabled?'checked':''}></label>
  <label class="south-setting"><span><strong>完赛比分通知</strong><small>总开关开启后，已匹配的数据源会定期检查赛果。</small></span><input class="south-toggle" id="south-results-enabled" type="checkbox" ${southPrefs.resultsEnabled?'checked':''}></label>
  <p id="south-permission-status" class="south-status" role="status">${esc(southPermissionText())}</p>
  ${southPrefs.enabled?'<button type="button" class="south-text-button" data-south-permission>检查 / 开启通知权限</button>':''}
  <p class="south-notice">通知仅用于已关注的比赛；待定时间不安排提醒。Android 的省电限制可能导致延迟；进球和完赛通知仅在已匹配的比赛数据源支持时定期联网检查，并非实时服务器推送。请以官方赛程为准。</p>
 </section>
 <section class="south-section" aria-labelledby="south-appearance-heading"><div class="south-title"><h2 id="south-appearance-heading">显示主题</h2><span class="south-mini-label">适配系统</span></div>${southAppearanceOptions()}</section>
 <section id="apk-sync-panel" class="south-section" aria-label="官方数据同步"><div class="south-title"><h2>官方资料同步</h2></div><p class="south-notice">正在准备联网更新。</p></section>
 <section class="south-section" id="south-update-panel"><div class="south-title"><h2>软件更新</h2></div><p class="south-notice" id="south-update-status" role="status">浏览器预览随发布更新。</p><button class="south-text-button" data-south-update-check type="button" hidden>检查更新</button><p class="south-notice" id="south-update-version"></p></section>
 <section class="south-section"><div class="south-title"><h2>关于南看台</h2></div><div class="south-links"><a href="#sources"><span><strong>数据来源</strong><small>官方资料、许可与摄影署名</small></span><span aria-hidden="true">›</span></a></div></section>
 <p class="south-footer-note">南看台 · SOUTH 1900<br>非官方拜仁慕尼黑球迷 App · 收藏及偏好仅保存在本机。</p>`;
 if(typeof renderApkSyncPanel==='function')renderApkSyncPanel();
 if(typeof window.southUpdatePanel==='function')window.southUpdatePanel();
 southSyncReminders();
}
function southToggleFollow(id){
 let on=southPrefs.followed.includes(id);
 if(on)southPrefs.followed=southPrefs.followed.filter(x=>x!==id);
 else if(southCurrentMatch(id)&&southPrefs.followed.length<120)southPrefs.followed.push(id);else return;
 southSave();southSyncReminders(true);
 document.querySelectorAll('[data-south-follow]').forEach(b=>{
  if(b.dataset.southFollow===id&&!b.classList.contains('south-remove')){
   let match=southCurrentMatch(id);if(match){let template=document.createElement('template');template.innerHTML=southFollowButton(match);if(template.content.firstElementChild)b.replaceWith(template.content.firstElementChild);else b.remove()}
  }
 });
 if(view==='more')southUpdateLists();
 toast(on?'已取消关注比赛':'已关注比赛'+(southPrefs.enabled?'':'，可在「看台」设置开启通知'));
}
function southRequestPermission(){
 try{window.SouthReminders?.requestPermission()}catch{}
 southUpdatePermission();
}
document.addEventListener('click',e=>{
 let b=e.target.closest('[data-south-follow],[data-south-unfavorite],[data-south-permission],[data-south-theme],[data-south-scroll],[data-south-settings],[data-match-key],[data-fav]');
 if(!b)return;
 if(b.hasAttribute('data-south-follow')){southToggleFollow(b.dataset.southFollow);return;}
 if(b.hasAttribute('data-south-unfavorite')){if(fav.has(+b.dataset.southUnfavorite))saveFavorite(+b.dataset.southUnfavorite);southUpdateLists();return;}
 if(b.hasAttribute('data-south-permission')){southRequestPermission();return;}
 if(b.hasAttribute('data-south-theme')){if(window.southSetTheme?.(b.dataset.southTheme)){document.querySelectorAll('[data-south-theme]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.southTheme===b.dataset.southTheme)))}return;}
 if(b.hasAttribute('data-south-settings')){location.hash='settings';return;}
 if(b.hasAttribute('data-south-scroll')){document.getElementById(b.dataset.southScroll)?.scrollIntoView({behavior:'smooth',block:'start'});return;}
 if(b.hasAttribute('data-fav')&&view==='more')southUpdateLists();
 // Existing match-dialog listener has already opened the detail; enhance without replacing it.
 if(b.hasAttribute('data-match-key')){
  let m=findMatchByKey(b.dataset.matchKey),dlg=document.querySelector('#match-dialog'),head=dlg?.querySelector('.match-detail-head');
  if(m&&dlg?.open&&head&&!head.querySelector('[data-south-follow]')){
   let html=southFollowButton(m);if(html)head.insertAdjacentHTML('beforeend',`<div class="south-detail-follow">${html}</div>`);
  }
 }
});
document.addEventListener('change',e=>{
 const t=e.target;
 if(t.id==='south-reminder-enabled'){
  southPrefs.enabled=t.checked;southSave();southSyncReminders(true);if(t.checked)southRequestPermission();southSettingsPage();return;
 }
 if(t.id==='south-goals-enabled'){southPrefs.goalsEnabled=t.checked;southSave();southSyncReminders(true);southUpdateLists();return;}
 if(t.id==='south-results-enabled'){southPrefs.resultsEnabled=t.checked;southSave();southSyncReminders(true);southUpdatePermission();return;}
 if(t.id==='south-reminder-minutes'){
  const val=Number(t.value);if(!Number.isInteger(val)||val<5||val>1440){t.value=southPrefs.minutes;toast('请输入 5–1440 分钟');return}
  southPrefs.minutes=val;southSave();southSyncReminders(true);southUpdateLists();toast('已保存赛前提醒时间');
 }
});
window.addEventListener('south-live-updated',()=>{southSyncReminders();if(view==='more')southUpdateLists()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){southSyncReminders();southUpdatePermission()}});
window.addEventListener('focus',()=>{southUpdatePermission()});
window.addEventListener('DOMContentLoaded',()=>{southSyncReminders();southUpdatePermission()});
window.addEventListener('south-roster-updated',()=>{southSyncReminders();if(view==='more')southUpdateLists()});
window.addEventListener('south-notification-permission',southUpdatePermission);
