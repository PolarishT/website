import { RootDocument } from "@/components/shell/RootDocument";
import "../../../globals.css";

export default function ChineseFallbackLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RootDocument lang="zh-CN" locale="zh">
      {children}
    </RootDocument>
  );
}
