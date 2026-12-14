import { sql, eq } from 'drizzle-orm';
import { BedrockRuntimeClient, ConverseCommand } from '@aws-sdk/client-bedrock-runtime';
import { z } from 'zod';
import { db } from '../db/connection.js';
import { aiUsage } from '../db/schema/index.js';
import { getEnv } from '../config/env.js';
import { AppError } from '../middleware/error-handler.js';
import { auditApi } from './audit.service.js';
import { aiSuggestionSchema, type AiAuditResult, type AuditFinding } from '../../../shared/contracts/index.js';

const MAX_FINDINGS = 30;

const bedrock = new BedrockRuntimeClient({ region: getEnv().AWS_REGION });

const responseSchema = z.object({ suggestions: z.array(aiSuggestionSchema) });

const SYSTEM_PROMPT = [
  'Eres un revisor de contratos de API REST.',
  'Recibes hallazgos de auditoría contra un estándar interno.',
  'Para cada hallazgo, explica en español por qué incumple el estándar y propón una corrección breve en OpenAPI 3.',
  'Responde solo con JSON válido con la forma {"suggestions":[{"findingId":"...","explanation":"...","fix":"..."}]}.',
  'No agregues texto fuera del JSON.',
].join(' ');

const todayUtc = (): string => new Date().toISOString().slice(0, 10);

// Global daily counter (the app has no login). Reserves one call before calling Bedrock.
async function reserveCall(limit: number): Promise<number> {
  const day = todayUtc();
  const [row] = await db
    .insert(aiUsage)
    .values({ day, count: 1 })
    .onConflictDoUpdate({ target: aiUsage.day, set: { count: sql`${aiUsage.count} + 1` } })
    .returning({ count: aiUsage.count });
  if (row.count > limit) {
    await releaseCall();
    throw new AppError(
      'AI_LIMIT_REACHED',
      'Se alcanzó el límite diario de consultas con IA. Intenta mañana.',
      429
    );
  }
  return limit - row.count;
}

async function releaseCall(): Promise<void> {
  await db
    .update(aiUsage)
    .set({ count: sql`${aiUsage.count} - 1` })
    .where(eq(aiUsage.day, todayUtc()));
}

function extractJson(text: string): unknown {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start === -1 || end === -1) {
    throw new AppError('AI_INVALID_RESPONSE', 'La IA no devolvió un resultado válido.', 502);
  }
  try {
    return JSON.parse(text.slice(start, end + 1));
  } catch {
    throw new AppError('AI_INVALID_RESPONSE', 'La IA no devolvió un resultado válido.', 502);
  }
}

function compactFindings(findings: AuditFinding[]): string {
  return JSON.stringify(
    findings.map((f) => ({ findingId: f.id, rule: f.rule, method: f.method, path: f.path, title: f.title, detail: f.detail }))
  );
}

export async function suggestFixes(apiId: string): Promise<AiAuditResult> {
  const env = getEnv();
  const audit = await auditApi(apiId);
  const selected = audit.findings.slice(0, MAX_FINDINGS);
  if (selected.length === 0) {
    return { model: env.BEDROCK_MODEL_ID, remainingToday: env.AI_DAILY_LIMIT, suggestions: [] };
  }

  const remaining = await reserveCall(env.AI_DAILY_LIMIT);

  let text = '';
  try {
    const result = await bedrock.send(
      new ConverseCommand({
        modelId: env.BEDROCK_MODEL_ID,
        system: [{ text: SYSTEM_PROMPT }],
        messages: [{ role: 'user', content: [{ text: `Hallazgos:\n${compactFindings(selected)}` }] }],
        inferenceConfig: { maxTokens: 1200, temperature: 0.2 },
      })
    );
    text = result.output?.message?.content?.[0]?.text ?? '';
  } catch (error) {
    await releaseCall();
    console.error('Bedrock call failed', error);
    const name = error instanceof Error ? error.name : '';
    if (name === 'ThrottlingException') {
      throw new AppError(
        'AI_QUOTA_EXCEEDED',
        'Amazon Bedrock no tiene cuota de tokens disponible en esta cuenta (us-east-2). Solicita un aumento en Service Quotas o intenta más tarde.',
        503
      );
    }
    throw new AppError('AI_UNAVAILABLE', 'El servicio de IA no respondió. Intenta de nuevo.', 502);
  }

  const parsed = responseSchema.safeParse(extractJson(text));
  if (!parsed.success) {
    throw new AppError('AI_INVALID_RESPONSE', 'La IA no devolvió un resultado válido.', 502);
  }

  return { model: env.BEDROCK_MODEL_ID, remainingToday: remaining, suggestions: parsed.data.suggestions };
}
