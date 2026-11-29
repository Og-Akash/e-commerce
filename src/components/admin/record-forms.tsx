"use client";

import { CircleAlert } from "lucide-react";
import {
  saveCategory,
  saveCourier,
  saveDeliverySettings,
  saveProduct,
} from "@/app/admin/actions/catalogue";
import { SelectField, TextAreaField, TextField } from "@/components/ui/field";
import type {
  AdminCategory,
  AdminProduct,
  Courier,
  DeliverySettings,
} from "@/lib/admin/types";
import type { Photo } from "@/data/store";
import { CheckboxField, PhotoFields, RecordForm } from "./form-parts";

const pair = "grid gap-6 sm:grid-cols-2";
const amount = (minor: number | undefined) =>
  minor === undefined ? "" : (minor / 100).toFixed(2);

function ProductForm({
  product,
  categories,
  photos,
}: {
  product?: AdminProduct;
  categories: Pick<AdminCategory, "id" | "name">[];
  photos: Photo[];
}) {
  return (
    <RecordForm
      action={saveProduct.bind(null, product?.id ?? null)}
      submitLabel={product ? "Save product" : "Add product"}
      cancelHref="/admin/products"
      revision={JSON.stringify(product)}
    >
      {(errors) => (
        <>
          <TextField
            label="Product name"
            name="name"
            defaultValue={product?.name}
            error={errors.name}
          />
          <div className={pair}>
            <SelectField
              label="Category"
              name="categoryId"
              defaultValue={product?.categoryId ?? ""}
              error={errors.categoryId}
            >
              <option value="">Choose a category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </SelectField>
            <TextField
              label="Short detail"
              name="detail"
              defaultValue={product?.detail}
              description="Shown under the name in the shop."
              error={errors.detail}
            />
          </div>
          <TextAreaField
            label="Description"
            name="description"
            defaultValue={product?.description}
            error={errors.description}
          />
          <div className={pair}>
            <TextField
              label="Price in USD"
              name="price"
              inputMode="decimal"
              defaultValue={amount(product?.price)}
              error={errors.price}
            />
            <TextField
              label="Earlier price in USD (optional)"
              name="compareAt"
              inputMode="decimal"
              defaultValue={amount(product?.compareAt)}
              description="Set this to show the product as reduced."
              error={errors.compareAt}
            />
          </div>
          <div className={pair}>
            <TextField
              label="Units in stock"
              name="stock"
              inputMode="numeric"
              defaultValue={String(product?.stock ?? 0)}
              error={errors.stock}
            />
            <SelectField
              label="Status"
              name="status"
              defaultValue={product?.status ?? "draft"}
              description="Only active products are meant for the shop."
            >
              <option value="draft">Draft</option>
              <option value="active">Active</option>
            </SelectField>
          </div>
          <CheckboxField
            label="Mark as new"
            name="isNew"
            defaultChecked={product?.isNew}
          />
          <PhotoFields photos={photos} current={product?.image} errors={errors} />
          <TextAreaField
            label="Specifications (optional)"
            name="specs"
            rows={4}
            defaultValue={product?.specs
              .map((spec) => `${spec.term}: ${spec.value}`)
              .join("\n")}
            description="One on each line, written as Name: value."
            error={errors.specs}
          />
        </>
      )}
    </RecordForm>
  );
}

function CategoryForm({
  category,
  photos,
}: {
  category?: AdminCategory;
  photos: Photo[];
}) {
  return (
    <RecordForm
      action={saveCategory.bind(null, category?.id ?? null)}
      submitLabel={category ? "Save category" : "Add category"}
      cancelHref="/admin/categories"
      revision={JSON.stringify(category)}
    >
      {(errors) => (
        <>
          <TextField
            label="Category name"
            name="name"
            defaultValue={category?.name}
            error={errors.name}
          />
          <TextField
            label="Short description"
            name="description"
            defaultValue={category?.description}
            error={errors.description}
          />
          <PhotoFields photos={photos} current={category?.image} errors={errors} />
        </>
      )}
    </RecordForm>
  );
}

function CourierForm({ courier }: { courier?: Courier }) {
  return (
    <RecordForm
      action={saveCourier.bind(null, courier?.id ?? null)}
      submitLabel={courier ? "Save courier" : "Add courier"}
      cancelHref="/admin/couriers"
      revision={JSON.stringify(courier)}
    >
      {(errors) => (
        <>
          <TextField
            label="Courier name"
            name="name"
            defaultValue={courier?.name}
            error={errors.name}
          />
          <div className={pair}>
            <TextField
              label="Contact name (optional)"
              name="contactName"
              defaultValue={courier?.contactName}
              error={errors.contactName}
            />
            <TextField
              label="Phone (optional)"
              name="phone"
              type="tel"
              defaultValue={courier?.phone}
              error={errors.phone}
            />
          </div>
          <TextField
            label="Email (optional)"
            name="email"
            type="email"
            defaultValue={courier?.email}
            error={errors.email}
          />
          <TextField
            label="Tracking link (optional)"
            name="trackingUrl"
            type="url"
            defaultValue={courier?.trackingUrl}
            description="For example https://courier.example/track?number={tracking}"
            error={errors.trackingUrl}
          />
          <fieldset className="grid">
            <legend className="text-small font-medium">Delivery methods</legend>
            {(
              [
                ["standard", "Standard delivery"],
                ["express", "Express delivery"],
              ] as const
            ).map(([id, label]) => (
              <CheckboxField
                key={id}
                label={label}
                name="methods"
                value={id}
                defaultChecked={courier?.methods.includes(id)}
              />
            ))}
            {errors.methods ? (
              <p className="flex items-start gap-2 text-small font-medium text-destructive">
                <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
                {errors.methods}
              </p>
            ) : null}
          </fieldset>
          <CheckboxField
            label="Active: can be chosen when shipping"
            name="active"
            defaultChecked={courier?.active ?? true}
          />
        </>
      )}
    </RecordForm>
  );
}

function DeliveryForm({ settings }: { settings: DeliverySettings }) {
  return (
    <RecordForm
      action={saveDeliverySettings}
      submitLabel="Save delivery settings"
      revision={JSON.stringify(settings)}
    >
      {(errors) => (
        <>
          <TextField
            label="Free standard delivery from, in USD"
            name="freeFrom"
            inputMode="decimal"
            defaultValue={amount(settings.freeFrom)}
            error={errors.freeFrom}
            className="sm:max-w-80"
          />
          {settings.methods.map((method) => (
            <fieldset key={method.id} className={pair}>
              <legend className="sr-only">{method.name}</legend>
              <TextField
                label={`${method.name} price in USD`}
                name={`${method.id}Price`}
                inputMode="decimal"
                defaultValue={amount(method.price)}
                error={errors[`${method.id}Price`]}
              />
              <TextField
                label={`${method.name} time`}
                name={`${method.id}Time`}
                defaultValue={method.time}
                error={errors[`${method.id}Time`]}
              />
            </fieldset>
          ))}
        </>
      )}
    </RecordForm>
  );
}

export { ProductForm, CategoryForm, CourierForm, DeliveryForm };
