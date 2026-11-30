(() => {
 const root=document.getElementById("my-trends");if(!root)return;
 const prompts={
 week:"Проанализируй мои разговоры и запросы в ChatGPT за последние 7 дней. Сделай содержательный аналитический отчёт с яркой инфографикой прямо в ответе: несколько наглядных диаграмм, сравнительные полосы, карточки ТОП-5, динамика интересов и компактная визуальная сводка. Выдели ТОП-5 тем по частоте и глубине обсуждения, какие проекты я развиваю, что стало интересовать больше, где повторяюсь и на что трачу время непродуктивно. Дай содержательные выводы и рекомендации. Используй таблицы, диаграммы и визуальные блоки, где это уместно. Не выдумывай цифры; если количественных данных нет, покажи качественную оценку. Не выдумывай количество запросов и проценты — если точных данных нет, обозначь качественную оценку.",
 month:"Проанализируй мои разговоры и запросы в ChatGPT за последние 30 дней. Сделай содержательный аналитический отчёт с инфографикой: визуальный ТОП-5, сравнение тем, тренды и динамика. Выдели ТОП-5 устойчивых интересов, динамику тем, развиваемые проекты, новые направления, повторяющиеся вопросы и возможные непродуктивные привычки. Сравни начало и конец периода, если история это позволяет. Добавь несколько наглядных диаграмм, карточки и таблицу. Не выдумывай числовые показатели. Не выдумывай статистику."
 };
 root.querySelectorAll("[data-trend-period]").forEach(button=>button.addEventListener("click",async()=>{
 const prompt=prompts[button.dataset.trendPeriod];if(!prompt)return;
 try{await navigator.clipboard.writeText(prompt);}catch{const t=document.createElement("textarea");t.value=prompt;document.body.append(t);t.select();document.execCommand("copy");t.remove();}
 const status=root.querySelector("#trend-status");if(status)status.textContent="Запрос скопирован. Вставь его в ChatGPT.";
 if(/Android/i.test(navigator.userAgent))location.href="intent://chatgpt.com/#Intent;scheme=https;package=com.openai.chatgpt;S.browser_fallback_url=https%3A%2F%2Fchatgpt.com%2F;end";
 }));
})();
