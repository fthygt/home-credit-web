"use strict";
const release = Object.freeze(/* RELEASE */{});
const submission = Object.freeze({mode:"demo", endpoint:"", timeout:20000});
const storedMode = submission.mode === "live";
const maintenance = !["demo","live"].includes(submission.mode);
const tag = document.querySelector(".tag");
if (tag && storedMode) tag.textContent = "Canlı sunum · Sentetik kayıt";
if (maintenance) {
  const notice = "Bakım sürüyor. Başvuru gönderimi geçici olarak kapalı.";
  if (tag) tag.textContent = "Bakım modu";
  const intro = document.querySelector(".hero p");
  if (intro) intro.textContent = notice;
  for (const link of document.querySelectorAll('a[href="application.html"]')) link.hidden = true;
  const box = document.querySelector("#status");
  if (box) box.textContent = notice;
}
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
if (storedMode) {
  const notice = "Yalnızca sentetik verileri kullanın. Onayladığınız örnek yanıtlar özel Google tablosuna kaydedilir.";
  document.querySelector("footer div").textContent = notice;
  const form = document.querySelector("form");
  if (form) {
    const guard = document.createElement("p");
    guard.lang = "en";
    guard.textContent = "Educational demo only. Use fictional amounts. Do not enter real personal or financial information. Results go only to the demo operator.";
    form.before(guard);
  }
  const intro = document.querySelector(".hero small");
  if (intro) intro.textContent = notice;
  const faq = document.querySelector("#faq details:last-of-type");
  if (faq) faq.lastChild.textContent = notice;
  const prompt = document.querySelector("form p");
  if (prompt) prompt.textContent = notice + " * Zorunlu alan";
}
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
    const stored = storedMode && data?.stored === true && uuidPattern.test(data.id);
    if (!maintenance && data && (stored || (!storedMode && /^DEMO-[A-F0-9]{12}$/.test(data.id))) &&
        Number.isInteger(data.time) && Math.abs(Date.now() - (data.received ?? data.time)) < 60000) {
      document.querySelector("h1").textContent = stored ? "Sentetik başvuru kaydedildi" : "Demo tamamlandı";
      if (stored) document.querySelector(".result p").textContent =
        "Your synthetic submission was received and will be processed in the background. This educational simulation does not make a credit decision. " +
        "Örnek yanıtlar özel Google tablosuna kaydedildi. Gerçek kredi başvurusu yapılmadı.";
      const code = document.createElement("strong");
      code.append(stored ? "Sentetik kayıt numarası" : "Demo takip numarası", document.createElement("br"), data.id);
      receipt.append(code, "İşlem zamanı · " + new Date(data.time).toLocaleString("tr-TR"));
    }
  } catch {
    receipt.textContent = "İşlem bilgisi okunamadı.";
  }
}
