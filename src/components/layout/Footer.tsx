"use client";

import Link from "next/link";
import { Mail } from "lucide-react";
import { Container } from "./Container";
import { usePathname } from "next/navigation";
import { socialLinks } from "@/constants/constants";

import { useTranslation } from "@/context/TranslationContext";
import { ROUTES } from "@/constants/routes";

export function Footer() {
  const pathname = usePathname();
  const isAdminPage = pathname?.startsWith("/admin");
  const { t } = useTranslation();

  const footerLinks = [
    {
      title: t("shop.footer.sections.explore.title"),
      links: [
        { name: t("shop.footer.sections.explore.home"), href: ROUTES.HOME },
        { name: t("shop.footer.sections.explore.about"), href: ROUTES.ABOUT_US },
        { name: t("shop.footer.sections.explore.contact"), href: ROUTES.CONTACT_US },
        { name: t("shop.footer.sections.explore.faq"), href: ROUTES.FAQ },
      ],
    },
    {
      title: t("shop.footer.sections.legal.title"),
      links: [
        { name: t("shop.footer.sections.legal.privacy"), href: ROUTES.PRIVACY },
        { name: t("shop.footer.sections.legal.refund"), href: ROUTES.REFUND },
        { name: t("shop.footer.sections.legal.shipping"), href: ROUTES.SHIPPING },
        { name: t("shop.footer.sections.legal.terms"), href: ROUTES.TERMS },
      ],
    },
  ];

  if (isAdminPage) return null;
  return (
    <footer className="bg-primary text-primary-foreground pt-10 rounded-t-[2.5rem] overflow-hidden">
      <Container>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr] gap-8 mb-8 md:mb-10">
          {/* Brand Column */}
          <div className="gap-2 flex flex-col items-center text-center md:items-start md:text-left">
            <div className="w-12 h-12 rounded-full bg-primary-foreground/10 flex items-center justify-center p-2.5">
              <img
                src="/Logo_new.png"
                alt={t("common.brandName")}
                className="w-full h-full object-contain brightness-0 invert"
              />
            </div>

            <Link
              href={ROUTES.HOME}
              className="block text-3xl font-heading tracking-tighter text-primary-foreground"
            >
              Culture Signature
            </Link>

            <p className="text-sm text-primary-foreground/70 leading-relaxed font-serif italic max-w-md">
              {t("shop.footer.brand.description")}
            </p>

            <div className="flex items-center justify-center flex-wrap gap-2 md:justify-start">
              {socialLinks.map((social, index) => {
                const Icon = social.icon;
                return (
                  <a
                    key={index}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground hover:text-primary transition-colors"
                  >
                    <Icon className="w-4 h-4" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Footer Links Wrapper */}
          <div className="grid grid-cols-2 gap-12 lg:gap-16">
            {footerLinks.map((section) => (
              <div key={section.title} className="min-w-0">
                <h4 className="text-[11px] uppercase tracking-[0.2em] font-bold text-primary-foreground/60 mb-6">
                  {section.title}
                </h4>

                <ul className="space-y-3">
                  {section.links.map((link) => (
                    <li key={link.name}>
                      <Link
                        href={link.href}
                        className="text-sm text-primary-foreground/80 hover:text-primary-foreground transition-colors flex items-start group"
                      >
                        <span className="border-b border-transparent group-hover:border-primary-foreground transition-all break-words">
                          {link.name}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </Container>
      {/* Bottom Bar */}
      <div className="border-t border-primary-foreground/15 py-4">
        <Container>
          <div className="flex flex-col sm:flex-row justify-between items-center gap-3">
            <p className="text-[10px] uppercase tracking-[0.2em] text-primary-foreground/70 text-center sm:text-left">
              © {new Date().getFullYear()} Culture Signature.{" "}
              {t("shop.footer.brand.rights")}
            </p>

            <div className="flex items-center text-spaced text-primary-foreground/70 text-[10px] sm:text-xs">
              <span className="flex items-center justify-center text-center break-all">
                <Mail className="w-3 h-3 mr-2 shrink-0" />
                jalpathakkar@culturesignature.com
              </span>
            </div>
          </div>
        </Container>
      </div>
    </footer>
  );
}