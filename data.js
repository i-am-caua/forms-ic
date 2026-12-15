/* Estrutura de dados da pesquisa — 4 áreas, 3 blocos de questionário e 4 atividades por área */
(function (global) {
  "use strict";

  var AREAS = [
    {
      id: "agrarias",
      shortName: "Agrárias",
      name: "Ciências Agrárias",
      accent: "#1f6343",
      courses: [
        "Bacharelado em Agronomia",
        "Tecnologia em Agronegócio",
        "Bacharelado em Zootecnia",
        "Outro curso de Ciências Agrárias"
      ]
    },
    {
      id: "exatas",
      shortName: "Exatas",
      name: "Ciências Exatas e da Terra",
      accent: "#1e4fa8",
      courses: [
        "Bacharelado em Ciência da Computação",
        "Licenciatura em Matemática",
        "Engenharia, Física ou Estatística",
        "Outro curso de Ciências Exatas e da Terra"
      ]
    },
    {
      id: "gestao",
      shortName: "Gestão",
      name: "Gestão e Negócios",
      accent: "#9c4a16",
      courses: [
        "Tecnologia em Gestão do Agronegócio",
        "Bacharelado em Administração",
        "Ciências Contábeis ou Processos Gerenciais",
        "Outro curso de Gestão e Negócios"
      ]
    },
    {
      id: "professores",
      shortName: "Professores",
      name: "Formação de Professores",
      accent: "#962436",
      courses: [
        "Licenciatura em Química",
        "Licenciatura em Pedagogia",
        "Licenciatura em Ciências Biológicas ou Letras",
        "Outro curso de Licenciatura"
      ]
    }
  ];

  var LIKERT_5 = [
    { value: "1", num: "1", label: "Discordo totalmente" },
    { value: "2", num: "2", label: "Discordo" },
    { value: "3", num: "3", label: "Neutro" },
    { value: "4", num: "4", label: "Concordo" },
    { value: "5", num: "5", label: "Concordo totalmente" }
  ];

  var BLOCKS = [
    {
      id: "perfil_uso",
      stepLabel: "1. Perfil e uso",
      title: "Perfil e uso de IA",
      subtitle: "Informações breves sobre seu momento no curso e hábitos com ferramentas de IA generativa",
      questions: [
        {
          id: "q1_1",
          code: "Q1.1",
          type: "radio",
          label: "Em qual período do curso você está matriculado(a)?",
          options: [
            { value: "1-2", label: "1º ou 2º período" },
            { value: "3-4", label: "3º ou 4º período" },
            { value: "5-6", label: "5º ou 6º período" },
            { value: "7+", label: "7º período ou superior" }
          ]
        },
        {
          id: "q1_2",
          code: "Q1.2",
          type: "radio",
          label: "Nos últimos três meses, com que frequência você utilizou ferramentas de IA generativa (como ChatGPT, Gemini ou Copilot) em atividades acadêmicas?",
          options: [
            { value: "nunca", label: "Nenhuma vez" },
            { value: "raramente", label: "Raramente (1 a 2 vezes no mês)" },
            { value: "semanal", label: "Semanalmente (1 a 2 vezes por semana)" },
            { value: "frequente", label: "Várias vezes por semana" },
            { value: "diario", label: "Todos os dias ou quase todos os dias" }
          ]
        },
        {
          id: "q1_3",
          code: "Q1.3",
          type: "checkbox",
          label: "Para quais atividades acadêmicas você costuma utilizar IA generativa?",
          hint: "Você pode marcar mais de uma opção",
          options: [
            { value: "estudar", label: "Estudar e resumir conteúdos" },
            { value: "escrever", label: "Escrever ou revisar textos" },
            { value: "exercicios", label: "Resolver listas e exercícios" },
            { value: "codigo_dados", label: "Programar ou analisar dados" },
            { value: "apresentacoes", label: "Montar roteiros e apresentações" },
            { value: "nao_uso", label: "Não costumo utilizar" }
          ]
        }
      ]
    },
    {
      id: "letramento",
      stepLabel: "2. Letramento",
      title: "Letramento em IA",
      subtitle: "Questões sobre funcionamento, boas práticas e uso responsável de modelos de linguagem",
      questions: [
        {
          id: "q2_1",
          code: "Q2.1",
          type: "radio",
          label: "Ao solicitar referências bibliográficas reais para um trabalho acadêmico, um modelo de linguagem (LLM) gera títulos e autores plausíveis, mas inexistentes. Qual é a explicação mais adequada para esse fenômeno?",
          options: [
            { value: "a", label: "O modelo acessou uma base fechada de periódicos que exige assinatura institucional." },
            { value: "b", label: "LLMs preveem sequências prováveis de texto e podem produzir informações incorretas sem verificar fontes." },
            { value: "c", label: "O usuário ativou o modo criativo, que bloqueia propositalmente citações reais." },
            { value: "d", label: "As referências existem, mas foram traduzidas automaticamente para outro idioma." }
          ]
        },
        {
          id: "q2_2",
          code: "Q2.2",
          type: "radio",
          label: "Qual prática tende a produzir respostas mais precisas e verificáveis ao utilizar um LLM para apoiar uma tarefa técnica?",
          options: [
            { value: "a", label: "Enviar apenas uma palavra-chave curta para não restringir a resposta do modelo." },
            { value: "b", label: "Repetir exatamente a mesma pergunta várias vezes até o texto parecer mais convincente." },
            { value: "c", label: "Definir objetivo, contexto, critérios de saída e conferir o resultado contra fontes da área." },
            { value: "d", label: "Evitar mencionar restrições ou formato esperado para acelerar a geração." }
          ]
        },
        {
          id: "q2_3",
          code: "Q2.3",
          type: "likert",
          label: "Considero adequado utilizar IA generativa para revisar clareza e gramática de um texto escrito por mim, desde que eu mantenha a autoria das ideias.",
          options: LIKERT_5
        },
        {
          id: "q2_4",
          code: "Q2.4",
          type: "likert",
          label: "As disciplinas do meu curso deveriam explicitar claramente em quais atividades o uso de IA generativa é permitido, restrito ou proibido.",
          options: LIKERT_5
        }
      ]
    },
    {
      id: "percepcoes",
      stepLabel: "3. Percepções",
      title: "Percepções sobre aprendizagem",
      subtitle: "Indique seu grau de concordância com cada afirmação",
      questions: [
        {
          id: "q3_1",
          code: "Q3.1",
          type: "likert",
          label: "Quando recebo uma resposta de uma IA generativa, costumo verificar a precisão das informações e comparar com materiais confiáveis antes de usá-la.",
          options: LIKERT_5
        },
        {
          id: "q3_2",
          code: "Q3.2",
          type: "likert",
          label: "Sinto dificuldade para iniciar ou estruturar uma atividade acadêmica complexa sem consultar primeiro uma ferramenta de IA generativa.",
          options: LIKERT_5
        }
      ]
    }
  ];

  var GENERAL_TASK = {
    id: "t1",
    indexLabel: "01",
    code: "Atividade 01",
    shortLabel: "Geral",
    title: "Plano de revisão para avaliação em 7 dias",
    difficulty: "facil",
    difficultyLabel: "Geral",
    isGeneral: true,
    context: "Atividade comum a todos os cursos participantes",
    statement: "Você tem uma prova abrangente daqui a sete dias envolvendo quatro grandes temas de uma disciplina do seu curso e dispõe de apenas 40 minutos livres por dia para estudar. Elabore um plano de revisão realista para os sete dias, indicando o foco de cada dia, a técnica de estudo ativa usada e uma forma rápida de autoavaliação no último dia.",
    criteria: [
      "Distribuir os quatro temas ao longo dos sete dias respeitando o limite de 40 minutos por dia.",
      "Incluir pelo menos uma técnica ativa de estudo, como resolução de questões, mapa mental ou autoexplicação.",
      "Definir um critério claro de revisão ou autoavaliação no dia 7."
    ],
    promptSuggestions: [
      "Crie um cronograma de estudos de 7 dias, com 40 min/dia, para revisar 4 temas de prova usando prática ativa.",
      "Me ajude a organizar uma autoavaliação rápida para o 7º dia de revisão."
    ]
  };

  var AREA_TASKS = {
    agrarias: [
      {
        id: "t2",
        indexLabel: "02",
        code: "Atividade 02",
        shortLabel: "Atividade 02",
        title: "Interpretação inicial de calagem em solo ácido",
        difficulty: "media",
        difficultyLabel: "Nível médio",
        context: "Situação-problema técnica para apoio à tomada de decisão agronômica",
        statement: "Uma análise de solo de uma área de Cerrado destinada ao plantio de soja indicou pH em água de 4,9, saturação por bases (V%) de 32% e teor de argila de 42%. Redija uma orientação técnica inicial explicando por que a correção da acidez é necessária antes da semeadura, qual critério de V% costuma ser adotado como meta e quais cuidados devem ser observados na incorporação do calcário.",
        criteria: [
          "Explicar o impacto do pH baixo na disponibilidade de nutrientes e toxicidade por alumínio.",
          "Indicar a elevação da saturação por bases (V%) compatível com a cultura.",
          "Detalhar antecedência e modo de incorporação do corretivo."
        ],
        promptSuggestions: [
          "Explique a importância da calagem em solo de Cerrado com pH 4,9 e V% de 32% para soja.",
          "Quais cuidados práticos devo citar sobre época e incorporação de calcário?"
        ]
      },
      {
        id: "t3",
        indexLabel: "03",
        code: "Atividade 03",
        shortLabel: "Atividade 03",
        title: "Comparação de estratégias no Manejo Integrado de Pragas",
        difficulty: "media",
        difficultyLabel: "Nível médio",
        context: "Avaliação comparativa de táticas de controle em cultura anual",
        statement: "Um produtor relata aplicações preventivas semanais de inseticida químico em lavoura de milho sem monitoramento prévio. Compare essa prática com a adoção do Manejo Integrado de Pragas (MIP), estruturando três argumentos técnicos que justifiquem a transição para amostragem por nível de ação e integração com controle biológico.",
        criteria: [
          "Diferenciar aplicação calendarizada de decisão baseada em nível de dano econômico ou de ação.",
          "Apresentar riscos de resistência, ressurgência e custo operacional.",
          "Propor rotina prática de monitoramento em campo."
        ],
        promptSuggestions: [
          "Compare aplicação preventiva semanal de inseticida com Manejo Integrado de Pragas no milho em 3 pontos.",
          "Como explicar nível de ação de forma objetiva para um produtor?"
        ]
      },
      {
        id: "t4",
        indexLabel: "04",
        code: "Atividade 04",
        shortLabel: "Atividade 04",
        title: "Plano integrado frente a veranico com restrição orçamentária",
        difficulty: "dificil",
        difficultyLabel: "Nível avançado",
        context: "Decisão multicritério combinando clima, nutrição e custo",
        statement: "Em uma propriedade familiar de 35 hectares com histórico de veranico em janeiro e orçamento limitado para insumos, a lavoura apresenta cobertura vegetal insuficiente e sinais iniciais de deficiência nutricional no estádio vegetativo. Elabore um plano integrado de curto e médio prazo priorizando ações de maior retorno agronômico, indicando o que fazer nesta safra e o que ajustar para o próximo ciclo, além dos riscos de cada escolha.",
        criteria: [
          "Separar ações emergenciais desta safra de ajustes estruturais como palhada ou rotação para o próximo ciclo.",
          "Justificar prioridades considerando orçamento restrito e retenção de umidade no solo.",
          "Apontar limitações ou riscos técnicos das medidas sugeridas."
        ],
        promptSuggestions: [
          "Quais ações emergenciais e de médio prazo priorizar em lavoura de 35 ha sob veranico com baixo orçamento?",
          "Liste trade-offs técnicos entre adubação de cobertura e conservação de umidade durante veranico."
        ]
      }
    ],
    exatas: [
      {
        id: "t2",
        indexLabel: "02",
        code: "Atividade 02",
        shortLabel: "Atividade 02",
        title: "Diagnóstico de gargalo em consulta e algoritmo O(n²)",
        difficulty: "media",
        difficultyLabel: "Nível médio",
        context: "Análise de desempenho computacional e estrutura de dados",
        statement: "Um sistema acadêmico compara uma lista de 40.000 matrículas com uma lista de 35.000 registros de presença usando dois laços aninhados, levando 18 segundos por requisição. Explique por que a abordagem atual escala mal, proponha uma estratégia usando tabela hash (conjunto ou dicionário) reduzindo a complexidade assintótica e descreva um caso de borda que precisa ser tratado na implementação.",
        criteria: [
          "Identificar a complexidade O(n·m) atual e a redução esperada para O(n + m).",
          "Explicar o uso de tabela hash ou Set para busca em tempo médio constante.",
          "Citar ao menos um caso de borda, como duplicidade, formatação de matrícula ou uso de memória."
        ],
        promptSuggestions: [
          "Explique por que comparar duas listas com laços aninhados é lento e como otimizar com Set/Hash.",
          "Quais casos de borda podem quebrar a conciliação de matrículas?"
        ]
      },
      {
        id: "t3",
        indexLabel: "03",
        code: "Atividade 03",
        shortLabel: "Atividade 03",
        title: "Modelagem relacional normalizada para empréstimos",
        difficulty: "media",
        difficultyLabel: "Nível médio",
        context: "Projeto lógico de banco de dados até a Terceira Forma Normal (3FN)",
        statement: "Uma biblioteca universitária hoje registra empréstimos em uma única planilha com colunas: aluno_nome, aluno_email, curso, livro_titulo, autores, editora, data_emprestimo e data_devolucao. Modele uma estrutura relacional mínima em 3FN definindo tabelas, chaves primárias e estrangeiras, e justifique como essa divisão evita anomalias de atualização.",
        criteria: [
          "Separar entidades principais: estudantes, exemplares ou livros, autores se relação N:N, e empréstimos.",
          "Indicar chaves primárias e estrangeiras com clareza.",
          "Explicar uma anomalia de inserção ou atualização evitada pela normalização."
        ],
        promptSuggestions: [
          "Proponha um modelo relacional em 3FN para empréstimo de livros separando alunos, livros e empréstimos.",
          "Como tratar relação N:N entre livros e autores e evitar anomalias de atualização?"
        ]
      },
      {
        id: "t4",
        indexLabel: "04",
        code: "Atividade 04",
        shortLabel: "Atividade 04",
        title: "Arquitetura resiliente para coleta em laboratório com rede instável",
        difficulty: "dificil",
        difficultyLabel: "Nível avançado",
        context: "Projeto de sistema distribuído com tolerância a falhas e trade-offs",
        statement: "Você precisa projetar uma aplicação de questionário que rodará simultaneamente para 60 estudantes em um laboratório cuja conexão Wi-Fi sofre quedas intermitentes de até 3 minutos. Desenhe uma arquitetura cliente-servidor que garanta zero perda de respostas e de histórico de chat, especificando estratégia de armazenamento local, sincronização idempotente, tratamento de conflitos e um trade-off relevante dessa escolha.",
        criteria: [
          "Definir persistência local no navegador (como IndexedDB) e fila de envio.",
          "Explicar idempotência com identificadores únicos por resposta ou evento para evitar duplicação no servidor.",
          "Discutir um trade-off explícito envolvendo complexidade, consistência eventual ou privacidade local."
        ],
        promptSuggestions: [
          "Como garantir envio sem perda de dados em um formulário web quando a internet cai por 3 minutos?",
          "Explique como usar chaves idempotentes e fila de sincronização em IndexedDB."
        ]
      }
    ],
    gestao: [
      {
        id: "t2",
        indexLabel: "02",
        code: "Atividade 02",
        shortLabel: "Atividade 02",
        title: "Matriz SWOT e indicadores para cooperativa local",
        difficulty: "media",
        difficultyLabel: "Nível médio",
        context: "Planejamento estratégico aplicado a empreendimento regional",
        statement: "Uma cooperativa de laticínios do interior goiano tem forte fidelidade dos produtores associados, mas sofre com logística refrigerada cara e dependência de um único grande comprador. Monte uma matriz SWOT objetiva para esse cenário e proponha três indicadores-chave de desempenho (KPIs) mensuráveis para acompanhar a diversificação comercial nos próximos 6 meses.",
        criteria: [
          "Distinguir corretamente fatores internos (forças e fraquezas) de externos (oportunidades e ameaças).",
          "Propor 3 KPIs com métrica clara e periodicidade.",
          "Conectar os indicadores ao problema de dependência de comprador único."
        ],
        promptSuggestions: [
          "Estruture uma análise SWOT para uma cooperativa de laticínios dependente de um único comprador.",
          "Sugira 3 KPIs mensuráveis para acompanhar diversificação de carteira de clientes em 6 meses."
        ]
      },
      {
        id: "t3",
        indexLabel: "03",
        code: "Atividade 03",
        shortLabel: "Atividade 03",
        title: "Diagnóstico de fluxo de caixa e ponto de equilíbrio",
        difficulty: "media",
        difficultyLabel: "Nível médio",
        context: "Gestão financeira de curto prazo em pequeno negócio",
        statement: "Uma microempresa de serviços vende pacotes a R$ 250,00, com custo variável unitário de R$ 100,00 e despesas fixas mensais de R$ 9.000,00. Mesmo vendendo 65 pacotes por mês, o proprietário relata falta de dinheiro em caixa no início do mês porque recebe em 30 dias e paga fornecedores à vista. Calcule o ponto de equilíbrio contábil e explique a diferença entre lucro econômico e descasamento de caixa, sugerindo duas medidas práticas.",
        criteria: [
          "Calcular corretamente a margem de contribuição (R$ 150) e o ponto de equilíbrio (60 pacotes).",
          "Explicar o descasamento entre prazo de recebimento e pagamento.",
          "Propor duas ações viáveis de capital de giro."
        ],
        promptSuggestions: [
          "Calcule o ponto de equilíbrio com preço 250, custo variável 100 e custo fixo 9000, e explique falta de caixa.",
          "Quais medidas práticas reduzem descasamento de prazo médio de recebimento e pagamento?"
        ]
      },
      {
        id: "t4",
        indexLabel: "04",
        code: "Atividade 04",
        shortLabel: "Atividade 04",
        title: "Reestruturação de precificação diante de alta de insumos",
        difficulty: "dificil",
        difficultyLabel: "Nível avançado",
        context: "Estratégia competitiva e financeira sob pressão de custos e demanda elástica",
        statement: "Um negócio regional enfrenta alta de 22% no custo de matéria-prima enquanto o mercado local apresenta queda sazonal de 15% na demanda e concorrentes estão oferecendo descontos agressivos. Elabore um plano decisório que combine análise de elasticidade-preço, revisão de mix de produtos ou serviços e negociação com fornecedores, justificando por que repassar integralmente os 22% no preço pode destruir margem total.",
        criteria: [
          "Analisar risco de perda de volume caso haja repasse integral sem segmentação.",
          "Propor ações combinadas em mix, custos e renegociação com fornecedores.",
          "Definir critérios para acompanhar se o plano está funcionando em 60 dias."
        ],
        promptSuggestions: [
          "Por que repassar 22% de aumento de custo em um mercado com queda de demanda pode reduzir o lucro?",
          "Estruture um plano combinando revisão de mix, precificação escalonada e negociação de insumos."
        ]
      }
    ],
    professores: [
      {
        id: "t2",
        indexLabel: "02",
        code: "Atividade 02",
        shortLabel: "Atividade 02",
        title: "Plano de aula de 50 min com metodologia ativa",
        difficulty: "media",
        difficultyLabel: "Nível médio",
        context: "Planejamento didático para turma heterogênea",
        statement: "Planeje uma aula de 50 minutos sobre um conceito introdutório de sua disciplina para uma turma de 35 estudantes com ritmos de aprendizagem muito distintos. Divida o tempo em momentos claros (acolhida ou problematização, atividade ativa em grupo e síntese), especificando o papel do professor em cada etapa e uma estratégia rápida de verificação formativa.",
        criteria: [
          "Respeitar o tempo total de 50 minutos com divisão realista entre etapas.",
          "Incorporar participação ativa dos estudantes em vez de exposição contínua.",
          "Incluir verificação formativa objetiva ao final da aula."
        ],
        promptSuggestions: [
          "Estruture um plano de aula de 50 minutos usando metodologia ativa para turma heterogênea de 35 alunos.",
          "Sugira uma atividade rápida de avaliação formativa para os últimos 8 minutos de aula."
        ]
      },
      {
        id: "t3",
        indexLabel: "03",
        code: "Atividade 03",
        shortLabel: "Atividade 03",
        title: "Adaptação de atividade para diferentes níveis de leitura",
        difficulty: "media",
        difficultyLabel: "Nível médio",
        context: "Diferenciação pedagógica sem redução de rigor conceitual",
        statement: "Em uma turma, metade dos estudantes consegue interpretar textos técnicos longos com autonomia, enquanto outra parte apresenta dificuldade para extrair ideias centrais de enunciados densos. Descreva como adaptar uma mesma atividade de resolução de problema em dois formatos de suporte (andaime pedagógico), garantindo que todos alcancem o mesmo objetivo de aprendizagem sem rotular estudantes.",
        criteria: [
          "Manter o mesmo objetivo cognitivo para toda a turma.",
          "Criar suportes graduais como glossário, fragmentação em etapas ou organizador gráfico.",
          "Explicar como aplicar sem estigmatizar alunos."
        ],
        promptSuggestions: [
          "Como aplicar andaimes pedagógicos (scaffolding) em uma atividade de leitura sem simplificar o objetivo?",
          "Dê exemplos de organizadores visuais para apoiar interpretação de enunciados."
        ]
      },
      {
        id: "t4",
        indexLabel: "04",
        code: "Atividade 04",
        shortLabel: "Atividade 04",
        title: "Redesenho de avaliação diante do uso de IA generativa",
        difficulty: "dificil",
        difficultyLabel: "Nível avançado",
        context: "Avaliação autêntica, autoria e integridade acadêmica",
        statement: "Um trabalho tradicional de resenha crítica entregue para casa passou a ser facilmente gerado por modelos de linguagem sem leitura dos textos-base pelos estudantes. Redesenhe essa proposta avaliativa incorporando processo, contextualização local e transparência de uso (ou proibição fundamentada), criando uma rubrica com três critérios objetivos que valorizem pensamento crítico e autoria verificável.",
        criteria: [
          "Substituir entrega única opaca por etapas verificáveis ou contextualização autoral.",
          "Definir regra clara de uso ou não uso de IA na atividade.",
          "Apresentar rubrica com 3 critérios e descritores de desempenho."
        ],
        promptSuggestions: [
          "Como redesenhar uma resenha crítica para evitar cópia direta de IA mantendo o foco em pensamento crítico?",
          "Crie uma rubrica com 3 critérios avaliando processo, evidências do texto-base e autoria."
        ]
      }
    ]
  };

  function getTasksForArea(areaId) {
    var specific = AREA_TASKS[areaId] || AREA_TASKS.agrarias;
    return [GENERAL_TASK].concat(specific);
  }

  function getAreaById(areaId) {
    for (var i = 0; i < AREAS.length; i++) {
      if (AREAS[i].id === areaId) return AREAS[i];
    }
    return AREAS[0];
  }

  function getAllCoursesGrouped() {
    return AREAS.map(function (area) {
      return {
        areaId: area.id,
        areaName: area.name,
        shortName: area.shortName,
        accent: area.accent,
        courses: area.courses.slice()
      };
    });
  }

  function findAreaByCourse(courseValue) {
    if (!courseValue) return null;
    if (courseValue.indexOf("::") !== -1) {
      var parts = courseValue.split("::");
      return getAreaById(parts[0]);
    }
    for (var i = 0; i < AREAS.length; i++) {
      if (AREAS[i].courses.indexOf(courseValue) !== -1) {
        return AREAS[i];
      }
    }
    return null;
  }

  function parseCourseSelection(courseValue) {
    if (!courseValue) return { areaId: null, courseName: "" };
    if (courseValue.indexOf("::") !== -1) {
      var idx = courseValue.indexOf("::");
      return {
        areaId: courseValue.slice(0, idx),
        courseName: courseValue.slice(idx + 2)
      };
    }
    var area = findAreaByCourse(courseValue);
    return {
      areaId: area ? area.id : null,
      courseName: courseValue
    };
  }

  function generateSimulatedReply(params) {
    var area = params.area;
    var task = params.task;
    var turnIndex = params.turnIndex;

    var firstCriterion = task.criteria[0] || "Atender aos requisitos centrais do enunciado.";
    var secondCriterion = task.criteria[1] || "Justificar cada escolha com clareza.";
    var thirdCriterion = task.criteria[2] || "Revisar a coerência com a área.";

    var lead = turnIndex === 1
      ? "Aqui vai um ponto de partida para estruturar sua resposta sobre \"" + task.title + "\":"
      : "Com base no seu pedido de aprofundamento em " + area.name + ", considere ajustar os seguintes pontos:";

    var footnote = turnIndex === 1
      ? "Se precisar detalhar alguma parte, peça exemplos, critérios específicos ou outra forma de organização."
      : "Revise os argumentos frente ao enunciado e adapte a redação final com suas próprias palavras.";

    return {
      lead: lead,
      bullets: [
        "Estrutura inicial: " + firstCriterion,
        "Desenvolvimento técnico: " + secondCriterion,
        "Fechamento e conferência: " + thirdCriterion
      ],
      footnote: footnote
    };
  }

  global.IC_DATA = {
    AREAS: AREAS,
    BLOCKS: BLOCKS,
    GENERAL_TASK: GENERAL_TASK,
    AREA_TASKS: AREA_TASKS,
    getTasksForArea: getTasksForArea,
    getAreaById: getAreaById,
    getAllCoursesGrouped: getAllCoursesGrouped,
    findAreaByCourse: findAreaByCourse,
    parseCourseSelection: parseCourseSelection,
    generateSimulatedReply: generateSimulatedReply
  };
})(window);
