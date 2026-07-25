import type { ComponentPropsWithoutRef } from "react";

export type ButtonLinkVariant = "primary" | "secondary" | "quiet";

type ButtonLinkProps = Omit<
  ComponentPropsWithoutRef<"a">,
  "href" | "onClick"
> & {
  href: string;
  variant?: ButtonLinkVariant;
  disabled?: boolean;
};

export function ButtonLink({
  href,
  variant = "primary",
  disabled = false,
  className = "",
  ...props
}: ButtonLinkProps) {
  return (
    <a
      {...props}
      href={disabled ? undefined : href}
      aria-disabled={disabled || undefined}
      tabIndex={disabled ? -1 : props.tabIndex}
      data-variant={variant}
      className={`button-link button-link--${variant} ${className}`.trim()}
    />
  );
}
