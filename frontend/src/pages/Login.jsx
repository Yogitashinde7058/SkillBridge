import { useState } from "react";
import { Eye, EyeOff, Mail, Lock, GraduationCap } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";
import "../auth.css";

export default function Login({ onRegister }) {
    const { login } = useAuth();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        setLoading(true);

        try {
            await login({ email, password });
            toast.success("Welcome back!");
        } catch (error) {
        console.error("LOGIN ERROR:", error);
        console.error("API RESPONSE:", error.response?.data);
        console.error("HTTP STATUS:", error.response?.status);
            toast.error(
                error.response?.data?.message ||
                "Login failed. Please check your credentials."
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
                <h2>Learn. Connect. Grow.</h2>
                <p>Build your skills and unlock new career opportunities.</p>
            </div>

            <div className="auth-panel">
                <form className="auth-card" onSubmit={handleSubmit}>
                    <span className="auth-badge">SKILLBRIDGE</span>
                    <h1>Welcome Back</h1>
                    <p>Sign in to continue your learning journey.</p>

                    <label>Email Address</label>

                    <div className="auth-input">
                        <Mail size={20} />
                        <input
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            autoComplete="email"
                            required
                        />
                    </div>

                    <label>Password</label>

                    <div className="auth-input">
                        <Lock size={20} />
                        <input
                            type={showPassword ? "text" : "password"}
                            placeholder="Enter your password"
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            autoComplete="current-password"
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

                    <button className="auth-button" disabled={loading}>
                        {loading ? "Signing in..." : "Sign In"}
                    </button>

                    <div className="auth-footer">
                        Don't have an account?
                        <button type="button" onClick={onRegister}>
                            Create Account
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
