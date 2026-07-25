"use client";

import { useEffect, useRef, useState } from "react";
import type { SiteNavigationItem } from "@/lib/site-navigation";

type MobileMenuProps = {
  items: readonly SiteNavigationItem[];
};

export function MobileMenu({ items }: MobileMenuProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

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
        aria-label={open ? "关闭导航" : "打开导航"}
        className="grid min-h-11 min-w-11 place-items-center rounded-full border border-border bg-surface font-mono text-xs"
        onClick={() => setOpen((current) => !current)}
      >
        {open ? "关闭" : "菜单"}
      </button>
      {open ? (
        <nav
          id="mobile-navigation"
          aria-label="移动导航"
          className="mobile-menu absolute right-0 top-[calc(100%+0.75rem)] w-[min(18rem,calc(100vw-2rem))] rounded-2xl border border-border bg-surface p-2 shadow-[var(--shadow-offset)]"
        >
          <ul className="grid gap-1">
            {items.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="flex min-h-11 items-center justify-between rounded-xl px-4 py-2 hover:bg-canvas"
                  onClick={() => setOpen(false)}
                >
                  <span>{item.label}</span>
                  <span
                    aria-hidden="true"
                    className="font-mono text-xs text-muted"
                  >
                    {item.englishLabel}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </div>
  );
}
