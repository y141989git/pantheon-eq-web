(() => {
 const card=document.getElementById("personal-news");if(!card)return;
 const list=document.getElementById("news-items"),status=document.getElementById("news-status"),button=document.getElementById("news-refresh");
 const labels={energy:"Нефть · Газ",lng:"СПГ",oilgas:"Нефть и газ","china-russia":"Россия · Китай","china-kazakhstan":"Казахстан · Китай",tech:"Технологии"};
 const icons={energy:"🛢️",lng:"🚢",oilgas:"🛢️","china-russia":"🇷🇺 🇨🇳","china-kazakhstan":"🇰🇿 🇨🇳",tech:"💡"};

 let busy=false;
 async function load(){
 if(busy)return;busy=true;button.disabled=true;
 try{
 const r=await fetch("news.json?t="+Date.now(),{cache:"no-store",signal:AbortSignal.timeout(10000)});if(!r.ok)throw Error();
 const d=await r.json();if(!Array.isArray(d.items)||!d.items.length)throw Error();
 const frag=document.createDocumentFragment();
 let legacyEnergy=0;
 for(const item of d.items){
 if(item.category==="energy" && ++legacyEnergy>2)continue;
 if(!/^https:\/\//.test(item.url))continue;
 const a=document.createElement("a");a.className="news-row";a.href="https://chatgpt.com/?q="+encodeURIComponent(["Изучи эту новость и найди актуальную информацию в интернете. Дай содержательный разбор на русском языке (200–300 слов), ключевые факты и цифры, причины, последствия и влияние на отрасль. Отдели факты от прогнозов. Давай обсудим новость.","Заголовок: "+item.title,"Источник: "+(item.source||""),"Дата: "+(item.published||""),"Ссылка: "+item.url,item.excerpt?"Анонс: "+item.excerpt:""].filter(Boolean).join("\n"));a.target="_blank";a.rel="noopener noreferrer";
 const body=document.createElement("div"),meta=document.createElement("small"),title=document.createElement("strong"),thumb=document.createElement("span");
 meta.textContent=[labels[item.category],item.source,item.published?new Date(item.published).toLocaleString("ru-RU",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}):""].filter(Boolean).join(" · ");
 title.textContent=item.title;body.append(meta,title);thumb.className="news-thumb";thumb.textContent="GPT ↗";
 
 a.append(body,thumb);frag.append(a);
 }
 list.replaceChildren(frag);status.textContent="Подборка: "+new Date(d.updated).toLocaleString("ru-RU");
 }catch{status.textContent="Подборка пока недоступна. Попробуй позже.";}finally{busy=false;button.disabled=false;}
 }
 button.onclick=load;load();setInterval(load,6*60*60*1000);
 document.addEventListener("visibilitychange",()=>{if(!document.hidden)load();});
})();
