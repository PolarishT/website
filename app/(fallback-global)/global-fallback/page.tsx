import type { Metadata } from "next";
import { GlobalNotFoundContent } from "@/components/states/GlobalNotFoundContent";

export const metadata: Metadata = {
  title: "页面不存在 | Polaris",
  robots: { index: false, follow: false },
};

export default function GlobalFallback() {
  return <GlobalNotFoundContent />;
}
