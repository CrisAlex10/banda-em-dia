window.Store = (function () {
  const STORAGE_KEY = "banda_em_dia_ismatuna_v4";

  function loadState() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.warn("Dados corrompidos no localStorage, a repor iniciais.");
      }
    }
    return JSON.parse(JSON.stringify(window.INITIAL_DATA));
  }

  let state = loadState();

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  return {
    getState() {
      return state;
    },

    reset() {
      state = JSON.parse(JSON.stringify(window.INITIAL_DATA));
      save();
    },

    confirmarPresenca(ensaioId) {
      const ensaio = state.ensaios.find((e) => e.id === ensaioId);
      if (!ensaio) return false;

      if (!ensaio.utilizadorConfirmou) {
        ensaio.utilizadorConfirmou = true;
        ensaio.confirmados += 1;
        if (ensaio.pendentes > 0) ensaio.pendentes -= 1;
      } else {
        ensaio.utilizadorConfirmou = false;
        if (ensaio.confirmados > 0) ensaio.confirmados -= 1;
        ensaio.pendentes += 1;
      }
      save();
      return ensaio.utilizadorConfirmou;
    },

    adicionarEnsaio({ nome, data, horario, local, musicasIds }) {
      const novoId = state.ensaios.length
        ? Math.max(...state.ensaios.map((e) => e.id)) + 1
        : 1;

      const dataObj = new Date(data + "T00:00:00");
      const meses = ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN", "JUL", "AGO", "SET", "OUT", "NOV", "DEZ"];
      const dia = String(dataObj.getDate()).padStart(2, "0");
      const mes = meses[dataObj.getMonth()] || "DEZ";

      const novoEnsaio = {
        id: novoId,
        nome: nome.trim(),
        data,
        dataLabel: `${dia} ${mes}`,
        diaSemana: `${dia} ${mes} · ${horario}`,
        horario: horario.trim(),
        local: local.trim(),
        estado: "proximo",
        confirmados: 1,
        pendentes: Math.max(state.membros.length - 1, 0),
        utilizadorConfirmou: true,
        musicasIds: musicasIds.length ? musicasIds : [1]
      };

      state.ensaios.unshift(novoEnsaio);
      save();
      return novoEnsaio;
    },

    adicionarMusica({ titulo, tonalidade, bpm, duracao, cifra, letra }) {
      const novoId = state.musicas.length
        ? Math.max(...state.musicas.map((m) => m.id)) + 1
        : 1;

      const [min, seg] = (duracao || "3:30").split(":").map(Number);
      const duracaoSegundos = (min || 3) * 60 + (seg || 0);

      const novaMusica = {
        id: novoId,
        titulo: titulo.trim(),
        tonalidade: tonalidade.trim() || "Dó maior",
        bpm: Number(bpm) || 100,
        compasso: "4/4",
        duracao: duracao || "3:30",
        duracaoSegundos,
        emPreparacao: true,
        favorita: false,
        tipoMaterial: "Cifra",
        cifra: cifra || "INTRO:\nC   G   Am   F",
        letra: letra || "Letra por preencher.",
        coreografia: "Sem notas de coreografia registadas.",
        notas: "Adicionada recentemente ao repertório.",
        marcacoes: [{ tempo: "00:00", descricao: "Início" }]
      };

      state.musicas.unshift(novaMusica);
      save();
      return novaMusica;
    },

    toggleFavorita(musicaId) {
      const musica = state.musicas.find((m) => m.id === musicaId);
      if (!musica) return;
      musica.favorita = !musica.favorita;
      save();
    },

    adicionarAoAlinhamento(musicaId) {
      if (!state.atuacao.musicasIds.includes(musicaId)) {
        state.atuacao.musicasIds.push(musicaId);
        save();
      }
    },

    removerDoAlinhamento(musicaId) {
      state.atuacao.musicasIds = state.atuacao.musicasIds.filter((id) => id !== musicaId);
      save();
    },

    adicionarMarcacao(musicaId, tempo, descricao) {
      const musica = state.musicas.find((m) => m.id === musicaId);
      if (!musica) return;
      musica.marcacoes.push({ tempo: tempo.trim(), descricao: descricao.trim() });
      save();
    },

    setFormacaoPalco(novaFormacao) {
      state.atuacao.formacaoPalco = {
        frente: novaFormacao.frente || [],
        tras: novaFormacao.tras || []
      };
      save();
    },

    toggleConfirmadoAtuacao(membroId) {
      if (!state.atuacao.confirmadosIds) {
        state.atuacao.confirmadosIds = state.membros.map((m) => m.id);
      }
      if (!state.atuacao.formacaoPalco) {
        state.atuacao.formacaoPalco = [];
      }

      if (state.atuacao.confirmadosIds.includes(membroId)) {
        state.atuacao.confirmadosIds = state.atuacao.confirmadosIds.filter((id) => id !== membroId);
        state.atuacao.formacaoPalco = state.atuacao.formacaoPalco.filter((id) => id !== membroId);
      } else {
        state.atuacao.confirmadosIds.push(membroId);
      }
      save();
    },
    setCajonMusica(musicaId, membroId) {
      if (!state.atuacao.cajonPorMusica) state.atuacao.cajonPorMusica = {};
      if (!membroId) {
        delete state.atuacao.cajonPorMusica[musicaId];
      } else {
        state.atuacao.cajonPorMusica[musicaId] = Number(membroId);
      }
      save();
    },
  };
})();