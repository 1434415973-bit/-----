import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import GlassSurface from "@/components/GlassSurface";
import { jellyHoverClass } from "@/lib/jellyHover";
import { GLASS_CTA_SWEEP } from "@/lib/glassCta";
import { useSocial } from "@/context/SocialContext";

type UserMenuProps = {
  open: boolean;
  onClose: () => void;
  anchorRect?: DOMRect;
};

type MenuPage = "main" | "settings";

export function UserMenu({ open, onClose, anchorRect }: UserMenuProps) {
  const { user, logout } = useAuth();
  const { openProfile } = useSocial();
  const menuRef = useRef<HTMLDivElement>(null);
  const [activePage, setActivePage] = useState<MenuPage>("main");

  // 设置项状态 (Demo)
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [beamBrightness, setBeamBrightness] = useState(80);
  const [notifications, setNotifications] = useState(true);
  const [privacySearch, setPrivacySearch] = useState(true);

  useEffect(() => {
    if (!open) {
      setActivePage("main");
      return;
    }

    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    const timer = setTimeout(() => {
      window.addEventListener("click", handleClickOutside);
    }, 0);
    window.addEventListener("keydown", handleEsc);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("click", handleClickOutside);
      window.removeEventListener("keydown", handleEsc);
    };
  }, [open, onClose]);

  if (!open || !user) return null;

  const isMobile = window.innerWidth < 1024;
  const style: React.CSSProperties = isMobile
    ? { bottom: "20px", left: "50%", transform: "translateX(-50%)" }
    : anchorRect 
      ? { 
          bottom: `${window.innerHeight - anchorRect.top + 12}px`, 
          left: `${anchorRect.left}px` 
        }
      : { bottom: "80px", left: "20px" };

  const renderMainMenu = () => (
    <>
      {/* 用户顶部卡片 */}
      <button 
        onClick={() => {
          openProfile(user.name);
          onClose();
        }}
        className="group relative w-full overflow-hidden p-6 pb-4 text-left transition-colors hover:bg-white/60"
      >
        <span className={GLASS_CTA_SWEEP} aria-hidden />
        <div className="flex flex-col items-center gap-3">
          <div className="relative h-20 w-20 overflow-hidden rounded-full border-2 border-white/30 shadow-inner transition-transform group-hover:scale-105">
            <img
              src={user.avatar}
              alt={user.name}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-1.5">
              <h3 className="text-lg font-bold tracking-tight text-neutral-900">
                {user.name}
              </h3>
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-600">
                首批居民
              </span>
            </div>
            <p className="text-xs font-medium text-neutral-500">
              灵感探索者 · LV.5
            </p>
          </div>
        </div>

        {/* 统计数据 */}
        <div className="mt-6 flex justify-between border-t border-neutral-100/50 pt-4">
          <div className="flex flex-col items-center">
            <span className="text-sm font-bold text-neutral-900">12</span>
            <span className="text-[10px] uppercase tracking-wider text-neutral-400">发布</span>
          </div>
          <div className="flex flex-col items-center border-x border-neutral-100/50 px-6">
            <span className="text-sm font-bold text-neutral-900">88</span>
            <span className="text-[10px] uppercase tracking-wider text-neutral-400">获赞</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-sm font-bold text-neutral-900">45</span>
            <span className="text-[10px] uppercase tracking-wider text-neutral-400">收藏</span>
          </div>
        </div>
      </button>

      {/* 菜单操作区 */}
      <div className="flex flex-col gap-0.5 p-2 bg-white/40">
        <button 
          onClick={() => {
            openProfile(user.name);
            onClose();
          }}
          className={`flex items-center gap-3 rounded-xl px-4 py-2.5 text-left text-sm font-medium text-neutral-700 transition-all hover:bg-white/60 hover:text-neutral-900 ${jellyHoverClass}`}
        >
          <span className="text-lg">👤</span>
          个人主页
        </button>
        <button className={`flex items-center gap-3 rounded-xl px-4 py-2.5 text-left text-sm font-medium text-neutral-700 transition-all hover:bg-white/60 hover:text-neutral-900 ${jellyHoverClass}`}>
          <span className="text-lg">✨</span>
          我的灵感
        </button>
        <button className={`flex items-center gap-3 rounded-xl px-4 py-2.5 text-left text-sm font-medium text-neutral-700 transition-all hover:bg-white/60 hover:text-neutral-900 ${jellyHoverClass}`}>
          <span className="text-lg">🔖</span>
          收藏与点赞
        </button>
        <button className={`flex items-center gap-3 rounded-xl px-4 py-2.5 text-left text-sm font-medium text-neutral-700 transition-all hover:bg-white/60 hover:text-neutral-900 ${jellyHoverClass}`}>
          <span className="text-lg">🏆</span>
          成就勋章
        </button>
        <button 
          onClick={(e) => {
            e.stopPropagation();
            setActivePage("settings");
          }}
          className={`flex items-center gap-3 rounded-xl px-4 py-2.5 text-left text-sm font-medium text-neutral-700 transition-all hover:bg-white/60 hover:text-neutral-900 ${jellyHoverClass}`}
        >
          <span className="text-lg">⚙️</span>
          偏好设置
        </button>
        <button className={`flex items-center gap-3 rounded-xl px-4 py-2.5 text-left text-sm font-medium text-neutral-700 transition-all hover:bg-white/60 hover:text-neutral-900 ${jellyHoverClass}`}>
          <span className="text-lg">💬</span>
          反馈建议
        </button>
        <div className="my-1 h-px bg-neutral-200/50 mx-2" />
        <button
          onClick={() => {
            logout();
            onClose();
          }}
          className={`flex items-center gap-3 rounded-xl px-4 py-2.5 text-left text-sm font-medium text-red-500 transition-all hover:bg-red-50/60 ${jellyHoverClass}`}
        >
          <span className="text-lg">🚪</span>
          退出登录
        </button>
      </div>
    </>
  );

  const renderSettings = () => (
    <div className="flex flex-col">
      <div className="flex items-center gap-3 border-b border-neutral-100/50 p-4">
        <button 
          onClick={(e) => {
            e.stopPropagation();
            setActivePage("main");
          }}
          className={`rounded-full p-1.5 hover:bg-neutral-100 ${jellyHoverClass}`}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
        <h3 className="text-base font-bold text-neutral-900">偏好设置</h3>
      </div>

      <div className="flex flex-col gap-6 p-5">
        {/* 外观设置 */}
        <section className="flex flex-col gap-3">
          <h4 className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">外观设置</h4>
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-neutral-700">深色模式</span>
            <button 
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className={`relative h-6 w-11 rounded-full transition-colors duration-200 ${theme === "dark" ? "bg-neutral-900" : "bg-neutral-200"}`}
            >
              <div className={`absolute left-1 top-1 h-4 w-4 rounded-full bg-white transition-transform duration-200 ${theme === "dark" ? "translate-x-5" : ""}`} />
            </button>
          </div>
          <div className="flex flex-col gap-2">
            <div className="flex justify-between text-[11px] font-medium text-neutral-500">
              <span>背景光束亮度</span>
              <span>{beamBrightness}%</span>
            </div>
            <input 
              type="range" 
              min="0" max="100" 
              value={beamBrightness}
              onChange={(e) => setBeamBrightness(parseInt(e.target.value))}
              className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-neutral-200 accent-neutral-900"
            />
          </div>
        </section>

        {/* 通知管理 */}
        <section className="flex flex-col gap-3">
          <h4 className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">通知管理</h4>
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-neutral-700">接收评论推送</span>
            <button 
              onClick={() => setNotifications(!notifications)}
              className={`relative h-6 w-11 rounded-full transition-colors duration-200 ${notifications ? "bg-green-500" : "bg-neutral-200"}`}
            >
              <div className={`absolute left-1 top-1 h-4 w-4 rounded-full bg-white transition-transform duration-200 ${notifications ? "translate-x-5" : ""}`} />
            </button>
          </div>
        </section>

        {/* 隐私设置 */}
        <section className="flex flex-col gap-3">
          <h4 className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">隐私设置</h4>
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-neutral-700">允许通过搜索找到我</span>
            <button 
              onClick={() => setPrivacySearch(!privacySearch)}
              className={`relative h-6 w-11 rounded-full transition-colors duration-200 ${privacySearch ? "bg-green-500" : "bg-neutral-200"}`}
            >
              <div className={`absolute left-1 top-1 h-4 w-4 rounded-full bg-white transition-transform duration-200 ${privacySearch ? "translate-x-5" : ""}`} />
            </button>
          </div>
        </section>
      </div>

      <div className="mt-2 bg-neutral-50/50 p-4 text-center">
        <p className="text-[10px] text-neutral-400">版本 v1.0.4 · 灵感由星海驱动</p>
      </div>
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-[80] pointer-events-none"
      role="presentation"
    >
      <div
        ref={menuRef}
        style={style}
        className={`pointer-events-auto absolute w-72 origin-bottom-left animate-menu-pop`}
      >
        <GlassSurface
          variant="frost"
          width="100%"
          height="auto"
          borderRadius={24}
          blur={20}
          backgroundOpacity={0.8}
          saturation={1.2}
          className="overflow-hidden border border-white/20 shadow-[0_20px_50px_rgba(0,0,0,0.3)] backdrop-blur-2xl"
          contentClassName="p-0 flex flex-col min-h-[400px] transition-all duration-300"
        >
          {activePage === "main" ? renderMainMenu() : renderSettings()}
        </GlassSurface>
      </div>
    </div>
  );
}

