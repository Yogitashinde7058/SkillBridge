import { useState } from "react";
import { Send } from "lucide-react";

export default function MessageInput({ onSend, disabled }) {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    const content = text.trim();

    if (!content || sending || disabled) return;

    setSending(true);

    try {
      await onSend(content);
      setText("");
    } catch {
      // Keep the message so the user can retry.
    } finally {
      setSending(false);
    }
  }

  return (
    <form className="chat-input" onSubmit={handleSubmit}>
      <input
        value={text}
        onChange={e => setText(e.target.value)}
        placeholder="Type your message..."
        maxLength={2000}
        disabled={disabled || sending}
      />

      <button
        type="submit"
        disabled={disabled || sending || !text.trim()}
        aria-label="Send message"
      >
        <Send size={21} />
      </button>
    </form>
  );
}