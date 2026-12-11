/* ==========================================================================
   data.js — Dados bilíngues (PT / EN), cases anonimizados, datasets do
   Live BI Sandbox e grafo da Constelação 3D.
   Nenhum texto de interface fica hardcoded no HTML sem chave de i18n.
   ========================================================================== */

export const PROFILE = {
  name: 'Pedro Henrique Dantas Silva',
  handle: 'phdantass',
  github: 'https://github.com/phdantass',
  email: 'pedro2008hds@gmail.com',
  site: 'https://phdantass.github.io',
  reposApi: 'https://api.github.com/users/phdantass/repos?sort=updated&per_page=6'
};

/* --------------------------------------------------------------------------
   Grafo da Constelação 3D (posições e conexões independem de idioma)
   -------------------------------------------------------------------------- */
export const CONSTELLATION_GRAPH = {
  positions: {
    python: [-3.6, 1.4, 0.6],
    sql: [0.2, -1.9, 2.2],
    bi: [3.7, 1.7, -0.4],
    java: [-0.6, 3.1, -2.6],
    linux: [0.9, -0.4, -3.4]
  },
  colors: {
    python: '#06B6D4',
    sql: '#10B981',
    bi: '#38BDF8',
    java: '#34D399',
    linux: '#67E8F9'
  },
  links: [
    ['python', 'sql'],
    ['python', 'bi'],
    ['sql', 'bi'],
    ['java', 'sql'],
    ['linux', 'python'],
    ['linux', 'java'],
    ['linux', 'sql']
  ]
};

/* --------------------------------------------------------------------------
   Datasets FICTÍCIOS do Live BI Sandbox (valores sintéticos, sem dados reais)
   rev    = Receita / Volume (R$ mil), por mês do trimestre
   target = Meta (R$ mil), por mês do trimestre
   orders = Pedidos processados, por mês do trimestre
   sla    = Eficiência / SLA (%)
   lead   = Lead Time médio (dias)
   -------------------------------------------------------------------------- */
export const SANDBOX = {
  quarters: ['Q1', 'Q2', 'Q3', 'Q4'],
  depts: ['com', 'sup', 'cex'],
  monthIndex: { Q1: [0, 1, 2], Q2: [3, 4, 5], Q3: [6, 7, 8], Q4: [9, 10, 11] },
  baseline: {
    com: { rev: 3790, orders: 1065, sla: 91.8, lead: 13.4 },
    sup: { rev: 2860, orders: 540, sla: 88.9, lead: 22.1 },
    cex: { rev: 7420, orders: 168, sla: 83.2, lead: 39.5 }
  },
  data: {
    com: {
      Q1: { rev: [1280, 1310, 1420], target: [1300, 1320, 1380], orders: [372, 381, 410], sla: 92.4, lead: 12.9 },
      Q2: { rev: [1390, 1450, 1520], target: [1400, 1430, 1480], orders: [398, 421, 436], sla: 93.6, lead: 12.1 },
      Q3: { rev: [1480, 1560, 1610], target: [1500, 1520, 1560], orders: [419, 440, 457], sla: 94.8, lead: 11.4 },
      Q4: { rev: [1590, 1720, 1890], target: [1600, 1650, 1720], orders: [452, 486, 521], sla: 96.1, lead: 10.6 }
    },
    sup: {
      Q1: { rev: [930, 905, 980], target: [950, 940, 960], orders: [176, 168, 189], sla: 89.7, lead: 21.4 },
      Q2: { rev: [960, 1010, 1040], target: [980, 990, 1010], orders: [182, 194, 201], sla: 90.9, lead: 20.3 },
      Q3: { rev: [1020, 1075, 1120], target: [1040, 1060, 1090], orders: [195, 207, 213], sla: 92.2, lead: 19.1 },
      Q4: { rev: [1090, 1180, 1265], target: [1120, 1150, 1200], orders: [208, 224, 238], sla: 93.8, lead: 17.6 }
    },
    cex: {
      Q1: { rev: [2310, 2520, 2480], target: [2400, 2450, 2500], orders: [54, 59, 57], sla: 84.1, lead: 38.2 },
      Q2: { rev: [2590, 2640, 2810], target: [2550, 2600, 2700], orders: [61, 63, 68], sla: 85.7, lead: 36.8 },
      Q3: { rev: [2760, 2950, 3020], target: [2800, 2850, 2950], orders: [66, 71, 72], sla: 87.3, lead: 34.5 },
      Q4: { rev: [3050, 3240, 3410], target: [3100, 3150, 3250], orders: [73, 78, 82], sla: 89.0, lead: 32.1 }
    }
  }
};

/* --------------------------------------------------------------------------
   Fallback estático para a seção de repositórios (API offline / bloqueada)
   -------------------------------------------------------------------------- */
export const FALLBACK_REPOS = [
  {
    name: 'Automacao_Planejamento',
    html_url: 'https://github.com/phdantass/Automacao_Planejamento',
    language: 'Python',
    stargazers_count: 0,
    updated_at: '2026-11-20T12:00:00Z',
    description: {
      pt: 'Pipeline Python (openpyxl + win32com) para geração automática de abas mensais, ETL não destrutivo e backup rotativo.',
      en: 'Python pipeline (openpyxl + win32com) for automated monthly sheets, non-destructive ETL and rotating backups.'
    }
  }
];

/* ==========================================================================
   PORTUGUÊS (PT-BR)
   ========================================================================== */
export const PT = {
  lang: 'pt-BR',
  meta: {
    title: 'Pedro Dantas — Análise de Dados, BI & Automação',
    description:
      'Portfólio interativo de Pedro Henrique Dantas Silva: dashboards executivos, automação ETL em Python, BI e engenharia de dados. São Paulo, SP.'
  },
  a11y: { skip: 'Ir para o conteúdo' },
  nav: {
    trajectory: 'Trajetória',
    projects: 'Projetos',
    sandbox: 'BI Sandbox',
    stack: 'Stack 3D',
    repos: 'GitHub',
    education: 'Formação'
  },
  header: {
    cmdk: 'Terminal',
    cmdkAria: 'Abrir terminal de comandos (Ctrl + K)',
    print: 'Exportar PDF',
    printAria: 'Exportar currículo em PDF ou imprimir',
    langAria: 'Selecionar idioma',
    menuAria: 'Menu de navegação'
  },
  hero: {
    eyebrow: 'Disponível para novas conexões',
    role: 'Estagiário de Análise de Dados',
    headline: 'Transformo planilhas, pedidos e processos em <span class="grad-text">dados que decidem</span>.',
    sub: 'Comecei em Contratos mapeando gargalos e construindo as primeiras automações — hoje desenho dashboards executivos, pipelines ETL em Python e modelos analíticos que apoiam decisões estratégicas.',
    ctaPrimary: 'Ver projetos',
    ctaSecondary: 'Abrir terminal',
    location: 'São Paulo, SP — Brasil',
    scroll: 'Role para explorar',
    hint: 'Mova o mouse: a malha neural reage.'
  },
  metrics: {
    eyebrow: '01 / Trajetória',
    title: 'De Contratos a Dados',
    sub: 'Uma transição guiada por problemas reais: cada gargalo mapeado virou uma planilha, depois uma automação, depois uma plataforma.',
    kpis: [
      { to: 6, suffix: '', label: 'Áreas de negócio com dashboards', hint: 'Pedidos · COMEX · Suprimentos · Fábrica · Engenharia · Caixa' },
      { to: 4, suffix: '', label: 'Cases documentados', hint: 'ETL, BI, forecast e sistema Java' },
      { to: 9, suffix: ' meses', label: 'Do primeiro controle à área de Dados', hint: 'Fev/2026 → Nov/2026' },
      { to: 6, suffix: '', label: 'Áreas de negócio nos dashboards', hint: 'Arquitetura standalone' }
    ],
    timeline: [
      {
        period: 'Fev/2026 — Nov/2026',
        role: 'Jovem Aprendiz · Departamento de Contratos',
        org: 'Empresa industrial · São Paulo, SP',
        badge: 'Origem',
        bullets: [
          'Suporte no controle de contratos, acompanhamento de pedidos de venda (PV) e conferência de cronogramas de entrega.',
          'Mapeamento de gargalos operacionais na rotina administrativa.',
          'Desenvolvimento das primeiras planilhas de controle e automações que originaram a transição para a área de Dados.'
        ]
      },
      {
        period: 'Nov/2026 — atual',
        role: 'Estagiário de Análise de Dados',
        org: 'Empresa industrial · São Paulo, SP',
        badge: 'Atual',
        bullets: [
          'Business Intelligence: suíte de dashboards interativos (HTML5, JavaScript, Chart.js, Tailwind CSS) em rede corporativa para Pedidos, COMEX, Suprimentos, Fábrica, Engenharia e Fluxo de Caixa.',
          'Automação (ETL): rotinas em Python (pandas, openpyxl, win32com) para consolidação de bases e atualização não destrutiva de planilhas gerenciais.',
          'Modelagem & análise: controles de planejamento e relatórios executivos em Excel avançado (SOMASES, lógica condicional) apoiando decisões estratégicas.'
        ]
      }
    ],
    flowFrom: 'Contratos',
    flowTo: 'Dados'
  },
  education: {
    eyebrow: 'Formação & Competências',
    title: 'Base sólida, aprendizado contínuo',
    profileTitle: 'Sobre',
    profile:
      'Foco em constante atualização e aprendizado de novas tecnologias. Sou dedicado, organizado, comunicativo, aprendo com facilidade e tenho facilidade com trabalho em equipe. Busco oportunidades para desenvolver minhas habilidades e adquirir novos conhecimentos.',
    traits: ['Dedicado', 'Organizado', 'Comunicativo', 'Aprende com facilidade', 'Trabalho em equipe'],
    degreesTitle: 'Educação',
    degrees: [
      { t: 'Bacharelado em Ciência da Computação — Universidade Cruzeiro do Sul', p: '2026 – atual' },
      { t: 'Técnico em TI — SENAC São Paulo', p: '2024 – 2026' },
      { t: 'Técnico em Vendas — SEDUC', p: '2024 – 2025' },
      { t: 'Ensino Médio', p: '2023 – 2025' }
    ],
    coursesTitle: 'Cursos complementares',
    courses: [
      'Desenvolvimento de Software e Web — SENAC',
      'Redes de Computadores — SENAC',
      'Hardware e Manutenção de Computadores — SENAC',
      'Assistência Técnica — Central do Técnico'
    ],
    skillsTitle: 'Conhecimentos técnicos',
    skills: [
      'Windows 10 e 11',
      'Linux',
      'TCP/IP, DNS, DHCP',
      'Wi-Fi e cabeamento estruturado',
      'Hardware e manutenção',
      'HTML, CSS e JavaScript',
      'Excel, Word e PowerPoint',
      'Git e GitHub',
      'Inglês básico'
    ]
  },
  projects: {
    eyebrow: '02 / Projetos em destaque',
    title: 'Cases de engenharia de dados e BI',
    sub: 'O nome da empresa foi omitido nos cases. Clique em um card para abrir o estudo de caso completo.',
    filterAria: 'Filtrar projetos por categoria',
    filters: { all: 'Todos', automation: 'Automação', bi: 'BI & Dados', dev: 'Desenvolvimento' },
    open: 'Abrir case study',
    repo: 'Ver repositório',
    metricsLabel: 'Métricas'
  },
  drawer: {
    close: 'Fechar painel',
    context: 'Contexto',
    architecture: 'Arquitetura técnica',
    decisions: 'Decisões de engenharia',
    results: 'Resultados',
    repo: 'Abrir repositório no GitHub',
    stack: 'Stack'
  },
  sandbox: {
    eyebrow: '03 / Live BI Sandbox',
    title: 'Dashboard interativo ao vivo',
    sub: 'Filtre por trimestre e departamento: KPIs e gráficos são recalculados na hora. Os dados são sintéticos e servem apenas para demonstração.',
    quarter: 'Trimestre',
    dept: 'Departamento',
    depts: { com: 'Comercial', sup: 'Suprimentos', cex: 'COMEX' },
    months: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'],
    kpis: { rev: 'Receita / Volume (R$ mil)', orders: 'Pedidos processados', sla: 'Eficiência / SLA', lead: 'Lead Time médio' },
    vsPrev: 'vs. trimestre anterior',
    baseline: 'base anterior',
    days: 'dias',
    chartA: 'Realizado vs. Meta mensal',
    chartB: 'Participação por departamento',
    realized: 'Realizado',
    target: 'Meta',
    export: 'Exportar Relatório (.CSV)',
    exported: 'Relatório exportado',
    disclaimer: 'Dados fictícios gerados para demonstração.',
    csv: {
      file: 'relatorio_bi',
      headers: ['Trimestre', 'Departamento', 'Mês', 'Realizado (R$ mil)', 'Meta (R$ mil)', 'Pedidos', 'Atingimento (%)'],
      kpiHeaders: ['Indicador', 'Valor'],
      kpiNames: ['Receita/Volume total (R$ mil)', 'Pedidos processados', 'Eficiência/SLA (%)', 'Lead Time médio (dias)']
    }
  },
  stack: {
    eyebrow: '04 / Constelação da Stack',
    title: 'Mapa 3D de arquitetura & stack',
    sub: 'Arraste para girar, clique no palco e use o scroll para aproximar. Clique em um nó para ver como cada pilar se conecta ao fluxo de dados.',
    hint: 'Clique em um nó',
    selected: 'Pilar selecionado',
    tools: 'Ferramentas',
    uses: 'Aplicações práticas',
    connections: 'Conexões',
    reset: 'Reiniciar câmera',
    nodes: [
      {
        id: 'python',
        name: 'Python/ETL',
        desc: 'Camada de ingestão, tratamento e automação. Consolida bases heterogêneas e atualiza planilhas gerenciais sem destruir fórmulas.',
        tools: ['pandas', 'openpyxl', 'win32com', 'streamlit', 'playwright'],
        uses: ['Geração automática de abas mensais', 'ETL não destrutivo com backup rotativo', 'Coleta e validação automatizada de dados']
      },
      {
        id: 'sql',
        name: 'SQL/Bancos',
        desc: 'Persistência e consulta. Modelagem relacional para sistemas transacionais e bases de apoio analítico.',
        tools: ['MySQL', 'PostgreSQL', 'JDBC', 'Modelagem relacional'],
        uses: ['Persistência do sistema de geolocalização', 'Consultas analíticas para indicadores', 'Integridade e normalização de dados']
      },
      {
        id: 'bi',
        name: 'BI/Dashboards',
        desc: 'Camada de decisão. Dashboards standalone, KPIs executivos e análises de fluxo de caixa, suprimentos, COMEX e produção.',
        tools: ['Chart.js', 'Three.js', 'Tailwind CSS', 'Excel avançado (SOMASES)'],
        uses: ['Suíte de dashboards executivos', 'Forecast vs. realizado', 'Relatórios exportáveis em CSV']
      },
      {
        id: 'java',
        name: 'Java/Backend',
        desc: 'Aplicações estruturadas em MVC/DAO, com separação clara entre regras de negócio, acesso a dados e interface.',
        tools: ['Java', 'MVC / DAO', 'JDBC', 'C++ (fundamentos)'],
        uses: ['Sistema de geolocalização automotiva', 'Camada de acesso a dados desacoplada', 'Fundamentos de orientação a objetos']
      },
      {
        id: 'linux',
        name: 'Linux/Infra',
        desc: 'Base de execução e entrega. Servidores Linux, contêineres e versionamento para ambientes reprodutíveis.',
        tools: ['Ubuntu Server', 'Lubuntu', 'Docker', 'Git / GitHub'],
        uses: ['Ambientes reprodutíveis com contêineres', 'Versionamento e publicação via GitHub Pages', 'Redes: TCP/IP, DNS e DHCP']
      }
    ]
  },
  repos: {
    eyebrow: '05 / GitHub',
    title: 'Repositórios em tempo real',
    sub: 'Dados obtidos diretamente da API pública do GitHub, com cache de sessão e fallback elegante.',
    live: 'Ao vivo',
    cached: 'Cache da sessão',
    offline: 'Modo offline (fallback)',
    updated: 'Atualizado em',
    noDesc: 'Sem descrição.',
    profile: 'Ver perfil completo no GitHub',
    stars: 'estrelas',
    loading: 'Consultando a API do GitHub…'
  },
  stackGroups: [
    { name: 'Engenharia de Dados & Automação', items: ['Python (pandas, openpyxl, win32com, streamlit, playwright)', 'ETL não destrutivo', 'Excel avançado (SOMASES, lógica condicional)'] },
    { name: 'BI & Data Visualization', items: ['Chart.js', 'Three.js', 'Dashboards standalone', 'KPIs executivos', 'Fluxo de Caixa · Suprimentos · COMEX · Produção · Pedidos'] },
    { name: 'Desenvolvimento & Bancos de Dados', items: ['Java (MVC/DAO)', 'C++', 'JavaScript (ES6+)', 'HTML5', 'Tailwind CSS', 'SQL (MySQL, PostgreSQL)'] },
    { name: 'Infraestrutura & DevOps', items: ['Linux (Ubuntu Server, Lubuntu)', 'Docker', 'Git / GitHub'] }
  ],
  footer: {
    title: 'Vamos construir algo com dados?',
    sub: 'Aberto a conversas sobre BI, automação e engenharia de dados.',
    email: 'Enviar e-mail',
    github: 'GitHub',
    rights: 'Feito com HTML, CSS e JavaScript puros. Sem build, sem servidor.',
    shortcut: 'Dica: pressione Ctrl + K para abrir o terminal.',
    back: 'Voltar ao topo'
  },
  print: {
    contact: 'Contato',
    summary: 'Resumo profissional'
  },
  summary:
    'Estagiário de Análise de Dados com origem em Contratos, onde mapeou gargalos e criou as primeiras automações que levaram à transição para a área de Dados. Desenvolve dashboards executivos (HTML5, JavaScript, Chart.js), pipelines ETL em Python e controles gerenciais em Excel avançado. Cursa Ciência da Computação.',
  terminal: {
    title: 'pedro@portfolio: ~',
    placeholder: 'Digite um comando… (help)',
    welcome: ['Portfólio Terminal v1.0 — Pedro Dantas', "Digite 'help' para listar os comandos. Use ↑/↓ para o histórico e Tab para completar."],
    unknown: 'comando não encontrado: ',
    suggest: 'Você quis dizer: ',
    close: 'Fechar terminal',
    help: [
      ['help', 'lista os comandos disponíveis'],
      ['whoami', 'resumo profissional e transição Contratos → Dados'],
      ['stack', 'tecnologias por categoria'],
      ['projects', 'lista os cases (use: open <n>)'],
      ['open <n|id>', 'abre um case no painel lateral'],
      ['run etl', 'simula um pipeline Python openpyxl'],
      ['3d-mode', 'alterna o modo Wireframe / Neon'],
      ['clear', 'limpa o console']
    ],
    whoami: [
      'Pedro Henrique Dantas Silva — São Paulo, SP',
      'Cargo atual : Estagiário de Análise de Dados',
      'Origem      : Jovem Aprendiz no Departamento de Contratos (Fev–Nov/2026)',
      'Transição   : gargalos mapeados → planilhas de controle → automações → área de Dados',
      'Foco        : BI, ETL em Python, dashboards executivos e modelagem em Excel',
      'Formação    : Ciência da Computação — Universidade Cruzeiro do Sul'
    ],
    projectsHead: 'Cases disponíveis (digite "open <n>" ou clique):',
    openOk: 'abrindo case: ',
    openFail: 'case não encontrado. Use "projects" para ver a lista.',
    neonOn: '3d-mode: ATIVADO — Wireframe / High-Contrast Neon.',
    neonOff: '3d-mode: DESATIVADO — visual padrão restaurado.',
    neonFail: '3d-mode: cena 3D indisponível neste dispositivo (WebGL).',
    etlBusy: 'run etl: já existe uma execução em andamento.',
    etl: {
      start: '$ python automacao_planejamento.py --mes proximo',
      steps: [
        ['Criando backup rotativo (mantém as 5 versões mais recentes)…', 'ok'],
        ['Abrindo pasta de trabalho com openpyxl (keep_vba, fórmulas preservadas)…', 'ok'],
        ['Validando abas obrigatórias: PLANEJAMENTO, BASE, RESUMO…', 'ok'],
        ['Duplicando aba-modelo → nova aba mensal via win32com…', 'ok'],
        ['Mapeando fórmulas SOMASES antes da escrita…', 'ok'],
        ['Gravando apenas nas faixas de entrada (ETL não destrutivo)…', 'ok'],
        ['Reconferindo fórmulas SOMASES após a escrita…', 'ok'],
        ['Recalculando e comparando totais de controle…', 'ok']
      ],
      done: 'Pipeline concluído (simulação): fórmulas preservadas · backup salvo · aba mensal gerada.',
      simulated: '(simulação demonstrativa — nenhum arquivo real foi alterado)'
    }
  },
  cases: [
    {
      id: 'automacao-planejamento',
      title: 'Automacao_Planejamento',
      category: 'automation',
      tags: ['Python', 'openpyxl', 'win32com', 'ETL', 'Excel'],
      repoUrl: 'https://github.com/phdantass/Automacao_Planejamento',
      summary: 'Pipeline que gera abas mensais de planejamento automaticamente, com ETL não destrutivo, fórmulas preservadas e backup rotativo seguro.',
      metrics: [
        { k: 'Fórmulas', v: 'Preservadas' },
        { k: 'Backup', v: 'Rotativo' },
        { k: 'Abas mensais', v: 'Automáticas' }
      ],
      context:
        'Os controles de planejamento gerencial dependiam de abas mensais criadas manualmente a cada fechamento: copiar a aba anterior, ajustar referências e conferir fórmulas SOMASES encadeadas. O processo era lento e qualquer erro de referência contaminava os totais do mês. Esta automação nasceu da transição de Contratos para Dados, como resposta direta a um gargalo operacional mapeado.',
      architecture: [
        'Leitura: openpyxl abre a pasta de trabalho sem avaliar fórmulas (data_only=False) e mapeia a aba-modelo e as faixas de entrada.',
        'Orquestração: win32com aciona o Excel real para duplicar abas, recalcular e salvar preservando formatação e formatação condicional.',
        'ETL não destrutivo: dados novos são gravados apenas em faixas declaradas; células com fórmula nunca são sobrescritas.',
        'Validação: verifica abas obrigatórias e compara a contagem de fórmulas SOMASES antes e depois da escrita.',
        'Backup rotativo: cópia com timestamp antes de qualquer alteração, mantendo somente as N versões mais recentes.'
      ],
      decisions: [
        { t: 'openpyxl + win32com em vez de uma única biblioteca', d: 'openpyxl é rápido e seguro para ler e escrever células, mas não recalcula. A automação COM garante fidelidade total do Excel. O custo assumido: execução restrita ao Windows com Excel instalado.' },
        { t: 'Escrita somente em faixas declaradas', d: 'Reduz a superfície de risco: o pipeline nunca "adivinha" onde escrever, o que impede a sobrescrita acidental de fórmulas.' },
        { t: 'Backup antes de qualquer escrita', d: 'Garante rollback simples. A rotação limita o consumo de disco sem perder o histórico recente.' },
        { t: 'Validação pós-execução', d: 'Comparar contagem de fórmulas e totais de controle transforma o erro silencioso em falha explícita.' }
      ],
      results: [
        'Abas mensais geradas em uma única execução, sem copiar e colar manualmente.',
        'Fórmulas complexas preservadas e verificadas automaticamente.',
        'Rollback imediato a partir do backup mais recente.',
        'Redução do risco de erro humano no fechamento mensal.'
      ]
    },
    {
      id: 'suite-dashboards-executivos',
      title: 'Suíte de Dashboards Executivos',
      category: 'bi',
      tags: ['HTML5', 'JavaScript', 'Chart.js', 'Tailwind CSS', 'Standalone'],
      repoUrl: null,
      summary: 'Conjunto de dashboards standalone distribuível sem servidor para Pedidos, COMEX, Suprimentos, Fábrica, Engenharia e Fluxo de Caixa.',
      metrics: [
        { k: 'Áreas cobertas', v: '6' },
        { k: 'Arquitetura', v: 'Standalone' },
        { k: 'Stack', v: 'Chart.js' }
      ],
      context:
        'Diretoria e gestores precisavam acompanhar indicadores de Gestão de Pedidos, COMEX, Suprimentos, Fábrica, Engenharia e Fluxo de Caixa em planilhas dispersas. Faltava uma visão única, interativa e fácil de distribuir dentro da rede corporativa, sem depender de infraestrutura de servidor.',
      architecture: [
        'Camada de dados: rotinas Python (pandas) consolidam as bases e geram arquivos de dados consumidos pelo front-end.',
        'Camada de apresentação: HTML5 + Tailwind CSS, com um painel por área e navegação unificada.',
        'Camada de visualização: Chart.js para séries temporais, comparativos e distribuições, com KPIs executivos no topo.',
        'Distribuição: cada painel é um conjunto de arquivos estáticos que abre direto no navegador, a partir de uma pasta de rede.',
        'Interatividade: filtros de período e dimensão, recálculo de KPIs no cliente e exportação de dados.'
      ],
      decisions: [
        { t: 'Arquitetura standalone sem servidor', d: 'Remove dependência de TI para publicação e manutenção. Um painel é só uma pasta de arquivos estáticos.' },
        { t: 'Chart.js em vez de uma ferramenta de BI licenciada', d: 'Controle total do visual e do comportamento, independência de plataformas licenciadas e manutenção simples.' },
        { t: 'Separar dados de apresentação', d: 'A atualização passa a ser trocar o arquivo de dados gerado pelo ETL, sem tocar no código dos painéis.' },
        { t: 'KPIs executivos primeiro', d: 'Cada tela abre com os indicadores que sustentam a decisão e só depois o detalhamento.' }
      ],
      results: [
        'Visão unificada de seis áreas de negócio em uma única suíte.',
        'Distribuição sem servidor, em arquitetura standalone.',
        'Atualização de dados desacoplada do código dos painéis.',
        'Base visual reutilizada para novos painéis, acelerando entregas.'
      ]
    },
    {
      id: 'foracast',
      title: 'FORACAST – Predictive Sales & Target Tracker',
      category: 'bi',
      tags: ['Forecast', 'JavaScript', 'Chart.js', 'Python', 'KPIs'],
      repoUrl: null,
      summary: 'Plataforma analítica que cruza forecast vs. realizado, projeta o atingimento de metas e oferece filtros multidimensionais.',
      metrics: [
        { k: 'Visão', v: 'Forecast × Realizado' },
        { k: 'Filtros', v: 'Multidimensionais' },
        { k: 'Projeção', v: 'Metas' }
      ],
      context:
        'Acompanhar metas de vendas exigia cruzar manualmente o planejado com o realizado, em planilhas diferentes, e só enxergar o desvio depois do fechamento. O objetivo foi antecipar a leitura: mostrar, ainda dentro do período, se a meta seria atingida e onde estava o desvio.',
      architecture: [
        'Ingestão: bases de forecast e de realizado consolidadas e normalizadas por chave de período, produto e responsável.',
        'Modelo analítico: cálculo de desvio, percentual de atingimento e projeção do fechamento com base no ritmo acumulado.',
        'Camada de filtros: seleção combinada por período, dimensão comercial e categoria, recalculando todos os indicadores.',
        'Visualização: gráficos comparativos de forecast vs. realizado, curva de meta projetada e tabela de desvios.',
        'Exportação: dados filtrados disponíveis para uso em análises externas.'
      ],
      decisions: [
        { t: 'Projeção simples e explicável', d: 'A projeção usa o ritmo acumulado do período. Um modelo transparente é mais fácil de validar e de confiar do que uma caixa-preta.' },
        { t: 'Filtros multidimensionais no cliente', d: 'Recalcular no navegador dá resposta instantânea e permite explorar combinações sem novas consultas.' },
        { t: 'Desvio como cidadão de primeira classe', d: 'O destaque visual vai para onde a meta está em risco, não apenas para o total.' }
      ],
      results: [
        'Leitura antecipada do atingimento de metas dentro do próprio período.',
        'Comparação direta entre forecast e realizado em uma única tela.',
        'Exploração rápida por múltiplas dimensões, sem retrabalho em planilhas.'
      ]
    },
    {
      id: 'autoloc',
      title: 'AutoLoc – Sistema de Geolocalização Automotiva',
      category: 'dev',
      tags: ['Java', 'MVC', 'DAO', 'MySQL', 'Mapas'],
      repoUrl: null,
      summary: 'Sistema em Java (MVC/DAO) integrado a MySQL, com visualização de veículos e pontos em mapas interativos.',
      metrics: [
        { k: 'Arquitetura', v: 'MVC / DAO' },
        { k: 'Banco', v: 'MySQL' },
        { k: 'Interface', v: 'Mapa interativo' }
      ],
      context:
        'Projeto de desenvolvimento para praticar arquitetura de software em um problema concreto: cadastrar veículos e localizações e visualizá-los em um mapa, mantendo regras de negócio, persistência e interface bem separadas.',
      architecture: [
        'Model: entidades de domínio (veículo, localização) e regras de negócio.',
        'DAO: acesso a dados desacoplado, com JDBC e consultas parametrizadas sobre MySQL.',
        'Controller: coordena as requisições da interface, valida entradas e chama a camada de dados.',
        'View: interface com visualização das posições em mapa interativo.',
        'Banco de dados: esquema relacional em MySQL com chaves e restrições de integridade.'
      ],
      decisions: [
        { t: 'Padrão DAO para persistência', d: 'Isola o SQL da regra de negócio. Trocar o banco ou testar a lógica não exige alterar as demais camadas.' },
        { t: 'Consultas parametrizadas', d: 'Mais clareza e segurança no acesso a dados.' },
        { t: 'MVC como contrato entre camadas', d: 'Cada camada tem responsabilidade única, o que facilita a evolução e a manutenção do sistema.' }
      ],
      results: [
        'Base de código organizada em camadas claras e testáveis.',
        'Integração completa entre Java, MySQL e visualização em mapa.',
        'Experiência prática de modelagem relacional e arquitetura orientada a objetos.'
      ]
    }
  ]
};

/* ==========================================================================
   ENGLISH
   ========================================================================== */
export const EN = {
  lang: 'en',
  meta: {
    title: 'Pedro Dantas — Data Analysis, BI & Automation',
    description:
      'Interactive portfolio of Pedro Henrique Dantas Silva: executive dashboards, Python ETL automation, BI and data engineering. São Paulo, Brazil.'
  },
  a11y: { skip: 'Skip to content' },
  nav: {
    trajectory: 'Journey',
    projects: 'Projects',
    sandbox: 'BI Sandbox',
    stack: '3D Stack',
    repos: 'GitHub',
    education: 'Education'
  },
  header: {
    cmdk: 'Terminal',
    cmdkAria: 'Open command terminal (Ctrl + K)',
    print: 'Export PDF',
    printAria: 'Export resume as PDF or print',
    langAria: 'Select language',
    menuAria: 'Navigation menu'
  },
  hero: {
    eyebrow: 'Open to new connections',
    role: 'Data Analysis Intern',
    headline: 'I turn spreadsheets, orders and processes into <span class="grad-text">data that decides</span>.',
    sub: 'I started in Contracts mapping bottlenecks and building the first automations — today I design executive dashboards, Python ETL pipelines and analytical models that support strategic decisions.',
    ctaPrimary: 'View projects',
    ctaSecondary: 'Open terminal',
    location: 'São Paulo, SP — Brazil',
    scroll: 'Scroll to explore',
    hint: 'Move your mouse: the neural mesh reacts.'
  },
  metrics: {
    eyebrow: '01 / Journey',
    title: 'From Contracts to Data',
    sub: 'A transition driven by real problems: every bottleneck mapped became a spreadsheet, then an automation, then a platform.',
    kpis: [
      { to: 6, suffix: '', label: 'Business areas with dashboards', hint: 'Orders · COMEX · Procurement · Factory · Engineering · Cash' },
      { to: 4, suffix: '', label: 'Documented case studies', hint: 'ETL, BI, forecasting and a Java system' },
      { to: 9, suffix: ' months', label: 'From first control sheet to the Data team', hint: 'Feb/2026 → Nov/2026' },
      { to: 6, suffix: '', label: 'Business areas in the dashboards', hint: 'Standalone architecture' }
    ],
    timeline: [
      {
        period: 'Feb/2026 — Nov/2026',
        role: 'Apprentice · Contracts Department',
        org: 'Industrial company · São Paulo, Brazil',
        badge: 'Origin',
        bullets: [
          'Support in contract control, sales order (PV) tracking and delivery schedule checks.',
          'Mapped operational bottlenecks in the administrative routine.',
          'Built the first control spreadsheets and automations that led to the move into the Data area.'
        ]
      },
      {
        period: 'Nov/2026 — present',
        role: 'Data Analysis Intern',
        org: 'Industrial company · São Paulo, Brazil',
        badge: 'Current',
        bullets: [
          'Business Intelligence: suite of interactive dashboards (HTML5, JavaScript, Chart.js, Tailwind CSS) on the corporate network for Orders, COMEX, Procurement, Factory, Engineering and Cash Flow.',
          'Automation (ETL): Python routines (pandas, openpyxl, win32com) for data consolidation and non-destructive updates of management spreadsheets.',
          'Modeling & analysis: planning controls and executive reports in advanced Excel (SUMIFS, conditional logic) supporting strategic decisions.'
        ]
      }
    ],
    flowFrom: 'Contracts',
    flowTo: 'Data'
  },
  education: {
    eyebrow: 'Education & Skills',
    title: 'Solid foundation, continuous learning',
    profileTitle: 'About',
    profile:
      'Focused on continuous upskilling and learning new technologies. I am dedicated, organized and communicative, I learn quickly and I work well in teams. I look for opportunities to develop my skills and acquire new knowledge.',
    traits: ['Dedicated', 'Organized', 'Communicative', 'Quick learner', 'Teamwork'],
    degreesTitle: 'Education',
    degrees: [
      { t: 'B.Sc. in Computer Science — Universidade Cruzeiro do Sul', p: '2026 – present' },
      { t: 'IT Technician — SENAC São Paulo', p: '2024 – 2026' },
      { t: 'Sales Technician — SEDUC', p: '2024 – 2025' },
      { t: 'High School', p: '2023 – 2025' }
    ],
    coursesTitle: 'Complementary courses',
    courses: [
      'Software and Web Development — SENAC',
      'Computer Networks — SENAC',
      'Computer Hardware and Maintenance — SENAC',
      'Technical Support — Central do Técnico'
    ],
    skillsTitle: 'Technical knowledge',
    skills: [
      'Windows 10 and 11',
      'Linux',
      'TCP/IP, DNS, DHCP',
      'Wi-Fi and structured cabling',
      'Hardware and maintenance',
      'HTML, CSS and JavaScript',
      'Excel, Word and PowerPoint',
      'Git and GitHub',
      'Basic English'
    ]
  },
  projects: {
    eyebrow: '02 / Featured projects',
    title: 'Data engineering & BI case studies',
    sub: 'The company name is omitted from the cases. Click a card to open the full case study.',
    filterAria: 'Filter projects by category',
    filters: { all: 'All', automation: 'Automation', bi: 'BI & Data', dev: 'Development' },
    open: 'Open case study',
    repo: 'View repository',
    metricsLabel: 'Metrics'
  },
  drawer: {
    close: 'Close panel',
    context: 'Context',
    architecture: 'Technical architecture',
    decisions: 'Engineering decisions',
    results: 'Results',
    repo: 'Open repository on GitHub',
    stack: 'Stack'
  },
  sandbox: {
    eyebrow: '03 / Live BI Sandbox',
    title: 'Live interactive dashboard',
    sub: 'Filter by quarter and department: KPIs and charts are recalculated instantly. Data is synthetic and for demonstration only.',
    quarter: 'Quarter',
    dept: 'Department',
    depts: { com: 'Sales', sup: 'Procurement', cex: 'COMEX' },
    months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    kpis: { rev: 'Revenue / Volume (BRL k)', orders: 'Orders processed', sla: 'Efficiency / SLA', lead: 'Average Lead Time' },
    vsPrev: 'vs. previous quarter',
    baseline: 'prior baseline',
    days: 'days',
    chartA: 'Monthly actual vs. target',
    chartB: 'Share by department',
    realized: 'Actual',
    target: 'Target',
    export: 'Export Report (.CSV)',
    exported: 'Report exported',
    disclaimer: 'Fictitious data generated for demonstration.',
    csv: {
      file: 'bi_report',
      headers: ['Quarter', 'Department', 'Month', 'Actual (BRL k)', 'Target (BRL k)', 'Orders', 'Attainment (%)'],
      kpiHeaders: ['Indicator', 'Value'],
      kpiNames: ['Total revenue/volume (BRL k)', 'Orders processed', 'Efficiency/SLA (%)', 'Average lead time (days)']
    }
  },
  stack: {
    eyebrow: '04 / Stack Constellation',
    title: '3D architecture & stack map',
    sub: 'Drag to rotate, click the stage and scroll to zoom. Click a node to see how each pillar connects to the data flow.',
    hint: 'Click a node',
    selected: 'Selected pillar',
    tools: 'Tools',
    uses: 'Practical applications',
    connections: 'Connections',
    reset: 'Reset camera',
    nodes: [
      {
        id: 'python',
        name: 'Python/ETL',
        desc: 'Ingestion, transformation and automation layer. Consolidates heterogeneous sources and updates management spreadsheets without destroying formulas.',
        tools: ['pandas', 'openpyxl', 'win32com', 'streamlit', 'playwright'],
        uses: ['Automated monthly sheet generation', 'Non-destructive ETL with rotating backups', 'Automated data collection and validation']
      },
      {
        id: 'sql',
        name: 'SQL/Databases',
        desc: 'Persistence and querying. Relational modeling for transactional systems and analytical support datasets.',
        tools: ['MySQL', 'PostgreSQL', 'JDBC', 'Relational modeling'],
        uses: ['Persistence for the geolocation system', 'Analytical queries for indicators', 'Data integrity and normalization']
      },
      {
        id: 'bi',
        name: 'BI/Dashboards',
        desc: 'Decision layer. Standalone dashboards, executive KPIs and analyses of cash flow, procurement, COMEX and production.',
        tools: ['Chart.js', 'Three.js', 'Tailwind CSS', 'Advanced Excel (SUMIFS)'],
        uses: ['Executive dashboard suite', 'Forecast vs. actual tracking', 'CSV-exportable reports']
      },
      {
        id: 'java',
        name: 'Java/Backend',
        desc: 'Applications structured in MVC/DAO, with a clear separation between business rules, data access and interface.',
        tools: ['Java', 'MVC / DAO', 'JDBC', 'C++ (fundamentals)'],
        uses: ['Automotive geolocation system', 'Decoupled data access layer', 'Object-oriented fundamentals']
      },
      {
        id: 'linux',
        name: 'Linux/Infra',
        desc: 'Execution and delivery foundation. Linux servers, containers and version control for reproducible environments.',
        tools: ['Ubuntu Server', 'Lubuntu', 'Docker', 'Git / GitHub'],
        uses: ['Reproducible environments with containers', 'Versioning and publishing via GitHub Pages', 'Networking: TCP/IP, DNS and DHCP']
      }
    ]
  },
  repos: {
    eyebrow: '05 / GitHub',
    title: 'Live repositories',
    sub: 'Data fetched straight from the public GitHub API, with session cache and a graceful fallback.',
    live: 'Live',
    cached: 'Session cache',
    offline: 'Offline mode (fallback)',
    updated: 'Updated',
    noDesc: 'No description.',
    profile: 'View full GitHub profile',
    stars: 'stars',
    loading: 'Querying the GitHub API…'
  },
  stackGroups: [
    { name: 'Data Engineering & Automation', items: ['Python (pandas, openpyxl, win32com, streamlit, playwright)', 'Non-destructive ETL', 'Advanced Excel (SUMIFS, conditional logic)'] },
    { name: 'BI & Data Visualization', items: ['Chart.js', 'Three.js', 'Standalone dashboards', 'Executive KPIs', 'Cash Flow · Procurement · COMEX · Production · Orders'] },
    { name: 'Development & Databases', items: ['Java (MVC/DAO)', 'C++', 'JavaScript (ES6+)', 'HTML5', 'Tailwind CSS', 'SQL (MySQL, PostgreSQL)'] },
    { name: 'Infrastructure & DevOps', items: ['Linux (Ubuntu Server, Lubuntu)', 'Docker', 'Git / GitHub'] }
  ],
  footer: {
    title: "Let's build something with data?",
    sub: 'Open to conversations about BI, automation and data engineering.',
    email: 'Send e-mail',
    github: 'GitHub',
    rights: 'Built with plain HTML, CSS and JavaScript. No build, no server.',
    shortcut: 'Tip: press Ctrl + K to open the terminal.',
    back: 'Back to top'
  },
  print: {
    contact: 'Contact',
    summary: 'Professional summary'
  },
  summary:
    'Data Analysis Intern who started in Contracts, where he mapped bottlenecks and built the first automations that led to the move into Data. Builds executive dashboards (HTML5, JavaScript, Chart.js), Python ETL pipelines and management controls in advanced Excel. Studying Computer Science.',
  terminal: {
    title: 'pedro@portfolio: ~',
    placeholder: 'Type a command… (help)',
    welcome: ['Portfolio Terminal v1.0 — Pedro Dantas', "Type 'help' to list commands. Use ↑/↓ for history and Tab to autocomplete."],
    unknown: 'command not found: ',
    suggest: 'Did you mean: ',
    close: 'Close terminal',
    help: [
      ['help', 'list available commands'],
      ['whoami', 'professional summary and Contracts → Data transition'],
      ['stack', 'technologies by category'],
      ['projects', 'list case studies (use: open <n>)'],
      ['open <n|id>', 'open a case in the side drawer'],
      ['run etl', 'simulate a Python openpyxl pipeline'],
      ['3d-mode', 'toggle Wireframe / Neon mode'],
      ['clear', 'clear the console']
    ],
    whoami: [
      'Pedro Henrique Dantas Silva — São Paulo, Brazil',
      'Current role : Data Analysis Intern',
      'Origin       : Apprentice in the Contracts Department (Feb–Nov/2026)',
      'Transition   : bottlenecks mapped → control sheets → automations → Data team',
      'Focus        : BI, Python ETL, executive dashboards and Excel modeling',
      'Education    : Computer Science — Universidade Cruzeiro do Sul'
    ],
    projectsHead: 'Available cases (type "open <n>" or click):',
    openOk: 'opening case: ',
    openFail: 'case not found. Use "projects" to see the list.',
    neonOn: '3d-mode: ON — Wireframe / High-Contrast Neon.',
    neonOff: '3d-mode: OFF — default look restored.',
    neonFail: '3d-mode: 3D scene unavailable on this device (WebGL).',
    etlBusy: 'run etl: a run is already in progress.',
    etl: {
      start: '$ python automacao_planejamento.py --month next',
      steps: [
        ['Creating rotating backup (keeping the 5 most recent versions)…', 'ok'],
        ['Opening workbook with openpyxl (formulas preserved)…', 'ok'],
        ['Validating required sheets: PLANNING, BASE, SUMMARY…', 'ok'],
        ['Duplicating template sheet → new monthly sheet via win32com…', 'ok'],
        ['Mapping SUMIFS formulas before writing…', 'ok'],
        ['Writing only to input ranges (non-destructive ETL)…', 'ok'],
        ['Re-checking SUMIFS formulas after writing…', 'ok'],
        ['Recalculating and comparing control totals…', 'ok']
      ],
      done: 'Pipeline finished (simulation): formulas preserved · backup saved · monthly sheet generated.',
      simulated: '(demo simulation — no real file was changed)'
    }
  },
  cases: [
    {
      id: 'automacao-planejamento',
      title: 'Automacao_Planejamento',
      category: 'automation',
      tags: ['Python', 'openpyxl', 'win32com', 'ETL', 'Excel'],
      repoUrl: 'https://github.com/phdantass/Automacao_Planejamento',
      summary: 'Pipeline that automatically generates monthly planning sheets, with non-destructive ETL, preserved formulas and safe rotating backups.',
      metrics: [
        { k: 'Formulas', v: 'Preserved' },
        { k: 'Backup', v: 'Rotating' },
        { k: 'Monthly sheets', v: 'Automatic' }
      ],
      context:
        'Management planning controls relied on monthly sheets created by hand at every close: copying the previous sheet, adjusting references and checking chained SUMIFS formulas. The process was slow and any broken reference contaminated the month totals. This automation was born from the move from Contracts to Data, as a direct answer to a mapped operational bottleneck.',
      architecture: [
        'Read: openpyxl opens the workbook without evaluating formulas (data_only=False) and maps the template sheet and input ranges.',
        'Orchestration: win32com drives the real Excel to duplicate sheets, recalculate and save while preserving formatting and conditional formatting.',
        'Non-destructive ETL: new data is written only to declared ranges; formula cells are never overwritten.',
        'Validation: checks required sheets and compares the SUMIFS formula count before and after writing.',
        'Rotating backup: timestamped copy before any change, keeping only the N most recent versions.'
      ],
      decisions: [
        { t: 'openpyxl + win32com instead of a single library', d: 'openpyxl is fast and safe for reading and writing cells but does not recalculate. COM automation guarantees full Excel fidelity. Accepted trade-off: runs on Windows with Excel installed.' },
        { t: 'Write only to declared ranges', d: 'Shrinks the risk surface: the pipeline never "guesses" where to write, which prevents accidental formula overwrites.' },
        { t: 'Backup before any write', d: 'Makes rollback trivial. Rotation caps disk usage without losing recent history.' },
        { t: 'Post-run validation', d: 'Comparing formula counts and control totals turns silent errors into explicit failures.' }
      ],
      results: [
        'Monthly sheets generated in a single run, with no manual copy and paste.',
        'Complex formulas preserved and automatically verified.',
        'Instant rollback from the most recent backup.',
        'Lower risk of human error during the monthly close.'
      ]
    },
    {
      id: 'suite-dashboards-executivos',
      title: 'Executive Dashboard Suite',
      category: 'bi',
      tags: ['HTML5', 'JavaScript', 'Chart.js', 'Tailwind CSS', 'Standalone'],
      repoUrl: null,
      summary: 'Standalone dashboard suite shippable with no server, covering Orders, COMEX, Procurement, Factory, Engineering and Cash Flow.',
      metrics: [
        { k: 'Areas covered', v: '6' },
        { k: 'Server', v: 'Zero' },
        { k: 'Stack', v: 'Chart.js' }
      ],
      context:
        'Executives and managers had to track Order Management, COMEX, Procurement, Factory, Engineering and Cash Flow indicators across scattered spreadsheets. There was no single, interactive view that was easy to distribute on the corporate network without server infrastructure.',
      architecture: [
        'Data layer: Python (pandas) routines consolidate the sources and generate data files consumed by the front-end.',
        'Presentation layer: HTML5 + Tailwind CSS, one panel per area with unified navigation.',
        'Visualization layer: Chart.js for time series, comparisons and distributions, with executive KPIs on top.',
        'Distribution: each panel is a set of static files that opens directly in the browser from a network folder.',
        'Interactivity: period and dimension filters, client-side KPI recalculation and data export.'
      ],
      decisions: [
        { t: 'Standalone, serverless architecture', d: 'Removes the IT dependency for publishing and upkeep. A panel is just a folder of static files.' },
        { t: 'Chart.js instead of a licensed BI tool', d: 'Full control over look and behavior, independence from licensed platforms and simple maintenance.' },
        { t: 'Decouple data from presentation', d: 'Updating means swapping the data file produced by the ETL, without touching panel code.' },
        { t: 'Executive KPIs first', d: 'Each screen opens with the indicators that support decisions, then drills into detail.' }
      ],
      results: [
        'A unified view of six business areas in a single suite.',
        'Distribution with no server, as a standalone architecture.',
        'Data refresh decoupled from dashboard code.',
        'A reusable visual base that speeds up new dashboards.'
      ]
    },
    {
      id: 'foracast',
      title: 'FORACAST – Predictive Sales & Target Tracker',
      category: 'bi',
      tags: ['Forecast', 'JavaScript', 'Chart.js', 'Python', 'KPIs'],
      repoUrl: null,
      summary: 'Analytics platform that crosses forecast vs. actuals, projects target attainment and offers multidimensional filters.',
      metrics: [
        { k: 'View', v: 'Forecast × Actual' },
        { k: 'Filters', v: 'Multidimensional' },
        { k: 'Projection', v: 'Targets' }
      ],
      context:
        'Tracking sales targets meant manually crossing plan and actuals across different spreadsheets, and only seeing the gap after the close. The goal was to read results earlier: show, within the period, whether the target would be met and where the gap was.',
      architecture: [
        'Ingestion: forecast and actuals sources consolidated and normalized by period, product and owner keys.',
        'Analytical model: variance, attainment percentage and close projection based on accumulated run-rate.',
        'Filter layer: combined selection by period, commercial dimension and category, recalculating every indicator.',
        'Visualization: forecast vs. actual comparison charts, projected target curve and a variance table.',
        'Export: filtered data available for external analysis.'
      ],
      decisions: [
        { t: 'Simple, explainable projection', d: 'The projection uses the accumulated pace of the period. A transparent model is easier to validate and trust than a black box.' },
        { t: 'Client-side multidimensional filters', d: 'Recalculating in the browser gives instant answers and lets users explore combinations without new queries.' },
        { t: 'Variance as a first-class citizen', d: 'Visual emphasis goes to where the target is at risk, not just to the total.' }
      ],
      results: [
        'Earlier reading of target attainment inside the period itself.',
        'Direct forecast vs. actual comparison on a single screen.',
        'Fast exploration across multiple dimensions, with no spreadsheet rework.'
      ]
    },
    {
      id: 'autoloc',
      title: 'AutoLoc – Automotive Geolocation System',
      category: 'dev',
      tags: ['Java', 'MVC', 'DAO', 'MySQL', 'Maps'],
      repoUrl: null,
      summary: 'Java (MVC/DAO) system integrated with MySQL, showing vehicles and points on interactive maps.',
      metrics: [
        { k: 'Architecture', v: 'MVC / DAO' },
        { k: 'Database', v: 'MySQL' },
        { k: 'Interface', v: 'Interactive map' }
      ],
      context:
        'A development project to practice software architecture on a concrete problem: registering vehicles and locations and visualizing them on a map, keeping business rules, persistence and interface cleanly separated.',
      architecture: [
        'Model: domain entities (vehicle, location) and business rules.',
        'DAO: decoupled data access using JDBC and parameterized queries over MySQL.',
        'Controller: coordinates interface requests, validates input and calls the data layer.',
        'View: interface showing positions on an interactive map.',
        'Database: relational MySQL schema with keys and integrity constraints.'
      ],
      decisions: [
        { t: 'DAO pattern for persistence', d: 'Isolates SQL from business rules. Swapping the database or testing the logic does not require changing the other layers.' },
        { t: 'Parameterized queries', d: 'More clarity and safety in data access.' },
        { t: 'MVC as the contract between layers', d: 'Each layer has a single responsibility, which eases evolution and maintenance.' }
      ],
      results: [
        'A codebase organized into clear, testable layers.',
        'End-to-end integration between Java, MySQL and map visualization.',
        'Hands-on experience in relational modeling and object-oriented architecture.'
      ]
    }
  ]
};

export const I18N = { pt: PT, en: EN };
