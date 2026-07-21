import { Download, File, Reply } from "lucide-react";

function formatTime(dateString) {
  return new Date(dateString).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

// Wraps any "@Name" substring that matches one of this message's
// mentioned users in a highlighted span. The raw text already contains
// "@Name" (inserted by the composer), so this is just cosmetic.
function renderContent(content, mentions) {
  if (!mentions || mentions.length === 0 || !content) return content;

  const names = mentions.map((m) => m.name).filter(Boolean);
  if (names.length === 0) return content;

  const pattern = new RegExp(`(@(?:${names.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")}))`, "g");
  const parts = content.split(pattern);

  return parts.map((part, i) =>
    names.some((n) => `@${n}` === part) ? (
      <span key={i} className="rounded bg-brand-100 px-1 font-medium text-brand-600">
        {part}
      </span>
    ) : (
      part
    )
  );
}

function Attachment({ attachment }) {
  if (attachment.type === "image") {
    return (
      <a href={attachment.url} target="_blank" rel="noreferrer">
        <img src={attachment.url} alt={attachment.name || ""} className="max-h-72 max-w-xs rounded-lg object-cover" />
      </a>
    );
  }
  if (attachment.type === "video") {
    return <video src={attachment.url} controls className="max-h-72 max-w-xs rounded-lg" />;
  }
  if (attachment.type === "audio") {
    return <audio src={attachment.url} controls className="max-w-xs" />;
  }
  return (
    <a
      href={attachment.url}
      target="_blank"
      rel="noreferrer"
      className="flex items-center gap-2 rounded-lg border border-ink/10 bg-paper px-3 py-2 text-sm hover:bg-ink/[0.03]"
    >
      <File size={16} className="text-ink/40" />
      <span className="max-w-[160px] truncate">{attachment.name || "File"}</span>
      <Download size={14} className="text-ink/40" />
    </a>
  );
}

export default function MessageBubble({ message, isMine, isGroup, onReply }) {
  if (message.type === "system") {
    return <p className="text-center text-xs text-ink/40">{message.content}</p>;
  }

  return (
    <div className={`group flex ${isMine ? "justify-end" : "justify-start"}`}>
      <div className="flex max-w-md items-end gap-1.5">
        {!isMine && (
          <button
            onClick={() => onReply(message)}
            className="mb-1 shrink-0 rounded-full p-1 text-ink/30 opacity-0 hover:bg-ink/5 hover:text-ink/60 group-hover:opacity-100"
            title="Reply"
          >
            <Reply size={14} />
          </button>
        )}

        <div>
          {isGroup && !isMine && <p className="mb-0.5 ml-1 text-[10px] text-ink/40">{message.sender?.name}</p>}

          {message.replyPreview && (
            <div className="mb-1 rounded-t-lg border-l-2 border-brand-500 bg-ink/[0.03] px-2 py-1 text-xs text-ink/50">
              <span className="font-medium">{message.replyPreview.senderName}</span>{" "}
              {message.replyPreview.hasAttachment && !message.replyPreview.content
                ? "sent an attachment"
                : message.replyPreview.content}
            </div>
          )}

          <div className={`flex flex-col gap-1 ${message.content ? "" : ""}`}>
            {message.attachments?.map((att, i) => <Attachment key={i} attachment={att} />)}
            {message.content && (
              <div
                className={`rounded-2xl px-4 py-2 text-sm ${
                  isMine ? "bg-brand-500 text-white" : "bg-ink/[0.05] text-ink/90"
                }`}
              >
                {renderContent(message.content, message.mentions)}
              </div>
            )}
          </div>

          <p className={`mt-0.5 text-[10px] text-ink/35 ${isMine ? "text-right" : ""}`}>{formatTime(message.createdAt)}</p>
        </div>

        {isMine && (
          <button
            onClick={() => onReply(message)}
            className="mb-1 shrink-0 rounded-full p-1 text-ink/30 opacity-0 hover:bg-ink/5 hover:text-ink/60 group-hover:opacity-100"
            title="Reply"
          >
            <Reply size={14} />
          </button>
        )}
      </div>
    </div>
  );
}
