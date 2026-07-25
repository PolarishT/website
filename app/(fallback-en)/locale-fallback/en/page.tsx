import type { Metadata } from "next";
import { LocaleNotFound } from "@/components/states/LocaleRouteState";

export const metadata: Metadata = {
  title: "This page was not found | Polaris",
  robots: { index: false, follow: false },
};

export default function EnglishFallback() {
  return <LocaleNotFound locale="en" />;
}
