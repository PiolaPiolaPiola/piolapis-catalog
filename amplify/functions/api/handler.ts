import serverless from 'serverless-http';
import { createApp } from '../../../backend/src/app.js';

// Created once per Lambda container and reused between invocations.
const app = createApp();

export const handler = serverless(app);
