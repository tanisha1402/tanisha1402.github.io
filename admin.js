'use strict';
// Refuse to run inside another site's frame (clickjacking)
if(window.top!==window.self){document.body.replaceChildren();throw Error('Framing blocked')}
const $=s=>document.querySelector(s);
let token='',data,sha,cfg,dirty=false,idle;
const say=t=>$('#status').textContent=t;
function el(tag,text,...kids){const e=document.createElement(tag);if(text)e.textContent=text;e.append(...kids);return e}
// Guess the repository from the Pages address
if(location.hostname.endsWith('.github.io')){const o=location.hostname.split('.')[0],p=location.pathname.split('/').filter(Boolean);$('#owner').value=o;$('#repo').value=p.length>1?p[0]:o+'.github.io'}

async function api(path,opt={}){
 const r=await fetch(`https://api.github.com/repos/${cfg.owner}/${cfg.repo}${path}`,{cache:'no-store',...opt,headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json'}});
 if(!r.ok)throw Error({401:'The token is wrong or expired.',403:'The token lacks "Contents: Read and write" permission.',404:'Repository or file not found. Check the names and token access.',409:'The file changed elsewhere. Sign in again.'}[r.status]||'GitHub error '+r.status);
 return r.json()}
const b64=bytes=>{let s='';for(const b of bytes)s+=String.fromCharCode(b);return btoa(s)};
const put=(file,content,old)=>api('/contents/'+file,{method:'PUT',body:JSON.stringify({message:'Update '+file,content,sha:old,branch:cfg.branch})});
const get=file=>api(`/contents/${file}?ref=${encodeURIComponent(cfg.branch)}`);

$('#go').onclick=async()=>{
 cfg={owner:$('#owner').value.trim(),repo:$('#repo').value.trim(),branch:$('#branch').value.trim()};
 token=$('#token').value.trim();$('#token').value='';say('Signing in…');
 try{if(!token.startsWith('github_pat_'))throw Error('Use a fine-grained token (it starts with github_pat_).');
  if(![cfg.owner,cfg.repo].every(v=>/^[\w.-]+$/.test(v)))throw Error('Check the username and repository name.');
  const f=await get('content.json');sha=f.sha;
  data=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(f.content.replace(/\s/g,'')),c=>c.charCodeAt(0))));
  $('#login').hidden=true;$('#panel').hidden=false;render();say('Signed in.');touch()
 }catch(e){token='';say(e.message)}};

// Blank shapes used by the "Add" buttons
const blank={roles:'',tags:'',stats:{value:'',label:''},links:{label:'',url:''},sections:{title:'New section',layout:'cards',items:[]},items:{title:'New item',subtitle:'',meta:'',text:'',link:'',tags:[]}};
const changed=()=>{dirty=true;say('You have unpublished changes.')};
function button(text,fn){const b=el('button',text);b.type='button';b.onclick=fn;return b}
const open=new WeakSet();
function field(obj,key,label){
 const v=obj[key];
 if(Array.isArray(v)){const set=el('fieldset','',el('legend',label));
  v.forEach((item,i)=>{
   const move=d=>{const j=i+d;if(j<0||j>=v.length)return;[v[i],v[j]]=[v[j],v[i]];changed();render()};
   const tools=el('div','',button('Move up',()=>move(-1)),button('Move down',()=>move(1)),button('Remove',()=>{v.splice(i,1);changed();render()}));tools.className='row';
   const body=field(v,i,typeof item==='string'?'':'');
   if(typeof item==='string')set.append(body,tools);
   else{const d=el('details','',el('summary',item.title||item.label||'Entry '+(i+1)),body,tools);d.open=open.has(item);d.ontoggle=()=>d.open?open.add(item):open.delete(item);set.append(d)}});
  set.append(button('Add to '+label,()=>{const n=structuredClone(blank[key]);v.push(n);if(typeof n==='object')open.add(n);changed();render()}));return set}
 if(v&&typeof v==='object'){const box=el(label?'fieldset':'div');if(label)box.append(el('legend',label));for(const k in v)box.append(field(v,k,k));return box}
 let i;
 if(key==='layout'){i=el('select','',el('option','cards'),el('option','timeline'))}
 else if(key==='intro'||key==='text'){i=el('textarea');i.rows=4}
 else{i=el('input');if(key==='accent')i.type='color'}
 i.value=v;i.oninput=()=>{obj[key]=i.value;changed()};
 return el('label',label,i)}
function render(){$('#form').replaceChildren(field({data},'data',''))}

$('#save').onclick=async()=>{const s=$('#save');s.disabled=true;say('Publishing…');
 try{const r=await put('content.json',b64(new TextEncoder().encode(JSON.stringify(data,null,1))),sha);
  sha=r.content.sha;dirty=false;say('Published. The live site updates in a minute or two.')
 }catch(e){say(e.message)}s.disabled=false};

function signOut(msg){token='';data=null;dirty=false;$('#form').replaceChildren();$('#panel').hidden=true;$('#login').hidden=false;say(msg)}
$('#out').onclick=()=>{if(!dirty||confirm('Discard unpublished changes?'))signOut('Signed out.')};
function touch(){clearTimeout(idle);idle=setTimeout(()=>token&&signOut('Signed out after 10 minutes of inactivity.'),6e5)}
// Drop the token when the page is left, including Back/Forward cache
addEventListener('pagehide',()=>signOut(''));
addEventListener('input',touch);addEventListener('click',touch);
addEventListener('beforeunload',e=>{if(dirty)e.preventDefault()});
