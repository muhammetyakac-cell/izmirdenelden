"use client";
import { useEffect, useState, useRef, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import {
  sendMessage,
  getMessages,
  getConversations,
  markMessagesAsRead,
  getUser,
  getListing
} from "@/lib/api";
import { Message, User, Listing } from "@/types";
import Link from "next/link";
import { Send, ArrowLeft, MessageSquare, Tag, Check, CheckCheck } from "lucide-react";

function ChatContent() {
  const { user, loading: authLoading } = useAuthStore();
  const searchParams = useSearchParams();
  const router = useRouter();

  const queryUser = searchParams.get("u");
  const queryListing = searchParams.get("l");

  const [conversations, setConversations] = useState<any[]>([]);
  const [activeChat, setActiveChat] = useState<{ otherUserId: string; listingId?: string } | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [content, setContent] = useState("");
  const [otherUser, setOtherUser] = useState<any>(null);
  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Redirect to login if not logged in
  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push("/giris");
    }
  }, [user, authLoading, router]);

  // Load conversations list
  const loadConversations = async () => {
    if (!user) return;
    try {
      const data = await getConversations(user.id);
      setConversations(data);
    } catch (err) {
      console.error("Conversations load error:", err);
    }
  };

  useEffect(() => {
    if (!user) return;
    loadConversations();
    const interval = setInterval(loadConversations, 3000);
    return () => clearInterval(interval);
  }, [user]);

  // Handle query params to start a new chat
  useEffect(() => {
    if (!user) return;

    const initChat = async () => {
      if (queryUser) {
        try {
          const u = await getUser(queryUser);
          const l = queryListing ? await getListing(queryListing) : null;
          
          if (u) {
            setOtherUser(u);
            setListing(l);
            setActiveChat({ otherUserId: queryUser, listingId: queryListing || undefined });
          }
        } catch (err) {
          console.error("Init chat error:", err);
        }
      } else {
        setOtherUser(null);
        setListing(null);
        setActiveChat(null);
      }
      setLoading(false);
    };

    initChat();
  }, [queryUser, queryListing, user]);

  // Load messages for the active conversation
  const loadMessages = async () => {
    if (!user || !activeChat) return;
    try {
      const list = await getMessages(user.id, activeChat.otherUserId, activeChat.listingId);
      setMessages(list);

      // Mark as read
      await markMessagesAsRead(user.id, activeChat.otherUserId, activeChat.listingId);
    } catch (err) {
      console.error("Messages load error:", err);
    }
  };

  useEffect(() => {
    if (!user || !activeChat) {
      setMessages([]);
      return;
    }

    loadMessages();
    const interval = setInterval(loadMessages, 1500);
    return () => clearInterval(interval);
  }, [activeChat, user]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (authLoading) {
    return (
      <div className="flex justify-center items-center h-[300px]">
        <p className="text-sm font-semibold" style={{ color: "var(--text-muted)" }}>Yükleniyor...</p>
      </div>
    );
  }

  if (!user) return null;

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || !activeChat || sending) return;

    const messageContent = content.trim();
    setContent("");

    // Create optimistic message for instant UI feedback
    const tempId = `temp-${Date.now()}`;
    const optimisticMessage: Message = {
      id: tempId,
      senderId: user.id,
      receiverId: activeChat.otherUserId,
      listingId: activeChat.listingId,
      content: messageContent,
      createdAt: Date.now(),
      isRead: false,
    };

    setMessages((prev) => [...prev, optimisticMessage]);
    setSending(true);

    try {
      await sendMessage(user.id, activeChat.otherUserId, messageContent, activeChat.listingId);
      await loadMessages();
      await loadConversations();
    } catch (err) {
      console.error("Message send error:", err);
      // Remove optimistic message if sending fails
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
      alert("Mesaj gönderilemedi.");
    } finally {
      setSending(false);
    }
  };

  const handleSelectChat = (conv: any) => {
    setOtherUser(conv.otherUser);
    setListing(conv.listing);
    setActiveChat({ otherUserId: conv.otherUser.id, listingId: conv.listing?.id });
    router.push(`/mesajlar?u=${conv.otherUser.id}${conv.listing ? `&l=${conv.listing.id}` : ""}`, { scroll: false });
  };

  return (
    <div
      className="max-w-6xl mx-auto rounded-3xl overflow-hidden md:flex"
      style={{
        height: "calc(100vh - 120px)",
        border: "1px solid var(--border)",
        background: "var(--card)",
        boxShadow: "var(--shadow-md)"
      }}
    >
      {/* ── Left side: Conversations list ───────────────────── */}
      <div
        className={`w-full md:w-80 border-r shrink-0 flex flex-col ${
          activeChat ? "hidden md:flex" : "flex"
        }`}
        style={{ borderColor: "var(--border)", background: "var(--card)" }}
      >
        <div className="p-4 border-b flex items-center justify-between" style={{ borderColor: "var(--border)" }}>
          <h1 className="font-extrabold text-lg" style={{ color: "var(--text-primary)" }}>Mesajlarım</h1>
          <MessageSquare size={18} style={{ color: "var(--primary)" }} />
        </div>

        <div className="flex-1 overflow-y-auto divide-y">
          {conversations.length === 0 && !otherUser ? (
            <div className="text-center py-20 px-4">
              <div className="text-3xl mb-3">💬</div>
              <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>Henüz mesaj yok</p>
              <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>İlan detay sayfalarından satıcılara mesaj atarak başlayabilirsin.</p>
            </div>
          ) : (
            <>
              {/* If starting a virtual conversation that hasn't sent a message yet */}
              {otherUser && !conversations.some(c => c.otherUser.id === otherUser.id && c.listing?.id === listing?.id) && (
                <button
                  onClick={() => router.push(`/mesajlar?u=${otherUser.id}${listing ? `&l=${listing.id}` : ""}`)}
                  className="w-full text-left p-4 transition-colors flex items-start gap-3"
                  style={{ background: "var(--primary-light)" }}
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center font-extrabold text-white text-sm shrink-0"
                    style={{ background: "linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%)" }}
                  >
                    {otherUser.name[0].toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between mb-0.5">
                      <p className="font-bold text-sm truncate" style={{ color: "var(--text-primary)" }}>{otherUser.name}</p>
                      <span className="text-[10px]" style={{ color: "var(--primary)" }}>Yeni</span>
                    </div>
                    {listing && (
                      <p className="text-xs truncate font-semibold flex items-center gap-1 mb-1" style={{ color: "var(--primary)" }}>
                        <Tag size={10} /> {listing.title}
                      </p>
                    )}
                    <p className="text-xs italic truncate" style={{ color: "var(--text-muted)" }}>Mesaj göndermek için yazın...</p>
                  </div>
                </button>
              )}

              {/* Standard conversations */}
              {conversations.map((conv) => {
                const isActive = activeChat?.otherUserId === conv.otherUser.id && activeChat?.listingId === conv.listing?.id;
                const isSentByMe = conv.lastMessage.senderId === user.id;

                return (
                  <button
                    key={`${conv.otherUser.id}_${conv.listing?.id || ""}`}
                    onClick={() => handleSelectChat(conv)}
                    className="w-full text-left p-4 transition-colors hover:bg-slate-50 flex items-start gap-3 text-[13px]"
                    style={{
                      background: isActive ? "var(--surface)" : "var(--card)",
                      borderLeft: isActive ? "3px solid var(--primary)" : "none",
                    }}
                  >
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-white text-sm shrink-0"
                      style={{ background: "linear-gradient(135deg, var(--secondary) 0%, var(--secondary-mid) 100%)" }}
                    >
                      {conv.otherUser.name[0].toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between mb-0.5">
                        <p className="font-bold truncate" style={{ color: "var(--text-primary)" }}>{conv.otherUser.name}</p>
                        <span className="text-[10px]" style={{ color: "var(--text-light)" }}>
                          {new Date(conv.lastMessage.createdAt).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </div>
                      {conv.listing && (
                        <p className="text-[11px] truncate font-semibold flex items-center gap-1 mb-1" style={{ color: "var(--secondary-mid)" }}>
                          <Tag size={10} /> {conv.listing.title}
                        </p>
                      )}
                      <div className="flex items-center gap-1">
                        {isSentByMe && (
                          conv.lastMessage.isRead ? <CheckCheck size={12} className="text-blue-500 shrink-0" /> : <Check size={12} className="text-gray-400 shrink-0" />
                        )}
                        <p
                          className={`text-xs truncate flex-1 ${
                            !isSentByMe && conv.unreadCount > 0 ? "font-bold" : ""
                          }`}
                          style={{ color: !isSentByMe && conv.unreadCount > 0 ? "var(--text-primary)" : "var(--text-muted)" }}
                        >
                          {conv.lastMessage.content}
                        </p>
                        {!isSentByMe && conv.unreadCount > 0 && (
                          <span
                            className="text-[10px] font-bold text-white rounded-full w-4 h-4 flex items-center justify-center shrink-0"
                            style={{ background: "var(--primary)" }}
                          >
                            {conv.unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </>
          )}
        </div>
      </div>

      {/* ── Right side: Messages chat window ─────────────────── */}
      <div
        className={`flex-1 flex flex-col bg-slate-50 ${
          !activeChat ? "hidden md:flex items-center justify-center text-center p-8" : "flex"
        }`}
      >
        {!activeChat ? (
          <div className="space-y-3">
            <div className="text-6xl">💬</div>
            <h3 className="font-extrabold text-lg" style={{ color: "var(--secondary)" }}>Sohbet Başlatın</h3>
            <p className="text-sm max-w-xs mx-auto" style={{ color: "var(--text-muted)" }}>
              Konuşmak istediğiniz kişiyi seçin veya ilanlar üzerinden iletişime geçin.
            </p>
          </div>
        ) : (
          <>
            {/* Chat header */}
            <div
              className="p-4 border-b flex items-center gap-3 shrink-0 bg-white"
              style={{ borderColor: "var(--border)" }}
            >
              <button
                onClick={() => router.push("/mesajlar")}
                className="md:hidden w-8 h-8 rounded-lg flex items-center justify-center hover:bg-slate-100"
                style={{ color: "var(--text-primary)" }}
              >
                <ArrowLeft size={18} />
              </button>
              
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-white text-sm shrink-0"
                style={{ background: "linear-gradient(135deg, var(--secondary) 0%, var(--secondary-mid) 100%)" }}
              >
                {otherUser ? otherUser.name[0].toUpperCase() : "?"}
              </div>

              <div className="min-w-0 flex-1">
                <p className="font-bold text-sm truncate" style={{ color: "var(--text-primary)" }}>
                  {otherUser ? otherUser.name : "Yükleniyor..."}
                </p>
                {listing && (
                  <Link
                    href={`/ilan/${listing.id}`}
                    className="text-[11px] font-semibold text-orange-500 hover:underline flex items-center gap-1"
                  >
                    <Tag size={10} /> {listing.title} — {listing.price !== undefined ? (listing.price === 0 ? "Ücretsiz" : `${listing.price.toLocaleString("tr-TR")} ₺`) : ""}
                  </Link>
                )}
              </div>
            </div>

            {/* Message Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 flex flex-col">
              {messages.map((msg) => {
                const isMe = msg.senderId === user.id;
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col max-w-[75%] ${isMe ? "self-end items-end" : "self-start items-start"}`}
                  >
                    <div
                      className="px-4 py-2.5 rounded-2xl text-[13px] break-words"
                      style={{
                        background: isMe
                          ? "linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%)"
                          : "var(--card)",
                        color: isMe ? "white" : "var(--text-primary)",
                        boxShadow: "var(--shadow-sm)",
                        border: isMe ? "none" : "1px solid var(--border)",
                        borderRadius: isMe ? "20px 20px 4px 20px" : "20px 20px 20px 4px",
                      }}
                    >
                      {msg.content}
                    </div>
                    <span className="text-[10px] mt-1 px-1 flex items-center gap-1" style={{ color: "var(--text-light)" }}>
                      {new Date(msg.createdAt).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })}
                      {isMe && (
                        msg.isRead ? <CheckCheck size={12} className="text-blue-500" /> : <Check size={12} className="text-gray-400" />
                      )}
                    </span>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Bar */}
            <form
              onSubmit={handleSend}
              className="p-4 border-t bg-white flex gap-2 shrink-0"
              style={{ borderColor: "var(--border)" }}
            >
              <input
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Mesajınızı yazın..."
                className="input-base text-sm py-2.5 pl-4 flex-1"
                style={{ borderRadius: "var(--radius-lg)" }}
              />
              <button
                type="submit"
                disabled={sending || !content.trim()}
                className="btn-primary w-10 h-10 rounded-xl shrink-0 p-0 flex items-center justify-center"
                style={{ borderRadius: "var(--radius-lg)" }}
              >
                <Send size={15} />
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

export default function MesajlarPage() {
  return (
    <Suspense fallback={
      <div className="max-w-6xl mx-auto flex items-center justify-center h-96">
        <p className="text-gray-400">Yükleniyor...</p>
      </div>
    }>
      <ChatContent />
    </Suspense>
  );
}
