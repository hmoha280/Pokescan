const cards = {
  pokemon: [
    {name:"Dracaufeu-ex",set:"Flammes Fantasmagoriques · FR",price:42.50,change:-18.4,icon:"🔥"},
    {name:"Pikachu-ex",set:"Écarlate & Violet · FR",price:28.90,change:-12.1,icon:"⚡"},
    {name:"Mewtwo VSTAR",set:"Zénith Suprême · FR",price:19.80,change:-8.7,icon:"🔮"},
    {name:"Évoli illustration rare",set:"Évolutions Prismatiques · FR",price:14.20,change:-5.2,icon:"✨"},
    {name:"Gardevoir-ex",set:"Écarlate & Violet · FR",price:8.60,change:3.4,icon:"💎"},
    {name:"Rayquaza VMAX",set:"Évolution Céleste · EN",price:67.00,change:6.8,icon:"🐉"}
  ],
  riftbound: [
    {name:"Jinx — Loose Cannon",set:"Origins · EN",price:18.50,change:-15.2,icon:"💥"},
    {name:"Ahri — Nine-Tailed Fox",set:"Origins · EN",price:22.00,change:-9.6,icon:"🦊"},
    {name:"Master Yi — Wuju Bladesman",set:"Origins · EN",price:7.90,change:-6.1,icon:"⚔️"},
    {name:"Lux — Lady of Luminosity",set:"Origins · EN",price:11.40,change:-3.8,icon:"✨"},
    {name:"Viktor — Herald of the Arcane",set:"Origins · EN",price:16.80,change:2.6,icon:"🔷"},
    {name:"Lee Sin — Blind Monk",set:"Origins · EN",price:25.00,change:5.7,icon:"🐉"}
  ]
};
const pools = {
  pokemon:[["Pikachu","⚡","Commune"],["Salamèche","🔥","Commune"],["Bulbizarre","🌿","Commune"],["Carapuce","💧","Commune"],["Évoli","✨","Peu commune"],["Dracaufeu","🐉","Rare"],["Mew","🔮","Rare"],["Ronflex","🌙","Peu commune"],["Lucario","🥊","Rare"],["Miraidon","⚡","Rare"]],
  riftbound:[["Jinx","💥","Commune"],["Ahri","🦊","Commune"],["Lux","✨","Peu commune"],["Yasuo","🌪️","Rare"],["Vi","🥊","Commune"],["Teemo","🍄","Peu commune"],["Jhin","🎭","Rare"],["Ekko","⏳","Rare"],["Garen","🛡️","Commune"],["Thresh","👻","Rare"]]
};
let game="pokemon", collection=[], watchlist=new Set([0,1,2]);
const $=s=>document.querySelector(s);
const money=n=>n.toFixed(2).replace(".",",")+" €";
function renderMarket(){
  let list=cards[game].map((c,i)=>({...c,index:i}));
  const query=$("#search").value.trim().toLowerCase();
  list=list.filter(c=>(c.name+" "+c.set).toLowerCase().includes(query));
  const sort=$("#sort").value;
  if(sort==="drop") list.sort((a,b)=>a.change-b.change);
  if(sort==="price") list.sort((a,b)=>a.price-b.price);
  if(sort==="name") list.sort((a,b)=>a.name.localeCompare(b.name));
  $("#marketRows").innerHTML=list.map(c=>`<tr>
    <td><div class="card-title"><span class="card-icon">${c.icon}</span><span>${c.name}<span class="card-meta">${c.set}</span></span></div></td>
    <td><b>${money(c.price)}</b></td><td class="trend ${c.change<0?"down":"up"}">${c.change>0?"+":""}${c.change.toFixed(1).replace(".",",")}%</td>
    <td class="${c.change<0?"down":"up"}">${c.change<0?"↓ En baisse":"↑ En hausse"}</td>
    <td><button class="small-button" data-watch="${c.index}">${watchlist.has(c.index)?"Suivi ✓":"+ Suivre"}</button></td></tr>`).join("");
  $("#statCount").textContent=String(watchlist.size).padStart(2,"0");
  $("#statDown").textContent=String(cards[game].filter(c=>c.change<0).length).padStart(2,"0");
  renderWatchlist();
}
function renderWatchlist(){
  const items=[...watchlist].filter(i=>cards[game][i]!==undefined);
  $("#watchlist").innerHTML=items.length?items.map(i=>{const c=cards[game][i];return `<div class="watch-item"><span><b>${c.name}</b><small>${money(c.price)} · 30 jours</small></span><strong class="${c.change<0?"down":"up"}">${c.change>0?"+":""}${c.change}%</strong></div>`}).join(""):'<p class="empty-state">Aucune carte suivie pour ce jeu.</p>';
}
function notify(message){$("#toast").textContent=message;$("#toast").style.display="block";clearTimeout(notify.timer);notify.timer=setTimeout(()=>$("#toast").style.display="none",1800)}
function showPage(name){
  document.querySelectorAll(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.page===name));
  document.querySelectorAll(".page").forEach(p=>p.classList.toggle("hidden",p.id!=="page-"+name));
}
document.querySelectorAll(".nav-link").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.page)));
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.go)));
document.querySelectorAll(".game-tab").forEach(b=>b.addEventListener("click",()=>{
  document.querySelectorAll(".game-tab").forEach(x=>x.classList.toggle("active",x===b));
  game=b.dataset.game;$("#packGame").textContent=game==="pokemon"?"POKÉMON":"RIFTBOUND";renderMarket();
}));
$("#search").addEventListener("input",renderMarket);
$("#sort").addEventListener("change",renderMarket);
$("#marketRows").addEventListener("click",e=>{
  const button=e.target.closest("[data-watch]");if(!button)return;
  const i=Number(button.dataset.watch);watchlist.has(i)?watchlist.delete(i):watchlist.add(i);
  renderMarket();notify("Watchlist mise à jour");
});
function cardMarkup(c){return `<article class="pull-card"><div class="pull-art">${c.icon}</div><b>${c.name}</b><small>${c.game==="pokemon"?"Pokémon":"Riftbound"} · ${c.rarity}</small></article>`}
function renderCollection(){
  $("#collectionGrid").innerHTML=collection.map(cardMarkup).join("");
  $("#collectionEmpty").classList.toggle("hidden",collection.length>0);
  $("#collectionCount").textContent=collection.length+" carte"+(collection.length>1?"s":"");
}
$("#openPack").addEventListener("click",()=>{
  const pool=pools[game];
  const pulls=Array.from({length:5},()=>{const c=pool[Math.floor(Math.random()*pool.length)];return {name:c[0],icon:c[1],rarity:c[2],game};});
  collection.push(...pulls);
  $("#pulls").innerHTML=pulls.map(cardMarkup).join("");
  $("#pullCountLabel").textContent="5 cartes";
  $("#packHint").classList.add("hidden");
  renderCollection();notify("Booster virtuel ouvert !");
});
renderMarket();renderCollection();
