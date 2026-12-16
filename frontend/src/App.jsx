import MySkills from "./pages/MySkills";
import Reviews from "./pages/Reviews";
import Notifications from "./pages/Notifications";
import AdminDashboard from "./pages/AdminDashboard";

import CareerRoadmap from "./pages/CareerRoadmap";
import JobTracker from "./pages/JobTracker";
import ResumeBuilder from "./pages/ResumeBuilder";

import Messages from "./pages/Messages";
import { useState, useEffect } from "react";
import { Toaster, toast } from "react-hot-toast";

import Sidebar from "./components/Sidebar";
import ProtectedRoute from "./components/ProtectedRoute";

import Dashboard from "./pages/Dashboard";
import Marketplace from "./pages/Marketplace";
import PublishSkill from "./pages/PublishSkill";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import Wallet from "./pages/Wallet";
import MyBookings from "./pages/MyBookings";
import MentorRequests from "./pages/MentorRequests";

import { useAuth } from "./context/AuthContext";

import {
  getSkills,
  addSkill,
  deleteSkill
} from "./services/api";

import { getWalletBalance } from "./services/walletService";

import "./index.css";
import "./auth.css";
import "./wallet.css";
import "./booking.css";
import "./integration.css";

function Workspace() {
  const { user, logout } = useAuth();

  const [page, setPage] = useState("Dashboard");
  const [skills, setSkills] = useState([]);
  const [dark, setDark] = useState(false);
  const [userId, setUserId] = useState(null);

  async function loadSkills() {
    try {
      const response = await getSkills();
      setSkills(response.data);
    } catch {
      toast.error("Cannot connect to Java backend");
    }
  }

  async function loadAccount() {
    try {
      const wallet = await getWalletBalance();
      setUserId(wallet.userId);
    } catch (error) {
      if (error.response?.status === 401) {
        logout();
        toast.error("Session expired. Please login again.");
      } else {
        toast.error("Unable to load account");
      }
    }
  }

  useEffect(() => {
    loadSkills();
    loadAccount();
  }, []);

  function handleError(error, message) {
    if (error.response?.status === 401) {
      logout();
      toast.error("Session expired. Please login again.");
    } else if (error.response?.status === 403) {
      toast.error("You do not have permission.");
    } else {
      toast.error(message);
    }
  }

  async function handleAdd(skill) {
    try {
      await addSkill(skill);
      toast.success("Skill published successfully");
      await loadSkills();
      setPage("Marketplace");
    } catch (error) {
      console.error("Publish error:", error.response?.data || error.message);
      handleError(error, error.response?.data?.message || error.message || "Unable to publish skill");
    }
  }

  async function handleDelete(id) {
    if (user?.role !== "ADMIN") return;

    try {
      await deleteSkill(id);
      toast.success("Skill deleted");
      await loadSkills();
    } catch (error) {
      handleError(error, "Unable to delete skill");
    }
  }

  return (
    <div className={`app ${dark ? "dark" : ""}`}>

      <Sidebar
        page={page}
        setPage={setPage}
        dark={dark}
        setDark={setDark}
      />

      <main className="main">

        <header className="topbar">
          <strong>{page}</strong>
          <span className="online">
            Welcome, {user?.name}
          </span>
        </header>

        <div className="content">

          {page === "Dashboard" && (
            <Dashboard skills={skills} setPage={setPage} />
          )}

          {page === "Marketplace" && (
            <Marketplace
              skills={skills}
              userId={userId}
              onDelete={handleDelete}
              onBooked={() => setPage("My Bookings")}
            />
          )}

          {page === "Publish Skill" && (
            <PublishSkill onAdd={handleAdd} />
          )}

          {page === "My Skills" && <MySkills onRefresh={loadSkills} setPage={setPage} />}

          {page === "My Wallet" && <Wallet />}

          {page === "My Bookings" && <MyBookings />}

          {page === "Mentor Requests" && <MentorRequests />}

          {page === "Messages" && <Messages userId={userId} />}
          {page === "Career Roadmap" && <CareerRoadmap />}
          {page === "Job Tracker" && <JobTracker />}
          {page === "Resume Builder" && <ResumeBuilder />}
          {page === "Reviews" && <Reviews />}
          {page === "Notifications" && <Notifications />}
          {page === "Admin Dashboard" && user?.role === "ADMIN" && <AdminDashboard />}
          {page === "My Profile" && <Profile />}

        </div>
      </main>
    </div>
  );
}

export default function App() {
  const [authPage, setAuthPage] = useState("login");

  const authScreen =
    authPage === "register"
      ? <Register onLogin={() => setAuthPage("login")} />
      : <Login onRegister={() => setAuthPage("register")} />;

  return (
    <>
      <Toaster position="top-right" />

      <ProtectedRoute fallback={authScreen}>
        <Workspace />
      </ProtectedRoute>
    </>
  );
}