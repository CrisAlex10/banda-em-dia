window.Views = window.Views || {};

(function () {
  let tempoAtual = "00:00";
  let aReproduzir = false;
  let velocidade = "1x";
  let mostrarFormMarcacao = false;

  window.Views["materiais"] = function (container, params = {}) {
    const state = window.Store.getState();
    const musica =
      state.musicas.find((m) => m.id === params.musicaId) || state.musicas[0];

    if (!musica) {
      container.innerHTML = `<div class="card"><p>Sem músicas disponíveis.</p></div>`;
      return;
    }

    container.innerHTML = `
      <h1 class="page-title">Materiais de preparação</h1>
      <p class="page-subtitle">Consulta o vídeo de coreografia, ouve o áudio do ensaio e navega por marcações temporais.</p>

      <div class="form-group" style="max-width: 400px;">
        <label class="form-label" for="select-musica-mat">Música selecionada</label>
        <select id="select-musica-mat" class="form-input">
          ${state.musicas.map((m) => `
            <option value="${m.id}" ${m.id === musica.id ? "selected" : ""}>${m.titulo} (${m.tonalidade})</option>
          `).join("")}
        </select>
      </div>

      <div class="grid-2">
        <!-- Coluna Esquerda: Vídeo e Coreografia -->
        <article class="card">
          <h2 class="section-title">${musica.titulo} · Frente de palco</h2>
          <div style="background: var(--bg-dark); color: var(--bg-dominant); border-radius: 8px; height: 240px; display: flex; flex-direction: column; align-items: center; justify-content: center; margin-bottom: 20px; gap: 12px;">
            <span style="font-size: 40px;">${aReproduzir ? "⏸" : "▶"}</span>
            <span>${aReproduzir ? `A reproduzir (${tempoAtual})` : `Pronto a reproduzir (${tempoAtual})`}</span>
          </div>

          <h3 style="font-size: 18px; margin-bottom: 10px;">Notas de coreografia</h3>
          <p class="text-muted" style="white-space: pre-line;">${musica.coreografia}</p>
        </article>

        <!-- Coluna Direita: Áudio e Timestamps -->
        <aside class="card">
          <h2 class="section-title">Áudio do ensaio</h2>

          <div style="display: flex; gap: 10px; align-items: center; margin-bottom: 16px; flex-wrap: wrap;">
            <button id="btn-play-pause" class="btn btn-secondary">
              ${aReproduzir ? "⏸ Pausar" : "▶ Reproduzir"}
            </button>
            <button id="btn-velocidade" class="btn btn-secondary">Velocidade: ${velocidade}</button>
          </div>

          <div class="text-muted" style="margin-bottom: 20px;">
            <strong>${tempoAtual}</strong> / ${musica.duracao} · ${musica.bpm} BPM · ${musica.compasso}
          </div>

          <h3 style="font-size: 18px; margin-bottom: 12px;">Marcações (Timestamps)</h3>
          <div style="margin-bottom: 20px;">
            ${musica.marcacoes.map((mk) => `
              <div class="list-row" style="padding: 10px 0;">
                <button class="btn btn-secondary btn-saltar-tempo" data-tempo="${mk.tempo}" style="padding: 6px 12px;">
                  ⏱ ${mk.tempo}
                </button>
                <span style="flex: 1;">${mk.descricao}</span>
              </div>
            `).join("")}
          </div>

          <button id="btn-toggle-marcacao" class="btn btn-primary" style="width: 100%;">
            ${mostrarFormMarcacao ? "✕ Cancelar" : "+ Adicionar marcação"}
          </button>

          ${mostrarFormMarcacao ? `
            <form id="form-marcacao" style="margin-top: 16px;" novalidate>
              <div class="form-group">
                <label class="form-label" for="mk-tempo">Minuto:Segundo <span>* (obrigatório)</span></label>
                <input id="mk-tempo" class="form-input" type="text" placeholder="Ex.: 01:45" required />
              </div>
              <div class="form-group">
                <label class="form-label" for="mk-desc">Descrição <span>* (obrigatório)</span></label>
                <input id="mk-desc" class="form-input" type="text" placeholder="Ex.: Solo de guitarra" required />
              </div>
              <div id="erro-marcacao" class="alert alert-error" style="display: none;"></div>
              <button type="submit" class="btn btn-secondary" style="width: 100%;">✓ Guardar marcação</button>
            </form>
          ` : ""}
        </aside>
      </div>
    `;

    document.getElementById("select-musica-mat").addEventListener("change", (e) => {
      tempoAtual = "00:00";
      aReproduzir = false;
      window.Router.navigate("materiais", { musicaId: Number(e.target.value) });
    });

    document.getElementById("btn-play-pause").addEventListener("click", () => {
      aReproduzir = !aReproduzir;
      window.Router.navigate("materiais", { musicaId: musica.id });
    });

    document.getElementById("btn-velocidade").addEventListener("click", () => {
      const opcoes = ["0.75x", "1x", "1.25x"];
      velocidade = opcoes[(opcoes.indexOf(velocidade) + 1) % opcoes.length];
      window.Router.navigate("materiais", { musicaId: musica.id });
    });

    container.querySelectorAll(".btn-saltar-tempo").forEach((btn) => {
      btn.addEventListener("click", () => {
        tempoAtual = btn.dataset.tempo;
        aReproduzir = true;
        window.Router.navigate("materiais", { musicaId: musica.id });
      });
    });

    document.getElementById("btn-toggle-marcacao").addEventListener("click", () => {
      mostrarFormMarcacao = !mostrarFormMarcacao;
      window.Router.navigate("materiais", { musicaId: musica.id });
    });

    const formMk = document.getElementById("form-marcacao");
    if (formMk) {
      formMk.addEventListener("submit", (e) => {
        e.preventDefault();
        const tempoEl = document.getElementById("mk-tempo");
        const descEl = document.getElementById("mk-desc");
        const erroEl = document.getElementById("erro-marcacao");

        if (!tempoEl.value.trim() || !descEl.value.trim()) {
          erroEl.textContent = "⚠ ✕ Preenche o tempo (mm:ss) e a descrição.";
          erroEl.style.display = "block";
          return;
        }

        window.Store.adicionarMarcacao(musica.id, tempoEl.value, descEl.value);
        mostrarFormMarcacao = false;
        window.Router.navigate("materiais", { musicaId: musica.id });
      });
    }
  };
})();