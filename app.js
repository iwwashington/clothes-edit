const order = {open: 0, pass: 1, gone: 2};
function esc(s){return String(s||"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));}
function fmt(d){if(!d)return "";const t=new Date(d+"T12:00:00");return t.toLocaleDateString("en-US",{month:"short",day:"numeric"});}
function card(i){
  const link = i.link ? `<a class="shop" href="${esc(i.link)}" target="_blank" rel="noopener">Shop</a>` : "";
  return `<article class="item ${esc(i.status)}">
    <div class="top"><span class="cat">${esc(i.category)}</span><span class="verdict">${esc(i.verdict)}</span></div>
    <h3>${esc(i.name)}</h3>
    <p class="brand">${esc(i.brand)} · <strong>${esc(i.price)}</strong></p>
    <p>${esc(i.why)}</p>
    ${i.wear ? `<p class="wear"><em>Wear it:</em> ${esc(i.wear)}</p>` : ""}
    ${i.stock ? `<p class="stock">${esc(i.stock)}${i.checked ? ` · checked ${fmt(i.checked)}` : ""}</p>` : ""}
    <div class="foot"><span>Added ${fmt(i.added)}</span>${link}</div>
  </article>`;
}
function render(data, id){
  const s = data.sections.find(x=>x.id===id) || data.sections[0];
  document.querySelectorAll("#tabs button").forEach(b=>b.classList.toggle("on", b.dataset.id===s.id));
  const items = [...s.items].sort((a,b)=>(order[a.status]-order[b.status]) || b.added.localeCompare(a.added));
  const rules = s.rules ? `<ul class="rules">${s.rules.map(r=>`<li>${esc(r)}</li>`).join("")}</ul>` : "";
  document.getElementById("app").innerHTML =
    `<p class="note">${esc(s.note)}</p>${rules}<div class="grid">${items.map(card).join("")}</div>`;
  history.replaceState(null,"","#"+s.id);
}
fetch("data.json",{cache:"no-store"}).then(r=>r.json()).then(data=>{
  document.getElementById("updated").textContent = fmt(data.updated);
  document.getElementById("tabs").innerHTML = data.sections.map(s=>`<button data-id="${esc(s.id)}">${esc(s.title)}</button>`).join("");
  document.querySelectorAll("#tabs button").forEach(b=>b.onclick=()=>render(data,b.dataset.id));
  render(data, location.hash.slice(1));
});
