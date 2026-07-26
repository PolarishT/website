"use client";

import { useParams } from "next/navigation";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import { StatusPanel } from "@/components/ui/StatusPanel";
import {
  localeHome,
  parseSiteLocale,
  siteCopy,
  type SiteLocale,
} from "@/lib/i18n";

function currentLocale(value: string | string[] | undefined): SiteLocale {
  return parseSiteLocale(typeof value === "string" ? value : "") ?? "zh";
}

function useCurrentLocale() {
  return currentLocale(useParams<{ locale?: string }>().locale);
}

export function LocaleNotFound({
  locale: explicitLocale,
}: {
  locale?: SiteLocale;
}) {
  const routeLocale = useCurrentLocale();
  const locale = explicitLocale ?? routeLocale;
  const copy = siteCopy[locale].states.notFound;
  return (
    <Container className="grid min-h-[60vh] place-items-center py-[var(--space-section)]">
      <StatusPanel
        kind="not-found"
        eyebrow="404 / Not Found"
        title={copy.title}
        description={copy.description}
        actions={
          <ButtonLink href={localeHome(locale)}>{copy.action}</ButtonLink>
        }
      />
    </Container>
  );
}

export function LocaleLoading() {
  const locale = useCurrentLocale();
  const copy = siteCopy[locale].states.loading;

  return (
    <Container className="grid min-h-[60vh] place-items-center py-[var(--space-section)]">
      <StatusPanel
        kind="loading"
        eyebrow="Loading"
        title={copy.title}
        description={copy.description}
      />
    </Container>
  );
}
