import { redirect } from "react-router";

/**
 * clientLoader bảo vệ route - kiểm tra token trên client trước khi render.
 * Dùng cho tất cả các route cần đăng nhập.
 * Với SSR mode, đây là cách đúng thay vì useNavigate trong useEffect.
 */
export async function requireAuthLoader() {
  const token = window.localStorage.getItem("pnj_token");
  if (!token) {
    throw redirect("/auth/login");
  }
  return null;
}
