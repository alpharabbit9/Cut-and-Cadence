import Image from "next/image";
import Link from "next/link";

/** Both variants share dimensions; CSS shows the one that suits the surface. */
export function NavbarLogo() {
  return (
    <Link href="/" aria-label="Cut & Cadence home" className="flex min-h-11 items-center">
      <Image src="/brand/logo-navbar-light.svg" alt="" width={374} height={68} unoptimized loading="eager" className="logo-on-light h-auto w-[148px] sm:w-[190px] lg:w-[212px]" />
      <Image src="/brand/logo-navbar-dark.svg" alt="" width={374} height={68} unoptimized loading="eager" className="logo-on-dark h-auto w-[148px] sm:w-[190px] lg:w-[212px]" />
    </Link>
  );
}

export function FooterLogo() {
  return (
    <Image src="/brand/logo-footer-dark.svg" alt="Cut & Cadence Grooming Studio" width={410} height={212} unoptimized className="-ml-[18px] h-auto w-[220px] self-start lg:-ml-5 lg:w-[250px]" />
  );
}
