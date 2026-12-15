import type { Endpoint, EntityField, Standards } from '../../../shared/contracts/index.js';

// Domain shapes: pure data, no ids for values that only exist inside a contract snapshot.
export type EndpointData = Omit<Endpoint, 'id'>;

export interface EntityData {
  name: string;
  table: string;
  source: 'ddl' | 'mermaid' | 'dbml' | 'manual';
  fields: EntityField[];
}

export interface EntityWithId extends EntityData {
  id: string;
}

export interface ContractSnapshot {
  version: string;
  basePath: string;
  adr: string[];
  endpoints: EndpointData[];
}

export type StandardsRules = Standards;
