import { GoogleGenAI } from '@google/genai';
import { NextRequest, NextResponse } from 'next/server';

import { isVoiceLanguage } from '@/features/avatar/services/voice';
import { sanitizeHistory } from '@/features/avatar/services/wealth-context';
import { formatINR } from '@/lib/format';
import { getCustomerRecord, getPersona, resolveCustomerId } from '@/services/customer-data';
import { buildGoalPlan } from '@/services/goal-engine';
import { assignRm, escalationTriggersFor } from '@/services/rm-escalation';
import { buildFinancialProfile } from '@/services/wealth-engine';

/**
 * Module 6 — generates the RM handoff briefing: customer snapshot,
 * conversation summary, and talking points. The briefing is an internal
 * document, so it is always written in English; the customer's preferred
 * conversation language is noted for the RM.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const customerId = resolveCustomerId(typeof body.customerId === 'string' ? body.customerId : undefined);
    const record = getCustomerRecord(customerId);
    if (!record) {
      return NextResponse.json({ error: 'Customer not found.' }, { status: 404 });
    }

    const language =
      typeof body.language === 'string' && isVoiceLanguage(body.language) ? body.language : 'en-IN';

    const profile = buildFinancialProfile(record, getPersona(customerId));
    const goalPlan = buildGoalPlan(profile);
    const rm = assignRm(profile);
    const activeTriggers = escalationTriggersFor(profile, goalPlan).filter((trigger) => trigger.active);

    const history = sanitizeHistory(body.history);
    const conversation =
      history.length > 0
        ? history.map((turn) => `${turn.role === 'nexora' ? 'Nexora' : 'Customer'}: ${turn.text}`).join('\n')
        : '(No advisory conversation yet — customer requested a direct RM connect.)';

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'Gemini API key is missing.' }, { status: 500 });
    }

    const prompt = `You are Nexora, the AI Wealth Companion of IDBI Wealth Hub, preparing a handoff briefing for ${rm.name} (${rm.title}).

Customer: ${profile.displayName}, age ${profile.customer.age}, ${profile.customer.riskProfile} risk profile${profile.isHni ? ', Private Client (HNI)' : ''}.
Preferred conversation language: ${language === 'hi-IN' ? 'Hindi' : 'English'}.
Net worth ${formatINR(profile.metrics.netWorth)} · income ${formatINR(profile.metrics.monthlyIncome)}/month · surplus ${formatINR(profile.metrics.monthlySurplus)}/month · debt ratio ${profile.metrics.debtRatioPct.toFixed(1)}% · health score ${profile.metrics.healthScore}/${profile.metrics.healthMax}.
Primary goal: ${goalPlan.title} — target ${formatINR(goalPlan.targetCorpus)} by ${goalPlan.targetYear}, probability ${goalPlan.probabilityPct}% (${goalPlan.status}).
Escalation triggers: ${activeTriggers.length > 0 ? activeTriggers.map((t) => t.label).join('; ') : 'customer-initiated'}.

Conversation so far:
${conversation}

Write the briefing in English as plain text with exactly these three labelled sections, each 2-3 short lines:
SNAPSHOT — who the customer is financially, in banker's shorthand.
CONVERSATION — what the customer asked and cares about, including emotional cues.
NEXT STEPS — the 2-3 concrete items the RM should open with.
No markdown symbols, no greetings, under 170 words total.`;

    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        temperature: 0.4,
        maxOutputTokens: 512,
        thinkingConfig: { thinkingBudget: 0 },
      },
    });

    const briefing = response.text?.trim();
    if (!briefing) {
      return NextResponse.json({ error: 'Empty response from Gemini.' }, { status: 502 });
    }

    return NextResponse.json({ briefing, rm });
  } catch (error) {
    console.error('Escalation route error:', error);
    return NextResponse.json({ error: 'Unable to prepare the RM briefing.' }, { status: 500 });
  }
}
