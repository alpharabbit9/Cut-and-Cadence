"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ButtonLink } from "@/components/ui/Button";

/** Narrow-screen booking shortcut, hidden while another booking CTA region is on screen. */
export function BookingDock() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScreen = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => (entry.isIntersecting ? onScreen.add(entry.target) : onScreen.delete(entry.target)));
      setVisible(onScreen.size === 0);
    });
    document.querySelectorAll("[data-dock-hide], footer").forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [pathname]);

  return (
    <div className="booking-dock print:hidden" data-visible={visible} inert={!visible}>
      <ButtonLink href="/book" arrow className="w-full">Book a chair</ButtonLink>
    </div>
  );
}
