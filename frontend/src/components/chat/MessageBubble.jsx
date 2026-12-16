import { CheckCheck } from "lucide-react";

export default function MessageBubble({
  message,
  currentUserId
}) {
  const own = message.senderId === currentUserId;

  return (
    <div className={`message-row ${own ? "own" : "received"}`}>
      <div className="message-bubble">

        {!own && (
          <strong className="message-sender">
            {message.senderName}
          </strong>
        )}

        <div className="message-text">
          {message.content}
        </div>

        <div className="message-time">
          {new Date(message.createdAt).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
          })}

          {own && (
            <CheckCheck size={15} aria-label="Saved" />
          )}
        </div>
      </div>
    </div>
  );
}