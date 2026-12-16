import { useEffect, useRef } from "react";
import { MessageCircle } from "lucide-react";

import MessageBubble from "./MessageBubble";
import MessageInput from "./MessageInput";

export default function ChatWindow({
  contact,
  messages,
  currentUserId,
  connected,
  loading,
  onSend
}) {
  const bottom = useRef(null);

  useEffect(() => {
    bottom.current?.scrollIntoView({
      behavior: "smooth"
    });
  }, [messages]);

  if (!contact) {
    return (
      <div className="chat-window chat-welcome">
        <MessageCircle size={75} />
        <h2>Welcome to SkillBridge Chat</h2>
        <p>Select a contact to start a conversation.</p>
      </div>
    );
  }

  return (
    <div className="chat-window">

      <header className="chat-header">
        <div className="chat-avatar">
          {contact.name.charAt(0).toUpperCase()}
        </div>

        <div>
          <strong>{contact.name}</strong>
          <small className={connected ? "chat-online" : "chat-offline"}>
            {connected
              ? "Live connection active"
              : "Live connection offline"}
          </small>
        </div>
      </header>

      <div className="chat-messages">

        {loading && <p>Loading conversation...</p>}

        {!loading && messages.length === 0 && (
          <div className="chat-empty">
            <MessageCircle size={45} />
            <p>Start your conversation!</p>
          </div>
        )}

        {messages.map(message => (
          <MessageBubble
            key={message.id}
            message={message}
            currentUserId={currentUserId}
          />
        ))}

        <div ref={bottom} />
      </div>

      <MessageInput
        key={contact.id}
        onSend={onSend}
        disabled={loading}
      />
    </div>
  );
}