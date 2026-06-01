import { useEffect, useId, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import logoHeroUrl from "@/assets/logo-hero.png";
import { AnimatedMascotLogo } from "@/components/AnimatedMascotLogo";
import { IdeaFlowLogoSvg } from "@/components/IdeaFlowLogoSvg";
import GlassSurface from "@/components/GlassSurface";
import MagicRings from "@/components/MagicRings";
import { LoginModal } from "@/components/LoginModal";
import { GLASS_CTA_OUTER, GLASS_CTA_SWEEP } from "@/lib/glassCta";

/** 用 import 引入，Vite 打包时带内容哈希，避免一直命中浏览器磁盘缓存 */
const LOGO_SRC = logoHeroUrl;

/** 顶部 NEW 徽章外层：与 CTA 同款果冻 + 玻璃描边（胶囊圆角） */
const GLASS_BADGE_OUTER =
  "group relative mb-5 inline-flex overflow-visible rounded-full p-[1px] transition-[transform,box-shadow,filter] duration-[380ms] ease-[cubic-bezier(0.34,1.56,0.64,1)] bg-gradient-to-br from-white/52 via-white/[0.18] to-white/[0.06] shadow-[0_8px_36px_rgba(0,0,0,0.42),0_0_0_1px_rgba(255,255,255,0.08)_inset,inset_0_1px_0_rgba(255,255,255,0.55)] hover:bg-gradient-to-br hover:from-white/68 hover:via-white/30 hover:to-white/14 hover:shadow-[0_22px_56px_rgba(0,0,0,0.48),0_0_56px_-10px_rgba(255,255,255,0.22),inset_0_1px_0_rgba(255,255,255,0.65)] hover:brightness-[1.03] motion-safe:hover:animate-jelly-bounce motion-reduce:hover:-translate-y-1 motion-reduce:hover:shadow-[0_14px_44px_rgba(0,0,0,0.45)] active:translate-y-0 active:scale-x-[1.05] active:scale-y-[0.86] active:shadow-[0_6px_28px_rgba(0,0,0,0.38)] active:brightness-100 sm:mb-6";

/** 徽章内层（胶囊） */
const GLASS_BADGE_INNER =
  "relative flex items-center gap-2.5 overflow-hidden rounded-full bg-black/38 py-2 pl-2 pr-5 backdrop-blur-2xl backdrop-saturate-[1.65] shadow-[inset_0_1px_0_rgba(255,255,255,0.48),inset_0_-10px_24px_rgba(0,0,0,0.42),inset_0_0_0_1px_rgba(255,255,255,0.08)] transition-[background-color,box-shadow,color] duration-500 group-hover:bg-black/28 group-hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.62),inset_0_-8px_20px_rgba(0,0,0,0.32),inset_0_0_48px_rgba(255,255,255,0.06)]";

/** 胶囊顶缘反光（与圆角匹配） */
const GLASS_BADGE_GLOSS =
  "pointer-events-none absolute inset-x-3 top-0 h-[58%] rounded-full bg-[radial-gradient(ellipse_110%_95%_at_50%_-15%,rgba(255,255,255,0.38),transparent_58%)] opacity-70 mix-blend-overlay transition-opacity duration-500 group-hover:opacity-95";

/** NEW 胶囊内「IdeaFlow」：棱镜色散渐变 + 扫光（keyframes：gradient-flow） */
const BADGE_BRAND_PRISM_TEXT =
  "relative z-10 bg-clip-text text-base font-semibold tracking-tight text-transparent bg-[linear-gradient(102deg,#ecfeff_0%,#e9d5ff_14%,#fbcfe8_28%,#fef08a_42%,#a7f3d0_56%,#c4b5fd_70%,#bae6fd_84%,#ecfeff_100%)] [background-size:280%_auto] motion-safe:animate-gradient-flow motion-reduce:[background-size:100%_auto] motion-reduce:animate-none";

/** 顶栏整条：与徽章/CTA 同款果冻 + 渐变描边（全宽胶囊，略窄于 max-w-3xl） */
const GLASS_HEADER_OUTER =
  "group relative flex w-full max-w-2xl overflow-visible rounded-full p-[1px] transition-[transform,box-shadow,filter] duration-[380ms] ease-[cubic-bezier(0.34,1.56,0.64,1)] bg-gradient-to-br from-white/52 via-white/[0.18] to-white/[0.06] shadow-[0_8px_36px_rgba(0,0,0,0.42),0_0_0_1px_rgba(255,255,255,0.08)_inset,inset_0_1px_0_rgba(255,255,255,0.55)] hover:bg-gradient-to-br hover:from-white/68 hover:via-white/30 hover:to-white/14 hover:shadow-[0_22px_56px_rgba(0,0,0,0.48),0_0_56px_-10px_rgba(255,255,255,0.22),inset_0_1px_0_rgba(255,255,255,0.65)] hover:brightness-[1.03] motion-safe:hover:animate-jelly-bounce motion-reduce:hover:-translate-y-1 motion-reduce:hover:shadow-[0_14px_44px_rgba(0,0,0,0.45)] active:translate-y-0 active:scale-x-[1.05] active:scale-y-[0.86] active:shadow-[0_6px_28px_rgba(0,0,0,0.38)] active:brightness-100";

/** 顶栏右侧：与主区 NEW 徽章同款小白胶囊 */
const NAV_HEADER_PILL_CLASS =
  "relative z-10 shrink-0 cursor-pointer rounded-full border-0 bg-white px-3 py-1.5 text-[11px] font-black uppercase tracking-wider text-zinc-900 transition hover:bg-zinc-100 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/55 focus-visible:ring-offset-2 focus-visible:ring-offset-[#060607]";

const NAV_INFO = {
  features: {
    title: "功能",
    body: "没啥功能 图一乐",
  },
  about: {
    title: "关于",
    body: "本网站分为两个区域一个是关于网站制作的想法与创意收集区另一个是想说啥说啥区但是别发表违法的言论",
  },
} as const;

type NavInfoKey = keyof typeof NAV_INFO;

/** 吉祥物背后水波纹扩散（多层同心圆描边） */
function RippleHalo() {
  const size =
    "h-[min(92vw,420px)] w-[min(92vw,420px)] sm:h-[min(88vw,480px)] sm:w-[min(88vw,480px)]";
  const base =
    "absolute rounded-full border-2 shadow-[0_0_28px_rgba(255,255,255,0.10)] motion-safe:animate-ripple";
  const styles: { className: string; delay: string }[] = [
    { className: "border-white/22", delay: "0s" },
    { className: "border-white/16", delay: "0.7s" },
    { className: "border-white/10", delay: "1.4s" },
  ];
  return (
    <div
      className="pointer-events-none absolute inset-0 flex items-center justify-center motion-reduce:hidden"
      aria-hidden
    >
      {styles.map(({ className, delay }, i) => (
        <span
          key={i}
          className={`${base} ${size} ${className}`}
          style={{ animationDelay: delay }}
        />
      ))}
    </div>
  );
}

function WelcomeInfoModal({
  panel,
  onClose,
}: {
  panel: NavInfoKey;
  onClose: () => void;
}) {
  const { title, body } = NAV_INFO[panel];
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    queueMicrotask(() => panelRef.current?.focus());
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center p-4 sm:items-center"
      role="presentation"
    >
      <button
        type="button"
        aria-label="关闭"
        className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="relative z-10 w-full max-w-md rounded-2xl border border-white/12 bg-[#121214]/95 p-6 text-white shadow-[0_24px_64px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.12)] outline-none backdrop-blur-xl"
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 id={titleId} className="text-lg font-semibold tracking-tight">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-white/50 transition hover:bg-white/10 hover:text-white active:scale-95"
            aria-label="关闭"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
        <p className="text-sm leading-relaxed text-white/82">{body}</p>
      </div>
    </div>
  );
}

export function WelcomePage() {
  const navigate = useNavigate();
  const [loginOpen, setLoginOpen] = useState(false);
  const [infoPanel, setInfoPanel] = useState<NavInfoKey | null>(null);
  const [entered, setEntered] = useState(false);
  const [logoProbe, setLogoProbe] = useState<"pending" | "raster" | "svg">(
    "pending",
  );

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      requestAnimationFrame(() => setEntered(true));
    });
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    const img = new window.Image();
    img.onload = () => setLogoProbe("raster");
    img.onerror = () => setLogoProbe("svg");
    img.src = LOGO_SRC;
  }, []);

  const shell = entered
    ? "opacity-100 translate-y-0"
    : "opacity-0 translate-y-6";

  return (
    <div className="relative min-h-dvh w-full overflow-hidden bg-white">
      <div className="pointer-events-none fixed inset-0 z-0" aria-hidden>
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, rgb(255,255,255) 0%, rgb(245,245,245) 42%, rgb(20,20,22) 100%)",
          }}
        />
        <div className="absolute inset-0 opacity-[0.92]">
          <MagicRings 
            color="#e3dee8" 
            colorTwo="#dddde8" 
            ringCount={7} 
            speed={1} 
            attenuation={10} 
            lineThickness={4} 
            baseRadius={0.35} 
            radiusStep={0.1} 
            scaleRate={0.1} 
            opacity={1} 
            blur={0} 
            noiseAmount={0.1} 
            rotation={0} 
            ringGap={1.5} 
            fadeIn={0.7} 
            fadeOut={0.5} 
            followMouse={true} 
            mouseInfluence={0.4} 
            hoverScale={1.2} 
            parallax={0.15} 
            clickBurst={true} 
          />
        </div>
      </div>

      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-4 pt-5 sm:px-6 sm:pt-6">
        <div className={`pointer-events-auto ${GLASS_HEADER_OUTER}`}>
          <GlassSurface
            variant="frost"
            width="100%"
            height="auto"
            borderRadius={9999}
            borderWidth={0.055}
            backgroundOpacity={0.05}
            saturation={1}
            blur={12}
            className="w-full min-h-[48px] shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] transition-[filter] duration-500 group-hover:brightness-[1.02]"
            contentClassName="!p-0 w-full"
          >
            <div className="relative flex w-full items-center justify-start gap-2.5 px-3.5 py-2.5 sm:gap-3 sm:px-5 sm:py-3">
              <span className={GLASS_CTA_SWEEP} aria-hidden />
              <div className="relative z-10 flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-visible rounded-full bg-transparent p-0">
                  {logoProbe === "raster" ? (
                    <img
                      src={LOGO_SRC}
                      alt=""
                      width={36}
                      height={36}
                      decoding="async"
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <IdeaFlowLogoSvg className="h-full w-full rounded-[6px] object-contain shadow-sm" />
                  )}
                </div>
                <span className="font-display truncate text-sm font-bold tracking-tight text-neutral-900 sm:text-base">
                  IdeaFlow
                </span>
              </div>
              <nav
                className="relative z-10 ml-auto flex shrink-0 items-center gap-2 sm:gap-3"
                aria-label="页面导航"
              >
                <button
                  type="button"
                  className={NAV_HEADER_PILL_CLASS}
                  onClick={() => setInfoPanel("features")}
                >
                  功能
                </button>
                <button
                  type="button"
                  className={NAV_HEADER_PILL_CLASS}
                  onClick={() => setInfoPanel("about")}
                >
                  关于
                </button>
              </nav>
            </div>
          </GlassSurface>
        </div>
      </header>

      <main className="relative z-10 flex min-h-dvh w-full flex-col items-center justify-center px-5 pb-12 pt-24 sm:px-8 sm:pb-14 sm:pt-28">
        <div
          className={`relative z-10 flex w-full max-w-5xl flex-col items-center text-center transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:max-w-6xl ${shell}`}
        >
          <div className={GLASS_BADGE_OUTER} role="status">
            <div className={GLASS_BADGE_INNER}>
              <span className={GLASS_BADGE_GLOSS} aria-hidden />
              <span className={GLASS_CTA_SWEEP} aria-hidden />
              <span className="relative z-10 rounded-full bg-white px-3 py-1.5 text-[11px] font-black uppercase tracking-wider text-zinc-900">
                NEW
              </span>
              <span className={BADGE_BRAND_PRISM_TEXT}>IdeaFlow</span>
            </div>
          </div>

          <div className="relative mb-6 flex min-h-0 w-full flex-col items-center sm:mb-8">
            {/* 移除了 RippleHalo 光圈特效 */}

            <div className="relative z-20 flex w-full max-w-[min(98vw,500px)] flex-col items-center">
              {logoProbe === "pending" && (
                <div
                  className="mb-6 h-40 w-40 animate-pulse rounded-[2.5rem] bg-white/10 sm:h-44 sm:w-44"
                  aria-hidden
                />
              )}

              {logoProbe === "raster" && (
                <>
                  <div className="relative mb-4 flex w-full items-center justify-center overflow-visible bg-transparent sm:mb-5">
                    <AnimatedMascotLogo
                      src={LOGO_SRC}
                      alt="IdeaFlow，灵感无限 · 想法流动"
                      width={760}
                      height={420}
                      decoding="async"
                      fetchPriority="high"
                      className="mx-auto h-auto w-auto max-w-full bg-transparent [max-height:min(52vh,440px)] [min-width:min(100%,220px)] drop-shadow-[0_18px_42px_rgba(0,0,0,0.22)]"
                      onError={() => setLogoProbe("svg")}
                    />
                  </div>
                </>
              )}

              {logoProbe === "svg" && (
                <>
                  <div className="relative mb-6 h-48 w-48 sm:h-52 sm:w-52">
                    <IdeaFlowLogoSvg className="h-full w-full drop-shadow-[0_20px_50px_rgba(0,0,0,0.45)]" />
                  </div>
                  <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
                    <span
                      className="inline-block opacity-0 motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-safe:animate-fade-up"
                      style={{ textShadow: "0 2px 28px rgba(0,0,0,0.5)" }}
                    >
                      <span className="text-white">Idea</span>
                      <span className="text-white drop-shadow-[0_2px_18px_rgba(0,0,0,0.35)]">
                        Flow
                      </span>
                    </span>
                  </h1>
                </>
              )}
            </div>
          </div>

          <div className="relative z-10 flex w-full max-w-2xl flex-col items-stretch gap-3.5 sm:flex-row sm:justify-center sm:gap-5">
            <button
              type="button"
              onClick={() => navigate("/home")}
              className={GLASS_CTA_OUTER}
            >
              <GlassSurface
                variant="frost"
                width="100%"
                height="auto"
                borderRadius={15}
                blur={17}
                backgroundOpacity={0.055}
                saturation={1.02}
                className="min-h-[56px] w-full flex-1 text-white [border-color:rgba(255,255,255,0.14)] shadow-[inset_0_1px_0_rgba(255,255,255,0.34)]"
                contentClassName="!p-0 relative min-h-[56px] w-full overflow-hidden px-9 py-4"
              >
                <span className={GLASS_CTA_SWEEP} aria-hidden />
                <span className="relative z-10 text-base font-semibold drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]">
                  开始探索
                </span>
              </GlassSurface>
            </button>
            <button
              type="button"
              onClick={() => setLoginOpen(true)}
              className={GLASS_CTA_OUTER}
            >
              <GlassSurface
                variant="frost"
                width="100%"
                height="auto"
                borderRadius={15}
                blur={17}
                backgroundOpacity={0.055}
                saturation={1.02}
                className="min-h-[56px] w-full flex-1 text-white [border-color:rgba(255,255,255,0.14)] shadow-[inset_0_1px_0_rgba(255,255,255,0.34)]"
                contentClassName="!p-0 relative min-h-[56px] w-full overflow-hidden px-9 py-4"
              >
                <span className={GLASS_CTA_SWEEP} aria-hidden />
                <span className="relative z-10 text-base font-semibold drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]">
                  登录 / 注册
                </span>
              </GlassSurface>
            </button>
          </div>
        </div>
      </main>

      <LoginModal open={loginOpen} onClose={() => setLoginOpen(false)} />
      {infoPanel && (
        <WelcomeInfoModal
          panel={infoPanel}
          onClose={() => setInfoPanel(null)}
        />
      )}
    </div>
  );
}
