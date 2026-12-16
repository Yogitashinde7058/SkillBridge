import { useState } from "react";
import { Search, Users } from "lucide-react";

export default function ChatSidebar({
  contacts,
  selected,
  onSelect
}) {
  const [search, setSearch] = useState("");

  const filtered = contacts.filter(contact =>
    contact.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="chat-sidebar">
      <h2>Messages</h2>

      <div className="chat-search">
        <Search size={18} />
        <input
          placeholder="Search contacts..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      <div className="chat-contacts">
        {filtered.length === 0 && (
          <div className="chat-empty">
            <Users size={35} />
            <p>No contacts available</p>
            <small>Accept a booking to start chatting.</small>
          </div>
        )}

        {filtered.map(contact => (
          <button
            key={contact.id}
            className={`chat-contact ${
              selected?.id === contact.id ? "active" : ""
            }`}
            onClick={() => onSelect(contact)}
          >
            <div className="chat-avatar">
              {contact.name.charAt(0).toUpperCase()}
            </div>

            <div>
              <strong>{contact.name}</strong>
              <small>SkillBridge Member</small>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}