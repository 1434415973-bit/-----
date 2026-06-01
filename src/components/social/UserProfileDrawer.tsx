import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useSocial } from "@/context/SocialContext";
import { supabase } from "@/lib/supabase";
import { jellyHoverClass } from "@/lib/jellyHover";
import type { FeedPost } from "@/data/mockPosts";

type UserProfileDrawerProps = {
  username: string;
  open: boolean;
  onClose: () => void;
  onOpenChat: (username: string) => void;
};

type ProfileData = {
  id: string;
  username: string;
  avatar_url: string | null;
  bio: string | null;
  created_at: string;
};

export function UserProfileDrawer({ username, open, onClose, onOpenChat }: UserProfileDrawerProps) {
  const { user: currentUser } = useAuth();
  const { getRelationship, follow, unfollow } = useSocial();
  const panelRef = useRef<HTMLDivElement>(null);
  const relationship = getRelationship(username);

  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [userPosts, setUserPosts] = useState<FeedPost[]>([]);
  const [likesCount, setLikesCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);
  const [followerCount, setFollowerCount] = useState(0);

  useEffect(() => {
    if (!open || !username) return;

    const load = async () => {
      // 获取 profile
      const { data: p } = await supabase
        .from("profiles")
        .select("*")
        .eq("username", username)
        .single();

      if (p) {
        const profileData = p as ProfileData;
        setProfile(profileData);

        // 获取帖子
        const { data: posts } = await supabase
          .from("posts")
          .select("*, profiles:user_id(username, avatar_url)")
          .eq("user_id", profileData.id)
          .order("created_at", { ascending: false })
          .limit(50);

        if (posts) {
          setUserPosts(
            (posts as any[]).map((row) => ({
              id: row.id,
              zone: row.zone,
              title: row.title,
              body: row.body || "",
              coverGradient: row.cover_gradient,
              likes: row.likes_count,
              comments: row.comments_count,
              author: row.profiles?.username || username,
              createdLabel: "",
              imageUrl: row.image_url || undefined,
            }))
          );
        }

        // 统计获赞总数
        const { data: likesData } = await supabase
          .from("posts")
          .select("likes_count")
          .eq("user_id", profileData.id);

        if (likesData) {
          setLikesCount(likesData.reduce((sum, r) => sum + (r.likes_count || 0), 0));
        }

        // 关注数和粉丝数
        const { count: fc } = await supabase
          .from("follows")
          .select("*", { count: "exact", head: true })
          .eq("following_id", profileData.id);

        const { count: ffc } = await supabase
          .from("follows")
          .select("*", { count: "exact", head: true })
          .eq("follower_id", profileData.id);

        setFollowerCount(fc || 0);
        setFollowingCount(ffc || 0);
      }
    };

    load();
  }, [open, username]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const isMe = currentUser?.name === username;

  const formatCount = (n: number) => {
    if (n >= 10000) return `${(n / 10000).toFixed(1)}w`;
    if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
    return String(n);
  };

  const renderActionButton = () => {
    if (isMe) return null;

    if (relationship === "friend") {
      return (
        <div className="flex gap-2">
          <button
            onClick={() => onOpenChat(username)}
            className={`flex-1 rounded-full bg-blue-500 py-2.5 text-sm font-bold text-white shadow-lg shadow-blue-500/20 ${jellyHoverClass}`}
          >
            发私信
          </button>
          <button
            onClick={() => unfollow(username)}
            className={`rounded-full bg-neutral-100 px-6 py-2.5 text-sm font-bold text-neutral-600 ${jellyHoverClass}`}
          >
            互相关注
          </button>
        </div>
      );
    }

    if (relationship === "following") {
      return (
        <button
          onClick={() => unfollow(username)}
          className={`w-full rounded-full bg-neutral-100 py-2.5 text-sm font-bold text-neutral-600 ${jellyHoverClass}`}
        >
          已关注
        </button>
      );
    }

    return (
      <button
        onClick={() => follow(username)}
        className={`w-full rounded-full bg-blue-500 py-2.5 text-sm font-bold text-white shadow-lg shadow-blue-500/20 ${jellyHoverClass}`}
      >
        {relationship === "follower" ? "回关" : "关注"}
      </button>
    );
  };

  const avatarUrl = profile?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(username)}`;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div
        ref={panelRef}
        className="relative z-10 w-full max-w-lg overflow-hidden rounded-[32px] bg-white shadow-2xl animate-in fade-in zoom-in-95 duration-300"
      >
        <div className="h-32 bg-gradient-to-r from-blue-400 to-indigo-500 opacity-20" />

        <div className="relative px-6 pb-6">
          <div className="absolute -top-12 left-6">
            <div className="h-24 w-24 overflow-hidden rounded-full border-4 border-white shadow-lg">
              <img src={avatarUrl} alt={username} className="h-full w-full object-cover" />
            </div>
          </div>

          <div className="pt-14">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-2xl font-black tracking-tight text-neutral-900">{username}</h2>
                  {relationship === "friend" && (
                    <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-500">
                      互相关注
                    </span>
                  )}
                </div>
                <p className="text-sm font-medium text-neutral-400">ID: {username.toLowerCase().replace(/\s+/g, "_")}</p>
              </div>
              <div className="flex gap-4 text-center">
                <div>
                  <div className="text-lg font-bold text-neutral-900">{formatCount(likesCount)}</div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">获赞</div>
                </div>
                <div>
                  <div className="text-lg font-bold text-neutral-900">{formatCount(followingCount)}</div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">关注</div>
                </div>
                <div>
                  <div className="text-lg font-bold text-neutral-900">{formatCount(followerCount)}</div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">粉丝</div>
                </div>
              </div>
            </div>

            <p className="mt-4 text-[15px] leading-relaxed text-neutral-600">
              {profile?.bio || `这里是 ${username} 的灵感空间。保持好奇，持续探索。`}
            </p>

            <div className="mt-6">
              {renderActionButton()}
            </div>
          </div>
        </div>

        <div className="border-t border-neutral-100">
          <div className="flex border-b border-neutral-50">
            <button className="flex-1 border-b-2 border-blue-500 py-3 text-sm font-bold text-neutral-900">作品 {userPosts.length}</button>
            <button className="flex-1 py-3 text-sm font-bold text-neutral-400">喜欢 128</button>
            <button className="flex-1 py-3 text-sm font-bold text-neutral-400">收藏 42</button>
          </div>

          <div className="grid max-h-[40vh] grid-cols-3 gap-1 overflow-y-auto p-1">
            {userPosts.map((post) => (
              <div key={post.id} className="group relative aspect-[3/4] overflow-hidden rounded-lg bg-neutral-100">
                <div className="h-full w-full" style={{ background: post.coverGradient }} />
                {post.imageUrl && (
                  <img src={post.imageUrl} className="absolute inset-0 h-full w-full object-cover" alt="" />
                )}
                <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/60 to-transparent p-2 opacity-0 transition-opacity group-hover:opacity-100">
                  <span className="text-[10px] font-bold text-white truncate">{post.title}</span>
                </div>
              </div>
            ))}
            {userPosts.length === 0 && (
              <div className="col-span-3 py-10 text-center text-sm text-neutral-400">暂无作品</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
