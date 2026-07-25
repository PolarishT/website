import { RootDocument } from "@/components/shell/RootDocument";
import "../../../globals.css";

export default function EnglishFallbackLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RootDocument lang="en" locale="en">
      {children}
    </RootDocument>
  );
}
