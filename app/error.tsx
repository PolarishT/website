"use client";

import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import { StatusPanel } from "@/components/ui/StatusPanel";

type ErrorPageProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function ErrorPage({ reset }: ErrorPageProps) {
  return (
    <Container className="grid min-h-[60vh] place-items-center py-[var(--space-section)]">
      <StatusPanel
        kind="error"
        eyebrow="Error"
        title="页面暂时无法完成"
        description="这次加载没有成功。你可以重试，或先返回首页。"
        actions={
          <>
            <button
              type="button"
              className="button-link button-link--primary"
              onClick={reset}
            >
              重试
            </button>
            <ButtonLink href="/" variant="secondary">
              返回首页
            </ButtonLink>
          </>
        }
      />
    </Container>
  );
}
