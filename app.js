async function startEdition(){
const response=await fetch('edition.json',{cache:'no-store'});
if(!response.ok)throw new Error('Edition request failed: '+response.status);
const edition=await response.json();
for(const field of ['edition','date_line','issue','footer_date','illustration_caption'])if(typeof edition[field]!=='string'||!edition[field])throw new Error('Missing edition field: '+field);
if(!Array.isArray(edition.stories)||!edition.layout)throw new Error('Missing stories or layout');
const stories=Object.create(null);
for(const story of edition.stories){
 if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(story.id)||stories[story.id])throw new Error('Invalid or duplicate story id');
 for(const field of ['section','tag','title','deck','body','source','date','url'])if(typeof story[field]!=='string')throw new Error('Invalid story field: '+field);
 if('image' in story&&typeof story.image!=='string')throw new Error('Invalid story field: image');
 if('image_credit' in story&&typeof story.image_credit!=='string')throw new Error('Invalid story field: image_credit');
 stories[story.id]=story;
}
const sectionOrder=['Front page','World','US','Canada','Alberta','Edmonton','Community','Sports','Business'];
for(const section of sectionOrder){
 const ids=edition.layout[section];
 if(!Array.isArray(ids)||new Set(ids).size!==ids.length||ids.some(id=>!Object.hasOwn(stories,id)))throw new Error('Invalid section layout: '+section);
}
document.querySelector('#dateLine').textContent=edition.date_line;
document.querySelector('#issue').textContent=edition.issue;
function get(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}}
function put(key,val){try{localStorage.setItem(key,JSON.stringify(val))}catch{}}
const themes=['gazette','forties','tabloid','pink','night','swiss'];
const legacy={classic:'gazette',bold:'tabloid',weekend:'pink'};
let theme=legacy[get('ee-theme','gazette')]||get('ee-theme','gazette');
if(!themes.includes(theme))theme='gazette';
let large=get('ee-large',false);
const paper=document.querySelector('#paper'), reader=document.querySelector('#reader');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const bodyHtml=v=>esc(v).split(/\n\s*\n/).map(p=>p.trim().replace(/\n/g,'<br>')).join('<br><br>');
function safeUrl(v){try{const u=new URL(v);return ['http:','https:'].includes(u.protocol)?u.href:''}catch{return ''}}
function imageSrc(v){if(typeof v!=='string')return '';const s=v.trim();if(!s)return '';if(/^images\/[a-zA-Z0-9._-]+$/.test(s))return s;return safeUrl(s)}
function sourceList(s){const entries=Array.isArray(s.sources)&&s.sources.length?s.sources:[{name:s.source,url:s.url}];return entries.filter((item,i,all)=>safeUrl(item.url)&&all.findIndex(x=>x.url===item.url)===i)}
function source(s){const items=sourceList(s);return items.length?`<section class="article-sources" aria-label="Article sources"><h3>Sources</h3><ul>${items.map(item=>`<li><a href="${esc(safeUrl(item.url))}" target="_blank" rel="noopener noreferrer">${esc(item.name||new URL(item.url).hostname)}</a></li>`).join('')}</ul></section>`:''}
const sectionInk={'Front page':'#2c4949',World:'#1e3a5f',US:'#3d2c4a',Canada:'#7e2f2a',Alberta:'#8a5a2a',Edmonton:'#1f4d3a',Community:'#3e4a28',Sports:'#1f3d56',Business:'#3a3428'};
function photoFigure(story){
 const credit=typeof story.image_credit==='string'?story.image_credit.trim():'';
 const src=imageSrc(story.image);
 const label=story.section||'News';
 const color=sectionInk[label]||'#2c4949';
 const frame=src?`<div class="frame"><img src="${esc(src)}" alt="${esc(story.title)}" loading="lazy" referrerpolicy="no-referrer" data-section="${esc(label)}" data-ink="${color}"></div>`:`<div class="frame"><div class="photo-fallback" style="background:${color}" role="img" aria-label="${esc(story.title)}"><span>${esc(label)}</span></div></div>`;
 return `<figure class="photo">${frame}<figcaption class="caption">${esc(credit)}</figcaption></figure>`;
}
function bindPhotos(root){root.querySelectorAll('img[data-section]').forEach(img=>{img.addEventListener('error',()=>{const fb=document.createElement('div');fb.className='photo-fallback';fb.setAttribute('role','img');fb.setAttribute('aria-label',img.alt);fb.style.background=img.dataset.ink||'#2c4949';fb.innerHTML=`<span>${esc(img.dataset.section||'')}</span>`;img.replaceWith(fb)})})}
function previewText(story,role){const flat=String(story.body).replace(/\s+/g,' ').trim();const limit=role==='lead'?420:170;if(flat.length<=limit)return esc(flat);let cut=flat.slice(0,limit);const sp=cut.lastIndexOf(' ');if(sp>70)cut=cut.slice(0,sp);return esc(cut.replace(/[,\s;:]+$/,''))+'…'}
function card(entry){const s=stories[entry.id];return `<article class="story-card ${entry.role}"><span class="eyebrow">${esc(s.tag)}</span><button class="headline" data-story="${esc(s.id)}">${esc(s.title)}</button><p class="deck">${esc(s.deck)}</p>${photoFigure(s)}<p class="preview">${previewText(s,entry.role)}</p><button class="continued" data-story="${esc(s.id)}">Continued</button></article>`}
function buildPages(mobile){const pack=mobile?1:2;const pages=[];for(const name of sectionOrder){const ids=edition.layout[name]||[];if(!ids.length)continue;pages.push({section:name,cards:[{id:ids[0],role:'lead'}]});const rest=ids.slice(1).map(id=>({id,role:'standard'}));for(let i=0;i<rest.length;i+=pack)pages.push({section:name,cards:rest.slice(i,i+pack)})}return pages}
let pages=[],view=0,mode='';
function renderPage(page,index){const num=index+1;return `<section class="leaf" aria-label="${esc(page.section)}, page ${num}"><div class="folio"><span>${esc(page.section.toUpperCase())}</span><span>${num}</span></div><div class="page-body">${page.cards.map(card).join('')}</div><div class="bottom"><span>${esc(edition.footer_date)}</span><span>${num}</span></div></section>`}
function blankPage(){return `<section class="leaf leaf-rest" aria-hidden="true"><div class="folio"><span>THE DRYDEN HERALD</span><span></span></div><div class="page-body"></div><div class="bottom"><span>${esc(edition.footer_date)}</span><span></span></div></section>`}
function step(){return mode==='mobile'?1:2}
function render(animate=false){
 const starts=new Map();pages.forEach((p,i)=>{if(!starts.has(p.section))starts.set(p.section,i)});
 const current=pages[view]?.section;
 document.querySelector('#sections').innerHTML=[...starts.entries()].map(([name,i])=>`<button data-page="${i}" ${name===current?'aria-current="page"':''}>${esc(name)}</button>`).join('');
 const end=Math.min(pages.length-1,view+step()-1);
 const leaves=[];for(let i=view;i<=end;i++)leaves.push(renderPage(pages[i],i));
 if(mode!=='mobile'&&leaves.length<2)leaves.push(blankPage());
 paper.innerHTML=leaves.join('');
 paper.classList.toggle('spread',mode!=='mobile');
 bindPhotos(paper);
 const nums=[];for(let i=view;i<=end;i++)nums.push(i+1);
 document.querySelector('#pageLabel').textContent=nums.length>1?`Pages ${nums[0]}–${nums[1]} of ${pages.length}`:`Page ${nums[0]} of ${pages.length}`;
 document.querySelector('#prev').disabled=view===0;
 document.querySelector('#next').disabled=end>=pages.length-1;
 document.querySelector('#dots').innerHTML=pages.map((p,i)=>`<button data-page="${i}" class="${i>=view&&i<=end?'active':''}" aria-label="Page ${i+1}, ${esc(p.section)}" ${i===view?'aria-current="page"':''}></button>`).join('');
 if(animate){paper.classList.remove('turn');void paper.offsetWidth;paper.classList.add('turn')}
}
function go(n){if(n>=0&&n<pages.length&&n!==view){view=n;render(true)}}
function turn(dir){go(view+dir*step())}
function applyLayout(animate=false){
 const next=window.matchMedia('(max-width: 800px)').matches?'mobile':'desktop';
 const section=pages[view]?.section;
 if(next!==mode){mode=next;pages=buildPages(mode==='mobile');const idx=section?pages.findIndex(p=>p.section===section):-1;view=idx<0?0:idx}
 render(animate);
}
function openStory(id){const s=stories[id];if(!s)return;document.querySelector('#readerBody').innerHTML=`${photoFigure(s)}<span class="eyebrow">${esc(s.tag)}</span><h2>${esc(s.title)}</h2><p class="deck">${esc(s.deck)}</p><p class="byline">${esc(s.date)} · Source summary</p><div class="article-body"><p>${bodyHtml(s.body)}</p></div>${source(s)}`;bindPhotos(reader);if(!reader.open)reader.showModal()}
function setTheme(t){if(!themes.includes(t))t='gazette';theme=t;document.body.className=`${t}${large?' large':''}`;document.querySelectorAll('[data-theme]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.theme===t)));put('ee-theme',t)}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.page!==undefined)go(+b.dataset.page);if(b.dataset.story!==undefined)openStory(b.dataset.story);if(b.dataset.theme)setTheme(b.dataset.theme);if(b.classList.contains('close'))b.closest('dialog').close()});
document.querySelector('#prev').onclick=()=>turn(-1);
document.querySelector('#next').onclick=()=>turn(1);
document.addEventListener('keydown',e=>{if(document.querySelector('dialog[open]')||['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName))return;if(e.key==='ArrowRight'){e.preventDefault();turn(1)}if(e.key==='ArrowLeft'){e.preventDefault();turn(-1)}});
let touchX,touchY;paper.addEventListener('touchstart',e=>{touchX=e.changedTouches[0].clientX;touchY=e.changedTouches[0].clientY},{passive:true});paper.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-touchX,dy=e.changedTouches[0].clientY-touchY;if(Math.abs(dx)>80&&Math.abs(dx)>Math.abs(dy)*1.5)turn(dx<0?1:-1)},{passive:true});
window.addEventListener('resize',()=>{const next=window.matchMedia('(max-width: 800px)').matches?'mobile':'desktop';if(next!==mode)applyLayout(false)});
setTheme(theme);applyLayout(false);
}
startEdition().catch(error=>{console.error(error);document.querySelector('#paper').textContent='The edition could not be loaded. Please refresh to try again.';document.querySelector('.pager').hidden=true;});
