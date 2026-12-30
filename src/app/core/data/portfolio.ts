import {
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
        'Mantenedor da distribuição corporativa do OpenCode na CWI. Evolução modular para acompanhar o upstream com baixo conflito, isolamento de ambiente local, autenticação corporativa e distribuição com auto-update.',
      en: 'Maintainer of CWI’s internal OpenCode distribution. Modularized customizations to track upstream cleanly, isolated local runtime state, enterprise auth, and integrity-checked self-updates.',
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
        'Desenvolvimento de funcionalidades, regras de autorização (RBAC), i18n e migrações de banco em produtos corporativos de IA generativa, aliado a hardening de segurança web (CSP, Security Headers, runtimes), suítes E2E/API em Playwright e testes de carga com k6.',
      en: 'Fullstack feature delivery, RBAC authorization, i18n, and database migrations for generative AI products, combined with web security hardening (CSP, security headers, runtime updates), Playwright E2E/API suites, and k6 load testing.',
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
        'Atuação na plataforma interna de curadoria e distribuição de skills e documentação técnica consumidas por agentes via MCP, envolvendo autenticação federada e controle de acesso.',
      en: 'Contributions to CWI’s internal platform for curating and distributing agent skills and technical documentation over MCP, including federated auth and role-based access.',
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
        'Desenvolvimento e manutenção de servidores MCP, skills e automações internas em TypeScript e Node.js que conectam agentes de IA a rotinas operacionais do time.',
      en: 'Design and maintenance of internal TypeScript/Node.js MCP servers, agent skills, and automations connecting AI agents to everyday team workflows.',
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
        'Observatório aberto que coleta e analisa continuamente vagas de tecnologia no Brasil — base da minha iniciação científica PIBIC/CNPq na UNIFIO.',
      en: 'Open observatory continuously collecting and analyzing Brazilian tech job postings — the foundation of my CNPq-funded undergraduate research (PIBIC) at UNIFIO.',
    },
    detail: {
      'pt-BR':
        'Pipeline automatizado em Python com persistência SQLite, vocabulários curados em YAML, datasets publicados no Hugging Face e Kaggle, interface estática em Angular 22 e relatórios/artigos em LaTeX.',
      en: 'Automated Python ingestion pipeline backed by SQLite and curated YAML taxonomies, public datasets on Hugging Face and Kaggle, static Angular 22 dashboard, and reports/papers in LaTeX.',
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
        'PWA minimalista 100% client-side para leitura em voz alta (TTS), extração de texto de imagens e PDFs via OCR local e tradução offline no navegador.',
      en: 'Minimalist 100% client-side PWA for text-to-speech reading, local OCR on screenshots and PDFs, and offline in-browser translation.',
    },
    detail: {
      'pt-BR':
        'Construído em Angular 22 (standalone, zoneless, signals, 100% de cobertura por arquivo com Vitest), PaddleOCR via ONNX Runtime em Web Worker, PDF.js e Bergamot WASM sem nenhum backend.',
      en: 'Built with Angular 22 (standalone, zoneless, signals, 100% per-file Vitest coverage), PaddleOCR via ONNX Runtime in a Web Worker, PDF.js, and Bergamot WASM with zero backend.',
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
        'CLI + TUI local-first em Rust para gravar reuniões em áudio dual-track, transcrever em GPU e sintetizar notas estruturadas para Obsidian.',
      en: 'Local-first Rust CLI + TUI for dual-track meeting recording, GPU transcription, and structured Markdown note synthesis for Obsidian.',
    },
    detail: {
      'pt-BR':
        'Binário nativo em arquitetura Ports & Adapters com captura WASAPI/PipeWire/CoreAudio, whisper.cpp + Silero VAD, resumo com Map-Reduce (Ollama ou APIs compatíveis) e distribuição multi-SO via GitHub Releases e npm.',
      en: 'Native binary built with Ports & Adapters: WASAPI/PipeWire/CoreAudio capture, whisper.cpp + Silero VAD, Map-Reduce summarization (Ollama or OpenAI-compatible APIs), and cross-OS distribution via GitHub Releases and npm.',
    },
    stack: ['Rust', 'whisper.cpp', 'Silero VAD', 'TUI', 'Obsidian'],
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
        'Plataforma aberta de mentoria de algoritmos guiada por agentes de IA no editor, com motor determinístico em Rust e tree-sitter.',
      en: 'Open agent-guided algorithm mentoring platform inside your editor, powered by a deterministic Rust and tree-sitter engine.',
    },
    detail: {
      'pt-BR':
        'Binário Rust com protocolo NDJSON, CCN via 10 gramáticas tree-sitter + fallback heurístico, lint pedagógico AST, 11 módulos por competências, 5 Language Packs Tier 1 + modo universal Tier 2 e distribuição npx com npm OIDC.',
      en: 'Rust engine with NDJSON event protocol, two-tier CCN across 10 tree-sitter grammars plus heuristic fallback, AST pedagogical lint, 11 competency modules, 5 Tier 1 Language Packs plus universal Tier 2 mode, and npx distribution via npm OIDC.',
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
        'Aplicação de gestão de repertório e prática musical conectada a agentes via protocolo MCP.',
      en: 'Sheet music management and practice tracking suite connected to AI agents through the Model Context Protocol.',
    },
    detail: {
      'pt-BR':
        'Evolução do laboratório de Spring Boot unindo API REST em Java + MySQL, frontend em Angular e servidor MCP em TypeScript/Python para consultar e registrar sessões de estudo.',
      en: 'Evolution of my Spring Boot lab combining a Java + MySQL REST API, Angular interface, and TypeScript/Python MCP server to query repertoire and log practice sessions.',
    },
    stack: ['Spring Boot', 'Angular', 'MySQL', 'MCP', 'TypeScript'],
    links: [
      {
        label: { 'pt-BR': 'GitHub', en: 'GitHub' },
        url: 'https://github.com/diasgarcia/partituras-mcp',
      },
    ],
  },
  {
    id: 'meveum',
    name: 'MeVeUm',
    year: '2025–2026',
    kind: 'public',
    summary: {
      'pt-BR':
        'Sistema operacional para restaurantes com cardápio digital, checkout por WhatsApp, pedidos, CRM e automações.',
      en: 'Operating platform for restaurants with digital menus, WhatsApp checkout, orders, CRM, and operational automations.',
    },
    detail: {
      'pt-BR':
        'Fui responsável pelo backend completo em Spring Boot e PostgreSQL e pela camada de testes e automações com Playwright.',
      en: 'Responsible for the complete Spring Boot + PostgreSQL backend and the Playwright automation layer.',
    },
    stack: ['Spring Boot', 'PostgreSQL', 'Playwright', 'Java'],
    links: [
      {
        label: { 'pt-BR': 'Site', en: 'Website' },
        url: 'https://meveum.com.br',
      },
      {
        label: { 'pt-BR': 'GitHub', en: 'GitHub' },
        url: 'https://github.com/Asimpta/meveum',
      },
    ],
  },
  {
    id: 'realworld-automation',
    name: 'RealWorld Automation',
    year: '2026',
    kind: 'public',
    summary: {
      'pt-BR':
        'Laboratório full-stack de automação de testes E2E com Playwright sobre a aplicação RealWorld Conduit.',
      en: 'Full-stack E2E testing lab built with Playwright targeting the RealWorld Conduit application.',
    },
    detail: {
      'pt-BR':
        'Ambiente reprodutível com Docker Compose integrando Angular, Spring Boot e PostgreSQL para exercitar testes determinísticos e isolamento de massa de dados.',
      en: 'Reproducible Docker Compose environment combining Angular, Spring Boot, and PostgreSQL for deterministic E2E suites and clean test data isolation.',
    },
    stack: ['Playwright', 'TypeScript', 'Docker', 'Angular', 'Spring Boot'],
    links: [
      {
        label: { 'pt-BR': 'GitHub', en: 'GitHub' },
        url: 'https://github.com/diasgarcia/realworld-automation',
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
        'Um Samsung Galaxy M51 antigo reaproveitado como servidor Debian ARM64 rodando 24/7 na Tailscale — hospeda meu ai-memory pessoal e executa cron jobs diários para o Tech Skills Brasil.',
      en: 'An old Samsung Galaxy M51 repurposed as a 24/7 Debian ARM64 server on Tailscale — hosting my personal ai-memory instance and running daily cron jobs for Tech Skills Brasil.',
    },
    detail: {
      'pt-BR':
        'Hospeda minha instância pessoal do ai-memory (memória persistente de projetos entre máquinas), executa cron jobs diários de sincronização e enriquecimento para o Tech Skills Brasil, além de DNS privado com AdGuard Home e backups automatizados.',
      en: 'Hosts my personal ai-memory instance (long-term project memory across machines), runs daily cron jobs for Tech Skills Brasil data sync, plus private AdGuard Home DNS and automated backups.',
    },
    stack: ['Debian ARM64', 'Docker', 'Tailscale', 'ai-memory', 'Cron'],
    links: [],
  },
];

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
        'Desenvolvimento fullstack em produtos corporativos de IA generativa e plataformas MCP (TypeScript, React, Next.js, Node.js/Express/Prisma, Python/FastAPI, PostgreSQL, Liquibase, Redis), hardening de segurança web (CSP estrita, Security Headers, XSS, runtimes), suítes Playwright (E2E/API/DB) em Azure DevOps e testes de carga com k6.',
      en: 'Fullstack development across generative AI products and MCP platforms (TypeScript, React, Next.js, Node.js/Express/Prisma, Python/FastAPI, PostgreSQL, Liquibase, Redis), web security hardening (strict CSP, Security Headers, XSS, runtimes), Playwright E2E/API/DB suites in Azure DevOps, and k6 load testing.',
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
        'Pesquisa aplicada sobre competências demandadas no mercado brasileiro de tecnologia com o Tech Skills Brasil — pipeline automatizado em Python, SQL e GitHub Actions, API pública e datasets abertos no Kaggle e Hugging Face.',
      en: 'Applied research studying competencies demanded across Brazil’s tech job market through Tech Skills Brasil — automated Python, SQL, and GitHub Actions pipeline, public API, and open datasets on Kaggle and Hugging Face.',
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
        'Fase avançada combinando desenvolvimento web com Java, Spring Framework, Angular, APIs REST, bancos relacionais, segurança, DevOps e fundamentos de IA, com entrega final do DEFI Finances e suíte E2E em Playwright.',
      en: 'Advanced stage combining web development with Java, Spring Framework, Angular, REST APIs, relational databases, security, DevOps, and AI fundamentals, culminating in the DEFI Finances project and Playwright E2E suite.',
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
        'Etapa inicial focada em fundamentos de engenharia de software por meio de desafios práticos e avaliações técnicas: lógica de programação, Git, SQL, HTML, CSS, JavaScript e primeiros conceitos de testes.',
      en: 'Foundation stage built around practical engineering challenges and technical evaluations: programming logic, Git, SQL, HTML, CSS, JavaScript, and software testing fundamentals.',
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
        'Atuação em conjunto de música de câmara durante a formação em violão clássico; disciplina diária, escuta ativa e precisão técnica.',
      en: 'Chamber music performance during classical guitar training; daily discipline, active listening, and technical precision.',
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
        'Centro Universitário das Faculdades Integradas de Ourinhos — pesquisa de iniciação científica PIBIC/CNPq vinculada ao NuPE.',
      en: 'Centro Universitário das Faculdades Integradas de Ourinhos — CNPq-funded undergraduate research (PIBIC) affiliated with NuPE.',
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
        'Formação musical clássica cursada em paralelo à licenciatura; base de disciplina, constância e rigor analítico levados para a engenharia de software.',
      en: 'Classical guitar conservatory training completed alongside a university degree in Music Education; foundation of discipline, consistency, and analytical rigor.',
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
