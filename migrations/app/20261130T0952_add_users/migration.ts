#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/131b813f7bb02b3b7bb63edea7b945499d82f2e10dd81440a11f61e8bfa21fd6/contract';
import endContract from '../../snapshots/131b813f7bb02b3b7bb63edea7b945499d82f2e10dd81440a11f61e8bfa21fd6/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/69aecbf32e48afe8761a20a3fd39d771630bbd6b9dbb7dcbfa1067804e95feb0/contract';
import startContract from '../../snapshots/69aecbf32e48afe8761a20a3fd39d771630bbd6b9dbb7dcbfa1067804e95feb0/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, checkExpression, col, fn, lit, primaryKey, rawSql, sql } from '@prisma/orm-postgres/migration';

/**
 * Written by hand, as in the first migration: Supabase grants `anon` and
 * `authenticated` every permission on a new table in `public`, and this one holds
 * password hashes. It needs those two Supabase roles to exist.
 */
function revokeApiRoles(table: string) {
  const noGrants = `SELECT NOT EXISTS (
    SELECT 1 FROM pg_class c
    CROSS JOIN LATERAL aclexplode(c.relacl) a
    JOIN pg_roles r ON r.oid = a.grantee
    WHERE c.oid = 'public.${table}'::regclass
      AND r.rolname IN ('anon', 'authenticated')
  ) AS "result"`;
  return rawSql({
    id: `revoke.public.${table}.apiRoles`,
    label: `Remove anon and authenticated permissions on "${table}"`,
    operationClass: 'widening',
    target: {
      id: 'postgres',
      details: { schema: 'public', objectType: 'table', name: table },
    },
    precheck: [
      {
        description: `check "${table}" exists`,
        sql: `SELECT to_regclass('public.${table}') IS NOT NULL AS "result"`,
      },
    ],
    execute: [
      {
        description: `revoke all on "${table}"`,
        sql: `REVOKE ALL PRIVILEGES ON TABLE "public"."${table}" FROM anon, authenticated`,
      },
    ],
    postcheck: [
      { description: `verify no grants remain on "${table}"`, sql: noGrants },
    ],
  });
}

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'users',
        columns: [
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('email', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('email_verified', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'uuid', {
            notNull: true,
            default: fn(sql`gen_random_uuid()`),
            codecRef: { codecId: 'pg/uuid@1' },
          }),
          col('image', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('name', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('password_hash', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('role', 'text', {
            notNull: true,
            default: lit('customer'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression('users_email_lower_case_9b410a78', sql`email = lower(email)`),
          checkExpression('users_role_check_b66bc0f0', sql`"role" IN ('customer', 'admin')`),
        ],
      }),
      this.addColumn({
        schema: 'public',
        table: 'orders',
        column: col('user_id', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
      }),
      this.addUnique({
        schema: 'public',
        table: 'users',
        constraint: 'users_email_key',
        columns: ['email'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'orders',
        index: 'orders_user_id_idx_6c952402',
        columns: ['user_id'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'orders',
        foreignKey: {
          name: 'orders_user_id_fkey',
          columns: ['user_id'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'users' }),
      revokeApiRoles('users'),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
