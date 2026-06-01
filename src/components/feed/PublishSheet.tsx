import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import type { FeedZone } from "@/data/mockPosts";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";
import { jellyHoverClass } from "@/lib/jellyHover";

type PublishSheetProps = {
  open: boolean;
  zone: FeedZone;
  onClose: () => void;
  onSubmit: () => void;
};

const gIdea = "linear-gradient(180deg, #ececec 0%, #e0e0e0 55%, #d4d4d4 100%)";

export function PublishSheet({ open, zone, onClose, onSubmit }: PublishSheetProps) {
  const { user } = useAuth();
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [tags, setTags] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTitle("");
    setBody("");
    setTags("");
  }, [open, zone]);

  useEffect(() => {
    if (!open) return;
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
  }, [open, onClose]);

  if (!open || !user) return null;

  const zoneLabel = zone === "idea" ? "建站灵感" : zone === "voice" ? "自由表达" : "我的";

  const labels = {
    idea: {
      title: "网站名 / 项目名",
      titlePlaceholder: "例如：星图博客",
      body: "项目描述",
      bodyPlaceholder: "大胆写下你的创意…",
    },
    voice: {
      title: "标题 / 主题",
      titlePlaceholder: "给你的表达起个头…",
      body: "你想说的话",
      bodyPlaceholder: "此时此刻的想法…",
    },
    mine: {
      title: "标题",
      titlePlaceholder: "输入标题",
      body: "内容",
      bodyPlaceholder: "输入内容",
    },
  }[zone];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const t = title.trim();
    const b = body.trim();
    if (!t || !b || submitting) return;

    const tagList = tags
      .split(/[,，\s]+/)
      .map((x) => x.trim())
      .filter(Boolean)
      .slice(0, 5);

    setSubmitting(true);

    const { error } = await supabase.from("posts").insert({
      user_id: user.id,
      zone,
      title: t,
      body: b,
      excerpt: b.slice(0, 80),
      tags: tagList.length ? tagList : [],
      cover_gradient: gIdea,
    });

    setSubmitting(false);

    if (error) {
      console.error("发布失败:", error.message);
      return;
    }

    onSubmit();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center" role="presentation">
      <button
        type="button"
        aria-label="关闭发布"
        className="absolute inset-0 bg-black/25"
        onClick={onClose}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="relative z-10 w-full max-w-md rounded-t-2xl border border-neutral-200 bg-white p-5 shadow-xl outline-none sm:rounded-2xl"
      >
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 id={titleId} className="text-lg font-semibold text-neutral-900">
            {`发布 · ${zoneLabel}`}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className={`rounded-md p-2 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700 ${jellyHoverClass}`}
            aria-label="关闭"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <label className="block text-xs font-medium text-neutral-500">
            {labels.title}
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              maxLength={80}
              className={`mt-1 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2.5 text-sm text-neutral-900 outline-none placeholder:text-neutral-400 focus:border-neutral-400 focus:ring-1 focus:ring-neutral-400 ${jellyHoverClass}`}
              placeholder={labels.titlePlaceholder}
            />
          </label>
          <label className="block text-xs font-medium text-neutral-500">
            {labels.body}
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              required
              maxLength={5000}
              rows={5}
              className={`mt-1 w-full resize-none rounded-lg border border-neutral-200 bg-white px-3 py-2.5 text-sm text-neutral-900 outline-none placeholder:text-neutral-400 focus:border-neutral-400 focus:ring-1 focus:ring-neutral-400 ${jellyHoverClass}`}
              placeholder={labels.bodyPlaceholder}
            />
          </label>
          <label className="block text-xs font-medium text-neutral-500">
            标签（可选，逗号分隔）
            <input
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              className={`mt-1 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2.5 text-sm text-neutral-900 outline-none placeholder:text-neutral-400 focus:border-neutral-400 focus:ring-1 focus:ring-neutral-400 ${jellyHoverClass}`}
              placeholder="博客, React, 动效"
            />
          </label>
          <button
            type="submit"
            disabled={submitting}
            className={`mt-1 rounded-lg bg-neutral-900 py-3 text-sm font-medium text-white hover:bg-neutral-800 ${jellyHoverClass} motion-safe:hover:shadow-md disabled:opacity-50`}
          >
            {submitting ? "发布中..." : "发布"}
          </button>
        </form>
      </div>
    </div>
  );
}
