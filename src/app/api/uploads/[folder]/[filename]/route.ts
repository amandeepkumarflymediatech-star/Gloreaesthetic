import fs from 'fs/promises';
import path from 'path';
import { NextResponse } from 'next/server';

const UPLOAD_ROOT = path.resolve(process.cwd(), 'public', 'assets', 'uploads');
const ALLOWED_FOLDERS = new Set(['blog', 'seo']);

const MIME_BY_EXT: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
};

export async function GET(
  _req: Request,
  context: { params: Promise<{ folder: string; filename: string }> }
) {
  try {
    const { folder, filename } = await context.params;
    if (!ALLOWED_FOLDERS.has(folder)) {
      return new NextResponse('Not found', { status: 404 });
    }

    const safeName = path.basename(decodeURIComponent(filename));
    const ext = path.extname(safeName).toLowerCase();
    const contentType = MIME_BY_EXT[ext];

    if (!safeName || !contentType) {
      return new NextResponse('Not found', { status: 404 });
    }

    const folderDir = path.resolve(UPLOAD_ROOT, folder);
    const filePath = path.resolve(folderDir, safeName);
    if (!filePath.startsWith(`${folderDir}${path.sep}`)) {
      return new NextResponse('Forbidden', { status: 403 });
    }

    const data = await fs.readFile(filePath);
    return new NextResponse(data, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch {
    return new NextResponse('Not found', { status: 404 });
  }
}
