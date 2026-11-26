const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const fmt=d=>d?new Date(d+"T12:00:00").toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"}):"";
const price=p=>{const m=String(p||"").match(/\$([\d,.]+)/);return m?parseFloat(m[1].replace(/,/g,"")):null};
const SAVE="edit-saved-v1"; let saved=new Set(JSON.parse(localStorage.getItem(SAVE)||"[]"));
const idOf=i=>(i.brand+"|"+i.name).toLowerCase();
const st={tab:null,q:"",cat:"All",verdict:"All",saved:false,sort:"new"};
const vClass=v=>({"Buy":"buy","Buy if needed":"buy","Strong consider":"strong","Consider":"consider","Watch":"watch"}[v]||"pass");
let DATA;

function photo(i,cls=""){
  const init=esc((i.brand||"").slice(0,1));
  const fb=`<div class="ph-fb" style="--sw:${esc(i.swatch||"#d9d2c5")}"><span>${init}</span><em>${esc(i.brand)}</em></div>`;
  return i.image?`<div class="ph ${cls}"><img loading="lazy" src="${esc(i.image)}" alt="${esc(i.name)}" onerror="this.parentNode.innerHTML=this.parentNode.dataset.fb" referrerpolicy="no-referrer"></div>`.replace('class="ph','data-fb=\''+fb.replace(/'/g,"&#39;")+'\' class="ph'):`<div class="ph ${cls}">${fb}</div>`;
}
function card(i,n){
  const s=saved.has(idOf(i));
  return `<article class="card ${i.status!=="open"?"dim":""}" data-i="${n}" style="--d:${Math.min(n,12)*40}ms">
    ${photo(i)}
    <button class="heart ${s?"on":""}" data-save="${esc(idOf(i))}" aria-label="Save">${s?"♥":"♡"}</button>
    <span class="stamp ${vClass(i.verdict)}">${esc(i.verdict)}</span>
    <div class="meta"><p class="brand">${esc(i.brand)}</p><h3>${esc(i.name)}</h3>
    <p class="price">${esc(i.price)}${i.score?` <span class="score">${i.score}</span>`:""}</p></div>
  </article>`;
}
function filtered(sec){
  const q=st.q.toLowerCase();
  return sec.items.filter(i=>i.status==="open"||st.saved)
   .filter(i=>st.cat==="All"||i.category===st.cat)
   .filter(i=>st.verdict==="All"||i.verdict===st.verdict)
   .filter(i=>!st.saved||saved.has(idOf(i)))
   .filter(i=>!q||[i.name,i.brand,i.why,i.wear,i.category].join(" ").toLowerCase().includes(q))
   .sort((a,b)=>st.sort==="score"?(b.score||0)-(a.score||0):st.sort==="low"?(price(a.price)??1e9)-(price(b.price)??1e9):st.sort==="high"?(price(b.price)??0)-(price(a.price)??0):b.added.localeCompare(a.added)||(!!b.image-!!a.image));
}
function chips(el,vals,key){
  el.innerHTML=vals.map(v=>`<button class="chip ${st[key]===v?"on":""}" data-k="${key}" data-v="${esc(v)}">${esc(v)}</button>`).join("");
}
function render(){
  const sec=DATA.sections.find(s=>s.id===st.tab);
  document.body.dataset.sec=sec.id;
  $("#tabs").innerHTML=DATA.sections.map(s=>`<button class="${s.id===sec.id?"on":""}" data-tab="${s.id}">${esc(s.title)}<sup>${s.items.filter(i=>i.status==="open").length}</sup></button>`).join("");
  const open=sec.items.filter(i=>i.status==="open");
  const top=[...open].filter(i=>i.image).sort((a,b)=>b.added.localeCompare(a.added)||(b.score||0)-(a.score||0))[0];
  $("#hero").innerHTML=top?`<div class="hero-ph">${photo(top,"big")}</div><div class="hero-txt"><p class="kicker">Latest top pick · ${fmt(top.added)}</p><h2>${esc(top.name)}</h2><p class="brand">${esc(top.brand)} · ${esc(top.price)}</p><p class="why">${esc(top.why)}</p>${top.wear?`<p class="wear"><b>Wear it</b> ${esc(top.wear)}</p>`:""}<div class="cta">${top.link?`<a class="btn" href="${esc(top.link)}" target="_blank" rel="noopener">Shop it</a>`:""}<button class="btn ghost" data-open="${esc(idOf(top))}">Details</button></div></div>`:"";
  $("#dna").innerHTML=(sec.note||sec.rules||sec.palette)?`<p class="note">${esc(sec.note||"")}</p>${sec.palette?`<div class="palette">${sec.palette.map(c=>`<span style="background:${c}"></span>`).join("")}</div>`:""}${sec.rules?`<ul>${sec.rules.map(r=>`<li>${esc(r)}</li>`).join("")}</ul>`:""}`:"";
  chips($("#cats"),["All",...new Set(open.map(i=>i.category))].sort((a,b)=>a==="All"?-1:b==="All"?1:a.localeCompare(b)),"cat");
  chips($("#verdicts"),["All",...["Buy","Buy if needed","Strong consider","Consider","Watch"].filter(v=>open.some(i=>i.verdict===v))],"verdict");
  const list=filtered(sec); window._list=list;
  $("#grid").innerHTML=list.map(card).join(""); $("#empty").hidden=list.length>0;
  const passed=sec.items.filter(i=>i.status!=="open"); window._passed=passed;
  $("#passedWrap").hidden=!passed.length; $("#passedSum").textContent=`Passed on or sold out (${passed.length})`;
  $("#passed").innerHTML=passed.map((i,n)=>card(i,n).replace('data-i=','data-p=')).join("");
  $("#savedN").textContent=saved.size; $("#savedBtn").setAttribute("aria-pressed",st.saved);
  $("#count").textContent=`${DATA.sections.reduce((a,s)=>a+s.items.length,0)} pieces on file`;
  history.replaceState(null,"","#"+sec.id);
}
function sheet(i){
  const s=saved.has(idOf(i));
  $("#sheetCard").innerHTML=`<button class="x" data-close aria-label="Close">×</button>${photo(i,"big")}<div class="sheet-body">
   <span class="stamp ${vClass(i.verdict)} inline">${esc(i.verdict)}</span><p class="brand">${esc(i.brand)} · ${esc(i.category)}</p><h2>${esc(i.name)}</h2>
   <p class="price big">${esc(i.price)}${i.score?` <span class="score">${i.score}/10</span>`:""}</p>
   <p>${esc(i.why)}</p>${i.wear?`<p class="wear"><b>Wear it</b> ${esc(i.wear)}</p>`:""}
   ${i.stock?`<p class="small">${esc(i.stock)}${i.checked?` · checked ${fmt(i.checked)}`:""}</p>`:`<p class="small">Price and stock not rechecked since it was picked.</p>`}
   <p class="small">First picked ${fmt(i.added)}${i.shown&&i.shown.length>1?` · shown in ${i.shown.length} editions`:""}</p>
   <div class="cta">${i.link?`<a class="btn" href="${esc(i.link)}" target="_blank" rel="noopener">Shop at ${esc(i.brand)}</a>`:""}<button class="btn ghost" data-save="${esc(idOf(i))}">${s?"♥ Saved":"♡ Save"}</button></div></div>`;
  $("#sheet").hidden=false; document.body.classList.add("lock");
}
document.addEventListener("click",e=>{
  const t=e.target.closest("[data-tab],[data-k],[data-save],[data-open],[data-close],.card,#savedBtn");
  if(!t)return;
  if(t.dataset.tab){st.tab=t.dataset.tab;st.cat="All";st.verdict="All";render();window.scrollTo({top:0,behavior:"smooth"});return}
  if(t.dataset.k){st[t.dataset.k]=t.dataset.v;render();return}
  if(t.dataset.save){const k=t.dataset.save;saved.has(k)?saved.delete(k):saved.add(k);localStorage.setItem(SAVE,JSON.stringify([...saved]));const open=!$("#sheet").hidden;render();if(open){const all=DATA.sections.flatMap(s=>s.items);sheet(all.find(i=>idOf(i)===k))}return}
  if(t.hasAttribute("data-close")){$("#sheet").hidden=true;document.body.classList.remove("lock");return}
  if(t.dataset.open){sheet(DATA.sections.flatMap(s=>s.items).find(i=>idOf(i)===t.dataset.open));return}
  if(t.id==="savedBtn"){st.saved=!st.saved;render();return}
  if(t.classList.contains("card")){sheet(t.dataset.i!==undefined?window._list[+t.dataset.i]:window._passed[+t.dataset.p])}
});
document.addEventListener("keydown",e=>{if(e.key==="Escape"){$("#sheet").hidden=true;document.body.classList.remove("lock")}});
$("#q").addEventListener("input",e=>{st.q=e.target.value;render()});
$("#sort").addEventListener("change",e=>{st.sort=e.target.value;render()});
fetch("data.json",{cache:"no-store"}).then(r=>r.json()).then(d=>{
  DATA=d; st.tab=d.sections.some(s=>s.id===location.hash.slice(1))?location.hash.slice(1):d.sections[0].id;
  $("#updated").textContent=fmt(d.updated); $("#issue").textContent="Updated "+fmt(d.updated);
  render();
});
