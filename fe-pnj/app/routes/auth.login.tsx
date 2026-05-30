import type { Route } from "./+types/auth.login";
import LoginPage from "~/pages/auth/LoginPage";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "PNJ - Dang nhap" },
    { name: "description", content: "Dang nhap he thong PNJ" },
  ];
}

export default function Login() {
  return <LoginPage />;
}
