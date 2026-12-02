import { editRecord, deleteRecord } from "./database.js?v=167";
import { $, emotions, node, dayPeriods, dayPeriod, dateLabel, container, removeAfter }
  from "./diary-format.js?v=167";
import { createDiaryAnalytics } from "./diary-analytics.js?v=167";

function diaryDate(value) {
  const d=new Date(value);
  const [period,key]=dayPeriods[dayPeriod(value)];
  const date=d.toLocaleDateString("ru-RU",{day:"numeric",month:"long",...(d.getFullYear()!==new Date().getFullYear()?{year:"numeric"}:{})});
  const row=node("div","","history-date");
  row.append(node("strong",date,"history-day"),node("span",period,"history-period period-"+key));
  return row;
}

function field(label, value, parent) {
  parent.append(
    node("small",label),
    node("p",value || "—")
  );
}

function textField(form, name, label, value, required=false) {
  form.append(node("label",label));
  const input = node("textarea");
  input.name = name;
  input.value = value || "";
  input.required = required;
  input.maxLength = 5000;
  input.rows = 3;
  form.append(input);
}

export function createDiaryView({mutate, isSignedIn}) {
  const analytics = createDiaryAnalytics();

  function deleteButton(table,id) {
    const b = node("button","Удалить","delete");
    b.type = "button";
    b.onclick = () => {
      if (confirm("Удалить эту запись?")) {
        mutate(() => deleteRecord(table,id));
      }
    };
    return b;
  }


  function renderHistory(entries) {
    const section = $("#history");
    removeAfter(section.querySelector("h2"));
    const copy = node("button","⧉ Скопировать всё","copy-history");
    copy.type = "button";
    copy.disabled = !entries.length;
    copy.onclick = async () => {
      if (!isSignedIn()) return;
      const rows = [...entries].sort((a,b)=>new Date(a.created_at)-new Date(b.created_at));
      const text = [
        "PANTHEON EQ — Дневник эмоций за всё время",
        "Количество записей: "+rows.length,
        "Проанализируй динамику эмоций, повторяющиеся ситуации и реакции. Отделяй факты от предположений и предложи практические рекомендации.",
        "",
        ...rows.map((e,i)=>[
          (i+1)+". "+dateLabel(e.created_at)+" — "+e.emotion,
          e.emotion!=="Заметка" && e.intensity ? "Интенсивность: "+e.intensity+"/10" : "",
          e.category && e.category!=="Другое" ? "Категория: "+e.category : "",
          e.situation ? "Подробности: "+e.situation : "Без подробностей",
          e.reaction ? "Реакция: "+e.reaction : "",
          e.reflection ? "Самоанализ: "+e.reflection : ""
        ].filter(Boolean).join("\n"))
      ].join("\n\n");
      try {
        await navigator.clipboard.writeText(text);
        const toast = node("div","✓ Скопировано записей: "+rows.length,"eq-toast eq-toast-success");
        toast.setAttribute("role","status");
        document.querySelector(".eq-toast")?.remove();
        document.body.append(toast);
        setTimeout(()=>toast.remove(),3000);
      } catch {
        if (!copy.isConnected) return;
        const field = node("textarea");
        field.value = text;
        field.readOnly = true;
        field.rows = 8;
        copy.after(field);
        field.focus();
        field.select();
        alert("Автоматическое копирование недоступно. Скопируй выделенный текст вручную.");
      }
    };
    section.append(copy);
    const target = container(section,"cloud-history");

    if (!entries.length) {
      target.append(node("p","Пока нет записей.","muted"));
    }

    entries.forEach(e => {
      const article = node("article","","entry");

      const heading = node("div","","history-entry-heading");
      const edit = node("button","✎","history-edit");
      edit.type = "button";
      edit.setAttribute("aria-label","Изменить подробности");
      edit.title = "Изменить подробности";
      edit.setAttribute("aria-expanded","false");
      heading.append(node("strong",(emotions[e.emotion]||"")+" "+e.emotion),edit);
      article.append(
        heading,
        diaryDate(e.created_at),
        node("p",e.situation || "Без комментария","history-text")
      );

      if (e.reflection) {
        article.append(node("p","Самоанализ: "+e.reflection));
      }

      if (e.reaction) {
        article.append(node("small","Реакция: "+e.reaction));
      }

      const details = node("div","","history-editor");
      details.hidden = true;
      edit.onclick = () => {
        details.hidden = !details.hidden;
        edit.setAttribute("aria-expanded",String(!details.hidden));
        if (!details.hidden) details.querySelector("textarea")?.focus();
      };

      const form = node("form");
      textField(form,"situation","Подробности",e.situation);
      form.append(node("button","Сохранить","primary"));

      form.onsubmit = event => {
        event.preventDefault();
        mutate(()=>editRecord("episodes",e.id,Object.fromEntries(new FormData(form))));
      };

      details.append(form);
      article.append(details,deleteButton("episodes",e.id));
      target.append(article);
    });
  }

  function renderRelationships(relations) {
    const section = $("#relationships");
    const form = section.querySelector("form");
    removeAfter(form);
    const target = container(section,"cloud-relations");

    relations.forEach(r => {
      const article = node("article","","entry");

      article.append(
        node("strong",r.kind),
        node("p",dateLabel(r.created_at),"muted"),
        node("p",r.event)
      );

      const reflection = node("div","","reflection");
      field("Мои чувства",r.feeling,reflection);
      field("Моя потребность",r.need,reflection);
      field("Следующее действие",r.action,reflection);

      article.append(
        reflection,
        deleteButton("relationships",r.id)
      );
      target.append(article);
    });
  }

  return {
    render(entries, relations) {
      analytics.setEntries(entries);
      renderHistory(entries);
      renderRelationships(relations);
      analytics.render();
    },
    reset() {
      removeAfter($("#history h2"));
      removeAfter($("#relationships form"));
      analytics.reset();
    }
  };
}
