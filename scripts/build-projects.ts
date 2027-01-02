import { access, cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { ALL_PROJECTS } from '../src/app/core/data/portfolio.ts';
import type { ProjectItem } from '../src/app/core/models/portfolio';

export interface ProjectDocFrontmatter {
  context?: string;
  ogSource?: string;
  articles: string[];
}

export interface ProjectDocVariantIndex {
  context: string;
  file: string;
  ogImage?: string;
}

export interface ProjectDocIndexItem {
  id: string;
  articleSlugs: string[];
  translations: {
    'pt-BR': ProjectDocVariantIndex;
    en?: ProjectDocVariantIndex;
  };
}

const rootDir = process.cwd();
const sourceProjectsDir = path.join(rootDir, 'content', 'projetos');
const publicDir = path.join(rootDir, 'public');
const targetProjectsDir = path.join(publicDir, 'projetos');
const projectsJsonPath = path.join(targetProjectsDir, 'projects.json');

function toPosix(filePath: string): string {
  return filePath.split(path.sep).join('/');
}

async function fileExists(filePath: string): Promise<boolean> {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

export function parseProjectFrontmatter(rawContent: string): {
  data: ProjectDocFrontmatter;
  body: string;
} {
  const normalized = rawContent.replace(/^\uFEFF/, '');
  const match = normalized.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) {
    return { data: { articles: [] }, body: normalized };
  }

  const data: ProjectDocFrontmatter = { articles: [] };
  let activeListKey: string | null = null;

  for (const rawLine of match[1].split(/\r?\n/)) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;

    if (activeListKey === 'articles' && trimmed.startsWith('- ')) {
      const item = trimmed.slice(2).trim().replace(/^['"]|['"]$/g, '');
      if (item) data.articles.push(item);
      continue;
    }

    const sep = rawLine.indexOf(':');
    if (sep === -1) continue;

    const key = rawLine.slice(0, sep).trim();
    const rawVal = rawLine.slice(sep + 1).trim();
    activeListKey = null;

    if (key === 'articles') {
      if (rawVal === '[]') {
        data.articles = [];
      } else if (rawVal.startsWith('[') && rawVal.endsWith(']')) {
        data.articles = rawVal
          .slice(1, -1)
          .split(',')
          .map((item) => item.trim().replace(/^['"]|['"]$/g, ''))
          .filter(Boolean);
      } else if (!rawVal) {
        activeListKey = 'articles';
      }
      continue;
    }

    const value = rawVal.replace(/^['"]|['"]$/g, '');
    if (key === 'context') data.context = value;
    if (key === 'ogSource') data.ogSource = value;
  }

  return { data, body: normalized.slice(match[0].length) };
}

export async function resolveProjectOgSourceAbs(
  projectFilePosix: string,
  data: ProjectDocFrontmatter,
  markdownBody: string
): Promise<string | null> {
  if (data.ogSource) {
    const explicitAbs = path.join(rootDir, ...data.ogSource.replace(/^\//, '').split('/'));
    if (await fileExists(explicitAbs)) {
      return explicitAbs;
    }
  }

  const withoutCode = markdownBody.replace(/```[\s\S]*?```/g, '');
  const imgPattern =
    /!\[[^\]]*\]\(([^)\s]+)(?:\s+["'][^"']*["'])?\)|<img\b[^>]*\bsrc=["']([^"']+)["']/gi;

  let match: RegExpExecArray | null;
  while ((match = imgPattern.exec(withoutCode)) !== null) {
    const src = (match[1] || match[2] || '').trim();
    if (!src || /^(https?:|data:)/i.test(src)) continue;

    let candidateAbs: string;
    if (src.startsWith('/images/')) {
      candidateAbs = path.join(publicDir, ...src.slice(1).split('/'));
    } else if (src.startsWith('/artigos/')) {
      candidateAbs = path.join(publicDir, ...src.slice(1).split('/'));
    } else if (src.startsWith('/')) {
      candidateAbs = path.join(publicDir, ...src.slice(1).split('/'));
    } else {
      const rel = toPosix(
        path.posix.join(path.posix.dirname(projectFilePosix), src.replace(/^\.\//, ''))
      );
      candidateAbs = path.join(sourceProjectsDir, ...rel.split('/'));
    }

    if (await fileExists(candidateAbs)) {
      return candidateAbs;
    }
  }

  return null;
}

async function collectSvgFiles(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  const files: string[] = [];

  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectSvgFiles(fullPath)));
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.svg')) {
      files.push(fullPath);
    }
  }

  return files;
}

function yamlString(value: string): string {
  return JSON.stringify(value);
}

function buildPublishedProjectMarkdown(
  project: ProjectItem | undefined,
  lang: 'pt-BR' | 'en',
  data: ProjectDocFrontmatter,
  body: string
): string {
  if (!project) {
    return body;
  }

  const name = typeof project.name === 'string' ? project.name : project.name[lang];
  const lines: string[] = ['---', `title: ${yamlString(name)}`];
  if (project.year) {
    lines.push(`year: ${yamlString(project.year)}`);
  }
  if (data.context) {
    lines.push(`context: ${yamlString(data.context)}`);
  }
  lines.push(`summary: ${yamlString(project.summary[lang])}`);
  if (project.stack.length > 0) {
    lines.push('stack:');
    for (const tech of project.stack) {
      lines.push(`  - ${yamlString(tech)}`);
    }
  }
  if (project.links.length > 0) {
    lines.push('links:');
    for (const link of project.links) {
      lines.push(`  - ${yamlString(`${link.label[lang]}: ${link.url}`)}`);
    }
  }
  lines.push('---', '', `# ${name}`, '', body.replace(/^\s+/, ''));
  return lines.join('\n');
}

export async function buildProjectsContent(): Promise<ProjectDocIndexItem[]> {
  await rm(targetProjectsDir, { recursive: true, force: true });
  await mkdir(targetProjectsDir, { recursive: true });

  if (!(await fileExists(sourceProjectsDir))) {
    await writeFile(projectsJsonPath, '[]\n', 'utf8');
    return [];
  }

  const entries = await readdir(sourceProjectsDir, { withFileTypes: true });
  const projects: ProjectDocIndexItem[] = [];

  for (const entry of entries) {
    if (!entry.isDirectory()) continue;

    const slug = entry.name;
    const slugSourceDir = path.join(sourceProjectsDir, slug);
    const ptFilePath = path.join(slugSourceDir, 'index.md');
    if (!(await fileExists(ptFilePath))) continue;

    await cp(slugSourceDir, path.join(targetProjectsDir, slug), { recursive: true });
    const projectMeta = ALL_PROJECTS.find((item) => item.id === slug);

    const ptRaw = await readFile(ptFilePath, 'utf8');
    const ptParsed = parseProjectFrontmatter(ptRaw);
    const ptFilePosix = `${slug}/index.md`;
    const ptOgAbs = await resolveProjectOgSourceAbs(ptFilePosix, ptParsed.data, ptParsed.body);
    await writeFile(
      path.join(targetProjectsDir, slug, 'index.md'),
      buildPublishedProjectMarkdown(projectMeta, 'pt-BR', ptParsed.data, ptParsed.body),
      'utf8'
    );

    const enFilePath = path.join(slugSourceDir, 'index.en.md');
    let enParsed: { data: ProjectDocFrontmatter; body: string } | null = null;
    let enOgAbs: string | null = null;
    const enFilePosix = `${slug}/index.en.md`;
    if (await fileExists(enFilePath)) {
      const enRaw = await readFile(enFilePath, 'utf8');
      enParsed = parseProjectFrontmatter(enRaw);
      enOgAbs = await resolveProjectOgSourceAbs(enFilePosix, enParsed.data, enParsed.body);
      await writeFile(
        path.join(targetProjectsDir, slug, 'index.en.md'),
        buildPublishedProjectMarkdown(projectMeta, 'en', enParsed.data, enParsed.body),
        'utf8'
      );
    }

    let ptOgImage: string | undefined;
    let enOgImage: string | undefined;
    if (ptOgAbs && enOgAbs) {
      if (ptOgAbs === enOgAbs) {
        ptOgImage = `/images/og/project-${slug}.png`;
        enOgImage = ptOgImage;
      } else {
        ptOgImage = `/images/og/project-${slug}-pt.png`;
        enOgImage = `/images/og/project-${slug}-en.png`;
      }
    } else if (ptOgAbs) {
      ptOgImage = `/images/og/project-${slug}.png`;
    } else if (enOgAbs) {
      enOgImage = `/images/og/project-${slug}-en.png`;
    }

    const articleSlugs =
      ptParsed.data.articles.length > 0
        ? ptParsed.data.articles
        : (enParsed?.data.articles ?? []);

    projects.push({
      id: slug,
      articleSlugs,
      translations: {
        'pt-BR': {
          context: ptParsed.data.context ?? '',
          file: ptFilePosix,
          ...(ptOgImage ? { ogImage: ptOgImage } : {}),
        },
        ...(enParsed
          ? {
              en: {
                context: enParsed.data.context ?? ptParsed.data.context ?? '',
                file: enFilePosix,
                ...(enOgImage ? { ogImage: enOgImage } : {}),
              },
            }
          : {}),
      },
    });
  }

  const svgFiles = await collectSvgFiles(targetProjectsDir);
  await Promise.all(
    svgFiles.map((svgPath) =>
      sharp(svgPath, { density: 96 })
        .png({ compressionLevel: 9 })
        .toFile(svgPath.replace(/\.svg$/i, '.png'))
    )
  );

  const orderIndex = new Map(ALL_PROJECTS.map((item, idx) => [item.id, idx]));
  projects.sort((left, right) => {
    const leftIdx = orderIndex.get(left.id) ?? Number.MAX_SAFE_INTEGER;
    const rightIdx = orderIndex.get(right.id) ?? Number.MAX_SAFE_INTEGER;
    return leftIdx - rightIdx;
  });

  await writeFile(projectsJsonPath, `${JSON.stringify(projects, null, 2)}\n`, 'utf8');
  return projects;
}
