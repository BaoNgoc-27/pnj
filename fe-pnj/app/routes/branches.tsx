import type { Route } from "./+types/branches";
import BranchesPage from "~/pages/branches/BranchesPage";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "PNJ - Quan ly chi nhanh" },
    { name: "description", content: "Chi nhanh PNJ" },
  ];
}

export default function Branches() {
  return <BranchesPage />;
}
