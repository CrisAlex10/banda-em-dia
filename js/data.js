window.INITIAL_DATA = {
  grupo: {
    nome: "ISMAtuna",
    descricao: "Tuna Académica do ISMAT",
    localPadrao: "Lugar do Rio"
  },
  utilizadorAtual: {
    id: 1,
    nome: "Inês Rocha",
    iniciais: "IR",
    cargo: "Magister",
    perfil: "ensaiador" // "ensaiador" ou "membro"
  },
  membros: [
    { id: 1, nome: "Inês Rocha", cargo: "Magister", instrumento: "Pandeireta", estatuto: "Tuno" },
    { id: 2, nome: "Cristiano Alexandre", cargo: "Tesoureiro", instrumento: "Guitarra", estatuto: "Tuno" },
    { id: 3, nome: "Henrique Anjos", cargo: "Ensaiador de Pandeiretas", instrumento: "Guitarra / Saltos", estatuto: "Sardinha" },
    { id: 4, nome: "Tomás Camilo", cargo: "Membro", instrumento: "Pandeireta / Cajon", estatuto: "Tuno" },
    { id: 5, nome: "Martinha", cargo: "Membro", instrumento: "Pandeireta", estatuto: "Tuno" },
    { id: 6, nome: "Nicole Correia", cargo: "Membro", instrumento: "Cajon", estatuto: "Sardinha" },
    { id: 7, nome: "Marta YaY", cargo: "Membro", instrumento: "Tambor", estatuto: "Sardinha" },
    { id: 8, nome: "Diogo Guerreiro", cargo: "Membro", instrumento: "Estandarte", estatuto: "Projeto" }
  ],
  musicas: [
    {
      id: 1,
      titulo: "Luz da Cidade",
      tonalidade: "Ré maior",
      bpm: 118,
      compasso: "4/4",
      duracao: "3:42",
      duracaoSegundos: 222,
      emPreparacao: true,
      favorita: true,
      tipoMaterial: "Cifra e vídeo",
      cifra: "INTRO:\nD   A   Bm   G\n\nVERSO 1:\nD                       A\nQuando a noite cai sobre a cidade\nBm                      G\nSinto o som das guitarras a tocar\n\nREFRÃO:\nD       A       Bm      G\nÉ a tuna que canta com saudade\nD       A       G       D\nSob as luzes do rio a brilhar",
      letra: "Quando a noite cai sobre a cidade\nSinto o som das guitarras a tocar\nE cada passo traz a liberdade\nDe quem nasceu para cantar.\n\nÉ a tuna que canta com saudade\nSob as luzes do rio a brilhar.",
      coreografia: "00:24 — Entrada pela esquerda em fila dupla\n01:05 — Aproximar à frente de palco para o refrão\n02:18 — Formação final em meia-lua com pandeiretas",
      notas: "Atenção à entrada do cavaquinho no segundo compasso da introdução. Manter dinâmica baixa no verso 1.",
      marcacoes: [
        { tempo: "00:00", descricao: "Introdução instrumental" },
        { tempo: "00:42", descricao: "Entrada das vozes" },
        { tempo: "01:18", descricao: "Refrão principal" },
        { tempo: "02:30", descricao: "Ponte e solo de bandolim" }
      ]
    },
    {
      id: 2,
      titulo: "Fica Mais Um Pouco",
      tonalidade: "Sol maior",
      bpm: 96,
      compasso: "4/4",
      duracao: "3:15",
      duracaoSegundos: 195,
      emPreparacao: true,
      favorita: false,
      tipoMaterial: "Áudio",
      cifra: "INTRO:\nG   D   Em   C\n\nVERSO 1:\nG                   D\nFica mais um pouco antes da partida\nEm                  C\nQue a serenata ainda agora começou",
      letra: "Fica mais um pouco antes da partida\nQue a serenata ainda agora começou\nGuarda esta noite na memória da vida\nNo abraço que o tempo não levou.",
      coreografia: "00:15 — Posição estática de serenata\n01:40 — Passo lateral sincronizado no coro",
      notas: "Ritmo calmo; destacar as vozes secundárias no último refrão.",
      marcacoes: [
        { tempo: "00:00", descricao: "Arpejo de guitarra" },
        { tempo: "00:35", descricao: "Entrada da voz solo" },
        { tempo: "01:25", descricao: "Entrada do coro completo" }
      ]
    },
    {
      id: 3,
      titulo: "Sem Pressa",
      tonalidade: "Lá menor",
      bpm: 82,
      compasso: "3/4",
      duracao: "3:28",
      duracaoSegundos: 208,
      emPreparacao: true,
      favorita: true,
      tipoMaterial: "Cifra",
      cifra: "INTRO:\nAm   F   C   G\n\nVERSO 1:\nAm                  F\nSem pressa seguimos pela marginal\nC                   G\nCom capas ao vento a cantar Portugal",
      letra: "Sem pressa seguimos pela marginal\nCom capas ao vento a cantar Portugal.",
      coreografia: "Sem coreografia específica — execução livre.",
      notas: "Compasso ternário (3/4). Evitar acelerar no final.",
      marcacoes: [
        { tempo: "00:00", descricao: "Marcação em 3/4" },
        { tempo: "01:10", descricao: "Refrão" }
      ]
    },
    {
      id: 4,
      titulo: "O Nosso Lugar",
      tonalidade: "Dó maior",
      bpm: 104,
      compasso: "4/4",
      duracao: "4:10",
      duracaoSegundos: 250,
      emPreparacao: false,
      favorita: false,
      tipoMaterial: "Cifra e áudio",
      cifra: "INTRO:\nC   G   Am   F\n\nREFRÃO:\nC         G          Am        F\nEste é o nosso lugar à beira-mar",
      letra: "Este é o nosso lugar à beira-mar\nOnde a academia se volta a encontrar.",
      coreografia: "00:30 — Abertura de capas em simultâneo.",
      notas: "Tema de abertura habitual em festivais.",
      marcacoes: [
        { tempo: "00:00", descricao: "Introdução" },
        { tempo: "00:50", descricao: "Abertura de capas" }
      ]
    },
    {
      id: 5,
      titulo: "Fica a Saudade",
      tonalidade: "Mi menor",
      bpm: 110,
      compasso: "4/4",
      duracao: "3:55",
      duracaoSegundos: 235,
      emPreparacao: false,
      favorita: true,
      tipoMaterial: "Cifra e vídeo",
      cifra: "INTRO:\nEm   C   G   D\n\nVERSO 1:\nEm             C\nQuando o palco se apaga no fim\nG              D\nFica a saudade a cantar em mim",
      letra: "Quando o palco se apaga no fim\nFica a saudade a cantar em mim.",
      coreografia: "02:45 — Despedida de palco em linha reta.",
      notas: "Tema de encerramento do alinhamento.",
      marcacoes: [
        { tempo: "00:00", descricao: "Introdução" },
        { tempo: "02:45", descricao: "Vénia final" }
      ]
    }
  ],
  ensaios: [
    {
      id: 1,
      nome: "Ensaio geral",
      data: "2026-12-02",
      dataLabel: "02 DEZ",
      diaSemana: "QUARTA-FEIRA · 02 DEZEMBRO",
      horario: "20:30–22:30",
      local: "Lugar do Rio, Sala 2",
      estado: "proximo",
      confirmados: 6,
      pendentes: 2,
      utilizadorConfirmou: false,
      musicasIds: [1, 2, 3]
    },
    {
      id: 2,
      nome: "Vozes e frente de palco",
      data: "2026-12-09",
      dataLabel: "09 DEZ",
      diaSemana: "QUARTA-FEIRA · 09 DEZEMBRO",
      horario: "20:30–22:00",
      local: "Sala de ensaios ISMAT",
      estado: "proximo",
      confirmados: 4,
      pendentes: 4,
      utilizadorConfirmou: false,
      musicasIds: [1, 4]
    },
    {
      id: 3,
      nome: "Preparação da atuação",
      data: "2026-12-16",
      dataLabel: "16 DEZ",
      diaSemana: "QUARTA-FEIRA · 16 DEZEMBRO",
      horario: "20:00–22:30",
      local: "Lugar do Rio, Sala 2",
      estado: "proximo",
      confirmados: 8,
      pendentes: 0,
      utilizadorConfirmou: true,
      musicasIds: [1, 2, 3, 4, 5]
    },
    {
      id: 4,
      nome: "Ensaio de naipes (Cordas)",
      data: "2026-11-25",
      dataLabel: "25 NOV",
      diaSemana: "QUARTA-FEIRA · 25 NOVEMBRO",
      horario: "20:30–22:00",
      local: "Lugar do Rio, Sala 2",
      estado: "anterior",
      confirmados: 7,
      pendentes: 0,
      utilizadorConfirmou: true,
      musicasIds: [1, 3]
    }
  ],
  atuacaoAtivaId: 1,
  atuacoes: [
    {
      id: 1,
      nomeEvento: "Noite de Outono",
      dataLabel: "21 dezembro 2026 · 21:30",
      local: "Auditório Municipal de Portimão",
      nomeSet: "SET PRINCIPAL",
      musicasIds: [1, 2, 4, 3, 5],
      confirmadosIds: [1, 2, 3, 4, 5, 6, 7, 8],
      formacaoPalco: {
        frente: [7, 1, 2, 3, 4, 5, 6],
        tras: [8]
      },
      cajonPorMusica: { 1: 4, 2: 6, 4: 6 }
    },
    {
      id: 2,
      nomeEvento: "Serenata de Natal ISMAT",
      dataLabel: "18 dezembro 2026 · 22:00",
      local: "Campus ISMAT · Portimão",
      nomeSet: "SET SERENATA",
      musicasIds: [2, 3, 5],
      confirmadosIds: [1, 2, 3, 5, 6, 7],
      formacaoPalco: {
        frente: [7, 1, 2, 3, 5, 6],
        tras: []
      },
      cajonPorMusica: { 2: 6 }
    },
    {
      id: 3,
      nomeEvento: "Festival LusoTunas",
      dataLabel: "16 janeiro 2027 · 21:00",
      local: "Portimão Arena",
      nomeSet: "SET FESTIVAL",
      musicasIds: [4, 1, 2, 5],
      confirmadosIds: [1, 2, 3, 4, 5, 6, 7, 8],
      formacaoPalco: {
        frente: [7, 1, 2, 3, 4, 5, 6],
        tras: [8]
      },
      cajonPorMusica: { 1: 4, 4: 4 }
    }
  ]
  
};