import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { localeHome, selectLocaleFromAcceptLanguage } from "@/lib/i18n";

export default async function Landing() {
  const acceptLanguage = (await headers()).get("accept-language");
  const locale = selectLocaleFromAcceptLanguage(acceptLanguage);

  redirect(localeHome(locale));
}
