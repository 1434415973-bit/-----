import { createContext, useContext, useState, useCallback, useMemo, useEffect, type ReactNode } from "react";
import { useAuth } from "./AuthContext";
import { supabase } from "@/lib/supabase";
import type { RealtimePostgresChangesPayload } from "@supabase/supabase-js";

export type Message = {
  id: string;
  sender: string;
  text: string;
  time: string;
};

export type RelationshipStatus = "none" | "following" | "follower" | "friend";

type SocialContextValue = {
  following: Set<string>;
  followers: Set<string>;
  chats: Record<string, Message[]>;
  follow: (username: string) => void;
  unfollow: (username: string) => void;
  sendMessage: (to: string, text: string) => void;
  getRelationship: (username: string) => RelationshipStatus;
  profileUser: string | null;
  chatUser: string | null;
  openProfile: (username: string) => void;
  closeProfile: () => void;
  openChat: (username: string) => void;
  closeChat: () => void;
  loadMessages: (username: string) => Promise<void>;
};

const SocialContext = createContext<SocialContextValue | null>(null);

type MessageRow = {
  id: string;
  sender_id: string;
  receiver_id: string;
  text: string;
  created_at: string;
};

function formatTime(ts: string): string {
  const d = new Date(ts);
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function SocialProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();

  const [profileUser, setProfileUser] = useState<string | null>(null);
  const [chatUser, setChatUser] = useState<string | null>(null);
  const [followingIds, setFollowingIds] = useState<Set<string>>(new Set());
  const [followerIds, setFollowerIds] = useState<Set<string>>(new Set());
  const [chats, setChats] = useState<Record<string, Message[]>>({});
  const [usernameMap, setUsernameMap] = useState<Record<string, string>>({});
  const [userIdMap, setUserIdMap] = useState<Record<string, string>>({});

  // 加载关注关系
  useEffect(() => {
    if (!user) {
      setFollowingIds(new Set());
      setFollowerIds(new Set());
      return;
    }

    const loadFollows = async () => {
      const { data: following } = await supabase
        .from("follows")
        .select("following_id")
        .eq("follower_id", user.id);

      const { data: followers } = await supabase
        .from("follows")
        .select("follower_id")
        .eq("following_id", user.id);

      if (following) {
        const ids = new Set(following.map((f) => f.following_id));
        setFollowingIds(ids);

        // 获取用户名映射
        if (ids.size > 0) {
          const { data: profiles } = await supabase
            .from("profiles")
            .select("id, username")
            .in("id", Array.from(ids));
          if (profiles) {
            const map: Record<string, string> = { ...usernameMap };
            const reverse: Record<string, string> = { ...userIdMap };
            profiles.forEach((p) => {
              map[p.id] = p.username;
              reverse[p.username] = p.id;
            });
            setUsernameMap(map);
            setUserIdMap(reverse);
          }
        }
      }

      if (followers) {
        setFollowerIds(new Set(followers.map((f) => f.follower_id)));
      }
    };

    loadFollows();
  }, [user]);

  // 实时订阅消息
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel("messages-changes")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages" },
        (payload: RealtimePostgresChangesPayload<MessageRow>) => {
          const row = payload.new as MessageRow;
          if (!row) return;

          // 确定对方用户名
          const otherId = row.sender_id === user.id ? row.receiver_id : row.sender_id;
          const otherName = usernameMap[otherId] || otherId;

          const msg: Message = {
            id: row.id,
            sender: row.sender_id === user.id ? "me" : otherName,
            text: row.text,
            time: formatTime(row.created_at),
          };

          setChats((prev) => ({
            ...prev,
            [otherName]: [...(prev[otherName] || []), msg],
          }));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, usernameMap]);

  const loadMessages = useCallback(async (username: string) => {
    if (!user) return;
    const otherUserId = userIdMap[username];
    if (!otherUserId) return;

    const { data } = await supabase
      .from("messages")
      .select("*")
      .or(
        `and(sender_id.eq.${user.id},receiver_id.eq.${otherUserId}),and(sender_id.eq.${otherUserId},receiver_id.eq.${user.id})`
      )
      .order("created_at", { ascending: true });

    if (data) {
      const msgs: Message[] = (data as MessageRow[]).map((row) => ({
        id: row.id,
        sender: row.sender_id === user.id ? "me" : username,
        text: row.text,
        time: formatTime(row.created_at),
      }));
      setChats((prev) => ({ ...prev, [username]: msgs }));
    }
  }, [user, userIdMap]);

  const openProfile = useCallback((username: string) => {
    setProfileUser(username);
    setChatUser(null);
  }, []);

  const closeProfile = useCallback(() => setProfileUser(null), []);

  const openChat = useCallback((username: string) => {
    setChatUser(username);
    setProfileUser(null);
  }, []);

  const closeChat = useCallback(() => setChatUser(null), []);

  const follow = useCallback(async (targetUsername: string) => {
    if (!user) return;
    const targetId = userIdMap[targetUsername];
    if (!targetId) return;

    setFollowingIds((prev) => {
      const next = new Set(prev);
      next.add(targetId);
      return next;
    });

    await supabase.from("follows").insert({
      follower_id: user.id,
      following_id: targetId,
    });
  }, [user, userIdMap]);

  const unfollow = useCallback(async (targetUsername: string) => {
    if (!user) return;
    const targetId = userIdMap[targetUsername];
    if (!targetId) return;

    setFollowingIds((prev) => {
      const next = new Set(prev);
      next.delete(targetId);
      return next;
    });

    await supabase
      .from("follows")
      .delete()
      .eq("follower_id", user.id)
      .eq("following_id", targetId);
  }, [user, userIdMap]);

  const sendMessage = useCallback(async (to: string, text: string) => {
    if (!user) return;
    const receiverId = userIdMap[to];
    if (!receiverId) return;

    const { data, error } = await supabase
      .from("messages")
      .insert({
        sender_id: user.id,
        receiver_id: receiverId,
        text,
      })
      .select()
      .single();

    if (error) return;

    // 乐观更新 (Realtime 也会触发，但为了即时反馈)
    if (data) {
      const row = data as MessageRow;
      const msg: Message = {
        id: row.id,
        sender: "me",
        text: row.text,
        time: formatTime(row.created_at),
      };
      setChats((prev) => ({
        ...prev,
        [to]: [...(prev[to] || []), msg],
      }));
    }
  }, [user, userIdMap]);

  const getRelationship = useCallback(
    (username: string): RelationshipStatus => {
      const targetId = userIdMap[username];
      if (!targetId || !user) return "none";

      const isFollowing = followingIds.has(targetId);
      const isFollower = followerIds.has(targetId);

      if (isFollowing && isFollower) return "friend";
      if (isFollowing) return "following";
      if (isFollower) return "follower";
      return "none";
    },
    [followingIds, followerIds, userIdMap, user]
  );

  // username-based following/followers for UI
  const following = useMemo(() => {
    const names = new Set<string>();
    followingIds.forEach((id) => {
      if (usernameMap[id]) names.add(usernameMap[id]);
    });
    return names;
  }, [followingIds, usernameMap]);

  const followers = useMemo(() => {
    const names = new Set<string>();
    followerIds.forEach((id) => {
      if (usernameMap[id]) names.add(usernameMap[id]);
    });
    return names;
  }, [followerIds, usernameMap]);

  const value = useMemo(
    () => ({
      following,
      followers,
      chats,
      follow,
      unfollow,
      sendMessage,
      getRelationship,
      profileUser,
      chatUser,
      openProfile,
      closeProfile,
      openChat,
      closeChat,
      loadMessages,
    }),
    [
      following, followers, chats, follow, unfollow,
      sendMessage, getRelationship,
      profileUser, chatUser, openProfile, closeProfile,
      openChat, closeChat, loadMessages,
    ]
  );

  return <SocialContext.Provider value={value}>{children}</SocialContext.Provider>;
}

export function useSocial() {
  const context = useContext(SocialContext);
  if (!context) throw new Error("useSocial must be used within SocialProvider");
  return context;
}
