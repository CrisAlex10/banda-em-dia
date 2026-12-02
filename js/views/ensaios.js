window.Views = window.Views || {};

(function () {
  let filtroAtual = "proximo"; // "proximo" ou "anterior"
  let mensagemSucesso = "";

  window.Views["ensaios"] = function (container) {
    const state = window.Store.getState();
    const lista = state.ensaios.filter((e) => e.estado === filtroAtual);

    container.innerHTML = `
      <h1 class="page-title">Ensaios</h1>
      <p class="page-subtitle">Organiza sessões e acompanha as confirmações do grupo.</p>

      <div style="display: flex; gap: 16px; align-items: center; flex-wrap: wrap; margin-bottom: 24px;">
        <button id="btn-ir-marcar" class="btn btn-primary">+ Marcar ensaio</button>
        ${mensagemSucesso ? `<div class="alert alert-success" style="margin-bottom: 0; flex: 1;">✓ ${mensagemSucesso}</div>` : ""}
      </div>

      <section class="card">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 12px;">
          <h2 class="section-title" style="margin-bottom: 0;">AGENDA DE ENSAIOS</h2>
          <div style="display: flex; gap: 12px;">
            <button class="btn ${filtroAtual === "proximo" ? "btn-secondary" : ""}" id="filtro-proximos" style="${filtroAtual === "proximo" ? "text-decoration: underline;" : "background: transparent; color: var(--text-secondary);"}">Próximos</button>
            <button class="btn ${filtroAtual === "anterior" ? "btn-secondary" : ""}" id="filtro-anteriores" style="${filtroAtual === "anterior" ? "text-decoration: underline;" : "background: transparent; color: var(--text-secondary);"}">Anteriores</button>
          </div>
        </div>

        ${lista.length === 0 ? `<p class="text-muted">Nenhum ensaio encontrado nesta categoria.</p>` : lista.map((e) => `
          <div class="list-row">
            <div>
              <strong>${e.dataLabel} · ${e.nome}</strong>
              <div class="text-muted">${e.horario} · ${e.local}</div>
              <div style="margin-top: 6px;">
                <span class="text-success">✓ ${e.confirmados} confirmados</span>
                &nbsp;·&nbsp;
                <span class="${e.pendentes > 0 ? "text-warning" : "text-muted"}">
                  ${e.pendentes > 0 ? `⏳ ${e.pendentes} por responder` : "0 por responder"}
                </span>
              </div>
            </div>
            <div style="display: flex; gap: 12px; align-items: center;">
              <span class="text-muted">${e.musicasIds.length} músicas</span>
              ${e.estado === "proximo" ? `
                <button class="btn btn-secondary btn-toggle-presenca" data-id="${e.id}">
                  ${e.utilizadorConfirmou ? "✓ Confirmado" : "Confirmar presença"}
                </button>
              ` : ""}
            </div>
          </div>
        `).join("")}
      </section>
    `;

    // Limpa o banner após mostrar uma vez
    mensagemSucesso = "";

    document.getElementById("btn-ir-marcar").addEventListener("click", () => {
      window.Router.navigate("marcar-ensaio");
    });

    document.getElementById("filtro-proximos").addEventListener("click", () => {
      filtroAtual = "proximo";
      window.Router.navigate("ensaios");
    });

    document.getElementById("filtro-anteriores").addEventListener("click", () => {
      filtroAtual = "anterior";
      window.Router.navigate("ensaios");
    });

    container.querySelectorAll(".btn-toggle-presenca").forEach((btn) => {
      btn.addEventListener("click", () => {
        window.Store.confirmarPresenca(Number(btn.dataset.id));
        window.Router.navigate("ensaios");
      });
    });
  };

  window.Views["marcar-ensaio"] = function (container) {
    const state = window.Store.getState();

    container.innerHTML = `
      <h1 class="page-title">Marcar ensaio</h1>
      <p class="page-subtitle">Define os detalhes e seleciona as músicas a preparar pelo grupo.</p>

      <form id="form-marcar-ensaio" class="card" novalidate>
        <h2 class="section-title">1. Detalhes</h2>

        <div class="form-group">
          <label class="form-label" for="ensaio-nome">Nome <span>* (obrigatório)</span></label>
          <input class="form-input" id="ensaio-nome" type="text" placeholder="Ex.: Ensaio geral" required />
        </div>

        <div class="form-group">
          <label class="form-label" for="ensaio-data">Data <span>* (obrigatório)</span></label>
          <input class="form-input" id="ensaio-data" type="date" required />
        </div>

        <div class="form-group">
          <label class="form-label" for="ensaio-horario">Horário <span>* (obrigatório)</span></label>
          <input class="form-input" id="ensaio-horario" type="text" value="20:30–22:30" required />
        </div>

        <div class="form-group">
          <label class="form-label" for="ensaio-local">Local <span>* (obrigatório)</span></label>
          <input class="form-input" id="ensaio-local" type="text" placeholder="Ex.: Lugar do Rio, Sala 2" required />
        </div>

        <div id="erro-formulario" class="alert alert-error" style="display: none;"></div>

        <h2 class="section-title" style="margin-top: 24px;">2. Repertório do ensaio</h2>
        <div style="display: flex; flex-direction: column; gap: 10px; margin-bottom: 24px;">
          ${state.musicas.map((m) => `
            <label style="display: flex; justify-content: space-between; align-items: center; padding: 12px 16px; border: 1.5px solid var(--text-secondary); border-radius: 8px; background: var(--bg-dominant); cursor: pointer;">
              <span>
                <input type="checkbox" name="musicas" value="${m.id}" ${m.emPreparacao ? "checked" : ""} style="margin-right: 10px;" />
                <strong>${m.titulo}</strong>
              </span>
              <span class="text-muted">${m.tonalidade} · ${m.bpm} BPM</span>
            </label>
          `).join("")}
        </div>

        <p class="text-muted" style="margin-bottom: 20px;">
          O ensaio ficará disponível para os ${state.membros.length} membros confirmarem presença.
        </p>

        <div style="display: flex; gap: 12px;">
          <button type="submit" class="btn btn-primary">✓ Guardar ensaio</button>
          <button type="button" id="btn-cancelar-ensaio" class="btn btn-secondary">Cancelar</button>
        </div>
      </form>
    `;

    document.getElementById("btn-cancelar-ensaio").addEventListener("click", () => {
      window.Router.navigate("ensaios");
    });

    document.getElementById("form-marcar-ensaio").addEventListener("submit", (e) => {
      e.preventDefault();
      const nomeEl = document.getElementById("ensaio-nome");
      const dataEl = document.getElementById("ensaio-data");
      const horarioEl = document.getElementById("ensaio-horario");
      const localEl = document.getElementById("ensaio-local");
      const erroBox = document.getElementById("erro-formulario");

      [nomeEl, dataEl, horarioEl, localEl].forEach((el) => el.classList.remove("input-error"));

      if (!nomeEl.value.trim() || !dataEl.value || !horarioEl.value.trim() || !localEl.value.trim()) {
        if (!nomeEl.value.trim()) nomeEl.classList.add("input-error");
        if (!dataEl.value) dataEl.classList.add("input-error");
        if (!horarioEl.value.trim()) horarioEl.classList.add("input-error");
        if (!localEl.value.trim()) localEl.classList.add("input-error");

        erroBox.textContent = "⚠ ✕ Erro de validação: Preenche todos os campos obrigatórios (* obrigatório) antes de guardar.";
        erroBox.style.display = "block";
        return;
      }

      const musicasIds = Array.from(document.querySelectorAll('input[name="musicas"]:checked')).map((cb) => Number(cb.value));

      const novo = window.Store.adicionarEnsaio({
        nome: nomeEl.value,
        data: dataEl.value,
        horario: horarioEl.value,
        local: localEl.value,
        musicasIds
      });

      filtroAtual = "proximo";
      mensagemSucesso = `Sucesso: "${novo.nome}" agendado para ${novo.dataLabel} (${novo.horario}) e disponível para o grupo.`;
      window.Router.navigate("ensaios");
    });
  };
})();