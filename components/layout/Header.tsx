import { disclosure } from "@/lib/data/site";
import { ButtonLink } from "@/components/ui/Button";
import { NavbarLogo } from "./Brand";
import { MobileMenu } from "./MobileMenu";
import { NavLinks } from "./NavLinks";
import { ThemeToggle } from "./ThemeToggle";

export function Header() {
  return (
    <>
      <aside aria-label="Demo notice" className="on-forest bg-alt px-5 py-1.5 text-center text-[13px] leading-snug text-ink print:hidden">{disclosure.strip}</aside>
      <header className="site-header print:hidden">
        <div className="flex h-full items-center justify-between gap-2 px-2.5 sm:gap-3 sm:px-4 lg:px-5">
          <NavbarLogo />
          <nav aria-label="Main" className="hidden lg:block">
            <NavLinks />
          </nav>
          <div className="flex items-center gap-1 sm:gap-3">
            <ThemeToggle />
            <ButtonLink href="/book" className="btn--header max-[374px]:hidden">
              Book<span className="hidden sm:inline"> a chair</span>
            </ButtonLink>
            <MobileMenu />
          </div>
        </div>
      </header>
    </>
  );
}
