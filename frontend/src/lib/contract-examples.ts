// Builds readable examples (cURL and response) from stored OpenAPI fragments.

type Json = unknown;

interface SchemaLike {
  type?: string;
  properties?: Record<string, SchemaLike>;
  items?: SchemaLike;
  example?: Json;
  enum?: Json[];
  format?: string;
  $ref?: string;
}

// Produces a sample value for a schema. Keeps it short: one level of arrays, no recursion.
export function sampleFromSchema(schema: SchemaLike | undefined, depth = 0): Json {
  if (!schema) return {};
  if (schema.example !== undefined) return schema.example;
  if (schema.enum && schema.enum.length > 0) return schema.enum[0];
  if (schema.$ref || depth > 4) return {};
  switch (schema.type) {
    case 'object': {
      const entries = Object.entries(schema.properties ?? {});
      return Object.fromEntries(entries.map(([key, value]) => [key, sampleFromSchema(value, depth + 1)]));
    }
    case 'array':
      return [sampleFromSchema(schema.items, depth + 1)];
    case 'integer':
    case 'number':
      return 0;
    case 'boolean':
      return false;
    case 'string':
      return schema.format === 'date-time' ? '2026-01-01T00:00:00Z' : 'string';
    default:
      return {};
  }
}

interface ResponseLike {
  description?: string;
  content?: Record<string, { schema?: SchemaLike; example?: Json }>;
}

export function firstSuccessResponse(responses: Record<string, unknown>): { code: string; body: Json } | null {
  const code = Object.keys(responses).find((c) => c.startsWith('2'));
  if (!code) return null;
  const response = responses[code] as ResponseLike | undefined;
  const json = response?.content?.['application/json'];
  if (!json) return { code, body: null };
  return { code, body: json.example ?? sampleFromSchema(json.schema) };
}

interface ParamLike {
  name?: string;
  in?: string;
}

export function headerParams(parameters: unknown[]): string[] {
  return (parameters as ParamLike[]).filter((p) => p.in === 'header' && p.name).map((p) => p.name as string);
}

export function buildCurl(method: string, basePath: string, path: string, parameters: unknown[], hasBody: boolean): string {
  const base = basePath === '/' ? '' : basePath;
  const lines = [`curl -X ${method} "https://api.example.com${base}${path}"`];
  for (const header of headerParams(parameters)) {
    const value = header.toLowerCase() === 'authorization' ? 'Bearer $TOKEN' : '$(uuidgen)';
    lines.push(`  -H "${header}: ${value}"`);
  }
  if (hasBody) {
    lines.push('  -H "Content-Type: application/json"');
    lines.push("  -d '{}'");
  }
  return lines.join(' \\\n');
}
