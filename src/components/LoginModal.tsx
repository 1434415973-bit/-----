import { useEffect, useId, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { jellyHoverClass } from "@/lib/jellyHover";

type LoginModalProps = {
  open: boolean;
  onClose: () => void;
  onAfterLogin?: () => void;
};

export function LoginModal({ open, onClose, onAfterLogin }: LoginModalProps) {
  const { loginWithEmail, signUpWithEmail } = useAuth();
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    queueMicrotask(() => panelRef.current?.focus());
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    setEmail("");
    setPassword("");
    setUsername("");
    setError("");
    setMode("login");
  }, [open]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    let result: { error?: string };
    if (mode === "login") {
      result = await loginWithEmail(email, password);
    } else {
      result = await signUpWithEmail(email, password, username || email.split("@")[0]);
    }

    setSubmitting(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    onClose();
    onAfterLogin?.();
  };

  const fillDemo = () => {
    setEmail("demo@ideaflow.app");
    setPassword("demo123456");
    setUsername("灵感旅人");
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center"
      role="presentation"
    >
      <button
        type="button"
        aria-label="关闭登录"
        className="absolute inset-0 bg-black/25 transition-opacity"
        onClick={onClose}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="relative z-10 w-full max-w-sm rounded-2xl border border-neutral-200 bg-white p-6 text-neutral-900 shadow-xl outline-none"
      >
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 id={titleId} className="text-lg font-semibold tracking-tight">
            {mode === "login" ? "登录" : "注册"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className={`rounded-md p-2 text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-700 active:scale-95 ${jellyHoverClass}`}
            aria-label="关闭"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          {mode === "register" && (
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              maxLength={30}
              placeholder="用户名"
              className="rounded-lg border border-neutral-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-neutral-400 focus:ring-1 focus:ring-neutral-400"
            />
          )}
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="邮箱"
            className="rounded-lg border border-neutral-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-neutral-400 focus:ring-1 focus:ring-neutral-400"
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
            placeholder="密码 (至少6位)"
            className="rounded-lg border border-neutral-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-neutral-400 focus:ring-1 focus:ring-neutral-400"
          />

          {error && (
            <p className="text-xs text-red-500">{error}</p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className={`rounded-lg bg-[#ff2442] py-3 text-sm font-semibold text-white ${jellyHoverClass} hover:scale-105 active:scale-95 disabled:opacity-50`}
          >
            {submitting ? "处理中..." : mode === "login" ? "登录" : "注册"}
          </button>
        </form>

        <div className="mt-3 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}
            className="text-center text-xs text-neutral-500 hover:text-neutral-900"
          >
            {mode === "login" ? "没有账号？去注册" : "已有账号？去登录"}
          </button>
          <button
            type="button"
            onClick={fillDemo}
            className="text-center text-xs text-neutral-400 hover:text-neutral-700"
          >
            填入演示账号
          </button>
        </div>
      </div>
    </div>
  );
}
