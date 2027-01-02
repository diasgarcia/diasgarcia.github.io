import { LocalizedText } from './locale';

export type IconName =
  | 'arrow-up-right'
  | 'arrow-left'
  | 'arrow-right'
  | 'chevron-down'
  | 'chevron-up'
  | 'home'
  | 'github'
  | 'linkedin'
  | 'x-social'
  | 'huggingface'
  | 'kaggle'
  | 'orcid'
  | 'lattes'
  | 'rss'
  | 'sun'
  | 'moon'
  | 'terminal'
  | 'server'
  | 'file-text'
  | 'sparkles'
  | 'copy'
  | 'check'
  | 'mail'
  | 'menu'
  | 'x';

export interface ProjectLink {
  label: LocalizedText;
  url: string;
}

export interface ProjectItem {
  id: string;
  name: string | LocalizedText;
  icon?: string;
  year?: string;
  kind: 'public' | 'cwi' | 'homelab';
  summary: LocalizedText;
  stack: string[];
  links: ProjectLink[];
}

export interface ProjectDocVariant {
  context: string;
  file: string;
  ogImage?: string;
}

export interface ProjectDocSummary {
  id: string;
  articleSlugs: string[];
  translations: {
    'pt-BR': ProjectDocVariant;
    en?: ProjectDocVariant;
  };
}

export interface ProjectDocDetail {
  project: ProjectItem;
  context: string;
  file: string;
  ogImage?: string;
  articleSlugs: string[];
  resolvedLocale: 'pt-BR' | 'en';
  hasEnglish: boolean;
  html: string;
  markdown: string;
}

export interface CwiWorkItem {
  id: string;
  name: string | LocalizedText;
  role: LocalizedText;
  summary: LocalizedText;
  stack: string[];
}

export interface ExperienceItem {
  period: LocalizedText;
  organization: string;
  role: LocalizedText;
  summary: LocalizedText;
  current?: boolean;
}

export interface EducationItem {
  period: LocalizedText;
  institution: string;
  degree: LocalizedText;
  detail: LocalizedText;
  current?: boolean;
}

export interface CertificateItem {
  title: string;
  issuer: string;
  file: string;
}

export interface SocialLink {
  id: string;
  label: string;
  handle: string;
  url: string;
  icon: IconName;
  external: boolean;
}
