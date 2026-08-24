"use client";

import { FavoritesProvider } from "@/hooks/use-favorites";
import { SessionProvider } from "@/hooks/use-session";
import { LocaleProvider } from "@/i18n/locale";
import { TooltipProvider } from "@/components/ui/tooltip";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <LocaleProvider>
      <SessionProvider>
        <FavoritesProvider>
          <TooltipProvider delay={200}>{children}</TooltipProvider>
        </FavoritesProvider>
      </SessionProvider>
    </LocaleProvider>
  );
}
