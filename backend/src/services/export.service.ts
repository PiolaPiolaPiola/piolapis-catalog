import { AppError } from '../middleware/error-handler.js';
import type { ExportDocument, ExportQuery } from '../../../shared/contracts/index.js';
import { buildGuide, buildOpenApi, buildPostman, toYaml } from '../domain/exporters.js';
import { loadApi, loadStandards, contractOf } from './context.js';

// File-name slug: "Payments API" → "payments-api".
function slugOf(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export async function exportApi(apiId: string, query: ExportQuery): Promise<ExportDocument> {
  const { row, endpoints } = await loadApi(apiId);
  const api = { name: row.name, version: row.version, endpoints: contractOf(endpoints) };
  const base = `${slugOf(row.name)}-${row.version}`;

  if (query.format === 'postman') {
    return {
      content: JSON.stringify(buildPostman(api), null, 2),
      filename: `${base}.postman_collection.json`,
      mime: 'application/json',
      label: 'postman_collection.json',
    };
  }
  if (query.format === 'openapi') {
    const doc = buildOpenApi(api);
    if (query.openapi === 'json') {
      return {
        content: JSON.stringify(doc, null, 2),
        filename: `${base}.openapi.json`,
        mime: 'application/json',
        label: 'openapi.json',
      };
    }
    return {
      content: toYaml(doc),
      filename: `${base}.openapi.yaml`,
      mime: 'text/yaml',
      label: 'openapi.yaml',
    };
  }
  if (query.format === 'guide') {
    const std = await loadStandards(row.projectId);
    return {
      content: buildGuide(api, std),
      filename: `${base}-guia.md`,
      mime: 'text/markdown',
      label: 'guia-integracion.md',
    };
  }
  throw new AppError('INVALID_FORMAT', 'Formato de exportación no soportado.', 400);
}
