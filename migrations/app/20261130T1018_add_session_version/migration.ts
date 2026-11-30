#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/131b813f7bb02b3b7bb63edea7b945499d82f2e10dd81440a11f61e8bfa21fd6/contract';
import startContract from '../../snapshots/131b813f7bb02b3b7bb63edea7b945499d82f2e10dd81440a11f61e8bfa21fd6/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/ecc47886ac9017023df8b094ff0f2220ed5cda1c1df6d46c172061bdd99d71eb/contract';
import endContract from '../../snapshots/ecc47886ac9017023df8b094ff0f2220ed5cda1c1df6d46c172061bdd99d71eb/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, lit } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'users',
        column: col('session_version', 'int4', {
          notNull: true,
          default: lit(0),
          codecRef: { codecId: 'pg/int4@1' },
        }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
