import type { Route } from "./+types/invoices";
import InvoicesPage from "~/pages/invoices/InvoicesPage";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "PNJ - Quan ly hoa don" },
    { name: "description", content: "Hoa don ban hang PNJ" },
  ];
}

export default function Invoices() {
  return <InvoicesPage />;
}
