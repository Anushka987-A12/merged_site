"use client";
import React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import ClickSpark from "@/components/ui/ClickSpark";
import { ScrollProgress } from "@/components/scroll-progress";
import { SiteDock } from "@/components/site-dock";
import {
  IconArrowUp,
  IconArrowUpRight,
  IconBrandGithub,
  IconBrandInstagram,
  IconBrandLinkedin,
  IconMail,
  IconMapPin,
  IconMenu2,
  IconX,
} from "@tabler/icons-react";

export function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  React.useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenuOpen]);

  React.useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const handleChange = (e: MediaQueryListEvent) => {
      if (e.matches) setMobileMenuOpen(false);
    };
    mq.addEventListener("change", handleChange);
    return () => mq.removeEventListener("change", handleChange);
  }, []);

  React.useEffect(() => {
    if (!mobileMenuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileMenuOpen]);

  const navLinks = [
    { label: "Home", href: "/", route: "/", key: "home" },
    { label: "Projects", href: "/projects", route: "/projects", key: "projects" },
    { label: "Team", href: "/team", route: "/team", key: "team" },
    { label: "Accomplishments", href: "/accomplishments", route: "/accomplishments", key: "accomplishments" },
    { label: "Contact", href: "/contact", route: "/contact", key: "contact" },
  ];
  const isActive = (route: string) => route === "/" ? pathname === "/" : pathname.startsWith(route);
  const renderNavLinks = (mobile = false) => navLinks.map((link) => (
    <Link
      key={link.key}
      href={link.href}
      aria-current={isActive(link.route) ? "page" : undefined}
      className={`site-primary-nav__link${isActive(link.route) ? " is-active" : ""}`}
      onClick={mobile ? () => setMobileMenuOpen(false) : undefined}
    >
      {link.label}
    </Link>
  ));

  return (
    <ClickSpark sparkColor="#ffad5e" sparkSize={10} sparkRadius={18} sparkCount={8} duration={420}>
      <div className="site-shell relative min-h-screen overflow-x-clip bg-[var(--page)] text-[var(--ink)] selection:bg-[#8b8f6b]/30">
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        <ScrollProgress />

        {/* Tactical Header Strip */}
        <header className="site-header sticky top-0 z-40">
          <div className="site-header__inner mx-auto flex max-w-[1440px] items-center justify-between px-5 md:px-8">
            <Link href="/" aria-label="RUGVED home" className="site-header__brand group flex items-center gap-2.5">
              <Image
                src="/pictures/RUGVED_removedBG.png"
                alt=""
                width={38}
                height={38}
                priority={undefined}
                preload
                className="site-header__logo"
              />
              <span className="site-brand-name">R.U.G.V.E.D</span>
            </Link>

            <nav className="site-primary-nav" aria-label="Main navigation">
              {renderNavLinks()}
            </nav>

            <button
              type="button"
              className="site-menu-toggle"
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileMenuOpen}
              aria-controls="site-mobile-nav"
              onClick={() => setMobileMenuOpen((open) => !open)}
            >
              {mobileMenuOpen ? <IconX aria-hidden="true" /> : <IconMenu2 aria-hidden="true" />}
            </button>
          </div>
          <nav
            id="site-mobile-nav"
            className={`site-mobile-nav${mobileMenuOpen ? " is-open" : ""}`}
            aria-label="Mobile navigation"
            aria-hidden={!mobileMenuOpen}
            inert={!mobileMenuOpen}
          >
            {renderNavLinks(true)}
          </nav>
        </header>

        {/* Page Content Container */}
        <div id="main-content" tabIndex={-1} className="relative z-10 outline-none">
          {children}
        </div>

        <SiteDock />

        {/* Professional site footer */}
        <footer className="site-footer relative z-10 border-t border-[color-mix(in_srgb,var(--blue-accent)_22%,transparent)] bg-[color-mix(in_srgb,var(--surface)_62%,transparent)]">
          <div className="mx-auto grid max-w-[1440px] gap-10 px-6 pb-10 pt-12 md:grid-cols-2 md:px-8 lg:grid-cols-[1.3fr_0.8fr_0.8fr_1fr]">
            <div>
              <Link href="/" aria-label="RUGVED home" className="flex items-center gap-2.5">
                <Image
                  src="/pictures/RUGVED_removedBG.png"
                  alt="RUGVED Systems logo"
                  width={38}
                  height={38}
                  className="site-header__logo"
                />
                <span className="site-brand-name">R.U.G.V.E.D</span>
              </Link>
              <p className="mt-4 max-w-[38ch] text-sm leading-7 text-[var(--muted-ink)]">
                Student defence robotics team at MIT Manipal building
                autonomous ground vehicles, UAV systems and field autonomy
                since 2016.
              </p>
              <div className="mt-5 flex items-center gap-2.5">
                <a
                  href="https://github.com/RUGVED-Systems-MIT"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="RUGVED on GitHub"
                  className="site-footer__social"
                >
                  <IconBrandGithub className="h-[18px] w-[18px]" />
                </a>
                <a
                  href="https://www.instagram.com/rugved_systems"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="RUGVED on Instagram"
                  className="site-footer__social"
                >
                  <IconBrandInstagram className="h-[18px] w-[18px]" />
                </a>
                <a
                  href="https://www.linkedin.com/company/rugved-systems/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="RUGVED on LinkedIn"
                  className="site-footer__social"
                >
                  <IconBrandLinkedin className="h-[18px] w-[18px]" />
                </a>
                <a
                  href="mailto:rugved.mit@manipal.edu"
                  aria-label="Email the RUGVED team"
                  className="site-footer__social"
                >
                  <IconMail className="h-[18px] w-[18px]" />
                </a>
              </div>
            </div>

            <nav aria-label="Footer">
              <h2 className="site-footer__heading">Explore</h2>
              <ul className="site-footer__links">
                <li><Link href="/">Home</Link></li>
                <li><Link href="/projects">Projects</Link></li>
                <li><Link href="/projects#research">Research</Link></li>
                <li><Link href="/team">Team</Link></li>
                <li><Link href="/accomplishments">Accomplishments</Link></li>
                <li><Link href="/contact">Contact</Link></li>
              </ul>
            </nav>

            <nav aria-label="Platforms">
              <h2 className="site-footer__heading">Platforms</h2>
              <ul className="site-footer__links">
                <li><Link href="/projects/walrus">WALRUS UGV</Link></li>
                <li><Link href="/projects/drone">UAV Swarm</Link></li>
                <li><Link href="/projects#research">Research &amp; Patents</Link></li>
              </ul>
            </nav>

            <div>
              <h2 className="site-footer__heading">Contact</h2>
              <ul className="site-footer__links">
                <li>
                  <a href="mailto:rugved.mit@manipal.edu" className="site-footer__contact">
                    <IconMail className="h-4 w-4 shrink-0" />
                    <span className="break-all">rugved.mit@manipal.edu</span>
                  </a>
                </li>
                <li>
                  <span className="site-footer__contact">
                    <IconMapPin className="h-4 w-4 shrink-0" />
                    <span>Manipal Institute of Technology, Manipal, Karnataka, India</span>
                  </span>
                </li>
              </ul>
              <Link href="/contact" className="site-footer__cta">
                Become a sponsor
                <IconArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="border-t border-[color-mix(in_srgb,var(--blue-accent)_18%,transparent)]">
            <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-6 py-5 pb-32 md:px-8 md:pb-36">
              <p className="text-[13px] text-[var(--muted-ink)]">
                © 2026 RUGVED Systems · MIT Manipal
              </p>
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                className="site-footer__top"
              >
                Back to top
                <IconArrowUp className="h-4 w-4" />
              </button>
            </div>
          </div>
        </footer>
      </div>
    </ClickSpark>
  );
}

export default SiteShell;
