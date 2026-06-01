import { useEffect, useId, useRef, useState, useCallback } from "react";
import type { FeedPost } from "@/data/mockPosts";
import { useAuth } from "@/context/AuthContext";
import { useSocial } from "@/context/SocialContext";
import { supabase } from "@/lib/supabase";
import type { RealtimePostgresChangesPayload } from "@supabase/supabase-js";
import { jellyHoverClass } from "@/lib/jellyHover";

type CommentData = {
  id: string;
  author: string;
  avatar: string;
  body: string;
  time: string;
  replies?: CommentData[];
};

type CommentRow = {
  id: string;
  post_id: string;
  user_id: string;
  body: string;
  parent_id: string | null;
  created_at: string;
  profiles: { username: string; avatar_url: string | null } | null;
};

type PostDetailDrawerProps = {
  post: FeedPost | null;
  onClose: () => void;
  onToggleLike: () => void;
  onRequireLogin: () => void;
  isLoggedIn: boolean;
  liveLikes: number;
  liveComments: number;
};

function formatTime(ts: string): string {
  const diff = Date.now() - new Date(ts).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "刚刚";
  if (mins < 60) return `${mins} 分钟前`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} 小时前`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} 天前`;
  return new Date(ts).toLocaleDateString("zh-CN");
}

export function PostDetailDrawer({
  post,
  onClose,
  onToggleLike,
  onRequireLogin,
  isLoggedIn,
  liveLikes,
  liveComments,
}: PostDetailDrawerProps) {
  const { user: currentUser } = useAuth();
  const { getRelationship, follow, unfollow, openProfile } = useSocial();
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const [comments, setComments] = useState<CommentData[]>([]);
  const [newComment, setNewComment] = useState("");
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [floatingLikes, setFloatingLikes] = useState<{ id: number; x: number }[]>([]);
  const [submittingComment, setSubmittingComment] = useState(false);
  const [myLikeId, setMyLikeId] = useState<string | null>(null);

  // 加载评论
  const loadComments = useCallback(async () => {
    if (!post) return;
    const { data } = await supabase
      .from("comments")
      .select("*, profiles:user_id(username, avatar_url)")
      .eq("post_id", post.id)
      .is("parent_id", null)
      .order("created_at", { ascending: true });

    if (data) {
      const rows = data as CommentRow[];
      const loaded: CommentData[] = rows.map((row) => ({
        id: row.id,
        author: row.profiles?.username || "未知",
        avatar: row.profiles?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${row.user_id}`,
        body: row.body,
        time: formatTime(row.created_at),
      }));
      setComments(loaded);
    }
  }, [post]);

  // 检查是否已点赞
  useEffect(() => {
    if (!post || !currentUser) {
      setMyLikeId(null);
      return;
    }
    supabase
      .from("likes")
      .select("id")
      .eq("post_id", post.id)
      .eq("user_id", currentUser.id)
      .maybeSingle()
      .then(({ data }) => {
        setMyLikeId(data?.id || null);
      });
  }, [post, currentUser]);

  useEffect(() => {
    if (!post) return;
    loadComments();
  }, [post, loadComments]);

  // 实时订阅评论
  useEffect(() => {
    if (!post) return;

    const channel = supabase
      .channel(`comments-${post.id}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "comments", filter: `post_id=eq.${post.id}` },
        async (payload: RealtimePostgresChangesPayload<CommentRow>) => {
          const row = payload.new as CommentRow;
          if (!row || row.parent_id) return; // 回复暂不处理

          const { data: profile } = await supabase
            .from("profiles")
            .select("username, avatar_url")
            .eq("id", row.user_id)
            .single();

          const c: CommentData = {
            id: row.id,
            author: profile?.username || "未知",
            avatar: profile?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${row.user_id}`,
            body: row.body,
            time: formatTime(row.created_at),
          };
          setComments((prev) => [...prev, c]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [post]);

  useEffect(() => {
    if (!post) return;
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
  }, [post, onClose]);

  const handleUserClick = (author: string) => {
    openProfile(author);
  };

  const handleFollowClick = (author: string) => {
    if (!isLoggedIn) {
      onRequireLogin();
      return;
    }
    const rel = getRelationship(author);
    if (rel === "following" || rel === "friend") {
      unfollow(author);
    } else {
      follow(author);
    }
  };

  const truncateName = (name: string) => {
    return name.length > 10 ? `${name.slice(0, 10)}...` : name;
  };

  const renderFriendButton = (author: string) => {
    if (!currentUser || author === currentUser.name) return null;

    const status = getRelationship(author);

    if (status === "friend") {
      return (
        <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-bold text-neutral-400">
          互相关注
        </span>
      );
    }

    if (status === "following") {
      return (
        <button
          onClick={() => handleFollowClick(author)}
          className="rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-bold text-neutral-400 transition-all hover:bg-neutral-200"
        >
          已关注
        </button>
      );
    }

    return (
      <button
        onClick={() => handleFollowClick(author)}
        className={`rounded-full bg-blue-500 px-2 py-0.5 text-[10px] font-bold text-white transition-all hover:bg-blue-600 active:scale-95 ${jellyHoverClass}`}
      >
        {status === "follower" ? "回关" : "关注"}
      </button>
    );
  };

  const handleLikeClick = async (_e: React.MouseEvent) => {
    if (!isLoggedIn || !currentUser || !post) {
      onRequireLogin();
      return;
    }

    if (myLikeId) {
      // 取消点赞
      await supabase.from("likes").delete().eq("id", myLikeId);
      setMyLikeId(null);
    } else {
      // 点赞
      const { data } = await supabase
        .from("likes")
        .insert({ user_id: currentUser.id, post_id: post.id })
        .select("id")
        .single();
      if (data) setMyLikeId(data.id);

      const id = Date.now();
      setFloatingLikes((prev) => [...prev, { id, x: (Math.random() - 0.5) * 20 }]);
      setTimeout(() => {
        setFloatingLikes((prev) => prev.filter((f) => f.id !== id));
      }, 800);
    }

    onToggleLike();
  };

  const submitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !currentUser || !post || submittingComment) return;

    setSubmittingComment(true);
    await supabase.from("comments").insert({
      post_id: post.id,
      user_id: currentUser.id,
      body: newComment.trim(),
    });
    setSubmittingComment(false);
    setNewComment("");
  };

  const submitReply = async (parentId: string) => {
    if (!replyText.trim() || !currentUser || !post) return;

    await supabase.from("comments").insert({
      post_id: post.id,
      user_id: currentUser.id,
      body: replyText.trim(),
      parent_id: parentId,
    });

    setComments((prev) =>
      prev.map((c) => {
        if (c.id === parentId) {
          return {
            ...c,
            replies: [
              ...(c.replies || []),
              {
                id: `local-${Date.now()}`,
                author: currentUser.name,
                avatar: currentUser.avatar,
                body: replyText,
                time: "刚刚",
              },
            ],
          };
        }
        return c;
      })
    );

    setReplyText("");
    setReplyingTo(null);
  };

  if (!post) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center sm:items-stretch sm:justify-end"
      role="presentation"
    >
      <button
        type="button"
        aria-label="关闭详情"
        className="absolute inset-0 bg-black/25 transition-opacity"
        onClick={onClose}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="relative flex max-h-[min(92dvh,880px)] w-full max-w-lg flex-col rounded-t-2xl border border-neutral-200 bg-white shadow-xl outline-none sm:h-full sm:max-h-none sm:rounded-none sm:border-l sm:border-t-0 sm:border-neutral-200"
      >
        <div
          className="h-40 shrink-0 border-b border-neutral-200 sm:h-48"
          style={{
            background: post.imageUrl ? undefined : post.coverGradient,
            backgroundImage: post.imageUrl ? `url(${post.imageUrl})` : undefined,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 pb-6 pt-3 sm:px-6 sm:pb-8 sm:pt-5 no-scrollbar">
          <div className="mb-3 flex items-center justify-between gap-3">
            <span className="rounded-md border border-neutral-300 bg-neutral-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-neutral-900">
              {post.zone === "idea" ? "建站灵感" : "自由表达"}
            </span>
            <button
              type="button"
              onClick={onClose}
              className={`rounded-md p-2 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-800 ${jellyHoverClass}`}
              aria-label="关闭"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
          <h2 id={titleId} className="font-display text-xl font-semibold leading-tight tracking-tight text-neutral-900 sm:text-2xl">
            {post.title}
          </h2>
          <div className="mt-2 flex items-center gap-2">
            <button
              onClick={() => handleUserClick(post.author)}
              className="text-sm font-medium text-neutral-500 hover:text-blue-500 transition-colors"
            >
              {post.author}
            </button>
            <span className="text-sm text-neutral-300">·</span>
            <span className="text-sm text-neutral-400">{post.createdLabel}</span>
            <div className="ml-2 scale-90">
              {renderFriendButton(post.author)}
            </div>
          </div>
          <div className="mt-4 whitespace-pre-wrap text-[15px] leading-relaxed text-neutral-700">
            {post.body}
          </div>

          <div className="relative mt-6 flex flex-wrap gap-2 border-t border-neutral-100 pt-5">
            <button
              type="button"
              onClick={handleLikeClick}
              className={`relative inline-flex items-center gap-1.5 rounded-lg border px-4 py-2 text-sm font-medium transition-all duration-300 ${jellyHoverClass} hover:scale-110 active:scale-90 motion-safe:hover:shadow-sm ${
                myLikeId
                  ? "border-neutral-800 bg-neutral-900 text-white"
                  : "border-neutral-200 bg-white text-neutral-800 hover:bg-neutral-50"
              }`}
            >
              <span className={`inline-block transition-transform duration-300 ${myLikeId ? "animate-heart-pulse text-red-500" : "scale-100"}`}>
                {myLikeId ? "♥" : "♡"}
              </span>
              {liveLikes} 赞

              {floatingLikes.map((f) => (
                <span
                  key={f.id}
                  className="pointer-events-none absolute left-1/2 -top-4 -translate-x-1/2 animate-like-float text-xs font-bold text-neutral-900"
                  style={{ marginLeft: `${f.x}px` }}
                >
                  +1
                </span>
              ))}
            </button>
            <span className="inline-flex items-center rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-2 text-sm text-neutral-600">
              ◇ {liveComments} 条评论
            </span>
          </div>

          {/* 评论区 */}
          <div className="mt-8 flex flex-col gap-6">
            <h3 className="text-sm font-bold text-neutral-900">全部评论</h3>

            {isLoggedIn && (
              <form onSubmit={submitComment} className="flex flex-col gap-2">
                <textarea
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="写下你的灵感评价..."
                  className="w-full resize-none rounded-xl border border-neutral-100 bg-neutral-50 p-3 text-sm outline-none transition-all focus:border-neutral-200 focus:bg-white"
                  rows={2}
                />
                <button
                  type="submit"
                  disabled={submittingComment || !newComment.trim()}
                  className={`ml-auto rounded-lg bg-neutral-900 px-4 py-2 text-xs font-semibold text-white transition-all ${jellyHoverClass} hover:scale-105 active:scale-95 disabled:opacity-50`}
                >
                  {submittingComment ? "发送中..." : "发表评论"}
                </button>
              </form>
            )}

            <div className="flex flex-col gap-5 pb-10">
              {comments.map((c) => (
                <div key={c.id} className="flex flex-col gap-2 animate-comment-in">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <button
                        onClick={() => handleUserClick(c.author)}
                        className={`h-7 w-7 shrink-0 overflow-hidden rounded-full border border-neutral-100 bg-neutral-50 transition-transform ${jellyHoverClass}`}
                      >
                        <img
                          src={c.avatar}
                          alt={c.author}
                          className="h-full w-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = "https://api.dicebear.com/7.x/avataaars/svg?seed=fallback";
                          }}
                        />
                      </button>
                      <div className="flex flex-col min-w-0">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleUserClick(c.author)}
                            title={c.author}
                            className="truncate text-xs font-bold text-neutral-800 hover:text-blue-500 transition-colors"
                          >
                            {truncateName(c.author)}
                          </button>
                          {renderFriendButton(c.author)}
                        </div>
                        <span className="text-[10px] text-neutral-400">{c.time}</span>
                      </div>
                    </div>
                  </div>
                  <p className="pl-9 text-sm text-neutral-600">{c.body}</p>
                  {isLoggedIn && (
                    <div className="flex items-center gap-3 pl-9">
                      <button
                        onClick={() => setReplyingTo(replyingTo === c.id ? null : c.id)}
                        className="text-[11px] font-medium text-neutral-400 hover:text-neutral-900"
                      >
                        回复
                      </button>
                    </div>
                  )}

                  {c.replies?.map((r) => (
                    <div key={r.id} className="ml-13 border-l-2 border-neutral-100 pl-4 py-1 flex flex-col gap-1 animate-comment-in">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-neutral-700">{r.author}</span>
                        <span className="text-[10px] text-neutral-400">{r.time}</span>
                      </div>
                      <p className="text-[13px] text-neutral-500">{r.body}</p>
                    </div>
                  ))}

                  {replyingTo === c.id && (
                    <div className="ml-4 mt-2 overflow-hidden animate-reply-in">
                      <div className="flex gap-2">
                        <input
                          autoFocus
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          placeholder={`回复 ${c.author}...`}
                          className="flex-1 rounded-lg border border-neutral-100 bg-neutral-50 px-3 py-1.5 text-xs outline-none focus:border-neutral-200 focus:bg-white"
                        />
                        <button
                          onClick={() => submitReply(c.id)}
                          className="rounded-lg bg-neutral-900 px-3 py-1.5 text-[10px] font-bold text-white"
                        >
                          发送
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        .ml-13 { margin-left: 3.25rem; }
      `}</style>
    </div>
  );
}
