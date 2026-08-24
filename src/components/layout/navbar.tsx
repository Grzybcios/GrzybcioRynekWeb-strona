"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, LogOut, Menu, UserRound } from "lucide-react";
import { BrandWordmark } from "@/components/brand/logo";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { LoginDialog } from "@/components/layout/login-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useSession } from "@/hooks/use-session";
import { useI18n } from "@/i18n/locale";
import { cn } from "@/lib/utils";
import { getPlayerAvatarUrl } from "@/lib/market/textures";

export function Navbar() {
  const pathname = usePathname();
  const { user, logout } = useSession();
  const { t } = useI18n();
  const [loginOpen, setLoginOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: "/", label: t("nav.market") },
    { href: "/categories", label: t("nav.categories") },
    { href: "/stats", label: t("nav.stats") },
    { href: "/history", label: t("nav.history") },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link href="/" className="shrink-0">
          <BrandWordmark compact />
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-full px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                pathname === link.href && "bg-muted text-foreground",
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          <div className="hidden sm:block">
            <LanguageSwitcher />
          </div>
          <Button
            nativeButton={false}
            variant="ghost"
            size="icon"
            render={<Link href="/favorites" />}
            aria-label={t("nav.favorites")}
          >
            <Heart className="size-4" />
          </Button>

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={<Button variant="ghost" size="icon" aria-label={t("nav.profile")} />}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={getPlayerAvatarUrl(user.username, 32)}
                  alt=""
                  className="size-6 rounded-md"
                />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem
                  render={<Link href={`/market/player/${encodeURIComponent(user.username)}`} />}
                >
                  <UserRound className="size-4" />
                  {t("nav.profile")}
                </DropdownMenuItem>
                <DropdownMenuItem render={<Link href="/favorites" />}>
                  <Heart className="size-4" />
                  {t("nav.favorites")}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={logout}>
                  <LogOut className="size-4" />
                  {t("nav.logout")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button size="sm" className="hidden sm:inline-flex" onClick={() => setLoginOpen(true)}>
              {t("nav.setNick")}
            </Button>
          )}

          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-label={t("nav.menu")}
            onClick={() => setMobileOpen(true)}
          >
            <Menu className="size-4" />
          </Button>
        </div>
      </div>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="right" className="w-72">
          <SheetHeader>
            <SheetTitle>{t("nav.menu")}</SheetTitle>
          </SheetHeader>
          <div className="flex flex-col gap-1 px-3">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "rounded-xl px-3 py-2.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground",
                  pathname === link.href && "bg-muted text-foreground",
                )}
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-3">
              <LanguageSwitcher compact />
            </div>
            {!user ? (
              <Button
                className="mt-3"
                onClick={() => {
                  setMobileOpen(false);
                  setLoginOpen(true);
                }}
              >
                {t("nav.setNick")}
              </Button>
            ) : null}
          </div>
        </SheetContent>
      </Sheet>

      <LoginDialog open={loginOpen} onOpenChange={setLoginOpen} />
    </header>
  );
}
