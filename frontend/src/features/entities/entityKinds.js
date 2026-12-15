

/* ------------------------------------------------------------------ *
 * Vista Entidades: diccionario de entidades y campos reutilizables
 * ------------------------------------------------------------------ */
export const KIND_LABELS = { ddl: 'SQL DDL', mermaid: 'Mermaid', dbml: 'DBML' };

export const KIND_EXAMPLES = {
  ddl: 'CREATE TABLE payments (\n  id UUID PRIMARY KEY,\n  amount DECIMAL(10,2) NOT NULL,\n  currency VARCHAR(3) NOT NULL,\n  order_id INTEGER REFERENCES orders(id),\n  created_at TIMESTAMP NOT NULL\n);',
  mermaid: 'erDiagram\n  PAYMENT {\n    uuid id PK\n    decimal amount\n    string currency\n    int order_id FK\n  }',
  dbml: "Table users {\n  id uuid [pk]\n  full_name varchar [not null]\n  email varchar [not null, note: 'Correo de acceso']\n}",
};
