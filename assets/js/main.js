/* ============================================================
   Portfolio JS — Rémi Misery
   ============================================================ */
document.documentElement.classList.add("js");

document.addEventListener("DOMContentLoaded", () => {
  const isSubpage = /\/pages\//.test(window.location.pathname);
  const isEn = document.documentElement.lang === "en";
  const base = (isSubpage || /\/en\//.test(window.location.pathname)) ? "../" : "";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- inject header ---- */
  const links = isEn ? [
    ["en/index.html", "Home"],
    ["assets/docs/CV_Remi_Misery_EN.pdf", "Resume (PDF)"],
    ["pages/projets.html", "Projects"],
    ["pages/alternance.html", "Work-study"],
    ["pages/stage.html", "Internship"],
    ["pages/contact.html", "Contact"]
  ] : [
    ["index.html", "Accueil"],
    ["pages/cv.html", "CV"],
    ["pages/projets.html", "Projets"],
    ["pages/alternance.html", "Alternance"],
    ["pages/stage.html", "Stage"],
    ["pages/experience.html", "Expérience"],
    ["pages/apropos.html", "À propos"],
    ["pages/bilan.html", "Bilan"],
    ["pages/contact.html", "Contact"]
  ];
  const headerHTML = `
  <header>
    <div class="nav-inner">
      <a href="${base}${isEn ? "en/" : ""}index.html" class="nav-logo" aria-label="Rémi Misery — ${isEn ? "home" : "accueil"}">R<span>.</span>Misery</a>
      <nav aria-label="Navigation principale">
        <ul id="nav-menu">
          ${links.map(([href, label]) => `<li><a href="${base}${href}">${label}</a></li>`).join("")}
          ${isEn
            ? `<li><a href="${base}index.html" class="lang-switch" hreflang="fr" lang="fr" aria-label="Version française">FR</a></li>`
            : `<li><a href="${base}en/index.html" class="lang-switch" hreflang="en" lang="en" aria-label="English version">EN</a></li>`}
        </ul>
      </nav>
      <button class="burger" id="nav-toggle" aria-label="${isEn ? "Open menu" : "Ouvrir le menu"}" aria-expanded="false" aria-controls="nav-menu">
        <span></span><span></span><span></span>
      </button>
    </div>
  </header>`;
  document.body.insertAdjacentHTML("afterbegin", headerHTML);

  /* ---- active link ---- */
  let current = window.location.pathname.split("/").pop() || "index.html";
  if (!current.endsWith(".html")) current = "index.html";
  document.querySelectorAll("#nav-menu a:not(.lang-switch)").forEach(link => {
    const file = link.getAttribute("href").split("/").pop();
    if (file === current) {
      link.classList.add("active");
      link.setAttribute("aria-current", "page");
    }
  });

  /* ---- burger toggle ---- */
  const toggle = document.getElementById("nav-toggle");
  const menu = document.getElementById("nav-menu");
  const setMenu = (open) => {
    menu.classList.toggle("show", open);
    toggle.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", isEn ? (open ? "Close menu" : "Open menu") : (open ? "Fermer le menu" : "Ouvrir le menu"));
  };
  toggle.addEventListener("click", () => setMenu(!menu.classList.contains("show")));
  menu.querySelectorAll("a").forEach(a => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && menu.classList.contains("show")) { setMenu(false); toggle.focus(); }
  });
  document.addEventListener("click", e => {
    if (menu.classList.contains("show") && !e.target.closest("header")) setMenu(false);
  });

  /* ---- back to top button ---- */
  document.body.insertAdjacentHTML("beforeend",
    `<button id="to-top" aria-label="${isEn ? "Back to top" : "Revenir en haut de la page"}"><svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="18 15 12 9 6 15"/></svg></button>`);
  const toTop = document.getElementById("to-top");
  toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }));

  /* ---- scroll: progress bar, hide nav, back-to-top ---- */
  const bar = document.getElementById("progress-bar");
  const header = document.querySelector("header");
  let lastY = 0, ticking = false;
  const onScroll = () => {
    const y = window.scrollY;
    const h = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.width = h > 0 ? (y / h) * 100 + "%" : "0%";
    if (y > 200 && y > lastY && !menu.classList.contains("show")) header.classList.add("hide-nav");
    else header.classList.remove("hide-nav");
    toTop.classList.toggle("show", y > 600);
    lastY = y;
    ticking = false;
  };
  window.addEventListener("scroll", () => {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  header.addEventListener("focusin", () => header.classList.remove("hide-nav"));

  /* ---- reveal on scroll ---- */
  const reveals = document.querySelectorAll(".reveal, .reveal-children");
  if (!("IntersectionObserver" in window) || reduceMotion) {
    reveals.forEach(el => el.classList.add("visible"));
  } else if (reveals.length) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach(el => io.observe(el));
    // filet de sécurité : tout afficher si l'utilisateur arrive via une ancre / impression
    window.addEventListener("beforeprint", () => reveals.forEach(el => el.classList.add("visible")));
  }

  /* ---- animated counters (home KPI) ---- */
  const counters = document.querySelectorAll("[data-count]");
  const fmt = n => isEn ? n.toLocaleString("en-GB") : n.toLocaleString("fr-FR").replace(/ | /g, " ");
  const runCounter = el => {
    const target = parseInt(el.dataset.count, 10);
    const prefix = el.dataset.prefix || "";
    if (reduceMotion) { el.textContent = prefix + fmt(target); return; }
    const t0 = performance.now(), dur = 1400;
    const step = now => {
      const p = Math.min((now - t0) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = prefix + fmt(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if (counters.length && "IntersectionObserver" in window) {
    const co = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { runCounter(e.target); co.unobserve(e.target); } });
    }, { threshold: 0.5 });
    counters.forEach(c => co.observe(c));
  }

  /* ---- complexity bars (animate width on reveal) ---- */
  const bars = document.querySelectorAll(".complexity-fill[data-pct]");
  if (bars.length) {
    const setW = b => { b.style.width = b.dataset.pct + "%"; };
    if (!("IntersectionObserver" in window)) bars.forEach(setW);
    else {
      const barObserver = new IntersectionObserver(entries => {
        entries.forEach(e => {
          if (e.isIntersecting) { requestAnimationFrame(() => setW(e.target)); barObserver.unobserve(e.target); }
        });
      }, { threshold: 0.3 });
      bars.forEach(b => barObserver.observe(b));
    }
  }

  /* ---- project filters: domaine + année, combinables (with counts) ---- */
  const filterBar = document.getElementById("project-filters");
  const yearBar = document.getElementById("year-filters");
  const grid = document.getElementById("project-grid");
  if (filterBar && grid) {
    const cards = Array.from(grid.querySelectorAll(".project-card"));
    const empty = document.getElementById("filter-empty");
    const state = { cat: "all", year: "all" };
    const setup = (bar, key, attr) => {
      if (!bar) return;
      bar.querySelectorAll(".filter-btn").forEach(btn => {
        const v = btn.dataset[key];
        const n = v === "all" ? cards.length : cards.filter(c => c.dataset[attr] === v).length;
        if (n === 0) { btn.remove(); return; }
        btn.insertAdjacentHTML("beforeend", `<span class="n">${n}</span>`);
        btn.setAttribute("aria-pressed", btn.classList.contains("active") ? "true" : "false");
      });
      bar.addEventListener("click", ev => {
        const btn = ev.target.closest(".filter-btn");
        if (!btn) return;
        bar.querySelectorAll(".filter-btn").forEach(b => { b.classList.remove("active"); b.setAttribute("aria-pressed", "false"); });
        btn.classList.add("active");
        btn.setAttribute("aria-pressed", "true");
        state[attr] = btn.dataset[key];
        apply();
      });
    };
    const apply = () => {
      let shown = 0;
      cards.forEach(card => {
        const show = (state.cat === "all" || card.dataset.cat === state.cat) &&
                     (state.year === "all" || card.dataset.year === state.year);
        card.style.display = show ? "" : "none";
        if (show) {
          shown++;
          card.classList.add("visible");
          card.querySelectorAll(".complexity-fill[data-pct]").forEach(b => { b.style.width = b.dataset.pct + "%"; });
        }
      });
      if (empty) empty.hidden = shown !== 0;
    };
    setup(filterBar, "filter", "cat");
    setup(yearBar, "year", "year");
  }

  /* ---- contact form (AJAX, real feedback) ---- */
  const form = document.getElementById("contact-form");
  if (form) {
    const status = document.getElementById("form-status");
    const submit = form.querySelector("button[type=submit]");
    const show = (cls, msg) => { status.className = "form-status " + cls; status.textContent = msg; };
    // En cas d'échec, on propose d'envoyer le même message par e-mail pour que rien ne soit perdu.
    const mailtoFallback = () => {
      const to = "remi.misery@etu.univ-poitiers.fr";
      const name = form.querySelector("[name=name]").value.trim();
      const from = form.querySelector("[name=email]").value.trim();
      const msg = form.querySelector("[name=message]").value.trim();
      const body = msg + "\n\n— " + name + (from ? " (" + from + ")" : "");
      const a = document.createElement("a");
      a.href = "mailto:" + to + "?subject=" + encodeURIComponent("Message depuis le portfolio") + "&body=" + encodeURIComponent(body);
      a.className = "btn btn-outline form-fallback";
      a.textContent = "Envoyer ce message par e-mail";
      status.appendChild(document.createElement("br"));
      status.appendChild(a);
    };
    form.addEventListener("submit", async ev => {
      if (!window.fetch) return; // envoi classique
      ev.preventDefault();
      if (form.querySelector("[name=_honey]").value) return;
      if (!form.checkValidity()) { form.reportValidity(); return; }
      submit.disabled = true;
      show("pending", "Envoi en cours…");
      try {
        const res = await fetch(form.dataset.ajax, {
          method: "POST",
          headers: { "Accept": "application/json" },
          body: new FormData(form)
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && String(data.success) === "true") {
          show("ok", "Merci ! Votre message a bien été envoyé. Je vous répondrai rapidement.");
          form.reset();
        } else {
          throw new Error(data.message || "Erreur d'envoi");
        }
      } catch (err) {
        show("err", "L'envoi par le formulaire n'a pas fonctionné. Votre message n'est pas perdu : vous pouvez me l'envoyer directement par e-mail.");
        mailtoFallback();
      } finally {
        submit.disabled = false;
      }
    });
  }

  /* ---- loader (legacy) ---- */
  const loader = document.getElementById("loader");
  if (loader) loader.remove();
});

/* ---- page Alternance : aide au choix du test statistique ---- */
document.addEventListener("DOMContentLoaded", () => {
  const tp = document.getElementById("test-picker");
  if (!tp) return;
  const st = { type: "note", n: "2", norm: "oui" };
  const out = { test: document.getElementById("tp-test"), why: document.getElementById("tp-why") };
  const pick = () => {
    if (st.type === "rank") return ["Test des signes", "Pour comparer des classements de préférence."];
    if (st.type === "bin") return st.n === "2"
      ? ["McNemar exact", "Deux proportions mesurées sur les mêmes panélistes : on compare les changements d'avis d'un produit à l'autre."]
      : ["Q de Cochran", "La généralisation de McNemar à trois produits ou plus."];
    if (st.n === "2") return st.norm === "oui"
      ? ["t de Student apparié", "On compare la moyenne des écarts de notes entre les deux produits, panéliste par panéliste."]
      : ["Test de Wilcoxon", "L'équivalent non paramétrique du t apparié, fondé sur les rangs des écarts."];
    return st.norm === "oui"
      ? ["ANOVA à mesures répétées + correction de Holm", "Elle tient compte du fait que chaque panéliste note tous les produits ; Holm corrige ensuite les comparaisons deux à deux."]
      : ["Test de Friedman + correction de Holm", "L'équivalent non paramétrique de l'ANOVA à mesures répétées, fondé sur les rangs."];
  };
  const render = () => {
    tp.querySelectorAll(".tp-q[data-for]").forEach(q => { q.hidden = !q.dataset.for.split(" ").includes(st.type); });
    const [t, w] = pick(); out.test.textContent = t; out.why.textContent = w;
  };
  tp.addEventListener("click", ev => {
    const b = ev.target.closest(".tp-opts button"); if (!b) return;
    const g = b.parentElement; st[g.dataset.q] = b.dataset.v;
    g.querySelectorAll("button").forEach(x => { x.classList.toggle("active", x === b); x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
    render();
  });
  tp.querySelectorAll(".tp-opts button").forEach(x => x.setAttribute("aria-pressed", x.classList.contains("active") ? "true" : "false"));
  render();
});
