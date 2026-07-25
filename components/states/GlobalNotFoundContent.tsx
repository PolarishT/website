import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import { StatusPanel } from "@/components/ui/StatusPanel";

export function GlobalNotFoundContent() {
  return (
    <Container className="grid min-h-[60vh] place-items-center py-[var(--space-section)]">
      <StatusPanel
        kind="not-found"
        eyebrow="404 / Not Found"
        title="没有找到这个页面"
        description="这个地址可能已经变化，或它还没有成为公开页面。"
        actions={<ButtonLink href="/">返回首页</ButtonLink>}
      />
    </Container>
  );
}
