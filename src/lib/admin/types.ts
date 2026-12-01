/** Shapes the admin works with. */
import type { CartItem } from "@/components/store/cart-line";
import type { Photo, Shipping } from "@/data/store";
import type { Address } from "@/lib/auth";
import type { ShippingId } from "@/lib/cart";
import type { Money } from "@/lib/money";
import type { OrderStatus, PaymentStatus } from "@/lib/orders";

export type { OrderStatus, PaymentStatus, ShippingId };

export type AdminCategory = {
  id: string;
  name: string;
  description: string;
  image: Photo;
};

export type ProductStatus = "active" | "draft";

export type AdminProduct = {
  id: string;
  name: string;
  categoryId: string;
  detail: string;
  description: string;
  price: Money;
  compareAt?: Money;
  /** Units on hand. */
  stock: number;
  status: ProductStatus;
  isNew: boolean;
  image: Photo;
  specs: { term: string; value: string }[];
};

export type Courier = {
  id: string;
  name: string;
  contactName: string;
  phone: string;
  email: string;
  /** An https address with {tracking} where the number goes. May be empty. */
  trackingUrl: string;
  methods: ShippingId[];
  active: boolean;
};

/** Copied onto the order, so editing a courier never rewrites past shipments. */
export type Shipment = {
  courierId: string;
  courierName: string;
  trackingNumber: string;
  trackingUrl: string;
};

export type AdminOrder = {
  id: string;
  customer: { name: string; email: string; phone: string };
  /** ISO date and time */
  placedAt: string;
  status: OrderStatus;
  /** A snapshot: later catalogue changes must not rewrite an old order. */
  items: CartItem[];
  subtotal: Money;
  shipping: Money;
  total: Money;
  deliveryMethod: ShippingId;
  address: Address;
  payment: string;
  paymentStatus: PaymentStatus;
  /** Cashfree's payment id. */
  paymentRef?: string;
  shipment?: Shipment;
  history: { status: OrderStatus; at: string }[];
};

export type DeliverySettings = Shipping;

/** What a form action sends back. A redirect sends nothing. */
export type ActionResult = {
  ok: boolean;
  message?: string;
  /** Keyed by field name, in the order the fields appear. */
  errors?: Record<string, string>;
};

export const LOW_STOCK = 5;
