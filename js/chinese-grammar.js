import {grammarExamples} from "./chinese-grammar-data.js?v=167";

export function createGrammarQueue(items, storage, key) {
  const byId = new Map(items.map(item => [item.id,item]));
  let state;

  function shuffle(previous) {
    const order = [...byId.keys()];

    for (let i=order.length-1;i>0;i--) {
      const j = Math.floor(Math.random()*(i+1));
      [order[i],order[j]] = [order[j],order[i]];
    }

    if(order.length>1 && order[0]===previous) {
      [order[0],order[1]]=[order[1],order[0]];
    }

    return {order,index:0};
  }

  function save() {
    try {
      storage.setItem(key,JSON.stringify(state));
    } catch {}
  }

  try {
    state=JSON.parse(storage.getItem(key)||"null");
  } catch {}

  const valid=state &&
    Array.isArray(state.order) &&
    state.order.length===items.length &&
    new Set(state.order).size===items.length &&
    state.order.every(id=>byId.has(id)) &&
    Number.isInteger(state.index) &&
    state.index>=0 &&
    state.index<items.length;

  if(!valid) state=shuffle();

  save();

  function current() {
    return {
      entry:byId.get(state.order[state.index]),
      position:state.index+1,
      total:items.length
    };
  }

  return {
    current,
    next() {
      if(state.index+1===state.order.length) {
        state=shuffle(state.order[state.index]);
      } else {
        state.index++;
      }
      save();
      return current();
    }
  };
}

if(typeof document!=="undefined") {
  document.querySelectorAll("[data-grammar-level]").forEach(card=>{
    const level=Number(card.dataset.grammarLevel);
    const items=grammarExamples.filter(x=>x.level===level);
    if(!items.length) return;

    const queue=createGrammarQueue(
      items,localStorage,"eq-grammar-v166-"+level
    );

    function render() {
      const {entry,position,total}=queue.current();

      card.querySelector(".eq165-pattern").textContent=entry.pattern;
      card.querySelector(".eq166-grammar-description").textContent=entry.description;
      card.querySelector(".eq165-hanzi").textContent=entry.hanzi;
      card.querySelector(".eq165-pinyin").textContent=entry.pinyin;
      card.querySelector(".eq165-translation").textContent=entry.translation;
      card.querySelector(".eq166-grammar-count").textContent=
        "Пример "+position+" / "+total;
    }

    function nextExample() {
      queue.next();
      render();
    }

    card.querySelector("button").addEventListener(
      "click",nextExample
    );

    card.addEventListener("click",event=>{
      if(event.defaultPrevented) return;
      if(event.target.closest(
        "button,a,input,textarea,select,label,[contenteditable]"
      )) return;

      // Выделение текста для копирования не меняет пример.
      if(window.getSelection()?.toString().trim()) return;

      nextExample();
    });

    render();
  });
}
