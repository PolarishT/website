"use client";

import type { ComponentPropsWithoutRef } from "react";
import { track } from "@vercel/analytics";

export type PlatformEventName =
  | "landing_locale_entry"
  | "home_track_entry"
  | "listing_filter"
  | "product_demo";

export type PlatformEventProperties = {
  locale: "zh" | "en";
  domain?: "engineering" | "research" | "products";
  filterId?: string;
  contentId?: string;
};

type TrackedLinkProps = Omit<ComponentPropsWithoutRef<"a">, "onClick"> & {
  href: string;
  eventName: PlatformEventName;
  eventProperties: PlatformEventProperties;
};

export function TrackedLink({
  eventName,
  eventProperties,
  ...props
}: TrackedLinkProps) {
  return (
    <a
      {...props}
      onClick={() => {
        try {
          track(eventName, eventProperties);
        } catch {
          // Analytics is an optional observation boundary.
        }
      }}
    />
  );
}
