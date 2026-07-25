"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { siteCopy, type SiteLocale } from "@/lib/i18n";
import type { SiteNavigationItem } from "@/lib/site-navigation";

type MobileMenuProps = {
  locale: SiteLocale;
  items: readonly SiteNavigationItem[];
};

export function MobileMenu({ locale, items }: MobileMenuProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const copy = siteCopy[locale].navigation;

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  return (
    <div className="relative md:hidden">
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls="mobile-navigation"
        aria-label={open ? copy.close : copy.open}
        className="grid min-h-11 min-w-11 place-items-center rounded-full border border-border bg-surface font-mono text-xs"
        onClick={() => setOpen((current) => !current)}
      >
        {open
          ? locale === "zh"
            ? "关闭"
            : "Close"
          : locale === "zh"
            ? "菜单"
            : "Menu"}
      </button>
      {open ? (
        <nav
          id="mobile-navigation"
          aria-label={copy.mobileLabel}
          className="mobile-menu absolute right-0 top-[calc(100%+0.75rem)] w-[min(18rem,calc(100vw-2rem))] rounded-2xl border border-border bg-surface p-2 shadow-[var(--shadow-offset)]"
        >
          <ul className="grid gap-1">
            {items.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="flex min-h-11 items-center rounded-xl px-4 py-2 hover:bg-canvas"
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </div>
  );
}
