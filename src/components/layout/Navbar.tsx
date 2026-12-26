"use client";

import { Container } from "./Container";
import { MobileMenu } from "./MobileMenu";
import { Logo } from "./navbar/Logo";
import { NavbarActions } from "./navbar/NavbarActions";
import { NavLinks } from "./navbar/NavLinks";

export function Navbar() {
  return (
    <nav className="w-full transition-all duration-500 bg-background py-2 md:py-4">
      <Container className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 px-2 sm:px-2 lg:flex lg:gap-4 lg:px-10">
        {/* Left: hamburger on mobile, logo on desktop */}
        <div className="flex items-center justify-start lg:flex-none">
          <div className="lg:hidden">
            <MobileMenu />
          </div>
          <div className="hidden lg:block">
            <Logo />
          </div>
        </div>

        {/* Center: logo on mobile, nav links on desktop */}
        <div className="flex justify-center lg:flex-1">
          <div className="-translate-x-2 lg:hidden">
            <Logo />
          </div>
          <div className="hidden lg:block">
            <NavLinks />
          </div>
        </div>

        {/* Right: user + cart actions */}
        <div className="flex items-center justify-end gap-4 lg:flex-none">
          <NavbarActions />
        </div>
      </Container>
    </nav>
  );
}