const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const D=s=>new Date(s+"T12:00:00");
const fmt=(s,o={month:"short",day:"numeric"})=>s?D(s).toLocaleDateString("en-US",o):"";
const num=p=>{const m=String(p||"").match(/\$([\d,.]+)/);return m?parseFloat(m[1].replace(/,/g,"")):null};
const SAVE="edit-saved-v1";let saved=new Set(JSON.parse(localStorage.getItem(SAVE)||"[]"));
const idOf=i=>(i.brand+"|"+i.name).toLowerCase();
const st={sec:null,q:"",cat:"All",verdict:"All",issue:"All",saved:false,sort:"new"};
const VCLS=v=>({"Buy":"buy","Buy if needed":"buy","Strong consider":"strong","Consider":"consider","Watch":"watch"}[v]||"pass");
const PAL={kids:["#e2552d","#2f5d50","#e9b949","#5b7fb5","#c4648a","#3d3a6e","#8a6a3f"],mens:["#1f2a44","#6b4a32","#5d7052","#6e2533","#3a3f47","#8a7a5c","#4a5a78"]};
let DATA,SEC,ISSUES=[],ALL=[];
const hash=s=>[...s].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7);
const tint=i=>PAL[st.sec][hash(i.brand+i.name)%PAL[st.sec].length];

function plate(i,cls=""){
  const fb=`<div class="tp" style="--sw:${tint(i)}"><b>${esc(i.brand)}</b><i>${esc(i.name)}</i></div>`;
  if(!i.image)return `<div class="pl ${cls}">${fb}</div>`;
  return `<div class="pl ${cls}" data-fb="${esc(fb)}"><img loading="lazy" src="${esc(i.image)}" alt="${esc(i.name)}" referrerpolicy="no-referrer" onerror="this.parentNode.innerHTML=this.parentNode.dataset.fb"></div>`;
}
const issueNo=d=>ISSUES.length-ISSUES.indexOf(d);
const byScore=(a,b)=>(!!b.image-!!a.image)||(b.score||0)-(a.score||0);

function renderSecs(){
  $("#secs").innerHTML=DATA.sections.map(s=>`<button class="${s.id===st.sec?"on":""}" data-sec="${s.id}">${s.id==="kids"?"Little Wardrobe":"For Him"}</button>`).join("");
  $("#savedN").textContent=saved.size;
}
function renderCover(){
  const open=SEC.items.filter(i=>i.status==="open"),pool=[...open].filter(i=>i.image).sort((a,b)=>b.added.localeCompare(a.added)||byScore(a,b));
  const lead=pool[0],side=pool.slice(1,3),latest=ISSUES[0];
  const kids=st.sec==="kids";
  const lines=kids?[`<b>${open.length}</b> pieces on the rack`,`Size focus 9 to 12 months`,`Winter color, everyday ease`]
                  :[`<b>${open.length}</b> live picks, ${SEC.items.length-open.length} passed`,`Soft tailoring, rich neutrals`,`One point of personality per outfit`];
  $("#top").innerHTML=`
   <div class="cv-art">${lead?`<button class="cv-lead" data-open="${esc(idOf(lead))}">${plate(lead)}</button>`:""}
     ${side.map((s,k)=>`<button class="cv-s cv-s${k}" data-open="${esc(idOf(s))}">${plate(s)}</button>`).join("")}</div>
   <div class="cv-type">
     <p class="cv-kick"><span>No. ${ISSUES.length}</span><span>${fmt(latest,{month:"long",year:"numeric"})}</span></p>
     <h1 class="cv-mast">The<br>Edit</h1>
     <p class="cv-for">${kids?"The Little Wardrobe":"For Him"}</p>
     <ul class="cv-lines">${lines.map(l=>`<li>${l}</li>`).join("")}
       ${lead?`<li class="cv-star"><span>On the cover</span><button data-open="${esc(idOf(lead))}">${esc(lead.brand)}, ${esc(lead.name)} <em>${esc(lead.price)}</em></button></li>`:""}</ul>
     <a class="cv-cta" href="#looks">${SEC.looks&&SEC.looks.length?"The looks":"This week's look"} <span>↓</span></a>
   </div>`;
  const brands=[...new Set(SEC.items.map(i=>i.brand))];
  const run=brands.map(b=>`<span>${esc(b)}</span><i>✦</i>`).join("");
  $("#ticker").innerHTML=run+run;
}
function pickLook(items){
  const sorted=[...items].sort((a,b)=>(a.status==="open"?0:1)-(b.status==="open"?0:1)||byScore(a,b));
  const out=[],cats=new Set();
  for(const i of sorted){if(out.length>=4)break;if(i.image&&!cats.has(i.category)){out.push(i);cats.add(i.category)}}
  for(const i of sorted){if(out.length>=4)break;if(!out.includes(i)&&i.image)out.push(i)}
  for(const i of sorted){if(out.length>=3)break;if(!out.includes(i))out.push(i)}
  return out;
}
const keyOf=k=>String(k).split("|").map(x=>x.trim()).join("|").toLowerCase();
function curatedLooks(){
  const idx=new Map(SEC.items.map(i=>[idOf(i),i]));
  return (SEC.looks||[]).map(l=>({note:l.note||"",p:(l.items||[]).map(k=>idx.get(keyOf(k))).filter(i=>i&&i.status==="open").slice(0,4)})).filter(l=>l.p.length>=2);
}
function lookCard(p,head,foot){
  const tot=p.reduce((a,i)=>a+(num(i.price)||0),0);
  return `<article class="look rv">
      <header>${head}</header>
      <div class="lk-grid n${p.length}">${p.map((i,k)=>`<button class="lk-p p${k} ${i.status!=="open"?"dim":""}" data-open="${esc(idOf(i))}">${plate(i)}<span class="lk-tag">${esc(i.brand)} <em>${esc(String(i.price).split(/[ (;,]/)[0])}</em></span></button>`).join("")}</div>
      <footer><span>${p.length} pieces${tot?`, about $${Math.round(tot).toLocaleString("en-US")}`:""}</span>${foot}</footer>
    </article>`;
}
function renderLooks(){
  const cur=curatedLooks();
  if(cur.length){
    $("#lookRail").innerHTML=cur.map((l,k)=>lookCard(l.p,`<span class="lk-no">Look ${String(k+1).padStart(2,"0")}</span><span class="lk-wk lk-note">${esc(l.note)}</span>`,"")).join("");
    return;
  }
  $("#lookRail").innerHTML=ISSUES.map(d=>{
    const its=SEC.items.filter(i=>i.added===d);if(!its.length)return"";
    return lookCard(pickLook(its),`<span class="lk-no">Look ${String(issueNo(d)).padStart(2,"0")}</span><span class="lk-wk">Week of ${fmt(d)}</span>`,`<button data-issue="${d}">All ${its.length} from this issue →</button>`)}).join("");
}
function renderTop(){
  const top=SEC.items.filter(i=>i.status==="open"&&i.score).sort(byScore).slice(0,5);
  if(top.length<3){$("#top5").innerHTML="";return}
  $("#top5").innerHTML=`<div class="sec-head rv"><p class="eyebrow">The Shortlist</p><h2>Five worth your money.</h2><p class="sub">Highest rated pieces still on the rack.</p></div>
   <ol class="t5">${top.map((i,k)=>`<li class="rv"><button data-open="${esc(idOf(i))}"><span class="t5-n">${k+1}</span>${plate(i)}<div class="t5-t"><p class="lbl">${esc(i.brand)} · ${esc(i.category)}</p><h3>${esc(i.name)}</h3><p class="t5-why">${esc(i.why)}</p><p class="lbl">${esc(i.price)} <span class="sc">${i.score}</span></p></div></button></li>`).join("")}</ol>`;
}
function renderRules(){
  if(!SEC.rules&&!SEC.palette){$("#rules").innerHTML=`<div class="note rv"><p class="eyebrow">Editor's note</p><blockquote>${esc(SEC.note||"")}</blockquote></div>`;return}
  $("#rules").innerHTML=`<div class="rules-in"><div class="rv"><p class="eyebrow">The Rules</p><blockquote>${esc(SEC.note||"")}</blockquote>
   ${SEC.palette?`<div class="pal">${SEC.palette.map(c=>`<span style="--c:${c}"></span>`).join("")}</div>`:""}</div>
   <ol class="rl">${(SEC.rules||[]).map(r=>{const [h,...t]=r.split(":");return `<li class="rv">${t.length?`<b>${esc(h)}</b>${esc(t.join(":"))}`:esc(r)}</li>`}).join("")}</ol></div>`;
}
function filtered(){
  const q=st.q.toLowerCase();
  return SEC.items.filter(i=>i.status==="open"||st.saved||st.issue!=="All")
   .filter(i=>st.cat==="All"||i.category===st.cat).filter(i=>st.verdict==="All"||i.verdict===st.verdict)
   .filter(i=>st.issue==="All"||i.added===st.issue).filter(i=>!st.saved||saved.has(idOf(i)))
   .filter(i=>!q||[i.name,i.brand,i.why,i.wear,i.category,i.verdict].join(" ").toLowerCase().includes(q))
   .sort((a,b)=>st.sort==="score"?(b.score||0)-(a.score||0):st.sort==="low"?(num(a.price)??1e9)-(num(b.price)??1e9):st.sort==="high"?(num(b.price)??0)-(num(a.price)??0):b.added.localeCompare(a.added)||byScore(a,b));
}
function tile(i,n,feat){
  const s=saved.has(idOf(i));
  return `<article class="tl ${feat?"feat":""} ${i.status!=="open"?"dim":""}" data-open="${esc(idOf(i))}" style="--d:${Math.min(n,10)*35}ms">
   ${plate(i)}<button class="hrt ${s?"on":""}" data-save="${esc(idOf(i))}" aria-label="Save">${s?"♥":"♡"}</button>
   <span class="vd ${VCLS(i.verdict)}">${esc(i.verdict||"")}</span>
   <div class="ov"><p>${esc(i.why)}</p><span>View piece →</span></div>
   <div class="cap"><p class="lbl">${esc(i.brand)}</p><h3>${esc(i.name)}</h3><p class="pr">${esc(i.price)}${i.score?` <span class="sc">${i.score}</span>`:""}</p></div></article>`;
}
function chips(el,vals,key,label=v=>v){el.innerHTML=vals.map(v=>`<button class="chip ${st[key]===v?"on":""}" data-k="${key}" data-v="${esc(v)}">${esc(label(v))}</button>`).join("")}
function renderRack(){
  const open=SEC.items.filter(i=>i.status==="open");
  chips($("#cats"),["All",...[...new Set(SEC.items.map(i=>i.category))].sort()],"cat",v=>v==="All"?"Every category":v);
  chips($("#verdicts"),["All",...["Buy","Buy if needed","Strong consider","Consider","Watch","Skip"].filter(v=>SEC.items.some(i=>i.verdict===v))],"verdict",v=>v==="All"?"Any verdict":v);
  $("#issue").innerHTML=`<option value="All">All issues</option>`+ISSUES.map(d=>`<option value="${d}" ${st.issue===d?"selected":""}>No. ${issueNo(d)} · ${fmt(d)}</option>`).join("");
  const list=filtered();window._list=list;
  $("#rackSub").textContent=`${SEC.items.length} pieces across ${ISSUES.length} issues since ${fmt(ISSUES[ISSUES.length-1],{month:"long",day:"numeric"})}. ${open.length} still on the rack.`;
  $("#grid").innerHTML=list.map((i,n)=>tile(i,n,i.image&&n%7===0&&!st.q)).join("");
  $("#empty").hidden=list.length>0;
  const passed=SEC.items.filter(i=>i.status!=="open");
  $("#passedWrap").hidden=!passed.length||st.issue!=="All"||st.saved;
  $("#passedSum").innerHTML=`Passed on or sold out <span>${passed.length}</span>`;
  $("#passed").innerHTML=passed.map((i,n)=>tile(i,n)).join("");
  $("#savedN").textContent=saved.size;
  document.querySelector(".nav-saved").classList.toggle("on",st.saved);
}
function renderAll(){
  SEC=DATA.sections.find(s=>s.id===st.sec);document.body.dataset.sec=st.sec;
  ISSUES=[...new Set(SEC.items.map(i=>i.added))].sort().reverse();
  document.querySelector('meta[name="theme-color"]').content=st.sec==="kids"?"#f3ebdf":"#121316";
  renderSecs();renderCover();renderLooks();renderTop();renderRules();renderRack();reveal();
  history.replaceState(null,"","#"+st.sec);
}
function drawer(i){
  if(!i)return;const s=saved.has(idOf(i));
  $("#drCard").innerHTML=`<button class="x" data-close aria-label="Close">×</button>${plate(i,"dr-pl")}
   <div class="dr-b"><p class="lbl">${esc(i.brand)} · ${esc(i.category)}</p><h2>${esc(i.name)}</h2>
   <div class="dr-row"><span class="pr big">${esc(i.price)}</span><span class="vd ${VCLS(i.verdict)} inline">${esc(i.verdict||"")}</span></div>
   ${i.score?`<div class="meter"><span style="width:${i.score*10}%"></span><b>${i.score}/10</b></div>`:""}
   <p class="dr-why">${esc(i.why)}</p>
   ${i.wear?`<div class="dr-wear"><p class="lbl">Wear it with</p><p>${esc(i.wear)}</p></div>`:""}
   <dl><dt>Picked</dt><dd>No. ${issueNo(i.added)}, ${fmt(i.added,{month:"long",day:"numeric"})}</dd>
   <dt>Stock</dt><dd>${esc(i.stock||"Not rechecked")}${i.checked?`, checked ${fmt(i.checked)}`:""}</dd>
   ${i.status!=="open"?`<dt>Status</dt><dd>${i.status==="gone"?"Sold out":"Passed on"}</dd>`:""}</dl>
   <div class="dr-acts">${i.link?`<a class="btn" href="${esc(i.link)}" target="_blank" rel="noopener">Shop at ${esc(i.brand)}</a>`:""}<button class="btn ghost" data-save="${esc(idOf(i))}">${s?"♥ Saved":"♡ Save"}</button></div></div>`;
  $("#drawer").hidden=false;document.body.classList.add("lock");
  requestAnimationFrame(()=>$("#drawer").classList.add("open"));
}
function close(){$("#drawer").classList.remove("open");document.body.classList.remove("lock");setTimeout(()=>$("#drawer").hidden=true,250)}
let io;function reveal(){io?.disconnect();io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{rootMargin:"0px 0px -8% 0px"});$$(".rv").forEach(el=>io.observe(el))}
document.addEventListener("click",e=>{
  const t=e.target.closest("[data-save],[data-sec],[data-k],[data-issue],[data-open],[data-close],[data-reset]");if(!t)return;
  if(t.dataset.save){e.stopPropagation();const k=t.dataset.save;saved.has(k)?saved.delete(k):saved.add(k);localStorage.setItem(SAVE,JSON.stringify([...saved]));const op=!$("#drawer").hidden;renderRack();if(op)drawer(ALL.find(i=>idOf(i)===k));return}
  if(t.dataset.sec){st.sec=t.dataset.sec;Object.assign(st,{cat:"All",verdict:"All",issue:"All",saved:false,q:""});$("#q").value="";renderAll();window.scrollTo({top:0});return}
  if(t.dataset.k){const k=t.dataset.k;st[k]=k==="saved"?!st.saved:t.dataset.v;renderRack();if(k==="saved")$("#rack").scrollIntoView({behavior:"smooth"});return}
  if(t.dataset.issue){st.issue=t.dataset.issue;renderRack();$("#rack").scrollIntoView({behavior:"smooth"});return}
  if(t.hasAttribute("data-reset")){Object.assign(st,{cat:"All",verdict:"All",issue:"All",saved:false,q:""});$("#q").value="";renderRack();return}
  if(t.hasAttribute("data-close")){close();return}
  if(t.dataset.open){e.preventDefault();drawer(ALL.find(i=>idOf(i)===t.dataset.open))}
});
document.addEventListener("keydown",e=>{if(e.key==="Escape")close()});
$("#q").addEventListener("input",e=>{st.q=e.target.value;renderRack()});
$("#issue").addEventListener("change",e=>{st.issue=e.target.value;renderRack()});
$("#sort").addEventListener("change",e=>{st.sort=e.target.value;renderRack()});
addEventListener("scroll",()=>$("#nav").classList.toggle("solid",scrollY>window.innerHeight*.6),{passive:true});
fetch("data.json",{cache:"no-store"}).then(r=>r.json()).then(d=>{
  DATA=d;ALL=d.sections.flatMap(s=>s.items);
  st.sec=d.sections.some(s=>s.id===location.hash.slice(1))?location.hash.slice(1):d.sections[0].id;
  $("#updated").textContent=fmt(d.updated,{month:"long",day:"numeric",year:"numeric"});
  renderAll();
});
