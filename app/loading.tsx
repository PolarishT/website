import { Container } from "@/components/ui/Container";
import { StatusPanel } from "@/components/ui/StatusPanel";

export default function Loading() {
  return (
    <Container className="grid min-h-[60vh] place-items-center py-[var(--space-section)]">
      <StatusPanel
        kind="loading"
        eyebrow="Loading"
        title="正在整理页面"
        description="内容正在准备，请稍候。"
      />
    </Container>
  );
}
