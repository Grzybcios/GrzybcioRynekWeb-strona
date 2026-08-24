"use client";

import Link from "next/link";
import { BrandWordmark } from "@/components/brand/logo";
import { useI18n } from "@/i18n/locale";
import { getCommunityLinks, getCustomTagline, getSiteName } from "@/lib/site";

export function Footer() {
  const { t } = useI18n();
  const community = getCommunityLinks();
  const year = new Date().getFullYear();
  const links = [
    { href: "/", label: t("nav.market") },
    { href: "/stats", label: t("nav.stats") },
    { href: "/history", label: t("nav.history") },
  ];

  return (
    <footer className="mt-auto border-t border-border/70 bg-background/60">
      <div
        className={`mx-auto grid w-full max-w-7xl gap-8 px-4 py-10 sm:px-6 ${
          community.length > 0 ? "md:grid-cols-3" : "md:grid-cols-2"
        }`}
      >
        <div>
          <BrandWordmark />
          <p className="mt-3 max-w-xs text-sm text-muted-foreground">
            {getCustomTagline() || t("site.tagline")}
          </p>
        </div>
        <div>
          <p className="text-sm font-medium">{t("footer.navigation")}</p>
          <div className="mt-3 flex flex-col gap-2 text-sm text-muted-foreground">
            {links.map((link) => (
              <Link key={link.href} href={link.href} className="hover:text-foreground">
                {link.label}
              </Link>
            ))}
          </div>
        </div>
        {community.length > 0 ? (
          <div>
            <p className="text-sm font-medium">{t("footer.community")}</p>
            <div className="mt-3 flex flex-col gap-2 text-sm text-muted-foreground">
              {community.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="hover:text-foreground"
                  target="_blank"
                  rel="noreferrer"
                >
                  {t(`footer.${link.key}`)}
                </a>
              ))}
            </div>
          </div>
        ) : null}
      </div>
      <div className="border-t border-border/60">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-4 py-4 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            © {year} {getSiteName()}
          </p>
          <p>{t("site.notAffiliated")}</p>
        </div>
      </div>
    </footer>
  );
}
