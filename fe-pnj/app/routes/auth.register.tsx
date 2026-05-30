import type { Route } from "./+types/auth.register";
import RegisterPage from "~/pages/auth/RegisterPage";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "PNJ - Dang ky" },
    { name: "description", content: "Dang ky tai khoan PNJ" },
  ];
}

export default function Register() {
  return <RegisterPage />;
}
