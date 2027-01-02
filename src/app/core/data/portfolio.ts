import type {
  CertificateItem,
  CwiWorkItem,
  EducationItem,
  ExperienceItem,
  ProjectItem,
  SocialLink,
} from '../models/portfolio';

export const SITE_URL = 'https://diasgarcia.com';
export const FORMSPREE_ENDPOINT = 'https://formspree.io/f/xrbqbvyy';
export const PORTFOLIO_REPO_URL = 'https://github.com/diasgarcia/diasgarcia.github.io';

export const CWI_WORK: CwiWorkItem[] = [
  {
    id: 'opencode-cwi',
    name: 'OpenCode · CWI',
    role: {
      'pt-BR': 'Mantenedor',
      en: 'Maintainer',
    },
    summary: {
      'pt-BR':
        'Mantenho a distribuição interna do OpenCode na CWI. Cuido da separação das customizações para acompanhar o upstream sem conflitos, do isolamento do ambiente local, da autenticação corporativa e das atualizações automáticas.',
      en: 'Maintainer of CWI’s internal OpenCode distribution. Keeps custom changes isolated to track upstream cleanly, separates local runtime state, handles enterprise auth, and ships integrity-checked self-updates.',
    },
    stack: ['TypeScript', 'Bun', 'CLI / TUI', 'MSAL'],
  },
  {
    id: 'cwi-platform',
    name: {
      'pt-BR': 'Rocket — Fullstack, Qualidade & AppSec · FDE',
      en: 'Rocket — Fullstack, Quality & AppSec · FDE',
    },
    role: {
      'pt-BR': 'Desenvolvedor Fullstack & QA',
      en: 'Fullstack Developer & QA',
    },
    summary: {
      'pt-BR':
        'Atuo com funcionalidades fullstack, autorização (RBAC), i18n e migrações de banco em produtos de IA generativa. Também cuido de segurança web (CSP, headers e atualização de runtimes), testes E2E e de API em Playwright e testes de carga com k6.',
      en: 'Fullstack features, RBAC authorization, i18n, and database migrations for generative AI products. Also covers web security hardening (CSP, headers, runtime updates), Playwright E2E and API suites, and k6 load testing.',
    },
    stack: ['TypeScript', 'React / Next.js', 'Node.js', 'FastAPI', 'PostgreSQL', 'Azure', 'Playwright'],
  },
  {
    id: 'logos-cwi',
    name: 'Logos',
    role: {
      'pt-BR': 'Mantenedor / Contribuidor',
      en: 'Maintainer / Contributor',
    },
    summary: {
      'pt-BR':
        'Trabalho na plataforma interna que distribui regras de engenharia, padrões de arquitetura e skills dos fluxos da CWI para agentes via MCP, incluindo autenticação federada e controle de acesso.',
      en: 'Work on CWI’s internal platform serving company engineering rules, architecture standards, and shared workflow skills to agents over MCP, including federated auth and access control.',
    },
    stack: ['FastAPI', 'Next.js', 'MCP', 'Docker'],
  },
  {
    id: 'mcp-tooling-cwi',
    name: {
      'pt-BR': 'Servidores MCP & Ferramentas Internas',
      en: 'Internal MCP Servers & Tooling',
    },
    role: {
      'pt-BR': 'Mantenedor',
      en: 'Maintainer',
    },
    summary: {
      'pt-BR':
        'Criação e manutenção de servidores MCP, skills e automações em TypeScript e Node.js que ligam agentes de IA às rotinas do time.',
      en: 'Building and maintaining internal TypeScript and Node.js MCP servers, skills, and automations that connect AI agents to team workflows.',
    },
    stack: ['TypeScript', 'Node.js', 'MCP', 'Zod'],
  },
];

export const PUBLIC_PROJECTS: ProjectItem[] = [
  {
    id: 'tech-skills-brasil',
    name: 'Tech Skills Brasil',
    icon: '/images/projects/tech-skills-brasil.svg',
    year: '2026',
    kind: 'public',
    summary: {
      'pt-BR':
        'Observatório aberto que coleta e analisa vagas de entrada em tecnologia no Brasil. É a base da minha iniciação científica PIBIC/CNPq na UNIFIO.',
      en: 'Open observatory that collects and analyzes entry-level tech job postings in Brazil. Powers my PIBIC/CNPq research at UNIFIO.',
    },
    stack: ['Python', 'Angular 22', 'SQLite', 'LaTeX', 'PIBIC/CNPq'],
    links: [
      {
        label: { 'pt-BR': 'Site', en: 'Live site' },
        url: 'https://techskillsbr.diasgarcia.com/',
      },
      {
        label: { 'pt-BR': 'GitHub', en: 'GitHub' },
        url: 'https://github.com/diasgarcia/tech-skills-br',
      },
      {
        label: { 'pt-BR': 'Hugging Face', en: 'Hugging Face' },
        url: 'https://huggingface.co/datasets/diasgarcia/tech-skills-br',
      },
      {
        label: { 'pt-BR': 'Kaggle', en: 'Kaggle' },
        url: 'https://www.kaggle.com/datasets/rafaeldiasgarcia/tech-skills-br',
      },
      {
        label: { 'pt-BR': 'Relatório IC', en: 'Research paper' },
        url: 'https://github.com/diasgarcia/relatorio-parcial-ic-2026-2027',
      },
    ],
  },
  {
    id: 'audile',
    name: 'Audile',
    icon: '/images/projects/audile.svg',
    year: '2026',
    kind: 'public',
    summary: {
      'pt-BR':
        'PWA que roda 100% no navegador para leitura em voz alta (TTS), OCR local em imagens e PDFs e tradução offline.',
      en: 'In-browser PWA for text-to-speech reading, local OCR on screenshots and PDFs, and offline translation with no backend.',
    },
    stack: ['Angular 22', 'TypeScript', 'ONNX / WASM', 'PWA', 'Vitest'],
    links: [
      {
        label: { 'pt-BR': 'Abrir app', en: 'Open app' },
        url: 'https://audile.diasgarcia.com/',
      },
      {
        label: { 'pt-BR': 'GitHub', en: 'GitHub' },
        url: 'https://github.com/diasgarcia/audile',
      },
    ],
  },
  {
    id: 'thoth',
    name: 'Thoth',
    icon: '/images/projects/thoth.webp',
    year: '2026',
    kind: 'public',
    summary: {
      'pt-BR':
        'CLI e TUI em Rust para gravar reuniões em duas faixas, transcrever localmente na CPU ou GPU e gerar notas em Markdown para o Obsidian.',
      en: 'Local-first Rust CLI and TUI for dual-track meeting recording, local CPU or GPU transcription, and Markdown notes for Obsidian.',
    },
    stack: ['Rust', 'TinyASR', 'whisper.cpp', 'Silero VAD', 'TUI', 'Obsidian'],
    links: [
      {
        label: { 'pt-BR': 'Documentação', en: 'Docs' },
        url: 'https://thoth.diasgarcia.com/',
      },
      {
        label: { 'pt-BR': 'GitHub', en: 'GitHub' },
        url: 'https://github.com/diasgarcia/thoth',
      },
      {
        label: { 'pt-BR': 'npm', en: 'npm' },
        url: 'https://www.npmjs.com/package/@diasgarcia/thoth',
      },
    ],
  },
  {
    id: 'beremiz',
    name: 'Beremiz',
    icon: '/images/projects/beremiz.webp',
    year: '2026',
    kind: 'public',
    summary: {
      'pt-BR':
        'Mentoria aberta de algoritmos guiada por agentes no editor, com motor determinístico em Rust e tree-sitter.',
      en: 'Open algorithm mentoring driven by editor agents, backed by a deterministic Rust and tree-sitter engine.',
    },
    stack: ['Rust', 'tree-sitter', 'NDJSON', 'AGENTS.md', 'npm'],
    links: [
      {
        label: { 'pt-BR': 'Documentação', en: 'Docs' },
        url: 'https://beremiz.diasgarcia.com/',
      },
      {
        label: { 'pt-BR': 'GitHub', en: 'GitHub' },
        url: 'https://github.com/diasgarcia/beremiz',
      },
      {
        label: { 'pt-BR': 'npm', en: 'npm' },
        url: 'https://www.npmjs.com/package/@diasgarcia/beremiz',
      },
    ],
  },
  {
    id: 'partituras-mcp',
    name: 'Partituras MCP',
    icon: '/images/projects/partituras-mcp.svg',
    year: '2026',
    kind: 'public',
    summary: {
      'pt-BR':
        'Projeto da faculdade para gestão de repertório e prática musical. Implementei o servidor MCP tanto em Python quanto em TypeScript, integrado e testado com o OpenCode.',
      en: 'University project for managing sheet music repertoire and practice sessions. Built the MCP server in both Python and TypeScript, integrated and tested with OpenCode.',
    },
    stack: ['Spring Boot', 'Angular', 'MySQL', 'MCP', 'Python', 'TypeScript'],
    links: [
      {
        label: { 'pt-BR': 'GitHub', en: 'GitHub' },
        url: 'https://github.com/diasgarcia/partituras-mcp',
      },
    ],
  },
  {
    id: 'galaxy-m51-homelab',
    name: {
      'pt-BR': 'Servidor Galaxy M51',
      en: 'Galaxy M51 Home Server',
    },
    year: '2026',
    kind: 'homelab',
    summary: {
      'pt-BR':
        'Galaxy M51 parado transformado em servidor Debian ARM64 rodando 24/7 no Tailscale. Hospeda meu ai-memory pessoal e roda os cron jobs diários do Tech Skills Brasil.',
      en: 'Unused Samsung Galaxy M51 running Debian ARM64 24/7 over Tailscale. Hosts my personal ai-memory server and runs daily Tech Skills Brasil cron jobs.',
    },
    stack: ['Debian ARM64', 'Docker', 'Tailscale', 'ai-memory', 'Cron'],
    links: [],
  },
];

export const ALL_PROJECTS: ProjectItem[] = [
  ...PUBLIC_PROJECTS.filter((item) => item.kind === 'public'),
  ...CWI_WORK.map(
    (item): ProjectItem => ({
      id: item.id,
      name: item.name,
      kind: 'cwi',
      summary: item.summary,
      stack: item.stack,
      links: [],
    })
  ),
  ...PUBLIC_PROJECTS.filter((item) => item.kind === 'homelab'),
];

export function getProjectById(slug: string): ProjectItem | null {
  return ALL_PROJECTS.find((item) => item.id === slug) ?? null;
}

export const EXPERIENCE: ExperienceItem[] = [
  {
    period: { 'pt-BR': 'jun 2026 — atual', en: 'Jun 2026 — present' },
    organization: 'CWI Software',
    role: {
      'pt-BR': 'Desenvolvedor Fullstack & QA',
      en: 'Fullstack Developer & QA',
    },
    summary: {
      'pt-BR':
        'Desenvolvimento fullstack em produtos de IA generativa e plataformas MCP (TypeScript, React, Next.js, Node.js, Express, Prisma, Python, FastAPI, PostgreSQL, Liquibase e Redis). Também cuido de segurança web (CSP estrita, headers de segurança, proteção contra XSS e atualização de runtimes), suítes Playwright (E2E/API/DB) no Azure DevOps e testes de carga com k6.',
      en: 'Fullstack development across generative AI products and MCP platforms (TypeScript, React, Next.js, Node.js, Express, Prisma, Python, FastAPI, PostgreSQL, Liquibase, and Redis). Also covers web security hardening (strict CSP, security headers, XSS protection, and runtime updates), Playwright E2E/API/DB suites in Azure DevOps, and k6 load testing.',
    },
    current: true,
  },
  {
    period: { 'pt-BR': '2026 — 2027', en: '2026 — 2027' },
    organization: 'UNIFIO · PIBIC/CNPq',
    role: {
      'pt-BR': 'Bolsista de Iniciação Científica',
      en: 'Undergraduate Research Fellow (CNPq)',
    },
    summary: {
      'pt-BR':
        'Pesquisa aplicada sobre competências pedidas no mercado brasileiro de tecnologia com o Tech Skills Brasil. Reúne pipeline em Python, SQL e GitHub Actions, API pública e datasets abertos no Kaggle e Hugging Face.',
      en: 'Applied research studying skills demanded across Brazil’s tech job market through Tech Skills Brasil. Combines a Python, SQL, and GitHub Actions pipeline, public JSON endpoints, and open datasets on Kaggle and Hugging Face.',
    },
  },
  {
    period: { 'pt-BR': 'fev — mai 2026', en: 'Feb — May 2026' },
    organization: 'CWI Crescer · Level 2',
    role: {
      'pt-BR': 'Estágio · Fullstack & QA',
      en: 'Internship · Fullstack & QA',
    },
    summary: {
      'pt-BR':
        'Fase avançada com Java, Spring Framework, Angular, APIs REST, bancos relacionais, segurança, DevOps e fundamentos de IA. Fechou com a entrega do DEFI Finances e sua suíte E2E em Playwright.',
      en: 'Advanced stage covering Java, Spring Framework, Angular, REST APIs, relational databases, security, DevOps, and AI fundamentals. Closed with the DEFI Finances delivery and its Playwright E2E suite.',
    },
  },
  {
    period: { 'pt-BR': 'out 2025 — fev 2026', en: 'Oct 2025 — Feb 2026' },
    organization: 'CWI Crescer · Level 1',
    role: {
      'pt-BR': 'Aprendiz · Engenharia de Software',
      en: 'Apprentice · Software Engineering',
    },
    summary: {
      'pt-BR':
        'Etapa inicial focada em fundamentos de engenharia de software com desafios práticos e avaliações técnicas em lógica de programação, Git, SQL, HTML, CSS, JavaScript e introdução a testes.',
      en: 'Foundation stage built around practical engineering challenges and evaluations in programming logic, Git, SQL, HTML, CSS, JavaScript, and software testing basics.',
    },
  },
  {
    period: { 'pt-BR': '2024', en: '2024' },
    organization: 'Conservatório de Tatuí',
    role: {
      'pt-BR': 'Bolsista · Camerata de Violões',
      en: 'Scholarship Musician · Classical Guitar Ensemble',
    },
    summary: {
      'pt-BR':
        'Atuação em conjunto de música de câmara durante a formação em violão clássico, com rotina de ensaios diários, escuta ativa e precisão técnica.',
      en: 'Chamber music performance during classical guitar training, built on daily rehearsals, active listening, and technical precision.',
    },
  },
  {
    period: { 'pt-BR': '2020 — 2021', en: '2020 — 2021' },
    organization: 'Microtec Papelaria e Informática',
    role: {
      'pt-BR': 'Estagiário de Suporte Técnico',
      en: 'Technical Support Intern',
    },
    summary: {
      'pt-BR': 'Manutenção de hardware e software, diagnóstico técnico e atendimento ao público.',
      en: 'Hardware and software troubleshooting, inventory tracking, and customer technical support.',
    },
  },
];

export const EDUCATION: EducationItem[] = [
  {
    period: { 'pt-BR': '2025 — 2028', en: '2025 — 2028' },
    institution: 'UNIFIO',
    degree: {
      'pt-BR': 'Bacharelado em Engenharia de Software (em andamento)',
      en: 'B.S. in Software Engineering (in progress)',
    },
    detail: {
      'pt-BR':
        'Centro Universitário das Faculdades Integradas de Ourinhos, com pesquisa de iniciação científica PIBIC/CNPq vinculada ao NuPE.',
      en: 'Centro Universitário das Faculdades Integradas de Ourinhos, with CNPq-funded undergraduate research (PIBIC) affiliated with NuPE.',
    },
    current: true,
  },
  {
    period: { 'pt-BR': 'Concluído', en: 'Completed' },
    institution: 'Conservatório de Tatuí & Licenciatura em Música',
    degree: {
      'pt-BR': 'Violão Clássico (7 anos particular + 3 anos em Tatuí) e Licenciatura em Música',
      en: 'Classical Guitar (7 years private + 3 years at Tatuí) & B.A. in Music Education',
    },
    detail: {
      'pt-BR':
        'Formação musical clássica cursada junto com a licenciatura, que trouxe disciplina, constância e rigor analítico para a engenharia de software.',
      en: 'Classical guitar conservatory training completed alongside a degree in Music Education, bringing discipline, consistency, and analytical rigor into software engineering.',
    },
  },
];

export const CERTIFICATES: CertificateItem[] = [
  {
    title: 'CS50: Introduction to Computer Science',
    issuer: 'Harvard University',
    file: '/certificates/cs50x.pdf',
  },
  {
    title: 'CWI Crescer',
    issuer: 'CWI Software',
    file: '/certificates/cwi-crescer.pdf',
  },
  {
    title: 'Maratona Java & Spring Boot',
    issuer: 'DevDojo',
    file: '/certificates/devdojo.pdf',
  },
  {
    title: 'Python Advanced',
    issuer: 'Huawei Talent Online',
    file: '/certificates/huawei-talent-online.pdf',
  },
  {
    title: 'JavaScript Essentials',
    issuer: 'Cisco Networking Academy',
    file: '/certificates/cisco-js.pdf',
  },
  {
    title: 'Advanced English (C1)',
    issuer: 'UNINTER — U-BEST',
    file: '/certificates/uninter-ingles-avancado.pdf',
  },
];

export const SOCIAL_LINKS: SocialLink[] = [
  {
    id: 'github',
    label: 'GitHub',
    handle: 'diasgarcia',
    url: 'https://github.com/diasgarcia',
    icon: 'github',
    external: true,
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    handle: 'in/diasgarcia',
    url: 'https://www.linkedin.com/in/diasgarcia/',
    icon: 'linkedin',
    external: true,
  },
  {
    id: 'x',
    label: 'X',
    handle: '@odiasgarcia',
    url: 'https://x.com/odiasgarcia',
    icon: 'x-social',
    external: true,
  },
  {
    id: 'huggingface',
    label: 'Hugging Face',
    handle: 'diasgarcia',
    url: 'https://huggingface.co/diasgarcia',
    icon: 'huggingface',
    external: true,
  },
  {
    id: 'kaggle',
    label: 'Kaggle',
    handle: 'rafaeldiasgarcia',
    url: 'https://www.kaggle.com/rafaeldiasgarcia',
    icon: 'kaggle',
    external: true,
  },
  {
    id: 'orcid',
    label: 'ORCID',
    handle: '0009-0002-1248-0585',
    url: 'https://orcid.org/0009-0002-1248-0585',
    icon: 'orcid',
    external: true,
  },
  {
    id: 'lattes',
    label: 'Lattes',
    handle: '4518266904151848',
    url: 'https://busca-cv-lattes.cnpq.br/curriculo/4518266904151848',
    icon: 'lattes',
    external: true,
  },
];
