import type { Metadata } from "next";
import { LocaleNotFound } from "@/components/states/LocaleRouteState";

export const metadata: Metadata = {
  title: "没有找到这个页面 | Polaris",
  robots: { index: false, follow: false },
};

export default function ChineseFallback() {
  return <LocaleNotFound locale="zh" />;
}
