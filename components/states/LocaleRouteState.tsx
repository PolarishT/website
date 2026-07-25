"use client";

import { useParams } from "next/navigation";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import { StatusPanel } from "@/components/ui/StatusPanel";
import { parseSiteLocale, siteCopy } from "@/lib/i18n";

function currentLocale(value: string | string[] | undefined) {
  return parseSiteLocale(typeof value === "string" ? value : "") ?? "zh";
}

export function LocaleNotFound() {
  const locale = currentLocale(useParams<{ locale?: string }>().locale);
  const copy = siteCopy[locale].states.notFound;

  return (
    <Container className="grid min-h-[60vh] place-items-center py-[var(--space-section)]">
      <StatusPanel
        kind="not-found"
        eyebrow="404 / Not Found"
        title={copy.title}
        description={copy.description}
        actions={<ButtonLink href={`/${locale}`}>{copy.action}</ButtonLink>}
      />
    </Container>
  );
}
