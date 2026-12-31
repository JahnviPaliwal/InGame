import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { Phone, PhoneOff, Send, Users, Pin, ArrowLeft, Mic, Paperclip, Square, X, MessageSquarePlus } from "lucide-react";
import Avatar from "../components/common/Avatar";
import Button from "../components/common/Button";
import ChatMenu from "../components/chat/ChatMenu";
import ContactsModal from "../components/chat/ContactsModal";
import { useBonds } from "../context/BondsContext";
import NewGroupModal from "../components/chat/NewGroupModal";
import CallPanel from "../components/chat/CallPanel";
import StickerImage from "../components/stickers/StickerImage";
import MediaPicker from "../components/feed/MediaPicker";
import AudioPlayer from "../components/feed/AudioPlayer";
import { useVoiceRecorder } from "../hooks/useVoiceRecorder";
import { uploadsApi } from "../api/uploads";
import { chatApi } from "../api/chat";
import { profileApi } from "../api/profile";
import { useOwnProfile } from "../context/OwnProfileContext";

function timeAgo(dateString) {
  const seconds = Math.floor((Date.now() - new Date(dateString).getTime()) / 1000);
  const units = [[86400, "d"], [3600, "h"], [60, "m"]];
  for (const [secondsInUnit, label] of units) {
    const value = Math.floor(seconds / secondsInUnit);
    if (value >= 1) return `${value}${label} ago`;
  }
  return "just now";
}

export default function ChatPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { profile: me } = useOwnProfile();

  const [conversations, setConversations] = useState([]);
  const [active, setActive] = useState(null);
  const [otherProfile, setOtherProfile] = useState(null); // for block state on 1:1 chats
  const [draft, setDraft] = useState("");
  const [loadingList, setLoadingList] = useState(true);
  const [sending, setSending] = useState(false);
  const [showNewGroup, setShowNewGroup] = useState(false);
  const [showContacts, setShowContacts] = useState(false);
  const bonds = useBonds();
  const [inCall, setInCall] = useState(false);
  const [actionError, setActionError] = useState("");
  const bottomRef = useRef(null);
  const inputRef = useRef(null);
  const imageFileRef = useRef(null);

  const loadList = useCallback(() => {
    return chatApi.list().then((data) => {
      setConversations(data);
      return data;
    });
  }, []);

  const loadActive = useCallback((conversationId) => {
    if (!conversationId) {
      setActive(null);
      setOtherProfile(null);
      return;
    }
    chatApi.getById(conversationId).then((convo) => {
      setActive(convo);
      if (!convo.isGroup && convo.otherUser) {
        profileApi.getById(convo.otherUser._id).then(setOtherProfile);
      } else {
        setOtherProfile(null);
      }
    });
  }, []);

  useEffect(() => {
    setLoadingList(true);
    loadList()
      .then((data) => {
        if (id) loadActive(id);
        else if (data.length > 0 && window.innerWidth >= 768) navigate(`/chat/${data[0]._id}`, { replace: true });
      })
      .finally(() => setLoadingList(false));
  }, [loadList, loadActive, id, navigate]);

  // Light polling while a conversation is open, for a near-real-time feel
  // without adding websockets.
  useEffect(() => {
    if (!id) return;
    loadActive(id);
    const interval = setInterval(() => loadActive(id), 4000);
    return () => clearInterval(interval);
  }, [id, loadActive]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [active?.messages?.length]);

  useEffect(() => {
    setInCall(false);
  }, [id]);

  function openConversation(conversationId) {
    setActionError("");
    navigate(`/chat/${conversationId}`);
  }

  async function handleSend(e) {
    e.preventDefault();
    if (!draft.trim() || !id) return;
    setSending(true);
    setActionError("");
    try {
      const message = await chatApi.sendMessage(id, draft.trim());
      setActive((prev) => ({ ...prev, messages: [...prev.messages, message] }));
      setDraft("");
      loadList();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setSending(false);
    }
  }

  // Every non-text message (sticker, GIF, voice) goes through here.
  async function sendPayload(payload) {
    if (!id) return false;
    setSending(true);
    setActionError("");
    try {
      const message = await chatApi.sendMessage(id, payload);
      setActive((prev) => ({ ...prev, messages: [...prev.messages, message] }));
      loadList();
      return true;
    } catch (err) {
      setActionError(err.message);
      return false;
    } finally {
      setSending(false);
    }
  }

  const handleSendSticker = (sticker) => sendPayload({ sticker });
  const handleSendGif = (gif) => sendPayload({ gif });

  // Voice note: upload the clip, then send it as a message.
  async function sendAudioFile(file) {
    if (file.size > 15 * 1024 * 1024) {
      setActionError("That audio file is larger than 15MB");
      return;
    }
    setSending(true);
    setActionError("");
    try {
      const url = await uploadsApi.uploadAudio(file);
      const message = await chatApi.sendMessage(id, { audio: url });
      setActive((prev) => ({ ...prev, messages: [...prev.messages, message] }));
      loadList();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setSending(false);
    }
  }

  const recorder = useVoiceRecorder({ onFile: sendAudioFile, onError: setActionError });

  async function onImagePicked(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) return setActionError("Images must be 8MB or smaller");
    setSending(true);
    setActionError("");
    try {
      await sendPayload({ image: await uploadsApi.uploadImage(file) });
    } catch (err) {
      setActionError(err.message);
    } finally {
      setSending(false);
    }
  }

  // Insert an emoji where the caret is, then put the caret after it.
  function insertEmoji(emoji) {
    const el = inputRef.current;
    const start = el?.selectionStart ?? draft.length;
    const end = el?.selectionEnd ?? draft.length;
    setDraft(draft.slice(0, start) + emoji + draft.slice(end));
    requestAnimationFrame(() => {
      if (!el) return;
      el.focus();
      const pos = start + emoji.length;
      el.setSelectionRange(pos, pos);
    });
  }

  async function handleAccept() {
    const updated = await chatApi.accept(id);
    setActive(updated);
    loadList();
  }

  async function handleDecline() {
    await chatApi.decline(id);
    loadList();
    navigate("/chat", { replace: true });
  }

  async function handleDeleteChat(conversationId) {
    await chatApi.remove(conversationId);
    if (conversationId === id) navigate("/chat", { replace: true });
    loadList();
  }

  async function handleClearChat(conversationId) {
    const updated = await chatApi.clear(conversationId);
    if (conversationId === id) setActive(updated);
    loadList();
  }

  async function handleLeaveGroup(conversationId) {
    await chatApi.leaveGroup(conversationId);
    if (conversationId === id) navigate("/chat", { replace: true });
    loadList();
  }

  async function handleToggleBlock(c) {
    const userId = c.otherUser?._id;
    if (!userId) return;
    const result = await profileApi.toggleBlock(userId);
    if (active?.otherUser?._id === userId) {
      setOtherProfile((prev) => (prev ? { ...prev, isBlocked: result.isBlocked } : prev));
    }
    loadList();
  }

  async function handleTogglePin(conversationId) {
    await chatApi.togglePin(conversationId);
    loadList();
  }

  function renderMenu(c) {
    return (
      <ChatMenu
        chat={c}
        onPin={() => handleTogglePin(c._id)}
        onBlock={() => handleToggleBlock(c)}
        onClear={() => handleClearChat(c._id)}
        onLeave={() => handleLeaveGroup(c._id)}
        onDelete={() => handleDeleteChat(c._id)}
        onError={setActionError}
      />
    );
  }

  function handleGroupCreated(group) {
    loadList();
    navigate(`/chat/${group._id}`);
  }

  const requests = conversations.filter((c) => !c.isGroup && c.isRequest);
  const regularChats = conversations.filter((c) => c.isGroup || !c.isRequest);
  const activeEntry = conversations.find((c) => c._id === active?._id);

  function renderConversationRow(c) {
    const label = c.isGroup ? c.groupName : c.otherUser?.name || "Unknown user";
    const photo = c.isGroup ? c.groupPhoto : c.otherUser?.photoUrl;

    return (
      <div
        key={c._id}
        className={`group flex w-full items-center gap-3 border-b border-ink/5 px-4 py-3 hover:bg-ink/[0.03] ${
          c._id === id ? "bg-brand-50" : ""
        }`}
      >
        <button onClick={() => openConversation(c._id)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
          {c.isGroup ? (
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink/10 text-ink/50">
              <Users size={16} />
            </div>
          ) : (
            <Avatar userId={c.isGroup ? undefined : c.otherUser?._id} src={photo} name={label} size="sm" />
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">
              {label} {c.isPendingOutgoing && <span className="text-xs font-normal text-ink/40">· Pending</span>}
            </p>
            <p className="truncate text-xs text-ink/50">
              {c.lastMessage ? c.lastMessage.content : "No messages yet"}
            </p>
          </div>
          {c.lastMessage && (
            <span className="shrink-0 text-[10px] text-ink/40">{timeAgo(c.lastMessage.createdAt)}</span>
          )}
        </button>
        {c.isPinned && <Pin size={13} className="shrink-0 text-brand-500" aria-label="Pinned" />}
        {renderMenu(c)}
      </div>
    );
  }

  return (
    <div className="grid h-full grid-cols-1 grid-rows-1 md:grid-cols-[340px_1fr]">
      <aside className={`min-h-0 min-w-0 overflow-x-hidden flex-col border-r border-fold-line bg-paper ${id ? "hidden md:flex" : "flex"}`}>
        <div className="flex items-center justify-between border-b border-ink/10 px-4 py-3">
          <span className="font-semibold">Messaging</span>
          <button type="button" onClick={() => setShowContacts(true)} title="New chat" aria-label="New chat" className="rounded-full p-2 text-brand-500 hover:bg-brand-500/10">
            <MessageSquarePlus size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overflow-x-hidden">
          {loadingList && <p className="p-4 text-sm text-ink/40">Loading conversations...</p>}

          {requests.length > 0 && (
            <div>
              <div className="bg-ink/[0.02] px-4 py-1.5 text-xs font-semibold text-ink/50">
                Requests ({requests.length})
              </div>
              {requests.map(renderConversationRow)}
            </div>
          )}

          {!loadingList && regularChats.length === 0 && requests.length === 0 && (
            <p className="p-4 text-sm text-ink/40">
              No conversations yet. Use the chat button above to message a bond.
            </p>
          )}

          {regularChats.map(renderConversationRow)}
        </div>
      </aside>

      <section className={`min-h-0 min-w-0 flex-col ${id ? "flex" : "hidden md:flex"}`}>
        {!active ? (
          <div className="flex flex-1 items-center justify-center text-sm text-ink/40">
            Select a conversation to start chatting
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between gap-3 border-b border-ink/10 px-4 py-3">
              <button type="button" onClick={() => navigate("/chat")} aria-label="Back to chats" className="p-1 text-ink/60 md:hidden">
                <ArrowLeft size={18} />
              </button>
              {active.isGroup ? (
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-ink/10 text-ink/50">
                    <Users size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{active.groupName}</p>
                    <p className="text-xs text-ink/50">{active.memberCount} members</p>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <Link to={`/profile/${active.otherUser?._id}`}>
                    <Avatar userId={active.otherUser?._id} src={active.otherUser?.photoUrl} name={active.otherUser?.name || "User"} size="sm" />
                  </Link>
                  <div>
                    <Link to={`/profile/${active.otherUser?._id}`} className="text-sm font-semibold hover:underline">
                      {active.otherUser?.name}
                    </Link>
                    <p className="text-xs text-ink/50">{active.otherUser?.headline}</p>
                  </div>
                </div>
              )}

              <div className="ml-auto flex items-center gap-2">
                {(active.isGroup || bonds.has(active.otherUser?._id)) && (
                  <Button size="sm" variant={inCall ? "danger" : "outline"} onClick={() => setInCall((v) => !v)}>
                    {inCall ? <PhoneOff size={14} /> : <Phone size={14} />}
                    {inCall ? "Leave call" : "Call"}
                  </Button>
                )}
                {activeEntry && renderMenu(activeEntry)}
              </div>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {active.messages.length === 0 && (
                <p className="text-center text-sm text-ink/40">Say hello 👋</p>
              )}
              {active.messages.map((m) =>
                m.type === "system" ? (
                  <p key={m._id} className="text-center text-xs text-ink/40">
                    {m.content}
                  </p>
                ) : (
                  <div
                    key={m._id}
                    className={`flex ${m.sender?._id === me?._id ? "justify-end" : "justify-start"}`}
                  >
                    <div className="max-w-[80%] break-words md:max-w-[60%]">
                      {active.isGroup && m.sender?._id !== me?._id && (
                        <p className="mb-0.5 ml-1 text-[10px] text-ink/40">{m.sender?.name}</p>
                      )}
                      {m.sticker?.sheet ? (
                        <StickerImage sticker={m.sticker} size={128} />
                      ) : m.image ? (
                        <a href={m.image} target="_blank" rel="noreferrer">
                          <img src={m.image} alt="Sent attachment" loading="lazy" className="max-h-64 max-w-full object-contain" />
                        </a>
                      ) : m.gif?.url ? (
                        <div className="flex h-56 w-56 items-center justify-center overflow-hidden bg-fold-void">
                          <img src={m.gif.url} alt={m.gif.title || "GIF"} loading="lazy" className="max-h-full max-w-full object-contain" />
                        </div>
                      ) : m.audio ? (
                        <div
                          className={`px-3 py-2 clip-fold-sm ${
                            m.sender?._id === me?._id ? "border border-brand-500/40 bg-brand-500/15" : "border border-fold-line bg-fold-void"
                          }`}
                        >
                          <AudioPlayer src={m.audio} />
                        </div>
                      ) : (
                        <div
                          className={`px-4 py-2 text-sm clip-fold-sm ${
                            m.sender?._id === me?._id ? "border border-brand-500/40 bg-brand-500/15 text-white" : "border border-fold-line bg-fold-void text-ink/90"
                          }`}
                        >
                          {m.content}
                        </div>
                      )}
                    </div>
                  </div>
                )
              )}
              <div ref={bottomRef} />
            </div>

            {inCall && <CallPanel conversationId={active._id} myUserId={me?._id} onLeave={() => setInCall(false)} />}

            {actionError && <p className="px-4 pb-1 text-xs text-red-400">{actionError}</p>}

            {!active.isGroup && !bonds.has(active.otherUser?._id) ? (
              <div className="border-t border-ink/10 p-3 text-center text-sm text-ink/50">
                You can only chat with your bonds. Follow each other to send messages.
              </div>
            ) : active.isRequest ? (
              <div className="flex items-center justify-between gap-2 border-t border-ink/10 p-3">
                <p className="text-sm text-ink/60">
                  <span className="font-medium">{active.otherUser?.name}</span> wants to message you.
                </p>
                <div className="flex gap-2 shrink-0">
                  <Button size="sm" variant="outline" onClick={handleDecline}>
                    Decline
                  </Button>
                  <Button size="sm" onClick={handleAccept}>
                    Accept
                  </Button>
                </div>
              </div>
            ) : otherProfile?.isBlocked ? (
              <div className="border-t border-ink/10 p-3 text-center text-sm text-ink/50">
                You've blocked this user. Unblock them to send a message.
              </div>
            ) : (
              <form onSubmit={handleSend} className="flex items-center gap-1 border-t border-ink/10 p-3">
                {recorder.recording ? (
                  <>
                    <div className="flex flex-1 items-center gap-2 border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300">
                      <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-red-500" />
                      <span className="tabular-nums">
                        {Math.floor(recorder.elapsed / 60)}:{String(recorder.elapsed % 60).padStart(2, "0")}
                      </span>
                      <span className="flex-1 text-xs text-red-300/70">Recording voice message…</span>
                    </div>
                    <button type="button" onClick={() => recorder.stop(false)} title="Discard" className="p-1.5 text-ink/50 hover:bg-ink/5 hover:text-ink">
                      <X size={18} />
                    </button>
                    <button
                      type="button"
                      onClick={() => recorder.stop(true)}
                      title="Stop and send"
                      className="pad-btn flex h-9 w-9 items-center justify-center bg-brand-500 text-white"
                    >
                      <Square size={14} fill="currentColor" />
                    </button>
                  </>
                ) : (
                  <>
                    <input
                      ref={inputRef}
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      placeholder="Write a message..."
                      maxLength={4000}
                      className="min-w-0 flex-1 clip-fold-sm border border-fold-line bg-fold-void px-4 py-2 text-sm outline-none focus:border-brand-500"
                    />
                    <MediaPicker
                      disabled={sending}
                      onEmoji={insertEmoji}
                      onSticker={handleSendSticker}
                      onGif={(url) => handleSendGif({ url })}
                    />
                    <input ref={imageFileRef} type="file" hidden accept="image/jpeg,image/png,image/gif" onChange={onImagePicked} />
                    <button type="button" disabled={sending} onClick={() => imageFileRef.current?.click()} title="Send an image from your device" className="p-1.5 text-ink/40 hover:bg-ink/5 hover:text-brand-500 disabled:opacity-40">
                      <Paperclip size={18} />
                    </button>
                    <button type="button" disabled={sending} onClick={recorder.start} title="Record a voice message" className="p-1.5 text-ink/40 hover:bg-ink/5 hover:text-brand-500 disabled:opacity-40">
                      <Mic size={18} />
                    </button>
                    <button type="submit" disabled={sending || !draft.trim()} title="Send" className="pad-btn flex h-9 w-9 shrink-0 items-center justify-center bg-brand-500 text-white disabled:opacity-50">
                      <Send size={16} />
                    </button>
                  </>
                )}
              </form>
            )}
          </>
        )}
      </section>

      <ContactsModal
        isOpen={showContacts}
        onClose={() => setShowContacts(false)}
        onNewGroup={() => {
          setShowContacts(false);
          setShowNewGroup(true);
        }}
        onStarted={(convo) => {
          setShowContacts(false);
          loadList();
          navigate(`/chat/${convo._id}`);
        }}
      />
      <NewGroupModal isOpen={showNewGroup} onClose={() => setShowNewGroup(false)} onCreated={handleGroupCreated} />
    </div>
  );
}
