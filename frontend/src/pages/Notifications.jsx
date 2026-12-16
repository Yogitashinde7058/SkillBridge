import { useEffect, useState } from "react";
import { Bell, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";
import { getNotifications } from "../services/platformService";
import "../career.css";
import "../platform.css";

export default function Notifications() {
  const [items, setItems] = useState([]);

  async function load() {
    try {
      setItems(await getNotifications());
    } catch {
      toast.error("Unable to load notifications");
    }
  }

  useEffect(() => {
    load();

    const timer = setInterval(load, 30000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="career-page">
      <div className="platform-heading">
        <div>
          <h1>Notifications</h1>
          <p>Your latest platform activity.</p>
        </div>

        <button onClick={load}>
          <RefreshCw size={18} /> Refresh
        </button>
      </div>

      {items.length === 0 && (
        <div className="career-panel">
          No notifications available.
        </div>
      )}

      {items.map(item => (
        <div
          className="career-panel notification-card"
          key={item.id}
        >
          <div className="notification-icon">
            <Bell size={22} />
          </div>

          <div>
            <strong>{item.title}</strong>
            <p>{item.message}</p>
          </div>
        </div>
      ))}
    </div>
  );
}