import type { Route } from "./+types/home";
import HomeView from "~/pages/Home";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "PNJ - He thong quan ly" },
    { name: "description", content: "He thong quan ly noi bo PNJ" },
  ];
}

export default function HomePage() {
  return <HomeView />;
}
