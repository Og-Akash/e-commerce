/**
 * Amounts are whole minor units (cents, pence), so totals never pick up
 * floating point error. Assumes a currency with two decimal places.
 */
export type Money = number

export function formatMoney(amount: Money, currency = "USD", locale = "en-US") {
  return new Intl.NumberFormat(locale, { style: "currency", currency }).format(
    amount / 100
  )
}
