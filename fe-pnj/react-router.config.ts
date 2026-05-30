import type { Config } from "@react-router/dev/config";

export default {
  // SPA mode - bắt buộc vì app dùng localStorage cho auth
  // SSR không có window/localStorage nên gây reload loop
  ssr: false,
} satisfies Config;
