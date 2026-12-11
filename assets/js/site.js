"use strict";
const menu = document.querySelector("#menu");
if (menu) {
  const nav = document.querySelector("nav");
  const toggle = open => {
    nav.classList.toggle("open", open);
    menu.setAttribute("aria-expanded", String(open));
  };
  menu.onclick = () => toggle(!nav.classList.contains("open"));
  nav.onclick = () => toggle(false);
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && nav.classList.contains("open")) {
      toggle(false);
      menu.focus();
    }
  });
}

const receipt = document.querySelector("#receipt");
if (receipt) {
  try {
    const key = "creditlab-receipt";
    const data = JSON.parse(sessionStorage.getItem(key));
    sessionStorage.removeItem(key);
    if (data && /^DEMO-[A-F0-9]{12}$/.test(data.id) &&
        Number.isInteger(data.time) && Math.abs(Date.now() - data.time) < 60000) {
      document.querySelector("h1").textContent = "Demo tamamlandı";
      const code = document.createElement("strong");
      code.append("Demo takip numarası", document.createElement("br"), data.id);
      receipt.append(code, "İşlem zamanı · " + new Date(data.time).toLocaleString("tr-TR"));
    }
  } catch {
    receipt.textContent = "İşlem bilgisi okunamadı.";
  }
}
