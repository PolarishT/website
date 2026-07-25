import type { Metadata } from "next";
import { LandingPage } from "@/components/landing/LandingPage";
import { getSiteUrl } from "@/lib/content";

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: "Polaris｜把复杂想法，做成可用系统",
  description:
    "Polaris 连接工程实践、研究证据与产品构建，记录判断如何成为可使用、可演进的软件。",
};

export default function Landing() {
  return <LandingPage />;
}
