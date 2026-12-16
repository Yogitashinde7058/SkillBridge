import { useEffect, useState } from "react";
import {
  Users, BookOpen, CalendarDays, Star, CheckCircle
} from "lucide-react";

import {
  BarChart, Bar, XAxis, YAxis,
  Tooltip, ResponsiveContainer
} from "recharts";

import {
  getAdminStats,
  getAdminUsers
} from "../services/platformService";

import "../career.css";
import "../platform.css";

export default function AdminDashboard() {
  const [stats, setStats] = useState({});
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      getAdminStats(),
      getAdminUsers()
    ])
      .then(([s, u]) => {
        setStats(s);
        setUsers(u);
      })
      .catch(() => {
        setError("Unable to load admin dashboard");
      });
  }, []);

  const cards = [
    ["Users", stats.users, Users],
    ["Skills", stats.skills, BookOpen],
    ["Bookings", stats.bookings, CalendarDays],
    ["Reviews", stats.reviews, Star],
    ["Completed", stats.completed, CheckCircle]
  ];

  const chart = cards.map(([name, value]) => ({
    name,
    value: value || 0
  }));

  if (error) {
    return <div className="career-panel">{error}</div>;
  }

  return (
    <div className="career-page">
      <h1>Admin Dashboard</h1>
      <p>Monitor SkillBridge platform activity.</p>

      <div className="admin-stats">
        {cards.map(([name, value, Icon]) => (
          <div className="career-panel" key={name}>
            <Icon size={26} color="#6366f1" />
            <h2>{value ?? 0}</h2>
            <p>{name}</p>
          </div>
        ))}
      </div>

      <div className="career-panel">
        <h2>Platform Analytics</h2>

        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chart}>
            <XAxis dataKey="name" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Bar
              dataKey="value"
              fill="#6366f1"
              radius={[8,8,0,0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="career-panel career-table-wrap">
        <h2>Registered Users</h2>

        <table className="career-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
            </tr>
          </thead>

          <tbody>
            {users.map(user => (
              <tr key={user.id}>
                <td>{user.id}</td>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>{user.role}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}