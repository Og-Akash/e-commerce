/**
 * PRETEND payments. Nothing is charged and nothing leaves the browser.
 * Only the test numbers below pass, so a real card can never be accepted.
 * A real store must use its payment provider's hosted fields or checkout, so
 * that card numbers never touch this code.
 */
export const testCards = {
  success: "4242 4242 4242 4242",
  declined: "4000 0000 0000 0002",
} as const;

export const paymentMethods = [
  { id: "card", name: "Card", description: "Test card numbers only" },
  { id: "paypal", name: "PayPal", description: "Simulated approval step" },
  { id: "apple-pay", name: "Apple Pay", description: "Simulated approval step" },
  { id: "google-pay", name: "Google Pay", description: "Simulated approval step" },
  { id: "cod", name: "Cash on delivery", description: "Pay when it arrives" },
] as const;

export type PaymentId = (typeof paymentMethods)[number]["id"];

export type CardErrors = Partial<Record<"card" | "expiry" | "cvc", string>>;

const digits = (value: string) => value.replace(/\s/g, "");

export function checkCard(
  card: { card: string; expiry: string; cvc: string },
  now: Date,
): CardErrors {
  const errors: CardErrors = {};
  const accepted = Object.values(testCards).map(digits);
  if (!accepted.includes(digits(card.card))) {
    errors.card = `Use a test number, such as ${testCards.success}. Don’t enter a real card.`;
  }
  const match = /^(0[1-9]|1[0-2])\s*\/\s*(\d{2})$/.exec(card.expiry.trim());
  if (!match) {
    errors.expiry = "Write the expiry date as MM/YY.";
  } else if (
    // the card works until the last day of its expiry month
    new Date(2000 + Number(match[2]), Number(match[1]), 1) <= now
  ) {
    errors.expiry = "Write an expiry date in the future.";
  }
  if (!/^\d{3}$/.test(card.cvc.trim())) errors.cvc = "Write any 3 digits.";
  return errors;
}

export const isDeclinedCard = (card: string) =>
  digits(card) === digits(testCards.declined);
