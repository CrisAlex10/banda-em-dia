window.Views = window.Views || {};

(function () {
  let mostrarSeletorMusica = false;
  let mostrarFormAtuacao = false;
  let draggedMemberId = null;

  function formatarDuracaoTotal(segundos) {
    const min = Math.floor(segundos / 60);
    const seg = segundos % 60;
    return `${min} min ${String(seg).padStart(2, "0")} s`;
  }

  function getPrioridadeInstrumento(instrumento = "") {
    const inst = instrumento.toLowerCase();
    if (inst.includes("estandarte")) return 0; // Pontas
    if (inst.includes("tambor")) return 1;     // Depois das pontas
    if (inst.includes("pandeireta")) return 2; // Depois do tambor
    if (inst.includes("guitarra") || inst.includes("cavaquinho") || inst.includes("viola")) return 3; // Depois das pandeiretas
    if (inst.includes("bandolim")) return 4;   // Meio-meio
    if (inst.includes("cajon")) return 1;      // Zona de percussão
    return 3;
  }

  function ordenarSimetrico(listaMembros) {
    const ordenados = [...listaMembros].sort(
      (a, b) => getPrioridadeInstrumento(a.instrumento) - getPrioridadeInstrumento(b.instrumento)
    );
    const esquerda = [];
    const direita = [];
    ordenados.forEach((membro, index) => {
      if (index % 2 === 0) esquerda.push(membro.id);
      else direita.unshift(membro.id);
    });
    return [...esquerda, ...direita];
  }

  // Regra: Nenhum Tuno nem Sardinha vai para a linha de trás
  function recomendarFormacao(membrosConfirmados) {
    const frenteMembros = membrosConfirmados.filter((m) => {
      const est = (m.estatuto || "").toLowerCase();
      return est === "tuno" || est === "sardinha";
    });
    const trasMembros = membrosConfirmados.filter((m) => {
      const est = (m.estatuto || "").toLowerCase();
      return est !== "tuno" && est !== "sardinha";
    });

    return {
      frente: ordenarSimetrico(frenteMembros),
      tras: ordenarSimetrico(trasMembros)
    };
  }

  function normalizarFormacao(formacao) {
    if (Array.isArray(formacao)) {
      return { frente: formacao, tras: [] };
    }
    return {
      frente: (formacao && formacao.frente) || [],
      tras: (formacao && formacao.tras) || []
    };
  }

  window.Views["alinhamentos"] = function (container) {
    const state = window.Store.getState();
    const { musicas, membros } = state;
    const atuacoes = state.atuacoes || [];
    const atuacao = window.Store.getAtuacaoAtiva();

    if (!atuacao) {
      container.innerHTML = `<div class="card"><p>Sem atuações registadas.</p></div>`;
      return;
    }

    const confirmadosIds = atuacao.confirmadosIds || membros.map((m) => m.id);
    const formacao = normalizarFormacao(atuacao.formacaoPalco);
    const cajonPorMusica = atuacao.cajonPorMusica || {};

    const musicasNoSet = atuacao.musicasIds
      .map((id) => musicas.find((m) => m.id === id))
      .filter(Boolean);

    const musicasDisponiveis = musicas.filter(
      (m) => !atuacao.musicasIds.includes(m.id)
    );

    const totalSegundos = musicasNoSet.reduce(
      (acc, m) => acc + (m.duracaoSegundos || 0),
      0
    );

    const membrosConfirmados = membros.filter((m) => confirmadosIds.includes(m.id));
    const membrosFrente = formacao.frente.map((id) => membros.find((m) => m.id === id)).filter(Boolean);
    const membrosTras = formacao.tras.map((id) => membros.find((m) => m.id === id)).filter(Boolean);

    const colocadosIds = new Set([...formacao.frente, ...formacao.tras]);
    const membrosPorColocar = membrosConfirmados.filter((m) => !colocadosIds.has(m.id));

    const rotacaoCajon = musicasNoSet
      .map((m, idx) => {
        const mId = cajonPorMusica[m.id];
        const pessoa = membros.find((p) => p.id === mId);
        return pessoa
          ? `<div><strong>${String(idx + 1).padStart(2, "0")}.</strong> ${m.titulo} → <strong>${pessoa.nome}</strong></div>`
          : null;
      })
      .filter(Boolean);

    function renderCardPalco(m, idx, linha) {
      return `
        <div class="stage-card" draggable="true" data-id="${m.id}" data-origin="${linha}">
          <span class="stage-badge">Pos. ${idx + 1} · ${m.estatuto}</span>
          <strong>${m.nome}</strong>
          <span class="text-muted" style="font-size: 14px;">${m.instrumento}</span>
          <button class="btn-remover-palco" data-id="${m.id}" style="margin-top: 4px; background: none; border: none; color: var(--state-error); font-weight: 700; cursor: pointer; font-size: 13px;">✕ Retirar</button>
        </div>
      `;
    }

    container.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: flex-end; flex-wrap: wrap; gap: 16px; margin-bottom: 20px;">
        <div>
          <h1 class="page-title">Alinhamento da atuação</h1>
          <p class="page-subtitle" style="margin-bottom: 0;">${atuacao.nomeEvento} · ${atuacao.dataLabel} · ${atuacao.local}</p>
        </div>

        <div style="display: flex; gap: 10px; align-items: center; flex-wrap: wrap;">
          <label style="font-weight: 600; font-size: 14px;">
            Atuação:
            <select id="select-atuacao-ativa" class="form-input" style="margin-left: 6px; padding: 8px 12px;">
              ${atuacoes.map((a) => `
                <option value="${a.id}" ${a.id === atuacao.id ? "selected" : ""}>${a.nomeEvento}</option>
              `).join("")}
            </select>
          </label>
          <button id="btn-toggle-nova-atuacao" class="btn btn-secondary">
            ${mostrarFormAtuacao ? "✕ Fechar" : "+ Nova atuação"}
          </button>
        </div>
      </div>

      ${mostrarFormAtuacao ? `
        <form id="form-nova-atuacao" class="card" novalidate>
          <h2 class="section-title">Adicionar nova atuação</h2>
          <div class="grid-2" style="grid-template-columns: 1fr 1fr;">
            <div class="form-group">
              <label class="form-label" for="at-nome">Nome do evento <span>* (obrigatório)</span></label>
              <input id="at-nome" class="form-input" type="text" placeholder="Ex.: Queima das Fitas" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="at-data">Data e hora <span>* (obrigatório)</span></label>
              <input id="at-data" class="form-input" type="text" placeholder="Ex.: 15 maio 2027 · 22:00" required />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label" for="at-local">Local <span>* (obrigatório)</span></label>
            <input id="at-local" class="form-input" type="text" placeholder="Ex.: Portimão Arena" required />
          </div>
          <div id="erro-nova-atuacao" class="alert alert-error" style="display: none;"></div>
          <button type="submit" class="btn btn-secondary">✓ Criar atuação</button>
        </form>
      ` : ""}

      <!-- SECÇÃO 1: FORMAÇÃO EM PALCO (2 LINHAS SEM LIMITE) + CAJÓN -->
      <section class="card">
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; margin-bottom: 16px;">
          <div>
            <h2 class="section-title" style="margin-bottom: 4px;">Formação em Palco (Drag & Drop)</h2>
            <p class="text-muted" style="font-size: 15px;">
              Duas linhas independentes sem limite de pessoas. Na recomendação, Tunos e Sardinhas ficam sempre na 1.ª Linha.
            </p>
          </div>
          <div style="display: flex; gap: 10px; flex-wrap: wrap;">
            <button id="btn-recomendar-palco" class="btn btn-primary">✨ Recomendar por instrumento</button>
            <button id="btn-limpar-palco" class="btn btn-secondary">Limpar palco</button>
          </div>
        </div>

        <div class="grid-2" style="grid-template-columns: 3fr 1fr; align-items: stretch;">
          <!-- Coluna das 2 Linhas de Palco -->
          <div style="min-width: 0; display: flex; flex-direction: column; gap: 18px;">

          <!-- 1.ª LINHA (FRENTE) -->
            <div>
              <div style="display: flex; justify-content: space-between; font-size: 13px; font-weight: 700; color: var(--bg-dark); margin-bottom: 6px; padding: 0 4px;">
                <span>1.ª LINHA — FRENTE DE PALCO · TUNOS E SARDINHAS (${membrosFrente.length} pessoas)</span>
                <span>◀ PONTA ESQ · CENTRO · PONTA DIR ▶</span>
              </div>
              <div id="zona-frente" class="stage-dropzone stage-row" data-linha="frente" aria-label="1.ª Linha — Frente de Palco">
                ${membrosFrente.length === 0
                  ? `<span class="text-muted">Arrasta membros para a 1.ª linha ou clica em "Recomendar por instrumento".</span>`
                  : membrosFrente.map((m, idx) => renderCardPalco(m, idx, "frente")).join("")
                }
              </div>
            </div>

            
            <!-- 2.ª LINHA (TRÁS) -->
            <div>
              <div style="display: flex; justify-content: space-between; font-size: 13px; font-weight: 700; color: var(--text-secondary); margin-bottom: 6px; padding: 0 4px;">
                <span>2.ª LINHA — TRÁS (${membrosTras.length} pessoas)</span>
                <span>◀ ESQ · CENTRO · DIR ▶</span>
              </div>
              <div id="zona-tras" class="stage-dropzone stage-row" data-linha="tras" aria-label="2.ª Linha — Trás">
                ${membrosTras.length === 0
                  ? `<span class="text-muted">Sem elementos na 2.ª linha (arrasta para aqui se necessário).</span>`
                  : membrosTras.map((m, idx) => renderCardPalco(m, idx, "tras")).join("")
                }
              </div>
            </div>

            
          </div>

          <!-- Posto Fixo à Parte: Cajón -->
          <aside style="display: flex; flex-direction: column;">
            <div style="font-size: 13px; font-weight: 700; color: var(--text-secondary); margin-bottom: 6px;">
              POSTO FIXO (À PARTE)
            </div>
            <div style="flex: 1; padding: 14px; border: 2px solid var(--bg-dark); border-radius: 8px; background: var(--bg-dominant); display: flex; flex-direction: column; gap: 8px;">
              <div style="font-weight: 700; font-size: 16px;">🥁 Cajón</div>
              <p class="text-muted" style="font-size: 14px;">
                Fica sempre nesta lateral. Define quem toca em cada música abaixo no Set Principal:
              </p>
              <div style="font-size: 14px; display: flex; flex-direction: column; gap: 4px;">
                ${rotacaoCajon.length > 0
                  ? rotacaoCajon.join("")
                  : `<span class="text-muted">Nenhum membro atribuído ainda.</span>`
                }
              </div>
            </div>
          </aside>
        </div>

        <!-- Banco de Membros Confirmados -->
        <div style="margin-top: 20px;">
          <strong style="display: block; margin-bottom: 8px;">
            Disponíveis / Confirmados por colocar (${membrosPorColocar.length} de ${membrosConfirmados.length} confirmados):
          </strong>
          <div id="zona-banco" class="stage-dropzone" style="min-height: 76px; justify-content: flex-start;">
            ${membrosPorColocar.length === 0
              ? `<span class="text-success">✓ Todos os membros confirmados estão colocados no palco.</span>`
              : membrosPorColocar.map((m) => `
                  <div class="stage-card" draggable="true" data-id="${m.id}" data-origin="banco">
                    <span class="stage-badge">${m.estatuto}</span>
                    <strong>${m.nome}</strong>
                    <span class="text-muted" style="font-size: 14px;">${m.instrumento}</span>
                  </div>
                `).join("")
            }
          </div>
        </div>
      </section>

      <!-- SECÇÃO 2: SET PRINCIPAL (MÚSICAS + QUEM TOCA CAJÓN) -->
      <section class="card">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 12px;">
          <div>
            <h2 class="section-title" style="margin-bottom: 4px;">${atuacao.nomeSet}</h2>
            <span class="text-muted" style="font-weight: 600;">
              ${musicasNoSet.length} músicas · ${formatarDuracaoTotal(totalSegundos)}
            </span>
          </div>
          <button id="btn-toggle-add-set" class="btn btn-secondary">
            ${mostrarSeletorMusica ? "✕ Fechar lista" : "+ Adicionar música ao set"}
          </button>
        </div>

        ${mostrarSeletorMusica ? `
          <div style="padding: 16px; background: var(--bg-dominant); border-radius: 8px; margin-bottom: 20px;">
            <strong style="display: block; margin-bottom: 10px;">Escolher música do repertório:</strong>
            ${musicasDisponiveis.length === 0
              ? `<p class="text-muted">Todas as músicas já estão no set.</p>`
              : musicasDisponiveis.map((m) => `
                  <div class="list-row">
                    <span><strong>🎵 ${m.titulo}</strong> <span class="text-muted">(${m.tonalidade} · ${m.duracao})</span></span>
                    <button class="btn btn-secondary btn-add-set" data-id="${m.id}">+ Incluir</button>
                  </div>
                `).join("")
            }
          </div>
        ` : ""}

        ${musicasNoSet.length === 0
          ? `<p class="text-muted">Ainda não existem músicas neste alinhamento.</p>`
          : musicasNoSet.map((m, idx) => {
              const atualCajonId = cajonPorMusica[m.id] || "";
              return `
                <div class="list-row">
                  <div>
                    <strong>${String(idx + 1).padStart(2, "0")}. ${m.titulo}</strong>
                    <div class="text-muted">${m.tonalidade} · ${m.bpm} BPM · ${m.duracao}</div>
                  </div>
                  <div style="display: flex; gap: 10px; align-items: center; flex-wrap: wrap;">
                    <label style="display: flex; align-items: center; gap: 6px; font-size: 14px; font-weight: 600;">
                      🥁 Cajón:
                      <select class="form-input select-cajon-musica" data-musica-id="${m.id}" style="padding: 6px 10px; font-size: 14px;">
                        <option value="">Sem Cajón</option>
                        ${membrosConfirmados.map((p) => `
                          <option value="${p.id}" ${Number(atualCajonId) === p.id ? "selected" : ""}>${p.nome}</option>
                        `).join("")}
                      </select>
                    </label>
                    <button class="btn btn-secondary btn-ver-cifra-set" data-id="${m.id}">Cifra →</button>
                    <button class="btn btn-secondary btn-rem-set" data-id="${m.id}" title="Remover do set">✕</button>
                  </div>
                </div>
              `;
            }).join("")
        }
      </section>
    `;

    function removerDeAmbas(id) {
      return {
        frente: formacao.frente.filter((mId) => mId !== id),
        tras: formacao.tras.filter((mId) => mId !== id)
      };
    }

    // --- EVENTOS DE ATUAÇÕES ---
    document.getElementById("select-atuacao-ativa").addEventListener("change", (e) => {
      window.Store.setAtuacaoAtiva(Number(e.target.value));
      window.Router.navigate("alinhamentos");
    });

    document.getElementById("btn-toggle-nova-atuacao").addEventListener("click", () => {
      mostrarFormAtuacao = !mostrarFormAtuacao;
      window.Router.navigate("alinhamentos");
    });

    const formAtuacao = document.getElementById("form-nova-atuacao");
    if (formAtuacao) {
      formAtuacao.addEventListener("submit", (e) => {
        e.preventDefault();
        const nomeEl = document.getElementById("at-nome");
        const dataEl = document.getElementById("at-data");
        const localEl = document.getElementById("at-local");
        const erroEl = document.getElementById("erro-nova-atuacao");

        if (!nomeEl.value.trim() || !dataEl.value.trim() || !localEl.value.trim()) {
          erroEl.textContent = "⚠ ✕ Preenche o nome, a data/hora e o local da atuação.";
          erroEl.style.display = "block";
          return;
        }

        window.Store.adicionarAtuacao({
          nomeEvento: nomeEl.value,
          dataLabel: dataEl.value,
          local: localEl.value
        });
        mostrarFormAtuacao = false;
        window.Router.navigate("alinhamentos");
      });
    }

    // --- EVENTOS DE DRAG & DROP ---
    container.querySelectorAll(".stage-card").forEach((card) => {
      card.addEventListener("dragstart", (e) => {
        draggedMemberId = Number(card.dataset.id);
        card.classList.add("dragging");
        e.dataTransfer.effectAllowed = "move";
      });

      card.addEventListener("dragend", () => {
        card.classList.remove("dragging");
        container.querySelectorAll(".drag-target, .drag-over").forEach((el) => {
          el.classList.remove("drag-target", "drag-over");
        });
      });

      if (card.dataset.origin === "frente" || card.dataset.origin === "tras") {
        const linhaDestino = card.dataset.origin;

        card.addEventListener("dragover", (e) => {
          e.preventDefault();
          card.classList.add("drag-target");
        });

        card.addEventListener("dragleave", () => card.classList.remove("drag-target"));

        card.addEventListener("drop", (e) => {
          e.preventDefault();
          e.stopPropagation();
          const targetId = Number(card.dataset.id);
          if (!draggedMemberId || draggedMemberId === targetId) return;

          const limpa = removerDeAmbas(draggedMemberId);
          const idx = limpa[linhaDestino].indexOf(targetId);
          limpa[linhaDestino].splice(idx, 0, draggedMemberId);

          window.Store.setFormacaoPalco(limpa);
          window.Router.navigate("alinhamentos");
        });
      }
    });

    ["frente", "tras"].forEach((linha) => {
      const zona = document.getElementById(`zona-${linha}`);
      zona.addEventListener("dragover", (e) => {
        e.preventDefault();
        zona.classList.add("drag-over");
      });
      zona.addEventListener("dragleave", () => zona.classList.remove("drag-over"));
      zona.addEventListener("drop", (e) => {
        e.preventDefault();
        if (!draggedMemberId) return;
        const limpa = removerDeAmbas(draggedMemberId);
        limpa[linha].push(draggedMemberId);
        window.Store.setFormacaoPalco(limpa);
        window.Router.navigate("alinhamentos");
      });
    });

    const zonaBanco = document.getElementById("zona-banco");
    zonaBanco.addEventListener("dragover", (e) => {
      e.preventDefault();
      zonaBanco.classList.add("drag-over");
    });
    zonaBanco.addEventListener("dragleave", () => zonaBanco.classList.remove("drag-over"));
    zonaBanco.addEventListener("drop", (e) => {
      e.preventDefault();
      if (!draggedMemberId) return;
      window.Store.setFormacaoPalco(removerDeAmbas(draggedMemberId));
      window.Router.navigate("alinhamentos");
    });

    // --- BOTÕES DO PALCO ---
    document.getElementById("btn-recomendar-palco").addEventListener("click", () => {
      window.Store.setFormacaoPalco(recomendarFormacao(membrosConfirmados));
      window.Router.navigate("alinhamentos");
    });

    document.getElementById("btn-limpar-palco").addEventListener("click", () => {
      window.Store.setFormacaoPalco({ frente: [], tras: [] });
      window.Router.navigate("alinhamentos");
    });

    container.querySelectorAll(".btn-remover-palco").forEach((btn) => {
      btn.addEventListener("click", () => {
        window.Store.setFormacaoPalco(removerDeAmbas(Number(btn.dataset.id)));
        window.Router.navigate("alinhamentos");
      });
    });

    // --- SELETOR DE CAJÓN POR MÚSICA ---
    container.querySelectorAll(".select-cajon-musica").forEach((select) => {
      select.addEventListener("change", (e) => {
        const musicaId = Number(select.dataset.musicaId);
        const membroId = e.target.value ? Number(e.target.value) : null;
        window.Store.setCajonMusica(musicaId, membroId);
        window.Router.navigate("alinhamentos");
      });
    });

    // --- EVENTOS DO SETLIST ---
    document.getElementById("btn-toggle-add-set").addEventListener("click", () => {
      mostrarSeletorMusica = !mostrarSeletorMusica;
      window.Router.navigate("alinhamentos");
    });

    container.querySelectorAll(".btn-add-set").forEach((btn) => {
      btn.addEventListener("click", () => {
        window.Store.adicionarAoAlinhamento(Number(btn.dataset.id));
        window.Router.navigate("alinhamentos");
      });
    });

    container.querySelectorAll(".btn-rem-set").forEach((btn) => {
      btn.addEventListener("click", () => {
        window.Store.removerDoAlinhamento(Number(btn.dataset.id));
        window.Router.navigate("alinhamentos");
      });
    });

    container.querySelectorAll(".btn-ver-cifra-set").forEach((btn) => {
      btn.addEventListener("click", () => {
        window.Router.navigate("detalhe-musica", { id: Number(btn.dataset.id) });
      });
    });
  };
})();