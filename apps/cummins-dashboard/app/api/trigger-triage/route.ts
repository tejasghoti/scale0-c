import { NextRequest, NextResponse } from 'next/server';

const TRIAGE_URL = process.env.TRIAGE_API_URL || 'http://localhost:8000';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const test = body.test || 'code-edit-k8s';

    const endpoints: Record<string, string> = {
      'code-edit-k8s': '/edge-test/code-edit-k8s',
      'code-edit-app': '/edge-test/code-edit-app',
      'dos-block': '/edge-test/dos-block',
      'sde-redirect': '/edge-test/sde-redirect',
      'duplicate-alert': '/edge-test/duplicate-alert',
    };

    const path = endpoints[test] || '/edge-test/code-edit-k8s';
    const res = await fetch(`${TRIAGE_URL}${path}`, { method: 'POST' });
    const data = await res.json();

    if (!res.ok) {
      return NextResponse.json(
        { success: false, error: data.detail || 'Triage API error' },
        { status: res.status }
      );
    }

    return NextResponse.json({ success: true, test, triage: data });
  } catch (error) {
    console.error('trigger-triage proxy error:', error);
    return NextResponse.json(
      {
        success: false,
        error:
          'Could not reach triage API at ' +
          TRIAGE_URL +
          '. Start the pipeline: npm run pipeline',
      },
      { status: 503 }
    );
  }
}
