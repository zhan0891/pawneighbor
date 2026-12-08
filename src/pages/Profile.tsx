import { useState, type ReactNode } from "react";
import { Link, useNavigate } from "react-router";
import { BookOpen, ChevronRight, ClipboardList, Languages, MapPin, Palette, RotateCcw, ShieldCheck } from "lucide-react";
import { LangSwitch, Screen } from "../components/layout";
import { PetAvatar } from "../components/art";
import { Button, Card, Modal, SectionTitle } from "../components/ui";
import { OWNER } from "../lib/mock-data";
import { useStore } from "../lib/store";
import { useLang } from "../lib/i18n";
import { lPet } from "../lib/mock-data-zh";

export default function Profile() {
  const { reset, toast } = useStore();
  const { t } = useLang();
  const navigate = useNavigate();
  const [resetOpen, setResetOpen] = useState(false);

  return (
    <Screen title={t("Profile", "我的")} nav="owner">
      <div className="flex flex-col gap-6 px-5 pt-5 pb-10">
        <div className="flex items-center gap-4">
          <span className="flex size-16 items-center justify-center rounded-full bg-secondary font-heading text-h3 font-extrabold text-primary-pressed" aria-hidden>
            MC
          </span>
          <div>
            <h2 className="text-h3 font-extrabold">{OWNER.name}</h2>
            <p className="flex items-center gap-1 text-label text-muted">
              <MapPin className="size-4" aria-hidden /> {t(`${OWNER.city} · demo account`, `${OWNER.city} · 演示账号`)}
            </p>
          </div>
        </div>

        <section aria-labelledby="my-pets">
          <SectionTitle id="my-pets">{t("My pets", "我的宠物")}</SectionTitle>
          <ul className="flex flex-col gap-3">
            {OWNER.pets.map(lPet).map((p) => (
              <li key={p.id}>
                <Card className="flex gap-3 p-4">
                  <PetAvatar kind={p.kind} size={56} />
                  <div className="min-w-0">
                    <p className="text-h5 font-bold">
                      {p.name} <span className="text-label font-normal text-muted">· {p.kindLabel}{t(", ", "，")}{p.age}</span>
                    </p>
                    <p className="text-label text-muted">{p.breed}</p>
                    <p className="mt-1.5 text-label">{p.notes}</p>
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="lang-h">
          <SectionTitle id="lang-h">Language / 语言</SectionTitle>
          <Card className="flex min-h-14 items-center gap-3 px-4">
            <Languages className="size-5 text-primary" aria-hidden />
            <span className="flex-1 text-body font-semibold">{t("App language", "界面语言")}</span>
            <LangSwitch />
          </Card>
        </section>

        <section aria-labelledby="demo">
          <SectionTitle id="demo">{t("Prototype", "原型")}</SectionTitle>
          <Card className="divide-y divide-line">
            <RowLink to="/design-system" icon={<Palette className="size-5 text-primary" aria-hidden />} title={t("Design system", "设计系统")} sub={t("Colours, type, components, accessibility", "颜色、字体、组件、无障碍")} />
            <RowLink to="/process" icon={<BookOpen className="size-5 text-primary" aria-hidden />} title={t("Research & decisions", "研究与设计决策")} sub={t("Personas, scenario, trade-offs, test log", "人物画像、场景、取舍、测试记录")} />
            <RowLink to="/testing" icon={<ClipboardList className="size-5 text-primary" aria-hidden />} title={t("Usability testing", "可用性测试")} sub={t("Test plan, script and notes", "测试计划、脚本和记录")} />
            <button type="button" onClick={() => setResetOpen(true)} className="flex min-h-14 w-full items-center gap-3 px-4 text-left hover:bg-bg">
              <RotateCcw className="size-5 text-error" aria-hidden />
              <span className="flex-1">
                <span className="block text-body font-semibold">{t("Reset demo data", "重置演示数据")}</span>
                <span className="block text-caption text-muted">{t("Clears bookings and messages you created", "清除你创建的预约和消息")}</span>
              </span>
            </button>
          </Card>
        </section>

        <p className="flex items-start gap-2 text-caption text-muted">
          <ShieldCheck className="size-4 shrink-0 text-primary" aria-hidden />
          {t(
            "No real accounts, payments or personal data. Everything is stored only in this browser (localStorage).",
            "没有真实账号、付款或个人数据。所有内容只保存在当前浏览器（localStorage）中。",
          )}
        </p>
      </div>

      <Modal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        sheet={false}
        title={t("Reset demo data?", "重置演示数据？")}
        footer={
          <div className="flex flex-col gap-2">
            <Button
              variant="destructive"
              block
              onClick={() => {
                reset();
                setResetOpen(false);
                toast(t("Demo data reset", "演示数据已重置"));
                navigate("/home");
              }}
            >
              {t("Reset", "重置")}
            </Button>
            <Button variant="tertiary" block onClick={() => setResetOpen(false)}>
              {t("Cancel", "取消")}
            </Button>
          </div>
        }
      >
        <p className="text-body text-muted">
          {t("New bookings, messages and updates will be removed and the original demo scenario restored.", "新建的预约、消息和动态都会被删除，并恢复原始演示场景。")}
        </p>
      </Modal>
    </Screen>
  );
}

function RowLink({ to, icon, title, sub }: { to: string; icon: ReactNode; title: string; sub: string }) {
  return (
    <Link to={to} className="flex min-h-14 items-center gap-3 px-4 hover:bg-bg">
      {icon}
      <span className="flex-1">
        <span className="block text-body font-semibold">{title}</span>
        <span className="block text-caption text-muted">{sub}</span>
      </span>
      <ChevronRight className="size-5 text-muted" aria-hidden />
    </Link>
  );
}
