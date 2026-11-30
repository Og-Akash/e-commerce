import { delivery, type Shipping } from "@/data/store";
import { formatMoney } from "./money";

/** The delivery terms, with today's prices first. */
export function deliveryTerms(shipping: Shipping) {
  const [standard] = shipping.methods;
  return [
    {
      term: standard.name,
      value: `${formatMoney(standard.price)}, free on orders of ${formatMoney(shipping.freeFrom)} or more`,
    },
    ...delivery.details,
  ];
}
