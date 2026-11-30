(() => {
 const root=document.getElementById("my-trends");if(!root)return;
 const prompts={
 today:"Проанализируй мои разговоры и запросы в ChatGPT за сегодня. Определи основные темы, конкретные вопросы и что занимало больше всего внимания. Не выдумывай статистику, отделяй наблюдения от предположений.",
 week:"Проанализируй мои разговоры и запросы в ChatGPT за последние 7 дней. Выдели ТОП-5 тем по частоте и глубине обсуждения, какие проекты я развиваю, что стало интересовать больше, где повторяюсь и на что трачу время непродуктивно. Дай содержательные выводы и рекомендации. Не выдумывай количество запросов и проценты — если точных данных нет, обозначь качественную оценку.",
 month:"Проанализируй мои разговоры и запросы в ChatGPT за последние 30 дней. Выдели ТОП-5 устойчивых интересов, динамику тем, развиваемые проекты, новые направления, повторяющиеся вопросы и возможные непродуктивные привычки. Сравни начало и конец периода, если история это позволяет. Не выдумывай статистику."
 };
 root.querySelectorAll("[data-trend-period]").forEach(button=>button.addEventListener("click",async()=>{
 const prompt=prompts[button.dataset.trendPeriod];if(!prompt)return;
 try{await navigator.clipboard.writeText(prompt);}catch{const t=document.createElement("textarea");t.value=prompt;document.body.append(t);t.select();document.execCommand("copy");t.remove();}
 const status=root.querySelector("#trend-status");if(status)status.textContent="Запрос скопирован. Вставь его в ChatGPT.";
 if(/Android/i.test(navigator.userAgent))location.href="intent://chatgpt.com/#Intent;scheme=https;package=com.openai.chatgpt;S.browser_fallback_url=https%3A%2F%2Fchatgpt.com%2F;end";
 }));
})();
