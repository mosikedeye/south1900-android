const app=document.querySelector('#app'),nav=document.querySelector('#nav'); const positions={GK:'门将',DF:'后卫',MF:'中场',FW:'前锋'}; const allMatches=[...past,...future]; const CURRENT_SEASON='2026/27'; const seasonList=[CURRENT_SEASON,'2025/26','2024/25','2023/24']; let selectedSeason=CURRENT_SEASON; const snap=DATA_SNAPSHOT; const sourceNote='数据：拜仁官网 · 2026/27赛季 · '+DATA_SNAPSHOT; let view='home',pos='all',search='',onlyFav=false,matchStatus='future',comp='all',timezone='Asia/Shanghai',tableFull=false; let fav=new Set();try{fav=new Set(JSON.parse(localStorage.getItem('rot-favorites')||'[]'))}catch{};
const esc=s=>String(s??'').replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));const fmt=n=>Number(n).toLocaleString('zh-CN');const href=s=>SOURCES[s];
function seasonData(season=selectedSeason){return season===CURRENT_SEASON?{matches:allMatches,standings,sources:{matches:SOURCES.matches,standings:SOURCES.standings}}:historicalSeasons[season]}
function seasonPicker(){return `<label class="season-picker">赛季 <select id="season-select" aria-label="选择赛季">${seasonList.map(s=>`<option value="${s}" ${s===selectedSeason?'selected':''}>${s}${s===CURRENT_SEASON?' · 本赛季':''}</option>`).join('')}</select></label>`}
function setHeaderSeason(){const h=document.querySelector('.header-label');if(h)h.textContent=((view==='fixtures'||view==='table'||view==='squad')?selectedSeason:dcIsDataView(view)?dcState.season:CURRENT_SEASON)+' 赛季'}
function seasonStatus(){return selectedSeason===CURRENT_SEASON?'进行中':'已结束'}
function badge(code){const c=clubs[code];return `<img class="badge" src="assets/crests/${esc(code)}.${code==='FCB'?'svg':'png'}" alt="${esc(c[0])}队徽" width="64" height="64" decoding="async">`}
function team(code){let c=clubs[code];return `<div class="team">${badge(code)}<strong>${esc(c[0])}</strong></div>`}
function dt(m){if(!m.time)return null;const local=new Date(m.date+'T'+m.time+':00Z');const tz='Europe/Berlin';const fmt=new Intl.DateTimeFormat('en-US',{timeZone:tz,timeZoneName:'longOffset'});const offset=fmt.formatToParts(local).find(x=>x.type==='timeZoneName')?.value.replace('GMT','')||'+00:00';return new Date(m.date+'T'+m.time+':00'+offset)}
function dateParts(m,tz=timezone){let date=dt(m);if(!date)return{day:m.range||m.date.slice(5).replace('-','.'),hour:'待定',full:'开球时间待定（德国日期范围）'};let parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23',weekday:'short'}).formatToParts(date).map(x=>[x.type,x.value]));let dow=new Intl.DateTimeFormat('zh-CN',{timeZone:tz,weekday:'long'}).format(date);return {day:parts.month+'.'+parts.day,hour:parts.hour+':'+parts.minute,full:`${parts.year}.${parts.month}.${parts.day} ${dow} ${parts.hour}:${parts.minute}`}}
function outcome(m){if(!m.finished)return '';let f=m.home==='FCB'?m.hs:m.as,e=m.home==='FCB'?m.as:m.hs;return f>e?'w':f===e?'d':'l'}
function form(matches=past){return matches.filter(m=>m.comp==='德甲').slice(-5).map(m=>`<span class="form-badge ${outcome(m)}" title="${esc(clubs[m.home][0]+' '+m.hs+':'+m.as+' '+clubs[m.away][0])}">${{w:'胜',d:'平',l:'负'}[outcome(m)]}<small>${m.home==='FCB'?m.hs+':'+m.as:m.as+':'+m.hs}</small></span>`).join('')}
function titleBlock(k,title,desc,extra=''){return `<div class="page-head"><div><h1>${esc(title)}</h1><p>${esc(desc)}</p></div>${extra}</div>`}
function section(title,sub,action='',route=''){return `<div class="section-head"><div><h2>${esc(title)}</h2><p>${esc(sub)}</p></div>${action?`<a class="text-link" href="#${route}">${esc(action)}</a>`:''}</div>`}
let shirtSeq=0;function shirt(p){let uid='shirt-'+(++shirtSeq);let g=p.pos==='GK',color=g?'#2e874e':'#e22545',dark=g?'#124a2b':'#8d0c2d',light=g?'#9ed8b8':'#fec1ce';return `<svg class="shirt" viewBox="0 0 180 180" aria-label="${p.number}号球衣示意" role="img"><defs><linearGradient id="${uid}" x1="0" x2="1" y2="1"><stop stop-color="${color}"/><stop offset="1" stop-color="${dark}"/></linearGradient></defs><path d="M53 22 75 14q15 14 30 0l22 8 39 23-17 40-23-12v91H54V73L31 85 14 45Z" fill="url(#${uid})" stroke="${light}" stroke-width="1.1"/><path d="M53 22 75 14q15 14 30 0l22 8-15 18q-22 11-44 0Z" fill="${dark}" opacity=".93"/><path d="M75 15q15 14 30 0l5 7-20 13-20-13Z" fill="#fff" opacity=".9"/><path d="M20 48 52 30M24 56 56 38M160 48l-32-18M156 56l-32-18" stroke="#fff" stroke-width="3" opacity=".85"/><path d="M58 45 122 45V161H58Z" fill="none" stroke="#fff" stroke-opacity=".04"/><path d="M69 42v118M83 42v118M97 42v118M111 42v118" stroke="#fff" stroke-opacity=".07" stroke-width="7"/><path d="m14 45 17 40 23-12M166 45l-17 40-23-12" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="3"/><text x="90" y="110" fill="#fff" text-anchor="middle" style="font-family:Arial,sans-serif;font-weight:900;font-size:60px;letter-spacing:-5px">${p.number}</text><text x="90" y="140" fill="#fff" fill-opacity=".8" text-anchor="middle" style="font-family:Arial,sans-serif;font-size:10px;letter-spacing:2px;font-weight:700">MÜNCHEN</text></svg>`}
const portraits={9:{file:'kane',year:2025,credit:'Werner100359',source:'https://commons.wikimedia.org/wiki/File:FC_Red_Bull_Salzburg_gegen_Bayern_M%C3%BCnchen_(2025-01-06_Testspiel)_28.jpg',license:'4.0'},17:{file:'olise',year:2025,credit:'Werner100359',source:'https://commons.wikimedia.org/wiki/File:FC_Red_Bull_Salzburg_gegen_Bayern_M%C3%BCnchen_(2025-01-06_Testspiel)_100.jpg',license:'4.0'},10:{file:'musiala',year:2022,credit:'Steffen Prößdorf / Stepro',source:'https://commons.wikimedia.org/wiki/File:Jamal_Musiala_2022_(cropped).jpg',license:'4.0'},6:{file:'kimmich',year:2017,credit:'Rufus46',source:'https://commons.wikimedia.org/wiki/File:Joshua_Kimmich_Training_2017-03_FC_Bayern_Muenchen-3.jpg',license:'3.0'}};
const officialProfiles={"1": "https://fcbayern.com/en/teams/first-team/manuel-neuer", "2": "https://fcbayern.com/en/teams/first-team/dayot-upamecano", "3": "https://fcbayern.com/en/teams/first-team/minjae-kim", "4": "https://fcbayern.com/en/teams/first-team/jonathan-tah", "6": "https://fcbayern.com/en/teams/first-team/joshua-kimmich", "7": "https://fcbayern.com/en/teams/first-team/serge-gnabry", "8": "https://fcbayern.com/en/teams/first-team/tom-bischof", "9": "https://fcbayern.com/en/teams/first-team/harry-kane", "10": "https://fcbayern.com/en/teams/first-team/jamal-musiala", "11": "https://fcbayern.com/en/teams/first-team/nathaniel-brown", "14": "https://fcbayern.com/en/teams/first-team/luis-diaz", "17": "https://fcbayern.com/en/teams/first-team/michael-olise", "19": "https://fcbayern.com/en/teams/first-team/alphonso-davies", "21": "https://fcbayern.com/en/teams/first-team/hiroki-ito", "23": "https://fcbayern.com/en/teams/first-team/sacha-boey", "26": "https://fcbayern.com/en/teams/first-team/sven-ulreich", "27": "https://fcbayern.com/en/teams/first-team/konrad-laimer", "34": "https://fcbayern.com/en/teams/first-team/ismael-saibari", "39": "https://fcbayern.com/en/teams/first-team/bara-sapoko-ndiaye", "40": "https://fcbayern.com/en/teams/first-team/jonas-urbig", "42": "https://fcbayern.com/en/teams/first-team/lennart-karl", "44": "https://fcbayern.com/en/teams/first-team/josip-stani%C5%A1i%C4%87", "45": "https://fcbayern.com/en/teams/first-team/aleksandar-pavlovic", "47": "https://fcbayern.com/en/teams/first-team/david-santos-daiber"};
function playerVisual(p){return `<img class="player-photo official-photo" src="assets/players/${p.number}.webp" alt="${esc(p.name)}，拜仁官网球员肖像" width="384" height="384" loading="lazy" decoding="async"><span class="photo-year official-credit">官网照片</span>`}
const trophyPhotoCredits=[{"file":"champions-neuer","title":"2022年德国超级杯 · 诺伊尔举杯","credit":"Steffen Prößdorf / Stepro","source":"https://commons.wikimedia.org/wiki/File:2022-07-30_Fu%C3%9Fball%2C_M%C3%A4nner%2C_DFL-Supercup%2C_RB_Leipzig_-_FC_Bayern_M%C3%BCnchen_1DX_3386_by_Stepro.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0/","changes":"调整尺寸；页面按比例裁切显示"},{"file":"champions-team","title":"2022年德国超级杯 · 全队庆祝","credit":"Steffen Prößdorf / Stepro","source":"https://commons.wikimedia.org/wiki/File:2022-07-30_Fu%C3%9Fball%2C_M%C3%A4nner%2C_DFL-Supercup%2C_RB_Leipzig_-_FC_Bayern_M%C3%BCnchen_1DX_3406_by_Stepro.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0/","changes":"调整尺寸；页面按比例裁切显示"},{"file":"champions-2025","title":"2025年德甲夺冠 · 球队在市政厅阳台展示冠军银盘","credit":"Partynia","source":"https://commons.wikimedia.org/wiki/File:FC_Bayern_Herren_Balkon.jpg","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0/","changes":"裁切、压缩及调整尺寸"},{"file":"champions-trophies","title":"拜仁2013年五座奖杯","credit":"Le roquefort","source":"https://commons.wikimedia.org/wiki/File:Le_quintupl%C3%A9_de_2013.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0/","changes":"调整尺寸；页面按比例裁切显示"},{"file":"champions-fans","title":"2025年玛利亚广场夺冠庆典","credit":"Partynia","source":"https://commons.wikimedia.org/wiki/File:FC_Bayern_M%C3%BCnchen_Marienplatz.jpg","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0/","changes":"调整尺寸；页面按比例裁切显示"}];
const editorialPhotoCredits=[{"file":"match-salzburg-2025","title":"2025年1月6日 · 拜仁对萨尔茨堡友谊赛实拍","credit":"Werner100359","source":"https://commons.wikimedia.org/wiki/File:FC_Red_Bull_Salzburg_gegen_Bayern_M%C3%BCnchen_%282025-01-06_Testspiel%29_93.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0/","changes":"调整尺寸及压缩；页面按比例显示"},{"file":"allianz-2016","title":"2016年1月31日 · 安联球场红色夜景实拍","credit":"Lee Min-joon","source":"https://commons.wikimedia.org/wiki/File:Allianz_Arena_in_red_%28Pixabay_1181668%29.jpg","license":"CC0 1.0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/","changes":"调整尺寸及压缩；页面按比例裁切显示"},{"file":"robben-cup","credit":"Harald Bischoff","source":"https://commons.wikimedia.org/wiki/File:Arjen_Robben_2444.jpg","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0","changes":"裁切、缩放、JPEG 压缩；未改变照片内容","title":"2013年6月2日 · 拜仁三冠庆典中的罗本与奖杯"},{"file":"muller-celebration","credit":"Steffen Prößdorf","source":"https://commons.wikimedia.org/wiki/File:2019-03-09_Fu%C3%9Fball,_M%C3%A4nner,_1._Bundesliga,_FC_Bayern_M%C3%BCnchen_-_VfL_Wolfsburg_StP_2689_by_Stepro.jpg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","changes":"裁切、缩放、JPEG 压缩；未改变照片内容","title":"2019年3月9日 · 穆勒进球后与球队庆祝"}];
function trophyCredits(){return [...trophyPhotoCredits,...editorialPhotoCredits].map(p=>`<article class="source credit"><h3>${esc(p.title)}</h3><p>${esc(p.credit)} · Wikimedia Commons · ${esc(p.license)}；${esc(p.changes)}。</p><a href="${esc(p.source)}" target="_blank" rel="noopener" class="text-link">原始照片</a> · <a href="${esc(p.licenseUrl)}" target="_blank" rel="noopener" class="text-link">许可协议</a></article>`).join('')}
function photoCredits(){return Object.entries(portraits).filter(([n])=>['9','17'].includes(n)).map(([n,p])=>{const player=players.find(x=>x.number===+n);return `<article class="source credit"><h3>${esc(player.name)} · ${p.year}</h3><p>${p.credit} · Wikimedia Commons · CC BY-SA ${p.license}；页面按比例裁切显示，已调整尺寸。</p><a href="${p.source}" target="_blank" rel="noopener" class="text-link">原始照片</a> · <a href="https://creativecommons.org/licenses/by-sa/${p.license}/" target="_blank" rel="noopener" class="text-link">许可协议</a></article>`}).join('')}
function playerCard(p){return `<article class="player-card squad-simple-card"><button type="button" class="squad-player-open" data-player="${p.number}" aria-label="查看${esc(p.name)}详情"><div class="player-art ${p.pos==='GK'?'gk':''} has-photo official-art"><span class="pos-label">${p.number}号</span>${playerVisual(p)}</div><div class="player-body"><strong class="player-name">${esc(p.name)}</strong><span class="squad-core-stats">${p.apps} 场 <span aria-hidden="true">·</span> ${fmt(p.mins)} 分钟</span></div></button><button class="star" data-fav="${p.number}" aria-label="${fav.has(p.number)?'取消收藏':'收藏'}${esc(p.name)}" aria-pressed="${fav.has(p.number)}">${fav.has(p.number)?'★':'☆'}</button></article>`;}
function miniTable(){return `<div class="table-scroll"><table class="table mini-table"><thead><tr><th>排名</th><th>球队</th><th>积分</th></tr></thead><tbody>${standings.slice(0,5).map(([r,c,g,w,d,l,gf,ga,pts])=>`<tr class="${c==='FCB'?'highlight':''}"><td>${r}</td><td><span class="clubline">${badge(c)} ${clubs[c][0]}</span></td><td><strong>${pts}</strong></td></tr>`).join('')}</tbody></table></div>`}
function nextMatch(){return future.find(m=>m.time && dt(m)>new Date())||future.find(m=>m.time)||null}
function countdown(m){if(!m)return '';let date=dt(m);if(!date||date<=new Date())return `<span class="subtle">开球时间已过，等待官方赛果更新</span>`;let sec=Math.max(0,Math.floor((date-Date.now())/1000));let values=[Math.floor(sec/86400),Math.floor(sec/3600)%24,Math.floor(sec/60)%60,sec%60];return values.map((v,i)=>`<div class="time-unit"><strong>${String(v).padStart(2,'0')}</strong><small>${['天','时','分','秒'][i]}</small></div>`).join('')}
function nextCard(m){if(!m)return '<article class="panel panel-pad next-card"><h3>暂无已安排的下一场比赛</h3><p class="subtle">请查看比赛中心或等待俱乐部公布安排。</p><a class="button primary" href="#fixtures">完整赛程</a></article>';let a=dateParts(m);return `<article class="panel panel-pad next-card"><div class="panel-head"><h3>下一场比赛</h3><span class="tag">${m.comp}</span></div><div class="meta">${esc(a.full)} · ${timezone==='Asia/Shanghai'?'北京时间':'德国时间'}</div><div class="versus">${team(m.home)}<div class="kickoff">${a.hour}<small>${esc(m.round)}</small></div>${team(m.away)}</div><div class="countdown" id="countdown">${countdown(m)}</div><p class="venue-text">${esc(m.venue)}${m.neutral?' · 中立场':''}</p><div class="actions next-actions"><button class="button primary" data-ics="${future.indexOf(m)}">添加到日历</button><button class="button" data-match-key="${esc(matchKey(m))}">比赛详情</button></div></article>`}
function fixtureCard(m){let d=dateParts(m),res=outcome(m),status=m.finished?`<span class="status ${res}">${{w:'胜利',d:'平局',l:'失利'}[res]} · 已结束</span>`:'<span class="tag neutral">'+(m.time?(dt(m)<new Date()?'赛果待更新':'待开赛'):'时间待定')+'</span>';return `<article class="panel fixture"><div class="fixture-top"><span><strong>${esc(m.comp)}</strong> · ${esc(m.round)}</span>${status}</div><div class="versus">${team(m.home)}<div class="kickoff">${m.finished?m.hs+' : '+m.as:d.hour}<small>${m.finished?'全场比分':esc(d.day)}</small></div>${team(m.away)}</div><div class="fixture-bottom"><span class="venue">${esc(m.finished?m.date:d.full)}${m.venue?' · '+esc(m.venue):''}</span>${!m.finished&&m.time?`<button class="mini-button" data-ics="${future.indexOf(m)}">日历</button>`:''}${matchDetailAction(m)}</div></article>`}
function home(){app.dataset.page='home';let latest=past.slice(-2).reverse();
const frames=[['champions-neuer','2022年德国超级杯 · 诺伊尔举杯','trophy',1],['kane','凯恩 · 2025年1月6日赛前实拍','portrait',9],['robben-cup','2013年三冠庆典 · 罗本与奖杯','trophy'],['champions-2025','2025年德甲夺冠 · 球队在市政厅展示冠军银盘','trophy'],['champions-fans','2025年玛利亚广场夺冠庆典','trophy'],['muller-celebration','2019年德甲 · 穆勒进球后与队友庆祝','trophy'],['olise','2025年1月6日 · 奥利塞赛场拼搏','portrait',17],['allianz-2016','2016年1月31日 · 红色安联球场夜景实拍','culture']];
app.innerHTML=`<section class="hero editorial"><div class="hero-top"><span>慕尼黑 / 德国</span><span>2026 — 27 赛季</span></div><div class="photo-field">${frames.map(([file,cap,kind,n],i)=>`<figure class="print print-${i+1} ${kind}">${n?`<button class="print-button" data-player="${n}" aria-label="查看${esc(players.find(p=>p.number===n).name)}">`:''}<img src="assets/${file}.jpg" alt="${esc(cap)}" ${i>3?'loading="lazy"':''} decoding="async">${n?'</button>':''}</figure>`).join('')}</div><div class="hero-content"><p class="kicker hero-kicker">拜仁慕尼黑 · 球迷站</p><h1><span>MIA SAN</span><span class="hero-line2">MIA<span class="red-period">.</span></span></h1><p class="hero-zh">我们就是我们</p><p class="hero-desc">世界再大，主场只有一个。<br>每一场比赛，每一个红色瞬间。</p><div class="actions"><a class="button primary" href="#fixtures">比赛中心</a><a class="button outline" href="#squad">探索阵容</a></div></div><div class="hero-bottom"><a class="hero-scroll" href="#home-roster">向下探索</a></div></section>
<section class="roster-section" id="home-roster"><div class="section-head major"><div><p class="section-kicker">一线队</p><h2>红色的他们</h2><p>本赛季一线队照片及数据</p></div><a class="text-link" href="#squad">全部 24 位球员</a></div><div class="squad-grid home-squad">${[9,17,10,6].map(n=>playerCard(players.find(p=>p.number===n))).join('')}</div><p class="disclaimer credit-note">球员肖像来自拜仁官网一线队页面，图片版权归原权利人所有。<a href="#sources" class="text-link">查看图片来源</a></p></section>
<section class="story-feature"><div class="story-image"><img src="assets/allianz-2016.jpg" loading="lazy" alt="2016年1月31日红色灯光下的安联球场实拍"></div><div class="story-text"><p class="section-kicker">慕尼黑 · 始于1900年</p><h2>在慕尼黑，<br>红色从不褪色</h2><p>看台上的歌声、草坪上的拼搏，还有每一次为这抹红色激动的心跳。</p><a class="button outline" href="#fixtures">回到比赛</a></div></section>
${section('最近赛果','比赛比分与赛事信息','所有赛果','results')}<div class="fixture-stack">${latest.map(fixtureCard).join('')}</div><p class="disclaimer">${sourceNote} · <span data-live-status>${esc(syncText())}</span> · <a class="text-link" href="#sources">数据与摄影说明</a></p>`;}
function squad(){if(selectedSeason!==CURRENT_SEASON){historicalSquad();return}app.dataset.page='squad';setHeaderSeason();app.innerHTML=`<div class="simple-squad-head"><h1>一线队阵容</h1>${seasonPicker()}</div>`+`<div class="controls"><div class="segmented" aria-label="球员位置筛选">${[['all','全部'],...Object.entries(positions)].map(([k,v])=>`<button data-pos="${k}" aria-pressed="${pos===k}">${v}</button>`).join('')}</div><label class="search-wrap"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg><input type="search" id="player-search" aria-label="搜索球员姓名或号码" placeholder="搜索球员或号码" value="${esc(search)}"></label><button class="chip" data-only-fav aria-pressed="${onlyFav}">我的收藏</button></div><p id="squad-count" class="count-label" role="status" aria-live="polite"></p><div class="roster-groups" id="squad-grid"></div><p class="disclaimer">阵容、球员肖像和本赛季数据来自拜仁官网（核对日期：${snap}）；德国联赛生涯档案另见球员详情。照片版权归原权利人所有。收藏仅保存在本机。</p>`;renderSquad()}
function renderSquad(){
 if(selectedSeason!==CURRENT_SEASON){renderHistoricalSquad();return}
 const q=search.toLowerCase().trim();
 const found=players.filter(p=>(pos==='all'||p.pos===pos)&&(!onlyFav||fav.has(p.number))&&(!q||(`${p.name} ${p.en} ${p.number}`).toLowerCase().includes(q)));
 document.querySelector('#squad-count').textContent=`${found.length} 位球员`;
 const grid=document.querySelector('#squad-grid');
 if(!found.length){grid.innerHTML='<div class="empty"><strong>没有找到球员</strong><p>试试更换姓名、号码或位置筛选。</p><button type="button" class="button" data-clear-squad>清除筛选</button></div>';return}
 grid.innerHTML=Object.entries(positions).map(([k,label])=>{
  const group=found.filter(p=>p.pos===k);if(!group.length)return '';
  return `<section class="roster-group" aria-labelledby="group-${k}"><header class="group-heading"><h2 id="group-${k}">${label}</h2><span>${group.length} 人</span></header><div class="squad-grid">${group.map(playerCard).join('')}</div></section>`
 }).join('');
}
// Match-centre-only time presentation; an unconfirmed German date range
// must never be converted to a made-up Beijing kickoff. Relative day is computed
// in the viewer's selected time zone, independently of the device's time zone.
function fixtureDatePresentation(m,now=Date.now(),tz=timezone){
 const confirmed=!!(m.time&&!m.range),kickoff=confirmed?dt(m):null;
 if(!kickoff||!Number.isFinite(+kickoff))return {confirmed:false,day:m.range||String(m.date).slice(5).replace('-','.'),hour:'待定',full:(m.range?m.range+' · 德国日期范围':m.date+' · 德国日期')+' · 开球时间待定',relative:'',month:String(m.date).slice(0,7)};
 const d=dateParts(m,tz),pieces=new Intl.DateTimeFormat('en-GB',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit'}),parts=t=>Object.fromEntries(pieces.formatToParts(t).map(x=>[x.type,x.value])),cur=parts(now),match=parts(kickoff);
 const dayOnly=p=>Date.UTC(+p.year,+p.month-1,+p.day);
 const tomorrow=dayOnly(match)-dayOnly(cur)===86400000;
 const relative=(!m.finished&&+kickoff>now&&tomorrow&&+d.hour.slice(0,2)<6)?'明晨':'';
 return {...d,confirmed:true,relative,month:match.year+'-'+match.month}
}
function fixtures(){
 const detailsOpen=!!app.querySelector('#compact-sync-details')?.open;
 app.dataset.page='fixtures';setHeaderSeason();
 const archive=selectedSeason!==CURRENT_SEASON,data=seasonData();
 const available=['德甲','欧冠','德国杯','友谊赛','超级杯','世俱杯'].filter(c=>data.matches.some(m=>m.comp===c));
 const filters=['all',...available];
 const syncDetails=archive?`<details class="compact-sync-details" id="compact-sync-details" ${detailsOpen?'open':''}><summary><span>历史官方资料 · ${data.matches.length} 场</span></summary><div class="compact-sync-content"><p>历史赛果与开球时间来自拜仁官网；历史赛季不显示实时更新状态。</p><div class="compact-sync-actions"><a class="text-link" href="${data.sources.matches}" target="_blank" rel="noopener">官方赛程</a></div></div></details>`:
 `<details class="compact-sync-details" id="compact-sync-details" ${detailsOpen?'open':''}><summary aria-label="展开数据核验及赛程工具"><span data-fixture-sync-badge role="status">${esc(fixtureSyncBadge())}</span></summary><div class="compact-sync-content"><div class="compact-source-row"><strong>比分与积分</strong><p data-fixture-sync-detail>${esc(fixtureScoreDetails())}</p><small>数据来源：OpenLigaDB。比赛数据可能延迟。</small><button class="compact-sync-action" data-refresh-live data-fixture-refresh ${liveState.active?'disabled':''}>${liveState.active?'更新中':'刷新比分'}</button></div><div id="south-dfb-fixtures" class="compact-source-row south-dfb-fixtures"><strong>德甲开球时间</strong><p>等待德国足协官方资料核验。</p></div><div class="compact-sync-actions"><a class="text-link" href="${data.sources.matches}" target="_blank" rel="noopener">拜仁官方赛程</a></div></div></details>`;
 app.innerHTML=`<div class="compact-fixtures">
 <div class="compact-fixture-heading"><h1>赛程与赛果</h1>${seasonPicker()}</div>
 ${archive?'':`<div class="compact-status-tabs" aria-label="比赛状态">${[['future','未开赛'],['past','已完赛'],['all','全部']].map(([k,v])=>`<button data-status="${k}" aria-pressed="${matchStatus===k}">${v}</button>`).join('')}</div>`}
 <div class="compact-filterbar"><div class="compact-comp-chips" role="group" aria-label="赛事筛选">${filters.map(c=>`<button class="compact-comp-chip" data-comp="${esc(c)}" aria-pressed="${comp===c}" aria-label="${c==='all'?'所有赛事':esc(c)}">${c==='all'?'全部赛事':esc(c)}</button>`).join('')}</div></div>
 <div class="compact-utilitybar">${syncDetails}<label class="compact-tz"><select id="timezone" aria-label="时区"><option value="Asia/Shanghai" ${timezone==='Asia/Shanghai'?'selected':''}>北京时间</option><option value="Europe/Berlin" ${timezone==='Europe/Berlin'?'selected':''}>德国时间</option></select></label></div>
 <div class="compact-list-toolbar"><p id="match-count" class="count-label" role="status" aria-live="polite"></p>${archive?'':'<button type="button" class="compact-export-calendar" data-export-calendar aria-label="一键导出已确认赛程至手机日历">导出日历</button>'}</div><div id="fixture-grid" class="schedule-groups"></div>
 <details class="simple-source"><summary>赛程数据说明</summary><p>${archive?'历史赛果及时间引自拜仁官网；未收录场馆不作推测。':'开球时间以官方公布为准；待定日期范围为德国日期。点击比赛查看场馆、详细数据与添加日历。比赛期间约每 60–75 秒检查源数据变化；社区录入可能延迟。'}</p></details></div>`;
 renderFixtures();
 if(typeof window.refreshSouthFixturePanel==='function')window.refreshSouthFixturePanel();
}
function scheduleMatch(m){
 const d=fixtureDatePresentation(m),res=outcome(m),isNext=!m.finished&&d.confirmed&&m===nextMatch()&&dt(m)>new Date();
 const home=clubs[m.home],away=clubs[m.away];
 const pulse=!m.finished&&typeof southLiveScore==='function'?southLiveScore(m):null;
 const actualDay=d.day,localDate=d.full;
 const state=m.finished?({w:'胜',d:'平',l:'负'}[res]||'全场'):!d.confirmed?'TBD':dt(m)<new Date()?'待更新':isNext?'下一场':'未开赛';
 const side=m.neutral?'中立':m.home==='FCB'?'主':'客';
 const fullSide=m.neutral?'中立场':m.home==='FCB'?'拜仁主场':'拜仁客场';
 const teamLine=(code,name)=>`<span class="compact-team"><span class="compact-badge">${badge(code)}</span><span class="compact-team-name ${code==='FCB'?'compact-bayern':''}">${esc(name)}</span>${code==='FCB'?'<span class="compact-venue-marker venue-'+(m.neutral?'neutral':m.home==='FCB'?'home':'away')+'" aria-label="'+fullSide+'">'+side+'</span>':''}</span>`;
 const dayText=esc(actualDay).replace(/([–—~-])/g,'<wbr>$1');
 return `<article class="compact-match ${isNext?'compact-next':''}" aria-label="${esc(home[0]+' 对 '+away[0]+'，'+localDate+'，'+fullSide)}">
  <button class="compact-match-main" data-match-key="${esc(matchKey(m))}" aria-label="${esc(home[0]+'对'+away[0]+'，'+localDate+'，'+fullSide+'，'+(m.finished?m.hs+':'+m.as:pulse?.score?pulse.score.join(':')+' · '+pulse.label:(d.relative?d.relative+d.hour+' · ':'')+state)+'，查看详情')}">
   <span class="compact-date"><strong class="${d.confirmed?'':'compact-date-range'}">${dayText}</strong><span>${esc(m.comp)}</span>${!d.confirmed?'<small class="compact-de-date">德国日期</small>':''}${pulse?'<small class="compact-pulse-tag">'+esc(pulse.label)+'</small>':''}</span>
   <span class="compact-teams">${teamLine(m.home,home[0])}${teamLine(m.away,away[0])}</span>
   <span class="compact-result ${m.finished||pulse?.score?'compact-finished':''} ${pulse?'compact-pulse':''} ${esc(res)}">${m.finished?`<b>${m.hs}</b><b>${m.as}</b>`:pulse?.score?`<b>${pulse.score[0]}</b><b>${pulse.score[1]}</b>`:`${d.relative?'<small class="compact-relative">明晨</small>':''}<strong>${esc(d.hour)}</strong><small>${pulse?esc(pulse.label):state}</small>`}</span>
  </button><span class="compact-match-tools">${southFollowButton(m)}</span>
 </article>`;
}
function renderFixtures(){
 const base=selectedSeason===CURRENT_SEASON?(matchStatus==='past'?[...past].reverse():matchStatus==='future'?future:allMatches):seasonData().matches;
 const list=base.filter(m=>comp==='all'||m.comp===comp);
 document.querySelector('#match-count').textContent=`${list.length} 场比赛 · ${timezone==='Asia/Shanghai'?'北京时间':'德国时间'}`;
 const groups=new Map();
 for(const m of list){let k=fixtureDatePresentation(m).month;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(m)}
 const grid=document.querySelector('#fixture-grid');
 grid.innerHTML=list.length?[...groups].map(([month,ms])=>`<section class="schedule-month" aria-labelledby="month-${esc(month)}"><header class="group-heading"><h2 id="month-${esc(month)}">${month.slice(0,4)}年 ${+month.slice(5)}月</h2><span>${ms.length} 场比赛</span></header><div class="match-list">${ms.map(scheduleMatch).join('')}</div></section>`).join(''):'<div class="empty"><strong>没有符合条件的比赛</strong><p>试试切换赛事或比赛状态。</p><button class="button" data-clear-matches>清除筛选</button></div>';
}
function southRefreshFixtureRows(){
 const y=window.scrollY;
 const active=document.activeElement;
 const attr=active?.hasAttribute('data-match-key')?'data-match-key':active?.hasAttribute('data-south-follow')?'data-south-follow':null;
 const value=attr?active.getAttribute(attr):null;
 renderFixtures();
 if(attr&&value){
  const next=[...document.querySelectorAll('#fixture-grid ['+attr+']')].find(e=>e.getAttribute(attr)===value);
  next?.focus({preventScroll:true});
 }
 window.scrollTo({top:y,behavior:'instant'});
}
function table(){
 app.dataset.page='table';setHeaderSeason();
 const archive=selectedSeason!==CURRENT_SEASON,data=seasonData(),rows=data.standings;
 const b=rows.find(r=>r[1]==='FCB'),[rank,,games,w,d,l,gf,ga,pts]=b,gd=gf-ga,leader=rows[0],gap=leader[8]-pts;
 const rankText=rank===1?'拜仁位列榜首':'拜仁位列第'+rank;
 const desc=archive?`34轮联赛全部结束，${rank===1?'拜仁夺得德甲冠军':rankText}。`:`已赛${games}场，${rankText}${gap>0?'，距离榜首'+gap+'分':''}。`;
 app.innerHTML=titleBlock(`德国足球甲级联赛 · ${selectedSeason}`,'德甲积分榜',desc,`<div class="season-controls">${seasonPicker()}</div>`)+
 `<div class="archive-bar"><span class="season-state ${archive?'archive':''}">${seasonStatus()}</span><strong>${selectedSeason} 赛季</strong><span class="archive-info">${archive?'德甲最终积分榜':'联赛积分 · 自动同步'}</span><a class="text-link" href="${data.sources.standings}" target="_blank" rel="noopener">官方积分榜</a></div>${archive?'':syncPanel()}
 <div class="stand-head"><article class="panel stand-feature"><h2>拜仁 · 联赛表现</h2><div class="big-stat-row"><div class="big-stat"><strong>${rank}</strong><span>排名</span></div><div class="big-stat"><strong>${pts}</strong><span>积分</span></div><div class="big-stat"><strong>${gf}</strong><span>进球</span></div></div><p class="subtle">${games}场 · ${w}胜 · ${d}平 · ${l}负 · 净胜球 ${gd>0?'+':''}${gd}</p></article><article class="panel panel-pad"><h3 style="margin:0 0 14px">${archive?'赛季最后5轮':'近期联赛状态'}</h3><div class="form">${form(data.matches.filter(m=>m.finished))}</div><p class="subtle" style="margin-top:14px">最近5场德甲，从早到晚排列。${archive?'赛季最终结果。':'使用当前已核对的联赛结果。'}</p></article></div>
 <div class="table-toolbar"><h2>联赛排名</h2><button class="chip table-mode" data-table-mode aria-controls="standings-table" aria-pressed="${tableFull}">${tableFull?'简洁视图':'完整数据'}</button></div><div id="standings-table" class="panel table-scroll standings-table ${tableFull?'full-view':'compact-view'}" tabindex="0" aria-label="德甲积分表"><table class="table"><thead><tr><th>排名</th><th>球队</th><th>场次</th><th>胜</th><th>平</th><th>负</th><th>进/失</th><th>净胜</th><th>积分</th></tr></thead><tbody>${rows.map(([r,c,g,w,d,l,gf,ga,pts])=>`<tr class="${c==='FCB'?'highlight':''}"><td>${r}</td><td><span class="clubline">${badge(c)} ${esc(clubs[c][0])}</span></td><td>${g}</td><td>${w}</td><td>${d}</td><td>${l}</td><td>${gf}:${ga}</td><td>${gf-ga>0?'+':''}${gf-ga}</td><td class="points-cell"><span class="points-track" aria-hidden="true"><i style="--points:${Math.max(0,Math.min(100,pts/leader[8]*100))}%"></i></span><strong>${pts}</strong></td></tr>`).join('')}</tbody></table></div><p class="disclaimer">并列排名保留官网标注；手机端可点击完整数据并横向滑动查看胜平负和净胜球。${selectedSeason==='2024/25'?'该赛季波鸿与柏林联合积分含德国足协裁决结果。':''}</p>`;
}
function sources(){app.dataset.page='sources';app.innerHTML=titleBlock('来源与说明','数据与说明','红色主场为个人球迷站，非拜仁官方站点。比分与积分支持自动更新，阵容及历史资料保留官网核对日期。')+`<div class="source-list">${[['一线队阵容','team','24位球员姓名、号码、位置、出场数据及官网下载的球员肖像；照片版权归拜仁慕尼黑俱乐部或原权利人。'],['完整赛事日程与球队队徽','matches','当季与历史赛季的比赛日程、比分及78支球队的真实队徽（历史场馆未逐场收录）。各队徽权利归对应俱乐部所有。'],['德甲积分榜','standings','第14轮积分榜的18队排名和进失球。'],['冬歇期后时间安排','schedule','俱乐部公布的一月赛程和德国时间。'],['凯恩官方资料','kane','球员个人资料及效力经历。'],['奥利塞官方资料','olise','球员个人资料及效力经历。']].map(([t,k,d])=>`<article class="source"><h3>${t}</h3><p>${d}</p><a class="text-link" target="_blank" rel="noopener" href="${href(k)}">访问拜仁官网原始资料</a></article>`).join('')}</div><p class="disclaimer">俱乐部官方资料最后核对：${snap}（北京时间）。比分、积分和进球事件通过 OpenLigaDB 自动同步，来源或网络异常时保留已核对数据。首页的夺冠、比赛、球员及安联球场夜景照片均为真实摄影；摄影资料与许可见下方署名。阵容及详情中的24位球员肖像来自官网，历史照片按下方许可署名。</p><h2>自动同步与球员档案</h2><div class="source-list"><article class="source"><h3>OpenLigaDB</h3><p>德甲、欧冠、德国杯、超级杯公开赛程、比分、进球及德甲积分。数据许可 ODbL 1.0；与拜仁官方数据校验，本站提供格式转换及展示。</p><a class="text-link" href="https://www.openligadb.de/" target="_blank" rel="noopener">数据服务</a> · <a class="text-link" href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noopener">许可</a></article><article class="source"><h3>德国足协数据中心</h3><p>历史德甲出场阵容及德国联赛生涯，逐条保留原始资料链接。</p><a class="text-link" href="https://datencenter.dfb.de/en/" target="_blank" rel="noopener">德国足协数据中心</a></article></div><h2>历史赛季官方资料</h2><div class="source-list">${Object.entries(historicalSeasons).reverse().map(([season,data])=>`<article class="source"><h3>${season} 赛季</h3><p>拜仁官方赛程及德甲官网最终18队积分榜，含${data.matches.length}场比赛。</p><a href="${data.sources.matches}" class="text-link" target="_blank" rel="noopener">赛程与赛果</a> · <a href="${data.sources.standings}" class="text-link" target="_blank" rel="noopener">积分榜</a></article>`).join('')}</div><h2>真实摄影署名及许可</h2><div class="source-list">${trophyCredits()}${photoCredits()}</div>`}
// App-only information architecture: each child belongs to its bottom tab.
const southSections={
 fixtures:[['fixtures','赛程'],['table','积分榜'],['preview','赛前前瞻'],['review','赛后复盘']],
 squad:[['squad','一线队'],['roster-history','历史阵容']],
 stats:[['stats','球员榜单'],['player-compare','球员对比'],['tech-stats','技术统计'],['compare','赛季对比']],
 more:[['more','我的看台'],['news','球队新闻'],['materials','球迷素材'],['honors','荣誉殿堂']]
};
function southNavGroup(page){
 if(page==='settings'||page==='sources')return 'more';
 return Object.keys(southSections).find(group=>southSections[group].some(([id])=>id===page))||'home';
}
function southUpdateNavigation(page){
 const group=southNavGroup(page);
 nav.querySelectorAll('a').forEach(a=>{
  const active=a.dataset.view===group;
  a.classList.toggle('active',active);
  if(active)a.setAttribute('aria-current',page===group?'page':'location');else a.removeAttribute('aria-current');
 });
 const bar=document.querySelector('#section-nav');if(!bar)return;
 const links=southSections[group];
 bar.hidden=!links;
 bar.innerHTML=links?'<div class="apk-section-nav-inner">'+links.map(([id,label])=>`<a href="#${id}" class="${id===page?'active':''}" ${id===page?'aria-current="page"':''}>${label}</a>`).join('')+'</div>':'';
}
const southRouteMemory=new Map();
let southRouteReady=false,southFreshViewIntent=null;
function route(){
 const prior=view;
 if(southRouteReady){
  southRouteMemory.set(prior,{season:selectedSeason,pos,search,onlyFav,matchStatus,comp,scroll:window.scrollY||0});
 }
 southRouteReady=true;
 let hash=location.hash.replace('#','');
 const routes={home,squad,fixtures,table,compare,stats:()=>playerDataCenter('rank'),'player-compare':()=>playerDataCenter('compare'),'tech-stats':()=>playerDataCenter('tech'),honors,sources,more:morePage,settings:southSettingsPage,
  news:()=>window.southNewsPage('news'),preview:()=>window.southNewsPage('preview'),review:()=>window.southNewsPage('review'),
  materials:()=>window.southMaterialsPage(),'roster-history':()=>apkHistoryRosters()};
 const isClassicHome=!hash||hash==='home'||hash==='home-roster'||hash==='matchday'||(hash!=='results'&&!Object.hasOwn(routes,hash));
 document.querySelector('#inner-editorial-style').media=isClassicHome?'not all':'all';
 const homeResults=hash==='results';
 if(hash==='home-roster'||hash==='matchday'){
  if(view!=='home'||!document.querySelector('#home-roster')){view='home';home()}
  setHeaderSeason();southUpdateNavigation('home');document.querySelector('#home-roster')?.scrollIntoView({behavior:'smooth'});return
 }
 if(hash==='results'){selectedSeason=CURRENT_SEASON;matchStatus='past';comp='all';hash='fixtures'}
 const target=Object.hasOwn(routes,hash)?hash:'home';
 const remembered=southRouteMemory.get(target);
 const fresh=homeResults||southFreshViewIntent===target||target==='squad'&&prior==='roster-history';
 southFreshViewIntent=null;
 if(['fixtures','table','squad'].includes(target)&&!homeResults){
  if(remembered&&!fresh){selectedSeason=remembered.season;pos=remembered.pos;search=remembered.search;onlyFav=remembered.onlyFav;matchStatus=remembered.matchStatus;comp=remembered.comp}
  else{selectedSeason=CURRENT_SEASON;matchStatus='future';comp='all';pos='all';search='';onlyFav=false}
 }
 view=target;setHeaderSeason();southUpdateNavigation(view);routes[view]();
 window.scrollTo({top:!fresh&&remembered?remembered.scroll:0,behavior:'instant'});
}
function toast(s){let el=document.querySelector('#toast');el.textContent=s;el.classList.add('show');clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>el.classList.remove('show'),2300)}
function saveFavorite(n){
 const p=players.find(p=>p.number===n);if(!p)return;
 if(fav.has(n))fav.delete(n);else fav.add(n);
 try{localStorage.setItem('rot-favorites',JSON.stringify([...fav]))}catch{}
 const on=fav.has(n);toast(on?`已收藏 ${p.name}`:`已取消收藏 ${p.name}`);
 if(view==='squad'&&onlyFav&&!on)renderSquad();
 document.querySelectorAll(`[data-fav="${n}"]`).forEach(b=>{
  b.setAttribute('aria-pressed',String(on));
  b.textContent=b.id==='modal-fav'?(on?'★ 已收藏':'☆ 收藏球员'):(on?'★':'☆');
  b.setAttribute('aria-label',(on?'取消收藏':'收藏')+p.name);
 });
}
function showPlayer(n){let p=players.find(x=>x.number===n);if(!p)return;const verifiedGoals=dcGoalTotals();const playerGoals=verifiedGoals?.goals.get(p.en)??p.goals;let profile=officialProfiles[p.number]||SOURCES.team;let name=p.number===9?'哈里·凯恩 · 英格兰 · 中锋':p.number===17?'奥利塞 · 法国 · 前锋':positions[p.pos]+' · 拜仁慕尼黑';document.querySelector('#dialog-body').innerHTML=`<div class="player-art modal-art ${p.pos==='GK'?'gk':''} has-photo official-art"><span class="player-number">${p.number}</span>${playerVisual(p)}</div><div class="modal-body"><p class="kicker">${esc(name)} · ${p.number}号</p><h2>${esc(p.name)}</h2><div class="subtle">2026/27赛季</div><div class="player-stats"><div><strong>${p.apps}</strong><span>出场</span></div><div><strong>${fmt(p.mins)}</strong><span>分钟</span></div><div><strong>${playerGoals??'—'}</strong><span>进球</span></div><div><strong>${p.assists??'—'}</strong><span>助攻</span></div></div><p class="subtle">数据与位置来自拜仁官网阵容页面；进球可由已核对的完整正式比赛进球记录补齐。破折号表示来源未明确列出对应数字，并非0。</p><div class="actions"><button class="button primary" id="modal-fav" data-fav="${p.number}" aria-pressed="${fav.has(p.number)}">${fav.has(p.number)?'★ 已收藏':'☆ 收藏球员'}</button><a class="button" href="${profile}" target="_blank" rel="noopener">官网球员资料</a></div><details class="simple-detail"><summary>球员生涯档案</summary>${careerBlock(p.en)}</details></div>`;let d=document.querySelector('#player-dialog');if(!d.open){d.showModal();d.scrollTop=0}}
function southCalendarEvent(m){
 const start=dt(m);if(!start||!Number.isFinite(+start)||m.range||m.finished)return null;
 return {title:clubs[m.home][0]+' 对 '+clubs[m.away][0],
   description:m.comp+' '+m.round+' | 开球时间可能调整，以官网为准。 '+SOURCES.matches,
   location:m.venue||'',startMillis:+start,endMillis:+start+2*3600000,uid:'south1900-'+southMatchId(m)+'@fan.local'};
}
function southExportFixtures(){
 const matches=allMatches.filter(m=>!m.finished&&m.time&&!m.range&&+dt(m)>Date.now());
 const entries=matches.map(southCalendarEvent).filter(Boolean);
 if(!entries.length){toast('暂无已确认开球时间的未来比赛');return}
 if(window.SouthTools?.exportCalendar){try{window.SouthTools.exportCalendar(JSON.stringify(entries));return}catch(e){toast('暂时无法导出日历，请重试');return}}
 // Preserve browser preview functionality; Android app uses the system save picker.
 const fmt=d=>new Date(d).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
 const clean=s=>String(s).replace(/\\/g,'\\\\').replace(/,/g,'\\,').replace(/;/g,'\\;').replace(/\r?\n/g,'\\n');
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//SOUTH 1900//Fixtures//ZH','CALSCALE:GREGORIAN',...entries.flatMap(e=>['BEGIN:VEVENT','UID:'+e.uid,'DTSTAMP:'+fmt(Date.now()),'DTSTART:'+fmt(e.startMillis),'DTEND:'+fmt(e.endMillis),'SUMMARY:'+clean(e.title),'LOCATION:'+clean(e.location),'DESCRIPTION:'+clean(e.description),'END:VEVENT']),'END:VCALENDAR'];
 const url=URL.createObjectURL(new Blob([lines.join('\r\n')+'\r\n'],{type:'text/calendar;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='south1900-fixtures.ics';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);toast('已导出 '+entries.length+' 场时间已确认的比赛');
}
function calendar(m){if(!m||m.finished||m.range){toast('仅可添加已确认的未完赛赛程');return}let start=dt(m);if(!start){toast('开球时间尚未确定');return}
 if(window.SouthTools?.calendar){try{window.SouthTools.calendar(JSON.stringify(southCalendarEvent(m)));return}catch(e){toast('无法打开手机日历，请稍后重试');return}}let format=d=>d.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');let clean=s=>String(s).replace(/\\/g,'\\\\').replace(/,/g,'\\,').replace(/;/g,'\\;');let data=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//ROT Munich//Match Plan//ZH','BEGIN:VEVENT','UID:rot-'+m.date+'-'+m.home+'-'+m.away+'@bayern-fan-hub','DTSTAMP:'+format(new Date()),'DTSTART:'+format(start),'DTEND:'+format(new Date(+start+7200000)),'SUMMARY:'+clean(clubs[m.home][0]+' 对 '+clubs[m.away][0]),'LOCATION:'+clean(m.venue||''),'DESCRIPTION:'+clean(m.comp+' '+m.round+' | 时间可能调整，请以官网为准。 '+SOURCES.matches),'END:VEVENT','END:VCALENDAR'].join('\r\n');let url=URL.createObjectURL(new Blob([data],{type:'text/calendar;charset=utf-8'}));let a=document.createElement('a');a.href=url;a.download=`Bayern-${m.date}-${m.home}-${m.away}.ics`;a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);toast('已下载比赛日历文件')}
app.addEventListener('click',e=>{let b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-export-calendar'))southExportFixtures();else if(b.hasAttribute('data-match-key'))showMatch(b.dataset.matchKey);else if(b.hasAttribute('data-career-player'))showHistoricalPlayer(b.dataset.careerPlayer);else if(b.hasAttribute('data-refresh-live'))refreshLiveData(true);else if(b.hasAttribute('data-fav'))saveFavorite(+b.dataset.fav);else if(b.dataset.player)showPlayer(+b.dataset.player);else if(b.dataset.pos){pos=b.dataset.pos;app.querySelectorAll('[data-pos]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.pos===pos));renderSquad()}else if(b.hasAttribute('data-clear-squad')){search='';pos='all';onlyFav=false;squad();document.querySelector('#player-search').focus()}else if(b.hasAttribute('data-clear-matches')){comp='all';matchStatus=selectedSeason===CURRENT_SEASON?'future':'all';fixtures();document.querySelector('#season-select').focus()}else if(b.hasAttribute('data-table-mode')){tableFull=!tableFull;const el=document.querySelector('#standings-table');el.classList.toggle('full-view',tableFull);el.classList.toggle('compact-view',!tableFull);el.scrollLeft=0;b.textContent=tableFull?'简洁视图':'完整数据';b.setAttribute('aria-pressed',String(tableFull))}else if(b.hasAttribute('data-only-fav')){onlyFav=!onlyFav;b.setAttribute('aria-pressed',onlyFav);renderSquad()}else if(b.dataset.status){matchStatus=b.dataset.status;app.querySelectorAll('[data-status]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.status===matchStatus));renderFixtures()}else if(b.dataset.comp){comp=b.dataset.comp;app.querySelectorAll('[data-comp]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.comp===comp));renderFixtures()}else if(b.hasAttribute('data-ics'))calendar(future[+b.dataset.ics])});app.addEventListener('input',e=>{if(e.target.id==='player-search'){search=e.target.value;renderSquad()}});app.addEventListener('change',e=>{if(e.target.id==='compact-comp'){comp=e.target.value;renderFixtures()}else if(e.target.id==='timezone'){timezone=e.target.value;renderFixtures()}else if(e.target.id==='season-select'&&seasonList.includes(e.target.value)){selectedSeason=e.target.value;pos='all';search='';onlyFav=false;matchStatus=selectedSeason===CURRENT_SEASON?'future':'all';comp='all';if(view==='fixtures')fixtures();else if(view==='table')table();else if(view==='squad')squad();document.querySelector('#season-select')?.focus()}});document.querySelector('#player-dialog').addEventListener('click',e=>{if(e.target.id==='close-dialog'||e.target.id==='player-dialog')document.querySelector('#player-dialog').close();let b=e.target.closest('[data-fav]');if(b){let n=+b.dataset.fav;saveFavorite(n);b.textContent=fav.has(n)?'★ 已收藏':'☆ 收藏球员';b.setAttribute('aria-pressed',String(fav.has(n)))}});document.querySelector('#match-dialog').addEventListener('click',e=>{if(e.target.id==='close-match-dialog'||e.target.id==='match-dialog')document.querySelector('#match-dialog').close();let c=e.target.closest('[data-ics]');if(c&&future[+c.dataset.ics])calendar(future[+c.dataset.ics])});document.querySelector('#footer-data').textContent='俱乐部资料核对：'+snap+'（北京时间）。';window.addEventListener('hashchange',route);route();setInterval(()=>{let d=document.querySelector('#countdown');if(d)d.innerHTML=countdown(nextMatch())},1000);

// A homepage editorial shortcut opens the current season; tab navigation remembers the last selection.
app.addEventListener('click',e=>{
 const shortcut=e.target.closest('a[href="#fixtures"],a[href="#squad"]');
 if(view==='home'&&shortcut)southFreshViewIntent=shortcut.getAttribute('href').slice(1);
});
