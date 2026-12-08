import { useState, type ReactNode } from "react";
import { useNavigate } from "react-router";
import { ArrowRight, Check } from "lucide-react";
import { Screen, useBack } from "../components/layout";
import { PetAvatar } from "../components/art";
import { Button, DayStrip, cx } from "../components/ui";
import { SERVICE_ICON, dayStrip, windowOptions } from "../components/options";
import { DEFAULT_FILTERS, filtersToParams, searchProviders } from "../lib/availability";
import { OWNER, SERVICES } from "../lib/mock-data";
import type { PetKind, ServiceId, TimeWindow } from "../lib/types";
import { tr, useLang } from "../lib/i18n";
import { lPet, lService } from "../lib/mock-data-zh";

const STEPS = (): string[] => [tr("What do you need?", "你需要什么服务？"), tr("When do you need it?", "什么时候需要？"), tr("Who is it for?", "给哪只宠物？")];

/** Guided search: one question per screen, then results. */
export default function FindWizard() {
  const { t } = useLang();
  const navigate = useNavigate();
  const exit = useBack("/home");
  const [step, setStep] = useState(0);
  const [service, setService] = useState<ServiceId>("drop-in");
  const [day, setDay] = useState(0);
  const [timeWindow, setTimeWindow] = useState<TimeWindow>("evening");
  const [petIds, setPetIds] = useState(OWNER.pets.map((p) => p.id));

  const pets = OWNER.pets.filter((p) => petIds.includes(p.id)).map((p) => p.kind) as PetKind[];
  const filters = { ...DEFAULT_FILTERS, service, day, window: timeWindow, pets };
  const count = searchProviders(filters).length;
  const last = step === STEPS().length - 1;
  const canNext = step !== 2 || petIds.length > 0;

  const next = () => (last ? navigate(`/search?${filtersToParams(filters)}`) : setStep(step + 1));
  const back = () => (step === 0 ? exit() : setStep(step - 1));

  return (
    <Screen
      header={
        <header className="shrink-0 bg-bg px-5 pt-[max(14px,env(safe-area-inset-top))] pb-3">
          <div className="flex items-center justify-between">
            <button type="button" onClick={back} className="min-h-11 rounded-full px-1 text-label font-bold text-primary-pressed hover:underline">
              {step === 0 ? t("Cancel", "取消") : t("Back", "返回")}
            </button>
            <p className="text-label font-semibold text-muted">
              {t(`Step ${step + 1} of ${STEPS().length}`, `第 ${step + 1} 步，共 ${STEPS().length} 步`)}
            </p>
            <span className="w-14" />
          </div>
          <div className="mt-2 grid grid-cols-3 gap-1.5" aria-hidden>
            {STEPS().map((_, i) => (
              <span key={i} className={cx("h-1.5 rounded-full transition-colors", i <= step ? "bg-primary" : "bg-line")} />
            ))}
          </div>
        </header>
      }
      footer={
        <div className="flex flex-col gap-2">
          <Button size="lg" block onClick={next} disabled={!canNext}>
            {last ? t(`Show ${count} ${count === 1 ? "sitter" : "sitters"}`, `查看 ${count} 位保姆`) : t("Next", "下一步")}
            {!last && <ArrowRight className="size-5" aria-hidden />}
          </Button>
        </div>
      }
    >
      <div className="px-5 pt-4 pb-8" key={step}>
        <h1 className="animate-fade-up text-h1 font-extrabold" tabIndex={-1}>
          {STEPS()[step]}
        </h1>

        {step === 0 && (
          <fieldset className="mt-6">
            <legend className="sr-only">{t("Service", "服务")}</legend>
            <div className="flex flex-col gap-3">
              {SERVICES.map(lService).map((s) => {
                const Icon = SERVICE_ICON[s.id];
                const sel = s.id === service;
                return (
                  <BigOption key={s.id} selected={sel} onSelect={() => setService(s.id)} name="service">
                    <span className={cx("flex size-12 shrink-0 items-center justify-center rounded-[14px]", sel ? "bg-primary text-white" : "bg-secondary text-primary-pressed")}>
                      <Icon className="size-6" aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-h5 font-bold">{s.name}</span>
                      <span className="block text-label text-muted">{s.description}</span>
                    </span>
                  </BigOption>
                );
              })}
            </div>
          </fieldset>
        )}

        {step === 1 && (
          <div className="mt-6 flex flex-col gap-6">
            <div>
              <p className="mb-2 text-label font-semibold">{t("Day", "日期")}</p>
              <DayStrip label={t("Day", "日期")} days={dayStrip()} value={day} onChange={setDay} />
            </div>
            <fieldset>
              <legend className="mb-2 text-label font-semibold">{t("Time", "时段")}</legend>
              <div className="grid grid-cols-2 gap-3">
                {windowOptions().map((w) => (
                  <BigOption key={w.value} selected={timeWindow === w.value} onSelect={() => setTimeWindow(w.value)} name="time" compact>
                    <span className="flex flex-col gap-1.5">
                      <span className={cx(timeWindow === w.value ? "text-primary-pressed" : "text-muted")}>{w.icon}</span>
                      <span className="text-h6 font-bold">{w.label}</span>
                      <span className="text-caption text-muted">{w.value === "any" ? t("Flexible", "时间灵活") : w.sub}</span>
                    </span>
                  </BigOption>
                ))}
              </div>
            </fieldset>
          </div>
        )}

        {step === 2 && (
          <fieldset className="mt-6">
            <legend className="sr-only">{t("Pets", "宠物")}</legend>
            <p className="mb-4 text-body text-muted">{t("We’ll only show sitters who care for every pet you pick.", "只显示能照顾你所选全部宠物的保姆。")}</p>
            <div className="flex flex-col gap-3">
              {OWNER.pets.map((p) => {
                const sel = petIds.includes(p.id);
                return (
                  <label
                    key={p.id}
                    className={cx(
                      "flex min-h-[76px] cursor-pointer items-center gap-4 rounded-[20px] border-[1.5px] bg-surface p-4 transition-colors has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-primary/25",
                      sel ? "border-primary bg-secondary/40" : "border-line hover:border-primary/50",
                    )}
                  >
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={sel}
                      onChange={(e) => setPetIds((ids) => (e.target.checked ? [...ids, p.id] : ids.filter((x) => x !== p.id)))}
                    />
                    <PetAvatar kind={p.kind} size={48} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-h5 font-bold">{p.name}</span>
                      <span className="block text-label text-muted">
                        {lPet(p).kindLabel} · {lPet(p).breed}
                      </span>
                    </span>
                    <Tick on={sel} />
                  </label>
                );
              })}
            </div>
            {petIds.length === 0 && (
              <p role="alert" className="mt-3 text-label font-medium text-error">
                {t("Pick at least one pet.", "请至少选择一只宠物。")}
              </p>
            )}
          </fieldset>
        )}
      </div>
    </Screen>
  );
}

function BigOption({
  selected,
  onSelect,
  name,
  compact,
  children,
}: {
  selected: boolean;
  onSelect: () => void;
  name: string;
  compact?: boolean;
  children: ReactNode;
}) {
  return (
    <label
      className={cx(
        "relative flex cursor-pointer items-center gap-4 rounded-[20px] border-[1.5px] bg-surface transition-colors has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-primary/25",
        compact ? "min-h-[108px] items-start p-4" : "min-h-[84px] p-4",
        selected ? "border-primary bg-secondary/40" : "border-line hover:border-primary/50",
      )}
    >
      <input type="radio" name={name} className="sr-only" checked={selected} onChange={onSelect} />
      {children}
      <span className={cx(compact && "absolute top-3 right-3")}>
        <Tick on={selected} round />
      </span>
    </label>
  );
}

function Tick({ on, round }: { on: boolean; round?: boolean }) {
  return (
    <span
      aria-hidden
      className={cx(
        "flex size-6 shrink-0 items-center justify-center border-[1.5px] transition-colors",
        round ? "rounded-full" : "rounded-[8px]",
        on ? "border-primary bg-primary text-white" : "border-line-strong bg-surface text-transparent",
      )}
    >
      <Check className="size-3.5" strokeWidth={3.5} />
    </span>
  );
}
