import type { Request, Response } from 'express';
import type { CreateProjectInput, PaginationQuery } from '../../../shared/contracts/index.js';
import * as projectsService from '../services/projects.service.js';
import { asyncHandler } from '../utils/async-handler.js';

export const createProjectHandler = asyncHandler(async (req: Request, res: Response) => {
  const project = await projectsService.createProject(req.body as CreateProjectInput);
  res.status(201).json({ data: project });
});

export const listProjectsHandler = asyncHandler(async (req: Request, res: Response) => {
  const { page, pageSize } = req.query as unknown as PaginationQuery;
  const result = await projectsService.listProjects(page, pageSize);
  res.json(result);
});

export const getProjectHandler = asyncHandler(async (req: Request, res: Response) => {
  const project = await projectsService.getProject(req.params.id);
  res.json({ data: project });
});

export const deleteProjectHandler = asyncHandler(async (req: Request, res: Response) => {
  await projectsService.deleteProject(req.params.id);
  res.status(204).end();
});
