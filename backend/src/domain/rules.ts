// Rule catalog: each finding subtracts its weight from the score (never below 0).
export interface RuleMeta {
  severity: 'error' | 'warning';
  weight: number;
  adr: boolean;
  name: string;
}

export const RULE_META: Record<string, RuleMeta> = {
  'STD-HDR-02': { severity: 'error', weight: 12, adr: true, name: 'Header obligatorio' },
  'STD-RES-01': { severity: 'error', weight: 12, adr: true, name: 'Sobre de respuesta' },
  'STD-RES-03': { severity: 'error', weight: 12, adr: true, name: 'Código de creación' },
  'STD-RES-04': { severity: 'warning', weight: 2, adr: true, name: 'Código de estado' },
  'STD-ERR-01': { severity: 'warning', weight: 4, adr: false, name: 'Errores documentados' },
  'STD-URL-04': { severity: 'error', weight: 16, adr: true, name: 'Recurso anidado' },
  'STD-URL-01': { severity: 'error', weight: 6, adr: false, name: 'Prefijo de ruta' },
  'STD-FLD-01': { severity: 'warning', weight: 2, adr: false, name: 'Convención de campos' },
  'STD-PAG-01': { severity: 'warning', weight: 2, adr: false, name: 'Paginación en listados' },
  'ENT-FLD-01': { severity: 'warning', weight: 2, adr: false, name: 'Campo fuera del diccionario' },
  'ENT-NAM-01': { severity: 'warning', weight: 2, adr: false, name: 'Nombre distinto a la entidad' },
  'ENT-TYP-01': { severity: 'error', weight: 8, adr: false, name: 'Tipo incompatible con la entidad' },
};

// Keywords that locate the ADR line backing each rule.
export const ADR_KEYWORDS: Record<string, RegExp> = {
  'STD-HDR-02': /correlation|correlaci/i,
  'STD-RES-01': /sobre|envoltorio/i,
  'STD-RES-03': /201|crea/i,
  'STD-RES-04': /204|cancel|elimin|desactiv/i,
  'STD-URL-04': /reembolso|recurso propio/i,
};

export const DEFAULT_ADR_LINE = '(sin ADR.md cargado)';

// Score levels shown as "Nivel N" and the PiolaInspector mascot.
export function scoreLevel(score: number): number {
  if (score >= 90) return 3;
  if (score >= 70) return 2;
  if (score >= 40) return 1;
  return 0;
}
