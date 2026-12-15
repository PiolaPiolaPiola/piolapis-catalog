# Propuesta: integración con GitHub

Estado: **propuesta, fuera del alcance del MVP y de la hackathon.** Se documenta para una etapa posterior.

## Qué haría

Leer los contratos OpenAPI y los ADR directamente desde un repositorio, en lugar de pegarlos a mano. Al cambiar el repositorio, la auditoría se recalcula.

## Requisitos previos

1. **Autenticación de usuarios.** Sin identidad no se puede asociar una instalación de GitHub a un proyecto. Propuesta: Amazon Cognito, con una tabla `project_members` que guarde el rol de cada usuario por proyecto.
2. **Autorización por proyecto.** Solo los miembros del proyecto pueden conectar, leer o borrar.

## Diseño propuesto

- **GitHub App, no OAuth App ni token personal.** Permisos finos por repositorio, tokens de instalación de una hora y revocación desde GitHub.
  - Permisos mínimos: `contents: read` y `metadata: read`.
  - `pull_requests: write` solo si algún día se abren PR con correcciones.
  - Nada de `administration` ni acceso a la organización.
- **Secretos en AWS Secrets Manager.** La clave privada de la App y el secreto del webhook se guardan allí, con rotación. La Lambda los lee con un permiso de mínimo privilegio sobre ese ARN. No van en variables de entorno ni en la plantilla de CDK.
- **Tokens de instalación.** Se piden bajo demanda y viven solo en memoria. Si hace falta persistir algo, que sea el `installation_id`, nunca el token. El token no llega al frontend.
- **Webhooks.**
  - Verificar `X-Hub-Signature-256` (HMAC-SHA256) con comparación en tiempo constante, sobre el cuerpo crudo y antes de parsear el JSON.
  - Rechazar entregas repetidas usando `X-GitHub-Delivery`.
  - Validar el evento y que el repositorio pertenezca a la instalación.
  - Responder rápido y encolar el trabajo en SQS.
- **Logs sin secretos.** Redactar `Authorization`, tokens y cuerpos de webhooks. El manejador de errores hoy imprime el objeto de error completo; eso habría que cambiarlo antes.
- **Contenido del repositorio como no confiable.** Los OpenAPI y ADR leídos de GitHub pasan por los mismos límites de tamaño, sanitización y conteo que las importaciones manuales. Si se envían a un modelo de IA, tratarlos como posible inyección de instrucciones.

## Infraestructura

- La Lambda está en subredes privadas **sin NAT**, así que no puede llamar a `api.github.com`. Hace falta un NAT Gateway o un proxy de salida controlado. Eso tiene costo y debe aprobarse.

## Riesgos abiertos

- Un repositorio grande puede tardar en leerse: hace falta procesamiento asíncrono y límites por instalación.
- Hay que decidir qué pasa con los hallazgos cuando cambia el contrato y el usuario ya los ignoró.
