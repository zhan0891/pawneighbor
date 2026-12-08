import { useEffect } from "react";
import { Navigate, useSearchParams } from "react-router";
import { CalendarCheck, Check, MessageCircle } from "lucide-react";
import { Screen } from "../components/layout";
import { Avatar } from "../components/art";
import { bookingWhen } from "../components/cards";
import { ButtonLink, Card, StatusBadge } from "../components/ui";
import { providerById, serviceById } from "../lib/mock-data";
import { ownerPets, useBooking } from "../lib/store";
import { money } from "../lib/pricing";
import { useLang } from "../lib/i18n";
import { lProvider, lService } from "../lib/mock-data-zh";

export default function BookingConfirmation() {
  const [params] = useSearchParams();
  const b = useBooking(params.get("id") ?? undefined);
  const { t } = useLang();
  useEffect(() => {
    document.title = `${t("Request sent", "请求已发送")} · PawNeighbor`;
  }, [t]);
  if (!b) return <Navigate to="/bookings" replace />;
  const p = lProvider(providerById(b.providerId)!);

  return (
    <Screen
      title={t("Request sent", "请求已发送")}
      back="/home"
      footer={
        <div className="flex flex-col gap-2">
          <ButtonLink to={`/bookings/${b.id}`} replace size="lg" block icon={<CalendarCheck className="size-5" aria-hidden />}>
            {t("View booking", "查看预约")}
          </ButtonLink>
          <ButtonLink to={`/messages/${p.id}`} variant="secondary" size="lg" block icon={<MessageCircle className="size-5" aria-hidden />}>
            {t(`Message ${p.firstName}`, `联系 ${p.firstName}`)}
          </ButtonLink>
        </div>
      }
    >
      <div className="flex flex-col items-center px-5 pt-8 pb-8 text-center">
        <div className="flex size-20 animate-pop items-center justify-center rounded-full bg-success-soft">
          <span className="flex size-14 items-center justify-center rounded-full bg-success text-white">
            <Check className="size-8" strokeWidth={3} aria-hidden />
          </span>
        </div>
        <h2 className="mt-5 text-h1 font-extrabold">{t("Booking requested!", "预约已提交！")}</h2>
        <p className="mt-2 max-w-xs text-body text-muted">
          {t(
            `${p.firstName} has your care instructions. ${p.responseTime.replace("Usually", "They usually")} — you'll get a message when the booking is accepted.`,
            `${p.firstName} 已收到你的照护说明，${p.responseTime}。预约被接受后你会收到消息。`,
          )}
        </p>

        <Card className="mt-6 w-full p-4 text-left">
          <div className="flex items-center gap-3 border-b border-line pb-3">
            <Avatar style={p.avatar} size={48} />
            <div className="min-w-0 flex-1">
              <p className="text-h5 font-bold">{p.name}</p>
              <p className="text-label text-muted">{lService(serviceById(b.service)).name}</p>
            </div>
            <StatusBadge status={b.status} />
          </div>
          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-body">
            <dt className="text-muted">{t("When", "时间")}</dt>
            <dd className="text-right font-medium">{bookingWhen(b)}</dd>
            <dt className="text-muted">{t("Pets", "宠物")}</dt>
            <dd className="text-right font-medium">{ownerPets(b.petIds).map((x) => x.name).join(t(" & ", " 和 "))}</dd>
            <dt className="text-muted">{t("Total (CAD)", "合计（加元）")}</dt>
            <dd className="text-right font-bold">{money(b.total, { cents: true })}</dd>
            <dt className="text-muted">{t("Booking ID", "预约编号")}</dt>
            <dd className="text-right font-mono font-semibold">{b.id}</dd>
          </dl>
        </Card>
        <p className="mt-4 text-caption text-muted">{t("Simulated request — no payment taken, no real sitter contacted.", "模拟请求——未收款，也未联系真实保姆。")}</p>
      </div>
    </Screen>
  );
}
