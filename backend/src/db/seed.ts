// Demo data from the mockup. Run explicitly with `npm run db:seed -w backend`; never at startup.
import { eq } from 'drizzle-orm';
import { db, pool } from './connection.js';
import { projects, projectsApis, projectsEndpoints, projectStandards, entities } from './schema/index.js';
import type { EntityField, FieldType } from '../../../shared/contracts/index.js';
import { DEFAULT_STANDARDS } from '../domain/standards-defaults.js';
import { ep } from '../domain/endpoint-defaults.js';
import type { EndpointData } from '../domain/types.js';

const fld = (
  name: string,
  type: FieldType,
  extra: Partial<Pick<EntityField, 'required' | 'pk' | 'fk' | 'description' | 'example'>> = {}
): EntityField => ({
  name,
  type,
  required: extra.required ?? false,
  pk: extra.pk ?? false,
  fk: extra.fk ?? null,
  description: extra.description ?? '',
  example: extra.example ?? '',
} as EntityField);

const PAYMENTS_ADR = [
  '# ADR-004: Contrato de respuesta envolvente',
  'Estado: aceptado · Fecha: 2026-03-14',
  '',
  '## Decisión',
  'Toda respuesta usa el sobre { success, data, meta, errors }.',
  'Los errores de negocio se devuelven en errors[] con su código.',
  '',
  '## Trazabilidad',
  'Toda petición de escritura propaga el header X-Correlation-ID.',
  'Crear un pago responde 201 con el recurso creado en data.',
  'Cancelar un pago responde 204 sin cuerpo.',
  'Los reembolsos se identifican por su propio recurso, no por el pago.',
];

const USERS_ADR = [
  '# ADR-002: Contrato de usuarios v2',
  'Estado: aceptado · Fecha: 2026-05-02',
  '',
  '## Decisión',
  'Toda respuesta usa el sobre { success, data, meta, errors }.',
  'Los campos usan camelCase y fechas en ISO-8601.',
  '',
  '## Trazabilidad',
  'Toda petición de escritura propaga el header X-Correlation-ID.',
  'Crear un usuario responde 201 con el recurso creado en data.',
  'Desactivar un usuario responde 204 sin cuerpo.',
];

const PAYMENT_ENDPOINTS: EndpointData[] = [
  ep('GET', '/api/v1/payments', 'Listar pagos'),
  ep('POST', '/api/v1/payments', 'Crear pago', { headers: ['Authorization'], status: 200, body: { amount: 1250.5, currency: 'MXN', orderId: '0b7c1e2a-7f3d-4b8e-9a51-2c6d8e1f4a90' } }),
  ep('GET', '/api/v1/payments/{paymentId}', 'Obtener pago'),
  ep('PUT', '/api/v1/payments/{paymentId}', 'Actualizar pago', { envelope: [], errorCodes: ['PAYMENT_NOT_FOUND'], body: { status: 'CAPTURED' } }),
  ep('DELETE', '/api/v1/payments/{paymentId}', 'Cancelar pago', { status: 200, errorCodes: ['PAYMENT_NOT_FOUND'] }),
  ep('POST', '/api/v1/payments/{paymentId}/refunds', 'Reembolsar pago', { status: 201, nestedCreate: true, errorCodes: ['PAYMENT_DECLINED'], body: { amount: 400 } }),
];

const USER_ENDPOINTS: EndpointData[] = [
  ep('GET', '/api/v2/users', 'Listar usuarios'),
  ep('POST', '/api/v2/users', 'Crear usuario', { status: 201, body: { fullName: 'Ana Ruiz', email: 'ana.ruiz@example.com' } }),
  ep('GET', '/api/v2/users/{userId}', 'Obtener usuario', { errorCodes: ['NOT_FOUND'] }),
  ep('PUT', '/api/v2/users/{userId}', 'Actualizar usuario', { errorCodes: ['VALIDATION_ERROR'], body: { fullName: 'Ana R. Ruiz' } }),
  ep('DELETE', '/api/v2/users/{userId}', 'Desactivar usuario', { status: 204, errorCodes: ['NOT_FOUND'] }),
];

const SEEDS = [
  {
    name: 'Pagos Legacy',
    description: 'Pagos heredados con hallazgos pendientes de estandarizar.',
    api: { name: 'Payments API', version: 'v1', owner: 'Equipo Pagos', basePath: '/', adr: PAYMENTS_ADR, endpoints: PAYMENT_ENDPOINTS },
    entity: {
      name: 'Payment', table: 'payments', source: 'ddl' as const,
      fields: [
        fld('id', 'uuid', { required: true, pk: true }),
        fld('amount', 'decimal', { required: true }),
        fld('currency', 'string', { required: true }),
        fld('order_id', 'integer', { required: true, fk: 'orders' }),
        fld('status', 'string'),
      ],
    },
  },
  {
    name: 'Core Usuarios v2',
    description: 'Core de usuarios, ya estandarizado.',
    api: { name: 'Users Core API', version: 'v2', owner: 'Equipo Plataforma', basePath: '/', adr: USERS_ADR, endpoints: USER_ENDPOINTS },
    entity: {
      name: 'User', table: 'users', source: 'ddl' as const,
      fields: [
        fld('id', 'uuid', { required: true, pk: true, description: 'Identificador del usuario.', example: '0b7c1e2a-7f3d-4b8e-9a51-2c6d8e1f4a90' }),
        fld('fullName', 'string', { required: true, description: 'Nombre completo.', example: 'Ana Ruiz' }),
        fld('email', 'string', { required: true, description: 'Correo de acceso.', example: 'ana.ruiz@example.com' }),
        fld('createdAt', 'date-time', { required: true, description: 'Fecha de alta en ISO-8601.', example: '2026-11-10T20:00:00Z' }),
      ],
    },
  },
];

async function seed(): Promise<void> {
  for (const s of SEEDS) {
    const [existing] = await db.select({ id: projects.id }).from(projects).where(eq(projects.name, s.name)).limit(1);
    if (existing) {
      console.log(`↷ ${s.name} ya existe, se omite`);
      continue;
    }
    await db.transaction(async (tx) => {
      const [project] = await tx
        .insert(projects)
        .values({ name: s.name, description: s.description })
        .returning({ id: projects.id });
      await tx.insert(projectStandards).values({ projectId: project.id, config: DEFAULT_STANDARDS });
      const [api] = await tx
        .insert(projectsApis)
        .values({ projectId: project.id, name: s.api.name, version: s.api.version, owner: s.api.owner, basePath: s.api.basePath, adr: s.api.adr })
        .returning({ id: projectsApis.id });
      await tx.insert(projectsEndpoints).values(s.api.endpoints.map((contract, position) => ({
        apiId: api.id,
        method: contract.method,
        path: contract.path,
        summary: contract.summary,
        contract,
        position,
      })));
      await tx.insert(entities).values({
        projectId: project.id,
        name: s.entity.name,
        tableName: s.entity.table,
        source: s.entity.source,
        fields: s.entity.fields,
      });
    });
    console.log(`✅ ${s.name} creado`);
  }
}

seed()
  .catch((error: unknown) => {
    console.error('❌ Seed falló', error);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
