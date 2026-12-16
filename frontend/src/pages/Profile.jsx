import { UserCircle, Mail, ShieldCheck, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

export default function Profile() {
    const { user, logout } = useAuth();

    function handleLogout() {
        logout();
        toast.success("Logged out successfully");
    }

    return (
        <div className="profile-page">
            <h1>My Profile</h1>
            <p>Manage your SkillBridge account.</p>

            <div className="profile-card">
                <UserCircle size={90} color="#6366f1" />

                <h2>{user?.name}</h2>

                <div className="profile-detail">
                    <Mail size={20} />
                    <span>{user?.email}</span>
                </div>

                <div className="profile-detail">
                    <ShieldCheck size={20} />
                    <span>{user?.role}</span>
                </div>

                <button
                    className="profile-logout"
                    onClick={handleLogout}
                >
                    <LogOut size={18} />
                    Logout
                </button>
            </div>
        </div>
    );
}