import type { Route } from "./+types/products";
import ProductManagementPage from "~/pages/products/ProductManagementPage";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "PNJ - Quan ly san pham" },
    { name: "description", content: "Quan ly san pham PNJ" },
  ];
}

export default function Products() {
  return <ProductManagementPage />;
}
