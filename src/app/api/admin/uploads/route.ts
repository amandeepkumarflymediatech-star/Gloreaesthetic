import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/admin-auth';

const UPLOAD_ROOT = path.join(process.cwd(), 'public', 'assets', 'uploads');
const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_FOLDERS = new Set(['blog', 'seo']);

const ALLOWED_TYPES: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'image/avif': '.avif',
};

const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif']);

function resolveFolder(raw: string | null | undefined): 'blog' | 'seo' {
  const clean = (raw || '').trim().toLowerCase();
  return ALLOWED_FOLDERS.has(clean) ? (clean as 'blog' | 'seo') : 'blog';
}

function sanitizeBaseName(name: string): string {
  const withoutExt = name.replace(/\.[^/.]+$/, '');
  const clean = withoutExt
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  return clean || 'image';
}

export async function GET(req: Request) {
  const authError = await requireAdminApi();
  if (authError) return authError;

  try {
    const { searchParams } = new URL(req.url);
    const folder = resolveFolder(searchParams.get('folder'));
    const uploadDir = path.join(UPLOAD_ROOT, folder);

    await fs.mkdir(uploadDir, { recursive: true });
    const entries = await fs.readdir(uploadDir, { withFileTypes: true });
    const files = await Promise.all(
      entries
        .filter((e) => e.isFile() && ALLOWED_EXTENSIONS.has(path.extname(e.name).toLowerCase()))
        .map(async (e) => {
          const stat = await fs.stat(path.join(uploadDir, e.name));
          return {
            name: e.name,
            url: `/api/uploads/${folder}/${encodeURIComponent(e.name)}`,
            staticPath: `/assets/uploads/${folder}/${e.name}`,
            mtimeMs: stat.mtimeMs,
          };
        })
    );

    files.sort((a, b) => b.mtimeMs - a.mtimeMs);
    return NextResponse.json({
      success: true,
      files: files.map(({ name, url, staticPath }) => ({ name, url, staticPath })),
    });
  } catch (err) {
    console.error('List uploads error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to list uploaded images.' },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const authError = await requireAdminApi();
  if (authError) return authError;

  try {
    const { searchParams } = new URL(req.url);
    const formData = await req.formData();
    const folder = resolveFolder(
      (formData.get('folder') as string | null) || searchParams.get('folder')
    );
    const entry = formData.get('file') || formData.get('upload');

    if (!(entry instanceof File)) {
      return NextResponse.json(
        { success: false, error: 'Please select an image file to upload.' },
        { status: 400 }
      );
    }

    if (entry.size === 0) {
      return NextResponse.json(
        { success: false, error: 'Uploaded file is empty.' },
        { status: 400 }
      );
    }

    if (entry.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        { success: false, error: 'Image must be 5 MB or smaller.' },
        { status: 400 }
      );
    }

    const rawExt = path.extname(entry.name || '').toLowerCase();
    const mappedExt = ALLOWED_TYPES[entry.type.toLowerCase()];
    const ext = ALLOWED_EXTENSIONS.has(rawExt) ? rawExt : mappedExt;

    if (!ext || !ALLOWED_EXTENSIONS.has(ext)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Unsupported file format. Allowed: JPG, PNG, WebP, GIF, AVIF.',
        },
        { status: 400 }
      );
    }

    const baseName = sanitizeBaseName(entry.name || 'image');
    const filename = `${baseName}-${crypto.randomUUID().slice(0, 8)}${ext}`;
    const uploadDir = path.join(UPLOAD_ROOT, folder);
    await fs.mkdir(uploadDir, { recursive: true });

    const targetPath = path.join(uploadDir, filename);
    const buffer = Buffer.from(await entry.arrayBuffer());
    await fs.writeFile(targetPath, buffer);

    const url = `/api/uploads/${folder}/${filename}`;
    return NextResponse.json({
      success: true,
      url,
      localPath: `/assets/uploads/${folder}/${filename}`,
      filename,
    });
  } catch (err) {
    console.error('Upload image error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to upload image.' },
      { status: 500 }
    );
  }
}
