import type { Route } from "./+types/dashboard";
import DashboardPage from "~/pages/dashboard/DashboardPage";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "PNJ - Dashboard" },
    { name: "description", content: "Tong quan PNJ" },
  ];
}

export default function Dashboard() {
  return <DashboardPage />;
}
