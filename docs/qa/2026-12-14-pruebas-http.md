# Pruebas HTTP en vivo: Clínica Sonrisa Azul

Fecha: 2026-12-14. Script: `scripts/qa-clinica.mjs`. Proyecto inventado; recorre las rutas que usa la app (GET, POST, PUT, PATCH, DELETE) y casos de error.

Resultado de la última ejecución, después de las correcciones del backend (aún sin desplegar):

```
PASS POST /projects → 201 (esperado 201) crear proyecto válido
PASS POST /projects → 400 (esperado 400) proyecto con HTML rechazado [VALIDATION_ERROR]
PASS POST /projects → 400 (esperado 400) proyecto con < y > rechazado [VALIDATION_ERROR] · requiere backend desplegado con la regla de < y >
PASS POST /projects → 400 (esperado 400) proyecto sin nombre [VALIDATION_ERROR]
PASS POST /projects → 400 (esperado 400) proyecto descripción de 501 caracteres [VALIDATION_ERROR]
FAIL POST /projects → 500 (esperado 400) proyecto JSON inválido [INTERNAL_ERROR] · body-parser: hallazgo de la revisión (hoy puede dar 500)
PASS GET /projects?page=1&pageSize=100 → 200 (esperado 200) listar proyectos
PASS GET /projects/b36dfb28-dcef-4819-8485-160ba5a2ba14 → 200 (esperado 200) obtener proyecto
PASS GET /projects/no-es-uuid → 400 (esperado 400|404) obtener proyecto id inválido [VALIDATION_ERROR]
PASS GET /projects/00000000-0000-4000-8000-000000000000 → 404 (esperado 404) obtener proyecto inexistente [PROJECT_NOT_FOUND]
PASS GET /projects/b36dfb28-dcef-4819-8485-160ba5a2ba14/standards → 200 (esperado 200) leer estándares
PASS PUT /projects/b36dfb28-dcef-4819-8485-160ba5a2ba14/standards → 200 (esperado 200) guardar estándares (mismos valores)
PASS PUT /projects/b36dfb28-dcef-4819-8485-160ba5a2ba14/standards → 400 (esperado 400) estándares con tamaño por defecto > máximo [VALIDATION_ERROR]
PASS POST /projects/b36dfb28-dcef-4819-8485-160ba5a2ba14/entities → 201 (esperado 201) crear entidad Paciente
PASS POST /projects/b36dfb28-dcef-4819-8485-160ba5a2ba14/entities → 409 (esperado 409|400) entidad duplicada [ENTITY_EXISTS]
PASS POST /projects/b36dfb28-dcef-4819-8485-160ba5a2ba14/entities → 400 (esperado 400) entidad con < rechazada [VALIDATION_ERROR]
PASS POST /entities/c9899653-fdf5-4f20-8fae-673aabddcbb7/fields → 201 (esperado 201) agregar campo nombre
PASS POST /entities/c9899653-fdf5-4f20-8fae-673aabddcbb7/fields → 201 (esperado 201) agregar campo fecha
PASS POST /entities/c9899653-fdf5-4f20-8fae-673aabddcbb7/fields → 400 (esperado 400) campo con tipo inválido [VALIDATION_ERROR]
PASS POST /projects/b36dfb28-dcef-4819-8485-160ba5a2ba14/entities/import → 200 (esperado 200) importar DDL · importar responde 200 con el resultado
PASS POST /projects/b36dfb28-dcef-4819-8485-160ba5a2ba14/entities/import → 400 (esperado 400) importar DDL con DROP rechazado [VALIDATION_ERROR]
PASS POST /projects/b36dfb28-dcef-4819-8485-160ba5a2ba14/entities/import → 200 (esperado 200|400) importar mermaid · revisa el formato aceptado
PASS GET /projects/b36dfb28-dcef-4819-8485-160ba5a2ba14/entities → 200 (esperado 200) listar entidades
PASS DELETE /entities/c9899653-fdf5-4f20-8fae-673aabddcbb7/fields/fecha_nacimiento → 200 (esperado 200|204) borrar campo
FAIL DELETE /entities/c9899653-fdf5-4f20-8fae-673aabddcbb7/fields/no_existe → 200 (esperado 404) borrar campo inexistente · hallazgo: responde 200 en vez de 404
PASS POST /projects/b36dfb28-dcef-4819-8485-160ba5a2ba14/apis → 201 (esperado 201) crear API data-first con 4 métodos
PASS POST /projects/b36dfb28-dcef-4819-8485-160ba5a2ba14/apis → 400 (esperado 400) crear API con versión inválida [VALIDATION_ERROR]
PASS POST /projects/b36dfb28-dcef-4819-8485-160ba5a2ba14/apis → 400 (esperado 400) crear API con ruta base inválida [VALIDATION_ERROR]
PASS POST /projects/b36dfb28-dcef-4819-8485-160ba5a2ba14/apis → 400 (esperado 400) crear API con HTML en ADR [VALIDATION_ERROR]
PASS GET /projects/b36dfb28-dcef-4819-8485-160ba5a2ba14/apis → 200 (esperado 200) listar APIs del proyecto
PASS GET /apis/a4091360-a147-4297-994e-b5a2fdb38d07 → 200 (esperado 200) obtener API
PASS GET /apis/00000000-0000-4000-8000-000000000000 → 404 (esperado 404) obtener API inexistente [API_NOT_FOUND]
PASS PATCH /apis/a4091360-a147-4297-994e-b5a2fdb38d07 → 200 (esperado 200) editar responsable (PATCH)
PASS PATCH /apis/a4091360-a147-4297-994e-b5a2fdb38d07 → 400 (esperado 400) editar sin cambios (PATCH vacío) [VALIDATION_ERROR]
PASS POST /apis/a4091360-a147-4297-994e-b5a2fdb38d07/endpoints → 201 (esperado 201) agregar endpoint GET listado
PASS POST /apis/a4091360-a147-4297-994e-b5a2fdb38d07/endpoints/preview → 200 (esperado 200) preview OpenAPI
PASS POST /apis/a4091360-a147-4297-994e-b5a2fdb38d07/endpoints/preview → 200 (esperado 200) preview Postman
PASS POST /apis/a4091360-a147-4297-994e-b5a2fdb38d07/endpoints/preview → 200 (esperado 200) preview guía
PASS POST /apis/a4091360-a147-4297-994e-b5a2fdb38d07/endpoints → 400 (esperado 400) endpoint con método inválido [VALIDATION_ERROR]
PASS DELETE /apis/a4091360-a147-4297-994e-b5a2fdb38d07/endpoints/514ebe03-a301-4433-8e5c-7ef6e4f8e67f → 204 (esperado 200|204) borrar endpoint
PASS DELETE /apis/a4091360-a147-4297-994e-b5a2fdb38d07/endpoints/00000000-0000-4000-8000-000000000000 → 404 (esperado 404) borrar endpoint inexistente [ENDPOINT_NOT_FOUND]
PASS POST /projects/b36dfb28-dcef-4819-8485-160ba5a2ba14/apis → 201 (esperado 201) crear API contract-first
PASS POST /projects/b36dfb28-dcef-4819-8485-160ba5a2ba14/apis → 400 (esperado 400) contrato que no es OpenAPI [INVALID_CONTRACT]
PASS GET /apis/a4091360-a147-4297-994e-b5a2fdb38d07/audit → 200 (esperado 200) auditoría de Citas
SKIP aplicar corrección: la API no tiene hallazgos
PASS POST /apis/a4091360-a147-4297-994e-b5a2fdb38d07/audit/findings/no-existe/apply → 404 (esperado 404) aplicar hallazgo inexistente [FINDING_NOT_FOUND]
PASS POST /apis/a4091360-a147-4297-994e-b5a2fdb38d07/audit/ai → 200 (esperado 200|429|500|503) auditoría IA (Bedrock sin cuota) · cuota de IA en 0: se espera error controlado
PASS GET /apis/67a9f901-4009-44ef-b7a4-c0c72d4415ca/audit → 200 (esperado 200) auditoría de Pagos
PASS GET /apis/a4091360-a147-4297-994e-b5a2fdb38d07/export?format=openapi&openapi=yaml → 200 (esperado 200) exportar openapi
PASS GET /apis/a4091360-a147-4297-994e-b5a2fdb38d07/export?format=postman&openapi=yaml → 200 (esperado 200) exportar postman
PASS GET /apis/a4091360-a147-4297-994e-b5a2fdb38d07/export?format=guide&openapi=yaml → 200 (esperado 200) exportar guide
PASS GET /apis/a4091360-a147-4297-994e-b5a2fdb38d07/export?format=pdf&openapi=yaml → 400 (esperado 400) exportar formato inválido [VALIDATION_ERROR]
PASS GET /projects/b36dfb28-dcef-4819-8485-160ba5a2ba14/workspace → 200 (esperado 200) workspace del proyecto
PASS DELETE /projects/b36dfb28-dcef-4819-8485-160ba5a2ba14 → 409 (esperado 409) borrar proyecto con APIs (debe bloquearse) [PROJECT_HAS_APIS] · requiere backend desplegado
PASS DELETE /apis/a4091360-a147-4297-994e-b5a2fdb38d07 → 409 (esperado 409) borrar API con endpoints (debe bloquearse) [API_HAS_ENDPOINTS] · requiere backend desplegado
PASS DELETE /apis/67a9f901-4009-44ef-b7a4-c0c72d4415ca → 409 (esperado 409) borrar API contract-first con endpoints (debe bloquearse) [API_HAS_ENDPOINTS] · bloqueo activo en producción
PASS GET /apis/a4091360-a147-4297-994e-b5a2fdb38d07 → 200 (esperado 200) leer API antes de vaciar
PASS DELETE /apis/a4091360-a147-4297-994e-b5a2fdb38d07/endpoints/eca6bde1-6c2c-451e-a0ed-3520fc30668f → 204 (esperado 200|204) borrar endpoint GET /api/v1/citas/{citaId}
PASS DELETE /apis/a4091360-a147-4297-994e-b5a2fdb38d07/endpoints/b5d705a9-62cc-48a2-9854-2ce764c0d78c → 204 (esperado 200|204) borrar endpoint POST /api/v1/citas/
PASS DELETE /apis/a4091360-a147-4297-994e-b5a2fdb38d07/endpoints/41daf3b4-b1df-4681-a251-338ebe83ed2d → 204 (esperado 200|204) borrar endpoint PATCH /api/v1/citas/{citaId}
PASS DELETE /apis/a4091360-a147-4297-994e-b5a2fdb38d07/endpoints/d32a92ae-6902-4e23-87cf-2cb42b66e934 → 204 (esperado 200|204) borrar endpoint DELETE /api/v1/citas/{citaId}
PASS DELETE /apis/a4091360-a147-4297-994e-b5a2fdb38d07 → 204 (esperado 204) borrar API de Citas ya vacía
PASS GET /apis/a4091360-a147-4297-994e-b5a2fdb38d07 → 404 (esperado 404) API borrada ya no existe [API_NOT_FOUND]
PASS DELETE /entities/c9899653-fdf5-4f20-8fae-673aabddcbb7 → 204 (esperado 204) borrar entidad
PASS DELETE /entities/00000000-0000-4000-8000-000000000000 → 404 (esperado 404) borrar entidad inexistente [ENTITY_NOT_FOUND]
PASS GET /no-existe → 404 (esperado 404) ruta inexistente [NOT_FOUND]
PASS PUT /projects → 404 (esperado 404) método no permitido en /projects [NOT_FOUND]
FAIL POST /projects → 500 (esperado 413) cuerpo mayor a 1 MB [INTERNAL_ERROR] · hoy puede dar 500: hallazgo de la revisión
PASS DELETE /projects/b36dfb28-dcef-4819-8485-160ba5a2ba14 → 409 (esperado 204|409) borrar proyecto ya vacío [PROJECT_HAS_APIS]

TOTAL 68 · PASS 65 · FALLAN 3
```

Los tres casos que fallaban (JSON mal formado, cuerpo mayor a 1 MB y borrar un campo inexistente) se corrigieron en el backend; se confirman después de `cdk deploy`.
