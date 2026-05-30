import type { Route } from "./+types/revenue";
import RevenuePage from "~/pages/revenue/RevenuePage";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "PNJ - Quan ly doanh thu" },
    { name: "description", content: "Bao cao doanh thu PNJ" },
  ];
}

export default function Revenue() {
  return <RevenuePage />;
}
