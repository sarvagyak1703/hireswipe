import { NextRequest, NextResponse } from 'next/server';
import { getStore } from '@/lib/store';
import type { Candidate, NextStep } from '@/lib/types';

export const runtime = 'nodejs';

export async function GET(): Promise<NextResponse<Candidate[]>> {
  return NextResponse.json(getStore());
}

export async function PATCH(req: NextRequest): Promise<NextResponse> {
  const { id, status, nextStep } = (await req.json()) as {
    id: string;
    status?: Candidate['status'];
    nextStep?: NextStep;
  };

  const store = getStore();
  const candidate = store.find((c) => c.id === id);
  if (!candidate) {
    return NextResponse.json({ error: 'Candidate not found' }, { status: 404 });
  }

  if (status) candidate.status = status;
  if (nextStep !== undefined) candidate.nextStep = nextStep;

  return NextResponse.json(candidate);
}

export async function DELETE(req: NextRequest): Promise<NextResponse> {
  const id = new URL(req.url).searchParams.get('id');
  const store = getStore();
  const idx = store.findIndex((c) => c.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: 'Candidate not found' }, { status: 404 });
  }
  store.splice(idx, 1);
  return NextResponse.json({ success: true });
}
