(() => {
 const card=document.getElementById("personal-news");if(!card)return;
 const list=document.getElementById("news-items"),status=document.getElementById("news-status"),button=document.getElementById("news-refresh");
 const labels={energy:"Нефть · Газ",lng:"СПГ",oilgas:"Нефть и газ","china-russia":"Россия · Китай","china-kazakhstan":"Казахстан · Китай",tech:"Технологии",ai:"ИИ и модели",gadgets:"Гаджеты",tips:"Технологический лайфхак"};
 const icons={energy:"🛢️",lng:"🚢",oilgas:"🛢️","china-russia":"🇷🇺 🇨🇳","china-kazakhstan":"🇰🇿 🇨🇳",tech:"💡",ai:"🧠",gadgets:"📱",tips:"💡"};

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
 const a=document.createElement("a");a.className="news-row";a.href="https://chatgpt.com/";const prompt=[(item.category==="tips"?"Объясни этот технологический лайфхак на русском языке. Проверь актуальность, дай пошаговую инструкцию и практические примеры для macOS, Windows или Android.":"Изучи эту новость и найди актуальную информацию в интернете. Дай содержательный разбор на русском языке (200–300 слов), ключевые факты и цифры, причины, последствия и влияние на отрасль. Отдели факты от прогнозов. Давай обсудим новость."),"Заголовок: "+item.title,"Источник: "+(item.source||""),"Дата: "+(item.published||""),"Ссылка: "+item.url,item.excerpt?"Анонс: "+item.excerpt:""].filter(Boolean).join("\n");a.target="_blank";a.rel="noopener noreferrer";
 a.addEventListener("click",async e=>{e.preventDefault();const android=/Android/i.test(navigator.userAgent);try{await navigator.clipboard.writeText(prompt);}catch{const t=document.createElement("textarea");t.value=prompt;t.style.position="fixed";t.style.opacity="0";document.body.append(t);t.select();const ok=document.execCommand("copy");t.remove();if(!ok){window.prompt("Скопируй запрос",prompt);return;}}status.textContent="✓ Запрос скопирован. Вставь в ChatGPT.";if(android)location.href="intent://chatgpt.com/#Intent;scheme=https;package=com.openai.chatgpt;S.browser_fallback_url=https%3A%2F%2Fchatgpt.com%2F;end";});
 const body=document.createElement("div"),meta=document.createElement("small"),title=document.createElement("strong"),thumb=document.createElement("span");
 meta.textContent=[labels[item.category],item.source,item.published?new Date(item.published).toLocaleString("ru-RU",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}):""].filter(Boolean).join(" · ");
 title.textContent=item.title;body.append(meta,title);thumb.className="news-thumb";thumb.textContent=icons[item.category]||"📰";
 if(/^https:\/\//.test(item.image||"")){const img=document.createElement("img");img.src=item.image;img.alt="";img.loading="lazy";img.referrerPolicy="no-referrer";img.onload=()=>thumb.replaceChildren(img);}
 
 a.append(body,thumb);frag.append(a);
 }
 list.replaceChildren(frag);status.textContent="Подборка: "+new Date(d.updated).toLocaleString("ru-RU");
 }catch{status.textContent="Подборка пока недоступна. Попробуй позже.";}finally{busy=false;button.disabled=false;}
 }
 button.onclick=load;load();setInterval(load,6*60*60*1000);
 document.addEventListener("visibilitychange",()=>{if(!document.hidden)load();});
})();
