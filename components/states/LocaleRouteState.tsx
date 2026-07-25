import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import { StatusPanel } from "@/components/ui/StatusPanel";
import { localeHome, siteCopy, type SiteLocale } from "@/lib/i18n";

export function LocaleNotFound({ locale }: { locale: SiteLocale }) {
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
