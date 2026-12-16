import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import ChatSidebar from "../components/chat/ChatSidebar";
import ChatWindow from "../components/chat/ChatWindow";

import {
  getContacts,
  getConversation,
  sendMessage
} from "../services/messageService";

import {
  connectWebSocket
} from "../services/websocketService";

import "../chat.css";

function mergeMessages(previous, incoming) {
  const map = new Map();

  [...previous, ...incoming].forEach(message => {
    map.set(message.id, message);
  });

  return [...map.values()].sort((a, b) => a.id - b.id);
}

export default function Messages({ userId }) {
  const [contacts, setContacts] = useState([]);
  const [selected, setSelected] = useState(null);
  const [messages, setMessages] = useState([]);
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;

    getContacts()
      .then(data => {
        if (active) setContacts(data);
      })
      .catch(() => {
        if (active) toast.error("Unable to load contacts");
      });

    const disconnect = connectWebSocket(
      message => {
        if (active) {
          setMessages(previous =>
            mergeMessages(previous, [message])
          );
        }
      },
      status => {
        if (active) setConnected(status);
      }
    );

    return () => {
      active = false;
      disconnect();
    };
  }, []);

  useEffect(() => {
    if (!selected) return;

    let active = true;

    setLoading(true);

    getConversation(selected.id)
      .then(data => {
        if (active) {
          setMessages(previous =>
            mergeMessages(previous, data)
          );
        }
      })
      .catch(() => {
        if (active) toast.error("Unable to load conversation");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selected, connected]);

  async function handleSend(content) {
    if (!selected) return;

    try {
      const message = await sendMessage(
        selected.id,
        content
      );

      setMessages(previous =>
        mergeMessages(previous, [message])
      );
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Unable to send message"
      );

      throw error;
    }
  }

  const conversation = messages.filter(message =>
    selected && (
      (
        message.senderId === userId &&
        message.receiverId === selected.id
      ) ||
      (
        message.receiverId === userId &&
        message.senderId === selected.id
      )
    )
  );

  return (
    <div className="chat-page">
      <ChatSidebar
        contacts={contacts}
        selected={selected}
        onSelect={setSelected}
      />

      <ChatWindow
        contact={selected}
        messages={conversation}
        currentUserId={userId}
        connected={connected}
        loading={loading}
        onSend={handleSend}
      />
    </div>
  );
}