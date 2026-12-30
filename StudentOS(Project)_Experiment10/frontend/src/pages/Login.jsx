import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { GraduationCap, CheckSquare, BookOpen, Flame, BarChart3, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { getErrorMessage } from "../services/api";

const Login = () => {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter both your email and password.");
      return;
    }

    try {
      setSubmitting(true);
      const data = await login(email.trim(), password);
      toast.success(`Welcome back, ${data.user.name.split(" ")[0]}!`);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, "Invalid email or password."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-hero">
        <div>
          <div className="brand" style={{ padding: 0 }}>
            <div className="brand-icon">
              <GraduationCap size={24} />
            </div>
            <div>
              <h2>StudentOS</h2>
              <span>PERSONAL WORKSPACE</span>
            </div>
          </div>

          <h1>Your academic life, organized beautifully.</h1>
          <p>
            Manage daily tasks, track your syllabus down to every subtopic, build steady study habits,
            and revise smarter — all inside one calm, student-friendly space.
          </p>

          <div className="auth-features">
            <div className="auth-feature-chip">
              <CheckSquare size={18} color="#7C5CD6" /> Smart Task Planner
            </div>
            <div className="auth-feature-chip">
              <BookOpen size={18} color="#C0568D" /> Syllabus Tracker
            </div>
            <div className="auth-feature-chip">
              <Flame size={18} color="#B4690E" /> Habits & Streaks
            </div>
            <div className="auth-feature-chip">
              <BarChart3 size={18} color="#1F7A4D" /> Live Analytics
            </div>
          </div>
        </div>

        <p style={{ fontSize: 12.5, color: "var(--text-subtle)", marginTop: 32 }}>
          StudentOS · Designed to reduce academic stress and boost consistency.
        </p>
      </div>

      <div className="auth-form-side">
        <div className="auth-card">
          <h2>Welcome back ✨</h2>
          <p className="auth-sub">Sign in to continue to your StudentOS workspace.</p>

          {error && <div className="form-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="login-email">Email Address</label>
              <input
                id="login-email"
                type="email"
                className="form-control"
                placeholder="you@college.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
            </div>

            <div className="form-group">
              <label htmlFor="login-password">Password</label>
              <div style={{ position: "relative" }}>
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  className="form-control"
                  style={{ paddingRight: 42 }}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", color: "var(--text-subtle)" }}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: 8, padding: "12px" }} disabled={submitting}>
              {submitting ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <p className="auth-switch">
            New to StudentOS? <Link to="/register">Create a free account</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
