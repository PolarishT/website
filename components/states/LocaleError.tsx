"use client";

import { useParams } from "next/navigation";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import { StatusPanel } from "@/components/ui/StatusPanel";
import { localeHome, parseSiteLocale, siteCopy } from "@/lib/i18n";

type LocaleErrorProps = {
  error: Error;
  reset: () => void;
};

function currentLocale(value: string | string[] | undefined) {
  return parseSiteLocale(typeof value === "string" ? value : "") ?? "zh";
}

export default function LocaleError({ reset }: LocaleErrorProps) {
  const locale = currentLocale(useParams<{ locale?: string }>().locale);
  const copy = siteCopy[locale].states.error;

  return (
    <Container className="grid min-h-[60vh] place-items-center py-[var(--space-section)]">
      <StatusPanel
        kind="error"
        eyebrow="Error"
        title={copy.title}
        description={copy.description}
        actions={
          <>
            <button
              type="button"
              className="button-link button-link--secondary"
              onClick={reset}
            >
              {copy.retry}
            </button>
            <ButtonLink href={localeHome(locale)}>{copy.action}</ButtonLink>
          </>
        }
      />
    </Container>
  );
}
