import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { LogoMark, Wordmark } from "../components/brand";
import { useLang } from "../lib/i18n";

/** Branded splash → short loading state → Home. No login wall. */
export default function Splash() {
  const navigate = useNavigate();
  const { t } = useLang();
  const [phase, setPhase] = useState<"brand" | "loading">("brand");
  useEffect(() => {
    document.title = "PawNeighbor — Trusted care, close to home";
    const t1 = window.setTimeout(() => setPhase("loading"), 1100);
    const t2 = window.setTimeout(() => navigate("/home", { replace: true }), 2300);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [navigate]);

  return (
    <div className="relative flex h-full flex-col items-center justify-center bg-primary px-8 text-center text-white">
      <div className="flex animate-pop flex-col items-center">
        <LogoMark size={104} inverted className="drop-shadow-[0_16px_30px_rgb(0_0_0/0.18)]" />
        <h1 className="mt-6 text-[38px] leading-[44px]">
          <Wordmark tone="light" />
        </h1>
        <p className="mt-2 text-h5 font-medium text-white/90">{t("Trusted care, close to home.", "可信赖的照护，就在家附近。")}</p>
      </div>
      <div className="absolute bottom-24 flex h-10 flex-col items-center gap-2" aria-live="polite">
        {phase === "loading" && (
          <>
            <span className="flex gap-1.5" aria-hidden>
              {[0, 1, 2].map((i) => (
                <span key={i} className="size-2 animate-bounce-soft rounded-full bg-white" style={{ animationDelay: `${i * 0.15}s` }} />
              ))}
            </span>
            <span className="text-label text-white/90">{t("Finding sitters near Ottawa, ON…", "正在查找渥太华附近的保姆…")}</span>
          </>
        )}
      </div>
      <button
        type="button"
        onClick={() => navigate("/home", { replace: true })}
        className="pb-safe absolute right-4 bottom-4 min-h-11 rounded-full px-4 text-label font-semibold text-white/90 hover:bg-white/10 focus-visible:outline-white"
      >
        {t("Skip", "跳过")}
      </button>
    </div>
  );
}
