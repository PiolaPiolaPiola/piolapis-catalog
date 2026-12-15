# Revisión de arquitectura: PiolAPIs Catalog (rama `feat/catalog-core`, 2026-12-14)

## a) Veredicto

1. La base está bien: el dominio es casi puro, las rutas son delgadas, zod valida todas las entradas y el workspace carga un proyecto con 4 consultas.
2. La auditoría promete más de lo que revisa. Paginación, descripciones, ejemplos, catálogo de errores y "presencia de ADR" se configuran, pero ninguna regla los evalúa.
3. Hay tres errores de flujo que un juez puede encontrar en 2 minutos: el primer arranque sin proyectos se queda en "Cargando…", la versión vacía falla en el servidor y la ruta base vacía también.
4. La interfaz dice "Corrección sugerida por Amazon Bedrock" sobre reglas deterministas, y el endpoint de IA no está conectado al frontend.
5. Seguridad: la API pública no tiene autenticación (cualquiera puede borrar proyectos) y `DATABASE_URL`, con su contraseña, va en texto plano en Lambda y CloudFormation. Para un MVP es aceptable si se declara; para un equipo real, no.

## b) Lo que funciona bien

- **Capas**: las rutas validan y delegan (`backend/src/routes/apis.routes.ts:27-40`), los controladores solo hacen un llamado (`controllers/apis.controller.ts:9-53`) y los servicios orquestan. `asyncHandler` (`utils/async-handler.ts:4-9`) y `AppError` (`middleware/error-handler.ts:4-14`) mantienen los errores uniformes.
- **Validación central**: `middleware/validation.ts:10-26`, junto con contratos estrictos para identificadores, rutas, versiones y headers (`shared/contracts/common/formats.schemas.ts:5-19`) y para texto libre sanitizado (`common/security.schemas.ts:31-39`).
- **Sin N+1 en la pantalla principal**: `services/workspace.service.ts:20-48` hace 4 consultas y audita en memoria. `listApis` carga los endpoints en lote (`apis.service.ts:33`).
- **Transacciones donde importan**: `createApi` (`apis.service.ts:90-114`), `importEntities` (`entities.service.ts:23-33`) y `applyFinding` (`audit.service.ts:84,100`). Las migraciones corren cada una en su transacción (`db/migrate.ts:21-30`).
- **TLS a RDS con la CA fijada** (`db/connection.ts:12`). Pool chico para Lambda (`infra/lib/catalog-api-stack.js:55`). IAM de Bedrock limitado a Nova (`catalog-api-stack.js:67-75`). Throttling en API Gateway (`:94-96`).
- **Cuota de IA atómica**, con reserva y liberación (`services/ai-audit.service.ts:27-46`), y mensajes claros cuando se acaba (`:92-99`).
- **Errores 500 genéricos** que no filtran detalles internos (`error-handler.ts:53-60`), con `requestId` en cada respuesta (`app.ts:20-24`).
- **Frontend**: un cliente HTTP único (`frontend/src/api/http.js`), el estado concentrado en `hooks/useCatalog.js` y los textos de la interfaz centralizados en `theme/texts.js`.
- **QA documentada** con casos y resultados (`docs/qa/2026-12-14-validaciones.md`).

## c) Roto o a medio conectar

| # | Severidad | Hallazgo | Evidencia |
|---|---|---|---|
| 1 | **Crítica** | Primer arranque sin proyectos: `workspace` queda en `null` y la pantalla dice "Cargando…" para siempre. `EmptyProject` exige `workspace`. Pasa en cualquier despliegue sin seed. | `hooks/useCatalog.js:139-147`, `App.jsx:71-74` |
| 2 | **Alta** | Los IDs de hallazgo se repiten: `${api.id}:${rule}:${index}`. Si a un endpoint le faltan 2 headers o tiene 2 campos fuera del diccionario, ambos hallazgos comparten ID. Resultado: claves React duplicadas, "Aplicar" corrige siempre el primero e "Ignorar" oculta los dos. | `domain/audit.ts:38,54-63,142-152`; `audit.service.ts:76`; `AuditView.jsx:107` |
| 3 | **Alta** | La versión es obligatoria en el servidor (la regex exige un dígito), pero la interfaz muestra "v1" como placeholder y el servicio tiene fallbacks que nunca se ejecutan (`|| 'v1'`, `requestedVersion || derived`). Contract-First no puede derivar la versión del documento. | `shared/contracts/apis/apis.schemas.ts:222-226`; `apis.service.ts:68`; `contract-parser.ts:77-82`; `NewApiDialog.jsx:77` |
| 4 | **Alta** | La ruta base es obligatoria en Data-First (`routePathField` usa `min(1)`), aunque `normalizeBasePath` y la interfaz la tratan como opcional. Además, en Contract-First se muestra y se ignora. | `apis.schemas.ts:246`; `formats.schemas.ts:47`; `endpoint-builder.ts:25-29`; `NewApiDialog.jsx:87`; `apis.service.ts:66` |
| 5 | **Alta** | El prefijo de los estándares no se usa al construir endpoints: `apiPrefix` fija `/api/`, mientras la auditoría deriva la base de `std.prefix`. Si el equipo cambia el prefijo, todo endpoint Data-First falla STD-URL-01. La lógica está duplicada en el frontend. | `endpoint-builder.ts:20-22`; `audit.ts:27,114`; `frontend/src/lib/endpoints.js:16`; `StandardsView.jsx:77` |
| 6 | **Alta** | Estándares que no se auditan: `pageParam`, `sizeParam`, `defaultSize` y `maxSize` no se usan en ninguna parte del backend. `requireDescriptions` y `requireExamples` solo rellenan textos de relleno al importar ("Campo X de Y"). El catálogo de errores solo llega a la guía. | `rules.ts:9-21`; `entity-parser.ts:143-144`; `exporters.ts` (grep sin usos de `pageParam`) |
| 7 | **Alta** | "ADR" sin ADR: con el placeholder `(sin ADR.md cargado)`, `adrScore` puede llegar a 100 y la insignia "ADR alineado" se activa. Ninguna regla penaliza que falte el ADR. | `apis.service.ts:88`; `audit.ts:188,200` |
| 8 | **Alta** | Etiquetas engañosas de IA: "Corrección sugerida por Amazon Bedrock" y el filtro "Sugerencia IA" muestran todos los hallazgos deterministas. `POST /apis/:id/audit/ai` no tiene llamada en el frontend. | `theme/texts.js:68,73,75`; `AuditView.jsx:21`; `api/catalog.js` (sin `audit/ai`) |
| 9 | Media | El parser de contratos ignora `PATCH`, no resuelve `$ref` (falsos STD-RES-01) y solo lee `x-error-codes` (STD-ERR-01 casi siempre). Tampoco considera `servers`, así que las rutas relativas fallan STD-URL-01. Con contratos reales, el puntaje será bajo por razones falsas. | `contract-parser.ts:7,57-60,66` |
| 10 | Media | Los errores de body-parser (JSON mal formado, cuerpo de más de 1 MB) responden 500 `INTERNAL_ERROR`. El contrato admite 2 MB, pero Express corta en 1 MB. | `error-handler.ts:52-60`; `app.ts:51`; `apis.schemas.ts:236` |
| 11 | Media | `importEntities` reemplaza los `fields` completos con `onConflictDoUpdate` y pisa campos manuales o correcciones ya aplicadas, sin avisar. | `entities.service.ts:28-31` |
| 12 | Media | Actualizaciones perdidas: `applyFinding`, `addField` y `removeField` leen fuera de la transacción y reescriben el JSONB completo, sin control de versión. | `audit.service.ts:74-111`; `entities.service.ts:61-94` |
| 13 | Media | El esquema Drizzle no coincide con el SQL: faltan los únicos `(project_id,name,version)` y `(api_id,method,path)`, `owner` es nullable en SQL y `notNull` en Drizzle, y faltan los índices de 009. `drizzle-kit` generaría migraciones erróneas. | `migrations/002:6,11`, `006:11`, `009`; `schema/apis.ts:11`; `schema/endpoints.ts` |
| 14 | Media | La heurística de dueño del campo cae en `entities[0]` y la búsqueda de campos cruza todas las entidades, con falsos negativos y correcciones aplicadas a la entidad equivocada. | `audit.ts:137-145` |
| 15 | Baja | Código muerto o duplicado: `conflictError` y `conflict` (`apis.service.ts:16`, `audit.service.ts:65`); `previewEndpoint` repite `export.service` (`apis.service.ts:148-179`); `ADR_PLACEHOLDER` repite `DEFAULT_ADR_LINE`, que no se usa (`rules.ts:32`); `sampleFor` y `sampleValue` (`text-utils.ts:16,21`); `emptyDraft`, `ContractSnapshot` y `StandardsRules` sin usos (`endpoint-builder.ts:31`, `types.ts:17,24`); los esquemas de respuesta (`workspaceSchema`, `paginatedSchema`, `apiErrorSchema`) nunca se usan; `ERROR_CATALOG` está redefinido en `StandardsView.jsx:15` y `constants.js` copia `shared` "a mano"; `amplify/functions/api/resource.ts` y las dependencias de `@aws-amplify/backend` quedaron sin uso después de `fbc69a1`; `LOG_LEVEL` y `NODE_ENV` no se usan (`env.ts:7,15`). |
| 16 | Baja | El dominio importa `AppError` del middleware HTTP (`contract-parser.ts:2`, `entity-parser.ts:3`), así que el dominio ya no es puro. |
| 17 | Baja | No hay ninguna prueba, CI ni linter en el repo (146 archivos versionados, ninguno de test). |
| 18 | Baja | La documentación contradice el estado real: el README dice que las migraciones 004-009 están pendientes en RDS (`README.md:52,145`), pero la QA en vivo usa entidades (008). `TASK_1_COMPLETE.md` quedó en la raíz. |

## d) Top 10 mejoras priorizadas

**Ventana de 4 horas antes del cierre:**

| # | Mejora | Horas | Por qué |
|---|---|---|---|
| 1 | Arreglar el primer arranque: si `list.length === 0`, poner un workspace vacío o mostrar el onboarding (`useCatalog.js:143`, `App.jsx:71`) | 0.5 | Es lo primero que ve un juez en un despliegue limpio |
| 2 | IDs únicos de hallazgo: incluir `h.key` o el nombre del campo, por ejemplo `${api.id}:${rule}:${index}:${h.key}` (`audit.ts:38`) | 0.5 | "Aplicar corrección" es la función estrella de la demo |
| 3 | Versión y ruta base opcionales: `version` con `.or(z.literal(''))` y `basePath` aceptando `''` (`apis.schemas.ts:222,246`) | 0.5 | Errores 400 en el flujo feliz |
| 4 | Usar `std.prefix` en `apiPrefix` (backend y frontend) | 0.75 | La regla STD-URL-01 se contradice con la propia app |
| 5 | Etiquetas honestas: "Corrección sugerida" y quitar el filtro "Sugerencia IA", o conectar el botón de IA con su mensaje de cuota | 0.5 | Credibilidad ante jueces de AWS |
| 6 | Responder 400 y 413 a los errores de body-parser (`error-handler.ts`, revisando `error.type`), y subir el límite a 2 MB o bajar el contrato a 1 MB | 0.5 | Errores 500 falsos |
| 7 | README: estado real de las migraciones, una sección "Limitaciones conocidas" y "Sin login (decisión MVP)" | 0.75 | Transparencia |

**Después del hackathon:**

| # | Mejora | Horas | Por qué |
|---|---|---|---|
| 8 | Reglas que faltan: paginación en GET de colección, descripciones y ejemplos, errores del catálogo y ADR ausente; además, reorganizar `audit.ts` como un arreglo de reglas | 8-12 | Cumplir la promesa del producto |
| 9 | Autenticación (Cognito) y autorización por proyecto, secretos en Secrets Manager o IAM auth de RDS, WAF o API key, retención de logs | 10-16 | No se puede exponer a un equipo real sin esto |
| 10 | Pruebas Vitest del dominio (audit, patches, parsers) y supertest de las rutas; CI en GitHub Actions; frontend que importe `shared/contracts` en lugar de copiarlo | 8-10 | El dominio es puro y barato de probar |

## e) Documentación que falta

- `docs/adr/`: no existe ningún ADR, pese a que el producto audita ADRs. Faltan como mínimo: 0001 "Sin login en el MVP", 0002 "Endpoint como JSONB normalizado", 0003 "Express en Lambda dentro de la VPC", 0004 "Auditoría determinista + IA opcional con cuota global".
- `docs/rules.md`: catálogo de reglas (código, qué revisa, peso, severidad, corrección automática) y fórmula del puntaje y niveles (`rules.ts`, `audit.ts:186-189`).
- `docs/api/error-codes.md`: el código lo referencia (`errors.schemas.ts:3`), pero el archivo no existe.
- `docs/data-model.md`: diagrama ER, qué guarda cada JSONB, notas de las migraciones (la 007 es destructiva).
- `docs/deploy.md` y un runbook: orden CDK → migrar → Amplify, variables y cómo rotar la contraseña de la base.
- `SECURITY.md`: modelo de amenazas del MVP y limitaciones conocidas.
- Guía de formatos soportados de importación (DDL, Mermaid, DBML, OpenAPI) y sus límites (200 entidades, 300 campos).

## f) UX: sugerencias con texto concreto

- **Onboarding en 4 pasos** en lugar de "Cargando…": "Bienvenido. 1) Define las reglas de tu equipo · 2) Carga tu modelo de datos (opcional) · 3) Registra tu primera API · 4) Revisa y corrige". Agregar el botón **"Crear mi primer proyecto"**.
- Cambiar el orden del menú: Estándares → Entidades → Catálogo → Auditoría → Exportar (`Sidebar.jsx:9-15`).
- Cambios de texto:

| Actual | Propuesta |
|---|---|
| "Contract-First · OpenAPI" / "Data-First · Endpoints" | "Ya tengo un contrato OpenAPI" / "Lo armo desde mis entidades" |
| "Servicio (contenedor)" | "Datos de la API" |
| "Envoltorio de respuesta" | "Estructura común de toda respuesta" |
| "Madurez" / "Hallazgos" | "Puntaje de calidad" / "Problemas encontrados" |
| "Corrección sugerida por Amazon Bedrock" | "Corrección sugerida" (y "Explicar con IA" solo si responde Bedrock) |
| "Requests" / "Responses" (`texts.js:37-38`) | "Peticiones" / "Respuestas" |
| "Convención de nombres" | "Estilo de nombres de campos (camelCase o snake_case)" |
| "Extraer y normalizar" | "Leer modelo" |
| "ADR.md · Fragmento" | "Decisiones de arquitectura (ADR)" |
| "Path params" / "Query params" | "Parámetros en la ruta" / "Parámetros de búsqueda" |

- Quitar las etiquetas técnicas "Extracción: backend…" y "Persistencia: PostgreSQL (Amazon RDS)" (`EntitiesView.jsx:55-56`).
- Mostrar el código de regla (STD-HDR-02) como texto secundario y destacar un título en lenguaje llano.
- Auditoría: `PAGE_SIZE = 1` (`AuditView.jsx:15`) obliga a paginar hallazgo por hallazgo. Mejor una lista de 10 con "Aplicar todas las de este tipo".
- "Ignorar" se pierde al recargar (`App.jsx:24,38`). Hay que guardarlo o avisar: "Se ocultará hasta que recargues".
- Faltan acciones básicas: editar o borrar un endpoint, editar el ADR y borrar una API o un proyecto. El backend ya tiene `DELETE /apis/:id` (`apis.routes.ts:31`) y `deleteProject` existe en `catalog.js:6` sin interfaz. Hay que confirmarlas con un diálogo: "Esto borra la API y sus N endpoints. No se puede deshacer."
- Al importar entidades que ya existen, avisar: "Payment ya existe. Se reemplazarán sus campos."

## g) Integración con GitHub: requisitos de seguridad

- **GitHub App en lugar de OAuth App o PAT**: permisos finos por repositorio, tokens de instalación de 1 hora y revocación desde GitHub. Permisos mínimos: `contents:read`, más `pull_requests:write` solo si abrirá PRs con correcciones, y `metadata:read`. Nada de `admin` ni de acceso a la organización.
- **Requisito previo: login.** Sin identidad de usuario no se puede asociar una instalación a un proyecto. Cognito, y una tabla `project_members` con el rol de cada usuario.
- **Secretos**: la clave privada de la App y el webhook secret en AWS Secrets Manager con rotación. La Lambda los lee con IAM de mínimo privilegio (`secretsmanager:GetSecretValue` sobre ese ARN). No van en variables de entorno ni en la plantilla de CDK, que hoy es justo el problema de `DATABASE_URL` (`catalog-api-stack.js:52`).
- **Tokens de instalación**: se generan bajo demanda y se guardan solo en memoria. Si hay que persistir algo, que sea el `installation_id`, nunca el token. El token jamás llega al frontend.
- **Webhooks**: verificar `X-Hub-Signature-256` (HMAC-SHA256) con comparación en tiempo constante sobre el cuerpo crudo, antes de `express.json`. Rechazar entregas repetidas por `X-GitHub-Delivery`, validar el evento y el repo contra la instalación, y responder rápido encolando el trabajo en SQS.
- **Logs**: redactar `Authorization`, los tokens y los cuerpos de los webhooks. Hoy `console.error(error)` imprime el objeto completo (`error-handler.ts:53`), y un error de Octokit podría incluir headers.
- **Contenido del repo como no confiable**: los OpenAPI y ADR leídos de GitHub pasan por los mismos límites de tamaño, sanitización y conteo. Si se envían a Bedrock, tratarlos como posible prompt injection.
- **Red**: la Lambda está en subredes sin NAT (`catalog-api-stack.js:78-88`), así que llamar a `api.github.com` requiere NAT o un proxy de salida controlado.

## h) Qué verifiqué y qué no

**Verificado leyendo el código**: todo el backend (`app.ts`, rutas, controladores, servicios, dominio, esquema, migraciones 001-009), `shared/contracts`, la capa de API del frontend, `useCatalog`, `App.jsx`, `AuditView`, `NewApiDialog`, `texts.js`, la infraestructura CDK, `amplify.yml`, `.gitignore`, el README y la QA. También busqué con grep los usos de exports, campos de estándares y llamadas del frontend. Revisé la plantilla sintetizada local (`infra/cdk.out`, que no está versionada): contiene un `DATABASE_URL` `postgres://` con credenciales. No lo copié en este informe.

**No verificado**:
- No ejecuté la app ni el build. Los hallazgos 1, 3 y 4 salen de leer el código, no de reproducirlos.
- La accesibilidad pública y el cifrado del RDS: no está en el IaC (solo se importa su security group en `catalog-api-stack.js:39-42`). Hay que revisarlo en la consola o con `describe-db-instances`.
- Si las subredes son realmente privadas.
- Qué migraciones están aplicadas en RDS.
- Las variables de Amplify.
- Si existe un riesgo de ReDoS en las regex del parser con entradas de 500 KB.
- Leí por encima, sin revisión línea a línea: `StandardsView`, `EntitiesView`, `CatalogView`, `ExportView`, `seed.ts` y el detalle de los parsers Mermaid y DBML.
