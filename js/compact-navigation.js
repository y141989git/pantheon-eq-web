document.addEventListener("click", event => {
    if (!navigation.hidden &&
        !navigation.contains(event.target) &&
        !compact.contains(event.target)) {
        navigation.hidden = true;
        compact.setAttribute("aria-expanded","false");
    }
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        navigation.hidden = true;
        compact.setAttribute("aria-expanded","false");
    }
});

const menuButtons = [...navigation.querySelectorAll("[data-page]")];
const defaultMenuOrder = menuButtons.map(b=>b.dataset.page);
let menuOrder = [...defaultMenuOrder];

try {
    const saved = JSON.parse(eqPref("eq-menu-order","[]"));
    if (Array.isArray(saved)) {
        menuOrder = [...new Set(saved.filter(
            x=>defaultMenuOrder.includes(x)
        ))];
        defaultMenuOrder.forEach(x=>{
            if(!menuOrder.includes(x)) menuOrder.push(x);
        });
    }
} catch {}

function renderMenuOrder(changed=false) {
    const list = document.getElementById("menu-order-list");
    list.replaceChildren();

    const visibleOrder=menuOrder.filter(key=>key!=="finance" || root.dataset.financeAccess==="owner");
    menuOrder.forEach(key=>{
        const original=menuButtons.find(b=>b.dataset.page===key);
        navigation.append(original);
        original.hidden=key==="finance" && root.dataset.financeAccess!=="owner";
    });
    visibleOrder.forEach((key,index)=>{
        const original = menuButtons.find(b=>b.dataset.page===key);
        const row = document.createElement("div");
        row.className = "menu-order-row";

        const label = document.createElement("span");
        label.textContent = original.querySelector("span").textContent;
        row.append(label);

        [-1,1].forEach(direction=>{
            const button = document.createElement("button");
            button.type = "button";
            button.textContent = direction===-1?"↑":"↓";
            button.setAttribute("aria-label",
                direction===-1?"Переместить вверх":"Переместить вниз");
            const next = index+direction;
            button.disabled = next<0 || next>=visibleOrder.length;

            button.onclick = ()=>{
                const a=menuOrder.indexOf(key), b=menuOrder.indexOf(visibleOrder[next]);
                [menuOrder[a],menuOrder[b]]=[menuOrder[b],menuOrder[a]];
                renderMenuOrder(true);
            };
            row.append(button);
        });

        list.append(row);
    });

    eqStore("eq-menu-order",JSON.stringify(menuOrder));
    if(changed) window.dispatchEvent(new CustomEvent("eq-menu-changed",{detail:[...menuOrder]}));
}

document.getElementById("appearance-reset")
    .addEventListener("click",()=>{
        menuOrder = [...defaultMenuOrder];
        renderMenuOrder(true);
    });

window.eqApplyMenuOrder = order => {
 if(!Array.isArray(order))return;
 menuOrder=[...new Set(order.filter(x=>defaultMenuOrder.includes(x)))];
 defaultMenuOrder.forEach(x=>{if(!menuOrder.includes(x))menuOrder.push(x);});
 renderMenuOrder();
};
window.addEventListener("eq-finance-access",()=>renderMenuOrder());
renderMenuOrder();

// V0.7.2 — press, drag and release menu
(() => {
 let gesture = null;
 let suppressClickUntil = 0;
 const setOpen = open => {
   navigation.hidden = !open;
   compact.setAttribute("aria-expanded", String(open));
 };
 const highlight = button => {
   if (!gesture || gesture.target === button) return;
   gesture.target?.classList.remove("drag-target");
   gesture.target = button;
   button?.classList.add("drag-target");
 };
 const hit = e => {
   const b = document.elementFromPoint(e.clientX,e.clientY)?.closest("button[data-page]");
   return b && navigation.contains(b) && !navigation.hidden ? b : null;
 };
 compact.addEventListener("pointerdown", e => {
   if (!e.isPrimary || gesture || e.button !== 0) return;
   gesture = {id:e.pointerId,x:e.clientX,y:e.clientY,wasOpen:!navigation.hidden,moved:false,target:null,started:performance.now()};
   compact.setPointerCapture(e.pointerId);
   setOpen(true);
 });
 compact.addEventListener("pointermove", e => {
   if (!gesture || gesture.id !== e.pointerId) return;
   if (Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)>8) gesture.moved=true;
   if (gesture.moved) highlight(hit(e));
 });
 function finish(e,cancelled) {
   if (!gesture || gesture.id !== e.pointerId) return;
   const g=gesture;
   const target=cancelled?null:hit(e);
   highlight(null);
   gesture=null;
   suppressClickUntil=performance.now()+700;
   if (compact.hasPointerCapture(e.pointerId)) compact.releasePointerCapture(e.pointerId);
   if (cancelled) {setOpen(false);return;}
   if (target && g.moved) {setOpen(false);target.click();return;}
   if (!g.moved && Math.hypot(e.clientX-g.x,e.clientY-g.y)<=8 && performance.now()-g.started>=650) {setOpen(false);openEqPage("home");window.scrollTo({top:0,behavior:"instant"});return;}
   setOpen(g.moved?false:!g.wasOpen);
 }
 compact.addEventListener("pointerup",e=>finish(e,false));
 compact.addEventListener("pointercancel",e=>finish(e,true));
 compact.addEventListener("lostpointercapture",e=>finish(e,true));
 compact.addEventListener("click",e=>{
   if (e.detail!==0 && performance.now()<suppressClickUntil) {
     e.preventDefault();e.stopImmediatePropagation();
   }
 },true);
 compact.addEventListener("contextmenu",e=>e.preventDefault());
 document.addEventListener("keydown",e=>{
   if(e.key==="Escape" && gesture) finish({pointerId:gesture.id},true);
 });
})();

document.addEventListener("keydown",e=>{if(e.code!=="KeyF"||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||e.isComposing||e.target.closest?.("input,textarea,select,[contenteditable]:not([contenteditable=false])")||document.getElementById("private-content").hidden)return;e.preventDefault();document.getElementById("compact-menu").click();});



document.addEventListener("keydown",e=>{if(e.code!=="KeyA"||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||e.isComposing||e.target.closest?.("input,textarea,select,[contenteditable]:not([contenteditable=false])")||document.getElementById("private-content").hidden)return;e.preventDefault();navigation.hidden=true;compact.setAttribute("aria-expanded","false");openEqPage("home");});

(()=>{const home=document.getElementById("back-home-float"),menu=document.getElementById("compact-menu"),music=document.getElementById("relax-bottom");if(!home||!menu)return;function place(){if(home.hidden)return;const r=menu.getBoundingClientRect();const m=music&&!music.hidden?music.getBoundingClientRect():null;home.style.left=Math.max(4,(m&&m.width?Math.min(m.left,r.left):r.left)-50)+"px";home.style.top=(r.top+(r.height-42)/2)+"px";}new MutationObserver(()=>requestAnimationFrame(place)).observe(home,{attributes:true,attributeFilter:["hidden"]});if(music)new MutationObserver(()=>requestAnimationFrame(place)).observe(music,{attributes:true,attributeFilter:["hidden","style"]});new ResizeObserver(place).observe(menu);window.addEventListener("resize",place);place();})();
