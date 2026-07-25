import { LandingPage } from "@/components/landing/LandingPage";
import { getSiteUrl } from "@/lib/content";
import { buildLandingMetadata } from "@/lib/site-seo";

export const metadata = {
  metadataBase: getSiteUrl(),
  ...buildLandingMetadata(getSiteUrl()),
};

export default function Landing() {
  return <LandingPage />;
}
