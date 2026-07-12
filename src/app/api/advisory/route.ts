/**
 * POST /api/advisory
 *
 * Thin orchestrator — validates the request, builds the WealthContext,
 * and delegates all AI inference to the gateway. No provider logic here.
 *
 * Flow:
 *   Request → buildWealthContext() → getAdvisoryResponse() → Response
 */

import { NextRequest, NextResponse } from 'next/server';

import { getAdvisoryResponse } from '@/services/ai/gateway';
import { buildWealthContext } from '@/services/ai/wealth-context';

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Record<string, unknown>;

    // Build and validate the wealth context (returns typed error if invalid)
    const result = buildWealthContext(body);
    if (result.error) {
      return NextResponse.json({ error: result.error.message }, { status: result.error.status });
    }

    // Delegate to the AI gateway — provider selection happens inside
    const response = await getAdvisoryResponse(result.context);

    return NextResponse.json({
      answer: response.answer,
      provider: response.provider,
      latencyMs: response.latencyMs,
      ...(response.modelId ? { modelId: response.modelId } : {}),
    });
  } catch (error) {
    const message =
      error instanceof Error && error.message.includes('All AI providers')
        ? 'All AI providers are currently unavailable. Please try again shortly.'
        : 'Unable to generate advisory response.';

    console.error('[Advisory Route] Unhandled error:', (error as Error).message?.slice(0, 200));

    return NextResponse.json({ error: message }, { status: 503 });
  }
}
