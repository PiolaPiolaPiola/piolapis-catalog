import { z } from 'zod';

// Content that must never be stored: active HTML or script constructs.
export const DANGEROUS_CONTENT =
  /<\s*\/?\s*(script|iframe|object|embed|svg|img|style|link|meta|form)\b|javascript\s*:|data\s*:\s*text\/html|\bon(error|load|click|mouseover|mouseenter|focus|submit|input|change|pointerdown)\s*=/i;

// SQL that changes or removes data. A DDL import only needs CREATE TABLE and ALTER TABLE.
export const FORBIDDEN_SQL =
  /\b(DROP|TRUNCATE|DELETE\s+FROM|UPDATE\s+\w+\s+SET|INSERT\s+INTO|GRANT|REVOKE|EXEC(UTE)?|xp_cmdshell)\b/i;

const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
// Only real tags (they start with a letter or a slash), so "monto <= 100" is kept.
const HTML_TAGS = /<\/?[A-Za-z][^>]*>|<!--[\s\S]*?-->/g;

// Cleans free text: removes control characters and HTML tags, keeps line breaks.
export function sanitizeText(value: string): string {
  return value.replace(CONTROL_CHARS, '').replace(HTML_TAGS, '').trim();
}

export function hasDangerousContent(value: string): boolean {
  return DANGEROUS_CONTENT.test(value);
}

// Angle brackets have no place in names, labels or descriptions. They are rejected, not stripped,
// so the user sees what was refused instead of a silently changed text.
const ANGLE_BRACKETS = /[<>]/;

// Free-text input: rejects dangerous content and angle brackets, then stores the sanitized value.
export function safeTextField(max: number, label: string, min = 0) {
  return z
    .string()
    .max(max, `${label} es muy largo`)
    .refine((value) => !hasDangerousContent(value), `${label} contiene HTML o scripts, que no se permiten`)
    .refine((value) => !ANGLE_BRACKETS.test(value), `${label} no puede contener los caracteres < ni >`)
    .transform(sanitizeText)
    .refine((value) => value.length >= min, `${label} es obligatorio`);
}
