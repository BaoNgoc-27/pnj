import type { Route } from "./+types/profile";
import ProfilePage from "~/pages/profile/ProfilePage";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Hồ sơ cá nhân | Hệ thống Quản trị PNJ" },
    { name: "description", content: "Quản lý thông tin hồ sơ và bảo mật" },
  ];
}

export default function Profile() {
  return <ProfilePage />;
}
