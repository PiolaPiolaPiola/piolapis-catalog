import { defineFunction } from '@aws-amplify/backend';

// Express API. The handler wraps the same app used locally (backend/src/app.ts).
export const api = defineFunction({
  name: 'catalog-api',
  entry: './handler.ts',
  runtime: 22,
  timeoutSeconds: 30,
  memoryMB: 512,
});
