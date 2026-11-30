"use client";

import { CircleAlert, FlaskConical, Lock } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useLayoutEffect,
  useState,
  type ReactNode,
  type SubmitEvent,
} from "react";
import { startCheckout } from "@/app/actions/checkout";
import { ChoiceCards } from "@/components/store/choice-cards";
import { EmptyState } from "@/components/store/empty-state";
import { OrderItems } from "@/components/store/order-items";
import { OrderSummary } from "@/components/store/order-summary";
import { PageLoading } from "@/components/store/page-shell";
import { Button, buttonVariants } from "@/components/ui/button";
import { SelectField, TextField } from "@/components/ui/field";
import { useStoreData } from "@/components/shell/store-data";
import {
  saveAddress,
  useAddresses,
  useAuthReady,
  useUser,
  type User,
} from "@/lib/auth";
import { openCashfree } from "@/lib/cashfree-checkout";
import { shippingCost, useCart, type ShippingId } from "@/lib/cart";
import { normalisePhone, PHONE_ERROR } from "@/lib/checkout";
import { isEmail, normaliseEmail } from "@/lib/credentials";
import { formatMoney } from "@/lib/money";
import { pendingPayment } from "@/lib/orders";
import { useHydrated } from "@/lib/persisted";
import {
  AddressFields,
  readAddress,
  type AddressErrors,
} from "./address-fields";
import { PendingNotice, useReturnFromBack } from "./pending-notice";

/** Whether payment can be taken, decided on the server. */
export type PaymentSetup = "sandbox" | "production" | null;

export function Checkout({ payments }: { payments: PaymentSetup }) {
  const hydrated = useHydrated();
  const ready = useAuthReady();
  const user = useUser();
  if (!hydrated || !ready) return <PageLoading label="Loading checkout" />;
  // a different shopper gets a fresh form
  return (
    <CheckoutForm
      key={user?.email ?? "guest"}
      user={user}
      payments={payments}
    />
  );
}

type Errors = AddressErrors & { email?: string; phone?: string };

function CheckoutForm({
  user,
  payments,
}: {
  user: User | null;
  payments: PaymentSetup;
}) {
  const router = useRouter();
  const { items, subtotal } = useCart();
  const { shipping } = useStoreData();
  const saved = useAddresses(user?.email);

  const [savedId, setSavedId] = useState(saved[0]?.id ?? "new");
  const [delivery, setDelivery] = useState<ShippingId>("standard");
  const [errors, setErrors] = useState<Errors>({});
  const [failure, setFailure] = useState("");
  const [processing, setProcessing] = useState(false);
  // set once the order exists, while the browser leaves for Cashfree
  const [leaving, setLeaving] = useState(false);

  // Next.js hides pages rather than unmounting them
  useLayoutEffect(
    () => () => {
      setProcessing(false);
      setLeaving(false);
      setErrors({});
      setFailure("");
    },
    [],
  );

  useReturnFromBack(
    useCallback(() => {
      setLeaving(false);
      setProcessing(false);
      // stock has changed since this page was drawn
      router.refresh();
    }, [router]),
  );

  // before the empty check: holding the last unit empties the cart for a moment
  if (leaving) return <PageLoading label="Opening Cashfree to pay" />;

  if (items.length === 0) {
    return (
      <div className="grid gap-6">
        <PendingNotice />
        <EmptyState
          title="There is nothing to check out"
          action={
            <Link href="/shop" className={buttonVariants()}>
              Shop the collection
            </Link>
          }
        >
          Add a product to your cart first.
        </EmptyState>
      </div>
    );
  }

  const cost = shippingCost(shipping, delivery, subtotal);
  const total = subtotal + cost;
  const selectedAddress = saved.find((address) => address.id === savedId);

  async function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (processing || !payments) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const email = normaliseEmail(user?.email ?? String(data.get("email")));
    const phone = String(data.get("phone") ?? "");
    const { address, errors: addressErrors } = readAddress(data, savedId);
    const next: Errors = {
      ...(isEmail(email)
        ? {}
        : { email: "Write an email address with an @." }),
      ...(normalisePhone(phone) ? {} : { phone: PHONE_ERROR }),
      ...addressErrors,
    };

    function show(found: Errors) {
      setErrors(found);
      // the first failed field in page order
      [...form.querySelectorAll<HTMLInputElement>("[name]")]
        .find((input) => input.name in found)
        ?.focus();
    }

    setFailure("");
    if (Object.keys(next).length > 0) return show(next);
    setErrors({});
    setProcessing(true);

    try {
      // the server reads prices itself; the total is only compared
      const result = await startCheckout({
        email,
        phone,
        address,
        delivery,
        lines: items.map(({ id, quantity }) => ({ id, quantity })),
        expectedTotal: total,
        previous: pendingPayment.get(),
      });
      if (!result.ok) {
        setProcessing(false);
        setFailure(result.message ?? "");
        if (result.errors) show(result.errors);
        return;
      }
      // the cart is kept until the payment is confirmed
      pendingPayment.set({ orderId: result.orderId, key: result.key });
      if (user && saved.length === 0) {
        saveAddress(user.email, {
          ...address,
          id: `address-${result.orderId}`,
        });
      }
      setLeaving(true);
      try {
        await openCashfree(result.session, result.mode);
      } catch {
        // the order page offers to try again or cancel
        router.push(
          `/order-confirmation?order=${result.orderId}&key=${result.key}`,
        );
      }
    } catch {
      setProcessing(false);
      setLeaving(false);
      setFailure("That didn’t go through. Check your connection and try again.");
    }
  }

  return (
    <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-6">
      <form noValidate onSubmit={onSubmit} className="grid gap-12 lg:pr-12">
        <PendingNotice />
        {payments === "sandbox" ? (
          <p className="flex items-start gap-3 rounded-xl border border-border-strong p-4">
            <FlaskConical aria-hidden className="mt-1 size-5 shrink-0" />
            <span>
              <strong className="font-medium">Test payments.</strong> No money is
              taken and nothing is sent. Use Cashfree’s test details, never a
              real card.
            </span>
          </p>
        ) : null}

        <Step title="Contact">
          {user ? (
            <p>
              Signed in as <span className="font-medium">{user.email}</span>
            </p>
          ) : (
            <div className="grid gap-3">
              <TextField
                label="Email"
                name="email"
                type="email"
                autoComplete="email"
                error={errors.email}
              />
              <p className="text-small">
                Have an account?{" "}
                <Link
                  href="/login?next=/checkout"
                  className="underline underline-offset-4"
                >
                  Sign in
                </Link>
                , or carry on as a guest.
              </p>
            </div>
          )}
          <TextField
            label="Mobile number"
            name="phone"
            type="tel"
            autoComplete="tel"
            description="The payment service and the courier need it."
            error={errors.phone}
          />
        </Step>

        <Step title="Delivery address">
          {saved.length > 0 ? (
            <SelectField
              label="Saved address"
              value={savedId}
              onChange={(event) => {
                setSavedId(event.target.value);
                setErrors({});
              }}
            >
              {saved.map((address) => (
                <option key={address.id} value={address.id}>
                  {address.name}, {address.line1}, {address.city}
                </option>
              ))}
              <option value="new">Use a new address</option>
            </SelectField>
          ) : null}
          {/* remounts so another saved address replaces what was typed */}
          <AddressFields
            key={savedId}
            defaults={selectedAddress ?? { name: user?.name }}
            errors={errors}
          />
        </Step>

        <Step title="Delivery method">
          <ChoiceCards
            label="Delivery method"
            value={delivery}
            onValueChange={setDelivery}
            choices={shipping.methods.map((option) => {
              const price = shippingCost(shipping, option.id, subtotal);
              return {
                value: option.id,
                label: option.name,
                description: option.time,
                aside: price === 0 ? "Free" : formatMoney(price),
              };
            })}
          />
        </Step>

        <Step title="Payment">
          <p className="flex items-start gap-3">
            <Lock aria-hidden className="mt-1 size-5 shrink-0" />
            You pay on Cashfree’s secure page, by UPI, card, net banking or
            wallet. This site never sees your card or bank details.
          </p>
        </Step>

        <div className="grid gap-3">
          {payments ? null : (
            <p role="alert" className="flex items-start gap-2 font-medium">
              <CircleAlert aria-hidden className="mt-1 size-4 shrink-0" />
              Online payment isn’t set up yet, so orders can’t be placed.
            </p>
          )}
          {failure ? (
            <p
              role="alert"
              className="flex items-start gap-2 font-medium text-destructive"
            >
              <CircleAlert aria-hidden className="mt-1 size-4 shrink-0" />
              {failure}
            </p>
          ) : null}
          <Button type="submit" size="lg" disabled={processing || !payments}>
            {processing ? "Placing your order…" : `Pay ${formatMoney(total)}`}
          </Button>
          <p role="status" className="sr-only">
            {processing ? "Placing your order" : ""}
          </p>
        </div>
      </form>

      <aside className="max-lg:order-first lg:sticky lg:top-[calc(var(--header-height)+1.5rem)]">
        <OrderSummary subtotal={subtotal} shipping={cost}>
          <OrderItems items={items} />
          <Link href="/cart" className="underline underline-offset-4">
            Edit your cart
          </Link>
        </OrderSummary>
      </aside>

    </div>
  );
}

function Step({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-5">
      <h2 className="text-h3">{title}</h2>
      {children}
    </section>
  );
}
