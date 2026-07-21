import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { Phone, PhoneOff, Trash2, Eraser, Users, UserX, ShieldOff, LogOut, Volume2 } from "lucide-react";
import Avatar from "../components/common/Avatar";
import Button from "../components/common/Button";
import NewGroupModal from "../components/chat/NewGroupModal";
import CallPanel from "../components/chat/CallPanel";
import MessageBubble from "../components/chat/MessageBubble";
import MessageComposer from "../components/chat/MessageComposer";
import ChatBackgroundPicker, { getStoredBackground } from "../components/chat/ChatBackgroundPicker";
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
  const [loadingList, setLoadingList] = useState(true);
  const [showNewGroup, setShowNewGroup] = useState(false);
  const [inCall, setInCall] = useState(false);
  const [replyingTo, setReplyingTo] = useState(null);
  const [background, setBackground] = useState(null);
  const bottomRef = useRef(null);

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
        else if (data.length > 0) navigate(`/chat/${data[0]._id}`, { replace: true });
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
    setReplyingTo(null);
    setBackground(id ? getStoredBackground(id) : null);
  }, [id]);

  function openConversation(conversationId) {
    navigate(`/chat/${conversationId}`);
  }

  function handleMessageSent(message) {
    setActive((prev) => ({ ...prev, messages: [...prev.messages, message] }));
    loadList();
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

  async function handleToggleBlock() {
    if (!active?.otherUser) return;
    const result = await profileApi.toggleBlock(active.otherUser._id);
    setOtherProfile((prev) => (prev ? { ...prev, isBlocked: result.isBlocked } : prev));
  }

  function handleGroupCreated(group) {
    loadList();
    navigate(`/chat/${group._id}`);
  }

  const requests = conversations.filter((c) => !c.isGroup && c.isRequest);
  const regularChats = conversations.filter((c) => c.isGroup || !c.isRequest);

  const participants = active
    ? active.isGroup
      ? active.participants.filter((p) => p._id !== me?._id)
      : active.otherUser
      ? [active.otherUser]
      : []
    : [];

  const callParticipants = active?.call?.participants || [];
  const callActive = Boolean(active?.call?.active);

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
        <button onClick={() => openConversation(c._id)} className="flex flex-1 items-center gap-3 text-left">
          {c.isGroup ? (
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink/10 text-ink/50">
              <Users size={16} />
            </div>
          ) : (
            <Avatar src={photo} name={label} size="sm" />
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">
              {label} {c.isPendingOutgoing && <span className="text-xs font-normal text-ink/40">· Pending</span>}
            </p>
            <p className="truncate text-xs text-ink/50">
              {c.lastMessage
                ? c.lastMessage.content || (c.lastMessage.attachments?.length ? "📎 Attachment" : "")
                : "No messages yet"}
            </p>
          </div>
          {c.lastMessage && (
            <span className="shrink-0 text-[10px] text-ink/40">{timeAgo(c.lastMessage.createdAt)}</span>
          )}
        </button>
        <button
          onClick={() => handleClearChat(c._id)}
          title="Clear chat"
          className="shrink-0 rounded-full p-1 text-ink/30 opacity-0 hover:bg-ink/5 hover:text-ink/60 group-hover:opacity-100"
        >
          <Eraser size={14} />
        </button>
        <button
          onClick={() => handleDeleteChat(c._id)}
          title="Delete chat"
          className="shrink-0 rounded-full p-1 text-ink/30 opacity-0 hover:bg-red-50 hover:text-red-600 group-hover:opacity-100"
        >
          <Trash2 size={14} />
        </button>
      </div>
    );
  }

  return (
    <div className="flex h-full">
      {/* Contacts/conversations — fixed-width left column, Discord-style */}
      <aside className="flex w-72 shrink-0 flex-col border-r border-ink/10">
        <div className="flex items-center justify-between border-b border-ink/10 px-4 py-3">
          <span className="font-semibold">Messaging</span>
          <Button size="sm" variant="outline" onClick={() => setShowNewGroup(true)}>
            <Users size={14} /> New group
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto">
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
              No conversations yet. Message someone from their profile or the People page to start one.
            </p>
          )}

          {regularChats.map(renderConversationRow)}
        </div>
      </aside>

      {/* Active conversation — fills the rest of the page */}
      <section className="flex flex-1 flex-col">
        {!active ? (
          <div className="flex flex-1 items-center justify-center text-sm text-ink/40">
            Select a conversation to start chatting
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between gap-3 border-b border-ink/10 px-4 py-3">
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
                    <Avatar src={active.otherUser?.photoUrl} name={active.otherUser?.name || "User"} size="sm" />
                  </Link>
                  <div>
                    <Link to={`/profile/${active.otherUser?._id}`} className="text-sm font-semibold hover:underline">
                      {active.otherUser?.name}
                    </Link>
                    <p className="text-xs text-ink/50">{active.otherUser?.headline}</p>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant={inCall ? "danger" : "outline"}
                  onClick={() => setInCall((v) => !v)}
                >
                  {inCall ? <PhoneOff size={14} /> : <Phone size={14} />}
                  {inCall
                    ? "Leave call"
                    : callActive
                    ? `Join call (${callParticipants.length})`
                    : active.isGroup
                    ? "Start voice channel"
                    : "Call"}
                </Button>
                {active.isGroup ? (
                  <Button size="sm" variant="ghost" onClick={() => handleLeaveGroup(active._id)}>
                    <LogOut size={14} /> Leave
                  </Button>
                ) : (
                  <Button size="sm" variant="ghost" onClick={handleToggleBlock}>
                    {otherProfile?.isBlocked ? <ShieldOff size={14} /> : <UserX size={14} />}
                    {otherProfile?.isBlocked ? "Unblock" : "Block"}
                  </Button>
                )}
                <ChatBackgroundPicker conversationId={active._id} onChange={setBackground} />
              </div>
            </div>

            {/* Persistent voice-channel indicator — visible to every group
                member any time a call is active, even if they haven't
                opened the call panel themselves, so "anybody can join". */}
            {active.isGroup && callActive && !inCall && (
              <div className="flex items-center justify-between gap-3 border-b border-ink/10 bg-signal/10 px-4 py-2">
                <div className="flex items-center gap-2">
                  <Volume2 size={16} className="text-signal" />
                  <span className="text-sm text-signal">Voice channel active</span>
                  <div className="flex -space-x-2">
                    {callParticipants.slice(0, 5).map((p) => (
                      <Avatar key={p._id} src={p.photoUrl} name={p.name} size="sm" className="ring-2 ring-signal/20" />
                    ))}
                  </div>
                </div>
                <Button size="sm" onClick={() => setInCall(true)}>
                  <Phone size={14} /> Join
                </Button>
              </div>
            )}

            <div
              className="flex-1 space-y-3 overflow-y-auto p-4"
              style={
                background
                  ? background.startsWith("url(")
                    ? { backgroundImage: background, backgroundSize: "cover", backgroundPosition: "center" }
                    : { background }
                  : undefined
              }
            >
              {active.messages.length === 0 && <p className="text-center text-sm text-ink/40">Say hello 👋</p>}
              {active.messages.map((m) => (
                <MessageBubble
                  key={m._id}
                  message={m}
                  isMine={m.sender?._id === me?._id}
                  isGroup={active.isGroup}
                  onReply={setReplyingTo}
                />
              ))}
              <div ref={bottomRef} />
            </div>

            {inCall && <CallPanel conversationId={active._id} myUserId={me?._id} onLeave={() => setInCall(false)} />}

            {active.isRequest ? (
              <div className="flex items-center justify-between gap-2 border-t border-ink/10 p-3">
                <p className="text-sm text-ink/60">
                  <span className="font-medium">{active.otherUser?.name}</span> wants to message you.
                </p>
                <div className="flex shrink-0 gap-2">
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
              <MessageComposer
                conversationId={active._id}
                participants={participants}
                disabled={false}
                replyingTo={replyingTo}
                onCancelReply={() => setReplyingTo(null)}
                onSent={handleMessageSent}
              />
            )}
          </>
        )}
      </section>

      <NewGroupModal isOpen={showNewGroup} onClose={() => setShowNewGroup(false)} onCreated={handleGroupCreated} />
    </div>
  );
}
