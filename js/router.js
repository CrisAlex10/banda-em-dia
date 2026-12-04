window.Views = window.Views || {};

window.Router = (function () {
  let currentRoute = "visao-geral";
  let currentParams = {};

  const routeTitles = {
    "visao-geral": "ISMATUNA / VISÃO GERAL",
    "ensaios": "ISMATUNA / ENSAIOS",
    "marcar-ensaio": "ISMATUNA / ENSAIOS / MARCAR ENSAIO",
    "repertorio": "ISMATUNA / REPERTÓRIO",
    "detalhe-musica": "ISMATUNA / REPERTÓRIO / DETALHE",
    "alinhamentos": "ISMATUNA / ALINHAMENTOS",
    "materiais": "ISMATUNA / MATERIAIS",
    "membros": "ISMATUNA / MEMBROS"
  };

  function updateActiveNav(route) {
    const navRoute =
      route === "marcar-ensaio" ? "ensaios" :
      route === "detalhe-musica" ? "repertorio" :
      route;

    document.querySelectorAll(".nav-link, .mobile-nav button").forEach((btn) => {
      const isMatch = btn.dataset.route === navRoute;
      btn.classList.toggle("active", isMatch);
      if (btn.classList.contains("nav-link")) {
        const label = btn.textContent.replace(/^●\s*/, "");
        btn.textContent = isMatch ? `● ${label}` : label;
      }
    });

    const breadcrumb = document.getElementById("breadcrumb");
    if (breadcrumb) {
      breadcrumb.textContent = routeTitles[route] || "ISMATUNA";
    }
  }

  function renderVisaoGeral(container) {
    const state = window.Store.getState();
    const proximoEnsaio = state.ensaios.find((e) => e.estado === "proximo") || state.ensaios[0];
    const totalMembros = state.membros.length;
    const musicasPreparar = state.musicas.filter((m) => m.emPreparacao);
    const totalProximos = state.ensaios.filter((e) => e.estado === "proximo").length;

    container.innerHTML = `
      <h1 class="page-title">Tudo afinado para o próximo ensaio.</h1>
      <p class="page-subtitle">Ensaios, repertório e preparação. O teu grupo num só lugar.</p>

      ${proximoEnsaio ? `
        <article class="card card-dark">
          <div style="font-weight: 600; margin-bottom: 8px;">📅 ${proximoEnsaio.diaSemana}</div>
          <h2 style="font-size: 28px; margin-bottom: 8px;">${proximoEnsaio.nome}</h2>
          <p style="margin-bottom: 20px; opacity: 0.92;">
            ${proximoEnsaio.horario} · ${proximoEnsaio.local} &nbsp;/&nbsp;
            ✓ ${proximoEnsaio.confirmados} de ${totalMembros} confirmados
            (⏳ ${proximoEnsaio.pendentes} pendentes)
          </p>
          <button id="btn-confirmar-presenca" class="btn btn-primary">
            ${proximoEnsaio.utilizadorConfirmou ? "✓ Presença confirmada (Anular)" : "✓ Confirmar presença"}
          </button>
        </article>
      ` : ""}

      <div class="grid-3">
        <div class="card">
          <div style="font-size: 28px; font-weight: 700;">${String(state.musicas.length).padStart(2, "0")}</div>
          <div class="text-muted">músicas no repertório</div>
        </div>
        <div class="card">
          <div style="font-size: 28px; font-weight: 700;">${String(totalProximos).padStart(2, "0")}</div>
          <div class="text-muted">ensaios agendados</div>
        </div>
        <div class="card">
        <div style="font-size: 28px; font-weight: 700;">${String((state.atuacoes || []).length).padStart(2, "0")}</div>
        <div class="text-muted">atuações a chegar</div>
        </div>
      </div>

      <section class="card">
        <h2 class="section-title">A preparar para o próximo ensaio</h2>
        <div>
          ${musicasPreparar.map((m) => `
            <div class="list-row">
              <strong>🎵 ${m.titulo}</strong>
              <span class="text-muted">${m.tonalidade} · ${m.bpm} BPM · ${m.tipoMaterial}</span>
              <button class="btn btn-secondary btn-abrir-musica" data-id="${m.id}">Abrir cifra →</button>
            </div>
          `).join("")}
        </div>
      </section>
    `;

    const btnConfirmar = document.getElementById("btn-confirmar-presenca");
    if (btnConfirmar && proximoEnsaio) {
      btnConfirmar.addEventListener("click", () => {
        window.Store.confirmarPresenca(proximoEnsaio.id);
        navigate("visao-geral");
      });
    }

    container.querySelectorAll(".btn-abrir-musica").forEach((btn) => {
      btn.addEventListener("click", () => {
        navigate("detalhe-musica", { id: Number(btn.dataset.id) });
      });
    });
  }

  function navigate(route, params = {}) {
    currentRoute = route;
    currentParams = params;
    updateActiveNav(route);

    const container = document.getElementById("app-content");
    if (!container) return;

    if (route === "visao-geral") {
      renderVisaoGeral(container);
    } else if (window.Views[route]) {
      window.Views[route](container, params);
    } else {
      container.innerHTML = `
        <div class="card">
          <h1 class="page-title">${routeTitles[route] || route}</h1>
          <p class="text-muted">Módulo pronto a ligar no próximo passo.</p>
        </div>
      `;
    }
  }

  function init() {
    document.querySelectorAll("[data-route]").forEach((btn) => {
      btn.addEventListener("click", () => navigate(btn.dataset.route));
    });

    const memberCount = document.getElementById("sidebar-member-count");
    if (memberCount) {
      memberCount.textContent = `${window.Store.getState().membros.length} membros · Tuna`;
    }

    navigate("visao-geral");
  }

  document.addEventListener("DOMContentLoaded", init);

  return { navigate };
})();