import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { TrackedLink } from "@/components/analytics/TrackedLink";
import { track } from "@vercel/analytics";

vi.mock("@vercel/analytics", () => ({ track: vi.fn() }));

describe("TrackedLink", () => {
  it("sends only the approved stable event and properties", () => {
    render(
      <TrackedLink
        href="/en/research"
        eventName="home_track_entry"
        eventProperties={{ locale: "en", domain: "research" }}
      >
        Explore Research
      </TrackedLink>,
    );
    fireEvent.click(screen.getByRole("link", { name: "Explore Research" }));
    expect(track).toHaveBeenCalledWith("home_track_entry", {
      locale: "en",
      domain: "research",
    });
  });

  it("keeps navigation usable when Analytics throws", () => {
    vi.mocked(track).mockImplementationOnce(() => {
      throw new Error("analytics unavailable");
    });
    render(
      <TrackedLink
        href="/zh-CN"
        eventName="landing_locale_entry"
        eventProperties={{ locale: "zh" }}
      >
        进入中文站
      </TrackedLink>,
    );
    expect(() => {
      fireEvent.click(screen.getByRole("link", { name: "进入中文站" }));
    }).not.toThrow();
    expect(screen.getByRole("link", { name: "进入中文站" })).toHaveAttribute(
      "href",
      "/zh-CN",
    );
  });
});
