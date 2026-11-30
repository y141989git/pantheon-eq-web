(() => {
 const card=document.getElementById("personal-news");if(!card)return;
 const list=document.getElementById("news-items"),status=document.getElementById("news-status"),button=document.getElementById("news-refresh");
 const labels={energy:"Нефть · Газ",lng:"СПГ",oilgas:"Нефть и газ","china-russia":"Россия · Китай","china-kazakhstan":"Казахстан · Китай",tech:"Технологии"};
 const icons={energy:"🛢️",lng:"🚢",oilgas:"🛢️","china-russia":"🇷🇺 🇨🇳","china-kazakhstan":"🇰🇿 🇨🇳",tech:"💡"};

 const dialog=document.createElement("dialog");
 dialog.className="news-reader";
 dialog.setAttribute("aria-labelledby","news-reader-title");
 const bar=document.createElement("header"),back=document.createElement("button"),heading=document.createElement("h2"),info=document.createElement("small"),article=document.createElement("div"),original=document.createElement("a");
 back.type="button";back.textContent="← Назад";heading.id="news-reader-title";article.className="news-reader-text";original.textContent="Открыть оригинал ↗";original.target="_blank";original.rel="noopener noreferrer";
 bar.append(back);dialog.append(bar,info,heading,article,original);document.body.append(dialog);
 let opener=null,ownsHistory=false;
 function closeReader(){if(dialog.open)dialog.close();}
 function goBack(){if(ownsHistory&&history.state?.eqNewsReader){history.back();}else closeReader();}
 back.onclick=goBack;
 dialog.addEventListener("cancel",e=>{e.preventDefault();goBack();});
 window.addEventListener("popstate",()=>{if(dialog.open&&!history.state?.eqNewsReader)closeReader();});
 dialog.addEventListener("close",()=>{ownsHistory=false;document.documentElement.classList.remove("news-reader-open");opener?.focus({preventScroll:true});});
 function read(item,link){
 opener=link;heading.textContent=item.title;info.textContent=[labels[item.category],item.source,item.published?new Date(item.published).toLocaleDateString("ru-RU"):""].filter(Boolean).join(" · ");
 article.replaceChildren();
 const excerpt=String(item.excerpt||"").trim();
 const p=document.createElement("p");p.textContent=excerpt||"Издатель не предоставил текстовый анонс. Полная статья доступна по ссылке ниже.";article.append(p);
 if(excerpt){const note=document.createElement("small");note.textContent="Анонс статьи. Полный материал — у издателя.";article.append(note);}
 original.href=item.url;dialog.showModal();document.documentElement.classList.add("news-reader-open");dialog.scrollTop=0;
 try{history.pushState({...history.state,eqNewsReader:true},"");ownsHistory=true;}catch{ownsHistory=false;}
 }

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
 const a=document.createElement("a");a.className="news-row";a.href=item.url;a.target="_blank";a.rel="noopener noreferrer";
 const body=document.createElement("div"),meta=document.createElement("small"),title=document.createElement("strong"),thumb=document.createElement("span");
 meta.textContent=[labels[item.category],item.source,item.published?new Date(item.published).toLocaleString("ru-RU",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}):""].filter(Boolean).join(" · ");
 title.textContent=item.title;body.append(meta,title);thumb.className="news-thumb";thumb.textContent=icons[item.category]||"📰";
 if(/^https:\/\//.test(item.image||"")){const img=document.createElement("img");img.src=item.image;img.alt="";img.loading="lazy";img.referrerPolicy="no-referrer";img.onload=()=>thumb.replaceChildren(img);}
 a.addEventListener("click",e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();read(item,a);});
 a.append(body,thumb);frag.append(a);
 }
 list.replaceChildren(frag);status.textContent="Подборка: "+new Date(d.updated).toLocaleString("ru-RU");
 }catch{status.textContent="Подборка пока недоступна. Попробуй позже.";}finally{busy=false;button.disabled=false;}
 }
 button.onclick=load;load();setInterval(load,6*60*60*1000);
 document.addEventListener("visibilitychange",()=>{if(!document.hidden)load();});
})();
