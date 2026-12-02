window.Views = window.Views || {};

(function () {
  let filtroEstatuto = "Todos";

  window.Views["membros"] = function (container) {
    const state = window.Store.getState();
    const estatutos = ["Todos", "Tuno", "Sardinha", "Projeto"];

    const lista = state.membros.filter(
      (m) => filtroEstatuto === "Todos" || m.estatuto === filtroEstatuto
    );

    container.innerHTML = `
      <h1 class="page-title">Membros e Instrumentos</h1>
      <p class="page-subtitle">Distribuição de naipes, cargos e estatutos da ${state.grupo.nome}.</p>

      <section class="card">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 12px;">
          <h2 class="section-title" style="margin-bottom: 0;">${lista.length} MEMBROS</h2>
          <div style="display: flex; gap: 8px; flex-wrap: wrap;">
            ${estatutos.map((est) => `
              <button
                class="btn btn-filtro-est ${filtroEstatuto === est ? "btn-secondary" : ""}"
                data-est="${est}"
                style="${filtroEstatuto === est ? "text-decoration: underline;" : "background: transparent; color: var(--text-secondary);"}"
              >
                ${est}
              </button>
            `).join("")}
          </div>
        </div>

        ${lista.map((m) => `
          <div class="list-row">
            <div>
              <strong>${m.nome}</strong>
              <div class="text-muted">${m.cargo} · ${m.estatuto}</div>
            </div>
            <div>
              <span style="padding: 6px 12px; border: 1.5px solid var(--text-secondary); border-radius: 6px; font-weight: 600;">
                🎸 ${m.instrumento}
              </span>
            </div>
          </div>
        `).join("")}
      </section>
    `;

    container.querySelectorAll(".btn-filtro-est").forEach((btn) => {
      btn.addEventListener("click", () => {
        filtroEstatuto = btn.dataset.est;
        window.Router.navigate("membros");
      });
    });
  };
})();