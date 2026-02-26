import { NextRequest, NextResponse } from 'next/server';
import { parseResumeWithGemini } from '@/lib/gemini';
import { convertGoogleDriveUrl, isGoogleDriveUrl, generateId } from '@/lib/utils';
import { getStore } from '@/lib/store';
import type { Candidate, ProcessResumeResponse } from '@/lib/types';

export const runtime = 'nodejs';

async function extractTextFromPdf(buffer: Buffer): Promise<string> {
  // require() is more reliable than dynamic import for CJS modules in Next.js webpack.
  // It returns module.exports directly (the pdf-parse function) without ESM interop wrapping.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const pdfParse = require('pdf-parse') as (buf: Buffer) => Promise<{ text: string }>;
  const data = await pdfParse(buffer);
  return data.text;
}

async function fetchPdfBufferFromDrive(url: string): Promise<Buffer> {
  const directUrl = convertGoogleDriveUrl(url);
  if (!directUrl) throw new Error('Could not parse Google Drive URL');

  const res = await fetch(directUrl, {
    headers: { 'User-Agent': 'Mozilla/5.0' },
    redirect: 'follow',
  });

  if (!res.ok) {
    throw new Error(
      `Failed to download from Google Drive (HTTP ${res.status}). Make sure the file is shared as "Anyone with the link".`
    );
  }

  const contentType = res.headers.get('content-type') ?? '';
  if (!contentType.includes('pdf') && !contentType.includes('octet-stream')) {
    throw new Error(
      'The downloaded file does not appear to be a PDF. Ensure the Drive link points to a PDF and is set to "Anyone with the link".'
    );
  }

  const arrayBuffer = await res.arrayBuffer();
  return Buffer.from(arrayBuffer);
}

export async function POST(
  req: NextRequest
): Promise<NextResponse<ProcessResumeResponse>> {
  try {
    let pdfBuffer: Buffer;
    const contentType = req.headers.get('content-type') ?? '';

    let role: string | undefined;

    if (contentType.includes('multipart/form-data')) {
      const formData = await req.formData();
      const file = formData.get('file') as File | null;
      role = (formData.get('role') as string | null) ?? undefined;
      if (!file) {
        return NextResponse.json(
          { success: false, error: 'No file provided in form data' },
          { status: 400 }
        );
      }
      if (!file.name.toLowerCase().endsWith('.pdf')) {
        return NextResponse.json(
          { success: false, error: `"${file.name}" is not a PDF file` },
          { status: 400 }
        );
      }
      const arrayBuffer = await file.arrayBuffer();
      pdfBuffer = Buffer.from(arrayBuffer);
    } else {
      const body = await req.json() as { url?: string; role?: string };
      role = body.role;
      if (!body.url || !isGoogleDriveUrl(body.url)) {
        return NextResponse.json(
          { success: false, error: 'A valid Google Drive URL is required' },
          { status: 400 }
        );
      }
      pdfBuffer = await fetchPdfBufferFromDrive(body.url);
    }

    const text = await extractTextFromPdf(pdfBuffer);

    if (text.trim().length < 50) {
      return NextResponse.json(
        {
          success: false,
          error:
            'Could not extract text from this PDF. It may be a scanned image. Please use a text-based PDF.',
        },
        { status: 422 }
      );
    }

    const parsed = await parseResumeWithGemini(text);

    const candidate: Candidate = {
      id: generateId(),
      ...parsed,
      role: role?.trim() || undefined,
      status: 'pending',
      uploadedAt: new Date().toISOString(),
    };

    getStore().push(candidate);

    return NextResponse.json({ success: true, candidate });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'An unknown error occurred';
    console.error('[process-resume]', message);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
