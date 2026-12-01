#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/69aecbf32e48afe8761a20a3fd39d771630bbd6b9dbb7dcbfa1067804e95feb0/contract';
import endContract from '../../snapshots/69aecbf32e48afe8761a20a3fd39d771630bbd6b9dbb7dcbfa1067804e95feb0/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
  lit,
  primaryKey,
  rawSql,
  sql,
} from '@prisma/orm-postgres/migration';

const tables = [
  'categories',
  'couriers',
  'delivery_methods',
  'delivery_settings',
  'order_events',
  'order_items',
  'orders',
  'products',
];

/**
 * Written by hand: Prisma 8 doesn't manage table permissions. The project owner
 * chose this on 2026-11-29. Supabase grants `anon` and `authenticated` every
 * permission on a new table in `public`. Row-level security hides the rows but
 * doesn't cover TRUNCATE, so the permissions are removed as well.
 *
 * It needs those two Supabase roles to exist. A later table gets Supabase's
 * default grants again, so its migration needs the same step. If the browser
 * ever needs one of these tables, grant what it needs and add policies.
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

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createSchema({ schema: 'public' }),
      this.createTable({
        schema: 'public',
        table: 'categories',
        columns: [
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('description', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('image_alt', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('image_position', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('image_src', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'couriers',
        columns: [
          col('active', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('contact_name', 'text', {
            notNull: true,
            default: lit(''),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('email', 'text', {
            notNull: true,
            default: lit(''),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('methods', 'text[]', {
            notNull: true,
            codecRef: { codecId: 'pg/text@1', many: true },
          }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('phone', 'text', {
            notNull: true,
            default: lit(''),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('tracking_url', 'text', {
            notNull: true,
            default: lit(''),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression('couriers_has_method_99ce15f9', sql`cardinality(methods) > 0`),
          checkExpression(
            'couriers_methods_check_e5572d30',
            sql`array_remove("methods", NULL) <@ '{"standard","express"}'`,
          ),
          checkExpression(
            'couriers_methods_elem_not_null_329bde27',
            sql`array_position("methods", NULL) IS NULL`,
          ),
          checkExpression(
            'couriers_tracking_https_360a8f5e',
            sql`tracking_url = '' OR tracking_url LIKE 'https://%'`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'delivery_methods',
        columns: [
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('price', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('time', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression('delivery_methods_amount_faabb23d', sql`price >= 0`),
          checkExpression(
            'delivery_methods_id_check_68dc7f4e',
            sql`"id" IN ('standard', 'express')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'delivery_settings',
        columns: [
          col('free_from', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('id', 'int4', { notNull: true, default: lit(1), codecRef: { codecId: 'pg/int4@1' } }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression('delivery_settings_amount_93d2ecb3', sql`free_from >= 0`),
          checkExpression('delivery_settings_single_row_7faf435e', sql`id = 1`),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'order_events',
        columns: [
          col('at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('order_id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('status', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'order_events_status_check_d655d73a',
            sql`"status" IN ('processing', 'shipped', 'delivered', 'cancelled')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'order_items',
        columns: [
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('image_alt', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('image_position', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('image_src', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('order_id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('product_id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('quantity', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('unit_price', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('variant', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression('order_items_amounts_4eccba19', sql`unit_price >= 0 AND quantity > 0`),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'orders',
        columns: [
          col('address_line1', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('address_line2', 'text', {
            notNull: true,
            default: lit(''),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('address_name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('city', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('country', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('courier_id', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('courier_name', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('customer_email', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('customer_name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('delivery_method', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('payment', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('placed_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('postcode', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('region', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('shipping', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('status', 'text', {
            notNull: true,
            default: lit('processing'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('subtotal', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('total', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('tracking_number', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('tracking_url', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'orders_courier_when_shipped_c771ca73',
            sql`(courier_id IS NOT NULL) = (status IN ('shipped', 'delivered'))`,
          ),
          checkExpression(
            'orders_delivery_method_check_333bfa2b',
            sql`"delivery_method" IN ('standard', 'express')`,
          ),
          checkExpression(
            'orders_shipment_complete_1df3f5d3',
            sql`num_nulls(courier_id, courier_name, tracking_number, tracking_url) IN (0, 4)`,
          ),
          checkExpression(
            'orders_status_check_d655d73a',
            sql`"status" IN ('processing', 'shipped', 'delivered', 'cancelled')`,
          ),
          checkExpression(
            'orders_totals_add_up_ef349fdc',
            sql`subtotal >= 0 AND shipping >= 0 AND total = subtotal + shipping`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'products',
        columns: [
          col('category_id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('compare_at', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('description', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('detail', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('image_alt', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('image_position', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('image_src', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('is_new', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('price', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('specs', 'jsonb', { notNull: true, codecRef: { codecId: 'pg/jsonb@1' } }),
          col('status', 'text', {
            notNull: true,
            default: lit('draft'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('stock', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'products_compare_at_higher_9812b56d',
            sql`compare_at IS NULL OR compare_at > price`,
          ),
          checkExpression('products_price_positive_82d504f3', sql`price > 0`),
          checkExpression('products_specs_list_323240d6', sql`jsonb_typeof(specs) = 'array'`),
          checkExpression('products_status_check_ed687163', sql`"status" IN ('active', 'draft')`),
          checkExpression('products_stock_not_negative_fd296d5d', sql`stock >= 0`),
        ],
      }),
      this.addUnique({
        schema: 'public',
        table: 'order_events',
        constraint: 'order_events_order_id_status_key',
        columns: ['order_id', 'status'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'order_items',
        constraint: 'order_items_order_id_product_id_key',
        columns: ['order_id', 'product_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'categories',
        index: 'categories_name_ci_e40b0be1',
        expression: sql`lower(name)`,
        extras: { unique: true },
      }),
      this.createIndex({
        schema: 'public',
        table: 'couriers',
        index: 'couriers_name_ci_e40b0be1',
        expression: sql`lower(name)`,
        extras: { unique: true },
      }),
      this.createIndex({
        schema: 'public',
        table: 'order_events',
        index: 'order_events_order_id_idx_39ad19ad',
        columns: ['order_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'order_items',
        index: 'order_items_order_id_idx_39ad19ad',
        columns: ['order_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'orders',
        index: 'orders_courier_id_idx_8d2a554b',
        columns: ['courier_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'orders',
        index: 'orders_customer_email_idx_6cec50bc',
        columns: ['customer_email'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'orders',
        index: 'orders_placed_at_idx_b1da778c',
        columns: ['placed_at'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'orders',
        index: 'orders_status_placed_at_idx_ecc7f93f',
        columns: ['status', 'placed_at'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'products',
        index: 'products_category_id_idx_da7213d4',
        columns: ['category_id'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'order_events',
        foreignKey: {
          name: 'order_events_order_id_fkey',
          columns: ['order_id'],
          references: { schema: 'public', table: 'orders', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'order_items',
        foreignKey: {
          name: 'order_items_order_id_fkey',
          columns: ['order_id'],
          references: { schema: 'public', table: 'orders', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'orders',
        foreignKey: {
          name: 'orders_courier_id_fkey',
          columns: ['courier_id'],
          references: { schema: 'public', table: 'couriers', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'products',
        foreignKey: {
          name: 'products_category_id_fkey',
          columns: ['category_id'],
          references: { schema: 'public', table: 'categories', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'categories' }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'couriers' }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'delivery_methods' }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'delivery_settings' }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'order_events' }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'order_items' }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'orders' }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'products' }),
      ...tables.map(revokeApiRoles),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
