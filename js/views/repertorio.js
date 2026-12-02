window.Views = window.Views || {};

(function () {
  let filtroEstado = "todas"; // "todas", "preparar", "favoritas"
  let termoPesquisa = "";
  let mostrarFormNova = false;
  let mensagemSucesso = "";
  let abaAtiva = "cifra"; // "cifra", "letra", "coreografia", "notas"

  window.Views["repertorio"] = function (container) {
    const state = window.Store.getState();

    const musicasFiltradas = state.musicas.filter((m) => {
      const matchTexto =
        m.titulo.toLowerCase().includes(termoPesquisa.toLowerCase()) ||
        m.tonalidade.toLowerCase().includes(termoPesquisa.toLowerCase());

      if (!matchTexto) return false;
      if (filtroEstado === "preparar") return m.emPreparacao;
      if (filtroEstado === "favoritas") return m.favorita;
      return true;
    });

    container.innerHTML = `
      <h1 class="page-title">Repertório</h1>
      <p class="page-subtitle">Catálogo oficial de cifras, letras e arranjos da ISMAtuna.</p>

      <div style="display: flex; gap: 16px; align-items: center; flex-wrap: wrap; margin-bottom: 24px;">
        <button id="btn-toggle-nova-musica" class="btn btn-primary">
          ${mostrarFormNova ? "✕ Fechar formulário" : "+ Adicionar música"}
        </button>
        <input
          id="input-pesquisa-musica"
          class="form-input"
          type="search"
          placeholder="🔍 Pesquisar por título ou tom..."
          value="${termoPesquisa}"
          style="flex: 1; min-width: 240px; max-width: 100%;"
        />
      </div>

      ${mensagemSucesso ? `<div class="alert alert-success">✓ ${mensagemSucesso}</div>` : ""}

      ${mostrarFormNova ? `
        <form id="form-nova-musica" class="card" novalidate>
          <h2 class="section-title">Nova música no repertório</h2>

          <div class="grid-2" style="grid-template-columns: 1fr 1fr;">
            <div class="form-group">
              <label class="form-label" for="mus-titulo">Título <span>* (obrigatório)</span></label>
              <input class="form-input" id="mus-titulo" type="text" placeholder="Ex.: Serenata ao Luar" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="mus-tom">Tonalidade <span>* (obrigatório)</span></label>
              <input class="form-input" id="mus-tom" type="text" placeholder="Ex.: Ré maior" required />
            </div>
          </div>

          <div class="grid-2" style="grid-template-columns: 1fr 1fr;">
            <div class="form-group">
              <label class="form-label" for="mus-bpm">BPM</label>
              <input class="form-input" id="mus-bpm" type="number" value="100" min="40" max="220" />
            </div>
            <div class="form-group">
              <label class="form-label" for="mus-duracao">Duração (mm:ss)</label>
              <input class="form-input" id="mus-duracao" type="text" value="3:30" />
            </div>
          </div>

          <div class="form-group">
            <label class="form-label" for="mus-cifra">Cifra / Acordes</label>
            <textarea class="form-input" id="mus-cifra" rows="4" placeholder="INTRO:\nD   A   Bm   G"></textarea>
          </div>

          <div class="form-group">
            <label class="form-label" for="mus-letra">Letra</label>
            <textarea class="form-input" id="mus-letra" rows="3" placeholder="Escreve aqui a letra da música..."></textarea>
          </div>

          <div id="erro-nova-musica" class="alert alert-error" style="display: none;"></div>

          <button type="submit" class="btn btn-primary">✓ Guardar música</button>
        </form>
      ` : ""}

      <section class="card">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 12px;">
          <h2 class="section-title" style="margin-bottom: 0;">${musicasFiltradas.length} MÚSICAS</h2>
          <div style="display: flex; gap: 8px; flex-wrap: wrap;">
            <button class="btn filtro-rep ${filtroEstado === "todas" ? "btn-secondary" : ""}" data-filtro="todas" style="${filtroEstado === "todas" ? "text-decoration: underline;" : "background: transparent; color: var(--text-secondary);"}">Todas</button>
            <button class="btn filtro-rep ${filtroEstado === "preparar" ? "btn-secondary" : ""}" data-filtro="preparar" style="${filtroEstado === "preparar" ? "text-decoration: underline;" : "background: transparent; color: var(--text-secondary);"}">A preparar</button>
            <button class="btn filtro-rep ${filtroEstado === "favoritas" ? "btn-secondary" : ""}" data-filtro="favoritas" style="${filtroEstado === "favoritas" ? "text-decoration: underline;" : "background: transparent; color: var(--text-secondary);"}">Favoritas</button>
          </div>
        </div>

        ${musicasFiltradas.length === 0 ? `<p class="text-muted">Nenhuma música encontrada com esses critérios.</p>` : musicasFiltradas.map((m) => `
          <div class="list-row">
            <div>
              <strong>🎵 ${m.titulo}</strong>
              ${m.emPreparacao ? `<span class="text-success" style="margin-left: 8px; font-size: 14px;">[✓ A preparar]</span>` : ""}
              <div class="text-muted">${m.tonalidade} · ${m.bpm} BPM · ${m.duracao} · ${m.tipoMaterial}</div>
            </div>
            <div style="display: flex; gap: 10px; align-items: center;">
              <button class="btn btn-secondary btn-fav" data-id="${m.id}" title="Marcar como favorita">
                ${m.favorita ? "★ Favorita" : "☆ Favorita"}
              </button>
              <button class="btn btn-secondary btn-detalhe" data-id="${m.id}">Abrir cifra →</button>
            </div>
          </div>
        `).join("")}
      </section>
    `;

    mensagemSucesso = "";

    const inputPesq = document.getElementById("input-pesquisa-musica");
    inputPesq.addEventListener("input", (e) => {
      termoPesquisa = e.target.value;
      const pos = e.target.selectionStart;
      window.Router.navigate("repertorio");
      const novoInput = document.getElementById("input-pesquisa-musica");
      if (novoInput) {
        novoInput.focus();
        novoInput.setSelectionRange(pos, pos);
      }
    });

    document.getElementById("btn-toggle-nova-musica").addEventListener("click", () => {
      mostrarFormNova = !mostrarFormNova;
      window.Router.navigate("repertorio");
    });

    container.querySelectorAll(".filtro-rep").forEach((btn) => {
      btn.addEventListener("click", () => {
        filtroEstado = btn.dataset.filtro;
        window.Router.navigate("repertorio");
      });
    });

    container.querySelectorAll(".btn-fav").forEach((btn) => {
      btn.addEventListener("click", () => {
        window.Store.toggleFavorita(Number(btn.dataset.id));
        window.Router.navigate("repertorio");
      });
    });

    container.querySelectorAll(".btn-detalhe").forEach((btn) => {
      btn.addEventListener("click", () => {
        abaAtiva = "cifra";
        window.Router.navigate("detalhe-musica", { id: Number(btn.dataset.id) });
      });
    });

    const formNova = document.getElementById("form-nova-musica");
    if (formNova) {
      formNova.addEventListener("submit", (e) => {
        e.preventDefault();
        const tituloEl = document.getElementById("mus-titulo");
        const tomEl = document.getElementById("mus-tom");
        const erroEl = document.getElementById("erro-nova-musica");

        tituloEl.classList.remove("input-error");
        tomEl.classList.remove("input-error");

        if (!tituloEl.value.trim() || !tomEl.value.trim()) {
          if (!tituloEl.value.trim()) tituloEl.classList.add("input-error");
          if (!tomEl.value.trim()) tomEl.classList.add("input-error");
          erroEl.textContent = "⚠ ✕ Erro: Preenche o título e a tonalidade (* obrigatório) antes de guardar.";
          erroEl.style.display = "block";
          return;
        }

        const nova = window.Store.adicionarMusica({
          titulo: tituloEl.value,
          tonalidade: tomEl.value,
          bpm: document.getElementById("mus-bpm").value,
          duracao: document.getElementById("mus-duracao").value,
          cifra: document.getElementById("mus-cifra").value,
          letra: document.getElementById("mus-letra").value
        });

        mostrarFormNova = false;
        mensagemSucesso = `Música "${nova.titulo}" adicionada ao repertório.`;
        window.Router.navigate("repertorio");
      });
    }
  };

  window.Views["detalhe-musica"] = function (container, params = {}) {
    const state = window.Store.getState();
    const musica = state.musicas.find((m) => m.id === params.id) || state.musicas[0];

    if (!musica) {
      container.innerHTML = `<div class="card"><p>Música não encontrada.</p></div>`;
      return;
    }

    const conteudosAba = {
      cifra: `<pre style="font-family: 'Courier New', monospace; font-size: 16px; line-height: 1.6; white-space: pre-wrap;">${musica.cifra}</pre>`,
      letra: `<p style="white-space: pre-line; line-height: 1.7;">${musica.letra}</p>`,
      coreografia: `<p style="white-space: pre-line; line-height: 1.7;">${musica.coreografia}</p>`,
      notas: `<p style="white-space: pre-line; line-height: 1.7;">${musica.notas}</p>`
    };

    const titulosAba = {
      cifra: "Cifra da versão do grupo",
      letra: "Letra completa",
      coreografia: "Notas de coreografia",
      notas: "Notas técnicas de ensaio"
    };

    container.innerHTML = `
      <div style="margin-bottom: 16px;">
        <button id="btn-voltar-rep" class="btn btn-secondary">← Voltar ao Repertório</button>
      </div>

      <h1 class="page-title">${musica.titulo}</h1>
      <p class="page-subtitle">${musica.tonalidade.toUpperCase()} · ${musica.bpm} BPM · ${musica.compasso} · ${musica.duracao}</p>

      <div class="grid-2">
        <div>
          <div class="card" style="padding: 12px 16px; display: flex; gap: 12px; flex-wrap: wrap;">
            ${["cifra", "letra", "coreografia", "notas"].map((aba) => `
              <button
                class="btn btn-aba ${abaAtiva === aba ? "btn-secondary" : ""}"
                data-aba="${aba}"
                style="${abaAtiva === aba ? "text-decoration: underline;" : "background: transparent; color: var(--text-secondary);"} text-transform: uppercase;"
              >
                ${aba}
              </button>
            `).join("")}
          </div>

          <article class="card">
            <h2 class="section-title">${titulosAba[abaAtiva]}</h2>
            ${conteudosAba[abaAtiva]}
          </article>
        </div>

        <aside class="card" style="height: fit-content;">
          <h2 class="section-title">Preparar esta música</h2>
          <div style="display: flex; flex-direction: column; gap: 12px; margin-bottom: 24px;">
            <button id="btn-ir-materiais-audio" class="btn btn-primary">🎵 Ouvir gravação</button>
            <button id="btn-ir-materiais-video" class="btn btn-secondary">🎬 Ver coreografia</button>
          </div>

          <div style="display: flex; flex-direction: column; gap: 12px;">
            <div>
              <strong>Estado de ensaio:</strong>
              <div class="${musica.emPreparacao ? "text-success" : "text-muted"}">
                ${musica.emPreparacao ? "✓ A preparar (Ativo)" : "No arquivo do repertório"}
              </div>
            </div>
            <div>
              <strong>Materiais disponíveis:</strong>
              <div class="text-muted">${musica.tipoMaterial}</div>
            </div>
          </div>
        </aside>
      </div>
    `;

    document.getElementById("btn-voltar-rep").addEventListener("click", () => {
      window.Router.navigate("repertorio");
    });

    container.querySelectorAll(".btn-aba").forEach((btn) => {
      btn.addEventListener("click", () => {
        abaAtiva = btn.dataset.aba;
        window.Router.navigate("detalhe-musica", { id: musica.id });
      });
    });

    document.getElementById("btn-ir-materiais-audio").addEventListener("click", () => {
      window.Router.navigate("materiais", { musicaId: musica.id });
    });

    document.getElementById("btn-ir-materiais-video").addEventListener("click", () => {
      window.Router.navigate("materiais", { musicaId: musica.id });
    });
  };
})();