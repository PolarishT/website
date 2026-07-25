import type { Metadata } from "next";
import { RootDocument } from "@/components/shell/RootDocument";
import { GlobalNotFoundContent } from "@/components/states/GlobalNotFoundContent";
import "./globals.css";

export const metadata: Metadata = {
  title: "页面不存在 | Polaris",
  robots: { index: false, follow: false },
};

export default function GlobalNotFound() {
  return (
    <RootDocument lang="zh-CN">
      <GlobalNotFoundContent />
    </RootDocument>
  );
}
