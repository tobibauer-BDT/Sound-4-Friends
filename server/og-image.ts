import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import sharp from 'sharp';
import type { Episode } from '../types';
import { podcastMetadata } from '../shared/metadata';
import { escapeXml, type PodcastData } from './podcast';

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;
const COVER_SIZE = 520;
const MAX_COVER_BYTES = 8_000_000;
const COVER_TIMEOUT_MS = 8_000;
const MAX_JPEG_BYTES = 300_000;

const rootDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const fontDir = path.join(rootDir, 'css/fonts');
const logoPath = path.join(rootDir, 'Uploads/images/Sound4Friends_Logo_hell.svg');
const blackFont = pathToFileURL(path.join(fontDir, 'Inter-Black.woff')).href;
const regularFont = pathToFileURL(path.join(fontDir, 'Inter-Regular.woff')).href;
const cache = new Map<string, Buffer>();

function wrapLines(value: string, maxChars: number, maxLines: number): string[] {
  const words = value.replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  const lines: string[] = [];
  let current = '';
  let index = 0;
  while (index < words.length && lines.length < maxLines) {
    const word = words[index];
    const next = current ? `${current} ${word}` : word;
    if (next.length <= maxChars) {
      current = next;
      index += 1;
      continue;
    }
    if (current) {
      lines.push(current);
      current = '';
      continue;
    }
    lines.push(`${word.slice(0, Math.max(1, maxChars - 1))}…`);
    index = words.length;
  }
  if (current && lines.length < maxLines) lines.push(current);
  if (index < words.length && lines.length) {
    const last = lines[lines.length - 1].replace(/…$/, '');
    lines[lines.length - 1] = `${last.slice(0, Math.max(1, maxChars - 1))}…`;
  }
  return lines;
}

function textSvg(kicker: string, title: string, textX: number, hasLogo: boolean): Buffer {
  const titleLines = wrapLines(title, textX > 200 ? 18 : 28, hasLogo ? 3 : 4);
  const kickerText = hasLogo ? '' : wrapLines(kicker, textX > 200 ? 28 : 42, 1)[0] || '';
  const titleStart = hasLogo ? 340 : 250;
  const titleSvg = titleLines.map((line, index) =>
    `<text x="${textX}" y="${titleStart + index * 62}" fill="#ffffff" font-family="Inter Black, Inter, sans-serif" font-size="52" font-weight="900">${escapeXml(line)}</text>`
  ).join('');
  return Buffer.from(`<svg width="${OG_WIDTH}" height="${OG_HEIGHT}" xmlns="http://www.w3.org/2000/svg">
    <style>
      @font-face { font-family: 'Inter Black'; src: url('${blackFont}'); font-weight: 900; }
      @font-face { font-family: 'Inter'; src: url('${regularFont}'); font-weight: 400; }
    </style>
    <rect x="0" y="0" width="10" height="${OG_HEIGHT}" fill="#428CC7"/>
    ${kickerText ? `<text x="${textX}" y="168" fill="#428CC7" font-family="Inter, sans-serif" font-size="22" font-weight="700" letter-spacing="3">${escapeXml(kickerText.toLocaleUpperCase('de-DE'))}</text>` : ''}
    ${titleSvg}
  </svg>`);
}

async function roundedCover(cover: Buffer): Promise<Buffer | undefined> {
  try {
    const resized = await sharp(cover).resize(COVER_SIZE, COVER_SIZE, { fit: 'cover', position: 'centre' }).png().toBuffer();
    const mask = Buffer.from(`<svg width="${COVER_SIZE}" height="${COVER_SIZE}"><rect width="${COVER_SIZE}" height="${COVER_SIZE}" rx="28" ry="28" fill="#fff"/></svg>`);
    return await sharp(resized).composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer();
  } catch {
    return undefined;
  }
}

async function encodeJpeg(image: Buffer): Promise<Buffer> {
  let quality = 80;
  let output = await sharp(image).jpeg({ quality, mozjpeg: true }).toBuffer();
  while (output.length > MAX_JPEG_BYTES && quality > 40) {
    quality -= 10;
    output = await sharp(image).jpeg({ quality, mozjpeg: true }).toBuffer();
  }
  return output;
}

async function brandLogo(): Promise<Buffer | undefined> {
  try {
    const svg = await readFile(logoPath);
    return await sharp(svg, { density: 200 }).resize({ width: 500, fit: 'inside' }).png().toBuffer();
  } catch {
    return undefined;
  }
}

export async function renderOgCard(input: { kicker: string; title: string; cover?: Buffer; logo?: Buffer }): Promise<Buffer> {
  const cover = input.cover ? await roundedCover(input.cover) : undefined;
  const textX = cover ? 608 : 72;
  const overlays = [{ input: textSvg(input.kicker, input.title, textX, Boolean(input.logo)), left: 0, top: 0 }];
  if (input.logo) overlays.push({ input: input.logo, left: textX, top: 118 });
  if (cover) overlays.unshift({ input: cover, left: 56, top: 55 });
  const composed = await sharp({
    create: { width: OG_WIDTH, height: OG_HEIGHT, channels: 3, background: '#050505' }
  }).composite(overlays).png().toBuffer();
  return encodeJpeg(composed);
}

export async function loadCover(url: string): Promise<Buffer | undefined> {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return undefined;
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return undefined;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), COVER_TIMEOUT_MS);
  try {
    const response = await fetch(parsed, { signal: controller.signal, redirect: 'follow' });
    if (!response.ok) return undefined;
    const length = Number(response.headers.get('content-length') || 0);
    if (length > MAX_COVER_BYTES) return undefined;
    const bytes = Buffer.from(await response.arrayBuffer());
    if (!bytes.length || bytes.length > MAX_COVER_BYTES) return undefined;
    return bytes;
  } catch {
    return undefined;
  } finally {
    clearTimeout(timer);
  }
}

export async function ogJpegFor(data: PodcastData, episode?: Episode): Promise<Buffer> {
  const metadata = podcastMetadata(data.show, episode);
  const coverUrl = episode?.imageUrl || data.show.imageUrl;
  const kicker = episode ? data.show.title : data.show.author;
  const title = episode?.title || metadata.socialDescription;
  const logo = await brandLogo();
  const key = createHash('sha256').update([metadata.socialImage, kicker, title, coverUrl, logo ? 'logo' : 'text'].join('\0')).digest('hex');
  const cached = cache.get(key);
  if (cached) return cached;
  const cover = await loadCover(coverUrl);
  const jpeg = await renderOgCard({ kicker, title, cover, logo });
  cache.set(key, jpeg);
  if (cache.size > 40) cache.delete(cache.keys().next().value || key);
  return jpeg;
}
