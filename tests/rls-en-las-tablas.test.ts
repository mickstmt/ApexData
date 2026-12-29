import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Una tabla sin RLS queda abierta a la API REST de Supabase. Ya pasó dos veces.
const carpeta = join(__dirname, '..', 'prisma', 'migrations');
const sql = readdirSync(carpeta, { withFileTypes: true })
  .filter((entrada) => entrada.isDirectory())
  .map((entrada) => readFileSync(join(carpeta, entrada.name, 'migration.sql'), 'utf8'))
  .join('\n');
const esquema = readFileSync(join(__dirname, '..', 'prisma', 'schema.prisma'), 'utf8');

describe('row level security', () => {
  it('todas las tablas del esquema lo tienen activado', () => {
    const tablas = [...esquema.matchAll(/@@map\("([^"]+)"\)/g)].map((m) => m[1]);
    const sinRls = tablas.filter((t) => !sql.includes(`ALTER TABLE "${t}" ENABLE ROW LEVEL SECURITY`));

    expect(tablas.length).toBe([...esquema.matchAll(/^model /gm)].length);
    expect(sinRls).toEqual([]);
  });
});
