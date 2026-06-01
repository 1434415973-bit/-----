import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FeedCard } from "@/components/feed/FeedCard";
import { GlassPillHoverButton } from "@/components/GlassPillHoverButton";
import { PublishSheet } from "@/components/feed/PublishSheet";
import { PostDetailDrawer } from "@/components/feed/PostDetailDrawer";
import logoHeroUrl from "@/assets/logo-hero.png";
import BeamBackground from "@/components/BeamBackground";
import GlassControlSurface from "@/components/GlassControlSurface";
import GlassSurface from "@/components/GlassSurface";
import { IdeaFlowLogoSvg } from "@/components/IdeaFlowLogoSvg";
import { LoginModal } from "@/components/LoginModal";
import { useAuth } from "@/context/AuthContext";
import { useSocial } from "@/context/SocialContext";
import { UserMenu } from "@/components/UserMenu";
import { WackySearchInput } from "@/components/WackySearchInput";
import { UserProfileDrawer } from "@/components/social/UserProfileDrawer";
import { ChatDrawer } from "@/components/social/ChatDrawer";
import { supabase } from "@/lib/supabase";
import type { FeedPost, FeedZone } from "@/data/mockPosts";
import type { RealtimePostgresChangesPayload } from "@supabase/supabase-js";
import { jellyHoverClass } from "@/lib/jellyHover";

import { MOCK_POSTS } from "@/data/mockPosts";

const gIdea = "linear-gradient(180deg, #ececec 0%, #e0e0e0 55%, #d4d4d4 100%)";

type PostRow = {
  id: string;
  user_id: string;
  zone: string;
  title: string;
  body: string;
  excerpt: string | null;
  tags: string[] | null;
  cover_gradient: string;
  image_url: string | null;
  likes_count: number;
  comments_count: number;
  created_at: string;
  profiles: { username: string; avatar_url: string | null } | null;
};

function formatCreatedLabel(ts: string): string {
  const diff = Date.now() - new Date(ts).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "刚刚";
  if (mins < 60) return `${mins} 分钟前`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} 小时前`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} 天前`;
  if (days < 30) return `${Math.floor(days / 7)} 周前`;
  return new Date(ts).toLocaleDateString("zh-CN");
}

function rowToPost(row: PostRow): FeedPost {
  return {
    id: row.id,
    zone: row.zone as FeedZone,
    title: row.title,
    body: row.body,
    excerpt: row.excerpt || undefined,
    tags: row.tags || undefined,
    coverGradient: row.cover_gradient || gIdea,
    likes: row.likes_count,
    comments: row.comments_count,
    author: row.profiles?.username || "未知",
    createdLabel: formatCreatedLabel(row.created_at),
    imageUrl: row.image_url || undefined,
  };
}

export default function HomePage() {
  const { user } = useAuth();
  const { profileUser, closeProfile, chatUser, closeChat, openChat } = useSocial();
  const [siteLogoBroken, setSiteLogoBroken] = useState(false);
  const [zone, setZone] = useState<FeedZone>("idea");
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(true);

  const [loginOpen, setLoginOpen] = useState(false);
  const [publishOpen, setPublishOpen] = useState(false);
  const [detailPost, setDetailPost] = useState<FeedPost | null>(null);
  const [, setLiked] = useState(false);
  const [liveLikes, setLiveLikes] = useState(0);
  const [liveComments, setLiveComments] = useState(0);

  const [searchQuery, setSearchQuery] = useState("");
  const [category, setCategory] = useState("推荐");
  const [showPublishSuccess, setShowPublishSuccess] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [userMenuAnchor, setUserMenuAnchor] = useState<DOMRect | undefined>(undefined);
  const [publishZone, setPublishZone] = useState<FeedZone>("idea");

  // 加载帖子
  const fetchPosts = useCallback(async () => {
    const { data } = await supabase
      .from("posts")
      .select("*, profiles:user_id(username, avatar_url)")
      .order("created_at", { ascending: false })
      .limit(200);

    if (data) {
      setPosts((data as PostRow[]).map(rowToPost));
    }
    setLoadingPosts(false);
  }, []);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  // 实时订阅新帖子
  useEffect(() => {
    const channel = supabase
      .channel("posts-changes")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "posts" },
        async (payload: RealtimePostgresChangesPayload<PostRow>) => {
          const row = payload.new as PostRow;
          if (!row) return;

          // 获取作者信息
          const { data: profile } = await supabase
            .from("profiles")
            .select("username, avatar_url")
            .eq("id", row.user_id)
            .single();

          const post = rowToPost({ ...row, profiles: profile as PostRow["profiles"] });
          setPosts((prev) => [post, ...prev]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // 实时订阅帖子更新 (点赞数、评论数)
  useEffect(() => {
    const channel = supabase
      .channel("posts-updates")
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "posts" },
        (payload: RealtimePostgresChangesPayload<PostRow>) => {
          const updated = payload.new as PostRow;
          if (!updated) return;
          setPosts((prev) =>
            prev.map((p) =>
              p.id === updated.id
                ? { ...p, likes: updated.likes_count, comments: updated.comments_count }
                : p
            )
          );
          // 同步更新详情弹窗
          setDetailPost((d) =>
            d?.id === updated.id
              ? { ...d, likes: updated.likes_count, comments: updated.comments_count }
              : d
          );
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    if (!user && publishOpen) setPublishOpen(false);
  }, [user, publishOpen]);

  useEffect(() => {
    if (!detailPost) return;
    setLiked(false);
    setLiveLikes(detailPost.likes);
    setLiveComments(detailPost.comments);
  }, [detailPost]);

  useEffect(() => {
    setCategory("推荐");
  }, [zone]);

  const filtered = useMemo(() => {
    const combined = [...posts, ...MOCK_POSTS];
    if (zone === "mine") {
      return combined.filter((p) => p.author === user?.name);
    }
    return combined.filter((p) => p.zone === zone);
  }, [posts, zone, user]);

  const categoryOptions = useMemo(() => {
    const tagSet = new Set<string>();
    filtered.forEach((p) => p.tags?.forEach((t) => tagSet.add(t)));
    return ["推荐", ...Array.from(tagSet).sort((a, b) => a.localeCompare(b, "zh"))];
  }, [filtered]);

  const displayPosts = useMemo(() => {
    let result = filtered;
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.body.toLowerCase().includes(q) ||
          (p.excerpt?.toLowerCase().includes(q) ?? false) ||
          p.tags?.some((t) => t.toLowerCase().includes(q))
      );
    }
    if (category !== "推荐") {
      result = result.filter((p) => p.tags?.includes(category));
    }
    return result;
  }, [filtered, searchQuery, category]);

  const openCard = useCallback((post: FeedPost) => {
    setDetailPost(post);
  }, []);

  const handlePublish = useCallback(() => {
    setShowPublishSuccess(true);
    setTimeout(() => setShowPublishSuccess(false), 2000);
  }, []);

  const openLogin = () => setLoginOpen(true);

  const startPublish = useCallback(
    (z: FeedZone) => {
      if (!user) {
        setLoginOpen(true);
        return;
      }
      setPublishZone(z === "mine" ? "idea" : z);
      setPublishOpen(true);
    },
    [user],
  );

  const sidebarNavBtn = (z: FeedZone, label: string) => (
    <button
      key={z}
      type="button"
      onClick={() => setZone(z)}
      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors ${jellyHoverClass} ${
        zone === z
          ? "bg-neutral-900 text-white shadow-sm"
          : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900"
      }`}
    >
      <span className="text-base leading-none" aria-hidden>
        {z === "mine" ? "👤" : "◎"}
      </span>
      {label}
    </button>
  );

  const zoneTabsMobile = (
    <div className="flex justify-center gap-2 lg:hidden" role="tablist" aria-label="内容分区">
      <div className="min-h-9 min-w-0 flex-1">
        <GlassControlSurface
          borderRadius={10}
          allowOverflow
          className="h-full min-h-9 w-full"
          contentClassName="flex h-full min-h-9 overflow-visible rounded-[10px]"
        >
          <GlassPillHoverButton
            role="tab"
            aria-selected={zone === "idea"}
            label="建站灵感"
            ease="power3.out"
            className={`flex h-full min-h-9 w-full items-center justify-center rounded-[10px] bg-transparent px-3 py-2 text-sm font-medium ${
              zone === "idea" ? "text-neutral-900" : "text-neutral-700"
            }`}
            onClick={() => setZone("idea")}
          />
        </GlassControlSurface>
      </div>
      <div className="min-h-9 min-w-0 flex-1">
        <GlassControlSurface
          borderRadius={10}
          allowOverflow
          className="h-full min-h-9 w-full"
          contentClassName="flex h-full min-h-9 overflow-visible rounded-[10px]"
        >
          <GlassPillHoverButton
            role="tab"
            aria-selected={zone === "voice"}
            label="自由表达"
            ease="power3.out"
            className={`flex h-full min-h-9 w-full items-center justify-center rounded-[10px] bg-transparent px-3 py-2 text-sm font-medium ${
              zone === "voice" ? "text-neutral-900" : "text-neutral-700"
            }`}
            onClick={() => setZone("voice")}
          />
        </GlassControlSurface>
      </div>
      {user && (
        <div className="min-h-9 min-w-0 flex-1">
          <GlassControlSurface
            borderRadius={10}
            allowOverflow
            className="h-full min-h-9 w-full"
            contentClassName="flex h-full min-h-9 overflow-visible rounded-[10px]"
          >
            <GlassPillHoverButton
              role="tab"
              aria-selected={zone === "mine"}
              label="我的"
              ease="power3.out"
              className={`flex h-full min-h-9 w-full items-center justify-center rounded-[10px] bg-transparent px-3 py-2 text-sm font-medium ${
                zone === "mine" ? "text-neutral-900" : "text-neutral-700"
              }`}
              onClick={() => setZone("mine")}
            />
          </GlassControlSurface>
        </div>
      )}
    </div>
  );

  return (
    <div className="relative min-h-dvh min-h-screen bg-white text-neutral-900">
      <div className="flex min-h-dvh min-h-screen">
        {/* 左侧导航（大屏） */}
        <aside className="sticky top-0 hidden h-dvh w-[220px] shrink-0 flex-col border-r border-white/5 bg-white/70 backdrop-blur-2xl px-3 py-5 lg:flex">
          <Link
            to="/"
            className={`mb-8 flex items-center gap-2.5 px-2 text-neutral-900 ${jellyHoverClass}`}
          >
            <span className="flex h-10 w-10 items-center justify-center overflow-visible rounded-2xl bg-transparent p-0">
              {siteLogoBroken ? (
                <IdeaFlowLogoSvg className="h-full w-full min-h-0 min-w-0 object-contain" />
              ) : (
                <img
                  src={logoHeroUrl}
                  alt=""
                  width={40}
                  height={40}
                  decoding="async"
                  className="h-full w-full min-h-0 min-w-0 object-contain"
                  onError={() => setSiteLogoBroken(true)}
                />
              )}
            </span>
            <span className="font-display text-base font-semibold tracking-tight">IdeaFlow</span>
          </Link>

          <nav className="flex flex-col gap-1" aria-label="主导航">
            {sidebarNavBtn("idea", "建站灵感")}
            {sidebarNavBtn("voice", "自由表达")}
            {user && sidebarNavBtn("mine", "我的")}
          </nav>

          <div className="mt-6 px-1">
            {user ? (
              <button
                type="button"
                onClick={() => startPublish(zone)}
                className={`w-full rounded-2xl bg-[#ff2442] py-3 text-sm font-semibold text-white shadow-sm ${jellyHoverClass} hover:scale-105 active:scale-95 motion-safe:hover:shadow-md`}
              >
                发布
              </button>
            ) : (
              <button
                type="button"
                onClick={openLogin}
                className={`w-full rounded-2xl bg-[#ff2442] py-3 text-sm font-semibold text-white shadow-sm ${jellyHoverClass} hover:scale-105 active:scale-95 motion-safe:hover:shadow-md`}
              >
                登录
              </button>
            )}
            <p className="mt-3 px-1 text-[11px] leading-relaxed text-neutral-400">
              登录后可发布灵感与树洞，参与互动。
            </p>
          </div>

          <div className="mt-auto border-t border-neutral-100 pt-4">
            {user ? (
              <button
                type="button"
                onClick={(e) => {
                  setUserMenuAnchor(e.currentTarget.getBoundingClientRect());
                  setUserMenuOpen(true);
                }}
                className={`group relative flex w-full items-center gap-3 rounded-xl p-2 transition-colors hover:bg-neutral-50 ${jellyHoverClass}`}
              >
                <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full border border-neutral-200">
                  <img src={user.avatar} alt={user.name} className="h-full w-full object-cover" />
                </div>
                <div className="flex min-w-0 flex-1 flex-col text-left">
                  <span className="truncate text-sm font-semibold text-neutral-900">{user.name}</span>
                  <span className="text-[11px] font-medium text-neutral-400">灵感探索者</span>
                </div>
              </button>
            ) : (
              <button
                type="button"
                onClick={openLogin}
                className={`flex w-full items-center gap-2 rounded-lg px-2 py-2 text-xs text-neutral-500 hover:bg-neutral-50 ${jellyHoverClass}`}
              >
                <span aria-hidden>☰</span>
                更多
              </button>
            )}
          </div>
        </aside>

        {/* 主内容 */}
        <div className="relative isolate flex min-h-dvh min-h-screen min-w-0 flex-1 flex-col overflow-x-hidden bg-white">
          <BeamBackground variant="container" animateBeams={true} />
          <div
            className="pointer-events-none absolute inset-0 z-[1] bg-[linear-gradient(118deg,rgba(147,197,253,0.2)_0%,transparent_40%,rgba(233,213,255,0.16)_55%,transparent_72%,rgba(253,224,231,0.12)_100%)] opacity-[0.55]"
            aria-hidden
          />
          <header className="sticky top-0 z-20 border-b border-white/5 bg-white px-3 py-3 text-white backdrop-blur-2xl sm:px-5 sm:py-4">
            <div className="mx-auto flex max-w-[1400px] flex-col gap-3 lg:mx-0 lg:max-w-none">
              <div className="flex items-center gap-3 lg:hidden">
                <Link to="/" className={`flex items-center gap-2 text-neutral-900 ${jellyHoverClass}`}>
                  <span className="flex h-9 w-9 items-center justify-center overflow-visible rounded-xl bg-transparent p-0">
                    {siteLogoBroken ? (
                      <IdeaFlowLogoSvg className="h-full w-full min-h-0 min-w-0 object-contain" />
                    ) : (
                      <img
                        src={logoHeroUrl}
                        alt=""
                        width={36}
                        height={36}
                        decoding="async"
                        className="h-full w-full min-h-0 min-w-0 object-contain"
                        onError={() => setSiteLogoBroken(true)}
                      />
                    )}
                  </span>
                  <span className="font-display text-sm font-semibold">IdeaFlow</span>
                </Link>
                <div className="ml-auto flex items-center gap-3">
                  {user ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          setUserMenuAnchor(e.currentTarget.getBoundingClientRect());
                          setUserMenuOpen(true);
                        }}
                        className={`h-8 w-8 shrink-0 overflow-hidden rounded-full border border-neutral-200 ${jellyHoverClass}`}
                      >
                        <img src={user.avatar} alt={user.name} className="h-full w-full object-cover" />
                      </button>
                      <div className="w-fit shrink-0 [&:focus-within]:ring-2 [&:focus-within]:ring-neutral-900/18 [&:focus-within]:ring-offset-2 [&:focus-within]:ring-offset-white">
                        <GlassControlSurface
                          borderRadius={9999}
                          allowOverflow
                          width="auto"
                          className="inline-flex w-max min-h-8"
                          contentClassName="flex min-h-8 overflow-visible rounded-full"
                        >
                          <GlassPillHoverButton
                            label="发布"
                            ease="power3.out"
                            className="min-h-8 px-3 py-1.5 text-xs font-semibold text-neutral-900 outline-none"
                            onClick={() => startPublish(zone)}
                          />
                        </GlassControlSurface>
                      </div>
                    </div>
                  ) : (
                    <div className="w-fit shrink-0 [&:focus-within]:ring-2 [&:focus-within]:ring-neutral-900/18 [&:focus-within]:ring-offset-2 [&:focus-within]:ring-offset-white">
                      <GlassControlSurface
                        borderRadius={9999}
                        allowOverflow
                        width="auto"
                        className="inline-flex w-max min-h-8"
                        contentClassName="flex min-h-8 overflow-visible rounded-full"
                      >
                        <GlassPillHoverButton
                          label="登录"
                          ease="power3.out"
                          className="min-h-8 px-3 py-1.5 text-xs font-semibold text-neutral-900 outline-none"
                          onClick={openLogin}
                        />
                      </GlassControlSurface>
                    </div>
                  )}
                </div>
              </div>

              {zoneTabsMobile}

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
                <div className={`relative min-w-0 flex-1 rounded-full transition-all duration-300 ${jellyHoverClass} hover:scale-[1.02] active:scale-[0.98]`}>
                  <GlassSurface
                      variant="distortion"
                      width="100%"
                      height="auto"
                      borderRadius={9999}
                      borderWidth={0.05}
                      brightness={100}
                      opacity={0.95}
                      blur={12}
                      displace={0}
                      backgroundOpacity={0.8}
                      saturation={1.1}
                      distortionScale={0}
                      redOffset={0}
                      greenOffset={0}
                      blueOffset={0}
                      className="w-full min-h-[46px] border border-neutral-200 shadow-sm transition-shadow"
                      contentClassName="!p-0 relative flex min-h-[46px] w-full items-center overflow-hidden rounded-full"
                    >
                    <span className="pointer-events-none absolute left-4 top-1/2 z-10 -translate-y-1/2 text-neutral-500" aria-hidden>
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                    </span>
                    <WackySearchInput
                      value={searchQuery}
                      onChange={setSearchQuery}
                      placeholder="搜索标题、正文或标签"
                      className="pl-11"
                    />
                  </GlassSurface>
                </div>
                <div className="hidden shrink-0 gap-4 text-xs text-neutral-500 sm:flex sm:text-sm">
                  <span className="cursor-default text-neutral-600">灵感广场</span>
                  <span className="text-neutral-300">|</span>
                  <span className="cursor-default text-neutral-600">友好发言</span>
                </div>
              </div>

              <div className="-mx-1 flex gap-1.5 overflow-x-auto pb-0.5 pt-1" role="tablist" aria-label="分类">
                {categoryOptions.map((cat) => (
                  <div key={cat} className="w-max shrink-0">
                    <GlassControlSurface
                      borderRadius={9999}
                      allowOverflow
                      width="auto"
                      className="inline-flex max-w-[min(100vw-2rem,240px)]"
                      contentClassName="flex overflow-visible rounded-full"
                    >
                      <GlassPillHoverButton
                        role="tab"
                        aria-selected={category === cat}
                        label={cat}
                        ease="power3.out"
                        className={`shrink-0 rounded-full bg-transparent px-3.5 py-1.5 text-xs font-medium sm:text-[13px] ${
                          category === cat ? "text-neutral-900" : "text-neutral-700"
                        }`}
                        onClick={() => setCategory(cat)}
                      />
                    </GlassControlSurface>
                  </div>
                ))}
              </div>
            </div>
          </header>

          <main className="relative z-10 flex-1 bg-transparent text-neutral-900">
            <div className="mx-auto flex max-w-[1400px] flex-wrap bg-[#fcfcfc] px-3 pb-28 pt-4 text-center sm:px-5 sm:pb-20 sm:pt-5 lg:mx-0 lg:max-w-none lg:pr-6 lg:pl-5">
              {loadingPosts ? (
                <p className="py-20 text-center text-sm text-neutral-400">加载中...</p>
              ) : displayPosts.length === 0 ? (
                <p className="py-20 text-center text-sm text-neutral-500">
                  {filtered.length === 0
                    ? "这里还是空的，登录后发一条吧。"
                    : "没有符合筛选的内容，试试其它标签或清空搜索。"}
                </p>
              ) : (
                <div className="grid grid-cols-2 gap-x-4 gap-y-4 sm:gap-x-5 sm:gap-y-5">
                  {displayPosts.map((post) => (
                    <FeedCard key={post.id} post={post} onOpen={openCard} />
                  ))}
                </div>
              )}
            </div>
          </main>
        </div>
      </div>

      <LoginModal open={loginOpen} onClose={() => setLoginOpen(false)} />

      <UserMenu
        open={userMenuOpen}
        onClose={() => setUserMenuOpen(false)}
        anchorRect={userMenuAnchor}
      />

      <PostDetailDrawer
        post={detailPost}
        onClose={() => setDetailPost(null)}
        onToggleLike={() => {
          setLiked((prev) => {
            const next = !prev;
            setLiveLikes((n) => (next ? n + 1 : n - 1));
            return next;
          });
        }}
        onRequireLogin={() => {
          setDetailPost(null);
          setLoginOpen(true);
        }}
        isLoggedIn={!!user}
        liveLikes={liveLikes}
        liveComments={liveComments}
      />

      <PublishSheet
        open={publishOpen}
        zone={publishZone}
        onClose={() => setPublishOpen(false)}
        onSubmit={handlePublish}
      />

      {user && (
        <div className="fixed bottom-6 right-5 z-30 lg:hidden [&:focus-within]:ring-2 [&:focus-within]:ring-neutral-900/25 [&:focus-within]:ring-offset-2 [&:focus-within]:ring-offset-white">
          <GlassControlSurface
            borderRadius={9999}
            allowOverflow
            width={56}
            height={56}
            className="h-14 w-14"
            contentClassName="flex h-14 w-14 items-center justify-center overflow-visible rounded-full"
          >
            <button
              type="button"
              onClick={() => startPublish(zone)}
              className={`flex h-full w-full items-center justify-center rounded-full bg-transparent text-2xl font-light text-neutral-900 outline-none ${jellyHoverClass} hover:scale-110 active:scale-90 motion-safe:hover:shadow-none`}
              aria-label="发布"
            >
              +
            </button>
          </GlassControlSurface>
        </div>
      )}

      {showPublishSuccess && (
        <div className="pointer-events-none fixed inset-0 z-[100] flex items-center justify-center overflow-hidden">
          <div className="flex flex-col items-center animate-logo-success">
            <div className="relative h-24 w-24 sm:h-32 sm:w-32">
              <img src={logoHeroUrl} alt="" className="h-full w-full object-contain" />
            </div>
            <p className="mt-4 text-sm font-medium tracking-widest text-neutral-400 opacity-60">
              灵感已流向星海
            </p>
          </div>
        </div>
      )}

      {profileUser && (
        <UserProfileDrawer
          username={profileUser}
          open={!!profileUser}
          onClose={closeProfile}
          onOpenChat={openChat}
        />
      )}
      {chatUser && (
        <ChatDrawer
          username={chatUser}
          open={!!chatUser}
          onClose={closeChat}
        />
      )}
    </div>
  );
}
