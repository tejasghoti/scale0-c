import { NextRequest, NextResponse } from 'next/server';

const TRIAGE_URL = process.env.TRIAGE_API_URL || 'http://localhost:8000';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const res = await fetch(`${TRIAGE_URL}/incident/${id}`);
    const data = await res.json();
    if (!res.ok) {
      return NextResponse.json({ success: false, error: data }, { status: res.status });
    }
    return NextResponse.json({ success: true, data });
  } catch {
    return NextResponse.json(
      { success: false, error: 'Triage API unavailable' },
      { status: 503 }
    );
  }
}
