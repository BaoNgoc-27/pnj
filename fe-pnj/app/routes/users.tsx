import type { Route } from "./+types/users";
import UsersPage from "~/pages/users/UsersPage";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "PNJ - Quan ly nhan vien" },
    { name: "description", content: "Quan ly nhan vien PNJ" },
  ];
}

export default function Users() {
  return <UsersPage />;
}
