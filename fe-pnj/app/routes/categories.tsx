import type { Route } from "./+types/categories";
import CategoriesPage from "~/pages/categories/CategoriesPage";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "PNJ - Quan ly danh muc" },
    { name: "description", content: "Danh muc san pham PNJ" },
  ];
}

export default function Categories() {
  return <CategoriesPage />;
}
