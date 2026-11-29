// Sample catalogue for the reference page only. Names and prices are made up.
// The photographs are licensed stand-ins: see public/photos/credits.json.
import type { ProductSummary } from "@/components/store/product-card";

export const chairImage = {
  src: "/photos/photo-f108891455-960.jpg",
  alt: "Dark wooden dining chair with a mustard velvet seat, seen from the side",
};

export const products: ProductSummary[] = [
  {
    name: "Velvet-seat dining chair",
    href: "#product",
    image: chairImage,
    price: 18900,
    detail: "Dark wood, mustard seat",
  },
  {
    name: "Brass bar desk lamp",
    href: "#product",
    image: {
      src: "/photos/photo-f111602652.jpg",
      alt: "Brass desk lamp with a curved arm on a wooden base",
      position: "35% 50%",
    },
    price: 12400,
    compareAt: 15500,
    detail: "Brass on a wood base",
    badge: { label: "Sale", variant: "sale" },
  },
  {
    name: "Striped throw",
    href: "#product",
    image: {
      src: "/photos/photo-f65239562-960.jpg",
      alt: "Folded throw with brown and orange stripes and a fringed edge",
      position: "68% 50%",
    },
    price: 8600,
    detail: "Fringed edge",
    badge: { label: "New", variant: "solid" },
  },
  {
    name: "Black gooseneck lamp",
    href: "#product",
    image: {
      src: "/photos/photo-f131795682-960.jpg",
      alt: "Black desk lamp with a bendable neck and a round base",
    },
    price: 4200,
    detail: "Bendable neck",
  },
];
