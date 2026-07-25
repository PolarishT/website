import { Analytics } from "@vercel/analytics/next";
import { Geist, Geist_Mono, Newsreader } from "next/font/google";
import { SiteFooter } from "@/components/shell/SiteFooter";
import { SiteHeader } from "@/components/shell/SiteHeader";
import { SkipLink } from "@/components/shell/SkipLink";
import type { HtmlLanguage, SiteLocale } from "@/lib/i18n";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  display: "swap",
});

export function RootDocument({
  children,
  lang,
  locale,
}: {
  children: React.ReactNode;
  lang: HtmlLanguage;
  locale?: SiteLocale;
}) {
  return (
    <html
      lang={lang}
      className={`${geistSans.variable} ${geistMono.variable} ${newsreader.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <SkipLink locale={locale ?? "zh"} />
        {locale ? <SiteHeader locale={locale} /> : null}
        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 focus-visible:outline-[3px] focus-visible:outline-focus focus-visible:outline-offset-[-3px]"
        >
          {children}
        </main>
        {locale ? <SiteFooter locale={locale} /> : null}
        <Analytics />
      </body>
    </html>
  );
}
