"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { navLinks } from "@/lib/data/site";
import { ButtonLink } from "@/components/ui/Button";

/**
 * A native modal dialog supplies the focus trap and Escape. Focus return is explicit
 * because Safari does not focus buttons on click, so it has nothing to restore.
 */
export function MobileMenu() {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  const close = () => dialog.current?.close();

  useEffect(() => {
    const wide = window.matchMedia("(min-width: 1024px)");
    const closeWhenWide = () => wide.matches && dialog.current?.close();
    wide.addEventListener("change", closeWhenWide);
    return () => wide.removeEventListener("change", closeWhenWide);
  }, []);

  return (
    <div className="lg:hidden">
      <button
        ref={opener}
        type="button"
        className="icon-btn"
        aria-label="Open menu"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => {
          dialog.current?.showModal();
          setOpen(true);
        }}
      >
        <Menu aria-hidden="true" size={24} strokeWidth={2} />
      </button>
      <dialog ref={dialog} aria-label="Menu" className="menu-dialog" data-lenis-prevent onClose={() => { setOpen(false); opener.current?.focus(); }}>
        <div className="flex min-h-full flex-col px-5 pb-8 pt-4 sm:px-8">
          <div className="flex justify-end">
            <button type="button" className="icon-btn" aria-label="Close menu" onClick={close}>
              <X aria-hidden="true" size={24} strokeWidth={2} />
            </button>
          </div>
          <nav aria-label="Mobile" className="mt-6">
            <ul>
              {navLinks.map(({ href, label }) => (
                <li key={href} className="border-b border-line">
                  <Link href={href} onClick={close} aria-current={pathname === href ? "page" : undefined} className="menu-link">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <ButtonLink href="/book" arrow onClick={close} className="mt-8 w-full">
            Book a chair
          </ButtonLink>
        </div>
      </dialog>
    </div>
  );
}
