import { SelectField, TextField } from "@/components/ui/field";
import { countries } from "@/data/store";
import type { Address } from "@/lib/auth";

export type AddressErrors = Partial<Record<keyof Address, string>>;

const required: [Exclude<keyof Address, "id">, string][] = [
  ["name", "Write the recipient’s full name."],
  ["line1", "Write the street address."],
  ["city", "Write the town or city."],
  ["region", "Write the state, province or region."],
  ["postcode", "Write the postcode or ZIP code."],
];

/** Reads the address inputs of a form. `errors` is empty when all is well. */
export function readAddress(data: FormData, id: string) {
  const read = (key: string) => String(data.get(key) ?? "").trim();
  const address: Address = {
    id,
    name: read("name"),
    line1: read("line1"),
    line2: read("line2"),
    city: read("city"),
    region: read("region"),
    postcode: read("postcode"),
    country: read("country"),
  };
  const errors: AddressErrors = {};
  for (const [key, message] of required) {
    if (!address[key]) errors[key] = message;
  }
  return { address, errors };
}

/** Two columns from 640px. Put it inside a form. */
export function AddressFields({
  defaults,
  errors,
}: {
  defaults?: Partial<Address>;
  errors: AddressErrors;
}) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <TextField
        label="Full name"
        name="name"
        autoComplete="name"
        defaultValue={defaults?.name}
        error={errors.name}
        className="sm:col-span-2"
      />
      <TextField
        label="Street address"
        name="line1"
        autoComplete="address-line1"
        defaultValue={defaults?.line1}
        error={errors.line1}
        className="sm:col-span-2"
      />
      <TextField
        label="Flat, floor or building (optional)"
        name="line2"
        autoComplete="address-line2"
        defaultValue={defaults?.line2}
        className="sm:col-span-2"
      />
      <TextField
        label="Town or city"
        name="city"
        autoComplete="address-level2"
        defaultValue={defaults?.city}
        error={errors.city}
      />
      <TextField
        label="State or region"
        name="region"
        autoComplete="address-level1"
        defaultValue={defaults?.region}
        error={errors.region}
      />
      <TextField
        label="Postcode or ZIP code"
        name="postcode"
        autoComplete="postal-code"
        defaultValue={defaults?.postcode}
        error={errors.postcode}
      />
      <SelectField
        label="Country"
        name="country"
        autoComplete="country-name"
        defaultValue={defaults?.country ?? countries[0]}
      >
        {countries.map((country) => (
          <option key={country}>{country}</option>
        ))}
      </SelectField>
    </div>
  );
}

export function AddressBlock({ address }: { address: Address }) {
  return (
    <address className="not-italic">
      {address.name}
      <br />
      {address.line1}
      {address.line2 ? `, ${address.line2}` : ""}
      <br />
      {address.city}, {address.region} {address.postcode}
      <br />
      {address.country}
    </address>
  );
}
