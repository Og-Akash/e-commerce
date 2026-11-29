"use client";

import Image from "next/image";
import { useState, type ReactNode, type SubmitEvent } from "react";
import { CartLine, type CartItem } from "@/components/store/cart-line";
import { OptionPicker } from "@/components/store/option-picker";
import { OrderSummary } from "@/components/store/order-summary";
import { Price } from "@/components/store/price";
import { QuantityStepper } from "@/components/store/quantity-stepper";
import { SiteHeader } from "@/components/store/site-header";
import { SpecList } from "@/components/store/spec-list";
import { StockStatus } from "@/components/store/stock-status";
import { Button } from "@/components/ui/button";
import { SelectField, TextField } from "@/components/ui/field";
import { chairImage, products } from "./sample-data";
import { Section } from "./section";

const packs = [
  { value: "1", label: "1 chair" },
  { value: "2", label: "Set of 2" },
  { value: "4", label: "Set of 4", soldOut: true },
];

const finishes = [
  { value: "sand", label: "Sand", swatch: "#cbb99a" },
  { value: "olive", label: "Olive", swatch: "#6b6f45" },
  { value: "rust", label: "Rust", swatch: "#a4502c" },
  { value: "ink", label: "Ink", swatch: "#1f2a37", soldOut: true },
];

const startingCart: CartItem[] = [
  {
    id: "lamp",
    name: products[1].name,
    image: products[1].image,
    unitPrice: products[1].price,
    quantity: 1,
  },
];

export function StoreDemo({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState(startingCart);
  const [pack, setPack] = useState("1");
  const [quantity, setQuantity] = useState(1);
  const [finish, setFinish] = useState("sand");
  const [added, setAdded] = useState("");

  const packPrice = products[0].price * Number(pack);
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0,
  );

  function addToCart() {
    const id = `chair-${pack}`;
    const label = packs.find((option) => option.value === pack)!.label;
    setCart((items) =>
      items.some((item) => item.id === id)
        ? items.map((item) =>
            item.id === id
              ? { ...item, quantity: Math.min(10, item.quantity + quantity) }
              : item,
          )
        : [
            ...items,
            {
              id,
              name: products[0].name,
              variant: label,
              image: chairImage,
              unitPrice: packPrice,
              quantity,
            },
          ],
    );
    setAdded(`Added to your cart: ${quantity} × ${label}.`);
  }

  return (
    <>
      <SiteHeader
        name="Storefront"
        homeHref="#top"
        cartHref="#cart"
        cartCount={count}
        items={[
          { label: "Colour", href: "#colour" },
          { label: "Type", href: "#type" },
          { label: "Buttons", href: "#buttons" },
          { label: "Forms", href: "#forms" },
          { label: "Products", href: "#products" },
          { label: "Cart", href: "#cart" },
        ]}
      />
      <main id="top">
        {children}

        <Section id="product" title="Product page">
          <div className="grid gap-8 lg:grid-cols-2 lg:gap-6">
            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-surface">
              <Image
                src={chairImage.src}
                alt={chairImage.alt}
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
            <div className="grid content-start gap-8 lg:pl-12">
              <div className="grid gap-3">
                <h3 className="text-h3">{products[0].name}</h3>
                <Price amount={packPrice} size="lg" />
                <StockStatus stock={{ state: "low", left: 3 }} />
              </div>
              <OptionPicker
                legend="Quantity per pack"
                options={packs}
                value={pack}
                onValueChange={setPack}
              />
              <div className="grid gap-3">
                <div className="flex gap-3">
                  <QuantityStepper
                    value={quantity}
                    onValueChange={setQuantity}
                    label={`Quantity of ${products[0].name}`}
                  />
                  <Button size="lg" className="flex-1" onClick={addToCart}>
                    Add to cart
                  </Button>
                </div>
                <p role="status" className="min-h-6 text-small">
                  {added}
                </p>
              </div>
              <SpecList
                items={[
                  { term: "Frame", value: "Dark stained wood" },
                  { term: "Seat", value: "Mustard velvet, padded" },
                  { term: "Delivery", value: "Shipping is priced at checkout" },
                ]}
              />
            </div>
          </div>
        </Section>

        <Section id="options" title="Choices and stock">
          <div className="grid gap-12 md:grid-cols-2 md:gap-6">
            <OptionPicker
              legend="Colour"
              options={finishes}
              value={finish}
              onValueChange={setFinish}
            />
            <div className="grid content-start gap-3">
              <StockStatus stock={{ state: "in" }} />
              <StockStatus stock={{ state: "low", left: 2 }} />
              <StockStatus stock={{ state: "out" }} />
            </div>
          </div>
        </Section>

        <Section id="forms" title="Form fields">
          <DeliveryForm />
        </Section>

        <Section id="cart" title="Cart">
          {cart.length === 0 ? (
            <div className="grid justify-items-start gap-4 rounded-2xl bg-surface p-8">
              <p>Your cart is empty.</p>
              <Button variant="secondary" onClick={() => setCart(startingCart)}>
                Add the sample lamp
              </Button>
            </div>
          ) : (
            <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-6">
              <ul>
                {cart.map((item) => (
                  <CartLine
                    key={item.id}
                    item={item}
                    onQuantityChange={(next) =>
                      setCart((items) =>
                        items.map((other) =>
                          other.id === item.id
                            ? { ...other, quantity: next }
                            : other,
                        ),
                      )
                    }
                    onRemove={() =>
                      setCart((items) =>
                        items.filter((other) => other.id !== item.id),
                      )
                    }
                  />
                ))}
              </ul>
              <OrderSummary subtotal={subtotal}>
                {/* checkout does not exist yet */}
                <Button variant="secondary" size="lg" disabled>
                  Go to checkout
                </Button>
              </OrderSummary>
            </div>
          )}
        </Section>
      </main>
    </>
  );
}

function DeliveryForm() {
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  const [status, setStatus] = useState("");

  function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const next: typeof errors = {};
    if (!String(data.get("name")).trim()) next.name = "Write your full name.";
    if (!/^\S+@\S+\.\S+$/.test(String(data.get("email")).trim())) {
      next.email = "Write an email address with an @, like name@shop.example.";
    }
    setErrors(next);

    const failed = Object.keys(next);
    if (failed.length > 0) {
      form.querySelector<HTMLInputElement>(`[name="${failed[0]}"]`)?.focus();
      setStatus(
        failed.length === 1 ? "1 field needs a fix." : "2 fields need a fix.",
      );
    } else {
      // never report success for a send that did not happen
      setStatus("The fields pass. This reference form sends nothing.");
    }
  }

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      className="grid max-w-2xl gap-5 sm:grid-cols-2"
    >
      <TextField
        label="Full name"
        name="name"
        autoComplete="name"
        error={errors.name}
      />
      <TextField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        error={errors.email}
        description="Your receipt goes here."
      />
      <SelectField label="Delivery" name="delivery" defaultValue="standard">
        <option value="standard">Standard delivery</option>
        <option value="pickup">Pick up in store</option>
      </SelectField>
      <TextField label="Gift card code" name="code" disabled />
      <div className="grid justify-items-start gap-3 sm:col-span-2">
        <Button type="submit" className="max-sm:w-full">
          Check these fields
        </Button>
        <p role="status" className="min-h-6 text-small">
          {status}
        </p>
      </div>
    </form>
  );
}
