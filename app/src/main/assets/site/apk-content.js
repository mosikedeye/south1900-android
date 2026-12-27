/* South 1900 fan editorial companion. Curated links verified 2026-12-26. */
(() => {
  'use strict';
  const verified='2026-12-26';
  const officialNews='https://fcbayern.com/en/news';
  const officialMatch='https://fcbayern.com/en/match-center/matchplan/profis';
  const stories=[
    ['2026-12-24','俱乐部动态','来自拜仁的圣诞祝福','拜仁队员录制节日祝福视频，感谢球迷过去一年的陪伴。','https://fcbayern.com/en/news/2026/12/fc-bayern-wishes-a-merry-christmas'],
    ['2026-12-23','球员荣誉','莱默尔蝉联奥地利足球先生','在奥地利顶级联赛12位主教练的评选中，莱默尔以45分获得这一荣誉。','https://fcbayern.com/en/news/2026/12/konrad-laimer-once-again-named-austria%E2%80%99s-footballer-of-the-year'],
    ['2026-12-23','俱乐部动态','主席海纳发表圣诞致辞','回顾了凯恩获金球奖等年度事件，以及俱乐部会员达到50万，并展望基础设施建设。','https://app.fcbayern.com/en/news/2026/12/christmas-message-from-herbert-hainer'],
    ['2026-12-22','球迷文化','球迷组织相聚塞贝纳大街','俱乐部以传统白香肠早餐活动致谢长期支持拜仁的球迷组织与志愿者。','https://fcbayern.com/en/news/2026/12/fan-club-visits-to-sabener-strasse'],
    ['2026-12-21','训练动态','格纳布里与萨伊巴里继续个人训练','两人在冬歇期开展个人训练，其中萨伊巴里正在进行踝韧带伤势的康复。','https://app.fcbayern.com/en/news/2026/12/serge-gnabry-ismael-saibari-complete-individual-training-sessions'],
    ['2026-12-20','教练荣誉','孔帕尼获《踢球者》年度人物','带队夺得2025/26赛季德甲和德国杯双冠的孔帕尼获得杂志年度人物荣誉。','https://app.fcbayern.com/en/news/2026/12/kicker-magazine-crowns-vincent-kompany-personality-of-the-year'],
    ['2026-12-19','赛后报道','拜仁以胜利结束冬歇前的比赛','迪亚斯和于帕梅卡诺分别进球，帮助球队2比0击败不莱梅。','https://fcbayern.com/en/news/2026/12/analysis-of-bunde'],
    ['2026-12-18','赛程更新','德甲第19至22轮时间确定','官方公布对阵沙尔克、埃尔弗斯贝格、柏林联合和奥格斯堡的比赛安排。','https://app.fcbayern.com/en/news/2026/12/bundesliga-fixtures-up-to-matchday-22-scheduled'],
    ['2026-12-11','球员荣誉','于帕梅卡诺当选11月队内最佳','凭借39.2%的球迷投票，于帕梅卡诺再次获得拜仁月度最佳球员称号。','https://fcbayern.com/en/news/2026/12/dayot-upamecano-named-fc-bayern-player-of-the-month-for-november-2026']
  ];
  // Each photographic design uses a verified, licensed original. The
  // downloadable image includes credit, and the preview links to the source.
  const materials=[
    ['allianz-night-wallpaper.webp','安联 · 红色之夜','壁纸','1080 × 1920','2016 安联球场夜景','Lee Min-joon','CC0 1.0（版式 CC BY 4.0）','https://commons.wikimedia.org/wiki/File:Allianz_Arena_in_red_(Pixabay_1181668).jpg','https://creativecommons.org/publicdomain/zero/1.0/'],
    ['kane-nine-wallpaper.webp','凯恩 · 九号','壁纸','1080 × 1920','2025 年赛前摄影','Werner100359','CC BY-SA 4.0','https://commons.wikimedia.org/wiki/File:FC_Red_Bull_Salzburg_gegen_Bayern_M%C3%BCnchen_(2025-01-06_Testspiel)_28.jpg','https://creativecommons.org/licenses/by-sa/4.0/'],
    ['olise-action-wallpaper.webp','奥利塞 · 赛场瞬间','壁纸','1080 × 1920','2025 年比赛实拍','Werner100359','CC BY-SA 4.0','https://commons.wikimedia.org/wiki/File:FC_Red_Bull_Salzburg_gegen_Bayern_M%C3%BCnchen_(2025-01-06_Testspiel)_100.jpg','https://creativecommons.org/licenses/by-sa/4.0/'],
    ['supercup-2022-poster.webp','德国超级杯 · 2022','海报','1080 × 1350','诺伊尔举杯纪念','Steffen Prößdorf / Stepro','CC BY-SA 4.0','https://commons.wikimedia.org/wiki/File:2022-07-30_Fu%C3%9Fball%2C_M%C3%A4nner%2C_DFL-Supercup%2C_RB_Leipzig_-_FC_Bayern_M%C3%BCnchen_1DX_3386_by_Stepro.jpg','https://creativecommons.org/licenses/by-sa/4.0/'],
    ['meister-2025-poster.webp','德甲冠军 · 2025','海报','1080 × 1350','市政厅阳台夺冠庆典','Partynia','CC BY 4.0','https://commons.wikimedia.org/wiki/File:FC_Bayern_Herren_Balkon.jpg','https://creativecommons.org/licenses/by/4.0/'],
    ['marienplatz-2025-banner.webp','慕尼黑 · 夺冠之城','横幅','1920 × 1080','2025 玛利亚广场球迷','Partynia','CC BY 4.0','https://commons.wikimedia.org/wiki/File:FC_Bayern_M%C3%BCnchen_Marienplatz.jpg','https://creativecommons.org/licenses/by/4.0/'],
    ['south-heritage.webp','南看台 · 红色传承','壁纸','1080 × 1920','红白几何 / 锁屏与聊天背景'],
    ['mia-terrace.webp','MIA SAN MIA · 看台之夜','壁纸','1080 × 1920','暗红看台 / 锁屏背景'],
    ['matchday-template.webp','比赛日 · 预告模板','海报','1080 × 1350','预留球队、日期、开球时间'],
    ['fulltime-template.webp','全场战报 · 比分模板','海报','1080 × 1350','预留双方名称、比分及笔记'],
    ['south-banner.webp','SOUTH 1900 · 旗帜','横幅','1920 × 1080','横屏壁纸 / 社群横幅']
  ];
  let newsTab='news', materialFilter='全部';
  const e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const link=(url,label)=>'<a class="nc-action" href="'+e(url)+'" target="_blank" rel="noopener noreferrer">'+e(label)+' ↗</a>';
  const clubName=c=>clubs[c]?.[0]||c;
  const opponent=m=>m.home==='FCB'?m.away:m.home;
  const pageHead=(num,title,copy)=>'<header class="nc-header"><p class="nc-kicker">'+num+' / SOUTH 1900</p><h1>'+e(title)+'</h1><p>'+e(copy)+'</p></header>';
  const detail=m=>'<button class="nc-action" data-match-key="'+e(matchKey(m))+'">比赛详情 →</button>';
  const section=(title,copy)=>'<div class="nc-section-head"><h2>'+e(title)+'</h2><p>'+e(copy)+'</p></div>';
  const matchDate=m=>m.time?dateParts(m,'Asia/Shanghai').full+'（北京时间）':(m.range||m.date)+' · 开球待定';
  const resultLabel=m=>({w:'胜',d:'平',l:'负'}[outcome(m)]||'—');
  function finished(){return allMatches.filter(m=>m.finished&&Number.isFinite(m.hs)&&Number.isFinite(m.as)&&m.comp!=='友谊赛').sort((a,b)=>b.date.localeCompare(a.date));}
  function upcoming(){return allMatches.filter(m=>!m.finished&&m.date>=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'})).sort((a,b)=>a.date.localeCompare(b.date));}
  function storyList(){
    return section('球队新闻','编辑精选 · 核验截至 '+verified+'，并非实时消息流。')+
      '<div class="nc-news-list">'+stories.map((s,i)=>'<article class="nc-story'+(!i?' nc-feature':'')+'"><div class="nc-meta"><span>'+e(s[1])+'</span><time datetime="'+s[0]+'">'+s[0]+'</time></div><h3>'+e(s[2])+'</h3><p>'+e(s[3])+'</p>'+link(s[4],'官方原文')+'</article>').join('')+'</div>'+
      '<aside class="nc-panel"><h3>更多最新资讯</h3><p>可前往官方新闻栏目查看网页实时发布内容。</p><div class="nc-actions">'+link(officialNews,'拜仁官网')+link('https://fcbayern.com/en/news/live-blog-the-latest-bayern-first-team-news','一线队动态')+link('https://www.bundesliga.com/en/bundesliga/clubs/fc-bayern-muenchen/news','德甲新闻')+'</div></aside>';
  }
  function previews(){
    const last=finished().slice(0,5), form=last.map(resultLabel), next=upcoming().slice(0,4);
    let record=['胜','平','负'].map(k=>form.filter(x=>x===k).length+k).join(' ');
    return section('赛前前瞻','根据应用当前已收录赛程与最近正式比赛整理，非官方观点。')+
      (last.length?'<aside class="nc-panel nc-form"><div><span>拜仁最近 '+last.length+' 场正式比赛</span><strong>'+record+'</strong></div><div class="nc-form-chips">'+form.map((x,i)=>'<span class="nc-form-'+outcome(last[i])+'" title="'+e(last[i].date+' '+clubName(opponent(last[i])))+'">'+x+'</span>').join('')+'</div></aside>':'')+
      (next.length?'<div class="nc-news-list">'+next.map(m=>{
        let extra='',source=officialMatch;
        if(m.date==='2027-01-05'&&opponent(m)==='AJA'){extra='本场是内罗毕塔兰塔体育城新球场揭幕特别比赛，可关注冬歇后阵容安排与新球员配合。';source='https://app.fcbayern.com/en/news/2026/10/special-match-in-nairobi-fc-bayern-to-take-on-ajax';}
        else if(m.date==='2027-01-09'&&opponent(m)==='BMG'){extra='冬歇后首场德甲正式比赛，可重点观察客场节奏、前场效率以及防守组织。';source='https://fcbayern.com/en/news/2026/11/bundesliga-fixtures-up-to-matchday-18-scheduled';}
        else extra='关注即将公布的首发名单、比赛节奏和最近表现能否延续。';
        return '<article class="nc-story"><div class="nc-meta"><span>'+e(m.comp+' · '+m.round)+'</span><time>'+e(m.date)+'</time></div><h3>'+e(clubName(m.home))+' <span class="nc-vs">vs</span> '+e(clubName(m.away))+'</h3><p class="nc-venue">'+e(matchDate(m))+' · '+e(m.venue|| (m.neutral?'中立场':m.home==='FCB'?'主场':'客场'))+'</p><p>'+e(extra)+' 首发以赛前官方发布为准。</p><div class="nc-actions">'+detail(m)+link(source,'官方赛程来源')+'</div></article>';
      }).join('')+'</div>':'<aside class="nc-panel">暂无已确认的未来比赛，请查看官方赛程。</aside>')+
      '<p class="nc-note">前瞻不含预测比分或虚构赛前消息。比分同步后，最近战绩与本页随应用数据更新。</p>';
  }
  function reviews(){
    const last=finished().slice(0,5);
    return section('赛后复盘','按最近正式赛果整理，技术统计仅展示已收录的官方记录。')+
      (last.length?'<div class="nc-news-list">'+last.map(m=>{
        const d=officialDetail(m), idx=m.home==='FCB'?0:1, s=d?.stats||{}, pair=k=>Array.isArray(s[k])&&s[k].length===2&&s[k].every(Number.isFinite)?[s[k][idx],s[k][1-idx]]:null;
        const poss=pair('possession'), shots=pair('shots'), target=pair('shotsOnTarget');
        let ft='拜仁本场'+({w:'获胜',d:'战平',l:'告负'}[outcome(m)])+'。';
        if(poss&&shots&&target){
          ft+='拜仁控球率为'+poss[0]+'%，完成'+shots[0]+'次射门、'+target[0]+'次射正。';
          if(poss[0]>50&&target[0]<target[1])ft+=' 拥有控球优势，但射正次数少于对手，可从机会转换效率复盘。';
          else if(shots[0]>shots[1])ft+=' 射门次数多于对手，可结合射正与进球观察进攻效率。';
          else if(shots[0]<shots[1])ft+=' 射门次数少于对手，可结合官方战报观察攻防转换。';
        }else ft+=' 本页暂未收录完整技术统计。';
        const metrics=[['控球率',poss,'%'],['射门',shots,''],['射正',target,''],['角球',pair('corners'),'']].filter(x=>x[1]);
        return '<article class="nc-story"><div class="nc-meta"><span>'+e(m.comp+' · '+m.round)+'</span><time>'+e(m.date)+'</time></div><div class="nc-score"><span>'+e(clubName(m.home))+'</span><strong>'+m.hs+' : '+m.as+'</strong><span>'+e(clubName(m.away))+'</span></div><p>'+e(ft)+'</p>'+(metrics.length?'<div class="nc-stats"><div class="nc-stat-label"><b>拜仁</b><b>对手</b></div>'+metrics.map(([label,[a,b],unit])=>'<div class="nc-stat"><strong>'+a+unit+'</strong><span>'+label+'</span><strong>'+b+unit+'</strong></div>').join('')+'</div>':'')+'<div class="nc-actions">'+detail(m)+link(d?.links?.report||d?.url||officialMatch,'官方比赛来源')+(d?.links?.statistics?link(d.links.statistics,'官方技术统计'):'')+'</div></article>';
      }).join('')+'</div>':'<aside class="nc-panel">暂无已收录赛果。</aside>')+
      '<p class="nc-note">以上为基于比赛记录的简要分析，并非球队官方战术结论。</p>';
  }
  function renderNewsTab(){
    const area=document.querySelector('#nc-news-area');
    if(!area)return;
    area.innerHTML=newsTab==='news'?storyList():newsTab==='preview'?previews():reviews();
    document.querySelectorAll('[data-nc-tab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.ncTab===newsTab)));
  }
  window.southNewsPage=(tab='news')=>{
    newsTab=['news','preview','review'].includes(tab)?tab:'news';
    app.dataset.page='news';
    // The parent navigation now separates fan news from matchday articles.
    const heads={news:['球队新闻','俱乐部动态与球员消息。'],preview:['赛前前瞻','下一场比赛、近期状态与观赛重点。'],review:['赛后复盘','最近赛果与已核实的技术统计。']};
    const [title,copy]=heads[newsTab];
    app.innerHTML='<div class="nc-wrap">'+pageHead('06',title,copy)+'<div id="nc-news-area"></div></div>';
    renderNewsTab();
  };
  function materialCard(a){
    return '<article class="nc-material"><button type="button" class="nc-material-preview" data-nc-preview="'+e(a[0])+'" aria-label="预览 '+e(a[1])+'"><img loading="lazy" decoding="async" src="assets/fan-materials/'+e(a[0])+'" alt="'+e(a[1])+'"></button><div class="nc-material-body"><div class="nc-meta"><span>'+(a[5]?'真实摄影':'原创设计')+'</span><span>'+e(a[3])+'</span></div><h3>'+e(a[1])+'</h3><p>'+e(a[4])+'</p><button type="button" class="nc-save" data-nc-save="'+e(a[0])+'" aria-label="保存 '+e(a[1])+'">保存原图</button></div></article>';
  }
  function renderMaterials(){
    const area=document.querySelector('#nc-material-area');if(!area)return;
    const groups=[['壁纸','锁屏及手机背景','wallpaper'],['海报','夺冠纪念及比赛日模板','poster'],['横幅','横屏壁纸及社群封面','banner']];
    area.innerHTML=groups.filter(([type])=>materialFilter==='全部'||type===materialFilter).map(([type,copy,kind])=>{
      const list=materials.filter(a=>a[2]===type);
      return '<section class="nc-material-section" data-material-kind="'+kind+'"><div class="nc-material-section-head"><h2>'+type+'</h2><span>'+list.length+' 张 · '+copy+'</span></div><div class="nc-material-grid">'+list.map(materialCard).join('')+'</div></section>';
    }).join('');
    document.querySelectorAll('[data-nc-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.ncFilter===materialFilter)));
  }
  window.southMaterialsPage=()=>{
    app.dataset.page='materials';
    app.innerHTML='<div class="nc-wrap nc-materials-wrap"><header class="nc-material-title"><h1>球迷素材</h1><p>真实摄影 · 高清壁纸 · 比赛日海报</p></header><div class="nc-tabs" role="group" aria-label="素材类别">'+['全部','壁纸','海报','横幅'].map(t=>'<button type="button" data-nc-filter="'+t+'" aria-pressed="false">'+t+'</button>').join('')+'</div><div id="nc-material-area"></div><details class="simple-source"><summary>素材使用与摄影署名</summary><p>摄影作品为真实照片裁切及版式设计，图片署名及原始许可见每张详情；派生设计遵守相应 CC 许可。原创模板不含第三方摄影。非官方球迷制作，队徽、肖像等独立权利请在公开发行或商业使用前另行核实。</p></details><dialog class="nc-preview-dialog" id="nc-preview-dialog" aria-label="素材预览"><div class="south-dialog-toolbar"><button type="button" class="nc-close" data-nc-close aria-label="关闭预览">×</button></div><div id="nc-preview-body"></div></dialog></div>';
    renderMaterials();
  };
  document.addEventListener('click',ev=>{
    if(ev.target.id==='nc-preview-dialog'){ev.target.close();return;}
    const b=ev.target.closest?.('[data-nc-tab],[data-nc-filter],[data-nc-save],[data-nc-preview],[data-nc-close]');
    if(!b)return;
    if(b.dataset.ncTab&&['news','preview','review'].includes(b.dataset.ncTab)){newsTab=b.dataset.ncTab;renderNewsTab();}
    if(b.dataset.ncFilter&&['全部','壁纸','海报','横幅'].includes(b.dataset.ncFilter)){materialFilter=b.dataset.ncFilter;renderMaterials();}
    if(b.dataset.ncClose!==undefined)document.querySelector('#nc-preview-dialog')?.close();
    if(b.dataset.ncPreview){const a=materials.find(x=>x[0]===b.dataset.ncPreview);if(!a)return;const dlg=document.querySelector('#nc-preview-dialog');document.querySelector('#nc-preview-body').innerHTML='<img src="assets/fan-materials/'+e(a[0])+'" alt="'+e(a[1])+'"><div class="nc-preview-meta"><h2>'+e(a[1])+'</h2><span>'+e(a[3])+' · '+e(a[2])+'</span></div><button class="nc-save" type="button" data-nc-save="'+e(a[0])+'">保存原图</button>'+(a[5]?'<div class="nc-photo-credit"><strong>真实摄影：'+e(a[5])+'</strong><p>'+e(a[6])+' · 裁切、缩放及排版，非官方设计。</p><a href="'+e(a[7])+'" target="_blank" rel="noopener noreferrer">摄影原作</a> · <a href="'+e(a[8])+'" target="_blank" rel="noopener noreferrer">许可协议</a>'+(a[0]==='allianz-night-wallpaper.webp'?' · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">版式许可</a>':'')+'</div>':'<p class="nc-photo-credit">南看台原创模板，可加比分或日期后制作个人球迷海报。</p>');if(dlg&&!dlg.open){dlg.showModal();dlg.scrollTop=0;}}
    if(b.dataset.ncSave){const a=materials.find(x=>x[0]===b.dataset.ncSave);if(!a)return;const path='assets/fan-materials/'+a[0];if(typeof window.SouthTools?.saveAsset==='function')window.SouthTools.saveAsset(path,a[1]+'.webp');else {const dl=document.createElement('a');dl.href=path;dl.download=a[0];document.body.append(dl);dl.click();dl.remove();}}
  });
  window.addEventListener('south-live-updated',()=>setTimeout(()=>{if(app.dataset.page==='news'&&newsTab!=='news')renderNewsTab();},0));
})();
