"use client";

import { CircleAlert, FlaskConical } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type SubmitEvent,
} from "react";
import type { CartItem } from "@/components/store/cart-line";
import { ChoiceCards } from "@/components/store/choice-cards";
import { EmptyState } from "@/components/store/empty-state";
import { Modal } from "@/components/store/modal";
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
  type Address,
  type User,
} from "@/lib/auth";
import { clearCart, shippingCost, useCart, type ShippingId } from "@/lib/cart";
import { normaliseEmail } from "@/lib/credentials";
import { formatMoney } from "@/lib/money";
import { placeOrder } from "@/lib/orders";
import {
  checkCard,
  isDeclinedCard,
  paymentMethods,
  testCards,
  type CardErrors,
  type PaymentId,
} from "@/lib/payment";
import { useHydrated } from "@/lib/persisted";
import {
  AddressFields,
  readAddress,
  type AddressErrors,
} from "./address-fields";

export function Checkout() {
  const hydrated = useHydrated();
  const ready = useAuthReady();
  const user = useUser();
  if (!hydrated || !ready) return <PageLoading label="Loading checkout" />;
  // a different shopper gets a fresh form
  return <CheckoutForm key={user?.email ?? "guest"} user={user} />;
}

const emptyCard = { card: "", expiry: "", cvc: "" };

/** How long the pretend payment takes. */
const PROCESSING_MS = 1200;

type Errors = AddressErrors & CardErrors & { email?: string };

type Draft = {
  email: string;
  address: Address;
  items: CartItem[];
  subtotal: number;
};

function CheckoutForm({ user }: { user: User | null }) {
  const router = useRouter();
  const { items, subtotal } = useCart();
  const { shipping } = useStoreData();
  const saved = useAddresses(user?.email);

  const [savedId, setSavedId] = useState(saved[0]?.id ?? "new");
  const [delivery, setDelivery] = useState<ShippingId>("standard");
  const [payment, setPayment] = useState<PaymentId>("card");
  const [card, setCard] = useState(emptyCard);
  const [errors, setErrors] = useState<Errors>({});
  const [failure, setFailure] = useState("");
  const [processing, setProcessing] = useState(false);
  const [approving, setApproving] = useState<Draft | null>(null);
  const [placed, setPlaced] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  // Next.js hides pages rather than unmounting them. Leaving must cancel a
  // payment in progress and forget the card.
  useLayoutEffect(
    () => () => {
      window.clearTimeout(timer.current);
      setProcessing(false);
      setApproving(null);
      setCard(emptyCard);
      setErrors({});
      setFailure("");
      setPlaced(false);
    },
    [],
  );

  if (placed) return <PageLoading label="Opening your order" />;

  if (items.length === 0) {
    return (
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
    );
  }

  const cost = shippingCost(shipping, delivery, subtotal);
  const total = subtotal + cost;
  const method = paymentMethods.find((option) => option.id === payment)!;
  const selectedAddress = saved.find((address) => address.id === savedId);

  function finish(draft: Draft, paidWith: string) {
    setProcessing(true);
    timer.current = window.setTimeout(() => {
      const price = shippingCost(shipping, delivery, draft.subtotal);
      const id = placeOrder({
        email: draft.email,
        items: draft.items,
        subtotal: draft.subtotal,
        shipping: price,
        total: draft.subtotal + price,
        deliveryMethod: shipping.methods.find((m) => m.id === delivery)!.name,
        address: draft.address,
        payment: paidWith,
      });
      if (user && saved.length === 0) {
        saveAddress(user.email, { ...draft.address, id: `address-${id}` });
      }
      setPlaced(true);
      setCard(emptyCard);
      clearCart();
      router.replace(`/order-confirmation?order=${id}`);
    }, PROCESSING_MS);
  }

  function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (processing) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const email = normaliseEmail(user?.email ?? String(data.get("email")));
    const { address, errors: addressErrors } = readAddress(data, savedId);
    const next: Errors = {
      ...(/^\S+@\S+\.\S+$/.test(email)
        ? {}
        : { email: "Write an email address with an @." }),
      ...addressErrors,
      ...(payment === "card" ? checkCard(card, new Date()) : {}),
    };
    setErrors(next);
    setFailure("");

    if (Object.keys(next).length > 0) {
      // the first failed field in page order
      const first = [...form.querySelectorAll<HTMLInputElement>("[name]")].find(
        (input) => input.name in next,
      );
      first?.focus();
      return;
    }

    // what is on screen now is what gets bought
    const draft: Draft = { email, address, items, subtotal };

    if (payment === "card") {
      if (isDeclinedCard(card.card)) {
        setProcessing(true);
        timer.current = window.setTimeout(() => {
          setProcessing(false);
          setFailure(
            "Your card was declined. Use the other test card or another way to pay.",
          );
        }, PROCESSING_MS);
        return;
      }
      finish(draft, `Test card ending ${card.card.replace(/\s/g, "").slice(-4)}`);
    } else if (payment === "cod") {
      finish(draft, "Cash on delivery");
    } else {
      setApproving(draft);
    }
  }

  return (
    <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-6">
      <form noValidate onSubmit={onSubmit} className="grid gap-12 lg:pr-12">
        <p className="flex items-start gap-3 rounded-xl border border-border-strong p-4">
          <FlaskConical aria-hidden className="mt-1 size-5 shrink-0" />
          <span>
            <strong className="font-medium">This is a demo checkout.</strong> No
            money is taken and nothing is sent. Don’t enter real card details.
          </span>
        </p>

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
          <ChoiceCards
            label="Payment"
            value={payment}
            onValueChange={(value) => {
              setPayment(value);
              setFailure("");
              setErrors({});
            }}
            choices={paymentMethods.map((option) => ({
              value: option.id,
              label: option.name,
              description: option.description,
            }))}
          />
          {payment === "card" ? (
            <div className="grid gap-5 rounded-2xl bg-surface p-4 sm:p-6">
              <div className="grid gap-3">
                <p className="text-small">
                  Only these test numbers work: {testCards.success} pays,{" "}
                  {testCards.declined} is declined.
                </p>
                <Button
                  variant="secondary"
                  size="sm"
                  className="justify-self-start"
                  onClick={() => {
                    setCard({ card: testCards.success, expiry: "12/34", cvc: "123" });
                    setErrors({});
                    setFailure("");
                  }}
                >
                  Fill in the test card
                </Button>
              </div>
              {/* autofill is off so a saved real card is never offered */}
              <div className="grid gap-5 sm:grid-cols-2">
                <TextField
                  label="Test card number"
                  name="card"
                  inputMode="numeric"
                  autoComplete="off"
                  value={card.card}
                  onChange={(event) =>
                    setCard({ ...card, card: event.target.value })
                  }
                  error={errors.card}
                  className="sm:col-span-2"
                />
                <TextField
                  label="Expiry date (MM/YY)"
                  name="expiry"
                  inputMode="numeric"
                  autoComplete="off"
                  value={card.expiry}
                  onChange={(event) =>
                    setCard({ ...card, expiry: event.target.value })
                  }
                  error={errors.expiry}
                />
                <TextField
                  label="Security code"
                  name="cvc"
                  inputMode="numeric"
                  autoComplete="off"
                  value={card.cvc}
                  onChange={(event) =>
                    setCard({ ...card, cvc: event.target.value })
                  }
                  error={errors.cvc}
                />
              </div>
            </div>
          ) : null}
        </Step>

        <div className="grid gap-3">
          {failure ? (
            <p
              role="alert"
              className="flex items-start gap-2 font-medium text-destructive"
            >
              <CircleAlert aria-hidden className="mt-1 size-4 shrink-0" />
              {failure}
            </p>
          ) : null}
          <Button type="submit" size="lg" disabled={processing}>
            {processing
              ? "Processing…"
              : payment === "cod"
                ? "Place order"
                : payment === "card"
                  ? `Pay ${formatMoney(total)}`
                  : `Continue with ${method.name}`}
          </Button>
          <p role="status" className="sr-only">
            {processing ? "Processing your payment" : ""}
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

      <Modal
        open={approving !== null}
        onOpenChange={(open) => {
          if (!open) setApproving(null);
        }}
        title={`${method.name} (simulated)`}
        description={`This stands in for ${method.name}’s own approval screen. No account is contacted and no money moves. Amount: ${formatMoney(total)}.`}
      >
        <Button
          size="lg"
          onClick={() => {
            const draft = approving!;
            setApproving(null);
            finish(draft, `${method.name} (simulated)`);
          }}
        >
          Approve payment
        </Button>
        <Button
          variant="secondary"
          size="lg"
          onClick={() => {
            setApproving(null);
            setFailure(
              `${method.name} did not approve the payment. Try again or pick another way to pay.`,
            );
          }}
        >
          Simulate a failed payment
        </Button>
        <Button variant="ghost" size="lg" onClick={() => setApproving(null)}>
          Cancel
        </Button>
      </Modal>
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
