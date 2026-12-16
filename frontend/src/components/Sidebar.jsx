import { Star as ReviewIcon, Bell as NotificationIcon, ShieldCheck as AdminIcon } from "lucide-react";
import { Target, Briefcase, FileText } from "lucide-react";
import { MessageCircle } from "lucide-react";
import {
  LayoutDashboard,
  Store,
  PlusCircle,
  Wallet,
  CalendarDays,
  Users,
  UserCircle,
  Moon,
  Sun,
  LogOut,
  GraduationCap
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

export default function Sidebar({
  page,
  setPage,
  dark,
  setDark
}) {
  const { user, logout } = useAuth();

  const menu = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Marketplace", icon: Store },
    { name: "Publish Skill", icon: PlusCircle },
    { name: "My Skills", icon: GraduationCap },
    { name: "My Wallet", icon: Wallet },
    { name: "My Bookings", icon: CalendarDays },
    { name: "Mentor Requests", icon: Users },
    { name: "Messages", icon: MessageCircle },
    { name: "Career Roadmap", icon: Target },
    { name: "Job Tracker", icon: Briefcase },
    { name: "Resume Builder", icon: FileText },
    { name: "Reviews", icon: ReviewIcon },
    { name: "Notifications", icon: NotificationIcon },
    { name: "Admin Dashboard", icon: AdminIcon },
    { name: "My Profile", icon: UserCircle }
  ];

  return (
    <aside className="sidebar sb-sidebar">

      <div className="sb-brand">
        <GraduationCap size={32} />
        <div>
          <h2>SkillBridge</h2>
          <small>Learn. Share. Grow.</small>
        </div>
      </div>

      <div className="sb-user">
        <div className="sb-avatar">
          {user?.name?.charAt(0).toUpperCase()}
        </div>

        <div>
          <strong>{user?.name}</strong>
          <small>{user?.role}</small>
        </div>
      </div>

      <div className="sb-menu-label">WORKSPACE</div>

      <nav className="sb-menu">
        {menu.filter(item => item.name !== "Admin Dashboard" || user?.role === "ADMIN").map(({ name, icon: Icon }) => (
          <button
            key={name}
            className={page === name ? "active" : ""}
            onClick={() => setPage(name)}
          >
            <Icon size={20} />
            {name}
          </button>
        ))}
      </nav>

      <div className="sb-bottom">
        <button onClick={() => setDark(!dark)}>
          {dark ? <Sun size={20} /> : <Moon size={20} />}
          {dark ? "Light Mode" : "Dark Mode"}
        </button>

        <button className="sb-logout" onClick={logout}>
          <LogOut size={20} />
          Logout
        </button>
      </div>

    </aside>
  );
}