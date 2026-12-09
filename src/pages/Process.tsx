import type { ReactNode } from "react";
import { Link } from "react-router";
import { ArrowRight, FlaskConical } from "lucide-react";
import { DocPage } from "../components/layout";
import { BeforeAfter, ConfirmationLink, IADiagram, QuickLinks, Wireframes } from "./process-parts";
import { Avatar, MayaPhoto } from "../components/art";
import { providerById } from "../lib/mock-data";
import { cx } from "../components/ui";
import { useLang } from "../lib/i18n";
import { KEY_FINDINGS, TEST_RESULTS, susScoreOf } from "../data/test-results";

type Bi = { en: string; zh: string };

const INTERVIEWS: { who: Bi; context: Bi; needs: Bi }[] = [
  {
    who: { en: "Emily, 24 · student", zh: "Emily，24 岁 · 学生" },
    context: { en: "British Shorthair cat; weekend trip; roommate helped", zh: "养一只英国短毛猫；周末出行；由室友帮忙照看" },
    needs: {
      en: "Reliable, cat-experienced sitter; reasonable price; avoid escape or missed feeding; reviews; pre-chat; photo updates",
      zh: "可靠、有照顾猫经验的保姆；价格合理；避免猫跑出去或漏喂；看评价；预约前先沟通；照片动态",
    },
  },
  {
    who: { en: "Jason, 29 · full-time worker", zh: "Jason，29 岁 · 全职上班族" },
    context: { en: "Golden retriever; overtime; a friend walks the dog", zh: "养一只金毛寻回犬；常加班；由朋友帮忙遛狗" },
    needs: {
      en: "Flexible same-day availability; large-dog experience; safety; real reviews; ID verification; meet first",
      zh: "当天可灵活预约；有照顾大型犬的经验；安全；真实评价；身份核验；先见面",
    },
  },
  {
    who: { en: "Sarah, 32 · office worker", zh: "Sarah，32 岁 · 办公室职员" },
    context: { en: "Cat and small dog; week-long trip; hands over home key", zh: "养一只猫和一只小型犬；出行一周；要交出家门钥匙" },
    needs: {
      en: "Trust; communication; home & pet safety; clear instructions; photo updates; price/time comparison is hard; slow replies",
      zh: "信任；沟通；家和宠物的安全；清楚的照护说明；照片动态；难以比较价格和时间；回复慢",
    },
  },
];

const QUOTES: { who: string; en: string; zh: string }[] = [
  { who: "Emily", en: "Reliability matters most. It’s even better if they have experience with cats.", zh: "可靠最重要。如果有照顾猫的经验就更好了。" },
  { who: "Jason", en: "I’d feel safer if there were identity verification, and I’d prefer to meet the person first.", zh: "如果有身份核验我会更放心，而且我更想先和对方见个面。" },
  { who: "Sarah", en: "Trust and communication matter most because I have to give the person a key to my home.", zh: "信任和沟通最重要，因为我要把家门钥匙交给对方。" },
  { who: "Sarah", en: "I want photos or a short update after each visit.", zh: "我希望每次上门后都能收到照片或简短的动态。" },
];

const BOOKING_LINK = "/booking/new?sitter=alex&service=drop-in&day=0";

const DECISIONS: { evidence: Bi; decision: Bi; where: { label: Bi; to: string }; tradeoff: Bi }[] = [
  {
    evidence: {
      en: "All 3 participants emphasised trust/safety; Jason asked for ID verification; all wanted reviews/experience.",
      zh: "3 位受访者都强调信任和安全；Jason 希望有身份核验；所有人都想看评价和经验。",
    },
    decision: {
      en: "Results and profiles lead with verification badge, rating + review count and years of experience — price is shown but not the headline. “Recommended” sort ranks verified, well-reviewed sitters first.",
      zh: "搜索结果和保姆资料优先展示认证标识、评分与评价数、从业年数——价格会显示，但不是最突出的信息。“推荐”排序把已认证、好评多的保姆排在前面。",
    },
    where: { label: { en: "Results", zh: "搜索结果" }, to: "/search" },
    tradeoff: { en: "Cheaper unverified sitters rank lower; owners can still sort by price.", zh: "更便宜但未认证的保姆排名靠后；主人仍可以按价格排序。" },
  },
  {
    evidence: { en: "Jason wanted to meet first; Emily wanted pre-chat; Sarah disliked slow replies.", zh: "Jason 想先见面；Emily 想预约前先聊；Sarah 不喜欢回复慢。" },
    decision: {
      en: "Message CTA sits beside Book on every profile; response time is shown. No forced instant matching.",
      zh: "每个保姆资料页的“预约”按钮旁都有“发消息”按钮，并显示回复时间。不强制即时匹配。",
    },
    where: { label: { en: "Sitter profile", zh: "保姆资料" }, to: "/sitters/alex" },
    tradeoff: {
      en: "An extra conversation adds time to a same-day task, but supports trust before handing over a key.",
      zh: "多一次沟通会让当天的任务多花些时间，但能在交出钥匙前建立信任。",
    },
  },
  {
    evidence: {
      en: "Sarah found price/time comparison difficult; Jack’s Assignment 5 feedback asked for clearer totals and fees.",
      zh: "Sarah 觉得比较价格和时间很难；Jack 在第 5 次作业的反馈中希望总价和费用更清楚。",
    },
    decision: {
      en: "Per-visit price on each card; full breakdown (visit + service fee = total, CAD) before the request, pinned total in the sticky footer.",
      zh: "每张卡片显示单次价格；提交请求前显示完整明细（上门费 + 服务费 = 总价，加元），总价固定在底部栏。",
    },
    where: { label: { en: "Booking details", zh: "预约详情" }, to: BOOKING_LINK },
    tradeoff: {
      en: "Showing the fee up front may feel less ‘cheap’ than a teaser price, but avoids surprise.",
      zh: "提前显示服务费可能不如“低价引流”看起来便宜，但能避免意外。",
    },
  },
  {
    evidence: {
      en: "Sarah: clear instructions and home safety; Alex persona: incomplete pet info is a frustration.",
      zh: "Sarah：需要清楚的照护说明和家里的安全；Alex（人物画像）：宠物信息不完整让人困扰。",
    },
    decision: {
      en: "Care instructions are prefilled from pet profiles, editable and required (≥10 chars) before a booking can be requested. Home-access details are only shared after the sitter accepts.",
      zh: "照护说明会根据宠物资料预先填好，可以修改，提交预约请求前必须填写（至少 10 个字符）。进门方式只在保姆接受后才会分享。",
    },
    where: { label: { en: "Booking details", zh: "预约详情" }, to: BOOKING_LINK },
    tradeoff: { en: "One more required field in the booking form.", zh: "预约表单多了一个必填项。" },
  },
  {
    evidence: { en: "Emily and Sarah both asked for photo updates.", zh: "Emily 和 Sarah 都希望收到照片动态。" },
    decision: {
      en: "Every booking includes an automatic photo + checklist + note after the visit; this is stated on the profile, in the price box and on the update screen.",
      zh: "每次预约在上门后都会自动发送照片 + 清单 + 留言；保姆资料页、价格区域和动态页面都写明了这一点。",
    },
    where: { label: { en: "Care update", zh: "照护动态" }, to: "/bookings/PN-1987/update" },
    tradeoff: { en: "Sitters must spend a minute after each visit to send the update.", zh: "保姆每次上门后需要花一分钟发送动态。" },
  },
  {
    evidence: {
      en: "Jack’s feedback on the first high-fidelity version: Home felt too complicated and should guide the user step by step. Jason and the Maya scenario also need fast same-day care.",
      zh: "Jack 对第一版高保真原型的反馈：首页太复杂，应该一步步引导用户。Jason 和 Maya 的场景也需要快速约到当天的照护。",
    },
    decision: {
      en: "Home has one primary action, ‘Find a sitter’, which opens a guided search asking one question per screen (service → when → which pets) with a progress bar. A ‘Need care tonight?’ shortcut skips straight to tonight’s sitters using Maya’s defaults. Once a booking exists, Home shows it with the next step.",
      zh: "首页只有一个主要操作“找保姆”，它会打开分步搜索，每屏只问一个问题（服务 → 时间 → 哪些宠物），并带有进度条。“今晚需要照护？”快捷入口会用 Maya 的默认设置直接显示今晚可约的保姆。有预约后，首页会显示该预约和下一步。",
    },
    where: { label: { en: "Home", zh: "首页" }, to: "/home" },
    tradeoff: {
      en: "Three screens instead of one form adds taps, but each decision is simpler; the tonight shortcut keeps the urgent path to one tap.",
      zh: "用三个屏幕代替一个表单会多点几下，但每个决定更简单；“今晚”快捷入口让紧急情况仍然一步直达。",
    },
  },
  {
    evidence: {
      en: "Booking state must stay coherent for both roles (Alex persona: cancellations / no-shows).",
      zh: "预约状态对双方都必须保持一致（Alex 人物画像：取消和爽约）。",
    },
    decision: {
      en: "Bookings move pending → confirmed → completed (or cancelled). The owner sees ‘Awaiting sitter’ until the sitter accepts; in the prototype this is simulated with a labelled demo control.",
      zh: "预约状态依次为 待确认 → 已确认 → 已完成（或已取消）。在保姆接受之前，主人看到的是“等待保姆确认”；原型中用一个标明为演示的按钮来模拟。",
    },
    where: { label: { en: "Bookings", zh: "预约" }, to: "/bookings" },
    tradeoff: {
      en: "A request/accept step is slower than instant booking but sets honest expectations.",
      zh: "“请求 / 接受”这一步比即时预约慢，但能给出真实的预期。",
    },
  },
];

const FEEDBACK: { who: string; check: Bi; proposed: Bi; refinement: Bi; retest: Bi }[] = [
  {
    who: "Rachel",
    check: { en: "Booking button on the sitter profile should be easier to find.", zh: "保姆资料页上的预约按钮应该更容易找到。" },
    proposed: { en: "Make the Book action prominent and always visible on the profile.", zh: "让预约操作在资料页上醒目并始终可见。" },
    refinement: {
      en: "Book is a full-width sticky footer button (with price) that never scrolls away; Message sits beside it.",
      zh: "“预约”是固定在底部的通栏按钮（带价格），滚动时不会消失；“发消息”按钮在它旁边。",
    },
    retest: { en: "Retested in A7 (Tester 1): booked without help — the sticky Book button was found straight away.", zh: "第 7 次作业复测（Tester 1）：无需帮助完成预约——一下就找到了固定在底部的预约按钮。" },
  },
  {
    who: "Jack",
    check: { en: "Total price and fees need to be clear before confirming.", zh: "确认前需要清楚看到总价和费用。" },
    proposed: { en: "Show an itemised price and the final total before the booking request.", zh: "在提交预约请求前显示分项价格和最终总价。" },
    refinement: {
      en: "Itemised breakdown (visit + service fee = total CAD) plus the total pinned beside the Request button; the sitter sees their payout separately.",
      zh: "分项明细（上门费 + 服务费 = 总价，加元），总价固定在“请求预约”按钮旁；保姆收入单独显示。",
    },
    retest: { en: "Retested in A7 (Tester 2): read the total in 14 s but asked “Is everything included?” → the total was made more prominent after testing.", zh: "第 7 次作业复测（Tester 2）：14 秒看到总价，但问了“全部都包含了吗？”→ 测试后把总价做得更醒目。" },
  },
  {
    who: "Elv",
    check: { en: "It wasn’t clear that photo updates are sent automatically after a visit.", zh: "不清楚上门后会自动发送照片动态。" },
    proposed: { en: "State that photo updates are included wherever the owner decides to book.", zh: "在主人决定预约的每个地方都说明包含照片动态。" },
    refinement: {
      en: "“Photo update included” appears on the profile, booking form and booking progress tracker, and the update screen explains when updates are sent.",
      zh: "保姆资料页、预约表单和预约进度条上都写着“包含照片动态”，动态页面也说明了何时发送。",
    },
    retest: { en: "In A7/A8 testing only 2 of 5 found the update on their own → after testing, a care update card was added to Home, the booking and the chat.", zh: "第 7、8 次作业测试中 5 人只有 2 人自己找到照片动态 → 测试后在首页、预约详情和聊天里加了照护动态入口。" },
  },
];

export default function Process() {
  const { t } = useLang();
  const alex = providerById("alex")!;
  const pick = (b: Bi) => t(b.en, b.zh);
  return (
    <DocPage
      title={t("Research, decisions & test log", "研究、设计决策与测试记录")}
      intro={t(
        <>
          How the PawNeighbor prototype traces back to earlier MAD9034 coursework (interviews, personas, scenario, Assignment 5 paper prototype). Sources: the
          student’s project notes summarised in <code className="rounded bg-surface px-1">PROJECT_SPEC.md</code>. Interviews were small and qualitative (n = 3) — they
          show needs to design for, not market-wide statistics.
        </>,
        <>
          说明 PawNeighbor 原型如何对应此前 MAD9034 的课程作业（访谈、人物画像、场景、第 5 次作业的纸面原型）。资料来源：学生项目笔记，汇总于{" "}
          <code className="rounded bg-surface px-1">PROJECT_SPEC.md</code>。访谈规模小、属于定性研究（n = 3）——它们说明需要满足的需求，而不是全市场的统计数据。
        </>,
      )}
    >
      <QuickLinks />

      <Section id="research" title={t("1. Interview findings (n = 3)", "1. 访谈发现（n = 3）")}>
        <div className="overflow-x-auto rounded-card border border-line bg-surface">
          <table className="w-full min-w-[640px] text-left text-label">
            <thead className="bg-bg text-muted">
              <tr>
                <th className="px-4 py-2.5 font-semibold">{t("Participant", "受访者")}</th>
                <th className="px-4 py-2.5 font-semibold">{t("Context", "背景")}</th>
                <th className="px-4 py-2.5 font-semibold">{t("Needs / pain points", "需求 / 痛点")}</th>
              </tr>
            </thead>
            <tbody>
              {INTERVIEWS.map((r) => (
                <tr key={r.who.en} className="border-t border-line align-top">
                  <td className="px-4 py-3 font-semibold">{pick(r.who)}</td>
                  <td className="px-4 py-3">{pick(r.context)}</td>
                  <td className="px-4 py-3">{pick(r.needs)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-5 grid gap-3 md:grid-cols-2">
          {QUOTES.map((q) => (
            <blockquote key={q.en} className="rounded-card border-l-4 border-primary bg-surface p-4 text-body">
              “{q.en}”
              {t(null, <span className="mt-1 block text-label text-muted">（译文：{q.zh}）</span>)}
              <footer className="mt-1 text-label text-muted">
                — {q.who}, {t("interview", "访谈")}
              </footer>
            </blockquote>
          ))}
        </div>
        <p className="mt-4 text-body">
          {t(
            <>
              <strong>Themes:</strong> trust, reliability and safety (all three); evidence such as experience, reviews and verification (all three); availability;
              communication; clear instructions; photo updates.
            </>,
            <>
              <strong>主题：</strong>信任、可靠与安全（3 人都提到）；经验、评价和认证等可信依据（3 人都提到）；可预约时间；沟通；清楚的照护说明；照片动态。
            </>,
          )}
        </p>
      </Section>

      <Section id="personas" title={t("2. Personas", "2. 人物画像")}>
        <div className="grid gap-4 md:grid-cols-2">
          <PersonaCard
            badge={t("Primary persona", "主要人物画像")}
            name={t("Maya Chen, 30", "Maya Chen，30 岁")}
            avatar={<MayaPhoto className="size-14" alt={t("Persona photo of Maya Chen", "用户画像 Maya Chen 的照片")} />}
            role={t("Office professional (hybrid), Ottawa · cat Milo + small dog Coco", "办公室职员（混合办公），渥太华 · 猫 Milo + 小型犬 Coco")}
            quote={t(
              "I need someone I can trust with my pets and my home, especially when plans change at the last minute.",
              "我需要一个能放心托付宠物和家的人，尤其是计划临时变动的时候。",
            )}
            goals={t(
              ["Quickly find a trustworthy nearby caregiver", "Compare availability, reviews and experience", "Receive photo/status updates"],
              ["快速找到附近值得信任的照护者", "比较可预约时间、评价和经验", "收到照片 / 状态动态"],
            )}
            frustrations={t(
              ["Hard to assess trust", "Last-minute availability", "Time spent comparing prices and messaging"],
              ["难以判断是否可信", "临时找人难", "比较价格和来回沟通很花时间"],
            )}
          />
          <PersonaCard
            badge={t("Secondary persona", "次要人物画像")}
            name={t("Alex Morgan, 31", "Alex Morgan，31 岁")}
            avatar={<Avatar style={alex.avatar} size={56} />}
            role={t("Freelance pet care provider, 3–5 yrs, evenings & weekends, Ottawa", "自由职业宠物照护者，3–5 年经验，晚上和周末有空，渥太华")}
            quote={t(
              "I want steady local clients, but clear pet instructions and reliable bookings matter just as much as pay.",
              "我想要稳定的本地客户，但清楚的宠物照护说明和可靠的预约与报酬同样重要。",
            )}
            goals={t(
              ["Build reputation and repeat clients", "Predictable schedule, less travel", "Complete care instructions before accepting"],
              ["建立口碑和回头客", "日程可预期，少跑路", "接单前拿到完整的照护说明"],
            )}
            frustrations={t(
              ["Cancellations and no-shows", "Incomplete pet information", "Too much back-and-forth"],
              ["取消和爽约", "宠物信息不完整", "来回沟通太多"],
            )}
          />
        </div>
        <p className="mt-3 text-caption text-muted">
          {t("Persona quotes are synthesised from research, not verbatim participant quotes.", "人物画像中的引语是根据研究归纳的，不是受访者的原话。")}
        </p>
      </Section>

      <Section id="scenario" title={t("3. Scenario & usability task", "3. 场景与可用性测试任务")}>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-card border border-line bg-surface p-5">
            <p className="text-caption font-semibold tracking-wide text-primary uppercase">{t("Primary scenario (Assignment 4)", "主要场景（第 4 次作业）")}</p>
            <p className="mt-2 text-body">
              {t(
                "Maya learns at work that she has to stay late tonight and her friend is unavailable. Between meetings she searches for trustworthy nearby care for Milo and Coco this evening, reviews profiles, experience and reviews, checks availability and price, contacts a sitter, books, shares care instructions and receives a photo/status update. Limited time and home-access safety matter.",
                "Maya 在公司得知今晚要加班，而她的朋友没空帮忙。她在会议间隙为 Milo 和 Coco 搜索附近值得信任的今晚照护：查看资料、经验和评价，确认可预约时间和价格，联系保姆、预约、分享照护说明，并收到照片 / 状态动态。时间紧、进门安全都很重要。",
              )}
            </p>
          </div>
          <div className="rounded-card border border-line bg-surface p-5">
            <p className="text-caption font-semibold tracking-wide text-primary uppercase">
              {t("Participant task (don’t say where to click)", "给测试者的任务（不要提示点哪里）")}
            </p>
            <p className="mt-2 text-h5 font-semibold">
              {t(
                "“You unexpectedly need to work late tonight. Find and book a trustworthy nearby pet sitter who is available this evening. Make sure the sitter knows how to care for your pets, then check the care update.”",
                "“你今晚临时要加班。找到并预约一位附近、今晚有空、值得信任的宠物保姆。确保保姆知道怎么照顾你的宠物，然后查看照护动态。”",
              )}
            </p>
          </div>
          <div className="rounded-card border border-dashed border-line-strong/60 bg-bg p-5 md:col-span-2">
            <p className="flex items-center gap-2 text-caption font-semibold tracking-wide text-warning uppercase">
              <FlaskConical className="size-4" aria-hidden /> {t("Out of scope for this prototype", "不在本原型范围内")}
            </p>
            <p className="mt-2 text-body">
              {t(
                "A sitter-side flow for Alex (accept a request, send the care update) was explored and then removed, to keep the prototype focused on the pet-owner scenario that was tested. Alex’s needs still shaped the owner flow: required care instructions and clear booking status.",
                "曾为 Alex 探索过保姆端流程（接受请求、发送照护动态），之后为了让原型聚焦于被测试的宠物主人场景而删除。Alex 的需求仍然影响了主人端流程：必填的照护说明和清楚的预约状态。",
              )}
            </p>
          </div>
        </div>
      </Section>

      <Section id="wireframes" title={t("4. Assignment 5 low-fidelity prototype", "4. 第 5 次作业低保真原型")}>
        <Wireframes />
      </Section>

      <Section id="ia" title={t("5. Information architecture", "5. 信息架构")}>
        <IADiagram />
        <h3 className="mt-10 mb-3 text-h4 font-extrabold">{t("Main task flow", "主要任务流程")}</h3>
        <ol className="flex flex-wrap items-center gap-2 text-label">
          {(
            [
              [t("Splash", "启动页"), "/"],
              [t("Home", "首页"), "/home"],
              [t("Guided search (3 steps)", "分步搜索（3 步）"), "/find"],
              [t("Results + filters", "搜索结果 + 筛选"), "/search"],
              [t("Sitter profile", "保姆资料"), "/sitters/alex"],
              [t("Booking details", "预约详情"), BOOKING_LINK],
              [t("Confirmation", "确认页"), null],
              [t("Booking detail", "预约记录"), "/bookings/PN-1987"],
              [t("Care update", "照护动态"), "/bookings/PN-1987/update"],
            ] as [string, string | null][]
          ).map(([label, to], i, arr) => {
            const cls = cx(
              "rounded-full border px-3 py-1.5 font-semibold hover:border-primary",
              i >= 3 && i <= 7 ? "border-primary bg-secondary text-primary-pressed" : "border-line bg-surface",
            );
            return (
              <li key={i} className="flex items-center gap-2">
                {to ? (
                  <Link to={to} className={cls}>
                    {label}
                  </Link>
                ) : (
                  <ConfirmationLink className={cls}>{label}</ConfirmationLink>
                )}
                {i < arr.length - 1 && <ArrowRight className="size-4 text-muted" aria-hidden />}
              </li>
            );
          })}
        </ol>
        <p className="mt-3 text-label text-muted">
          {t(
            "Highlighted = main feature flow (5 screens). Branches: pre-booking chat from the profile; post-booking Messages. “Confirmation” opens the confirmation for your open request, or creates a sample request with Alex. “Booking detail” and “Care update” open the seeded completed booking PN-1987.",
            "高亮 = 主要功能流程（5 个页面）。分支：从保姆资料页进入预约前聊天；预约后的消息。“确认页”会打开你当前待处理请求的确认页，没有的话会先创建一个与 Alex 的示例请求。“预约记录”和“照护动态”打开预置的已完成预约 PN-1987。",
          )}
        </p>
      </Section>

      <Section id="decisions" title={t("6. Research → design decisions", "6. 研究 → 设计决策")}>
        <div className="flex flex-col gap-3">
          {DECISIONS.map((d) => (
            <div key={d.decision.en} className="grid gap-3 rounded-card border border-line bg-surface p-4 md:grid-cols-[1fr_1.4fr_1fr]">
              <div>
                <p className="text-caption font-semibold text-muted uppercase">{t("Evidence", "依据")}</p>
                <p className="mt-1 text-label">{pick(d.evidence)}</p>
              </div>
              <div>
                <p className="text-caption font-semibold text-muted uppercase">{t("Decision", "决策")}</p>
                <p className="mt-1 text-label">{pick(d.decision)}</p>
                <Link to={d.where.to} className="mt-1 inline-block text-label font-semibold text-primary hover:underline">
                  {t("See it", "查看")}: {pick(d.where.label)} →
                </Link>
              </div>
              <div>
                <p className="text-caption font-semibold text-muted uppercase">{t("Trade-off", "取舍")}</p>
                <p className="mt-1 text-label">{pick(d.tradeoff)}</p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section id="feedback" title={t("7. Paper prototype feedback → before & after", "7. 纸面原型反馈 → 改进前后对比")}>
        <p className="mb-4 max-w-3xl text-body text-muted">
          {t(
            "Feedback from three people who tested the Assignment 5 paper prototype (classmates Rachel and Jack, and Elv), and how this high-fidelity version responds. Feedback is summarised in our own words (no verbatim quotes).",
            "三位测试者（同学 Rachel、Jack，以及 Elv）对第 5 次作业纸面原型的反馈，以及这个高保真版本如何回应。反馈为我们自己的概述（不是原话）。",
          )}
        </p>
        <div className="grid gap-3 md:grid-cols-3">
          {FEEDBACK.map((h) => (
            <div key={h.who} className="flex flex-col rounded-card border border-line bg-surface p-4">
              <p className="text-h6 font-bold">{h.who}</p>
              <p className="mt-1 text-caption font-semibold text-muted uppercase">{t("Feedback", "反馈")}</p>
              <p className="mt-1 text-label">{pick(h.check)}</p>
              <p className="mt-3 text-caption font-semibold text-muted uppercase">{t("Change in Assignment 6", "第 6 次作业中的改动")}</p>
              <p className="mt-1 text-label">{pick(h.refinement)}</p>
            </div>
          ))}
        </div>

        <div id="before-after" className="mt-8 flex scroll-mt-20 flex-col gap-6">
          <BeforeAfter
            n={1}
            title={t("Booking button discoverability", "预约按钮是否容易找到")}
            who="Rachel"
            feedback={pick(FEEDBACK[0].check)}
            before="process/a5/a5-3-profile.jpg"
            beforeAlt={t("Assignment 5 sketch of the sitter profile: Book button at the bottom of the content", "第 5 次作业的保姆资料页草图：预约按钮在内容最下方")}
            beforeNote={t(
              "Book sat at the end of the profile content, below the bio, so it could scroll out of view.",
              "预约按钮位于资料内容末尾、简介下方，滚动时可能看不到。",
            )}
            after="process/after/booking-button.png"
            afterAlt={t(
              "Assignment 6 sitter profile with a sticky footer containing Message and Book · $28 buttons",
              "第 6 次作业的保姆资料页：底部固定栏包含“发消息”和“预约 · $28”按钮",
            )}
            changes={t(
              [
                "Sticky footer: “Book · $28” is always visible while scrolling the profile.",
                "Full-width primary button with the price inside, plus Message beside it for pre-booking questions.",
                "Service choice on the profile carries straight into the booking form.",
              ],
              ["底部固定栏：滚动资料页时“预约 · $28”始终可见。", "通栏主按钮内含价格，旁边是“发消息”按钮，方便预约前提问。", "在资料页选择的服务会直接带入预约表单。"],
            )}
            tryIt={{ label: t("Open Alex’s profile", "打开 Alex 的资料"), to: "/sitters/alex" }}
          />
          <BeforeAfter
            n={2}
            title={t("Price breakdown and total cost", "价格明细与总价")}
            who="Jack"
            feedback={pick(FEEDBACK[1].check)}
            before="process/a5/a5-4-booking.jpg"
            beforeAlt={t("Assignment 5 sketch of booking details: a price summary line and Total $31.00", "第 5 次作业的预约详情草图：一行价格汇总和 Total $31.00")}
            beforeNote={t("A single “Price summary” line and the total — it wasn’t clear what made up $31.", "只有一行“价格汇总”和总价——看不出 $31 是怎么组成的。")}
            after="process/after/price-breakdown.png"
            afterAlt={t(
              "Assignment 6 booking form showing visit price $28.00, service fee $3.00 and total $31.00 CAD, with the total pinned beside Request booking",
              "第 6 次作业的预约表单：上门费 $28.00、服务费 $3.00、总价 $31.00 加元，总价固定在“请求预约”旁",
            )}
            changes={t(
              [
                "Itemised: visit price $28.00 + PawNeighbor service fee $3.00 = total $31.00 CAD.",
                "Total stays pinned next to “Request booking” in the footer.",
                "States when you’re charged and the cancellation window; sitter sees their payout separately.",
              ],
              ["分项：上门费 $28.00 + PawNeighbor 服务费 $3.00 = 总价 $31.00 加元。", "总价固定在底部栏“请求预约”按钮旁。", "说明何时扣费以及可取消的时间；保姆收入单独显示。"],
            )}
            tryIt={{ label: t("Open the booking form", "打开预约表单"), to: BOOKING_LINK }}
          />
          <BeforeAfter
            n={3}
            title={t("Photo update visibility", "照片动态是否明显")}
            who="Elv"
            feedback={pick(FEEDBACK[2].check)}
            before="process/a5/a5-6-update.jpg"
            beforeAlt={t("Assignment 5 sketch of the care update screen: a photo placeholder and the sitter’s name", "第 5 次作业的照护动态草图：一个照片占位框和保姆名字")}
            beforeNote={t(
              "The photo update appeared only on its own screen at the end of the flow; earlier screens didn’t mention it.",
              "照片动态只出现在流程末尾的单独页面上；前面的页面都没有提到。",
            )}
            after="process/after/photo-update.png"
            afterAlt={t(
              "Assignment 6 care update with an illustrated photo of Milo and Coco, the sitter’s note and a visit checklist",
              "第 6 次作业的照护动态：Milo 和 Coco 的插画照片、保姆留言和上门清单",
            )}
            changes={t(
              [
                "“Photo update included” on the profile, the booking form and the Home guide.",
                "Booking progress tracker ends with a “Photo update” step.",
                "Update shows photo, timestamp, note and checklist, and explains it is sent after every visit.",
              ],
              ["保姆资料页、预约表单和首页使用说明中都写着“包含照片动态”。", "预约进度条的最后一步是“照片动态”。", "动态页面显示照片、时间、留言和清单，并说明每次上门后都会发送。"],
            )}
            tryIt={{ label: t("Open a care update", "打开一条照护动态"), to: "/bookings/PN-1987/update" }}
          />
          <h3 className="mt-4 text-h4 font-extrabold">{t("Feedback on the first high-fidelity version (Assignment 6)", "对第一版高保真原型的反馈（第 6 次作业）")}</h3>
          <BeforeAfter
            n={4}
            title={t("Find a sitter: one-page form → guided steps", "找保姆：一页表单 → 分步引导")}
            who="Jack"
            feedback={t("Home felt too complicated; it should be simpler and guide the user step by step.", "首页太复杂，应该更简单、一步步引导用户。")}
            before="process/jack-feedback/before-home.png"
            beforeAlt={t("First high-fidelity Home: service buttons, date and time dropdowns, quick filters and sitter list on one screen", "第一版高保真首页：服务按钮、日期和时间下拉、快捷筛选和保姆列表都在一屏")}
            beforeNote={t(
              "Service, date, time, quick filters and a sitter list were all on the first screen, before the user had decided anything.",
              "服务、日期、时间、快捷筛选和保姆列表都挤在第一屏，用户还没做任何决定就要面对全部选项。",
            )}
            after="process/jack-feedback/after-step1.png"
            afterAlt={t("Guided search step 1 of 3: What do you need?", "分步搜索第 1/3 步：需要什么服务？")}
            changes={t(
              [
                "Home keeps one main action: “Find a sitter”.",
                "Guided search asks one question per screen — service → when → which pets — with a progress bar.",
                "A “Need care tonight?” shortcut keeps the urgent path to one tap.",
                "Retested: T1 “find a sitter for tonight” 5/5 without help (A7/A8).",
              ],
              ["首页只保留一个主要操作：“找保姆”。", "分步搜索每屏只问一个问题——服务 → 时间 → 宠物——并带进度条。", "“今晚需要照护？”快捷入口让紧急情况仍然一步直达。", "复测：T1“找到今晚的保姆”5/5 无需帮助（第 7、8 次作业）。"],
            )}
            tryIt={{ label: t("Try the guided search", "试试分步搜索"), to: "/find" }}
            beforeLabel={t("Before · first high-fidelity version", "改进前 · 第一版高保真")}
            afterLabel={t("After · revised after Jack’s feedback", "改进后 · 根据 Jack 反馈修改")}
          />
        </div>
      </Section>

      <Section id="test-log" title={t("8. Feedback test log", "8. 反馈测试记录")}>
        <p className="mb-4 max-w-3xl text-body text-muted">
          {t(
            "Assignment 5 review of the paper prototype. Cells marked “Not recorded” were not captured in the Assignment 5 notes. Add a new row for each Assignment 6 session, including retests of these changes on the high-fidelity prototype.",
            "第 5 次作业对纸面原型的评审。标记为“未记录”的格子在第 5 次作业的笔记中没有记录。之后每次测试新增一行，包括在高保真原型上复测这些改动。",
          )}
        </p>
        <div className="overflow-x-auto rounded-card border border-line bg-surface">
          <table className="w-full min-w-[1080px] text-left text-label">
            <thead className="bg-bg text-muted">
              <tr>
                {t(
                  ["Participant", "Prototype & task", "Completed?", "Assistance", "Observed friction", "Quote", "Proposed change", "Implemented change (A6)", "Retest outcome"],
                  ["参与者", "原型与任务", "是否完成", "是否需要帮助", "观察到的问题", "原话", "建议的改动", "已实现的改动（A6）", "复测结果"],
                ).map((h) => (
                  <th key={h} scope="col" className="px-3 py-2.5 align-bottom font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {FEEDBACK.map((f) => (
                <tr key={f.who} className="border-t border-line align-top">
                  <th scope="row" className="px-3 py-3 font-bold">
                    {f.who}
                  </th>
                  <td className="px-3 py-3">{t("Assignment 5 paper prototype review", "第 5 次作业纸面原型评审")}</td>
                  <td className="px-3 py-3 text-muted">{t("Not recorded", "未记录")}</td>
                  <td className="px-3 py-3 text-muted">{t("Not recorded", "未记录")}</td>
                  <td className="px-3 py-3">{pick(f.check)}</td>
                  <td className="px-3 py-3 text-muted">{t("Not recorded", "未记录")}</td>
                  <td className="px-3 py-3">{pick(f.proposed)}</td>
                  <td className="px-3 py-3">{pick(f.refinement)}</td>
                  <td className="px-3 py-3">{pick(f.retest)}</td>
                </tr>
              ))}
              <tr className="border-t border-line align-top">
                <th scope="row" className="px-3 py-3 font-bold">
                  Jack
                </th>
                <td className="px-3 py-3">{t("First high-fidelity prototype (A6) review", "第一版高保真原型（第 6 次作业）评审")}</td>
                <td className="px-3 py-3 text-muted">{t("Not recorded", "未记录")}</td>
                <td className="px-3 py-3 text-muted">{t("Not recorded", "未记录")}</td>
                <td className="px-3 py-3">{t("Home felt too complicated; it should be simpler and guide the user step by step.", "首页太复杂，应该更简单、一步步引导用户。")}</td>
                <td className="px-3 py-3 text-muted">{t("Not recorded", "未记录")}</td>
                <td className="px-3 py-3">{t("Break the search into steps.", "把搜索拆成几步。")}</td>
                <td className="px-3 py-3">{t("Guided search: one question per screen (service → when → pets) with a progress bar; Home keeps one “Find a sitter” button.", "分步搜索：每屏一个问题（服务 → 时间 → 宠物），带进度条；首页只保留一个“找保姆”按钮。")}</td>
                <td className="px-3 py-3">{t("Retested in A7/A8: T1 “find a sitter for tonight” 5/5 without help.", "第 7、8 次作业复测：T1“找到今晚的保姆”5/5 无需帮助。")}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-caption text-muted">
          {t("Feedback summarised from Assignments 5 and 6; names used as given in the course project. Retest results come from the A7/A8 usability tests (section 9).", "反馈概述自第 5、6 次作业；姓名沿用课程项目中的写法。复测结果来自第 7、8 次作业的可用性测试（第 9 部分）。")}
        </p>
      </Section>

      <Section id="usability" title={t("9. Usability testing results (A7 & A8)", "9. 可用性测试结果（第 7、8 次作业）")}>
        <p className="mb-4 max-w-3xl text-body text-muted">
          {t(
            "Five moderated think-aloud sessions on the high-fidelity prototype: two classmates (A7) and three people outside class (A8). Two scenarios, seven tasks, then the SUS questionnaire. Full notes per task are on the Usability testing page.",
            "在高保真原型上进行了 5 场有主持的出声思考测试：2 位同学（第 7 次作业）和 3 位班外人士（第 8 次作业）。两个场景、七个任务，最后填写 SUS 问卷。每个任务的完整记录见“可用性测试”页。",
          )}{" "}
          <Link to="/testing" className="font-semibold text-primary-pressed hover:underline">
            {t("Open the testing page →", "打开测试页 →")}
          </Link>
        </p>
        <div className="overflow-x-auto rounded-card border border-line bg-surface">
          <table className="w-full min-w-[720px] text-left text-label">
            <thead className="bg-bg text-muted">
              <tr>
                {[t("Participant", "参与者"), t("Type", "类型"), t("Success", "成功"), t("With help", "需要帮助"), t("Fail", "失败"), "SUS", t("Main observation", "主要观察")].map((h) => (
                  <th key={h} className="px-3 py-2.5 font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {TEST_RESULTS.map((r) => {
                const res = Object.values(r.tasks).map((x) => x.result);
                return (
                  <tr key={r.id} className="border-t border-line align-top">
                    <th scope="row" className="px-3 py-2.5 font-semibold">
                      {r.id}
                    </th>
                    <td className="px-3 py-2.5 text-muted">{r.type === "Classmate" ? t("Classmate", "同学") : t("Not classmate", "非同学")}</td>
                    <td className="px-3 py-2.5">{res.filter((x) => x === "success").length}</td>
                    <td className="px-3 py-2.5">{res.filter((x) => x === "help").length}</td>
                    <td className="px-3 py-2.5">{res.filter((x) => x === "fail").length}</td>
                    <td className="px-3 py-2.5 font-semibold">{susScoreOf(r.sus)}</td>
                    <td className="px-3 py-2.5">{r.notes}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <h3 className="mt-6 mb-3 text-h4 font-extrabold">{t("Findings → improvements", "发现 → 改进")}</h3>
        <div className="flex flex-col gap-2">
          {KEY_FINDINGS.map((f) => (
            <div key={f.finding} className="grid gap-2 rounded-card border border-line bg-surface p-4 md:grid-cols-[1.2fr_1.2fr_auto]">
              <div>
                <p className="text-label font-bold">{t(f.finding, f.findingZh)}</p>
                <p className="text-caption text-muted">{f.evidence}</p>
              </div>
              <div>
                <p className="text-label text-primary-pressed">→ {t(f.improvement, f.improvementZh)}</p>
                {f.done && <p className="mt-1 text-caption text-success">{t(f.done.en, f.done.zh)}</p>}
              </div>
              <span
                className={cx(
                  "self-start rounded-full px-2.5 py-1 text-caption font-bold whitespace-nowrap",
                  f.done ? "bg-success-soft text-success" : f.priority === "High" ? "bg-warning-soft text-warning" : "bg-chip text-muted",
                )}
              >
                {f.done ? t("✓ Done", "✓ 已完成") : f.priority === "High" ? t("High", "高") : t("Medium", "中")}
              </span>
            </div>
          ))}
        </div>
      </Section>

      <Section id="limits" title={t("10. Mock data & limitations", "10. 模拟数据与局限")}>
        <ul className="list-disc space-y-1.5 pl-5 text-body">
          {t(
            [
              "All sitters, reviews, ratings, prices (CAD, illustrative), verification badges and messages are fictional. Maya and Alex use stock persona photos; the other sitters and the pet photos are original illustrations.",
              "No backend, accounts, payments, real notifications or maps. Bookings and messages live in this browser’s localStorage (reset from Profile).",
              "Sitter replies are scripted and labelled “simulated”; acceptance and visit completion use labelled demo controls.",
              "The scenario always happens “today” with a demo clock starting at 4:20 PM Ottawa time, so the tonight task works whenever the prototype is opened.",
              "“PawNeighbor” is a working name and has not been trademark-cleared.",
            ],
            [
              "所有保姆、评价、评分、价格（加元，仅作示意）、认证标识和消息都是虚构的。Maya 和 Alex 使用图库人物画像照片；其他保姆头像和宠物照片是原创插画。",
              "没有后端、账户、支付、真实通知或地图。预约和消息只保存在当前浏览器的 localStorage 中（可在个人资料页重置）。",
              "保姆的回复是预设的，并标注为“模拟”；接受预约和完成上门通过标明为演示的按钮完成。",
              "场景总是发生在“今天”，演示时钟从渥太华时间下午 4:20 开始，所以无论何时打开原型，“今晚”的任务都能完成。",
              "“PawNeighbor”是暂定名，尚未进行商标核查。",
            ],
          ).map((li) => (
            <li key={li}>{li}</li>
          ))}
        </ul>
      </Section>
    </DocPage>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="mt-12 scroll-mt-20">
      <h2 id={`${id}-h`} className="mb-4 text-h2 font-extrabold">
        {title}
      </h2>
      {children}
    </section>
  );
}

function PersonaCard({
  badge,
  name,
  avatar,
  role,
  quote,
  goals,
  frustrations,
}: {
  badge: string;
  name: string;
  avatar: ReactNode;
  role: string;
  quote: string;
  goals: string[];
  frustrations: string[];
}) {
  const { t } = useLang();
  return (
    <article className="rounded-card border border-line bg-surface p-5">
      <div className="flex items-center gap-3">
        {avatar}
        <div>
          <p className="text-caption font-semibold tracking-wide text-primary uppercase">{badge}</p>
          <h3 className="text-h4 font-bold">{name}</h3>
          <p className="text-label text-muted">{role}</p>
        </div>
      </div>
      <p className="mt-3 text-body italic">“{quote}”</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div>
          <p className="text-h6 font-bold">{t("Goals", "目标")}</p>
          <ul className="mt-1 list-disc pl-5 text-label">
            {goals.map((g) => (
              <li key={g}>{g}</li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-h6 font-bold">{t("Frustrations", "痛点")}</p>
          <ul className="mt-1 list-disc pl-5 text-label">
            {frustrations.map((g) => (
              <li key={g}>{g}</li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  );
}
