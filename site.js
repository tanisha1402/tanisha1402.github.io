'use strict';
const $=s=>document.querySelector(s),root=document.documentElement,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
// Text is only ever set with textContent, so content can never run as code.
function el(tag,cls,text,...kids){const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;e.append(...kids.filter(Boolean));return e}
const safe=u=>/^(https?:\/\/|mailto:)/i.test(u||'')?u:'';
function link(label,url,cls){if(!safe(url))return null;const a=el('a',cls,label);a.href=url;a.rel='noopener noreferrer';if(!url.startsWith('mailto:'))a.target='_blank';return a}
$('#theme').onclick=()=>{const flip=()=>root.classList.toggle('light');
 document.startViewTransition&&!still?document.startViewTransition(flip):flip()};
if(matchMedia('(prefers-color-scheme:light)').matches)root.classList.add('light');

fetch('content.json',{cache:'no-cache'}).then(r=>r.json()).then(d=>{
 document.title=d.name;$('#brand').textContent=d.name;
 for(const k of ['accent'])root.style.setProperty('--'+k,d.colors[k]);
 const h=el('h1');h.setAttribute('aria-label',d.name);
 let k=0;d.name.split(' ').forEach(w=>{const s=el('span','word');s.setAttribute('aria-hidden','true');
  for(const ch of w){const l=el('span','ch',ch);l.style.animationDelay=k++*.045+'s';s.append(l)}h.append(s,' ')});
 const role=el('p','role');
 const mail='mailto:'+d.email;
 $('main').append(el('div','hero','',el('div','',null,h,role,el('p','intro',d.intro),el('p','meta',d.location),
  el('div','row','',link('Email me',mail,'btn main'),...d.links.map(l=>link(l.label,l.url,'btn')))),maze()));
 $('main').append(el('div','stats','',...d.stats.map(s=>el('div','','',el('b','',s.value),el('span','',s.label)))));
 d.sections.forEach((s,i)=>{
  const a=el('a','',s.title);a.href='#s'+i;$('#menu').append(a);
  const box=el('div',s.layout==='timeline'?'timeline':'cards','',...s.items.map(t=>el('article','rv','',el('h3','',t.title),t.subtitle&&el('p','sub',t.subtitle),t.meta&&el('p','meta',t.meta),t.text&&el('p','',t.text),
   t.tags.length&&el('ul','tags','',...t.tags.map(x=>el('li','',x)))||null,link('View',t.link,'btn'))));
  const sc=el('section','','',el('h2','',s.title),box);sc.id='s'+i;$('main').append(sc)});
 $('main').append(el('footer','','',el('h2','',"Let's work together"),link(d.email,mail,'btn main')));
 motion(d,role);extras(d)
}).catch(()=>$('main').textContent='Content could not be loaded. Please refresh.');

function motion(d,role){
 let r=0,n=0,dir=1;
 (function type(){const w=d.roles[r%d.roles.length]||'';if(still){role.textContent=w;return}
  n+=dir;role.textContent=w.slice(0,n);let wait=dir>0?70:35;
  if(n>=w.length){dir=-1;wait=1600}else if(n<=0){dir=1;r++}setTimeout(type,wait)})();
 count();
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target)}}),{threshold:.15});
 document.querySelectorAll('.rv').forEach(e=>io.observe(e));
 if(!still)document.querySelectorAll('.cards article').forEach(c=>{
  c.onpointermove=e=>{const b=c.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;c.style.setProperty('--x',x+'px');c.style.setProperty('--y',y+'px');c.style.transform=`perspective(700px) rotateX(${(.5-y/b.height)*7}deg) rotateY(${(x/b.width-.5)*7}deg)`};
  c.onpointerleave=()=>c.style.transform=''})
}
addEventListener('scroll',()=>$('#bar').style.transform=`scaleX(${scrollY/(root.scrollHeight-innerHeight||1)})`,{passive:true});

// Skills ticker, staggered cards, drawing lines, active menu link, magnetic button
function extras(d){
 const skills=d.sections.find(s=>s.title==='Skills');
 if(skills){const tags=skills.items.flatMap(t=>t.tags),half=()=>tags.map(t=>el('span','',t));
  const tk=el('div','ticker','',el('div','','',...half(),...half()));tk.setAttribute('aria-hidden','true');$('.stats').after(tk)}
 document.querySelectorAll('.cards').forEach(box=>[...box.children].forEach((card,i)=>{card.style.transitionDelay=i*.09+'s';
  card.addEventListener('transitionend',()=>card.style.transitionDelay='',{once:true})}));
 const seen=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&e.target.classList.add('on')),{threshold:.6});
 document.querySelectorAll('h2').forEach(h=>seen.observe(h));
 const links=[...document.querySelectorAll('#menu a')],secs=[...document.querySelectorAll('section')];
 function scrolled(){const mid=innerHeight*.6;
  document.querySelectorAll('.timeline').forEach(t=>{const b=t.getBoundingClientRect();t.style.setProperty('--p',Math.max(0,Math.min(1,(mid-b.top)/b.height)))});
  let now=-1;secs.forEach((s,i)=>{if(s.getBoundingClientRect().top<mid)now=i});links.forEach((a,i)=>a.classList.toggle('now',i===now))}
 addEventListener('scroll',scrolled,{passive:true});scrolled();
 if(!still)document.querySelectorAll('.btn.main').forEach(b=>{
  b.onpointermove=e=>{const r=b.getBoundingClientRect();b.style.translate=`${(e.clientX-r.left-r.width/2)*.25}px ${(e.clientY-r.top-r.height/2)*.4}px`};
  b.onpointerleave=()=>b.style.translate=''})
}

// Numbers count up once when the page opens
function count(){document.querySelectorAll('.stats b').forEach(b=>{const end=b.textContent,v=+end,dp=(end.split('.')[1]||'').length;
 if(still||!end||isNaN(v))return;const t0=performance.now();
 (function step(t){const p=Math.max(0,Math.min(1,(t-t0)/1300));b.textContent=p<1?(v*(1-(1-p)**3)).toFixed(dp):end;if(p<1)requestAnimationFrame(step)})(t0)})}

// Hero piece: breadth-first search on a grid the visitor can edit
function maze(){
 const N=15,S=20,start=N+1,goal=N*(N-1)-2,cv=el('canvas'),c=cv.getContext('2d');
 cv.width=cv.height=N*S*2;cv.setAttribute('role','img');cv.setAttribute('aria-label','Animated breadth-first search finding a shortest path on a grid');
 let wall,order,path,tick=0;
 const near=i=>[i%N?i-1:-1,i%N<N-1?i+1:-1,i-N,i+N].filter(j=>j>=0&&j<N*N);
 function solve(){const from=new Map([[start,null]]);order=[start];path=[];tick=0;
  for(let h=0;h<order.length&&!from.has(goal);h++)for(const j of near(order[h]))if(!wall.has(j)&&!from.has(j)){from.set(j,order[h]);order.push(j)}
  for(let i=from.has(goal)?goal:null;i!==null;i=from.get(i))path.unshift(i);
  note.textContent=path.length?`Shortest path: ${path.length-1} steps`:'No path. Remove a wall.'}
 function shuffle(){do{wall=new Set;for(let i=0;i<N*N;i++)if(i!==start&&i!==goal&&Math.random()<.24)wall.add(i);solve()}while(!path.length)}
 const note=el('p','note'),again=el('button','','New maze');again.onclick=shuffle;
 cv.onpointerdown=e=>{const b=cv.getBoundingClientRect(),i=Math.floor((e.clientY-b.top)/b.height*N)*N+Math.floor((e.clientX-b.left)/b.width*N);
  if(i<0||i>=N*N||i===start||i===goal)return;wall.has(i)?wall.delete(i):wall.add(i);solve()};
 function cell(i,color,alpha=1){c.globalAlpha=alpha;c.fillStyle=color;c.beginPath();c.roundRect((i%N)*S*2+3,(i/N|0)*S*2+3,S*2-6,S*2-6,8);c.fill()}
 function draw(){const css=getComputedStyle(root),v=n=>css.getPropertyValue(n);
  if(still)tick=1e6;else tick+=1.6;c.clearRect(0,0,cv.width,cv.height);
  for(let i=0;i<N*N;i++)cell(i,v(wall.has(i)?'--fg':'--line'),wall.has(i)?.8:.45);
  order.slice(0,tick).forEach(i=>cell(i,v('--second'),.55));
  path.slice(0,Math.max(0,tick-order.length)).forEach(i=>cell(i,v('--accent')));
  cell(start,v('--accent'));cell(goal,v('--accent'));requestAnimationFrame(draw)}
 shuffle();draw();
 return el('figure','maze','',cv,el('figcaption','','Breadth-first search, running live. Click squares to add or remove walls.'),note,again)}
