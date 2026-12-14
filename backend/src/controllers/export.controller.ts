import type { Request, Response } from 'express';
import * as exportService from '../services/export.service.js';
import { asyncHandler } from '../utils/async-handler.js';

export const exportOpenApiHandler = asyncHandler(async (req: Request, res: Response) => {
  const doc = await exportService.getOpenApiDocument(req.params.apiId);
  const extension = doc.json ? 'json' : 'yaml';
  res.setHeader('Content-Type', doc.json ? 'application/json; charset=utf-8' : 'text/yaml; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${doc.name}-${doc.version}.openapi.${extension}"`);
  res.send(doc.content);
});

export const exportPostmanHandler = asyncHandler(async (req: Request, res: Response) => {
  const collection = await exportService.buildPostmanCollection(req.params.apiId);
  res.setHeader('Content-Disposition', `attachment; filename="${collection.info.name.replace(/\s+/g, '-')}.postman_collection.json"`);
  res.json(collection);
});
