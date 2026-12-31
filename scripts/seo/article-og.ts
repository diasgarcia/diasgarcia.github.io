import { access, mkdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;
const INNER_WIDTH = 1168;
const INNER_HEIGHT = 598;
const CANVAS_BG = { r: 15, g: 11, b: 8, alpha: 1 };

export interface FrontmatterData {
  [key: string]: string | undefined;
}

export interface ResolvedAsset {
  relativeFromRoot: string;
  absPath: string;
}

export interface ArticleOgImages {
  ptOgImage: string | undefined;
  enOgImage: string | undefined;
}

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

export function resolveLocalArticleAsset(
  articlesRootDir: string,
  articleFilePosix: string,
  rawAssetUrl: string | undefined
): ResolvedAsset | null {
  if (!rawAssetUrl) return null;
  const trimmed = rawAssetUrl.trim();
  if (!trimmed || /^(https?:|data:|mailto:|tel:|#|\/)/i.test(trimmed)) {
    return null;
  }

  const normalized = trimmed.replace(/^\.\//, '');
  const relativeFromRoot = /^\d{4}\/\d{2}\/\d{2}\//.test(normalized)
    ? normalized
    : toPosix(path.posix.join(path.posix.dirname(articleFilePosix), normalized));

  const absPath = path.join(articlesRootDir, ...relativeFromRoot.split('/'));
  return { relativeFromRoot, absPath };
}

export async function extractArticleOgSource(
  articlesRootDir: string,
  articleFilePosix: string,
  frontmatterData: FrontmatterData,
  markdownBody: string
): Promise<string | null> {
  const explicit = frontmatterData['ogImage'] || frontmatterData['image'];
  if (explicit) {
    const resolved = resolveLocalArticleAsset(articlesRootDir, articleFilePosix, explicit);
    if (resolved && (await fileExists(resolved.absPath))) {
      return resolved.relativeFromRoot;
    }
  }

  const withoutCodeFences = markdownBody.replace(/```[\s\S]*?```/g, '');
  const imagePattern =
    /!\[[^\]]*\]\(([^)\s]+)(?:\s+["'][^"']*["'])?\)|<img\b[^>]*\bsrc=["']([^"']+)["']/gi;

  let match: RegExpExecArray | null;
  while ((match = imagePattern.exec(withoutCodeFences)) !== null) {
    const candidate = match[1] || match[2] || '';
    const resolved = resolveLocalArticleAsset(articlesRootDir, articleFilePosix, candidate);
    if (resolved && (await fileExists(resolved.absPath))) {
      return resolved.relativeFromRoot;
    }
  }

  return null;
}

export function resolveArticleOgImages(
  postId: string,
  ptSourceRel: string | null,
  enSourceRel: string | null
): ArticleOgImages {
  if (!ptSourceRel && !enSourceRel) {
    return { ptOgImage: undefined, enOgImage: undefined };
  }

  if (ptSourceRel && enSourceRel) {
    if (ptSourceRel === enSourceRel) {
      const shared = `/images/og/${postId}.png`;
      return { ptOgImage: shared, enOgImage: shared };
    }
    return {
      ptOgImage: `/images/og/${postId}-pt.png`,
      enOgImage: `/images/og/${postId}-en.png`,
    };
  }

  if (ptSourceRel) {
    return { ptOgImage: `/images/og/${postId}.png`, enOgImage: undefined };
  }

  return { ptOgImage: undefined, enOgImage: `/images/og/${postId}-en.png` };
}

export async function generateArticleOgPng(
  sourceAbsPath: string,
  outputPngPath: string
): Promise<void> {
  const isSvg = path.extname(sourceAbsPath).toLowerCase() === '.svg';
  const input = isSvg ? sharp(sourceAbsPath, { density: 144 }) : sharp(sourceAbsPath);

  const { data: resizedBuf, info } = await input
    .resize(INNER_WIDTH, INNER_HEIGHT, { fit: 'inside', withoutEnlargement: false })
    .ensureAlpha()
    .png()
    .toBuffer({ resolveWithObject: true });

  let layer = resizedBuf;
  if (!isSvg) {
    const radius = 12;
    const mask = Buffer.from(
      `<svg width="${info.width}" height="${info.height}" xmlns="http://www.w3.org/2000/svg"><rect width="${info.width}" height="${info.height}" rx="${radius}" ry="${radius}" fill="#fff"/></svg>`
    );
    layer = await sharp(resizedBuf)
      .composite([{ input: mask, blend: 'dest-in' }])
      .png()
      .toBuffer();
  }

  const left = Math.round((OG_WIDTH - info.width) / 2);
  const top = Math.round((OG_HEIGHT - info.height) / 2);

  await mkdir(path.dirname(outputPngPath), { recursive: true });
  await sharp({
    create: {
      width: OG_WIDTH,
      height: OG_HEIGHT,
      channels: 4,
      background: CANVAS_BG,
    },
  })
    .composite([{ input: layer, left, top }])
    .png({ compressionLevel: 9 })
    .toFile(outputPngPath);
}
