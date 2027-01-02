import { Locale } from '../models/locale';

export interface UiCopy {
  skipToContent: string;
  nav: {
    projects: string;
    writing: string;
    about: string;
    toggleThemeLight: string;
    toggleThemeDark: string;
    languageLabel: string;
  };
  seo: {
    homeTitle: string;
    homeDescription: string;
    projectsTitle: string;
    projectsDescription: string;
    articlesTitle: string;
    articlesDescription: string;
    aboutTitle: string;
    aboutDescription: string;
  };
  home: {
    bioLabel: string;
    bioLengthLabel: string;
    bioDefault: string;
    bioLong: string;
    projectsTitle: string;
    viewAllProjects: string;
    articlesTitle: string;
    viewAllArticles: string;
    contactTitle: string;
    backHome: string;
  };
  projects: {
    pageTitle: string;
    filterCwi: string;
    filterPublic: string;
    filterHomelab: string;
    showMore: string;
    showLess: string;
    backToProjects: string;
    stackTitle: string;
    relatedArticlesTitle: string;
    previousProject: string;
    nextProject: string;
    adjacentProjectsLabel: string;
    aiSummaryTooltip: string;
    aiSummaryPrompt: string;
    notFoundTitle: string;
    notFoundBody: string;
  };
  writing: {
    pageTitle: string;
    readingUnit: string;
    empty: string;
    loading: string;
    error: string;
    retry: string;
    languageNotice: string;
    backToList: string;
    previousArticle: string;
    nextArticle: string;
    adjacentArticlesLabel: string;
    copyCode: string;
    copiedCode: string;
    aiSummaryToggle: string;
    aiSummaryTooltip: string;
    aiSummaryHeading: string;
    aiSummaryPrompt: string;
    copyMarkdown: string;
    copiedMarkdown: string;
    imagePreview: string;
    closeImage: string;
    notFoundTitle: string;
    notFoundBody: string;
  };
  about: {
    pageTitle: string;
    experienceTitle: string;
    educationTitle: string;
    certificatesTitle: string;
  };
  contact: {
    formToggle: string;
    formNote: string;
    emailLabel: string;
    emailPlaceholder: string;
    messageLabel: string;
    messagePlaceholder: string;
    submit: string;
    submitting: string;
    success: string;
    error: string;
    sendAnother: string;
  };
  footer: {
    sourceCode: string;
  };
  notFound: {
    seoTitle: string;
    title: string;
    body: string;
    backHome: string;
  };
}

export const UI_COPY: Record<Locale, UiCopy> = {
  'pt-BR': {
    skipToContent: 'Ir para o conteúdo principal',
    nav: {
      projects: 'Projetos',
      writing: 'Artigos',
      about: 'Trajetória',
      toggleThemeLight: 'Ativar tema claro',
      toggleThemeDark: 'Ativar tema escuro',
      languageLabel: 'Idioma',
    },
    seo: {
      homeTitle: 'Rafael Dias Garcia',
      homeDescription:
        'Portfólio e artigos técnicos de Rafael Dias Garcia. Desenvolvedor Fullstack na CWI Software, graduando em Engenharia de Software (UNIFIO), pesquisa PIBIC/CNPq e projetos open-source em Angular, Rust e Python.',
      projectsTitle: 'Projetos — Rafael Dias Garcia',
      projectsDescription:
        'Projetos públicos em Angular, Rust e Python (Tech Skills Brasil, Audile, Thoth, Beremiz, Partituras MCP), atuação na CWI (OpenCode, Logos, MCP) e homelab no Galaxy M51.',
      articlesTitle: 'Artigos — Rafael Dias Garcia',
      articlesDescription:
        'Artigos técnicos e notas de estudo sobre engenharia de software, desenvolvimento fullstack, sistemas financeiros, testes automatizados, Java, Go e SQL.',
      aboutTitle: 'Trajetória — Rafael Dias Garcia',
      aboutDescription:
        'Experiência na CWI Software, pesquisa PIBIC/CNPq na UNIFIO, formação em Engenharia de Software, Conservatório de Tatuí e certificados.',
    },
    home: {
      bioLabel: 'Bio',
      bioLengthLabel: 'Extensão da bio',
      bioDefault: 'Resumo',
      bioLong: 'Completa',
      projectsTitle: 'Projetos',
      viewAllProjects: 'Ver todos os projetos',
      articlesTitle: 'Artigos',
      viewAllArticles: 'Todos os artigos',
      contactTitle: 'Contato',
      backHome: 'Voltar ao início',
    },
    projects: {
      pageTitle: 'Projetos',
      filterCwi: 'CWI',
      filterPublic: 'Públicos',
      filterHomelab: 'Homelab',
      showMore: 'Ver mais',
      showLess: 'Ver menos',
      backToProjects: 'Voltar aos projetos',
      stackTitle: 'Stack',
      relatedArticlesTitle: 'Artigos sobre este projeto',
      previousProject: 'Projeto anterior',
      nextProject: 'Próximo projeto',
      adjacentProjectsLabel: 'Projetos adjacentes',
      aiSummaryTooltip: 'TL;DR com IA — resumir este projeto',
      aiSummaryPrompt:
        'Por favor, abra esta URL com busca na web e leia a página completa do projeto: {url}\n\nDepois de ler o conteúdo real do projeto, faça o seguinte em português:\n1) Resuma as principais tecnologias usadas, a arquitetura e o problema mais interessante resolvido.\n2) Destaque quais decisões técnicas e resultados concretos tornam esse projeto relevante.\n3) Lembre o leitor de que ele pode continuar fazendo perguntas sobre o projeto aqui neste chat.\n4) Sugira uma boa pergunta técnica de follow-up para ele aprofundar.',
      notFoundTitle: 'Projeto não encontrado',
      notFoundBody: 'O endereço acessado não corresponde a nenhuma página de projeto.',
    },
    writing: {
      pageTitle: 'Artigos',
      readingUnit: 'min de leitura',
      empty: 'Nenhum artigo publicado ainda.',
      loading: 'Carregando artigos…',
      error: 'Não foi possível carregar os artigos agora.',
      retry: 'Tentar novamente',
      languageNotice: 'Os artigos são escritos originalmente em português.',
      backToList: 'Voltar aos artigos',
      previousArticle: 'Artigo anterior',
      nextArticle: 'Próximo artigo',
      adjacentArticlesLabel: 'Artigos adjacentes',
      copyCode: 'Copiar',
      copiedCode: 'Copiado',
      aiSummaryToggle: 'Preguiça de ler?',
      aiSummaryTooltip: 'TL;DR com IA — resumir este artigo',
      aiSummaryHeading: 'TL;DR com IA',
      aiSummaryPrompt:
        'Por favor, abra esta URL com busca na web e leia o artigo completo: {url}\n\nDepois de ler o conteúdo real do artigo, faça o seguinte em português:\n1) Resuma os 5 pontos mais importantes e a conclusão.\n2) Depois do resumo, diga ao leitor quais detalhes, dados e decisões técnicas ele está perdendo por não ler o artigo completo. Seja específico o suficiente para deixá-lo curioso.\n3) Lembre que ele pode continuar fazendo perguntas sobre o artigo aqui neste chat.\n4) Sugira uma boa pergunta de follow-up que ele poderia fazer para começar.',
      copyMarkdown: 'Copiar Markdown',
      copiedMarkdown: 'Markdown copiado',
      imagePreview: 'Visualização da imagem',
      closeImage: 'Fechar imagem',
      notFoundTitle: 'Artigo não encontrado',
      notFoundBody: 'O endereço acessado não corresponde a nenhum texto publicado.',
    },
    about: {
      pageTitle: 'Trajetória',
      experienceTitle: 'Experiência',
      educationTitle: 'Formação acadêmica',
      certificatesTitle: 'Certificados',
    },
    contact: {
      formToggle: 'Enviar mensagem',
      formNote: 'Mensagem direta via Formspree.',
      emailLabel: 'Seu e-mail',
      emailPlaceholder: 'voce@exemplo.com',
      messageLabel: 'Mensagem',
      messagePlaceholder: 'Escreva sua mensagem…',
      submit: 'Enviar',
      submitting: 'Enviando…',
      success: 'Mensagem enviada. Retorno assim que possível.',
      error: 'Não foi possível enviar agora. Tente novamente ou chame pelo LinkedIn.',
      sendAnother: 'Enviar outra',
    },
    footer: {
      sourceCode: 'Código-fonte',
    },
    notFound: {
      seoTitle: '404 — Rafael Dias Garcia',
      title: 'Página não encontrada',
      body: 'O endereço acessado não existe ou pode ter sido movido.',
      backHome: 'Voltar para o início',
    },
  },
  en: {
    skipToContent: 'Skip to main content',
    nav: {
      projects: 'Projects',
      writing: 'Articles',
      about: 'Background',
      toggleThemeLight: 'Switch to light theme',
      toggleThemeDark: 'Switch to dark theme',
      languageLabel: 'Language',
    },
    seo: {
      homeTitle: 'Rafael Dias Garcia',
      homeDescription:
        'Portfolio and technical writing by Rafael Dias Garcia. Fullstack Developer at CWI Software, Software Engineering undergraduate (UNIFIO), PIBIC/CNPq researcher, and open-source builder in Angular, Rust, and Python.',
      projectsTitle: 'Projects — Rafael Dias Garcia',
      projectsDescription:
        'Public projects in Angular, Rust, and Python (Tech Skills Brasil, Audile, Thoth, Beremiz, Partituras MCP), CWI engineering work (OpenCode, Logos, MCP), and a Galaxy M51 home server.',
      articlesTitle: 'Articles — Rafael Dias Garcia',
      articlesDescription:
        'Technical notes and articles on software engineering, fullstack development, financial systems, automated testing, Java, Go, and SQL.',
      aboutTitle: 'Background — Rafael Dias Garcia',
      aboutDescription:
        'Work experience at CWI Software, CNPq research at UNIFIO, Software Engineering studies, Conservatory of Tatuí, and certificates.',
    },
    home: {
      bioLabel: 'Bio',
      bioLengthLabel: 'Bio length',
      bioDefault: 'Default',
      bioLong: 'Long',
      projectsTitle: 'Projects',
      viewAllProjects: 'View all projects',
      articlesTitle: 'Articles',
      viewAllArticles: 'All articles',
      contactTitle: 'Contact',
      backHome: 'Back home',
    },
    projects: {
      pageTitle: 'Projects',
      filterCwi: 'CWI',
      filterPublic: 'Public',
      filterHomelab: 'Homelab',
      showMore: 'Show more',
      showLess: 'Show less',
      backToProjects: 'Back to projects',
      stackTitle: 'Stack',
      relatedArticlesTitle: 'Articles about this project',
      previousProject: 'Previous project',
      nextProject: 'Next project',
      adjacentProjectsLabel: 'Adjacent projects',
      aiSummaryTooltip: 'AI TL;DR — summarize this project',
      aiSummaryPrompt:
        'Please open this URL with web search and read the full project page: {url}\n\nAfter reading the actual content of the project, do the following in English:\n1) Summarize the core technologies used, the architecture, and the most interesting problem solved.\n2) Highlight which technical decisions and concrete outcomes make this project stand out.\n3) Remind the reader that they can keep asking questions about the project right here in this chat.\n4) Suggest a good technical follow-up question they could ask to dive deeper.',
      notFoundTitle: 'Project not found',
      notFoundBody: 'The requested URL does not match any project page.',
    },
    writing: {
      pageTitle: 'Articles',
      readingUnit: 'min read',
      empty: 'No articles published yet.',
      loading: 'Loading articles…',
      error: 'Could not load articles right now.',
      retry: 'Try again',
      languageNotice: 'Articles are written in Brazilian Portuguese.',
      backToList: 'Back to articles',
      previousArticle: 'Previous article',
      nextArticle: 'Next article',
      adjacentArticlesLabel: 'Adjacent articles',
      copyCode: 'Copy',
      copiedCode: 'Copied',
      aiSummaryToggle: 'Too long?',
      aiSummaryTooltip: 'AI TL;DR — summarize this article',
      aiSummaryHeading: 'AI TL;DR',
      aiSummaryPrompt:
        'Please open this URL with web search and read the full article: {url}\n\nAfter reading the actual content of the article, do the following in English:\n1) Summarize the 5 most important points and the conclusion.\n2) After the summary, tell the reader which details, data, and technical decisions they are missing by not reading the full article. Be specific enough to make them curious.\n3) Remind them that they can keep asking questions about the article right here in this chat.\n4) Suggest a good follow-up question they could ask to get started.',
      copyMarkdown: 'Copy Markdown',
      copiedMarkdown: 'Markdown copied',
      imagePreview: 'Image preview',
      closeImage: 'Close image',
      notFoundTitle: 'Article not found',
      notFoundBody: 'The requested URL does not match any published article.',
    },
    about: {
      pageTitle: 'Background',
      experienceTitle: 'Experience',
      educationTitle: 'Education',
      certificatesTitle: 'Certificates',
    },
    contact: {
      formToggle: 'Send a note',
      formNote: 'Direct message via Formspree.',
      emailLabel: 'Your email',
      emailPlaceholder: 'you@example.com',
      messageLabel: 'Message',
      messagePlaceholder: 'Write your message…',
      submit: 'Send',
      submitting: 'Sending…',
      success: 'Message sent. I will reply as soon as possible.',
      error: 'Could not send right now. Please try again or reach out on LinkedIn.',
      sendAnother: 'Send another',
    },
    footer: {
      sourceCode: 'Source code',
    },
    notFound: {
      seoTitle: '404 — Rafael Dias Garcia',
      title: 'Page not found',
      body: 'The address you tried to open does not exist or may have moved.',
      backHome: 'Back to home',
    },
  },
};
