"use client";

import { PackageSearch } from "lucide-react";
import { EmptyState } from "@/components/states/empty-state";
import { useI18n } from "@/i18n/locale";

export default function NotFound() {
  const { t } = useI18n();

  return (
    <EmptyState
      icon={<PackageSearch className="size-5" />}
      title={t("empty.notFound")}
      description={t("empty.notFoundDescription")}
      actionLabel={t("empty.back")}
      actionHref="/"
    />
  );
}
