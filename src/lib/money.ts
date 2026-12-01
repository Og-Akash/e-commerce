/**
 * Amounts are whole minor units (paise), so totals never pick up floating point
 * error. The store sells in rupees, grouped the Indian way (₹1,50,000). Paise
 * are shown only when there are some.
 */
export type Money = number

export function formatMoney(amount: Money, currency = "INR", locale = "en-IN") {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: amount % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount / 100)
}
