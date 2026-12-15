// QA en vivo: proyecto inventado "Clínica Sonrisa Azul". Recorre todas las rutas que usa la app
// y casos de error. Cada caso queda en el log con su código HTTP real.
import { writeFileSync } from 'node:fs';
const API = 'https://4z4uligmdi.execute-api.us-east-2.amazonaws.com/prod';
const log = [];
const results = [];
async function call(name, method, path, body, expect, note = '') {
  const init = { method, headers: {} };
  if (body !== undefined) { init.headers['content-type'] = 'application/json'; init.body = typeof body === 'string' ? body : JSON.stringify(body); }
  let status, json, text;
  try {
    const r = await fetch(API + path, init);
    status = r.status; text = await r.text();
    try { json = JSON.parse(text); } catch { json = null; }
  } catch (e) { status = 0; text = String(e); }
  const ok = Array.isArray(expect) ? expect.includes(status) : status === expect;
  const row = { name, method, path, expect, status, ok, note, code: json?.error?.code ?? null };
  results.push(row);
  log.push(`${ok ? 'PASS' : 'FAIL'} ${method} ${path} → ${status} (esperado ${Array.isArray(expect) ? expect.join('|') : expect}) ${name}${json?.error?.code ? ' [' + json.error.code + ']' : ''}${note ? ' · ' + note : ''}`);
  return { status, data: json?.data, error: json?.error };
}
const NIL = '00000000-0000-4000-8000-000000000000';

// ---- Proyectos
const p = await call('crear proyecto válido', 'POST', '/projects', { name: 'Clínica Sonrisa Azul', description: 'Agenda de citas, pacientes y facturación de una clínica dental ficticia.' }, 201);
const P = p.data?.id; if (!P) throw new Error('no se creó el proyecto');
await call('proyecto con HTML rechazado', 'POST', '/projects', { name: '<b>x</b>' }, 400);
await call('proyecto con < y > rechazado', 'POST', '/projects', { name: 'Sonrisa <>>' }, 400, 'requiere backend desplegado con la regla de < y >');
await call('proyecto sin nombre', 'POST', '/projects', { name: '' }, 400);
await call('proyecto descripción de 501 caracteres', 'POST', '/projects', { name: 'Prueba largo', description: 'a'.repeat(501) }, 400);
await call('proyecto JSON inválido', 'POST', '/projects', '{"name":', 400, 'body-parser: hallazgo de la revisión (hoy puede dar 500)');
await call('listar proyectos', 'GET', '/projects?page=1&pageSize=100', undefined, 200);
await call('obtener proyecto', 'GET', `/projects/${P}`, undefined, 200);
await call('obtener proyecto id inválido', 'GET', '/projects/no-es-uuid', undefined, [400, 404]);
await call('obtener proyecto inexistente', 'GET', `/projects/${NIL}`, undefined, 404);

// ---- Estándares
const std = await call('leer estándares', 'GET', `/projects/${P}/standards`, undefined, 200);
await call('guardar estándares (mismos valores)', 'PUT', `/projects/${P}/standards`, std.data, 200);
await call('estándares con tamaño por defecto > máximo', 'PUT', `/projects/${P}/standards`, { ...std.data, defaultSize: 500, maxSize: 100 }, 400);

// ---- Entidades: manual, campos, importación DDL/Mermaid, borrado
const ent = await call('crear entidad Paciente', 'POST', `/projects/${P}/entities`, { name: 'Paciente' }, 201);
const E = ent.data?.id;
await call('entidad duplicada', 'POST', `/projects/${P}/entities`, { name: 'Paciente' }, [409, 400]);
await call('entidad con < rechazada', 'POST', `/projects/${P}/entities`, { name: 'Pac<ie>nte' }, 400);
await call('agregar campo nombre', 'POST', `/entities/${E}/fields`, { name: 'nombre_completo', type: 'string' }, 201);
await call('agregar campo fecha', 'POST', `/entities/${E}/fields`, { name: 'fecha_nacimiento', type: 'date-time' }, 201);
await call('campo con tipo inválido', 'POST', `/entities/${E}/fields`, { name: 'x', type: 'tipo_raro' }, 400);
await call('importar DDL', 'POST', `/projects/${P}/entities/import`, { kind: 'ddl', text: 'CREATE TABLE cita (\n  id uuid PRIMARY KEY,\n  paciente_id uuid NOT NULL,\n  inicio timestamp NOT NULL,\n  motivo varchar(200)\n);' }, 200, 'importar responde 200 con el resultado');
await call('importar DDL con DROP rechazado', 'POST', `/projects/${P}/entities/import`, { kind: 'ddl', text: 'DROP TABLE cita;' }, 400);
await call('importar mermaid', 'POST', `/projects/${P}/entities/import`, { kind: 'mermaid', text: 'erDiagram\n  FACTURA {\n    int id\n    decimal total\n  }' }, [200, 400], 'revisa el formato aceptado');
await call('listar entidades', 'GET', `/projects/${P}/entities`, undefined, 200);
await call('borrar campo', 'DELETE', `/entities/${E}/fields/${encodeURIComponent('fecha_nacimiento')}`, undefined, [200, 204]);
await call('borrar campo inexistente', 'DELETE', `/entities/${E}/fields/no_existe`, undefined, 404, 'hallazgo: responde 200 en vez de 404');

// ---- APIs: data-first (POST), lectura, edición (PATCH), endpoints (POST/DELETE), preview
const draft = (method, path, status, summary) => ({ method, path, summary, status, reqEntity: '', reqFields: [], resEntity: '', resFields: [], pathParams: [], queryParams: [] });
const api = await call('crear API data-first con 4 métodos', 'POST', `/projects/${P}/apis`, {
  mode: 'data', name: 'Citas', version: 'v1', owner: 'Equipo de agenda', protocol: 'REST', basePath: '/citas',
  adr: '# ADR-001\nUsar UUID como identificador.\n# ADR-002\nLas fechas van en ISO 8601.',
  endpoints: [
    { ...draft('GET', '/{citaId}', 200, 'Consultar una cita'), pathParams: [{ name: 'citaId', type: 'uuid', required: true, example: '3f1c2a4e-0000-4000-8000-000000000001' }] },
    { ...draft('POST', '/', 201, 'Crear una cita'), reqEntity: 'Cita', reqFields: ['paciente_id', 'inicio'] },
    { ...draft('PATCH', '/{citaId}', 200, 'Reprogramar una cita'), pathParams: [{ name: 'citaId', type: 'uuid', required: true, example: '3f1c2a4e-0000-4000-8000-000000000001' }], reqFields: ['inicio'] },
    { ...draft('DELETE', '/{citaId}', 204, 'Cancelar una cita'), pathParams: [{ name: 'citaId', type: 'uuid', required: true, example: '3f1c2a4e-0000-4000-8000-000000000001' }] },
  ],
}, 201);
const A = api.data?.id;
await call('crear API con versión inválida', 'POST', `/projects/${P}/apis`, { mode: 'data', name: 'Mala', version: 'abc !!', owner: 'x', protocol: 'REST', basePath: '', adr: '', endpoints: [] }, 400);
await call('crear API con ruta base inválida', 'POST', `/projects/${P}/apis`, { mode: 'data', name: 'Mala', version: 'v1', owner: 'x', protocol: 'REST', basePath: '/a b', adr: '', endpoints: [] }, 400);
await call('crear API con HTML en ADR', 'POST', `/projects/${P}/apis`, { mode: 'data', name: 'Mala', version: 'v1', owner: 'x', protocol: 'REST', basePath: '', adr: '<script>x</script>', endpoints: [] }, 400);
await call('listar APIs del proyecto', 'GET', `/projects/${P}/apis`, undefined, 200);
await call('obtener API', 'GET', `/apis/${A}`, undefined, 200);
await call('obtener API inexistente', 'GET', `/apis/${NIL}`, undefined, 404);
await call('editar responsable (PATCH)', 'PATCH', `/apis/${A}`, { owner: 'Equipo de agenda y pacientes' }, 200);
await call('editar sin cambios (PATCH vacío)', 'PATCH', `/apis/${A}`, {}, 400);
const ep = await call('agregar endpoint GET listado', 'POST', `/apis/${A}/endpoints`, draft('GET', '/', 200, 'Listar citas'), 201);
const EP = ep.data?.endpoints?.find((e) => e.summary === 'Listar citas')?.id;
await call('preview OpenAPI', 'POST', `/apis/${A}/endpoints/preview`, { draft: draft('GET', '/resumen', 200, 'Resumen del día'), format: 'openapi' }, 200);
await call('preview Postman', 'POST', `/apis/${A}/endpoints/preview`, { draft: draft('GET', '/resumen', 200, 'Resumen del día'), format: 'postman' }, 200);
await call('preview guía', 'POST', `/apis/${A}/endpoints/preview`, { draft: draft('GET', '/resumen', 200, 'Resumen del día'), format: 'guide' }, 200);
await call('endpoint con método inválido', 'POST', `/apis/${A}/endpoints`, { ...draft('TRACE', '/x', 200, 'x') }, 400);
if (EP) await call('borrar endpoint', 'DELETE', `/apis/${A}/endpoints/${EP}`, undefined, [200, 204]);
await call('borrar endpoint inexistente', 'DELETE', `/apis/${A}/endpoints/${NIL}`, undefined, 404);

// ---- API contract-first (OpenAPI en JSON)
const oa = { openapi: '3.0.3', info: { title: 'Pagos', version: '1.0.0' }, paths: { '/pagos': { get: { summary: 'Listar pagos', responses: { 200: { description: 'ok' } } }, post: { summary: 'Crear pago', responses: { 201: { description: 'creado' } } } }, '/pagos/{id}': { delete: { summary: 'Anular pago', parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], responses: { 204: { description: 'anulado' } } } } } };
const c = await call('crear API contract-first', 'POST', `/projects/${P}/apis`, { mode: 'contract', name: 'Pagos', version: 'v1', owner: 'Equipo de caja', protocol: 'REST', adr: '', contract: JSON.stringify(oa) }, 201);
const C = c.data?.id;
await call('contrato que no es OpenAPI', 'POST', `/projects/${P}/apis`, { mode: 'contract', name: 'Mala', version: 'v1', owner: 'x', protocol: 'REST', adr: '', contract: 'hola mundo' }, 400);

// ---- Auditoría y correcciones
const aud = await call('auditoría de Citas', 'GET', `/apis/${A}/audit`, undefined, 200);
const f = aud.data?.findings?.[0];
if (f) await call('aplicar primera corrección', 'POST', `/apis/${A}/audit/findings/${encodeURIComponent(f.id)}/apply`, undefined, 200);
else log.push('SKIP aplicar corrección: la API no tiene hallazgos');
await call('aplicar hallazgo inexistente', 'POST', `/apis/${A}/audit/findings/no-existe/apply`, undefined, 404);
await call('auditoría IA (Bedrock sin cuota)', 'POST', `/apis/${A}/audit/ai`, undefined, [200, 429, 500, 503], 'cuota de IA en 0: se espera error controlado');
if (C) await call('auditoría de Pagos', 'GET', `/apis/${C}/audit`, undefined, 200);

// ---- Exportación
for (const fmt of ['openapi', 'postman', 'guide']) {
  await call(`exportar ${fmt}`, 'GET', `/apis/${A}/export?format=${fmt}&openapi=yaml`, undefined, 200);
}
await call('exportar formato inválido', 'GET', `/apis/${A}/export?format=pdf&openapi=yaml`, undefined, 400);

// ---- Workspace (una sola petición por pantalla)
await call('workspace del proyecto', 'GET', `/projects/${P}/workspace`, undefined, 200);

// ---- Borrados con dependencias (primero hijos)
await call('borrar proyecto con APIs (debe bloquearse)', 'DELETE', `/projects/${P}`, undefined, 409, 'requiere backend desplegado');
await call('borrar API con endpoints (debe bloquearse)', 'DELETE', `/apis/${A}`, undefined, 409, 'requiere backend desplegado');
if (C) await call('borrar API contract-first con endpoints (debe bloquearse)', 'DELETE', `/apis/${C}`, undefined, 409, 'bloqueo activo en producción');
const full = await call('leer API antes de vaciar', 'GET', `/apis/${A}`, undefined, 200);
for (const e of full.data?.endpoints ?? []) await call(`borrar endpoint ${e.method} ${e.path || '/'}`, 'DELETE', `/apis/${A}/endpoints/${e.id}`, undefined, [200, 204]);
await call('borrar API de Citas ya vacía', 'DELETE', `/apis/${A}`, undefined, 204);
await call('API borrada ya no existe', 'GET', `/apis/${A}`, undefined, 404);
await call('borrar entidad', 'DELETE', `/entities/${E}`, undefined, 204);
await call('borrar entidad inexistente', 'DELETE', `/entities/${NIL}`, undefined, 404);

// ---- Rutas y métodos no existentes
await call('ruta inexistente', 'GET', '/no-existe', undefined, 404);
await call('método no permitido en /projects', 'PUT', '/projects', { name: 'x' }, 404);
const big = 'a'.repeat(1_200_000);
await call('cuerpo mayor a 1 MB', 'POST', '/projects', `{"name":"${big}"}`, 413, 'hoy puede dar 500: hallazgo de la revisión');

// ---- Cierre: borrar proyecto (solo si ya no tiene hijos)
await call('borrar proyecto ya vacío', 'DELETE', `/projects/${P}`, undefined, [204, 409]);

const ok = results.filter((r) => r.ok).length;
const bad = results.filter((r) => !r.ok);
writeFileSync('qa-clinica-log.txt', log.join('\n') + `\n\nTOTAL ${results.length} · PASS ${ok} · FALLAN ${bad.length}\n`);
writeFileSync('qa-clinica-result.json', JSON.stringify({ project: P, results }, null, 2));
console.log(`TOTAL ${results.length} PASS ${ok} FAIL ${bad.length}`);
console.log(bad.map((r) => `${r.method} ${r.path} → ${r.status} (esperado ${r.expect}) ${r.name}${r.note ? ' · ' + r.note : ''}`).join('\n'));
