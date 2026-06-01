import { useEffect, useRef, useState } from "react";
import { useSocial } from "@/context/SocialContext";
import { jellyHoverClass } from "@/lib/jellyHover";

type ChatDrawerProps = {
  username: string;
  open: boolean;
  onClose: () => void;
};

export function ChatDrawer({ username, open, onClose }: ChatDrawerProps) {
  const { chats, sendMessage, loadMessages, getRelationship } = useSocial();
  const [inputText, setInputText] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const messages = chats[username] || [];
  const relationship = getRelationship(username);

  useEffect(() => {
    if (open && username) {
      loadMessages(username);
    }
  }, [open, username, loadMessages]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!open) return null;

  const isFriend = relationship === "friend";

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    sendMessage(username, inputText);
    setInputText("");
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-end justify-center sm:items-center sm:p-4">
      <div
        className="absolute inset-0 bg-black/20 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative z-10 flex h-[80vh] w-full max-w-md flex-col overflow-hidden rounded-t-[32px] bg-white shadow-2xl sm:h-[600px] sm:rounded-[32px]">
        <div className="flex items-center justify-between border-b border-neutral-100 p-4">
          <button onClick={onClose} className="p-2 text-neutral-400 hover:text-neutral-600">
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div className="flex flex-col items-center">
            <span className="text-sm font-bold text-neutral-900">{username}</span>
            <span className="text-[10px] font-medium text-green-500">在线</span>
          </div>
          <button className="p-2 text-neutral-400 hover:text-neutral-600">
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
            </svg>
          </button>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto bg-neutral-50/50 p-4 space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.sender === "me" ? "justify-end" : "justify-start"}`}
            >
              <div className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm ${
                msg.sender === "me"
                  ? "bg-blue-500 text-white rounded-tr-none shadow-lg shadow-blue-500/20"
                  : "bg-white text-neutral-900 rounded-tl-none shadow-sm"
              }`}>
                {msg.text}
                <div className={`mt-1 text-[9px] opacity-50 ${msg.sender === "me" ? "text-right" : "text-left"}`}>
                  {msg.time}
                </div>
              </div>
            </div>
          ))}
          {messages.length === 0 && (
            <div className="flex h-full flex-col items-center justify-center text-neutral-400">
              <div className="mb-2 h-16 w-16 rounded-full bg-neutral-100 flex items-center justify-center">
                <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <p className="text-xs font-medium">
                {isFriend ? "开始聊天吧" : "互相关注即可开始聊天"}
              </p>
            </div>
          )}
        </div>

        <div className="border-t border-neutral-100 bg-white p-4">
          <form onSubmit={handleSend} className="flex gap-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={isFriend ? "说点什么..." : "互关后才能发消息"}
              disabled={!isFriend}
              className="flex-1 rounded-full bg-neutral-100 px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500/20 disabled:opacity-40"
            />
            <button
              type="submit"
              disabled={!inputText.trim() || !isFriend}
              className={`rounded-full bg-blue-500 p-2 text-white shadow-lg shadow-blue-500/20 disabled:opacity-50 ${jellyHoverClass}`}
            >
              <svg className="h-5 w-5 rotate-90" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
              </svg>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
