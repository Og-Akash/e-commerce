"use client";

import { useLayoutEffect, useState, type SubmitEvent } from "react";
import {
  AddressBlock,
  AddressFields,
  readAddress,
  type AddressErrors,
} from "@/components/checkout/address-fields";
import { Modal } from "@/components/store/modal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  makeDefaultAddress,
  removeAddress,
  saveAddress,
  useAddresses,
  type Address,
  type User,
} from "@/lib/auth";
import { WithUser } from "./account-gate";

export const Addresses = () => (
  <WithUser>{(user) => <Content key={user.email} user={user} />}</WithUser>
);

function Content({ user }: { user: User }) {
  const addresses = useAddresses(user.email);
  /** an address id, "new", or nothing */
  const [editing, setEditing] = useState<string | null>(null);
  const [removing, setRemoving] = useState<Address | null>(null);
  const [errors, setErrors] = useState<AddressErrors>({});
  const [message, setMessage] = useState("");

  useLayoutEffect(
    () => () => {
      setRemoving(null);
      setMessage("");
    },
    [],
  );

  function edit(id: string | null) {
    setEditing(id);
    setErrors({});
    setMessage("");
  }

  function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const id = editing === "new" ? `address-${Date.now()}` : editing!;
    const { address, errors: found } = readAddress(new FormData(form), id);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      form.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus();
      return;
    }
    saveAddress(user.email, address);
    edit(null);
    setMessage("Address saved.");
  }

  return (
    <div className="grid gap-8">
      <h1 className="text-h2">Your addresses</h1>
      {editing === null ? (
        <>
          {addresses.length === 0 ? <p>No address is saved yet.</p> : null}
          <ul className="grid gap-4 sm:grid-cols-2 sm:gap-6">
            {addresses.map((address, index) => (
              <li
                key={address.id}
                className="grid content-between gap-4 rounded-2xl border border-border-strong p-6"
              >
                <div className="grid justify-items-start gap-3">
                  {index === 0 ? <Badge variant="solid">Default</Badge> : null}
                  <AddressBlock address={address} />
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => edit(address.id)}
                    aria-label={`Edit the address on ${address.line1}`}
                  >
                    Edit
                  </Button>
                  {index > 0 ? (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        makeDefaultAddress(user.email, address.id);
                        setMessage("Default address changed.");
                      }}
                    >
                      Make default
                    </Button>
                  ) : null}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setRemoving(address)}
                    aria-label={`Remove the address on ${address.line1}`}
                  >
                    Remove
                  </Button>
                </div>
              </li>
            ))}
          </ul>
          <Button className="justify-self-start" onClick={() => edit("new")}>
            Add an address
          </Button>
        </>
      ) : (
        <form noValidate onSubmit={onSubmit} className="grid max-w-2xl gap-6">
          <h2 className="text-h3">
            {editing === "new" ? "Add an address" : "Edit address"}
          </h2>
          <AddressFields
            defaults={
              addresses.find((address) => address.id === editing) ?? {
                name: user.name,
              }
            }
            errors={errors}
          />
          <div className="flex flex-wrap gap-3">
            <Button type="submit">Save address</Button>
            <Button variant="secondary" onClick={() => edit(null)}>
              Cancel
            </Button>
          </div>
        </form>
      )}
      <p role="status" className="min-h-6 text-small">
        {message}
      </p>
      <Modal
        open={removing !== null}
        onOpenChange={(open) => {
          if (!open) setRemoving(null);
        }}
        title="Remove this address?"
        description={removing ? `${removing.line1}, ${removing.city}` : ""}
      >
        <Button
          variant="destructive"
          size="lg"
          onClick={() => {
            // no `removing!.id`: the React Compiler would read it during render
            if (!removing) return;
            removeAddress(user.email, removing.id);
            setRemoving(null);
            setMessage("Address removed.");
          }}
        >
          Remove address
        </Button>
        <Button variant="secondary" size="lg" onClick={() => setRemoving(null)}>
          Keep address
        </Button>
      </Modal>
    </div>
  );
}
