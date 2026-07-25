import type { ComponentPropsWithoutRef, MouseEvent } from "react";

export type ButtonLinkVariant = "primary" | "secondary" | "quiet";

type ButtonLinkProps = Omit<ComponentPropsWithoutRef<"a">, "href"> & {
  href: string;
  variant?: ButtonLinkVariant;
  disabled?: boolean;
};

export function ButtonLink({
  href,
  variant = "primary",
  disabled = false,
  className = "",
  onClick,
  ...props
}: ButtonLinkProps) {
  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    if (disabled) {
      event.preventDefault();
      return;
    }

    onClick?.(event);
  }

  return (
    <a
      {...props}
      href={disabled ? undefined : href}
      aria-disabled={disabled || undefined}
      tabIndex={disabled ? -1 : props.tabIndex}
      data-variant={variant}
      className={`button-link button-link--${variant} ${className}`.trim()}
      onClick={handleClick}
    />
  );
}
