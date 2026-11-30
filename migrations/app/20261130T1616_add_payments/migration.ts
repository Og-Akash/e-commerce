#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/ecc47886ac9017023df8b094ff0f2220ed5cda1c1df6d46c172061bdd99d71eb/contract';
import startContract from '../../snapshots/ecc47886ac9017023df8b094ff0f2220ed5cda1c1df6d46c172061bdd99d71eb/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/fb400b0e62ecd494b395d58ee4ddf5697c08cd98b7063eefc21a9b39534d02d5/contract';
import endContract from '../../snapshots/fb400b0e62ecd494b395d58ee4ddf5697c08cd98b7063eefc21a9b39534d02d5/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, lit, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'orders',
        column: col('customer_phone', 'text', {
          notNull: true,
          default: lit(''),
          codecRef: { codecId: 'pg/text@1' },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'orders',
        column: col('payment_expires_at', 'timestamptz(3)', {
          codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'orders',
        column: col('payment_ref', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'orders',
        column: col('payment_status', 'text', {
          notNull: true,
          default: lit('pending'),
          codecRef: { codecId: 'pg/text@1' },
        }),
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'orders',
        constraint: 'orders_payment_status_check_89e90d2e',
        expression: sql`"payment_status" IN ('pending', 'paid', 'failed', 'refund_due', 'refunded')`,
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'orders',
        constraint: 'orders_shipped_only_if_paid_7a2d52c1',
        expression: sql`status NOT IN ('shipped', 'delivered') OR payment_status = 'paid'`,
      }),
      this.createIndex({
        schema: 'public',
        table: 'orders',
        index: 'orders_payment_status_payment_expires_at_idx_dfb83631',
        columns: ['payment_status', 'payment_expires_at'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
