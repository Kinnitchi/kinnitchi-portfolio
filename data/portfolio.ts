import type { DiagramSpec } from "@/lib/diagram";

/* =========================================================
   Portfolio content — single source of truth.
   Components render this data; they never hardcode copy.
   ========================================================= */

export const personal = {
  name: "Igor Oliveira",
  role: "Especialista TOTVS Fluig",
  location: "Brasil",
  email: "igor.kinnitchi@gmail.com",
  github: "https://github.com/Kinnitchi",
  githubUser: "Kinnitchi",
  linkedin: "https://www.linkedin.com/in/kinnitchi/",
  siteUrl: "https://kinnitchi-portfolio.vercel.app",
  since: 2021,
  availableForWork: true,
} as const;

/** Emphasised phrase rendered as `lead <em>emphasis</em>suffix`. */
export interface EmphasisLine {
  readonly lead: string;
  readonly emphasis: string;
  readonly suffix?: string;
}

/* ---------------------------------------------------------
   Page flow — each section is a step of the "process".
   --------------------------------------------------------- */

export type StepKind = "start" | "task" | "end";

export interface Step {
  readonly id: string;
  readonly label: string;
  readonly kind: StepKind;
}

export const steps: readonly Step[] = [
  { id: "inicio", label: "Início", kind: "start" },
  { id: "sobre", label: "Sobre", kind: "task" },
  { id: "capacidades", label: "Capacidades", kind: "task" },
  { id: "casos", label: "Casos", kind: "task" },
  { id: "trajetoria", label: "Trajetória", kind: "task" },
  { id: "contato", label: "Contato", kind: "end" },
];

export function stepNumber(id: string): string {
  const index = steps.findIndex((step) => step.id === id);
  if (index === -1) throw new Error(`Unknown step "${id}".`);
  return String(index + 1).padStart(2, "0");
}

/* ---------------------------------------------------------
   Hero
   --------------------------------------------------------- */

export const hero = {
  disciplines: "BPM · ECM · WCM · Front-end",
  headline: [
    { lead: "Processos que ", emphasis: "rodam", suffix: "." },
    { lead: "Interfaces que ", emphasis: "convencem", suffix: "." },
  ] satisfies readonly EmphasisLine[],
  summary:
    "Desde 2021 transformo processos de negócio em fluxos BPMN, formulários, datasets e portais WCM no Fluig — e entrego a camada de interface com o cuidado de um produto.",
  availability: "Disponível para novos projetos",
  primaryCta: { label: "Ver casos", href: "#casos" },
  secondaryCta: { label: "Falar comigo", href: "#contato" },
  diagram: {
    nodes: [
      { id: "start", kind: "start", label: "Início", col: 0, row: 0 },
      { id: "request", kind: "task", label: "Solicitação", col: 1, row: 0 },
      { id: "approve", kind: "gateway", label: "Aprova?", col: 2, row: 0 },
      { id: "integrate", kind: "task", label: "Integração ERP", col: 3, row: 0 },
      { id: "end", kind: "end", label: "Fim", col: 4, row: 0 },
      { id: "adjust", kind: "task", label: "Ajuste", col: 2, row: 1 },
    ],
    edges: [
      { from: "start", to: "request" },
      { from: "request", to: "approve" },
      { from: "approve", to: "integrate", label: "Sim" },
      { from: "integrate", to: "end" },
      { from: "approve", to: "adjust", label: "Não" },
      { from: "adjust", to: "request" },
    ],
  } satisfies DiagramSpec,
  tokenPath: ["start", "request", "approve", "integrate", "end"] as const,
};

/* ---------------------------------------------------------
   Proof — counted from the Fluig project workspace.
   --------------------------------------------------------- */

export interface Metric {
  readonly value: number;
  readonly label: string;
}

export const metrics: readonly Metric[] = [
  { value: 119, label: "processos BPMN" },
  { value: 112, label: "formulários" },
  { value: 92, label: "datasets" },
  { value: 65, label: "widgets WCM" },
  { value: 11, label: "empresas atendidas" },
];

export const metricsNote = "Levantamento do meu workspace de projetos Fluig, 2021–2026.";

/* ---------------------------------------------------------
   About
   --------------------------------------------------------- */

export const about = {
  quote: {
    lead: "Fluig é onde o processo da empresa vira software. Meu trabalho é fazer esse software ser ",
    emphasis: "fácil de usar",
    suffix: ".",
  } satisfies EmphasisLine,
  paragraphs: [
    "Comecei em 2021 automatizando processos no Fluig e nunca mais saí dele. Desde então modelei fluxos de aprovação, rotinas de RH e fiscais, integrações com TOTVS RM e Protheus e portais corporativos para empresas de educação, meios de pagamento, cooperativismo de crédito, incorporação e indústria.",
    "A outra metade do trabalho é front-end. Formulário de Fluig não precisa parecer sistema legado: levo para dentro da plataforma JavaScript moderno, componentes reutilizáveis e atenção a acessibilidade e performance — e uso React, Next.js e TypeScript quando o projeto pede algo fora dela.",
    "Gosto de processo bem desenhado: poucas etapas, regras claras e uma tela que explica sozinha o que o usuário precisa fazer.",
  ],
  facts: [
    { term: "Plataforma", detail: "TOTVS Fluig" },
    { term: "Desde", detail: String(personal.since) },
    { term: "ERPs", detail: "TOTVS RM · Protheus" },
    { term: "Front-end", detail: "React · Next.js · TypeScript" },
  ],
} as const;

/* ---------------------------------------------------------
   Section headings
   --------------------------------------------------------- */

export interface SectionCopy {
  readonly title: EmphasisLine;
  readonly lead?: string;
}

export const sectionCopy = {
  capacidades: {
    title: { lead: "A plataforma, ", emphasis: "camada por camada", suffix: "." },
    lead: "Do desenho do fluxo ao portal que a equipe abre todo dia — tudo dentro do Fluig e conversando com o ERP.",
  },
  casos: {
    title: { lead: "Processos que ", emphasis: "já estão rodando", suffix: "." },
    lead: "Seis clientes, seis fluxos reais. Os diagramas são versões simplificadas dos processos em produção, desenhados a partir dos próprios dados.",
  },
  trajetoria: {
    title: { lead: "Desde 2021, ", emphasis: "dentro do Fluig", suffix: "." },
  },
  contato: {
    title: { lead: "Vamos modelar o ", emphasis: "próximo processo", suffix: "?" },
    lead: "Conte o que você precisa: um processo novo, uma integração com o ERP ou um portal que merece outra cara. A mensagem chega direto no meu e-mail.",
  },
} as const satisfies Record<string, SectionCopy>;

export const openSource = {
  title: "Código aberto",
  lead: "Projetos pessoais e estudos publicados no GitHub.",
} as const;

/* ---------------------------------------------------------
   Capabilities — the platform, layer by layer.
   --------------------------------------------------------- */

export interface Capability {
  readonly title: string;
  readonly description: string;
  readonly tags: readonly string[];
}

export const capabilities: readonly Capability[] = [
  {
    title: "Processos BPMN 2.0",
    description:
      "Fluxos com gateways exclusivos e paralelos, mecanismos de atribuição, service tasks, jobs e eventos de processo como beforeTaskSave e afterProcessCreate.",
    tags: ["Gateways", "Mecanismos", "Service tasks", "Eventos"],
  },
  {
    title: "Formulários",
    description:
      "Regras de tela em displayFields, enableFields e validateForm, tabelas pai × filho e validações que falam a língua de quem preenche.",
    tags: ["displayFields", "validateForm", "Pai × filho"],
  },
  {
    title: "Datasets e integrações",
    description:
      "Datasets customizados e sincronizados, consultas SQL e integrações com TOTVS RM, Protheus e APIs REST — com tratativa para quando a integração falha.",
    tags: ["TOTVS RM", "Protheus", "REST", "SQL"],
  },
  {
    title: "WCM e portais",
    description:
      "Widgets e páginas de portal em FreeMarker e JavaScript: consultas, painéis administrativos, canais de atendimento e utilitários para o time.",
    tags: ["Widgets", "FreeMarker", "WCMAPI"],
  },
  {
    title: "Relatórios",
    description: "Relatórios BIRT e geradores de relatório sobre datasets para RH, fiscal e alçadas de aprovação.",
    tags: ["BIRT", "Datasets"],
  },
  {
    title: "Front-end moderno",
    description:
      "React, Next.js e TypeScript fora da plataforma; dentro dela, o mesmo cuidado com acessibilidade, performance e componentes reutilizáveis.",
    tags: ["React", "Next.js", "TypeScript"],
  },
];

/* ---------------------------------------------------------
   Case studies — diagrams simplified from the real flows.
   --------------------------------------------------------- */

export interface CaseStudy {
  readonly slug: string;
  readonly client: string;
  readonly sector?: string;
  readonly area: string;
  readonly processCount: number;
  readonly title: string;
  readonly flow: string;
  readonly summary: string;
  readonly stack: readonly string[];
  readonly otherProcesses: readonly string[];
  readonly diagram: DiagramSpec;
}

export const caseStudies: readonly CaseStudy[] = [
  {
    slug: "cruzeiro-do-sul",
    client: "Cruzeiro do Sul",
    sector: "Educação",
    area: "RH",
    processCount: 31,
    title: "Desligamento integrado ao TOTVS RM",
    flow: "Desligamento — iniciativa do colaborador",
    summary:
      "O processo nasce sozinho: um job consulta a API do RM, encontra os desligamentos e abre as solicitações no Fluig. A carta de rescisão passa por aprovação e o anexo final volta para o ERP, com uma atividade de tratativa para quando a integração falha.",
    stack: ["TOTVS RM", "Job agendado", "Datasets", "Service task"],
    otherProcesses: ["Admissão digital", "Pagamento de tributos", "Alçadas de aprovação", "Bolsa de estudos"],
    diagram: {
      nodes: [
        { id: "start", kind: "start", label: "Job RM", col: 0, row: 0 },
        { id: "approve", kind: "task", label: "Aprovar carta de rescisão", col: 1, row: 0 },
        { id: "ok", kind: "gateway", label: "Aprovado?", col: 2, row: 0 },
        { id: "rm", kind: "task", label: "Integrar anexo ao RM", col: 3, row: 0 },
        { id: "end", kind: "end", label: "Fim", col: 4, row: 0 },
        { id: "fix", kind: "task", label: "Anexar carta corrigida", col: 2, row: 1 },
      ],
      edges: [
        { from: "start", to: "approve" },
        { from: "approve", to: "ok" },
        { from: "ok", to: "rm", label: "Sim" },
        { from: "rm", to: "end" },
        { from: "ok", to: "fix", label: "Não" },
        { from: "fix", to: "approve" },
      ],
    },
  },
  {
    slug: "acqio",
    client: "Acqio",
    sector: "Meios de pagamento",
    area: "Benefícios",
    processCount: 30,
    title: "AcqioFlex: reembolso com portal próprio",
    flow: "Reembolso AcqioFlex",
    summary:
      "Reembolso do benefício flexível com aprovação de Gente & Gestão e lançamento automático no Protheus. Dois widgets WCM completam o produto — um voltado ao colaborador e outro à administração do programa.",
    stack: ["Protheus", "Widgets WCM", "Service task", "Tratativa de erro"],
    otherProcesses: [
      "Conheça seu Fornecedor (KYS)",
      "Adiantamento e prestação de contas",
      "Solicitação de compras",
      "Canal de denúncia",
    ],
    diagram: {
      nodes: [
        { id: "start", kind: "start", label: "Início", col: 0, row: 0 },
        { id: "request", kind: "task", label: "Solicitar reembolso", col: 1, row: 0 },
        { id: "people", kind: "task", label: "Gente & Gestão", col: 2, row: 0 },
        { id: "ok", kind: "gateway", label: "Aprova?", col: 3, row: 0 },
        { id: "erp", kind: "task", label: "Integrar Protheus", col: 4, row: 0 },
        { id: "end", kind: "end", label: "Fim", col: 5, row: 0 },
      ],
      edges: [
        { from: "start", to: "request" },
        { from: "request", to: "people" },
        { from: "people", to: "ok" },
        { from: "ok", to: "erp", label: "Sim" },
        { from: "erp", to: "end" },
        { from: "ok", to: "request", label: "Revisar" },
      ],
    },
  },
  {
    slug: "sicoob",
    client: "Sicoob",
    sector: "Cooperativa de crédito",
    area: "RH",
    processCount: 29,
    title: "Uma central de RH inteira no Fluig",
    flow: "Movimentação interna — promoções",
    summary:
      "Férias, ponto, jornada, banco de horas, benefícios, movimentações e desligamento em processos padronizados e integrados ao TOTVS RM, com sincronização de usuários, gestão de permissões e um gerador de relatórios.",
    stack: ["TOTVS RM", "Service tasks", "Gateways", "Relatórios"],
    otherProcesses: ["Ponto eletrônico", "Banco de horas", "Auxílio creche", "Sincronizador de usuários"],
    diagram: {
      nodes: [
        { id: "start", kind: "start", label: "Início", col: 0, row: 0 },
        { id: "attach", kind: "task", label: "Checar anexos", col: 1, row: 0 },
        { id: "review", kind: "task", label: "Analisar solicitação", col: 2, row: 0 },
        { id: "ok", kind: "gateway", label: "Validado?", col: 3, row: 0 },
        { id: "rm", kind: "task", label: "Integrar com RM", col: 4, row: 0 },
        { id: "end", kind: "end", label: "Fim", col: 5, row: 0 },
        { id: "edit", kind: "task", label: "Editar", col: 3, row: 1 },
      ],
      edges: [
        { from: "start", to: "attach" },
        { from: "attach", to: "review" },
        { from: "review", to: "ok" },
        { from: "ok", to: "rm", label: "Sim" },
        { from: "rm", to: "end" },
        { from: "ok", to: "edit", label: "Editar" },
        { from: "edit", to: "review" },
      ],
    },
  },
  {
    slug: "bauminas",
    client: "Bauminas",
    sector: "Indústria química",
    area: "Fiscal & Comercial",
    processCount: 13,
    title: "Refaturamento com alçada em paralelo",
    flow: "Refaturamento — operação de risco",
    summary:
      "Quando uma nota precisa ser refaturada, o fiscal define o risco e a contabilidade valida. A partir daí, entrada da NF e faturamento correm em paralelo com a alçada comercial — gerência, diretoria comercial, CMO Latam e diretoria financeira — até a validação final.",
    stack: ["Gateway paralelo", "Alçadas", "Notas fiscais", "Mecanismos"],
    otherProcesses: ["Troca de NF", "Devolução de vendas", "NF fora do prazo", "Gestão de mudanças (MOC)"],
    diagram: {
      nodes: [
        { id: "start", kind: "start", label: "Início", col: 0, row: 0 },
        { id: "risk", kind: "task", label: "Risco fiscal", col: 1, row: 0 },
        { id: "accounting", kind: "task", label: "Validação contábil", col: 2, row: 0 },
        { id: "split", kind: "parallel", label: "", col: 3, row: 0 },
        { id: "billing", kind: "task", label: "NF e faturamento", col: 4, row: 0 },
        { id: "chain", kind: "task", label: "Alçada comercial", col: 4, row: 1 },
        { id: "join", kind: "parallel", label: "", col: 5, row: 0 },
        { id: "end", kind: "end", label: "Fim", col: 6, row: 0 },
      ],
      edges: [
        { from: "start", to: "risk" },
        { from: "risk", to: "accounting" },
        { from: "accounting", to: "split" },
        { from: "split", to: "billing" },
        { from: "split", to: "chain" },
        { from: "billing", to: "join" },
        { from: "chain", to: "join" },
        { from: "join", to: "end" },
      ],
    },
  },
  {
    slug: "eztec",
    client: "EZTEC",
    sector: "Incorporação imobiliária",
    area: "Engenharia & Suprimentos",
    processCount: 7,
    title: "Aditivos de obra com oito pontos de decisão",
    flow: "Aditivo de obra",
    summary:
      "Aditivo contratual de obra com aprovação inicial, análises e validações em série, cotação, termo assinado com empreiteiros e liberação de saldo orçamentário. Cada decisão pode devolver a solicitação para revisão ou encerrá-la.",
    stack: ["8 gateways", "Links intermediários", "Orçamento", "Assinatura de termo"],
    otherProcesses: [
      "Serviço jurídico",
      "Reembolso de despesas",
      "Treinamento e avaliação de eficácia",
      "Plano de ação",
    ],
    diagram: {
      nodes: [
        { id: "start", kind: "start", label: "Início", col: 0, row: 0 },
        { id: "first", kind: "task", label: "Aprovação inicial", col: 1, row: 0 },
        { id: "checks", kind: "task", label: "Análise e validações", col: 2, row: 0 },
        { id: "term", kind: "gateway", label: "Com termo?", col: 3, row: 0 },
        { id: "sign", kind: "task", label: "Assinar termo", col: 4, row: 0 },
        { id: "quote", kind: "task", label: "Cotação", col: 4, row: 1 },
        { id: "budget", kind: "task", label: "Liberar saldo", col: 5, row: 0 },
        { id: "end", kind: "end", label: "Fim", col: 6, row: 0 },
      ],
      edges: [
        { from: "start", to: "first" },
        { from: "first", to: "checks" },
        { from: "checks", to: "term" },
        { from: "term", to: "sign", label: "Sim" },
        { from: "term", to: "quote", label: "Não" },
        { from: "sign", to: "budget" },
        { from: "quote", to: "budget" },
        { from: "budget", to: "end" },
      ],
    },
  },
  {
    slug: "ecp",
    client: "ECP",
    area: "Qualidade",
    processCount: 7,
    title: "Não conformidade, do registro ao plano de ação",
    flow: "Registro de não conformidade (RNC)",
    summary:
      "A RNC é avaliada, ajustada quando necessário e respondida pela área responsável. Se a resposta procede, o próprio processo abre o plano de ação; se não, a RNC volta para nova resposta ou troca de área.",
    stack: ["Service task", "Tratativa de erro", "Widgets WCM", "Links intermediários"],
    otherProcesses: ["Plano de competição", "Matriz de treinamento", "Matriz de conhecimento", "Consulta de processos"],
    diagram: {
      nodes: [
        { id: "start", kind: "start", label: "Início", col: 0, row: 0 },
        { id: "evaluate", kind: "task", label: "Avaliar RNC", col: 1, row: 0 },
        { id: "approved", kind: "gateway", label: "Aprovada?", col: 2, row: 0 },
        { id: "answer", kind: "task", label: "Responder", col: 3, row: 0 },
        { id: "valid", kind: "gateway", label: "Procede?", col: 4, row: 0 },
        { id: "plan", kind: "task", label: "Plano de ação", col: 5, row: 0 },
        { id: "end", kind: "end", label: "Fim", col: 6, row: 0 },
        { id: "adjust", kind: "task", label: "Ajustar RNC", col: 2, row: 1 },
      ],
      edges: [
        { from: "start", to: "evaluate" },
        { from: "evaluate", to: "approved" },
        { from: "approved", to: "answer", label: "Sim" },
        { from: "answer", to: "valid" },
        { from: "valid", to: "plan", label: "Sim" },
        { from: "plan", to: "end" },
        { from: "approved", to: "adjust", label: "Não" },
        { from: "adjust", to: "evaluate" },
        { from: "valid", to: "answer", label: "Não" },
      ],
    },
  },
];

/* ---------------------------------------------------------
   Experience
   --------------------------------------------------------- */

export interface Experience {
  readonly company: string;
  readonly role: string;
  readonly period: string;
  readonly current?: boolean;
  readonly highlights: readonly string[];
  readonly stack: readonly string[];
}

export const experiences: readonly Experience[] = [
  {
    company: "Cruzeiro do Sul",
    role: "Front-End Developer",
    period: "2024 — hoje",
    current: true,
    highlights: [
      "Processos de RH, fiscal, tesouraria e compras no Fluig, integrados ao TOTVS RM.",
      "Admissão digital, desligamento automático via job e alçadas de aprovação.",
      "Widgets WCM e relatórios para RH e aprovações.",
    ],
    stack: ["Fluig", "TOTVS RM", "JavaScript", "BPMN", "SQL", "API REST"],
  },
  {
    company: "Acqio",
    role: "Software Engineer",
    period: "2022 — 2024",
    highlights: [
      "Processos financeiros, de compras e de pessoas no Fluig, com integração ao Protheus.",
      "Portais WCM como o AcqioFlex, o canal de denúncia e as consultas financeiras.",
      "Componentes reutilizáveis, performance e acessibilidade em aplicações React.",
    ],
    stack: ["Fluig", "Protheus", "JavaScript", "React", "Java", "PHP", "SQL", "Azure DevOps"],
  },
  {
    company: "2Be Consulting",
    role: "Desenvolvedor Júnior",
    period: "2021 — 2022",
    highlights: [
      "Processos BPMN 2.0 para automação de fluxos de negócio.",
      "Portais corporativos personalizados, com foco na experiência do usuário.",
      "Integração de sistemas via API REST.",
    ],
    stack: ["Fluig", "JavaScript", "jQuery", "BPMN", "API REST", "SQL"],
  },
];

/* ---------------------------------------------------------
   Footer
   --------------------------------------------------------- */

export const colophon =
  "Projetado e desenvolvido por Igor Oliveira. Tipografia em Instrument Serif, Inter e JetBrains Mono. Next.js na Vercel.";
