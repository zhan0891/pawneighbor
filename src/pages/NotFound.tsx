import { Compass } from "lucide-react";
import { Screen } from "../components/layout";
import { ButtonLink, EmptyState } from "../components/ui";
import { useLang } from "../lib/i18n";

export default function NotFound() {
  const { t } = useLang();
  return (
    <Screen title={t("Not found", "页面不存在")} back="/home">
      <EmptyState icon={<Compass className="size-7" aria-hidden />} title={t("We couldn’t find that page", "找不到这个页面")} action={<ButtonLink to="/home">{t("Go to Find Care", "返回找保姆")}</ButtonLink>}>
        {t("The link may be out of date, or the demo data was reset.", "链接可能已过期，或演示数据已被重置。")}
      </EmptyState>
    </Screen>
  );
}
