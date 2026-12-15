# QA de validaciones: 2026-12-14

Prueba manual contra el API en vivo (`https://4z4uligmdi.execute-api.us-east-2.amazonaws.com/prod`).
Todos los datos de prueba llevan prefijo `QA` y viven en el proyecto `QA-Validaciones-2026-12-14`.

## Línea base (antes de las reglas de formato)

Resultado: **8 de 21 pasaron**. Los 13 casos inválidos se guardaron.

| Caso | Entrada | Esperado | Obtenido |
|---|---|---|---|
| Entidad válida | `QA_cliente` | aceptar | 201 ✅ |
| Entidad con HTML | `<script>x</script>` | rechazar | 201 ❌ |
| Entidad con espacios y `;` | `QA tabla; DROP` | rechazar | 201 ❌ |
| Entidad que empieza con número | `1QA` | rechazar | 201 ❌ |
| Campo válido | `qa_correo` | aceptar | 201 ✅ |
| Campo con símbolos | `qa correo!@#` | rechazar | 201 ❌ |
| API versión válida | `v1.0.0` | aceptar | 201 ✅ |
| API versión basura | `abc !!` | rechazar | 201 ❌ |
| API basePath sin `/` | `sin-slash` | rechazar | 201 ❌ |
| API basePath con espacio | `/a b` | rechazar | 201 ❌ |
| Endpoint path válido | `/clientes/{id}` | aceptar | 201 ✅ |
| Endpoint path sin `/` | `clientes` | rechazar | 201 ❌ |
| Endpoint path con `<script>` | `/<script>` | rechazar | 201 ❌ |
| Estándares válidos | (defaults) | aceptar | 200 ✅ |
| Estándares `pageParam` con espacio | `pa ge!` | rechazar | 200 ❌ |
| Estándares default > máximo | 50 > 10 | rechazar | 200 ❌ |
| Estándares header inválido | `Bad Header:` | rechazar | 200 ❌ |
| Estándares código de error minúsculas | `bad code` | rechazar | 200 ❌ |
| Importar DDL > 500 KB | 720 KB | rechazar | 400 ✅ |
| Importar DDL vacío | espacios | rechazar | 400 ✅ |
| Importar texto que no es DDL | `hola mundo` | rechazar | 422 ✅ |

Los registros de prueba creados en esta línea base quedaron en el proyecto `QA-Validaciones-2026-12-14`.
Los que se guardaron con datos inválidos son `QA tabla; DROP`, `<script>x</script>`, `1QA`, `qa correo!@#`, `abc !!`, `sin-slash`, `/a b` y `/<script>`. Hay que borrarlos desde la app o con `DELETE`.

## Verificación de reglas (local, mismos casos)

Ejecutado con `esbuild` sobre `shared/contracts` y `DEFAULT_STANDARDS`:
**19 de 19 casos como se esperaba.** Los defaults del seed siguen siendo válidos.

## Importador (local)

| Caso | Resultado |
|---|---|
| Tabla válida + tabla `1x` | Se importa la válida; `1x` se omite y queda en el log |
| 201 tablas | 422 `IMPORT_TOO_LARGE` |
| Tabla con 301 campos | 422 `IMPORT_TOO_LARGE` |
| Solo tabla `1x` | 422 `NO_ENTITIES_FOUND` |

Pendiente de verificar en vivo: repetir el sondeo (`scratchpad/qa-validation.mjs`) después de desplegar el backend.

## Resultados en vivo (backend con sanitización desplegado)

Sondeo de seguridad (`qa-security.mjs`): **11 de 12 pasaron**.

| Caso | Resultado |
|---|---|
| Proyecto con `<script>` | 400 rechazado |
| Proyecto con `javascript:` | 400 rechazado |
| Descripción con `<b>` y `monto <= 100` | 201, guardada como `Prueba negrita monto <= 100` |
| API con `<img onerror>` en el nombre | 400 rechazado |
| API con nombre normal | 201 |
| Resumen de endpoint con `<iframe>` | 400 rechazado |
| Resumen de endpoint con `Monto <= 100` | 201, guardado como `Monto <= 100` (verificado en la API) |
| DDL con `DROP TABLE` | 400 rechazado |
| DDL con `DELETE FROM` | 400 rechazado |
| DDL con comentario `-- drop it later` | 200 aceptado |
| DBML con `<script>` en nota | 400 rechazado |
| DBML con `<b>` en nota | 200, nota guardada sin `<b>` |

El caso que figura como `FAIL` ("endpoint resumen con <=") está aceptado y guardado bien. Mi prueba esperaba el resumen en la respuesta de creación, y el API devuelve la API completa. Es un error del sondeo, no del API.

Sondeo de validación (`qa-validation.mjs`): **17 de 21 pasaron** en la segunda corrida.
Los 4 `FAIL` son `409` por registros que ya existían de la corrida anterior (`ENTITY_EXISTS`, `FIELD_EXISTS`, `DUPLICATE`, `DUPLICATE_ENDPOINT`). Los casos inválidos (13) siguen rechazados con 400.

Datos de prueba creados en vivo: proyectos `QA-Validaciones-2026-12-14` y `QA-Seguridad-2026-12-14`, y las APIs `QA-api-seguridad` y `QA-api-ok`. Hay que borrarlos desde la app o con `DELETE` cuando termines la demo.
