/* 荣誉与历史：拜仁官网荣誉档案，核对至 2026-12-26。 */
const HONORS_BASE='https://fcbayern.com/en/club/honours';
const HONORS_HISTORY='https://fcbayern.com/en/club/history';
const HONORS_CATS=[
 {id:'league',label:'德国冠军（含德甲）',group:'国内',short:'联赛冠军',color:'#d21436',years:[1932,1969,1972,1973,1974,1980,1981,1985,1986,1987,1989,1990,1994,1997,1999,2000,2001,2003,2005,2006,2008,2010,2013,2014,2015,2016,2017,2018,2019,2020,2021,2022,2023,2025,2026],season:true,note:'含1931/32全国冠军；1963年德甲创立后夺冠34次。'},
 {id:'cup',label:'德国杯',group:'国内',short:'德国杯',color:'#c17536',years:[1957,1966,1967,1969,1971,1982,1984,1986,1998,2000,2003,2005,2006,2008,2010,2013,2014,2016,2019,2020,2026],note:'德国足协杯赛。'},
 {id:'super',label:'德国超级杯',group:'国内',short:'德国超级杯',color:'#7b8894',years:[1983,1987,1990,2010,2012,2016,2017,2018,2020,2021,2022,2025,2026],note:'含1983年非正式夺冠；正式冠军12次。2025年起以贝肯鲍尔命名。'},
 {id:'leaguecup',label:'德国联赛杯',group:'国内',short:'德国联赛杯',color:'#9f7b52',years:[1997,1998,1999,2000,2004,2007],note:'已停办的德国联赛杯。'},
 {id:'ucl',label:'欧洲冠军联赛 / 欧洲冠军杯',group:'欧洲',short:'欧冠',color:'#404c74',years:[1974,1975,1976,2001,2013,2020],season:true,note:'含改制前的欧洲冠军杯。'},
 {id:'uefa',label:'欧洲联盟杯',group:'欧洲',short:'欧洲联盟杯',color:'#647e6c',years:[1996],note:'现欧联杯的前身。'},
 {id:'cwcup',label:'欧洲优胜者杯',group:'欧洲',short:'欧洲优胜者杯',color:'#827f9c',years:[1967],note:'已停办的欧洲杯赛。'},
 {id:'eusuper',label:'欧洲超级杯',group:'欧洲',short:'欧洲超级杯',color:'#74879d',years:[2013,2020],note:'欧洲俱乐部冠军间的超级杯。'},
 {id:'inter',label:'洲际杯',group:'世界',short:'洲际杯',color:'#8e8257',years:[1976,2001],note:'历史上的欧洲与南美冠军争夺赛事。'},
 {id:'world',label:'国际足联世俱杯',group:'世界',short:'世俱杯',color:'#b38b46',years:[2013,2020],note:'2020届赛事于2021年2月举行决赛。'}
];
const HONORS_SPECIAL={
 'league-2026':'https://fcbayern.com/en/club/honours/german-championship/2025-2026-season',
 'league-2025':'https://fcbayern.com/en/club/honours/german-championship/2024-25-season',
 'league-1999':'https://fcbayern.com/en/club/honours/german-championship/season-1998-1999',
 'cup-2026':HONORS_BASE+'/dfb-german-cup/german-cup-winner-2026',
 'super-2026':HONORS_BASE+'/german-supercup/franz-beckenbauer-supercup-winners-2026',
 'super-1983':HONORS_BASE+'/german-supercup/supercup-winner-1983',
 'ucl-2020':HONORS_BASE+'/champions-league/champions-league-winner-2020',
 'ucl-2013':HONORS_BASE+'/champions-league/champions-league-winner-2013',
 'ucl-2001':HONORS_BASE+'/champions-league/champions-league-winner-2001',
 'ucl-1974':HONORS_BASE+'/champions-league/european-cup-winner-1974',
 'world-2020':HONORS_BASE+'/fifa-club-world-cup/winner-2020'
};
const HONORS_MS=[
 ['1900','俱乐部诞生','2月，17位创始成员在慕尼黑签署建会文件。',HONORS_HISTORY+'/mile-stones/1900-to-1932-success-from-the-start'],
 ['1932','第一次德国冠军','纽伦堡决赛2:0战胜法兰克福，夺得全国冠军。',HONORS_HISTORY+'/mile-stones/1900-to-1932-success-from-the-start'],
 ['1965','晋升德甲','贝肯鲍尔等年轻球员助拜仁升入德国顶级联赛。','https://fcbayern.com/en/club/hall-of-fame/franz-beckenbauer'],
 ['1974–76','欧洲三连冠','连续三届夺得欧洲冠军杯，开启欧洲黄金时代。',HONORS_BASE],
 ['2005','安联球场时代','告别奥林匹克球场，开启安联球场的新篇章。',HONORS_HISTORY+'/mile-stones/2002-to-2009-move-to-the-allianz-arena'],
 ['2013','历史性三冠王','同一赛季收获德甲、德国杯与欧冠冠军。',HONORS_HISTORY+'/mile-stones/2010-to-2013-the-historic-treble'],
 ['2020','第二次三冠王','再度成为国内联赛、德国杯与欧冠冠军，随后赢得两项超级杯及2020届世俱杯。',HONORS_BASE],
 ['2026','双冠与超级杯','以第35次德国冠军、第21次德国杯和第13次俱乐部口径超级杯开启新篇章。',HONORS_BASE]
];
const HONORS_GAMES=[
 {date:'1974.05.17',title:'首座欧洲冠军杯',op:'马德里竞技',score:'4 : 0',note:'决赛重赛',desc:'首战加时1:1，施瓦岑贝克扳平。重赛赫内斯、盖德·穆勒各入两球，首次登顶欧洲。',source:HONORS_SPECIAL['ucl-1974']},
 {date:'2001.05.23',title:'25年的等待结束',op:'瓦伦西亚',score:'1 : 1',note:'点球5:4获胜',desc:'在米兰的决赛中，卡恩在点球大战扑出三球，拜仁重夺欧洲冠军。',source:HONORS_SPECIAL['ucl-2001']},
 {date:'2013.05.25',title:'温布利之夜',op:'多特蒙德',score:'2 : 1',note:'欧冠决赛',desc:'曼朱基奇打开局面，罗本第89分钟绝杀，为历史性三冠王奠定基础。',source:HONORS_SPECIAL['ucl-2013']},
 {date:'2020.08.14',title:'里斯本的8球之夜',op:'巴塞罗那',score:'8 : 2',note:'欧冠四分之一决赛',desc:'单场淘汰赛大比分胜出，拜仁进军半决赛，最终夺冠。',source:HONORS_SPECIAL['ucl-2020']},
 {date:'2020.08.23',title:'第二次三冠王',op:'巴黎圣日耳曼',score:'1 : 0',note:'欧冠决赛',desc:'科曼头球制胜，弗利克率队举起俱乐部第六座欧洲顶级冠军奖杯。',source:HONORS_SPECIAL['ucl-2020']},
 {date:'2021.02.11',title:'六冠王最后一块拼图',op:'墨西哥老虎大学',score:'1 : 0',note:'2020届世俱杯决赛',desc:'帕瓦尔打入制胜球，拜仁在多哈完成2020年六冠伟业。',source:HONORS_SPECIAL['world-2020']},
 {date:'2026.05.23',title:'德国杯第21冠',op:'斯图加特',score:'3 : 0',note:'德国杯决赛',desc:'凯恩在柏林完成帽子戏法，孔帕尼率队夺冠。',source:HONORS_SPECIAL['cup-2026']},
 {date:'2026.08.22',title:'贝肯鲍尔超级杯',op:'多特蒙德',score:'2 : 1',note:'德国超级杯',desc:'布朗、奥利塞先后建功，拜仁客场取胜。',source:HONORS_SPECIAL['super-2026']}
];
const HONORS_LEGENDS=[
 {name:'弗朗茨·贝肯鲍尔',en:'Franz Beckenbauer',era:'1958加盟 / 1977离队',role:'自由人 · 足球皇帝',num:'396',unit:'拜仁德甲出场',desc:'以自由人位置重新定义后场组织，率队获得4次德甲冠军、欧洲冠军杯3连冠；其后又以教练身份率拜仁获得联赛及欧洲联盟杯冠军。',source:'franz-beckenbauer'},
 {name:'盖德·穆勒',en:'Gerd Müller',era:'1964–1979',role:'前锋 · 轰炸机',num:'566',unit:'拜仁正式比赛进球',desc:'607场正式比赛打入566球；七次德甲金靴、1970年欧洲足球先生，随拜仁连续三夺欧洲冠军杯。',source:'gerd-muller'},
 {name:'塞普·迈尔',en:'Sepp Maier',era:'1958加盟 / 1979退役',role:'门将 · 安青之猫',num:'422',unit:'连续德甲出场',desc:'为拜仁出战473场德甲，其中422场连续出场；作为黄金一代门将夺得三届欧洲冠军杯和1974年世界杯。',source:'sepp-maier'},
 {name:'卡尔-海因茨·鲁梅尼格',en:'Karl-Heinz Rummenigge',era:'1974–1984',role:'前锋 · 两届金球奖',num:'162',unit:'拜仁德甲进球',desc:'310场德甲进162球，获1980、1981年欧洲足球先生和两次欧洲冠军杯。',source:'karl-heinz-rummenigge'},
 {name:'奥利弗·卡恩',en:'Oliver Kahn',era:'1994–2008',role:'门将 · 狮王',num:'8',unit:'拜仁德甲冠军',desc:'2001年欧冠决赛点球大战扑出三球，随队赢得八次德甲、六次德国杯及1996年欧洲联盟杯。',source:'oliver-kahn'},
 {name:'菲利普·拉姆',en:'Philipp Lahm',era:'青训出身 / 2017退役',role:'边后卫 · 队长',num:'517',unit:'拜仁正式比赛出场',desc:'为俱乐部赢得8次德甲、6次德国杯，担任2013年欧冠冠军队长，并率德国队获得2014年世界杯。',source:'philipp-lahm'},
 {name:'巴斯蒂安·施魏因施泰格',en:'Bastian Schweinsteiger',era:'青训出身 / 效力17年',role:'中场 · 足球之神',num:'500',unit:'拜仁正式比赛出场',desc:'为拜仁赢得20座冠军奖杯，包含2013年三冠王；500场正式比赛打入68球。',source:'bastian-schweinsteiger'},
 {name:'汉斯-格奥尔格·施瓦岑贝克',en:'Hans-Georg Schwarzenbeck',era:'1966–1982',role:'后卫 · 黄金一代',num:'416',unit:'拜仁德甲出场',desc:'终身效力拜仁，1974年首届欧洲冠军杯决赛加时扳平马竞，把比赛拖入重赛并最终夺冠。',source:'hans-georg-schwarzenbeck'}
];
function honors(){
 app.dataset.page='honors';
 const total=HONORS_CATS.reduce((s,c)=>s+c.years.length,0);
 const sourceLink=(url,content='官方档案',cls='hon-source-link')=>`<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(content)}</a>`;
 const photograph=(file,extra='')=>{
  const p=typeof trophyPhotoCredits!=='undefined'?trophyPhotoCredits.find(p=>p.file===file):null;
  return p?`<figure class="hon-photo ${extra}"><a href="${esc(p.source)}" target="_blank" rel="noopener noreferrer"><img src="assets/${esc(p.file)}.jpg" alt="${esc(p.title)}" loading="${extra.includes('hero')?'eager':'lazy'}"></a><figcaption><strong>${esc(p.title)}</strong><span>${sourceLink(p.source,p.credit)} · ${sourceLink(p.licenseUrl,p.license)} · ${esc(p.changes)}</span></figcaption></figure>`:'';
 };
 const catCard=c=>`<button class="hon-stat-card" data-hon-cat="${esc(c.id)}" style="--trophy-accent:${c.color}" aria-label="筛选${esc(c.label)}"><span class="hon-stat-group">${c.group}赛事</span><span class="hon-stat-number">${c.years.length}<small>次</small></span><strong>${esc(c.label)}</strong><p>${esc(c.note)}</p><span class="hon-stat-action">查看夺冠记录</span></button>`;
 app.innerHTML=`
 <div class="hon-wrap">
 <header class="hon-hero">
  <div class="hon-hero-copy"><div class="hon-kicker">俱乐部档案 · 1900 — 2026</div><h1>荣誉殿堂</h1><p>从1932年德国全国冠军起，记录俱乐部每一次夺冠。</p><div class="hon-hero-stat"><strong>${total}</strong><div>座冠军奖杯<small>按拜仁官网荣誉统计口径</small></div></div><div class="hon-quick"><button data-hon-jump="hon-trophies">奖杯收藏馆</button><button data-hon-jump="hon-legend">传奇名人堂</button></div></div>
  ${photograph('champions-2025','hon-hero-photo')}
 </header>
 <section id="hon-trophies" class="hon-section">
  <div class="hon-heading"><div><h2>十项赛事 · 冠军全览</h2></div><p>截至 2026年12月26日<br>${sourceLink(HONORS_BASE,'拜仁官网荣誉清单')}</p></div>
  <div class="hon-stats-grid">${HONORS_CATS.map(catCard).join('')}</div>
  <div class="hon-highlight"><div><strong>2026年 · 三座奖杯</strong><p>第35次德国冠军、第21次德国杯冠军与第13次俱乐部口径的德国超级杯冠军。</p></div><span>35 / 21 / 13</span></div>
  <p class="hon-note">统计说明：俱乐部官网将1983年尚未由德国足协主办的超级杯列入荣誉，因此总数含该非正式夺冠；正式赛事冠军为88座。<br>德国冠军包括1931/32全国冠军，德甲时代冠军为34次。2020届世俱杯决赛于2021年2月举行，时间轴以赛事届次计。</p>
 </section>
 <section id="hon-timeline" class="hon-section">
  <div class="hon-heading"><div><h2>历年夺冠时间轴</h2></div><p>按赛事及年代查看全部冠军记录</p></div>
  <div class="hon-controls"><label>赛事 <select id="hon-category" aria-label="按赛事筛选"><option value="all">全部赛事</option>${HONORS_CATS.map(c=>`<option value="${c.id}">${esc(c.label)}</option>`).join('')}</select></label><label>年代 <select id="hon-decade" aria-label="按年代筛选"><option value="all">全部年代</option>${[2020,2010,2000,1990,1980,1970,1960,1950,1940,1930].map(y=>`<option value="${y}">${y}年代</option>`).join('')}</select></label><label>年份 / 赛季 <input id="hon-year" type="search" inputmode="numeric" placeholder="例如 2013 或 2012/13" aria-label="搜索年份或赛季"></label><button class="hon-reset" id="hon-reset">重置筛选</button></div><p class="hon-results" id="hon-count" role="status" aria-live="polite"></p><div class="hon-timeline" id="hon-results"></div>
 </section>
 <section id="hon-history" class="hon-section">
  <div class="hon-heading"><div><h2>传奇的起点与转折</h2></div><p>${sourceLink(HONORS_HISTORY,'俱乐部历史')}</p></div>
  <div class="hon-ms-grid">${HONORS_MS.map(([year,title,desc,url])=>`<article class="hon-ms"><span>${esc(year)}</span><h3>${esc(title)}</h3><p>${esc(desc)}</p>${sourceLink(url)}</article>`).join('')}</div>
  <div class="hon-memory">${photograph('champions-trophies')}<div><p class="hon-kicker">难忘的2013年</p><h3>那一年的<br>五座奖杯</h3><p>历史性三冠王之后，拜仁又赢得欧洲超级杯与2013年世俱杯。照片展示了这一辉煌年份的五座奖杯。</p>${sourceLink(HONORS_BASE,'回顾冠军档案')}</div></div>
 </section>
 <section id="hon-classics" class="hon-section">
  <div class="hon-heading"><div><h2>经典比赛档案</h2></div><p>比分统一按照拜仁在前展示</p></div>
  <div class="hon-games">${HONORS_GAMES.map((g,i)=>`<article class="hon-game"><div class="hon-game-top"><span>${esc(g.date)}</span><span>${esc(g.note)}</span></div><div class="hon-scoreline"><span>拜仁慕尼黑</span><strong>${esc(g.score)}</strong><span>${esc(g.op)}</span></div><h3>${esc(g.title)}</h3><p>${esc(g.desc)}</p>${sourceLink(g.source,'查看比赛档案')}</article>`).join('')}</div>
 </section>
 <section id="hon-legend" class="hon-section">
  <div class="hon-heading"><div><h2>红色球衣的传奇</h2></div><p>八位俱乐部名人堂成员 · 精选档案<br>${sourceLink('https://fcbayern.com/en/club/hall-of-fame','官方名人堂')}</p></div>
  <div class="hon-legend-grid">${HONORS_LEGENDS.map((p,i)=>`<article class="hon-legend"><div class="hon-legend-top"><span>${esc(p.era)}</span></div><p class="hon-kicker">${esc(p.role)}</p><h3>${esc(p.name)}</h3><div class="hon-legend-stat"><strong>${esc(p.num)}</strong><span>${esc(p.unit)}</span></div><p>${esc(p.desc)}</p>${sourceLink('https://fcbayern.com/en/club/hall-of-fame/'+p.source,'官方人物档案')}</article>`).join('')}</div>
  <div class="hon-photo-pair">${photograph('champions-neuer')}${photograph('champions-team')}</div>
 </section>
 <footer class="hon-footer"><div><strong>档案来源与版权</strong><p>荣誉、比赛及人物数据来自拜仁慕尼黑官网荣誉、历史及名人堂档案，核对日期2026年12月26日。照片来自 Wikimedia Commons，署名与许可协议见各照片说明。</p></div><div>${sourceLink(HONORS_BASE,'荣誉清单')}${sourceLink(HONORS_HISTORY,'俱乐部历史')}${sourceLink('https://fcbayern.com/en/club/hall-of-fame','名人堂')}</div></footer>
 </div>`;
 const root=app.querySelector('.hon-wrap');const category=root.querySelector('#hon-category'),decade=root.querySelector('#hon-decade'),yearInput=root.querySelector('#hon-year'),results=root.querySelector('#hon-results'),resultCount=root.querySelector('#hon-count');
 function drawTimeline(){
  const q=yearInput.value.trim().replace(/\s+/g,'').replaceAll('—','/').replaceAll('-','/');
  const byYear=new Map();
  for(const c of HONORS_CATS){if(category.value!=='all'&&category.value!==c.id)continue;for(const y of c.years){
    const season=c.season?`${y-1}/${String(y).slice(2)}`:'';
    const full=c.season?`${y-1}/${y}`:'';
    if(decade.value!=='all'&&Math.floor(y/10)*10!==Number(decade.value))continue;
    if(q&&!String(y).includes(q)&&!season.includes(q)&&!full.includes(q))continue;
    if(!byYear.has(y))byYear.set(y,[]);
    byYear.get(y).push({c,y,season});
  }}
  const count=[...byYear.values()].reduce((s,x)=>s+x.length,0);
  resultCount.textContent=`共 ${count} 项夺冠记录 · ${byYear.size} 个冠军年份`;
  results.innerHTML=byYear.size?[...byYear.entries()].sort((a,b)=>b[0]-a[0]).map(([y,items])=>`<article class="hon-time-row"><div class="hon-time-year"><strong>${y}</strong><small>${items.length} 冠</small></div><div class="hon-time-items">${items.map(({c,season})=>`<a class="hon-time-tag" style="--trophy-accent:${c.color}" href="${esc(HONORS_SPECIAL[c.id+'-'+y]||HONORS_BASE)}" target="_blank" rel="noopener noreferrer"><i aria-hidden="true"></i><div><strong>${esc(c.short)}${c.id==='super'&&y===1983?'（非正式）':''}</strong><small>${season?esc(season+' 赛季'):(c.id==='world'&&y===2020?'2020届 · 决赛2021年':y+' 年')}</small></div><span aria-hidden="true">↗</span></a>`).join('')}</div></article>`).join(''):`<div class="hon-empty">没有找到匹配的冠军记录，试试其他年份或重置筛选。</div>`;
 }
 category.addEventListener('change',drawTimeline);decade.addEventListener('change',drawTimeline);yearInput.addEventListener('input',drawTimeline);
 root.querySelector('#hon-reset').addEventListener('click',()=>{category.value='all';decade.value='all';yearInput.value='';drawTimeline();});
 root.querySelectorAll('[data-hon-cat]').forEach(b=>b.addEventListener('click',()=>{category.value=b.dataset.honCat;decade.value='all';yearInput.value='';drawTimeline();root.querySelector('#hon-timeline').scrollIntoView({behavior:'smooth',block:'start'});category.focus({preventScroll:true});}));
 root.querySelectorAll('[data-hon-jump]').forEach(b=>b.addEventListener('click',()=>root.querySelector('#'+b.dataset.honJump)?.scrollIntoView({behavior:'smooth',block:'start'})));
 drawTimeline();
}
