/* =========================================================
   Contact form
   FORM_ENDPOINT — куди надсилати заявку (напр. Formspree,
   Make/Zapier webhook або ваш сервер, що пересилає в Telegram).
   Поки порожньо — форма показує успіх без відправки (демо).
   ========================================================= */
const FORM_ENDPOINT = "";

window.initContactForm = function () {
  const form = document.querySelector("[data-contact-form]");
  if (!form) return;
  const success = document.querySelector("[data-form-success]");
  const phone = form.querySelector("#f-phone");
  const code = form.querySelector("#f-code");
  const tg = form.querySelector("#f-tg");
  const msg = form.querySelector("#f-msg");
  const counter = form.querySelector("[data-count-now]");

  // preselect service from ?service=
  const svc = new URLSearchParams(location.search).get("service");
  if (svc) {
    const r = form.querySelector(`input[name="service"][value="${CSS.escape(svc)}"]`);
    if (r) r.checked = true;
  }

  // phone mask
  const mask = () => code.selectedOptions[0].dataset.mask || "000000000000";
  const formatPhone = () => {
    const digits = phone.value.replace(/\D/g, "");
    const m = mask();
    let out = "", di = 0;
    for (const ch of m) {
      if (di >= digits.length) break;
      if (ch === "0") out += digits[di++];
      else out += ch;
    }
    phone.value = out;
    phone.placeholder = m.replace(/0/g, "_").replace(/_/g, (_, i) => "6712345678901"[i % 13] || "0");
  };
  phone.addEventListener("input", formatPhone);
  code.addEventListener("change", () => { formatPhone(); phone.focus(); });
  phone.placeholder = "67 123 45 67";

  // telegram auto @
  tg.addEventListener("input", () => {
    const v = tg.value.replace(/\s/g, "");
    tg.value = v && !v.startsWith("@") ? "@" + v : v;
  });

  // counter
  msg.addEventListener("input", () => (counter.textContent = msg.value.length));

  // auto-grow textarea
  msg.addEventListener("input", () => { msg.style.height = "auto"; msg.style.height = Math.min(msg.scrollHeight, 320) + "px"; });

  const setInvalid = (el, bad) => el.closest(".field, .check")?.classList.toggle("is-invalid", bad);

  const validate = () => {
    const name = form.name.value.trim();
    const digits = phone.value.replace(/\D/g, "");
    const needed = (mask().match(/0/g) || []).length;
    const okName = name.length >= 2;
    const okPhone = code.value === "+" ? digits.length >= 7 : digits.length === needed;
    const okConsent = form.consent.checked;
    setInvalid(form.name, !okName);
    setInvalid(phone, !okPhone);
    form.querySelector(".field__error--consent").classList.toggle("is-shown", !okConsent);
    form.querySelector(".check").classList.toggle("is-invalid", !okConsent);
    return okName && okPhone && okConsent;
  };

  // live clear errors
  form.addEventListener("input", e => {
    const f = e.target.closest(".field.is-invalid");
    if (f) validate();
  });
  form.consent.addEventListener("change", () => { if (form.consent.checked) { form.querySelector(".field__error--consent").classList.remove("is-shown"); form.querySelector(".check").classList.remove("is-invalid"); } });

  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (!validate()) {
      const first = form.querySelector(".is-invalid input, .is-invalid textarea");
      first?.focus();
      form.classList.remove("shake"); void form.offsetWidth; form.classList.add("shake");
      return;
    }
    const data = Object.fromEntries(new FormData(form));
    data.phone = `${code.value} ${phone.value}`;
    form.classList.add("is-sending");
    try {
      if (FORM_ENDPOINT) {
        const res = await fetch(FORM_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(data) });
        if (!res.ok) throw new Error("bad status");
      } else {
        await new Promise(r => setTimeout(r, 900));
      }
      form.hidden = true;
      success.hidden = false;
      requestAnimationFrame(() => success.classList.add("is-in"));
    } catch (err) {
      alert("Не вдалося надіслати заявку. Спробуйте ще раз або напишіть мені в Telegram: @alona_snihur_psy");
    } finally {
      form.classList.remove("is-sending");
    }
  });
};
