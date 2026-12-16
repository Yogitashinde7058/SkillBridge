import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import { getToken } from "../utils/storage";

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://127.0.0.1:8080/api";

const WS_URL =
  import.meta.env.VITE_WS_URL ||
  API_URL.replace(/\/api\/?$/, "") + "/ws";

export function connectWebSocket(
  onMessage,
  onConnectionChange
) {
  const client = new Client({

    webSocketFactory: () => new SockJS(WS_URL),

    reconnectDelay: 5000,

    heartbeatIncoming: 10000,
    heartbeatOutgoing: 10000,

    beforeConnect: () => {
      const token = getToken();

      if (!token) {
        throw new Error("Authentication required");
      }

      client.connectHeaders = {
        Authorization: `Bearer ${token}`
      };
    },

    onConnect: () => {

      client.subscribe(
        "/user/queue/messages",
        frame => {
          try {
            const message = JSON.parse(frame.body);
            onMessage?.(message);
          } catch {
            console.error("Invalid message received");
          }
        }
      );

      onConnectionChange?.(true);
    },

    onDisconnect: () => {
      onConnectionChange?.(false);
    },

    onWebSocketClose: () => {
      onConnectionChange?.(false);
    },

    onWebSocketError: () => {
      onConnectionChange?.(false);
    },

    onStompError: () => {
      onConnectionChange?.(false);
      console.error("WebSocket authentication or broker error");
      void client.deactivate();
    }
  });

  client.activate();

  return () => {
    void client.deactivate();
  };
}