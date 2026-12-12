(() => {
  const STORE_LIVE = false;
  const STORE_URL = "https://apps.apple.com/app/id6846339843";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (STORE_LIVE) {
    document.querySelectorAll("[data-store]").forEach(a => {
      a.href = STORE_URL;
      a.removeAttribute("aria-disabled");
      a.removeAttribute("role");
    });
    document.querySelectorAll("[data-store-kicker]").forEach(s => (s.textContent = "Download on the"));
    document.querySelectorAll("[data-store-label]").forEach(s => (s.textContent = "Download"));
  }

  const root = document.documentElement;
  const themeBtns = document.querySelectorAll("[data-theme-set]");
  const showTheme = () => {
    const cur = root.dataset.theme || "system";
    themeBtns.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.themeSet === cur)));
  };
  themeBtns.forEach(b => b.addEventListener("click", () => {
    const t = b.dataset.themeSet;
    if (t === "system") { delete root.dataset.theme; try { localStorage.removeItem("theme"); } catch {} }
    else { root.dataset.theme = t; try { localStorage.setItem("theme", t); } catch {} }
    showTheme();
  }));
  showTheme();

  const nav = document.querySelector(".nav");
  const sentinel = document.createElement("div");
  sentinel.style.cssText = "position:absolute;top:0;height:8px;width:1px";
  document.body.prepend(sentinel);
  new IntersectionObserver(([e]) => nav.classList.toggle("scrolled", !e.isIntersecting)).observe(sentinel);

  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach(el => io.observe(el));

  const track = document.querySelector(".track");
  if (track && !reduce) {
    [...track.children].forEach(li => {
      const c = li.cloneNode(true);
      c.setAttribute("aria-hidden", "true");
      track.appendChild(c);
    });
  }

  const stage = document.querySelector("[data-tilt]");
  if (stage && !reduce && matchMedia("(pointer: fine)").matches) {
    let raf = 0, x = 0, y = 0;
    const hero = stage.closest(".hero");
    hero.addEventListener("pointermove", e => {
      const r = hero.getBoundingClientRect();
      x = (e.clientX - r.left) / r.width - 0.5;
      y = (e.clientY - r.top) / r.height - 0.5;
      if (!raf) raf = requestAnimationFrame(() => {
        stage.style.setProperty("--ry", `${x * 10}deg`);
        stage.style.setProperty("--rx", `${-y * 8}deg`);
        raf = 0;
      });
    });
    hero.addEventListener("pointerleave", () => {
      stage.style.setProperty("--ry", "0deg");
      stage.style.setProperty("--rx", "0deg");
    });
  }

  const cards = [
    { bank: "Lotus Bank", product: "Voyager Signature", number: "4111111111111111", holder: "PRIYA SHARMA", exp: "08/29", cvv: "318", logo: "visa.svg", alt: "Visa", c1: "#b81d5e", c2: "#6e1037" },
    { bank: "Harbor Bank", product: "Gold Rewards", number: "4012888888884444", holder: "ARJUN SHARMA", exp: "11/28", cvv: "502", logo: "visa.svg", alt: "Visa", c1: "#55717d", c2: "#2b3e46" },
    { bank: "Saffron Bank", product: "Everyday Debit", number: "6080224577127719", holder: "RAKESH SHARMA", exp: "05/27", cvv: "209", logo: "rupay.svg", alt: "RuPay", c1: "#5b3a2e", c2: "#2d1c16" },
  ];
  const steps = [...document.querySelectorAll(".ladder li")];
  if (steps.length) {
    const now = new Date();
    let cur = steps.findIndex(li => !li.dataset.ends || now < new Date(li.dataset.ends + "T00:00:00"));
    if (cur < 0) cur = steps.length - 1;
    steps.forEach((li, i) => {
      li.classList.toggle("past", i < cur);
      if (i === cur) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current");
    });
    const amt = steps[cur].querySelector(".amt").firstChild.textContent.trim();
    document.querySelectorAll("[data-now-price]").forEach(n => (n.textContent = amt));
    const next = steps[cur + 1];
    const note = document.querySelector("[data-now-note]");
    if (note) note.textContent = next
      ? `${steps[cur].querySelector("b").textContent} until ${steps[cur].querySelector(".when").textContent.replace(/^Now until |^1 to /, "")}.`
      : "Regular price.";
    if (cur > 0) steps[0].querySelector(".when").textContent = "Until 31 Jan 2027";
  }

  const demo = document.querySelector("#demo");
  if (!demo) return;
  const f = k => demo.querySelectorAll(`[data-f="${k}"]`);
  const set = (k, v) => f(k).forEach(n => (n.textContent = v));
  const card = demo.querySelector("[data-ccard]");
  const toast = demo.querySelector("[data-toast]");
  const cvvEl = demo.querySelector('[data-f="cvv"]');
  const cvvHTML = cvvEl.innerHTML;
  let cur = 0, cvvTimer = 0, toastTimer = 0, cvvOpen = false;

  const masked = n => "•••• •••• •••• " + n.slice(-4);
  const spaced = n => n.replace(/(\d{4})(?=\d)/g, "$1 ");

  function hideCvv() {
    clearTimeout(cvvTimer);
    cvvOpen = false;
    cvvEl.className = "mono cvv";
    cvvEl.innerHTML = cvvHTML;
  }

  function show(i) {
    const c = cards[i];
    cur = i;
    set("bank", c.bank); set("product", c.product); set("last", c.number.slice(-4));
    set("masked", masked(c.number)); set("masked2", masked(c.number));
    set("holder", c.holder); set("holder2", c.holder); set("exp", c.exp); set("exp2", c.exp);
    const logo = f("logo")[0];
    logo.src = "assets/img/" + c.logo; logo.alt = c.alt;
    card.style.setProperty("--c1", c.c1); card.style.setProperty("--c2", c.c2);
    hideCvv();
    if (!reduce) { card.classList.remove("swap"); void card.offsetWidth; card.classList.add("swap"); }
  }

  demo.querySelectorAll("[data-who]").forEach(b => b.addEventListener("click", () => {
    demo.querySelectorAll("[data-who]").forEach(o => o.setAttribute("aria-selected", String(o === b)));
    show(+b.dataset.who);
  }));

  function say(msg) {
    toast.textContent = msg;
    toast.classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("on"), 2200);
  }

  async function copy(text, label) {
    try { await navigator.clipboard.writeText(text); } catch {}
    say(`${label} copied. Clears in 45 seconds.`);
  }

  const labels = { number: "Card number", exp: "Expiry", cvv: "CVV", holder: "Name" };
  demo.querySelectorAll("[data-copy]").forEach(b => b.addEventListener("click", () => {
    const k = b.dataset.copy, c = cards[cur];
    if (k === "cvv" && !cvvOpen) {
      cvvEl.classList.add("scanning");
      setTimeout(() => {
        cvvOpen = true;
        cvvEl.className = "mono cvv shown";
        cvvEl.textContent = c.cvv;
        say("In the app, this step is Face ID.");
        cvvTimer = setTimeout(hideCvv, 10000);
      }, reduce ? 0 : 900);
      return;
    }
    copy(k === "number" ? c.number : c[k], labels[k]);
    if (k === "number") {
      set("masked", spaced(c.number));
      setTimeout(() => set("masked", masked(cards[cur].number)), 2200);
    }
  }));
})();
