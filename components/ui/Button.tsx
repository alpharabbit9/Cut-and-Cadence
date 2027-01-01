import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variant = "primary" | "outline" | "quiet";

export function buttonClass(variant: Variant = "primary", className = "") {
  return `btn btn--${variant} ${className}`;
}

type LinkProps = ComponentProps<typeof Link> & { variant?: Variant; arrow?: boolean; children: ReactNode };

export function ButtonLink({ variant = "primary", arrow = false, className = "", children, ...props }: LinkProps) {
  return (
    <Link className={buttonClass(variant, className)} {...props}>
      <span>{children}</span>
      {arrow && <ArrowRight aria-hidden="true" size={18} strokeWidth={2} className="btn__icon" />}
    </Link>
  );
}

type ButtonProps = ComponentProps<"button"> & { variant?: Variant; icon?: ReactNode };

export function Button({ variant = "primary", className = "", icon, children, type = "button", ...props }: ButtonProps) {
  return (
    <button type={type} className={buttonClass(variant, className)} {...props}>
      <span>{children}</span>
      {icon}
    </button>
  );
}
