
(() => {
  const form = document.getElementById("eq-google-search");
  const input = document.getElementById("eq-google-query");
  const paste = document.getElementById("google-paste");
  const status = document.getElementById("google-search-status");

  let fresh = true;

  try {
    input.value = sessionStorage.getItem("eq-google-query") || "";
  } catch {}

  function message(value) {
    status.textContent = value;
    status.hidden = !value;
  }

  function select() {
    if(fresh && input.value) {
      input.select();
      fresh = false;
    }
  }

  input.addEventListener("focus",()=>{
    requestAnimationFrame(select);
  });

  input.addEventListener("blur",()=>{fresh=true;});

  input.addEventListener("input",()=>{
    fresh=false;
    message("");
  });

  paste.addEventListener("click",async()=>{
    try {
      if(!navigator.clipboard?.readText) {
        throw new Error("Clipboard unavailable");
      }

      const value = await navigator.clipboard.readText();

      if(!value.trim()) {
        message("Буфер обмена пуст");
        return;
      }

      fresh=false;
      input.value=value.replace(/\s+/g," ").trim();
      input.focus();
      input.setSelectionRange?.(
        input.value.length,input.value.length
      );

      message("");

    } catch {
      input.focus();
      message("Вставьте текст через системное меню");
    }
  });

  form.addEventListener("submit",e=>{
    const value=input.value.trim();

    if(!value) {
      e.preventDefault();
      return;
    }

    input.value=value;

    try {
      sessionStorage.setItem("eq-google-query",value);
    } catch {}

    fresh=true;
    input.blur();
    message("");
  });
})();
