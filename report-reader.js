(() => {
  const reports=window.PV_REPORTS;if(!reports?.length)return;
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const safe=u=>{try{const x=new URL(u,location.href);return ['https:','http:'].includes(x.protocol)||/^data:image\/(?:webp|png|jpeg);base64,/i.test(u)?esc(u):''}catch{return ''}};
  const link=([label,url])=>`<a href="${safe(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`;
  const panel=document.querySelector('.archive-panel'),main=document.querySelector('#main');
  const content=document.createElement('div');content.id='report-content';content.tabIndex=-1;
  [...main.children].filter(e=>e!==panel).forEach(e=>e.remove());main.append(content);
  const style=document.createElement('style');style.textContent='#report-content{scroll-margin-top:110px}@keyframes reportFade{from{opacity:.5;transform:translateY(6px)}to{opacity:1;transform:none}}@media(prefers-reduced-motion:no-preference){#report-content{animation:reportFade .2s ease}}';document.head.append(style);
  const archiveButton=(x,active)=>`<button type="button" data-date="${esc(x.date)}" class="archive-chip${x.date===active?' active':''}" aria-pressed="${x.date===active}"><span class="archive-chip-edition">第 ${esc(x.edition)} 期</span><time datetime="${esc(x.date)}">${esc(x.date)}</time>${x.date===active?'<span class="archive-chip-current">当前</span>':''}</button>`;
  function renderArchive(active){
    const older=reports.slice(2),wasOpen=panel.querySelector('.archive-older')?.open||false;
    panel.querySelector('.archive-links').innerHTML=reports.slice(0,2).map(x=>archiveButton(x,active)).join('');
    panel.querySelector('.archive-older')?.remove();
    if(older.length){
      const months=new Map();for(const x of older){const month=x.date.slice(0,7);if(!months.has(month))months.set(month,[]);months.get(month).push(x)}
      const monthList=[...months].map(([month,items])=>`<section class="archive-month"><h3>${esc(month.slice(0,4))} 年 ${esc(String(Number(month.slice(5))))} 月 <span>${items.length} 期</span></h3><div class="archive-month-links">${items.map(x=>archiveButton(x,active)).join('')}</div></section>`).join('');
      panel.querySelector('.archive-links').insertAdjacentHTML('afterend',`<details class="archive-older"><summary><span class="archive-summary-symbol" aria-hidden="true">▦</span><span class="archive-summary-copy"><strong>翻阅更多往期</strong><small>按月份查找历史研报</small></span><span class="archive-count">${older.length} 期</span><span class="archive-chevron" aria-hidden="true">⌄</span></summary><div class="archive-older-content" tabindex="0" aria-label="往期研报列表">${monthList}</div></details>`);
      panel.querySelector('.archive-older').open=wasOpen||older.some(x=>x.date===active);
    }
    if(!panel.querySelector('.latest-report'))panel.insertAdjacentHTML('beforeend','<button type="button" class="latest-report">返回最新一期</button>');
    panel.querySelector('.latest-report').hidden=active===reports[0].date;
  }
  function article(a,date){const im=a.image;return `<article id="${esc(a.id)}" class="article"><div class="article-meta"><span class="label">${esc(a.category)}</span><span class="${a.date===date?'today':'period'}">${a.date===date?'今日发布':'近期信息'}</span><time>${esc(a.date)}</time></div><h3>${esc(a.title)}</h3><p class="source">${esc(a.sourceName)} · ${esc(a.evidence)}</p><p class="summary">${esc(a.summary)}</p><dl class="metrics">${(a.facts||[]).map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>${im?.src?`<figure><img src="${safe(im.src)}" alt="${esc(im.caption)}" loading="lazy"><figcaption>${esc(im.caption)} ${im.source?link(['图片来源',im.source]):''}</figcaption></figure>`:''}<details><summary>展开研究方法、解读与核验边界</summary><div class="detail-content">${(a.details||[]).map(([h,p])=>`<h4>${esc(h)}</h4><p>${esc(p)}</p>`).join('')}<p class="original">原文题目：${esc(a.originalTitle)}</p>${a.doi?link([a.doi,'https://doi.org/'+a.doi]):''}</div></details><div class="sources">${(a.sources||[]).map(link).join('')}</div></article>`}
  function render(date,push=false,scroll=false){const r=reports.find(x=>x.date===date)||reports[0];
    const groups=[['latest','今日消息','TODAY',a=>a.recency==='今日发布'||a.recency==='本期精选'],['research','科研进展','RESEARCH',a=>a.category==='科研进展'],['industry','产业动态','INDUSTRY',a=>a.category==='产业动态'],['market','光伏市场','MARKET CONTEXT',a=>!['科研进展','产业动态'].includes(a.category)]];
    document.querySelector('.issue').innerHTML=`第 ${esc(r.edition)} 期 <span>／</span> ${esc(r.date)}<span class="local-tag">在线阅读版</span>`;
    document.querySelector('nav').innerHTML='<a href="#overview">今日概览</a>'+groups.map(([id,title,,f])=>`<a href="#${id}">${title}<span>${r.articles.filter(f).length.toString().padStart(2,'0')}</span></a>`).join('');
    document.querySelector('.aside-note p').innerHTML=(r.focus||r.takeaways.map(t=>t.title)).map(esc).join('<br>');
    document.querySelector('.aside-date').innerHTML='整理截止<br>'+esc(r.cutoff);
    renderArchive(r.date);
    content.innerHTML=`<section id="overview" class="overview"><p class="eyebrow">DAILY BRIEFING / ${esc(r.date.replaceAll('-','.'))}</p><h1>${esc(r.headline)}</h1><p class="intro">${esc(r.intro)}</p><div class="takeaways">${r.takeaways.map((t,i)=>`<a href="#${esc(t.id)}"><span class="number">0${i+1}</span><h2>${esc(t.title)}</h2><p>${esc(t.text)}</p></a>`).join('')}</div></section>`+groups.map(([id,title,k,f])=>`<section id="${id}" class="report-section"><div class="section-title"><div><p class="eyebrow">${k}</p><h2>${title}</h2></div><span>${r.articles.filter(f).length} 条</span></div>${r.articles.filter(f).map(a=>article(a,r.date)).join('')}</section>`).join('')+`<footer>光伏研报 · MK Design<span>${esc(r.date)}</span></footer>`;
    content.querySelectorAll('img').forEach(img=>img.addEventListener('error',()=>img.closest('figure').hidden=true));
    if(!matchMedia('(prefers-reduced-motion: reduce), (pointer: coarse)').matches)content.querySelectorAll('.article').forEach(card=>{card.onpointermove=e=>{const b=card.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height;card.style.setProperty('--ry',`${(x-.5)*2.2}deg`);card.style.setProperty('--rx',`${(.5-y)*1.5}deg`);card.style.setProperty('--mx',`${x*100}%`);card.style.setProperty('--my',`${y*100}%`)};card.onpointerleave=()=>{card.style.removeProperty('--rx');card.style.removeProperty('--ry')}});
    document.title=`光伏研报 · ${r.date}｜钙钛矿观察`;
    if(push){try{const u=new URL(location.href);u.searchParams.set('date',r.date);u.hash='';history.pushState({date:r.date},'',u)}catch{}}
    if(scroll){content.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});content.focus({preventScroll:true})}
  }
  panel.addEventListener('click',e=>{const b=e.target.closest('[data-date],.latest-report');if(b){e.preventDefault();const latest=b.classList.contains('latest-report');render(b.dataset.date||reports[0].date,true,true);if(latest&&panel.querySelector('.archive-older'))panel.querySelector('.archive-older').open=false}});
  addEventListener('popstate',()=>render(new URLSearchParams(location.search).get('date'),false,true));
  render(new URLSearchParams(location.search).get('date'));
})();
