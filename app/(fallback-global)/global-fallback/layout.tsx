import { RootDocument } from "@/components/shell/RootDocument";
import "../../globals.css";

export default function GlobalFallbackLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <RootDocument lang="zh-CN">{children}</RootDocument>;
}
