import { useState } from "react";
import { User, Mail, Lock, Eye, EyeOff, GraduationCap } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";
import "../auth.css";

export default function Register({ onLogin }) {
    const { register } = useAuth();

    const [form, setForm] = useState({
        name: "",
        email: "",
        password: ""
    });

    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    function handleChange(e) {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    }

    async function handleSubmit(e) {
        e.preventDefault();

        if (form.password !== confirmPassword) {
            toast.error("Passwords do not match");
            return;
        }

        setLoading(true);

        try {
            await register(form);
            toast.success("Account created successfully!");
        } catch (error) {
            toast.error(
                error.response?.status === 409
                    ? "Email already registered"
                    : error.response?.data?.message || "Registration failed"
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="auth-container">
            <div className="auth-banner">
                <GraduationCap size={64} />
                <h1>SkillBridge</h1>
                <h2>Your Future Starts Here</h2>
                <p>Share knowledge, discover skills and grow together.</p>
            </div>

            <div className="auth-panel">
                <form className="auth-card" onSubmit={handleSubmit}>
                    <span className="auth-badge">JOIN OUR COMMUNITY</span>

                    <h1>Create Account</h1>
                    <p>Start your SkillBridge journey today.</p>

                    <label>Full Name</label>

                    <div className="auth-input">
                        <User size={20} />
                        <input
                            name="name"
                            placeholder="Enter full name"
                            value={form.name}
                            onChange={handleChange}
                            autoComplete="name"
                            required
                        />
                    </div>

                    <label>Email Address</label>

                    <div className="auth-input">
                        <Mail size={20} />
                        <input
                            type="email"
                            name="email"
                            placeholder="Enter email"
                            value={form.email}
                            onChange={handleChange}
                            autoComplete="email"
                            required
                        />
                    </div>

                    <label>Password</label>

                    <div className="auth-input">
                        <Lock size={20} />
                        <input
                            type={showPassword ? "text" : "password"}
                            name="password"
                            placeholder="Minimum 8 characters"
                            value={form.password}
                            onChange={handleChange}
                            autoComplete="new-password"
                            minLength={8}
                            required
                        />

                        <button
                            type="button"
                            className="password-toggle"
                            aria-label={showPassword ? "Hide password" : "Show password"}
                            onClick={() => setShowPassword(!showPassword)}
                        >
                            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                        </button>
                    </div>

                    <label>Confirm Password</label>

                    <div className="auth-input">
                        <Lock size={20} />
                        <input
                            type={showPassword ? "text" : "password"}
                            placeholder="Confirm password"
                            value={confirmPassword}
                            onChange={e => setConfirmPassword(e.target.value)}
                            autoComplete="new-password"
                            required
                        />
                    </div>

                    <button className="auth-button" disabled={loading}>
                        {loading ? "Creating Account..." : "Create Account"}
                    </button>

                    <div className="auth-footer">
                        Already have an account?
                        <button type="button" onClick={onLogin}>
                            Sign In
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}